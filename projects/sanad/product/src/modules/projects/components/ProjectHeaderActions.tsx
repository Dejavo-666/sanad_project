'use client';

import { useState, type FormEvent } from 'react';
import { Pencil, Pause, Play, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  ConfirmDialog,
  Dialog,
  Field,
  Input,
  Select,
  Textarea,
  useToast,
} from '@/components/ui';
import type {
  LocaleCode,
  LocalizedText,
  ProjectKind,
  ProjectStatus,
} from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import {
  PROJECT_KINDS,
  type ProjectDetailView,
} from '../types';

export type ProjectHeaderActionsProps = {
  project: Pick<
    ProjectDetailView,
    'id' | 'title' | 'goal' | 'kind' | 'status' | 'categorySlug'
  >;
  categories: readonly { slug: string; name: LocalizedText }[];
  allowedStatuses: readonly ProjectStatus[];
  locale: LocaleCode;
};

function statusActionKey(
  current: ProjectStatus,
  target: ProjectStatus,
): 'toActive' | 'reopen' | 'toIdentifying' | 'toReady' | 'toPaused' | 'toCompleted' | 'toAbandoned' | 'toDraft' {
  if (target === 'active' && (current === 'completed' || current === 'abandoned')) {
    return 'reopen';
  }
  switch (target) {
    case 'identifying':
      return 'toIdentifying';
    case 'ready':
      return 'toReady';
    case 'active':
      return 'toActive';
    case 'paused':
      return 'toPaused';
    case 'completed':
      return 'toCompleted';
    case 'abandoned':
      return 'toAbandoned';
    case 'draft':
      return 'toDraft';
  }
}

export function ProjectHeaderActions({
  project,
  categories,
  allowedStatuses,
  locale,
}: ProjectHeaderActionsProps) {
  const t = useTranslations('projects');
  const { toast } = useToast();
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(project.title);
  const [editGoal, setEditGoal] = useState(project.goal ?? '');
  const [editCategory, setEditCategory] = useState(project.categorySlug ?? '');
  const [editKind, setEditKind] = useState<string>(project.kind);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [changingStatus, setChangingStatus] = useState<ProjectStatus | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const readErrorMessage = async (response: Response): Promise<string> => {
    try {
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (payload.error?.message) {
        return payload.error.message;
      }
    } catch {
      // Use fallback message.
    }
    return t('detail.loadError');
  };

  const openEdit = () => {
    setEditTitle(project.title);
    setEditGoal(project.goal ?? '');
    setEditCategory(project.categorySlug ?? '');
    setEditKind(project.kind);
    setEditError(null);
    setEditOpen(true);
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEditError(null);
    setSavingEdit(true);

    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          goal: editGoal.trim(),
          categorySlug: editCategory.length > 0 ? editCategory : null,
          kind: editKind,
        }),
      });

      if (!response.ok) {
        setEditError(await readErrorMessage(response));
        setSavingEdit(false);
        return;
      }

      setSavingEdit(false);
      setEditOpen(false);
      toast({
        tone: 'success',
        title: t('detail.savedToastTitle'),
        description: t('detail.savedToastDescription'),
      });
      router.refresh();
    } catch {
      setEditError(t('detail.loadError'));
      setSavingEdit(false);
    }
  };

  const handleChangeStatus = async (next: ProjectStatus) => {
    setStatusError(null);
    setChangingStatus(next);

    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ status: next }),
      });

      if (!response.ok) {
        setStatusError(await readErrorMessage(response));
        setChangingStatus(null);
        return;
      }

      setChangingStatus(null);
      router.refresh();
    } catch {
      setStatusError(t('detail.loadError'));
      setChangingStatus(null);
    }
  };

  const handleDelete = async () => {
    setDeleteError(null);
    setDeleting(true);

    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'DELETE',
        headers: { 'x-locale': locale },
      });

      if (!response.ok) {
        setDeleteError(await readErrorMessage(response));
        setDeleting(false);
        return;
      }

      toast({
        tone: 'success',
        title: t('detail.deletedToastTitle'),
      });
      router.push('/projects');
    } catch {
      setDeleteError(t('detail.loadError'));
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-3 sm:items-end">
      <div className="flex flex-wrap items-center gap-2" data-testid="project-status-actions">
        {allowedStatuses.map((target) => {
          const key = statusActionKey(project.status, target);
          return (
            <Button
              key={target}
              variant="secondary"
              loading={changingStatus === target}
              disabled={changingStatus !== null && changingStatus !== target}
              onClick={() => void handleChangeStatus(target)}
              data-status-target={target}
            >
              {target === 'paused' ? (
                <Pause aria-hidden="true" className="h-4 w-4 shrink-0" />
              ) : target === 'active' ? (
                <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
              ) : null}
              <span>{t(`actions.${key}`)}</span>
            </Button>
          );
        })}

        <Button variant="secondary" onClick={openEdit}>
          <Pencil aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('actions.edit')}</span>
        </Button>

        <Button variant="danger" onClick={() => setDeleteOpen(true)}>
          <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('actions.delete')}</span>
        </Button>
      </div>

      {statusError ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {statusError}
        </p>
      ) : null}

      <Dialog
        open={editOpen}
        onClose={() => {
          if (!savingEdit) {
            setEditOpen(false);
          }
        }}
        title={t('detail.editTitle')}
        description={t('detail.editDescription')}
        closeOnBackdropClick={!savingEdit}
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-4" noValidate>
          {editError ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {editError}
            </p>
          ) : null}

          <Field label={t('detail.editFieldLabel')} required>
            <Input
              type="text"
              name="title"
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              maxLength={200}
            />
          </Field>

          <Field label={t('detail.editGoalLabel')}>
            <Textarea
              name="goal"
              rows={4}
              value={editGoal}
              onChange={(event) => setEditGoal(event.target.value)}
              maxLength={5000}
            />
          </Field>

          <Field label={t('detail.editCategoryLabel')}>
            <Select
              name="category"
              value={editCategory}
              onChange={(event) => setEditCategory(event.target.value)}
              placeholder={t('detail.editCategoryPlaceholder')}
              options={categories.map((entry) => ({
                value: entry.slug,
                label: entry.name[locale],
              }))}
            />
          </Field>

          <Field label={t('detail.editKindLabel')}>
            <Select
              name="kind"
              value={editKind}
              onChange={(event) => setEditKind(event.target.value)}
              options={PROJECT_KINDS.map((value) => ({
                value,
                label: t(`kind.${value}`),
              }))}
            />
          </Field>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
            <Button
              type="button"
              variant="secondary"
              disabled={savingEdit}
              onClick={() => setEditOpen(false)}
            >
              {t('detail.cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={savingEdit}
              disabled={editTitle.trim().length === 0}
            >
              {t('detail.save')}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteOpen(false);
          }
        }}
        onConfirm={handleDelete}
        title={t('actions.deleteTitle')}
        description={t('actions.deleteDescription')}
        confirmLabel={t('actions.delete')}
        loading={deleting}
      />

      {deleteError ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {deleteError}
        </p>
      ) : null}
    </div>
  );
}
