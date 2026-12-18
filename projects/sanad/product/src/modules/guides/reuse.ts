// Shared fix-library extension points (task 29 fills these). Safe to import from tests.
import { registerFixLibrary } from '@/modules/fixes/register';
import type { Db } from '@/db/client';
import type {
  LocaleCode,
  RiskLevel,
  TrustLevel,
} from '@/db/schema';
import type { RiskAssessment } from '@/modules/safety/types';
import type { Ai } from '@/server/ai';
import type { FactRowView } from '@/modules/claims/types';
import type { MeasurementView } from '@/modules/identification/types';
import type { DocumentView } from '@/modules/documents/types';
import type { Passage } from '@/modules/documents/types';
import type { ConfirmedProduct } from '@/modules/identification/types';
import type { ProjectDetailView } from '@/modules/projects/types';
import type { GuideContent, GuidePlanPassage } from './types';

export type ReuseCandidate = {
  fixId: string;
  score: number;
  label: 'same_model' | 'same_type';
};

export type GuideReuseContext = {
  db: Db;
  ai: Ai;
  userId: string;
  projectId: string;
  purpose: 'guides.generate';
  locale: LocaleCode;
  riskLevel: RiskLevel;
  risk: RiskAssessment | null;
  country: string | null;
  units: 'metric' | 'imperial';
  experience: 'beginner' | 'intermediate' | 'advanced';
  project: ProjectDetailView;
  product: ConfirmedProduct | null;
  doubt: boolean;
  documents: readonly DocumentView[];
  facts: readonly FactRowView[];
  measurements: readonly MeasurementView[];
  passages: readonly (Passage | GuidePlanPassage)[];
  trust: TrustLevel;
};

export type ReuseProvider = {
  key: string;
  find(
    ctx: GuideReuseContext,
    projectId: string,
  ): Promise<ReuseCandidate | null>;
  adapt(
    ctx: GuideReuseContext,
    projectId: string,
    candidate: ReuseCandidate,
  ): Promise<GuideContent>;
};

export type GuideReadyListener = (
  guideId: string,
  context?: { db?: Db; ai?: Ai; userId?: string; projectId?: string },
) => Promise<void>;

export const guideReuseProviders: ReuseProvider[] = [];
export const guideReadyListeners: GuideReadyListener[] = [];

registerFixLibrary();
