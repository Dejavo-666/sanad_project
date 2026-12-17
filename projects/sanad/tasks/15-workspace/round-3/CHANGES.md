# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `18126ff`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0015_workspace.sql                     |    6 +
 projects/sanad/product/messages/ar/projects.json                            |    4 +
 projects/sanad/product/messages/ar/workspace.json                           |  224 +++++
 projects/sanad/product/messages/en/projects.json                            |    4 +
 projects/sanad/product/messages/en/workspace.json                           |  224 +++++
 projects/sanad/product/playwright.config.ts                                 |    3 +
 .../product/src/app/[locale]/(app)/projects/[id]/guide-preview/page.tsx     |  219 -----
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  896 ++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx |  636 +++++++++++++
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |  134 +++
 projects/sanad/product/src/app/api/projects/[id]/checklist/route.ts         |    7 +
 projects/sanad/product/src/app/api/projects/[id]/events/route.ts            |    6 +-
 projects/sanad/product/src/app/api/projects/[id]/progress/route.ts          |    7 +
 projects/sanad/product/src/components/ui/rich-text.tsx                      |   15 +-
 projects/sanad/product/src/db/schema/projects.ts                            |    5 +
 .../sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx     |  389 ++++++++
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  392 ++++++++
 projects/sanad/product/src/modules/guides/components/GuideText.tsx          |  143 +++
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |  312 +++++++
 projects/sanad/product/src/modules/guides/components/PrintButton.tsx        |   20 +
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      | 1737 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/components/pending-queue.ts       |  401 ++++++++
 projects/sanad/product/src/modules/guides/components/slots/FinishPanel.tsx  |   21 +
 projects/sanad/product/src/modules/guides/components/slots/GuideNotice.tsx  |   21 +
 .../sanad/product/src/modules/guides/components/slots/StepAssistant.tsx     |   21 +
 projects/sanad/product/src/modules/guides/components/slots/StepVisuals.tsx  |   21 +
 projects/sanad/product/src/modules/guides/compose.ts                        |  154 +---
 projects/sanad/product/src/modules/guides/display.ts                        |  109 +++
 projects/sanad/product/src/modules/guides/http.ts                           |  126 +++
 projects/sanad/product/src/modules/guides/progress.ts                       | 1191 ++++++++++++++++++++++++
 projects/sanad/product/src/modules/guides/service.ts                        |   63 +-
 projects/sanad/product/src/modules/guides/tokens.ts                         |  175 ++++
 projects/sanad/product/src/modules/projects/components/ProjectTimeline.tsx  |   10 +
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |  186 +++-
 .../product/src/modules/projects/components/sections/SafetySection.tsx      |   12 +-
 projects/sanad/product/src/modules/projects/components/sections/risk.ts     |   18 +
 projects/sanad/product/src/modules/projects/http.ts                         |   35 +-
 projects/sanad/product/src/modules/projects/service.ts                      |   25 +-
 projects/sanad/product/src/modules/projects/types.ts                        |    4 +
 projects/sanad/product/src/modules/safety/components/SafetyPanel.tsx        |    4 +-
 projects/sanad/product/src/modules/safety/components/StopButton.tsx         |   19 +-
 projects/sanad/product/src/server/ai/scripted.ts                            |   52 ++
 projects/sanad/product/tests/e2e/workspace.spec.ts                          |  393 ++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/guides/progress.test.ts                   |  437 +++++++++
 projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts     |  306 ++++++
 projects/sanad/product/tests/unit/senior/15-workspace/http.edge.test.ts     | 1012 ++++++++++++++++++++
 .../sanad/product/tests/unit/senior/15-workspace/pending-queue.edge.test.ts |  167 ++++
 .../product/tests/unit/senior/15-workspace/round2.print-page.edge.test.ts   |  241 +++++
 .../product/tests/unit/senior/15-workspace/round3.guide-page.edge.test.ts   |  250 +++++
 projects/sanad/product/tests/unit/senior/15-workspace/service.edge.test.ts  |  890 ++++++++++++++++++
 .../product/tests/unit/senior/15-workspace/tokens-display.edge.test.ts      |  303 ++++++
 projects/sanad/product/tests/unit/senior/15-workspace/ui.edge.test.ts       |  824 +++++++++++++++++
 53 files changed, 12460 insertions(+), 415 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx b/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
index affd43c..ca24451 100644
--- a/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
+++ b/projects/sanad/product/src/modules/projects/components/sections/GuideSection.tsx
@@ -8,13 +8,12 @@ import { getGuideState } from '@/modules/guides/service';
 import { getProgress } from '@/modules/guides/progress';
 import { getConfirmedProduct } from '@/modules/identification/service';
 import { getUsableDocuments } from '@/modules/manual-search/service';
-import {
-  getRisk,
-  getSafetyChecklist,
-} from '@/modules/safety/service';
+import { getSafetyChecklist } from '@/modules/safety/service';
+import type { RiskAssessment } from '@/modules/safety/types';
 import { aiStatus } from '@/server/ai';
 import { getSessionUser } from '@/server/auth';
 import type { ProjectDetailView } from '../../types';
+import { ensureRiskAssessment } from './risk';
 import {
   GuideSectionClient,
   type GuideSectionMissingKey,
@@ -45,15 +44,21 @@ export async function GuideSection({ project }: GuideSectionProps) {
     : routing.defaultLocale;
   const t = await getTranslations('workspace');
 
-  const [product, docs, existingRisk, state, facts] = await Promise.all([
+  const [product, docs, state, facts] = await Promise.all([
     getConfirmedProduct(user.id, project.id),
     getUsableDocuments(project.id),
-    getRisk(project.id),
     getGuideState(user.id, project.id),
     listFacts(project.id),
   ]);
 
-  const risk = existingRisk;
+  // Shared with SafetySection: one assessment per request, never a second,
+  // concurrent risk assessment (that empties the safety checklist).
+  let risk: RiskAssessment | null = null;
+  try {
+    risk = await ensureRiskAssessment(project);
+  } catch {
+    risk = null;
+  }
   const safetyChecklist =
     risk?.level === 'high' ? await getSafetyChecklist(project.id) : [];
   const safetyConfirmed =
diff --git a/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx b/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx
index 1dc1e75..155dae2 100644
--- a/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx
+++ b/projects/sanad/product/src/modules/projects/components/sections/SafetySection.tsx
@@ -3,13 +3,10 @@ import { getLocale } from 'next-intl/server';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { SafetyPanel } from '@/modules/safety/components/SafetyPanel';
-import {
-  assessRisk,
-  getRisk,
-  getSafetyChecklist,
-} from '@/modules/safety/service';
+import { getSafetyChecklist } from '@/modules/safety/service';
 import { getSessionUser } from '@/server/auth';
 import type { ProjectDetailView } from '../../types';
+import { ensureRiskAssessment } from './risk';
 
 export type SafetySectionProps = {
   project: ProjectDetailView;
@@ -26,10 +23,7 @@ export async function SafetySection({ project }: SafetySectionProps) {
     ? (rawLocale as LocaleCode)
     : routing.defaultLocale;
 
-  let assessment = await getRisk(project.id);
-  if (!assessment) {
-    assessment = await assessRisk(project, null, null);
-  }
+  const assessment = await ensureRiskAssessment(project);
   const checklist = await getSafetyChecklist(project.id);
 
   return (
diff --git a/projects/sanad/product/src/modules/projects/components/sections/risk.ts b/projects/sanad/product/src/modules/projects/components/sections/risk.ts
new file mode 100644
index 0000000..e2389f2
--- /dev/null
+++ b/projects/sanad/product/src/modules/projects/components/sections/risk.ts
@@ -0,0 +1,18 @@
+import 'server-only';
+import { cache } from 'react';
+import { assessRisk, getRisk } from '@/modules/safety/service';
+import type { RiskAssessment } from '@/modules/safety/types';
+import type { ProjectDetailView } from '../../types';
+
+/**
+ * The project's risk assessment for this request: the stored one, or a new
+ * one made once. SafetySection and GuideSection both read the risk through
+ * this helper, so the page never runs two assessments at the same time
+ * (a second, concurrent assessment empties the safety checklist).
+ * The page passes the same `project` object to both sections, so React's
+ * per-request cache shares one call between them.
+ */
+export const ensureRiskAssessment = cache(
+  async (project: ProjectDetailView): Promise<RiskAssessment> =>
+    (await getRisk(project.id)) ?? (await assessRisk(project, null, null)),
+);
diff --git a/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts b/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts
index ddbeb41..bf033bd 100644
--- a/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts
+++ b/projects/sanad/product/tests/unit/guides/workspace-review-fixes.test.ts
@@ -16,6 +16,16 @@ const safety = vi.hoisted(() => ({
 
 vi.mock('@/modules/safety/service', () => safety);
 
+const sharedRisk = vi.hoisted(() => ({
+  ensureRiskAssessment: vi.fn(),
+}));
+
+vi.mock('@/modules/projects/components/sections/risk', () => sharedRisk);
+
+const pageData = vi.hoisted(() => ({
+  documents: [] as unknown[],
+}));
+
 vi.mock('next-intl', async () => ({
   ...(await import('../stubs/next-intl')),
   hasLocale: (locales: readonly string[], locale: string) =>
@@ -37,7 +47,7 @@ vi.mock('@/modules/identification/service', () => ({
 }));
 
 vi.mock('@/modules/manual-search/service', () => ({
-  getUsableDocuments: async () => [],
+  getUsableDocuments: async () => pageData.documents,
 }));
 
 vi.mock('@/modules/claims/facts', () => ({
@@ -85,33 +95,152 @@ function fixtureContent(name = 'plumbing.en.json'): GuideContent {
   return guideContentSchema.parse(JSON.parse(raw) as unknown);
 }
 
+type GuideSectionElement = ReactElement<{
+  children: ReactElement<{ missing: { key: string }[]; canCreate: boolean }>;
+}>;
+
 describe('GuideSection on the project page', () => {
   beforeEach(() => {
     safety.assessRisk.mockReset();
     safety.getRisk.mockReset();
     safety.getSafetyChecklist.mockReset();
+    sharedRisk.ensureRiskAssessment.mockReset();
+    pageData.documents = [];
   });
 
-  it('does not run assessRisk for a project with no risk yet (SafetySection does that)', async () => {
-    safety.getRisk.mockResolvedValue(null);
-    safety.assessRisk.mockResolvedValue({ level: 'high' });
+  it('gets the risk only through the shared ensureRiskAssessment helper, never assessRisk', async () => {
+    sharedRisk.ensureRiskAssessment.mockResolvedValue({ level: 'low' });
     safety.getSafetyChecklist.mockResolvedValue([]);
     const { GuideSection } = await import(
       '@/modules/projects/components/sections/GuideSection'
     );
+    const project = makeProject();
 
-    const element = (await GuideSection({
-      project: makeProject(),
-    })) as ReactElement<{ children: ReactElement<{ missing: { key: string }[]; canCreate: boolean }> }>;
+    const element = (await GuideSection({ project })) as GuideSectionElement;
 
-    expect(safety.getRisk).toHaveBeenCalledWith('project-1');
+    expect(sharedRisk.ensureRiskAssessment).toHaveBeenCalledTimes(1);
+    expect(sharedRisk.ensureRiskAssessment).toHaveBeenCalledWith(project);
     expect(safety.assessRisk).not.toHaveBeenCalled();
+    expect(safety.getRisk).not.toHaveBeenCalled();
     expect(safety.getSafetyChecklist).not.toHaveBeenCalled();
+    const client = element.props.children;
+    expect(client.props.missing.map((item) => item.key)).not.toContain(
+      'safetyCheck',
+    );
+  });
+
+  it('lets a ready project create its guide on the first visit (risk made by the shared helper)', async () => {
+    sharedRisk.ensureRiskAssessment.mockResolvedValue({ level: 'medium' });
+    pageData.documents = [{ id: 'doc-1' }];
+    const { GuideSection } = await import(
+      '@/modules/projects/components/sections/GuideSection'
+    );
+    const project: ProjectDetailView = { ...makeProject(), kind: 'build' };
+
+    const element = (await GuideSection({ project })) as GuideSectionElement;
+
+    const client = element.props.children;
+    expect(client.props.missing).toEqual([]);
+    expect(client.props.canCreate).toBe(true);
+    expect(safety.assessRisk).not.toHaveBeenCalled();
+  });
+
+  it('still waits for the safety boxes when the shared helper finds a high risk', async () => {
+    sharedRisk.ensureRiskAssessment.mockResolvedValue({ level: 'high' });
+    safety.getSafetyChecklist.mockResolvedValue([
+      { key: 'gloves', checked: false },
+    ]);
+    pageData.documents = [{ id: 'doc-1' }];
+    const { GuideSection } = await import(
+      '@/modules/projects/components/sections/GuideSection'
+    );
+    const project: ProjectDetailView = { ...makeProject(), kind: 'build' };
+
+    const element = (await GuideSection({ project })) as GuideSectionElement;
+
+    const client = element.props.children;
+    expect(client.props.missing.map((item) => item.key)).toEqual([
+      'safetyConfirm',
+    ]);
+    expect(client.props.canCreate).toBe(false);
+    expect(safety.assessRisk).not.toHaveBeenCalled();
+  });
+
+  it('shows the safety check as missing when the shared helper fails', async () => {
+    sharedRisk.ensureRiskAssessment.mockRejectedValue(new Error('db down'));
+    const { GuideSection } = await import(
+      '@/modules/projects/components/sections/GuideSection'
+    );
+
+    const element = (await GuideSection({
+      project: makeProject(),
+    })) as GuideSectionElement;
+
     const client = element.props.children;
     expect(client.props.missing.map((item) => item.key)).toContain(
       'safetyCheck',
     );
     expect(client.props.canCreate).toBe(false);
+    expect(safety.assessRisk).not.toHaveBeenCalled();
+  });
+
+  it('never calls assessRisk directly in GuideSection.tsx', () => {
+    const source = fs.readFileSync(
+      path.join(
+        process.cwd(),
+        'src/modules/projects/components/sections/GuideSection.tsx',
+      ),
+      'utf8',
+    );
+    expect(source).not.toMatch(/assessRisk/);
+    expect(source).toMatch(/ensureRiskAssessment\(project\)/);
+  });
+});
+
+describe('ensureRiskAssessment (shared by SafetySection and GuideSection)', () => {
+  beforeEach(() => {
+    safety.assessRisk.mockReset();
+    safety.getRisk.mockReset();
+  });
+
+  it('returns the stored risk without assessing again', async () => {
+    const { ensureRiskAssessment } = await vi.importActual<
+      typeof import('@/modules/projects/components/sections/risk')
+    >('@/modules/projects/components/sections/risk');
+    safety.getRisk.mockResolvedValue({ level: 'low' });
+
+    await expect(ensureRiskAssessment(makeProject())).resolves.toEqual({
+      level: 'low',
+    });
+    expect(safety.getRisk).toHaveBeenCalledWith('project-1');
+    expect(safety.assessRisk).not.toHaveBeenCalled();
+  });
+
+  it('assesses once when no risk is stored yet', async () => {
+    const { ensureRiskAssessment } = await vi.importActual<
+      typeof import('@/modules/projects/components/sections/risk')
+    >('@/modules/projects/components/sections/risk');
+    safety.getRisk.mockResolvedValue(null);
+    safety.assessRisk.mockResolvedValue({ level: 'high' });
+    const project = makeProject();
+
+    await expect(ensureRiskAssessment(project)).resolves.toEqual({
+      level: 'high',
+    });
+    expect(safety.assessRisk).toHaveBeenCalledTimes(1);
+    expect(safety.assessRisk).toHaveBeenCalledWith(project, null, null);
+  });
+
+  it('is what SafetySection uses too', () => {
+    const source = fs.readFileSync(
+      path.join(
+        process.cwd(),
+        'src/modules/projects/components/sections/SafetySection.tsx',
+      ),
+      'utf8',
+    );
+    expect(source).not.toMatch(/assessRisk|getRisk/);
+    expect(source).toMatch(/ensureRiskAssessment\(project\)/);
   });
 });
 
````
