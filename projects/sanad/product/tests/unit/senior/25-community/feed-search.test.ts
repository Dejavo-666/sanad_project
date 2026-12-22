import { describe, expect, it } from 'vitest';
import { listFeed } from '@/modules/community/service';
import { searchCommunityPostRows } from '@/modules/community/search-provider';
import { search } from '@/modules/search/service';
import {
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import { withCommunityDb } from './helpers';

const BASE = new Date('2026-12-20T08:00:00.000Z');

function at(minutes: number): Date {
  return new Date(BASE.getTime() + minutes * 60_000);
}

describe('senior community feed filters, cursors and search', () => {
  it('filters by category and kind and pages through cursor without duplicates', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-feed@example.com', name: 'Rana Feed' });
      const omar = await seedUser(db, { email: 'omar-feed@example.com', name: 'Omar Feed' });
      const huda = await seedUser(db, {
        email: 'huda-feed@example.com',
        name: 'Huda Feed',
        role: 'admin',
      });
      await seedProfile(db, rana.id, { handle: 'rana-feed', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-feed', displayName: 'Omar Fixes' });
      await seedProfile(db, huda.id, { handle: 'huda-feed', displayName: 'Huda Admin' });

      const older = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side drips even when closed.',
        kind: 'project',
        categorySlug: 'plumbing',
        createdAt: at(0),
      });
      const tip = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Wrap thread tape clockwise on the fitting',
        body: 'Wrap thread tape clockwise, the way the fitting tightens.',
        kind: 'tip',
        categorySlug: 'plumbing',
        createdAt: at(10),
      });
      const electrical = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Fitted a new cooker isolator switch',
        body: 'Isolated the circuit before changing the switch.',
        kind: 'project',
        categorySlug: 'electrical',
        createdAt: at(20),
      });
      const newer = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Changed the kitchen mixer cartridge and O-ring',
        body: 'The drip stopped after replacing the 35 mm cartridge.',
        kind: 'project',
        categorySlug: 'plumbing',
        createdAt: at(30),
      });
      const pending = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Pending plumbing tip waiting for an administrator',
        body: 'Pending tip body.',
        kind: 'tip',
        categorySlug: 'plumbing',
        status: 'pending',
        createdAt: at(40),
      });

      const filtered = await listFeed(
        omar.id,
        { category: 'plumbing', kind: 'project' },
        { db },
      );
      expect(filtered.items.map((item) => item.id)).toEqual([newer, older]);
      expect(filtered.nextCursor).toBeNull();

      const firstPage = await listFeed(omar.id, { category: 'plumbing', kind: 'project', limit: 1 }, { db });
      expect(firstPage.items.map((item) => item.id)).toEqual([newer]);
      expect(firstPage.nextCursor).not.toBeNull();
      const secondPage = await listFeed(
        omar.id,
        { category: 'plumbing', kind: 'project', limit: 1, cursor: firstPage.nextCursor ?? '' },
        { db },
      );
      expect(secondPage.items.map((item) => item.id)).toEqual([older]);
      expect(secondPage.nextCursor).toBeNull();

      const all = await listFeed(omar.id, {}, { db });
      expect(all.items.map((item) => item.id)).not.toContain(pending);
      expect(all.items.map((item) => item.id)).toEqual(
        expect.arrayContaining([newer, electrical, tip, older]),
      );

      await expect(
        listFeed(omar.id, { tab: 'pending' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
      const adminPending = await listFeed(huda.id, { tab: 'pending' }, { db });
      expect(adminPending.items.map((item) => item.id)).toEqual([pending]);
    });
  });

  it('pages through cursor with stable ordering when published timestamps tie', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-tie@example.com', name: 'Rana Tie' });
      const omar = await seedUser(db, { email: 'omar-tie@example.com', name: 'Omar Tie' });
      await seedProfile(db, rana.id, { handle: 'rana-tie', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-tie', displayName: 'Omar Fixes' });
      const sameTime = at(100);
      const a = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Tightened the sink trap locknut',
        kind: 'project',
        createdAt: sameTime,
      });
      const b = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Cleaned the sink trap washer',
        kind: 'project',
        createdAt: sameTime,
      });
      const c = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Refitted the sink waste pipe',
        kind: 'project',
        createdAt: sameTime,
      });
      const expected = [a, b, c].sort((left, right) => (left < right ? 1 : left > right ? -1 : 0));
      const first = await listFeed(omar.id, { limit: 1 }, { db });
      expect(first.items.map((item) => item.id)).toEqual([expected[0]]);
      const second = await listFeed(
        omar.id,
        { limit: 1, cursor: first.nextCursor ?? '' },
        { db },
      );
      expect(second.items.map((item) => item.id)).toEqual([expected[1]]);
      const third = await listFeed(
        omar.id,
        { limit: 2, cursor: second.nextCursor ?? '' },
        { db },
      );
      expect(third.items.map((item) => item.id)).toEqual([expected[2]]);
      expect(third.nextCursor).toBeNull();
    });
  });

  it('searches public posts, video descriptions and whole numeric tokens only', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-search@example.com', name: 'Rana Search' });
      const omar = await seedUser(db, { email: 'omar-search@example.com', name: 'Omar Search' });
      await seedProfile(db, rana.id, { handle: 'rana-search', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-search', displayName: 'Omar Fixes' });
      const publicId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Wrap thread tape clockwise on the fitting',
        share: {
          title: 'Wrap thread tape clockwise on the fitting',
          outcome: 'solved',
          description: 'Wrap thread tape clockwise, the way the fitting tightens.',
        },
      });
      const followersId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Thread tape on a followers only post',
        audience: 'followers',
        share: {
          title: 'Thread tape on a followers only post',
          outcome: 'solved',
          description: 'Secret thread tape cartridge steps.',
        },
      });
      const videoId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Shower mixer replacement clip',
        kind: 'video',
        videoDescription: 'Shows thread tape wrapped around the shower fitting.',
      });
      const exactNumber = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Hose connector 25 mm replacement',
        share: {
          title: 'Hose connector 25 mm replacement',
          outcome: 'solved',
          description: 'A 25 mm connector stopped the leak.',
        },
      });
      const longerNumber = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Pressure washer nozzle 250 and 25.4 mm',
        share: {
          title: 'Pressure washer nozzle 250 and 25.4 mm',
          outcome: 'solved',
          description: 'The nozzle is 250 bar rated and 25.4 mm wide.',
        },
      });

      const visible = await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        'thread tape',
        10,
        { db },
      );
      expect(visible.map((row) => row.id)).toContain(publicId);
      expect(visible.map((row) => row.id)).not.toContain(followersId);
      const videoRows = await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        'shower fitting',
        10,
        { db },
      );
      expect(videoRows.map((row) => row.id)).toContain(videoId);

      const numberRows = await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        '25',
        10,
        { db },
      );
      expect(numberRows.map((row) => row.id)).toContain(exactNumber);
      expect(numberRows.map((row) => row.id)).not.toContain(longerNumber);

      expect(
        await searchCommunityPostRows({ id: omar.id, locale: 'en' }, 'thread tape', 0, { db }),
      ).toEqual([]);
      expect(
        await searchCommunityPostRows({ id: omar.id, locale: 'en' }, 'thread tape', -5, { db }),
      ).toEqual([]);
      expect(
        await searchCommunityPostRows({ id: omar.id, locale: 'en' }, '   ', 10, { db }),
      ).toEqual([]);
    });
  });

  it('returns a next cursor and reads the cursor when searching the feed', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-page@example.com', name: 'Rana Page' });
      const omar = await seedUser(db, { email: 'omar-page@example.com', name: 'Omar Page' });
      await seedProfile(db, rana.id, { handle: 'rana-page', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-page', displayName: 'Omar Fixes' });
      const ids: string[] = [];
      for (let index = 0; index < 22; index += 1) {
        ids.push(
          await seedPublishedPost(db, {
            userId: rana.id,
            title: `Thread tape note ${index + 1}`,
            body: `Thread tape tip number ${index + 1} for plumbing joints.`,
            createdAt: at(index),
          }),
        );
      }
      const first = await listFeed(omar.id, { q: 'thread tape', limit: 20 }, { db });
      expect(first.items).toHaveLength(20);
      expect(first.nextCursor).not.toBeNull();
      const second = await listFeed(
        omar.id,
        { q: 'thread tape', limit: 20, cursor: first.nextCursor ?? '' },
        { db },
      );
      const seen = new Set(first.items.map((item) => item.id));
      expect(second.items).toHaveLength(2);
      for (const item of second.items) {
        expect(seen.has(item.id)).toBe(false);
      }
      expect(new Set([...first.items, ...second.items].map((item) => item.id)).size).toBe(22);
    });
  });

  it('normalises Arabic alef forms, taa marbuta and harakat in feed search', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-ar@example.com', name: 'Rana Arabic' });
      const omar = await seedUser(db, { email: 'omar-ar@example.com', name: 'Omar Arabic' });
      await seedProfile(db, rana.id, { handle: 'rana-ar', displayName: 'رنا للإصلاح' });
      await seedProfile(db, omar.id, { handle: 'omar-ar', displayName: 'عمر للإصلاح' });
      const alefPost = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'إصلاح الخلاط في المطبخ',
        share: {
          title: 'إصلاح الخلاط في المطبخ',
          outcome: 'solved',
          description: 'استبدلت الخرطوشة التالفة وأعدت تركيب المقبض.',
        },
      });
      const taaPost = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'تنظِيف فلتر الغسّالة',
        share: {
          title: 'تنظِيف فلتر الغسّالة',
          outcome: 'solved',
          description: 'أزلت الشعر المتراكم من الفلتر ثم أعدت تشغيل الغسّالة.',
        },
      });

      const alefSearch = await listFeed(omar.id, { q: 'اصلاح الخلاط' }, { db });
      expect(alefSearch.items.map((item) => item.id)).toContain(alefPost);
      const taaSearch = await listFeed(omar.id, { q: 'تنظيف فلتر الغساله' }, { db });
      expect(taaSearch.items.map((item) => item.id)).toContain(taaPost);
    });
  });

  it('finds normalised Arabic community posts through the global search service', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-global@example.com', name: 'Rana Global' });
      const omar = await seedUser(db, { email: 'omar-global@example.com', name: 'Omar Global' });
      await seedProfile(db, rana.id, { handle: 'rana-global', displayName: 'رنا للإصلاح' });
      await seedProfile(db, omar.id, { handle: 'omar-global', displayName: 'عمر للإصلاح' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'إصلاح الخلاط في المطبخ',
        share: {
          title: 'إصلاح الخلاط في المطبخ',
          outcome: 'solved',
          description: 'استبدلت الخرطوشة التالفة وأعدت تركيب المقبض.',
        },
      });
      const result = await search(
        { id: omar.id, locale: 'ar' },
        'اصلاح الخلاط',
        { type: 'community' },
        { db, disableMeaning: true },
      );
      expect(result.hits.map((hit) => hit.meta.id)).toContain(postId);
    });
  });

  it('matches Arabic-Indic and Persian digits against Latin digits in feed search', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-digits@example.com', name: 'Rana Digits' });
      const omar = await seedUser(db, { email: 'omar-digits@example.com', name: 'Omar Digits' });
      await seedProfile(db, rana.id, { handle: 'rana-digits', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-digits', displayName: 'Omar Fixes' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Tighten the mixer cartridge to 25 N·m',
        share: {
          title: 'Tighten the mixer cartridge to 25 N·m',
          outcome: 'solved',
          description: 'The manual gives 25 N·m for the retaining nut.',
        },
      });
      for (const query of ['٢٥', '۲۵']) {
        const result = await listFeed(omar.id, { q: query }, { db });
        expect(result.items.map((item) => item.id), query).toContain(postId);
      }
    });
  });

  it('does not match structural JSON keys from the stored share snapshot', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-json@example.com', name: 'Rana JSON' });
      const omar = await seedUser(db, { email: 'omar-json@example.com', name: 'Omar JSON' });
      await seedProfile(db, rana.id, { handle: 'rana-json', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-json', displayName: 'Omar Fixes' });
      await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Wrap thread tape clockwise on the fitting',
        share: {
          title: 'Wrap thread tape clockwise on the fitting',
          outcome: 'solved',
        },
      });
      const rows = await searchCommunityPostRows(
        { id: omar.id, locale: 'en' },
        'outcome',
        10,
        { db },
      );
      expect(rows).toEqual([]);
    });
  });

  it('filters the administrator pending tab by the feed search query', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-pending@example.com', name: 'Rana Pending' });
      const huda = await seedUser(db, {
        email: 'huda-pending@example.com',
        name: 'Huda Pending',
        role: 'admin',
      });
      await seedProfile(db, rana.id, { handle: 'rana-pending', displayName: 'Rana Fixes' });
      await seedProfile(db, huda.id, { handle: 'huda-pending', displayName: 'Huda Admin' });
      const mixerId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Leaking kitchen mixer cartridge replacement',
        body: 'The hot side drips even when closed.',
        status: 'pending',
      });
      await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Garden gate hinge adjustment',
        body: 'Sagging gate hinge tightened.',
        status: 'pending',
      });
      const result = await listFeed(huda.id, { tab: 'pending', q: 'mixer' }, { db });
      expect(result.items.map((item) => item.id)).toEqual([mixerId]);
    });
  });
});
