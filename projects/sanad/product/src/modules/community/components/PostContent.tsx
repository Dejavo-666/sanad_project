'use client';

import { useTranslations } from 'next-intl';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Badge, RichText, TrustBadge } from '@/components/ui';
import type {
  CommunityMediaView,
  PostSection,
  PostSectionKey,
  ShareOutcome,
  ShareSnapshot,
} from '../types';

export type PostContentProps = {
  title: string;
  snapshot: ShareSnapshot;
  sections: readonly PostSection[];
  media: readonly CommunityMediaView[];
  videoDescription?: string | null;
  body?: string;
  verified?: boolean;
};

function outcomeKey(outcome: ShareOutcome) {
  return `post.outcome.${outcome}` as const;
}

function MediaGrid({
  items,
  label,
}: {
  items: CommunityMediaView[];
  label: string;
}) {
  if (items.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="overflow-hidden rounded-card border border-line bg-card"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
          <img
            src={item.thumbUrl ?? item.url}
            alt={label}
            width={400}
            height={400}
            className="aspect-square w-full object-cover"
            loading="lazy"
          />
        </li>
      ))}
    </ul>
  );
}

function SectionBody({
  sectionKey,
  snapshot,
  media,
  videoDescription,
  body,
}: {
  sectionKey: PostSectionKey;
  snapshot: ShareSnapshot;
  media: readonly CommunityMediaView[];
  videoDescription?: string | null;
  body?: string;
}) {
  const t = useTranslations('community');
  if (sectionKey === 'result') {
    return (
      <p className="inline-flex items-center gap-2 text-base font-medium text-ink">
        <CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0 text-success" />
        <span dir="auto">
          {t(outcomeKey(snapshot.outcome))}
        </span>
      </p>
    );
  }
  if (sectionKey === 'description') {
    const text =
      typeof snapshot.description === 'string' && snapshot.description.trim().length > 0
        ? snapshot.description
        : body ?? '';
    return text ? (
      <div dir="auto">
        <RichText text={text} />
      </div>
    ) : null;
  }
  if (sectionKey === 'beforePhotos') {
    return (
      <MediaGrid
        items={media.filter((item) => item.role === 'before')}
        label={t('post.sections.beforePhotos')}
      />
    );
  }
  if (sectionKey === 'afterPhotos') {
    return (
      <MediaGrid
        items={media.filter((item) => item.role === 'after')}
        label={t('post.sections.afterPhotos')}
      />
    );
  }
  if (sectionKey === 'steps') {
    const steps = snapshot.steps ?? [];
    if (steps.length === 0) return null;
    return (
      <ol className="flex list-decimal flex-col gap-2 ps-5">
        {steps.map((step, index) => (
          <li key={`${step.title}-${index}`} className="text-base text-ink">
            <div className="font-medium" dir="auto">
              <RichText text={step.title} />
            </div>
            {step.note ? (
              <div className="mt-1 text-sm text-muted" dir="auto">
                <RichText text={step.note} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    );
  }
  if (sectionKey === 'tools') {
    const tools = snapshot.tools ?? [];
    if (tools.length === 0) return null;
    return (
      <ul className="flex list-disc flex-col gap-1.5 ps-5 text-base text-ink">
        {tools.map((tool, index) => (
          <li key={`${tool.name}-${index}`} dir="auto">
            <RichText text={tool.name} className="font-medium" />
            {tool.spec ? (
              <RichText text={tool.spec} className="text-muted" />
            ) : null}
            {tool.quantity ? (
              <RichText text={tool.quantity} className="text-muted" />
            ) : null}
          </li>
        ))}
      </ul>
    );
  }
  if (sectionKey === 'problems') {
    const problems = snapshot.problems ?? [];
    if (problems.length === 0) return null;
    return (
      <ul className="flex flex-col gap-3">
        {problems.map((item, index) => (
          <li
            key={`${item.problem ?? 'problem'}-${index}`}
            className="rounded-control border border-line bg-page p-3 text-start"
          >
            {item.problem ? (
              <div className="font-medium text-ink" dir="auto">
                <RichText text={item.problem} />
              </div>
            ) : null}
            {item.cause ? (
              <div className="mt-1 text-sm text-muted" dir="auto">
                <RichText text={item.cause} />
              </div>
            ) : null}
            {item.solution ? (
              <div className="mt-1 text-sm text-ink" dir="auto">
                <RichText text={item.solution} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    );
  }
  if (sectionKey === 'notes') {
    return snapshot.notes ? (
      <div dir="auto">
        <RichText text={snapshot.notes} />
      </div>
    ) : null;
  }
  if (sectionKey === 'product') {
    return snapshot.product ? (
      <div className="text-base text-ink" dir="auto">
        <RichText text={snapshot.product} />
      </div>
    ) : null;
  }
  if (sectionKey === 'facts') {
    const facts = snapshot.facts ?? [];
    if (facts.length === 0) return null;
    return (
      <ul className="flex flex-col gap-2">
        {facts.map((fact, index) => (
          <li
            key={`${fact.value}-${index}`}
            className="rounded-control border border-line bg-page p-3"
          >
            <p className="text-base text-ink" dir="auto">
              {fact.page !== null && fact.pages !== null
                ? t('post.factLine', {
                    value: fact.value,
                    page: fact.page,
                    pages: fact.pages,
                  })
                : t('post.factLineNoPage', { value: fact.value })}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <TrustBadge level={fact.trust} />
              <p className="text-xs text-muted" dir="auto">
                {t('post.factSource', { document: fact.document })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    );
  }
  if (sectionKey === 'video') {
    const video = media.find((item) => item.role === 'video');
    const poster = media.find((item) => item.role === 'poster');
    if (!video) return null;
    return (
      <div className="flex flex-col gap-3">
        <video
          controls
          preload="metadata"
          poster={poster?.url}
          className="w-full rounded-card border border-line bg-black"
          data-testid="community-video"
        >
          <source src={video.url} type={video.mime} />
        </video>
        {videoDescription ? (
          <div>
            <p className="text-sm font-medium text-ink">
              {t('post.videoDescriptionLabel')}
            </p>
            <div className="mt-1" dir="auto">
              <RichText text={videoDescription} />
            </div>
          </div>
        ) : null}
      </div>
    );
  }
  return null;
}

function sectionTitle(
  key: PostSectionKey,
  t: ReturnType<typeof useTranslations<'community'>>,
): string {
  switch (key) {
    case 'result':
      return t('post.sections.result');
    case 'description':
      return t('post.sections.description');
    case 'beforePhotos':
      return t('post.sections.beforePhotos');
    case 'afterPhotos':
      return t('post.sections.afterPhotos');
    case 'steps':
      return t('post.sections.steps');
    case 'tools':
      return t('post.sections.tools');
    case 'problems':
      return t('post.sections.problems');
    case 'notes':
      return t('post.sections.notes');
    case 'product':
      return t('post.sections.product');
    case 'facts':
      return t('post.sections.facts');
    case 'video':
      return t('post.sections.video');
  }
}

export function PostContent(props: PostContentProps) {
  const t = useTranslations('community');
  const tAll = useTranslations();
  const { snapshot, sections } = props;
  return (
    <article className="flex flex-col gap-5" data-testid="community-post-content">
      <header className="flex flex-col gap-2">
        <h1 className="break-words text-2xl font-semibold text-ink" dir="auto">
          <RichText text={props.title} className="text-2xl font-semibold text-ink" />
        </h1>
        {props.verified ? (
          <div className="flex flex-wrap items-center gap-2">
            <span data-testid="verified-badge">
              <Badge
                tone="success"
                icon={<ShieldCheck className="h-3.5 w-3.5" />}
              >
                {tAll('moderation.verify.badge')}
              </Badge>
            </span>
            <span className="text-xs text-muted" data-testid="verified-badge-help">
              {tAll('moderation.verify.badgeHelp')}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <TrustBadge level="community" />
            <span className="text-sm text-muted" data-testid="not-verified-label">
              {t('post.notVerified')}
            </span>
          </div>
        )}
      </header>

      {sections.map((section) => {
        const content = (
          <SectionBody
            sectionKey={section.key}
            snapshot={snapshot}
            media={props.media}
            videoDescription={props.videoDescription}
            body={props.body}
          />
        );
        if (content === null) return null;
        return (
          <section
            key={section.key}
            data-section={section.key}
            className="flex flex-col gap-2"
          >
            <h2 className="text-lg font-semibold text-ink">
              {sectionTitle(section.key, t)}
            </h2>
            {content}
          </section>
        );
      })}
    </article>
  );
}

