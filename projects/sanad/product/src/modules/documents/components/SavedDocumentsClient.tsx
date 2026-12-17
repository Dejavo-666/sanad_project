'use client';

import { useState } from 'react';
import { Bookmark, BookOpen, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Tabs,
  useToast,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { DocumentView } from '../types';
import { AddManualDialog } from './AddManualDialog';
import { DocumentCard } from './DocumentCard';
import { DocumentSearchPanel } from './DocumentSearchPanel';
import { DocumentViewerDialog } from './DocumentViewerDialog';

export type SavedDocumentsClientProps = {
  locale: LocaleCode;
  initialDocuments: DocumentView[];
};

export function SavedDocumentsClient({
  locale,
  initialDocuments,
}: SavedDocumentsClientProps) {
  const t = useTranslations('documents');
  const { toast } = useToast();

  const [docs, setDocs] = useState<DocumentView[]>(initialDocuments);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentView | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [viewerState, setViewerState] = useState<{
    open: boolean;
    documentId: string | null;
    page: number;
  }>({ open: false, documentId: null, page: 1 });

  const handleOpenViewer = (documentId: string, page: number) => {
    setViewerState({ open: true, documentId, page });
  };

  const handleAddedOrUpdated = (doc: DocumentView) => {
    setDocs((prev) => {
      const exists = prev.some((d) => d.id === doc.id);
      if (exists) {
        return prev.map((d) => (d.id === doc.id ? doc : d));
      }
      return [doc, ...prev];
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    setDeleting(true);
    try {
      const response = await fetch(
        `/api/documents/${encodeURIComponent(deleteTarget.id)}`,
        {
          method: 'DELETE',
          headers: { 'x-locale': locale },
        },
      );
      if (response.ok) {
        setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
        setDeleteTarget(null);
        toast({
          tone: 'success',
          title: t('saved.deletedToast'),
        });
      }
    } finally {
      setDeleting(false);
    }
  };

  const activeViewerDoc =
    docs.find((d) => d.id === viewerState.documentId) ?? null;

  const hasReadyDocs = docs.some((d) => d.status === 'ready');

  return (
    <div className="flex flex-col gap-6" data-testid="saved-page">
      <PageHeader
        eyebrow={t('saved.eyebrow')}
        title={t('saved.title')}
        description={t('saved.description')}
        action={
          <Button
            variant="action"
            onClick={() => setAddOpen(true)}
            data-testid="saved-add-manual"
          >
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('section.addManual')}</span>
          </Button>
        }
      />

      <Tabs
        label={t('saved.tabsLabel')}
        defaultValue="manuals"
        items={[
          {
            id: 'manuals',
            label: t('saved.manualsTab'),
            content: (
              <div className="flex flex-col gap-6">
                {hasReadyDocs ? (
                  <DocumentSearchPanel
                    locale={locale}
                    onOpenPassage={handleOpenViewer}
                  />
                ) : null}

                {docs.length > 0 ? (
                  <ul
                    className="flex flex-col gap-3"
                    data-testid="saved-manuals-list"
                  >
                    {docs.map((doc) => (
                      <li key={doc.id}>
                        <DocumentCard
                          document={doc}
                          onOpen={handleOpenViewer}
                          onUpdated={handleAddedOrUpdated}
                          onDeleteRequest={setDeleteTarget}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
                    title={t('saved.emptyTitle')}
                    text={t('saved.emptyText')}
                    action={
                      <Button
                        variant="action"
                        onClick={() => setAddOpen(true)}
                      >
                        <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
                        <span>{t('section.addManual')}</span>
                      </Button>
                    }
                  />
                )}
              </div>
            ),
          },
          {
            id: 'guides',
            label: t('saved.guidesTab'),
            content: (
              <EmptyState
                icon={<Bookmark aria-hidden="true" className="h-6 w-6" />}
                title={t('saved.guidesEmptyTitle')}
                text={t('saved.guidesEmptyText')}
              />
            ),
          },
        ]}
      />

      <AddManualDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        locale={locale}
        onCompleted={handleAddedOrUpdated}
      />

      <DocumentViewerDialog
        open={viewerState.open}
        onClose={() =>
          setViewerState((prev) => ({ ...prev, open: false }))
        }
        documentId={viewerState.documentId}
        initialPage={viewerState.page}
        initialDocument={activeViewerDoc}
        onDocumentUpdated={handleAddedOrUpdated}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title={t('saved.deleteTitle')}
        description={t('saved.deleteDescription')}
        confirmLabel={t('saved.deleteButton')}
        loading={deleting}
      />
    </div>
  );
}
