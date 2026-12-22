'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Field, Input, Notice, Textarea } from '@/components/ui';
import type { PostKind } from '@/db/schema';
import { readJsonSafe } from '@/modules/community/http-client';
import type {
  AuthorModerationInfo,
  ShareSnapshot,
} from '@/modules/community/types';
import { formatModerationDate } from '../format';

type ApiError = {
  error?: {
    message?: string;
    details?: { detail?: string; until?: string };
  };
};

export function PostEditForm({
  postId,
  kind,
  initialTitle,
  initialBody,
  initialVideoDescription,
  initialShare,
  onSaved,
  onCancel,
}: {
  postId: string;
  kind: PostKind;
  initialTitle: string;
  initialBody: string;
  initialVideoDescription: string | null;
  initialShare: ShareSnapshot;
  onSaved: (moderation: AuthorModerationInfo | null) => void;
  onCancel: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const tUi = useTranslations('ui');
  const tCommunity = useTranslations('community');
  // Only what the author shared can be corrected; the rest was never sent.
  const hasDescription = 'description' in initialShare;
  const hasNotes = 'notes' in initialShare;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [videoDescription, setVideoDescription] = useState(
    initialVideoDescription ?? '',
  );
  const [description, setDescription] = useState(
    typeof initialShare.description === 'string' ? initialShare.description : '',
  );
  const [notes, setNotes] = useState(
    typeof initialShare.notes === 'string' ? initialShare.notes : '',
  );
  const [stepNotes, setStepNotes] = useState<string[]>(
    (initialShare.steps ?? []).map((step) => step.note ?? ''),
  );
  const [problemCauses, setProblemCauses] = useState<string[]>(
    (initialShare.problems ?? []).map((problem) => problem.cause ?? ''),
  );
  const [problemSolutions, setProblemSolutions] = useState<string[]>(
    (initialShare.problems ?? []).map((problem) => problem.solution ?? ''),
  );

  const mapError = (payload: ApiError | null): string => {
    const detail = payload?.error?.details?.detail;
    const until = payload?.error?.details?.until;
    if (detail === 'sharing_suspended') {
      return t('errors.sharingSuspended', {
        until: formatModerationDate(locale, until),
      });
    }
    if (detail === 'edit_not_allowed') return t('errors.editNotAllowed');
    if (detail === 'rules_required') return t('errors.rulesRequired');
    return payload?.error?.message ?? t('errors.generic');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = { title: title.trim() };
      if (kind === 'project') {
        payload.share = {
          ...(hasDescription
            ? { description: description.trim() || null }
            : {}),
          ...(hasNotes ? { notes: notes.trim() || null } : {}),
          ...(stepNotes.length > 0
            ? {
                steps: stepNotes.map((note, index) => ({
                  index,
                  note: note.trim() || null,
                })),
              }
            : {}),
          ...(problemCauses.length > 0
            ? {
                problems: problemCauses.map((cause, index) => ({
                  index,
                  cause: cause.trim() || null,
                  solution: (problemSolutions[index] ?? '').trim() || null,
                })),
              }
            : {}),
        };
      } else if (kind === 'video') {
        payload.videoDescription = videoDescription.trim();
      } else {
        payload.body = body.trim();
      }
      const response = await fetch(
        `/api/community/posts/${encodeURIComponent(postId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify(payload),
        },
      );
      const result = await readJsonSafe<
        ApiError & { post?: { moderation?: AuthorModerationInfo | null } }
      >(response);
      if (!response.ok) {
        setError(mapError(result));
        return;
      }
      onSaved(result?.post?.moderation ?? null);
    } catch {
      setError(t('errors.generic'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={save}
      className="flex flex-col gap-4 rounded-control border border-line bg-page p-3"
      data-testid="post-edit-form"
    >
      {error ? (
        <Notice tone="danger" live>
          <span data-testid="moderation-edit-error">{error}</span>
        </Notice>
      ) : null}
      <Field label={tCommunity('share.titleLabel')} required>
        <Input
          name="title"
          dir="auto"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          data-testid="post-edit-title"
        />
      </Field>
      {kind === 'project' ? (
        <>
          {hasDescription ? (
            <Field label={tCommunity('post.sections.description')}>
              <Textarea
                name="description"
                dir="auto"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                data-testid="post-edit-description"
              />
            </Field>
          ) : null}
          {stepNotes.length > 0 ? (
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 text-sm font-semibold text-ink">
                {tCommunity('post.sections.steps')}
              </legend>
              {stepNotes.map((note, index) => (
                <Field
                  key={`step-${index}`}
                  label={
                    initialShare.steps?.[index]?.title ||
                    tCommunity('post.sections.steps')
                  }
                >
                  <Textarea
                    name={`step-${index}`}
                    dir="auto"
                    value={note}
                    onChange={(event) =>
                      setStepNotes((current) =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? event.target.value : item,
                        ),
                      )
                    }
                    data-testid={`post-edit-step-${index}`}
                  />
                </Field>
              ))}
            </fieldset>
          ) : null}
          {problemCauses.map((cause, index) => (
            <fieldset key={`problem-${index}`} className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-semibold text-ink" dir="auto">
                {initialShare.problems?.[index]?.problem ??
                  tCommunity('post.sections.problems')}
              </legend>
              <Field label={t('author.problemCause')}>
                <Textarea
                  name={`cause-${index}`}
                  dir="auto"
                  value={cause}
                  onChange={(event) =>
                    setProblemCauses((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    )
                  }
                  data-testid={`post-edit-problem-cause-${index}`}
                />
              </Field>
              <Field label={t('author.problemSolution')}>
                <Textarea
                  name={`solution-${index}`}
                  dir="auto"
                  value={problemSolutions[index] ?? ''}
                  onChange={(event) =>
                    setProblemSolutions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    )
                  }
                  data-testid={`post-edit-problem-solution-${index}`}
                />
              </Field>
            </fieldset>
          ))}
          {hasNotes ? (
            <Field label={tCommunity('post.sections.notes')}>
              <Textarea
                name="notes"
                dir="auto"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                data-testid="post-edit-notes"
              />
            </Field>
          ) : null}
        </>
      ) : kind === 'video' ? (
        <Field label={tCommunity('share.video.descriptionLabel')}>
          <Textarea
            name="videoDescription"
            dir="auto"
            value={videoDescription}
            onChange={(event) => setVideoDescription(event.target.value)}
            data-testid="post-edit-body"
          />
        </Field>
      ) : (
        <Field
          label={tCommunity(kind === 'tip' ? 'share.tipLabel' : 'share.updateLabel')}
        >
          <Textarea
            name="body"
            dir="auto"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            data-testid="post-edit-body"
          />
        </Field>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          variant="action"
          loading={saving}
          data-testid="post-edit-submit"
        >
          {t('author.saveEdit')}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          {tUi('actions.cancel')}
        </Button>
      </div>
    </form>
  );
}
