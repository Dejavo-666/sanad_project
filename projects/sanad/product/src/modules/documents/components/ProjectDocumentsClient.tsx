'use client';

import { useState } from 'react';
import { BookOpen, Link2, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  EmptyState,
  Field,
  Section,
  Select,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { ManualSearchPanel } from '@/modules/manual-search/components/ManualSearchPanel';
import type {
  ManualSearchProductSummary,
  ManualSearchView,
} from '@/modules/manual-search/types';
import type { DocumentView } from '../types';
import { AddManualDialog } from './AddManualDialog';
import { DocumentCard } from './DocumentCard';
import { DocumentSearchPanel } from './DocumentSearchPanel';
import { DocumentViewerDialog } from './DocumentViewerDialog';

export type ProjectDocumentsClientProps = {
  projectId: string;
  locale: LocaleCode;
  initialDocuments: DocumentView[];
  availableLibraryDocuments: DocumentView[];
  confirmedProduct?: ManualSearchProductSummary | null;
  initialManualSearch?: ManualSearchView | null;
  matchingDocuments?: DocumentView[];
};

export function ProjectDocumentsClient({
  projectId,
  locale,
  initialDocuments,
  availableLibraryDocuments,
  confirmedProduct = null,
  initialManualSearch = null,
  matchingDocuments = [],
}: ProjectDocumentsClientProps) {
  const t = useTranslations('documents');

  const [docs, setDocs] = useState<DocumentView[]>(initialDocuments);
  const [libraryDocs, setLibraryDocs] = useState<DocumentView[]>(
    availableLibraryDocuments,
  );
  const [selectedLinkId, setSelectedLinkId] = useState('');
  const [linking, setLinking] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [viewerState, setViewerState] = useState<{
    open: boolean;
    documentId: string | null;
    page: number;
  }>({ open: false, documentId: null, page: 1 });

  const linkedIds = new Set(docs.map((d) => d.id));
  const linkableDocs = libraryDocs.filter(
    (d) => !linkedIds.has(d.id) && d.status === 'ready',
  );

  const handleOpenViewer = (documentId: string, page: number) => {
    setViewerState({ open: true, documentId, page });
  };

  const handleDocumentsChanged = (nextDocuments: DocumentView[]) => {
    setDocs(nextDocuments);
    setLibraryDocs((prev) => {
      const byId = new Map(prev.map((doc) => [doc.id, doc]));
      for (const doc of nextDocuments) {
        byId.set(doc.id, doc);
      }
      return Array.from(byId.values());
    });
  };

  const handleDocumentAddedOrUpdated = (updated: DocumentView) => {
    setDocs((prev) => {
      const exists = prev.some((d) => d.id === updated.id);
      if (exists) {
        return prev.map((d) => (d.id === updated.id ? updated : d));
      }
      return [updated, ...prev];
    });
    setLibraryDocs((prev) => {
      const exists = prev.some((d) => d.id === updated.id);
      if (exists) {
        return prev.map((d) => (d.id === updated.id ? updated : d));
      }
      return [updated, ...prev];
    });
  };

  const handleLinkExisting = async () => {
    if (!selectedLinkId) {
      return;
    }
    setLinking(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/documents`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ documentId: selectedLinkId }),
        },
      );
      if (response.ok) {
        const payload = (await response.json()) as {
          documents?: DocumentView[];
        };
        if (payload.documents) {
          setDocs(payload.documents);
        }
        setSelectedLinkId('');
      }
    } finally {
      setLinking(false);
    }
  };

  const handleUnlink = async (documentId: string) => {
    const response = await fetch(
      `/api/projects/${encodeURIComponent(projectId)}/documents?documentId=${encodeURIComponent(documentId)}`,
      {
        method: 'DELETE',
        headers: { 'x-locale': locale },
      },
    );
    if (response.ok) {
      const payload = (await response.json()) as {
        documents?: DocumentView[];
      };
      if (payload.documents) {
        setDocs(payload.documents);
      } else {
        setDocs((prev) => prev.filter((d) => d.id !== documentId));
      }
    }
  };

  const activeViewerDoc =
    docs.find((d) => d.id === viewerState.documentId) ?? null;

  const hasReadyDocs = docs.some((d) => d.status === 'ready');

  return (
    <Section
      id="project-manuals"
      title={t('section.title')}
      description={t('section.description')}
      action={
        <Button
          variant="primary"
          onClick={() => setAddOpen(true)}
          data-testid="project-add-manual"
        >
          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('section.addManual')}</span>
        </Button>
      }
    >
      <div className="flex flex-col gap-5" data-testid="project-manuals-section">
        {docs.length > 0 ? (
          <ul className="flex flex-col gap-3" data-testid="project-manuals-list">
            {docs.map((doc) => (
              <li key={doc.id}>
                <DocumentCard
                  document={doc}
                  onOpen={handleOpenViewer}
                  onUpdated={handleDocumentAddedOrUpdated}
                  onUnlink={handleUnlink}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<BookOpen aria-hidden="true" className="h-6 w-6" />}
            title={t('section.emptyTitle')}
            text={t('section.emptyText')}
            action={
              <Button variant="primary" onClick={() => setAddOpen(true)}>
                <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('section.addManual')}</span>
              </Button>
            }
          />
        )}

        {linkableDocs.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <Field label={t('section.linkExistingLabel')}>
                <Select
                  name="linkDocumentId"
                  value={selectedLinkId}
                  onChange={(event) => setSelectedLinkId(event.target.value)}
                  placeholder={t('section.linkExistingPlaceholder')}
                  options={linkableDocs.map((doc) => ({
                    value: doc.id,
                    label: doc.title,
                  }))}
                />
              </Field>
            </div>
            <Button
              variant="secondary"
              loading={linking}
              disabled={!selectedLinkId || linking}
              onClick={() => void handleLinkExisting()}
            >
              <Link2 aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('section.linkButton')}</span>
            </Button>
          </div>
        ) : null}

        {hasReadyDocs ? (
          <DocumentSearchPanel
            locale={locale}
            projectId={projectId}
            onOpenPassage={handleOpenViewer}
          />
        ) : null}

        <ManualSearchPanel
          projectId={projectId}
          locale={locale}
          product={confirmedProduct}
          matchingDocuments={matchingDocuments}
          initialSearch={initialManualSearch}
          onDocumentsChanged={handleDocumentsChanged}
          onOpenAddManual={() => setAddOpen(true)}
        />
      </div>

      <AddManualDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        locale={locale}
        projectId={projectId}
        onCompleted={handleDocumentAddedOrUpdated}
      />

      <DocumentViewerDialog
        open={viewerState.open}
        onClose={() =>
          setViewerState((prev) => ({ ...prev, open: false }))
        }
        documentId={viewerState.documentId}
        initialPage={viewerState.page}
        initialDocument={activeViewerDoc}
        onDocumentUpdated={handleDocumentAddedOrUpdated}
      />
    </Section>
  );
}
