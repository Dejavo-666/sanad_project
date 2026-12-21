'use client';

import { useTranslations } from 'next-intl';
import {
  Checkbox,
  Field,
  Input,
  RadioCards,
  Select,
  Textarea,
} from '@/components/ui';
import type { ShareChoices } from '../types';
import { FIELD_CHOICES, type ShareProjectOption } from './share-form-utils';

export type ShareFieldsProps = {
  kind: 'project' | 'video' | 'tip' | 'progress';
  projects: readonly ShareProjectOption[];
  projectId: string;
  parentPostId: string;
  earlierPosts: readonly { id: string; title: string }[];
  title: string;
  tip: string;
  update: string;
  choices: ShareChoices;
  audience: string;
  photoChecked: boolean;
  videoDescription: string;
  onKindChange: (value: 'project' | 'video' | 'tip' | 'progress') => void;
  onProjectChange: (value: string) => void;
  onParentChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onTipChange: (value: string) => void;
  onUpdateChange: (value: string) => void;
  onChoiceChange: (key: keyof ShareChoices, checked: boolean) => void;
  onAudienceChange: (value: string) => void;
  onPhotoCheckedChange: (checked: boolean) => void;
  onVideoFileChange: (file: File | null) => void;
  onPosterFileChange: (file: File | null) => void;
  onVideoDescriptionChange: (value: string) => void;
};

export function ShareFields(props: ShareFieldsProps) {
  const t = useTranslations('community');
  const {
    kind,
    projects,
    projectId,
    parentPostId,
    earlierPosts,
    title,
    tip,
    update,
    choices,
    audience,
    photoChecked,
    videoDescription,
  } = props;

  return (
    <>
      <RadioCards
        name="kind"
        legend={t('share.kindLabel')}
        value={kind}
        onValueChange={(value) =>
          props.onKindChange(value as 'project' | 'video' | 'tip' | 'progress')
        }
        options={[
          {
            value: 'project',
            label: t('kinds.project'),
            description: t('share.kindHelp.project'),
          },
          {
            value: 'video',
            label: t('kinds.video'),
            description: t('share.kindHelp.video'),
          },
          {
            value: 'tip',
            label: t('kinds.tip'),
            description: t('share.kindHelp.tip'),
          },
          {
            value: 'progress',
            label: t('kinds.progress'),
            description: t('share.kindHelp.progress'),
          },
        ]}
      />

      {kind === 'project' ? (
        <Field label={t('share.chooseProject')} required>
          {projects.length === 0 ? (
            <p className="text-sm text-muted">{t('share.noProjects')}</p>
          ) : (
            <Select
              name="projectId"
              value={projectId}
              onChange={(event) => props.onProjectChange(event.target.value)}
              data-testid="share-project-select"
              options={projects.map((project) => ({
                value: project.id,
                label: project.title,
              }))}
            />
          )}
        </Field>
      ) : null}

      {kind === 'progress' ? (
        <Field label={t('share.chooseEarlierPost')} required>
          {earlierPosts.length === 0 ? (
            <p className="text-sm text-muted">{t('share.noEarlierPosts')}</p>
          ) : (
            <Select
              name="parentPostId"
              value={parentPostId}
              onChange={(event) => props.onParentChange(event.target.value)}
              data-testid="share-parent-select"
              options={earlierPosts.map((post) => ({
                value: post.id,
                label: post.title,
              }))}
            />
          )}
        </Field>
      ) : null}

      <Field label={t('share.titleLabel')} hint={t('share.titleHelp')} required>
        <Input
          name="title"
          dir="auto"
          value={title}
          onChange={(event) => props.onTitleChange(event.target.value)}
          data-testid="share-title-input"
        />
      </Field>

      {kind === 'tip' ? (
        <Field label={t('share.tipLabel')} required>
          <Textarea
            name="tip"
            dir="auto"
            placeholder={t('share.tipPlaceholder')}
            value={tip}
            onChange={(event) => props.onTipChange(event.target.value)}
            data-testid="share-tip-input"
          />
        </Field>
      ) : null}

      {kind === 'progress' ? (
        <Field label={t('share.updateLabel')} required>
          <Textarea
            name="update"
            dir="auto"
            value={update}
            onChange={(event) => props.onUpdateChange(event.target.value)}
            data-testid="share-update-input"
          />
        </Field>
      ) : null}

      {kind === 'video' ? (
        <div className="flex flex-col gap-4">
          <Field
            label={t('share.video.label')}
            hint={t('share.video.help', { seconds: 60, megabytes: 50 })}
            required
          >
            <input
              type="file"
              name="file"
              accept="video/mp4,video/webm"
              onChange={(event) =>
                props.onVideoFileChange(event.target.files?.[0] ?? null)
              }
              data-testid="share-video-input"
              className="block min-h-11 w-full rounded-control border border-line bg-card p-2 text-sm text-ink"
            />
          </Field>
          <Field label={t('post.sections.video')} required>
            <input
              type="file"
              name="poster"
              accept="image/*"
              onChange={(event) =>
                props.onPosterFileChange(event.target.files?.[0] ?? null)
              }
              data-testid="share-poster-input"
              className="block min-h-11 w-full rounded-control border border-line bg-card p-2 text-sm text-ink"
            />
          </Field>
          <Field
            label={t('share.video.descriptionLabel')}
            hint={t('share.video.descriptionHelp')}
            required
          >
            <Textarea
              name="videoDescription"
              dir="auto"
              value={videoDescription}
              onChange={(event) =>
                props.onVideoDescriptionChange(event.target.value)
              }
              data-testid="share-video-description-input"
            />
          </Field>
        </div>
      ) : null}

      {kind === 'project' ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-base font-semibold text-ink">
            {t('share.fieldsTitle')}
          </legend>
          <p className="text-sm text-muted">{t('share.fieldsHelp')}</p>
          <Checkbox label={t('share.fields.result')} checked disabled readOnly />
          {FIELD_CHOICES.map((choice) => (
            <Checkbox
              key={choice.key}
              label={t(choice.labelKey)}
              checked={Boolean(choices[choice.key])}
              onChange={(event) =>
                props.onChoiceChange(choice.key, event.target.checked)
              }
              data-testid={`share-choice-${choice.key}`}
            />
          ))}
        </fieldset>
      ) : null}

      {kind === 'project' ? (
        <Checkbox
          label={t('share.photoReminder')}
          checked={photoChecked}
          onChange={(event) =>
            props.onPhotoCheckedChange(event.target.checked)
          }
          data-testid="share-photo-check"
        />
      ) : null}

      <section className="flex flex-col gap-2 rounded-card border border-line bg-card p-4">
        <h2 className="text-base font-semibold text-ink">
          {t('share.neverSharedTitle')}
        </h2>
        <p className="text-sm text-muted">{t('share.neverShared')}</p>
      </section>

      <section className="flex flex-col gap-2 rounded-card border border-line bg-card p-4">
        <h2 className="text-base font-semibold text-ink">
          {t('guidelines.title')}
        </h2>
        <ul className="flex list-disc flex-col gap-1 ps-5 text-sm text-muted">
          <li dir="auto">{t('guidelines.items.own')}</li>
          <li dir="auto">{t('guidelines.items.safety')}</li>
          <li dir="auto">{t('guidelines.items.kind')}</li>
          <li dir="auto">{t('guidelines.items.notVerified')}</li>
        </ul>
      </section>

      <div className="flex flex-col gap-2">
        <RadioCards
          name="audience"
          legend={t('share.audienceTitle')}
          value={audience}
          onValueChange={props.onAudienceChange}
          columns={2}
          options={[
            {
              value: 'everyone',
              label: t('audience.everyone'),
              description: t('audience.everyoneHelp'),
            },
            {
              value: 'followers',
              label: t('audience.followers'),
              description: t('audience.followersHelp'),
            },
          ]}
        />
        <p className="text-sm text-muted">{t('share.audienceHelp')}</p>
      </div>
    </>
  );
}
