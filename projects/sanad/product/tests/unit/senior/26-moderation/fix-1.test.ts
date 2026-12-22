import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createElement, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { eq } from 'drizzle-orm';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { normalizeSafetyText } from '@/modules/safety/rules';
import { createPost } from '@/modules/community/service';
import {
  listModerationCases,
  moderatePostDirect,
  requestReview,
  verifyPost,
} from '@/modules/moderation/service';
import { findVerifiedCommunitySolutions } from '@/modules/community/similar-provider';
import { QueueEvidence } from '@/modules/moderation/components/ModerationQueueParts';
import {
  formatModerationDate,
  formatModerationNumber,
  toLatinDigits,
} from '@/modules/moderation/format';
import type { ModerationCaseQueueItem } from '@/modules/moderation/types';
import { resetStorageForTests } from '@/server/storage';
import {
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import { setupModerationTest } from './helpers';

vi.mock('@/i18n/navigation', async () => {
  const React = await import('react');
  return {
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    usePathname: () => '/',
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
      return React.createElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
  };
});

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function readNamespace(locale: 'en' | 'ar', name: string): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, `${name}.json`),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

function wrapArabic(element: ReactNode): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale: 'ar',
        messages: {
          moderation: readNamespace('ar', 'moderation'),
          community: readNamespace('ar', 'community'),
          ui: readNamespace('ar', 'ui'),
        },
      },
      element,
    ),
  );
}

function textOf(html: string): string {
  return html.replace(/<[^>]+>/g, ' ');
}

afterEach(() => {
  resetStorageForTests();
  resetEnvForTests();
});

describe('senior moderation review fixes', () => {
  it('strips word joiners and Arabic letter marks through the shared normaliser', () => {
    expect(normalizeSafetyText('You are an id\u2060iot')).toContain('idiot');
    expect(normalizeSafetyText('يا غ\u061cبي')).toContain('يا غبي');
  });

  it('recomputes safety for a review-requested comment and fix in the queue', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-fixq@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-fixq@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-fixq' });
      await seedProfile(db, huda.id, { handle: 'huda-fixq' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Gas water heater burner',
        body: 'I opened the gas water heater and cleaned the burner myself.',
      });
      const now = new Date();
      const commentId = crypto.randomUUID();
      await db.insert(schema.comments).values({
        id: commentId,
        postId,
        userId: rana.id,
        body: 'I opened the gas water heater and cleaned the burner myself.',
        status: 'hidden',
        moderationReason: { code: 'link' },
        createdAt: now,
        updatedAt: now,
      });
      await requestReview(rana.id, 'comment', commentId, { db });
      const fixId = crypto.randomUUID();
      await db.insert(schema.fixLibrary).values({
        id: fixId,
        categorySlug: 'plumbing',
        productType: 'Gas water heater',
        faultKey: 'Burner noise',
        symptoms: ['Burner noise'],
        topics: ['burner'],
        locale: 'en',
        content: {},
        riskLevel: 'professional_only',
        trust: 'general_ai',
        sourceUserId: rana.id,
        status: 'active',
      });
      await db.insert(schema.moderationCases).values({
        id: crypto.randomUUID(),
        targetType: 'fix',
        targetId: fixId,
        version: 1,
        authorId: rana.id,
        status: 'waiting',
        trigger: 'review_request',
        quick: {},
        outcome: 'waiting',
        reason: { code: 'reviewer' },
        createdAt: now,
        updatedAt: now,
      });
      const viewer = { id: huda.id, role: 'reviewer' as const, locale: 'en' as const };
      const commentPage = await listModerationCases(viewer, { type: 'comments' }, { db });
      const commentItem = commentPage.items.find(
        (item) => item.targetId === commentId && item.trigger === 'review_request',
      );
      expect(commentItem?.allowedHumanActions).toEqual(['limit', 'reject', 'remove']);
      const fixPage = await listModerationCases(viewer, { type: 'fixes' }, { db });
      const fixItem = fixPage.items.find((item) => item.targetId === fixId);
      expect(fixItem?.allowedHumanActions).toEqual(['limit', 'reject', 'remove']);
    } finally {
      await cleanup();
    }
  });

  it('refuses direct publishing of a pending professional-only post', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-direct@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-direct@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-direct' });
      await seedProfile(db, huda.id, { handle: 'huda-direct' });
      const created = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Gas water heater cleaning',
          audience: 'everyone',
          tip: 'I opened the gas water heater and cleaned the burner myself.',
        },
        { db, storage },
      );
      await expect(
        moderatePostDirect(huda.id, created.id, 'published', { db }),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'professional_only_actions' },
      });
      const [row] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, created.id));
      expect(row?.status).toBe('pending');
    } finally {
      await cleanup();
    }
  });

  it('finds a definite-article Arabic verified post from a bare query too', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-bare@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-bare@example.com', name: 'Omar' });
      const huda = await seedUser(db, {
        email: 'huda-bare@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-bare' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'الخرطوشة',
        body: 'الخرطوشة',
        kind: 'project',
        share: {
          title: 'الخرطوشة',
          outcome: 'solved',
          description: 'الخرطوشة',
        },
      });
      await verifyPost(
        huda.id,
        postId,
        {
          causeFitsSymptoms: true,
          stepsSafeComplete: true,
          partsFit: true,
          valuesSourced: true,
        },
        { db },
      );
      const results = await findVerifiedCommunitySolutions(
        omar.id,
        { text: 'خرطوشة' },
        { db },
      );
      expect(results.map((result) => result.id)).toContain(`post:${postId}`);
    } finally {
      await cleanup();
    }
  });

  it('keeps all Arabic moderation evidence digits in one Latin system', () => {
    expect(formatModerationNumber('ar', 0.95)).toBe('0.95');
    expect(toLatinDigits('٣ بلاغات')).toBe('3 بلاغات');
    expect(formatModerationDate('ar', '2026-12-21T10:00:00.000Z')).not.toMatch(
      /[٠-٩۰-۹]/,
    );
    const item: ModerationCaseQueueItem = {
      id: 'case-fix',
      targetType: 'post',
      targetId: 'post-fix',
      version: 1,
      status: 'waiting',
      trigger: 'submitted',
      outcome: null,
      reason: null,
      quick: null,
      ai: {
        categories: [
          { kind: 'dangerous_advice', severity: 3, quote: 'swap the breaker', why: 'Unsafe.' },
        ],
        technicalIssues: [
          { claim: 'Tighten to 25 N·m', problem: 'No source.', confidence: 0.95 },
        ],
        suggestion: 'Remove the unsafe step.',
      },
      aiError: null,
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
      authorHandle: 'rana-fixes',
      authorDisplayName: 'Rana Fixes',
      isOwn: false,
      reviewRequested: false,
      allowedHumanActions: ['publish', 'limit', 'reject', 'remove', 'warn', 'dismiss'],
      reports: {
        count: 2,
        items: [
          { reason: 'wrong', details: 'The value looks wrong.', createdAt: '2026-12-21T10:00:00.000Z' },
          { reason: 'spam', details: null, createdAt: '2026-12-21T10:00:00.000Z' },
        ],
      },
      target: { title: 'Kitchen tap tip', link: '/community/post-fix' },
    };
    const text = textOf(wrapArabic(createElement(QueueEvidence, { item })));
    expect(text).toMatch(/[0-9]/);
    expect(text).not.toMatch(/[٠-٩۰-۹]/);
    expect(text).toContain('25');
    expect(text).toContain('0.95');
  });
});
