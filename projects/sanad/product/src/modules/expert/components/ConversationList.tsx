'use client';

import { useState } from 'react';
import { MessageSquare, Plus, Trash2, Wrench } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  IconButton,
  LinkButton,
  useToast,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { ConversationListItemView } from '../types';

export type ConversationListProps = {
  conversations: readonly ConversationListItemView[];
  activeConversationId?: string | null;
  locale: LocaleCode;
  onSelect?: () => void;
  onDeleted?: (conversationId: string) => void;
  className?: string;
};

export function ConversationList({
  conversations,
  activeConversationId = null,
  locale,
  onSelect,
  onDeleted,
  className,
}: ConversationListProps) {
  const t = useTranslations('expert');
  const format = useFormatter();
  const router = useRouter();
  const { toast } = useToast();

  const [pendingDelete, setPendingDelete] =
    useState<ConversationListItemView | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }

    const targetId = pendingDelete.id;
    setDeleting(true);

    try {
      const response = await fetch(`/api/conversations/${targetId}`, {
        method: 'DELETE',
        headers: { 'x-locale': locale },
      });

      if (!response.ok) {
        toast({
          tone: 'danger',
          title: t('list.deleteFailed'),
        });
        setDeleting(false);
        return;
      }

      setPendingDelete(null);
      setDeleting(false);
      onDeleted?.(targetId);

      if (activeConversationId === targetId) {
        router.push('/expert');
      } else {
        router.refresh();
      }
    } catch {
      toast({
        tone: 'danger',
        title: t('list.deleteFailed'),
      });
      setDeleting(false);
    }
  };

  return (
    <div className={cn('flex flex-col gap-3 text-start', className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">
          {t('list.heading')}
        </h2>
        <LinkButton
          href="/expert"
          variant="primary"
          onClick={onSelect}
          data-testid="new-conversation-link"
        >
          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('page.newConversation')}</span>
        </LinkButton>
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          icon={<MessageSquare aria-hidden="true" className="h-5 w-5" />}
          title={t('list.emptyTitle')}
          text={t('list.emptyText')}
        />
      ) : (
        <ul
          data-testid="conversation-list"
          className="flex flex-col gap-2"
        >
          {conversations.map((item) => {
            const isActive = item.id === activeConversationId;
            const title = item.title?.trim() || t('list.untitled');

            return (
              <li
                key={item.id}
                className={cn(
                  'flex items-start gap-2 rounded-card border p-2 transition-colors duration-150',
                  isActive
                    ? 'border-primary bg-primary-soft'
                    : 'border-line bg-card hover:border-primary',
                )}
              >
                <Link
                  href={`/expert/${item.id}`}
                  onClick={onSelect}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex min-h-11 min-w-0 flex-1 flex-col gap-1 rounded-control px-2 py-1 text-start"
                >
                  <span className="truncate text-sm font-semibold text-ink">
                    {title}
                  </span>
                  {item.lastMessagePreview ? (
                    <span className="line-clamp-2 text-xs text-muted">
                      {item.lastMessagePreview}
                    </span>
                  ) : null}
                  <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span>
                      {t('list.messagesCount', { count: item.messageCount })}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {format.dateTime(new Date(item.updatedAt), 'short')}
                    </span>
                  </span>
                  {item.projectId ? (
                    <span className="mt-1">
                      <Badge
                        tone="info"
                        icon={<Wrench className="h-3 w-3" />}
                      >
                        {item.projectTitle ?? t('page.openProject')}
                      </Badge>
                    </span>
                  ) : null}
                </Link>

                <IconButton
                  label={t('list.deleteLabel', { title })}
                  variant="quiet"
                  onClick={() => setPendingDelete(item)}
                >
                  <Trash2 className="h-4 w-4 text-muted" />
                </IconButton>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t('list.deleteTitle')}
        description={t('list.deleteDescription')}
        confirmLabel={t('list.deleteConfirm')}
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
