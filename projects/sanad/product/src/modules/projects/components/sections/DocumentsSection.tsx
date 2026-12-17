import { hasLocale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { FactTable } from '@/modules/claims/components/FactTable';
import { listFacts } from '@/modules/claims/facts';
import { ProjectDocumentsClient } from '@/modules/documents/components/ProjectDocumentsClient';
import {
  listProjectDocuments,
  listUserDocuments,
} from '@/modules/documents/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import {
  getLatestManualSearch,
  listMatchingOwnDocuments,
} from '@/modules/manual-search/service';
import type { ManualSearchProductSummary } from '@/modules/manual-search/types';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';

export type DocumentsSectionProps = {
  project: ProjectDetailView;
};

export async function DocumentsSection({ project }: DocumentsSectionProps) {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const rawLocale = await getLocale();
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;

  const [
    linkedDocs,
    allDocs,
    facts,
    confirmedProduct,
    matchingDocs,
    latestSearch,
  ] = await Promise.all([
    listProjectDocuments(project.id, { userId: user.id }),
    listUserDocuments(user.id),
    listFacts(project.id),
    getConfirmedProduct(user.id, project.id),
    listMatchingOwnDocuments(user.id, project.id),
    getLatestManualSearch(user.id, project.id),
  ]);

  const manualSearchProduct: ManualSearchProductSummary | null = confirmedProduct
    ? {
        itemType: confirmedProduct.itemType,
        manufacturer: confirmedProduct.manufacturer,
        model: confirmedProduct.model,
        doubt: confirmedProduct.doubt,
      }
    : null;

  return (
    <>
      <ProjectDocumentsClient
        projectId={project.id}
        locale={locale}
        initialDocuments={linkedDocs}
        availableLibraryDocuments={allDocs}
        confirmedProduct={manualSearchProduct}
        initialManualSearch={confirmedProduct ? latestSearch : null}
        matchingDocuments={matchingDocs}
      />
      <FactTable facts={facts} locale={locale} />
    </>
  );
}
