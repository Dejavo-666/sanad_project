'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { LocaleCode } from '@/db/schema';
import {
  PhotoViewer,
  type PhotoViewerImage,
} from '@/modules/uploads/components/PhotoViewer';
import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
import type {
  ConversationMessageView,
  ExpertAskFor,
  ExpertSuggestProject,
} from '../types';
import { AnswerCard } from './AnswerCard';

export type MessageListProps = {
  messages: readonly ConversationMessageView[];
  locale: LocaleCode;
  linkedProjectId?: string | null;
  busy?: boolean;
  makingProject?: boolean;
  onRequestPhoto?: (item: ExpertAskFor) => void;
  onRequestMeasurement?: (item: ExpertAskFor) => void;
  onRequestText?: (item: ExpertAskFor) => void;
  onSendFollowUp?: (question: string) => void;
  onMakeProject?: (suggestion: ExpertSuggestProject | null) => void;
  className?: string;
};

export function MessageList({
  messages,
  locale,
  linkedProjectId = null,
  busy = false,
  makingProject = false,
  onRequestPhoto,
  onRequestMeasurement,
  onRequestText,
  onSendFollowUp,
  onMakeProject,
  className,
}: MessageListProps) {
  const t = useTranslations('expert.messages');
  const [viewerImages, setViewerImages] = useState<PhotoViewerImage[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);

  if (messages.length === 0) {
    return (
      <p className={cn('text-sm text-muted', className)}>{t('emptyThread')}</p>
    );
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <ol
        aria-label={t('listLabel')}
        data-testid="expert-message-list"
        className="flex flex-col gap-4"
      >
        {messages.map((message) => {
          if (message.role === 'user') {
            const imageUploads = message.uploads.filter(
              (u) => u.kind === 'image',
            );

            return (
              <li
                key={message.id}
                data-testid="expert-user-message"
                className="flex flex-col items-end gap-2"
              >
                <div className="w-full max-w-[68ch] rounded-card border border-primary/25 bg-primary-soft p-4 text-start">
                  <p className="text-xs font-semibold text-primary">
                    {t('you')}
                  </p>
                  {message.text.trim().length > 0 ? (
                    <p className="mt-1.5 whitespace-pre-line text-base text-ink">
                      {message.text}
                    </p>
                  ) : null}

                  {message.uploads.length > 0 ? (
                    <div className="mt-3">
                      <UploadGrid
                        uploads={message.uploads}
                        onOpen={(upload) => {
                          const idx = imageUploads.findIndex(
                            (entry) => entry.id === upload.id,
                          );
                          if (idx >= 0) {
                            setViewerImages(
                              imageUploads.map((item) => ({
                                id: item.id,
                                src: item.url,
                                alt: item.originalName,
                                width: item.width,
                                height: item.height,
                              })),
                            );
                            setViewerIndex(idx);
                            setViewerOpen(true);
                          }
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              </li>
            );
          }

          return (
            <li
              key={message.id}
              data-testid="expert-assistant-message"
              className="flex flex-col items-start gap-2"
            >
              <div className="w-full">
                <p className="mb-1.5 text-xs font-semibold text-muted">
                  {t('expert')}
                </p>
                <AnswerCard
                  answer={message.answer}
                  trust={message.trust}
                  checks={message.checks}
                  locale={locale}
                  linkedProjectId={linkedProjectId}
                  busy={busy}
                  makingProject={makingProject}
                  onRequestPhoto={onRequestPhoto}
                  onRequestMeasurement={onRequestMeasurement}
                  onRequestText={onRequestText}
                  onSendFollowUp={onSendFollowUp}
                  onMakeProject={onMakeProject}
                />
              </div>
            </li>
          );
        })}
      </ol>

      <PhotoViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={viewerImages}
        index={viewerIndex}
        onIndexChange={setViewerIndex}
      />
    </div>
  );
}
