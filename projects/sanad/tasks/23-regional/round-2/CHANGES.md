# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `4806dd4`

## Files changed by this task so far

```
 projects/sanad/product/content/regions/packs/generic.json                   |  79 +++++
 projects/sanad/product/content/regions/packs/jo.json                        | 330 ++++++++++++++++++
 projects/sanad/product/db/migrations/0023_regional.sql                      |  32 ++
 projects/sanad/product/messages/ar/regions.json                             | 223 ++++++++++++
 projects/sanad/product/messages/en/regions.json                             | 223 ++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx       |  48 +++
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  80 ++++-
 .../sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx |   8 +-
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |   8 +-
 projects/sanad/product/src/app/[locale]/(app)/region/page.tsx               | 337 ++++++++++++++++++
 projects/sanad/product/src/app/api/admin/regional/route.ts                  |  23 ++
 projects/sanad/product/src/app/api/prices/route.ts                          |  23 ++
 projects/sanad/product/src/app/api/regions/[country]/route.ts               |  22 ++
 projects/sanad/product/src/app/api/regions/report/route.ts                  |  11 +
 projects/sanad/product/src/app/api/suppliers/route.ts                       |  26 ++
 projects/sanad/product/src/app/api/suppliers/search/route.ts                |  32 ++
 projects/sanad/product/src/app/api/translate/guide/route.ts                 |  22 ++
 projects/sanad/product/src/db/schema/index.ts                               |   3 +
 projects/sanad/product/src/db/schema/learning.ts                            |  48 +++
 projects/sanad/product/src/lib/unit-defs.ts                                 | 365 ++++++++++++++++++++
 projects/sanad/product/src/lib/unit-parse.ts                                |  92 +++++
 projects/sanad/product/src/lib/units.ts                                     | 254 ++++++++++++++
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  18 +
 projects/sanad/product/src/modules/assistant/prompts.ts                     |   3 +
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  29 +-
 .../sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx     | 156 +++++----
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  10 +-
 projects/sanad/product/src/modules/guides/components/GuideText.tsx          |  67 +++-
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |  18 +-
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      |  24 +-
 projects/sanad/product/src/modules/guides/components/shopping-list.ts       |  90 +++++
 projects/sanad/product/src/modules/guides/display.ts                        |  45 ++-
 projects/sanad/product/src/modules/guides/progress.ts                       |  69 ++--
 projects/sanad/product/src/modules/guides/prompts.ts                        |   6 +-
 projects/sanad/product/src/modules/guides/service.ts                        |   2 +-
 projects/sanad/product/src/modules/identification/prompts.ts                |   6 +
 projects/sanad/product/src/modules/identification/service.ts                |  11 +
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 133 ++------
 .../sanad/product/src/modules/manual-search/components/SearchAnswerView.tsx | 152 +++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |   6 +-
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |   3 +
 .../sanad/product/src/modules/regions/components/AdminRegionalClient.tsx    | 220 ++++++++++++
 .../sanad/product/src/modules/regions/components/GuideLanguageLabel.tsx     |  17 +
 .../sanad/product/src/modules/regions/components/GuideLanguageSwitch.tsx    | 165 +++++++++
 projects/sanad/product/src/modules/regions/components/MaterialPriceCell.tsx |  65 ++++
 .../sanad/product/src/modules/regions/components/MaterialPriceTotal.tsx     |  48 +++
 projects/sanad/product/src/modules/regions/components/PriceNotesPanel.tsx   | 271 +++++++++++++++
 .../product/src/modules/regions/components/RegionElectricitySection.tsx     |  88 +++++
 .../sanad/product/src/modules/regions/components/RegionNotesSections.tsx    |  61 ++++
 projects/sanad/product/src/modules/regions/components/RegionReportForm.tsx  | 135 ++++++++
 .../sanad/product/src/modules/regions/components/RegionStatementMeta.tsx    |  62 ++++
 projects/sanad/product/src/modules/regions/components/SupplierAddForm.tsx   | 224 ++++++++++++
 .../sanad/product/src/modules/regions/components/SupplierSearchPanel.tsx    | 259 ++++++++++++++
 projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx    | 113 ++++++
 projects/sanad/product/src/modules/regions/data-shared.ts                   | 116 +++++++
 projects/sanad/product/src/modules/regions/data.ts                          | 206 +++++++++++
 projects/sanad/product/src/modules/regions/guide-switch.ts                  | 224 ++++++++++++
 projects/sanad/product/src/modules/regions/jobs.ts                          |  50 ++-
 projects/sanad/product/src/modules/regions/material-prices.ts               | 107 ++++++
 projects/sanad/product/src/modules/regions/packs.ts                         | 266 +++++++++++++++
 projects/sanad/product/src/modules/regions/prices.ts                        | 218 ++++++++++++
 projects/sanad/product/src/modules/regions/prompts.ts                       |  58 ++++
 projects/sanad/product/src/modules/regions/service.ts                       |   8 +
 projects/sanad/product/src/modules/regions/supplier-search.ts               | 381 +++++++++++++++++++++
 projects/sanad/product/src/modules/regions/suppliers.ts                     | 214 ++++++++++++
 projects/sanad/product/src/modules/regions/translate-ai.ts                  | 221 ++++++++++++
 projects/sanad/product/src/modules/regions/translate-job.ts                 | 150 ++++++++
 projects/sanad/product/src/modules/regions/translate-shared.ts              | 149 ++++++++
 projects/sanad/product/src/modules/regions/translate.ts                     | 252 ++++++++++++++
 projects/sanad/product/src/modules/regions/translation-checks.ts            | 269 +++++++++++++++
 projects/sanad/product/src/modules/regions/translation-fields.ts            | 300 ++++++++++++++++
 projects/sanad/product/src/modules/regions/types.ts                         | 369 ++++++++++++++++++++
 projects/sanad/product/src/modules/regions/user-data.ts                     |  24 +-
 projects/sanad/product/src/modules/safety/service.ts                        |  40 ++-
 projects/sanad/product/src/server/ai/scripted-regions.ts                    | 124 +++++++
 projects/sanad/product/src/server/ai/scripted.ts                            |   9 +
 projects/sanad/product/tests/e2e/regions.spec.ts                            | 290 ++++++++++++++++
 projects/sanad/product/tests/fixtures/ai/regions.suppliers.json             |  23 ++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   9 +
 projects/sanad/product/tests/unit/accounts/regional-seed.ts                 |  78 +++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/regions/arabic-plurals.test.ts            |  29 ++
 projects/sanad/product/tests/unit/regions/packs.test.ts                     | 187 ++++++++++
 projects/sanad/product/tests/unit/regions/regional-data.test.ts             | 329 ++++++++++++++++++
 projects/sanad/product/tests/unit/regions/translation-checks.test.ts        | 145 ++++++++
 projects/sanad/product/tests/unit/regions/translation-job.test.ts           | 361 ++++++++++++++++++++
 projects/sanad/product/tests/unit/regions/units.test.ts                     | 133 ++++++++
 projects/sanad/product/tests/unit/senior/23-regional/data-service.test.ts   | 463 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/fix-a2.test.ts         |  28 ++
 projects/sanad/product/tests/unit/senior/23-regional/helpers.ts             | 263 ++++++++++++++
 .../product/tests/unit/senior/23-regional/packs-licensing-prompts.test.ts   | 519 ++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/routes.test.ts         | 660 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/23-regional/translation-checks.edge.test.ts   | 343 +++++++++++++++++++
 .../sanad/product/tests/unit/senior/23-regional/translation-service.test.ts | 425 +++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/ui-and-prices.test.ts  | 306 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/units.edge.test.ts     | 264 +++++++++++++++
 97 files changed, 13243 insertions(+), 235 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/regions/packs/generic.json b/projects/sanad/product/content/regions/packs/generic.json
index 0495ba8..e975753 100644
--- a/projects/sanad/product/content/regions/packs/generic.json
+++ b/projects/sanad/product/content/regions/packs/generic.json
@@ -12,6 +12,7 @@
     "frequency": null,
     "plugTypes": [],
     "notes": "Mains voltage, frequency and plug types differ by country. Check the actual socket and ask a local electrician.",
+    "notesAr": "يختلف جهد الكهرباء وترددها وأنواع القوابس من بلد إلى آخر. افحص المقبس الفعلي واسأل كهربائياً محلياً.",
     "source": null,
     "checkedOn": "2026-12-18",
     "certainty": "general"
@@ -57,9 +58,9 @@
   "licensedWork": [
     {
       "work": "Electrical, gas, well and structural work",
-      "workAr": "الأعمال الكهربائية والغازية وأعمال الآبار والأعمال الإنشائية",
+      "workAr": "أعمال الكهرباء والغاز والآبار والأعمال الإنشائية",
       "rule": "Ask the local authority or a licensed professional before electrical, gas, well or structural work",
-      "ruleAr": "اسأل السلطة المحلية أو مختصاً مرخّصاً قبل الأعمال الكهربائية أو الغازية أو أعمال الآبار أو الأعمال الإنشائية",
+      "ruleAr": "اسأل الجهة المحلية المختصة أو مختصاً مرخّصاً قبل البدء بأعمال الكهرباء أو الغاز أو الآبار أو الأعمال الإنشائية",
       "ruleIds": [
         "gas_systems",
         "electrical_panel_meter_supply",
diff --git a/projects/sanad/product/content/regions/packs/jo.json b/projects/sanad/product/content/regions/packs/jo.json
index 967d3be..bd6ae02 100644
--- a/projects/sanad/product/content/regions/packs/jo.json
+++ b/projects/sanad/product/content/regions/packs/jo.json
@@ -10,13 +10,14 @@
   "electricity": {
     "voltage": 230,
     "frequency": 50,
-    "plugTypes": ["C", "D", "F", "G", "J"],
-    "notes": "Sources differ: look at the actual socket before buying a plug or adapter.",
+    "plugTypes": ["C", "F", "G"],
+    "notes": "Sources differ: the most common sockets take type C (and type A) plugs, and type F and G are also used. Look at the actual socket before buying a plug or adapter.",
+    "notesAr": "تختلف المصادر: أكثر المقابس انتشاراً تقبل القوابس من النوع C (والنوع A)، وتُستخدم أيضاً الأنواع F وG. انظر إلى المقبس الفعلي قبل شراء قابس أو محوّل.",
     "source": {
-      "title": "CIA World Factbook: Jordan travel facts",
-      "url": "https://www.cia.gov/the-world-factbook/countries/jordan/travel-facts/"
+      "title": "WorldStandards: Power plug, socket and mains voltage in Jordan",
+      "url": "https://www.worldstandards.eu/electricity/plug-voltage-by-country/jordan/"
     },
-    "checkedOn": "2026-12-18",
+    "checkedOn": "2026-12-20",
     "certainty": "reported"
   },
   "emergency": null,
@@ -127,9 +128,9 @@
   "licensedWork": [
     {
       "work": "Electrical, gas, well and structural work",
-      "workAr": "الأعمال الكهربائية والغازية وأعمال الآبار والأعمال الإنشائية",
+      "workAr": "أعمال الكهرباء والغاز والآبار والأعمال الإنشائية",
       "rule": "Ask the local authority or a licensed professional before electrical, gas, well or structural work",
-      "ruleAr": "اسأل السلطة المحلية أو مختصاً مرخّصاً قبل الأعمال الكهربائية أو الغازية أو أعمال الآبار أو الأعمال الإنشائية",
+      "ruleAr": "اسأل الجهة المحلية المختصة أو مختصاً مرخّصاً قبل البدء بأعمال الكهرباء أو الغاز أو الآبار أو الأعمال الإنشائية",
       "ruleIds": [
         "gas_systems",
         "electrical_panel_meter_supply",
diff --git a/projects/sanad/product/messages/ar/regions.json b/projects/sanad/product/messages/ar/regions.json
index d17b1f7..00720c9 100644
--- a/projects/sanad/product/messages/ar/regions.json
+++ b/projects/sanad/product/messages/ar/regions.json
@@ -132,7 +132,7 @@
     "priceColumn": "السعر",
     "total": "مجموع الأسعار التي تراها: {amount} {currency}",
     "totalNote": "تُجمع الأسعار بعملة {currency} فقط كما هي مذكورة، دون ضربها في الكمية.",
-    "missingCount": "{count, plural, =0 {كل عنصر له سعر معروف} one {عنصر واحد لا سعر له} other {# عناصر لا سعر لها}}",
+    "missingCount": "{count, plural, =0 {كل عنصر له سعر معروف} one {عنصر واحد لا سعر له} two {عنصران لا سعر لهما} few {# عناصر لا سعر لها} many {# عنصراً لا سعر له} other {# عنصر لا سعر له}}",
     "otherCurrencyNote": "بعض الأسعار بعملة أخرى ولا تدخل في المجموع."
   },
   "languageSwitch": {
@@ -143,7 +143,7 @@
     "rateLimited": "استخدمت كل طلبات الترجمة لهذا اليوم. حاول غداً.",
     "unavailable": "الترجمة غير متاحة الآن.",
     "untranslatedTitle": "بعض الأجزاء بقيت باللغة الأصلية",
-    "untranslatedCount": "{count, plural, =0 {كل الأجزاء مترجمة} one {جزء واحد ما زال باللغة الأصلية} other {# أجزاء ما زالت باللغة الأصلية}}",
+    "untranslatedCount": "{count, plural, =0 {كل الأجزاء مترجمة} one {جزء واحد ما زال باللغة الأصلية} two {جزءان ما زالا باللغة الأصلية} few {# أجزاء ما زالت باللغة الأصلية} many {# جزءاً ما زال باللغة الأصلية} other {# جزء ما زال باللغة الأصلية}}",
     "untranslatedStepNotice": "بعض أجزاء هذه الخطوة لم تُترجم وتظهر باللغة الأصلية.",
     "languageNames": {
       "en": "English",
@@ -163,7 +163,7 @@
     "areaMm2": "مليمتر مربع",
     "areaM2": "متر مربع",
     "areaDunum": "دونم",
-    "areaAcre": "فدان",
+    "areaAcre": "إيكر",
     "areaHa": "هكتار",
     "areaFt2": "قدم مربع",
     "volumeL": "لتر",
diff --git a/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
index 47bf93e..e431215 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
@@ -1,7 +1,6 @@
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
-import { ExternalLink } from 'lucide-react';
 import {
   Badge,
   Card,
@@ -13,7 +12,14 @@ import {
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { formatMoney } from '@/lib/units';
+import { RegionElectricitySection } from '@/modules/regions/components/RegionElectricitySection';
+import { RegionNotesSections } from '@/modules/regions/components/RegionNotesSections';
 import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
+import {
+  RegionStatementMeta,
+  certaintyTone,
+  localizedPackText,
+} from '@/modules/regions/components/RegionStatementMeta';
 import { SuppliersPanel } from '@/modules/regions/components/SuppliersPanel';
 import { PriceNotesPanel } from '@/modules/regions/components/PriceNotesPanel';
 import {
@@ -24,7 +30,6 @@ import {
 } from '@/modules/regions/service';
 import type {
   PriceNoteView,
-  RegionCertainty,
   RegionSource,
   SupplierSearchView,
   SupplierView,
@@ -37,14 +42,6 @@ type RegionPageProps = {
   params: Promise<{ locale: string }>;
 };
 
-function localizedPackText(
-  text: string,
-  textAr: string | undefined,
-  locale: LocaleCode,
-): string {
-  return locale === 'ar' ? textAr || text : text;
-}
-
 export default async function RegionPage({ params }: RegionPageProps) {
   const { locale } = await params;
   if (!hasLocale(routing.locales, locale)) {
@@ -72,45 +69,6 @@ export default async function RegionPage({ params }: RegionPageProps) {
     initialSearch = searchRow;
   }
 
-  const certaintyTone = (
-    certainty: RegionCertainty,
-  ): 'success' | 'info' | 'neutral' => {
-    if (certainty === 'official') return 'success';
-    if (certainty === 'reported') return 'info';
-    return 'neutral';
-  };
-
-  const statementMeta = (
-    certainty: RegionCertainty,
-    source: RegionSource | null,
-    checkedOn: string,
-  ) => (
-    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
-      <Badge tone={certaintyTone(certainty)}>
-        {t(`certainty.${certainty}`)}
-      </Badge>
-      {source ? (
-        <a
-          href={source.url}
-          target="_blank"
-          rel="noopener noreferrer"
-          data-testid="region-source-link"
-          className="inline-flex min-h-9 items-center gap-1 break-all font-medium text-primary underline underline-offset-2"
-        >
-          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
-          <span dir="auto">{source.title}</span>
-        </a>
-      ) : (
-        <span>{t('statement.noSource')}</span>
-      )}
-      {checkedOn ? (
-        <span>
-          <Tech>{t('statement.checkedOn', { date: checkedOn })}</Tech>
-        </span>
-      ) : null}
-    </div>
-  );
-
   const countryName = pack.name[pageLocale] || pack.name.en;
   const currencyName =
     pack.currencyInfo.name[pageLocale] || pack.currencyInfo.name.en;
@@ -183,68 +141,11 @@ export default async function RegionPage({ params }: RegionPageProps) {
         </dl>
       </Card>
 
-      <Section title={t('sections.electricity')}>
-        <Card padding="md">
-          <div className="flex flex-col gap-3 text-sm text-ink">
-            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
-              <div>
-                <dt className="text-xs font-semibold text-muted">
-                  {t('sections.voltage')}
-                </dt>
-                <dd className="mt-0.5 font-medium" dir="auto">
-                  {pack.electricity.voltage !== null
-                    ? t('sections.voltageValue', {
-                        value: pack.electricity.voltage,
-                      })
-                    : t('sections.unknownValue')}
-                </dd>
-              </div>
-              <div>
-                <dt className="text-xs font-semibold text-muted">
-                  {t('sections.frequency')}
-                </dt>
-                <dd className="mt-0.5 font-medium" dir="auto">
-                  {pack.electricity.frequency !== null
-                    ? t('sections.frequencyValue', {
-                        value: pack.electricity.frequency,
-                      })
-                    : t('sections.unknownValue')}
-                </dd>
-              </div>
-              <div>
-                <dt className="text-xs font-semibold text-muted">
-                  {t('sections.plugTypes')}
-                </dt>
-                <dd className="mt-0.5 font-medium">
-                  {pack.electricity.plugTypes.length > 0 ? (
-                    <Tech>
-                      {pack.electricity.plugTypes.join(', ')}
-                    </Tech>
-                  ) : (
-                    t('sections.unknownValue')
-                  )}
-                </dd>
-              </div>
-            </dl>
-            <p className="max-w-[68ch] text-sm text-muted" dir="auto">
-              {localizedPackText(
-                pack.electricity.notes,
-                pack.electricity.notesAr,
-                pageLocale,
-              )}
-            </p>
-            {statementMeta(
-              pack.electricity.certainty,
-              pack.electricity.source,
-              pack.electricity.checkedOn,
-            )}
-            <RegionReportForm
-              country={reportCountry}
-              statementKey="electricity"
-            />
-          </div>
-        </Card>
-      </Section>
+      <RegionElectricitySection
+        electricity={pack.electricity}
+        locale={pageLocale}
+        reportCountry={reportCountry}
+      />
 
       <Section title={t('sections.emergency')}>
         <Card padding="md">
@@ -263,11 +164,11 @@ export default async function RegionPage({ params }: RegionPageProps) {
                     })}
                   </p>
                 ) : null}
-                {statementMeta(
-                  'official',
-                  emergencySource,
-                  emergency.checkedAt ?? '',
-                )}
+                <RegionStatementMeta
+                  certainty="official"
+                  source={emergencySource}
+                  checkedOn={emergency.checkedAt ?? ''}
+                />
               </>
             ) : (
               <>
@@ -278,7 +179,11 @@ export default async function RegionPage({ params }: RegionPageProps) {
                     pageLocale,
                   )}
                 </p>
-                {statementMeta('general', null, emergency.checkedAt ?? '')}
+                <RegionStatementMeta
+                  certainty="general"
+                  source={null}
+                  checkedOn={emergency.checkedAt ?? ''}
+                />
               </>
             )}
             <RegionReportForm country={reportCountry} statementKey="emergency" />
@@ -286,39 +191,11 @@ export default async function RegionPage({ params }: RegionPageProps) {
         </Card>
       </Section>
 
-      {(
-        [
-          ['climate', pack.climateNotes, t('sections.climate')],
-          ['water', pack.waterNotes, t('sections.water')],
-          ['building', pack.buildingPractices, t('sections.building')],
-          ['agriculture', pack.agricultureNotes, t('sections.agriculture')],
-        ] as const
-      ).map(([key, notes, title]) =>
-        notes.length > 0 ? (
-          <Section key={key} title={title}>
-            <div className="flex flex-col gap-3">
-              {notes.map((note, index) => (
-                <Card key={`${key}-${index}`} padding="md">
-                  <div className="flex flex-col gap-3 text-sm text-ink">
-                    <p className="max-w-[68ch]" dir="auto">
-                      {localizedPackText(note.text, note.textAr, pageLocale)}
-                    </p>
-                    {statementMeta(
-                      note.certainty,
-                      note.source,
-                      note.checkedOn,
-                    )}
-                    <RegionReportForm
-                      country={reportCountry}
-                      statementKey={`${key}[${index}]`}
-                    />
-                  </div>
-                </Card>
-              ))}
-            </div>
-          </Section>
-        ) : null,
-      )}
+      <RegionNotesSections
+        pack={pack}
+        locale={pageLocale}
+        reportCountry={reportCountry}
+      />
 
       {pack.localTerms.length > 0 ? (
         <Section
@@ -372,11 +249,11 @@ export default async function RegionPage({ params }: RegionPageProps) {
                   <p className="max-w-[68ch]" dir="auto">
                     {localizedPackText(entry.rule, entry.ruleAr, pageLocale)}
                   </p>
-                  {statementMeta(
-                    entry.certainty,
-                    entry.source,
-                    entry.checkedOn,
-                  )}
+                  <RegionStatementMeta
+                    certainty={entry.certainty}
+                    source={entry.source}
+                    checkedOn={entry.checkedOn}
+                  />
                   <RegionReportForm
                     country={reportCountry}
                     statementKey={`licensedWork[${index}]`}
@@ -415,11 +292,11 @@ export default async function RegionPage({ params }: RegionPageProps) {
                       {authority.url}
                     </a>
                   ) : null}
-                  {statementMeta(
-                    authority.certainty,
-                    authority.source,
-                    authority.checkedOn,
-                  )}
+                  <RegionStatementMeta
+                    certainty={authority.certainty}
+                    source={authority.source}
+                    checkedOn={authority.checkedOn}
+                  />
                   <RegionReportForm
                     country={reportCountry}
                     statementKey={`authority[${index}]`}
diff --git a/projects/sanad/product/src/lib/unit-defs.ts b/projects/sanad/product/src/lib/unit-defs.ts
new file mode 100644
index 0000000..f622b62
--- /dev/null
+++ b/projects/sanad/product/src/lib/unit-defs.ts
@@ -0,0 +1,365 @@
+// The unit table and the names people write for each unit (English and Arabic);
+// pure, usable in both browser and server.
+import {
+  ACRE_TO_M2,
+  DUNUM_TO_M2,
+  INCHES_TO_MM,
+  PSI_TO_KPA,
+  US_GALLON_TO_LITERS,
+} from './hydraulics/units';
+
+export type UnitCategory =
+  | 'length'
+  | 'area'
+  | 'volume'
+  | 'flow'
+  | 'pressure'
+  | 'torque'
+  | 'temperature'
+  | 'power'
+  | 'mass';
+
+export type UnitSystemKind = 'metric' | 'imperial' | 'regional';
+
+export type UnitDef = {
+  id: string;
+  key: string;
+  category: UnitCategory;
+  system: UnitSystemKind;
+  factor: number;
+  offset?: number;
+};
+
+export const UNIT_DEFS: readonly UnitDef[] = [
+  // length, base metre
+  { id: 'mm', key: 'mm', category: 'length', system: 'metric', factor: 0.001 },
+  { id: 'cm', key: 'cm', category: 'length', system: 'metric', factor: 0.01 },
+  { id: 'm', key: 'm', category: 'length', system: 'metric', factor: 1 },
+  { id: 'km', key: 'km', category: 'length', system: 'metric', factor: 1000 },
+  { id: 'in', key: 'in', category: 'length', system: 'imperial', factor: INCHES_TO_MM / 1000 },
+  { id: 'ft', key: 'ft', category: 'length', system: 'imperial', factor: 0.3048 },
+  { id: 'yd', key: 'yd', category: 'length', system: 'imperial', factor: 0.9144 },
+  // area, base square metre
+  { id: 'mm2', key: 'areaMm2', category: 'area', system: 'metric', factor: 0.000001 },
+  { id: 'm2', key: 'areaM2', category: 'area', system: 'metric', factor: 1 },
+  { id: 'dunum', key: 'areaDunum', category: 'area', system: 'regional', factor: DUNUM_TO_M2 },
+  { id: 'acre', key: 'areaAcre', category: 'area', system: 'imperial', factor: ACRE_TO_M2 },
+  { id: 'ha', key: 'areaHa', category: 'area', system: 'metric', factor: 10_000 },
+  { id: 'ft2', key: 'areaFt2', category: 'area', system: 'imperial', factor: 0.09290304 },
+  // volume, base litre
+  { id: 'ml', key: 'volumeMl', category: 'volume', system: 'metric', factor: 0.001 },
+  { id: 'l', key: 'volumeL', category: 'volume', system: 'metric', factor: 1 },
+  { id: 'm3', key: 'volumeM3', category: 'volume', system: 'metric', factor: 1000 },
+  { id: 'gal', key: 'volumeGal', category: 'volume', system: 'imperial', factor: US_GALLON_TO_LITERS },
+  { id: 'ft3', key: 'volumeM3', category: 'volume', system: 'imperial', factor: 28.316846592 },
+  // flow, base litre per minute
+  { id: 'lmin', key: 'flowLmin', category: 'flow', system: 'metric', factor: 1 },
+  { id: 'lps', key: 'flowLps', category: 'flow', system: 'metric', factor: 60 },
+  { id: 'm3h', key: 'flowM3h', category: 'flow', system: 'metric', factor: 1000 / 60 },
+  { id: 'gpm', key: 'flowGpm', category: 'flow', system: 'imperial', factor: US_GALLON_TO_LITERS },
+  // pressure, base kPa
+  { id: 'pa', key: 'pressurePa', category: 'pressure', system: 'metric', factor: 0.001 },
+  { id: 'kpa', key: 'pressureKpa', category: 'pressure', system: 'metric', factor: 1 },
+  { id: 'mpa', key: 'pressureMpa', category: 'pressure', system: 'metric', factor: 1000 },
+  { id: 'bar', key: 'pressureBar', category: 'pressure', system: 'metric', factor: 100 },
+  { id: 'psi', key: 'pressurePsi', category: 'pressure', system: 'imperial', factor: PSI_TO_KPA },
+  // torque, base N·m
+  { id: 'nm', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1 },
+  { id: 'nmk', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1000 },
+  { id: 'lbfft', key: 'torqueLbfft', category: 'torque', system: 'imperial', factor: 1.3558179483314 },
+  { id: 'lbfin', key: 'torqueLbfin', category: 'torque', system: 'imperial', factor: 1.3558179483314 / 12 },
+  // temperature, base Celsius (affine)
+  { id: 'c', key: 'tempC', category: 'temperature', system: 'metric', factor: 1 },
+  { id: 'f', key: 'tempF', category: 'temperature', system: 'imperial', factor: 5 / 9, offset: -32 },
+  // power, base watt
+  { id: 'w', key: 'powerW', category: 'power', system: 'metric', factor: 1 },
+  { id: 'kw', key: 'powerKw', category: 'power', system: 'metric', factor: 1000 },
+  { id: 'hp', key: 'powerHp', category: 'power', system: 'imperial', factor: 745.6998715822702 },
+  // mass, base gram
+  { id: 'g', key: 'massG', category: 'mass', system: 'metric', factor: 1 },
+  { id: 'kg', key: 'massKg', category: 'mass', system: 'metric', factor: 1000 },
+  { id: 'lb', key: 'massLb', category: 'mass', system: 'imperial', factor: 453.59237 },
+  { id: 'oz', key: 'massOz', category: 'mass', system: 'imperial', factor: 28.349523125 },
+];
+
+export const UNIT_BY_ID = new Map<string, UnitDef>(UNIT_DEFS.map((def) => [def.id, def]));
+
+export function normalizeUnitKey(raw: string): string {
+  return raw
+    .trim()
+    .normalize('NFKC')
+    .toLowerCase()
+    .replace(/[°º˚]/g, 'deg')
+    .replace(/²/g, '2')
+    .replace(/³/g, '3')
+    .replace(/[µμ]/g, 'u')
+    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '');
+}
+
+const UNIT_ALIASES: Record<string, string> = {
+  mm: 'mm',
+  millimetre: 'mm',
+  millimetres: 'mm',
+  millimeter: 'mm',
+  millimeters: 'mm',
+  مم: 'mm',
+  مليمتر: 'mm',
+  ملم: 'mm',
+  cm: 'cm',
+  centimetre: 'cm',
+  centimetres: 'cm',
+  centimeter: 'cm',
+  centimeters: 'cm',
+  سم: 'cm',
+  سنتيمتر: 'cm',
+  m: 'm',
+  metre: 'm',
+  metres: 'm',
+  meter: 'm',
+  meters: 'm',
+  متر: 'm',
+  امتار: 'm',
+  km: 'km',
+  kilometre: 'km',
+  kilometres: 'km',
+  kilometer: 'km',
+  kilometers: 'km',
+  كم: 'km',
+  كلم: 'km',
+  in: 'in',
+  inch: 'in',
+  inches: 'in',
+  inch2: 'in',
+  بوصة: 'in',
+  انش: 'in',
+  إنش: 'in',
+  '"': 'in',
+  ft: 'ft',
+  foot: 'ft',
+  feet: 'ft',
+  قدم: 'ft',
+  اقدام: 'ft',
+  yd: 'yd',
+  yard: 'yd',
+  yards: 'yd',
+  ياردة: 'yd',
+  mm2: 'mm2',
+  sqmm: 'mm2',
+  squaremillimetre: 'mm2',
+  squaremillimetres: 'mm2',
+  squaremillimeter: 'mm2',
+  squaremillimeters: 'mm2',
+  مم2: 'mm2',
+  مممربع: 'mm2',
+  ملممربع: 'mm2',
+  مليمترمربع: 'mm2',
+  m2: 'm2',
+  sqm: 'm2',
+  squaremetre: 'm2',
+  squaremetres: 'm2',
+  squaremeter: 'm2',
+  squaremeters: 'm2',
+  مترمربع: 'm2',
+  م2: 'm2',
+  dunum: 'dunum',
+  dunums: 'dunum',
+  donum: 'dunum',
+  donums: 'dunum',
+  دونم: 'dunum',
+  دونوم: 'dunum',
+  دونمات: 'dunum',
+  acre: 'acre',
+  acres: 'acre',
+  أكر: 'acre',
+  إيكر: 'acre',
+  ha: 'ha',
+  hectare: 'ha',
+  hectares: 'ha',
+  هكتار: 'ha',
+  هكتارات: 'ha',
+  ft2: 'ft2',
+  sqft: 'ft2',
+  squarefoot: 'ft2',
+  squarefeet: 'ft2',
+  قدممربع: 'ft2',
+  ml: 'ml',
+  millilitre: 'ml',
+  millilitres: 'ml',
+  milliliter: 'ml',
+  milliliters: 'ml',
+  مل: 'ml',
+  مليلتر: 'ml',
+  l: 'l',
+  liter: 'l',
+  liters: 'l',
+  litre: 'l',
+  litres: 'l',
+  لتر: 'l',
+  لترات: 'l',
+  ليتر: 'l',
+  m3: 'm3',
+  cubicmetre: 'm3',
+  cubicmetres: 'm3',
+  cubicmeter: 'm3',
+  cubicmeters: 'm3',
+  مترمكعب: 'm3',
+  م3: 'm3',
+  gal: 'gal',
+  gallon: 'gal',
+  gallons: 'gal',
+  غالون: 'gal',
+  جالون: 'gal',
+  ft3: 'ft3',
+  cubicfoot: 'ft3',
+  cubicfeet: 'ft3',
+  lmin: 'lmin',
+  lpm: 'lmin',
+  literperminute: 'lmin',
+  litersperminute: 'lmin',
+  litreperminute: 'lmin',
+  litresperminute: 'lmin',
+  لتردقيقة: 'lmin',
+  للدقيقة: 'lmin',
+  lps: 'lps',
+  ls: 'lps',
+  literpersecond: 'lps',
+  literspersecond: 'lps',
+  litreperminute2: 'lps',
+  لترثانية: 'lps',
+  m3h: 'm3h',
+  m3hr: 'm3h',
+  cubicmetreperhour: 'm3h',
+  cubicmeterperhour: 'm3h',
+  مترمكعسالساعة: 'm3h',
+  مترمكعبساعة: 'm3h',
+  م3ساعة: 'm3h',
+  gpm: 'gpm',
+  galmin: 'gpm',
+  gallonperminute: 'gpm',
+  gallonsperminute: 'gpm',
+  غالونالدقيقة: 'gpm',
+  pa: 'pa',
+  pascal: 'pa',
+  pascals: 'pa',
+  باسكال: 'pa',
+  kpa: 'kpa',
+  kilopascal: 'kpa',
+  kilopascals: 'kpa',
+  كيلوباسكال: 'kpa',
+  كيلوباسكال2: 'kpa',
+  mpa: 'mpa',
+  megapascal: 'mpa',
+  megapascals: 'mpa',
+  ميغاباسكال: 'mpa',
+  ميجاباسكال: 'mpa',
+  bar: 'bar',
+  bars: 'bar',
+  بار: 'bar',
+  psi: 'psi',
+  psig: 'psi',
+  psia: 'psi',
+  رطلبوصةمربعة: 'psi',
+  رطللكلبوصةمربعة: 'psi',
+  nm: 'nm',
+  newtonmetre: 'nm',
+  newtonmetres: 'nm',
+  newtonmeter: 'nm',
+  newtonmeters: 'nm',
+  نيوتنمتر: 'nm',
+  'ن م': 'nm',
+  نم: 'nm',
+  nmk: 'nmk',
+  knm: 'nmk',
+  lbfft: 'lbfft',
+  lbft: 'lbfft',
+  ftlbf: 'lbfft',
+  ftlb: 'lbfft',
+  ftlbs: 'lbfft',
+  poundfoot: 'lbfft',
+  poundfeet: 'lbfft',
+  رطلفدم: 'lbfft',
+  رطلقدم: 'lbfft',
+  lbfin: 'lbfin',
+  inlb: 'lbfin',
+  inchpound: 'lbfin',
+  رطلبوصة: 'lbfin',
+  c: 'c',
+  degc: 'c',
+  celsius: 'c',
+  centigrade: 'c',
+  مئوية: 'c',
+  درجةمئوية: 'c',
+  f: 'f',
+  degf: 'f',
+  fahrenheit: 'f',
+  فهرنهايت: 'f',
+  درجةفهرنهايت: 'f',
+  w: 'w',
+  watt: 'w',
+  watts: 'w',
+  واط: 'w',
+  وات: 'w',
+  kw: 'kw',
+  kilowatt: 'kw',
+  kilowatts: 'kw',
+  كيلوواط: 'kw',
+  كيلووات: 'kw',
+  hp: 'hp',
+  horsepower: 'hp',
+  حصان: 'hp',
+  mg: 'mg',
+  milligram: 'mg',
+  milligrams: 'mg',
+  g: 'g',
+  gram: 'g',
+  grams: 'g',
+  غرام: 'g',
+  جم: 'g',
+  kg: 'kg',
+  kilogram: 'kg',
+  kilograms: 'kg',
+  كجم: 'kg',
+  كغ: 'kg',
+  كيلوغرام: 'kg',
+  lb: 'lb',
+  lbs: 'lb',
+  pound: 'lb',
+  pounds: 'lb',
+  رطل: 'lb',
+  oz: 'oz',
+  ounce: 'oz',
+  ounces: 'oz',
+  أونصة: 'oz',
+  اونصة: 'oz',
+};
+
+// Normalize the alias table keys too, so keys such as "N·m" and Arabic
+// spacing variants all resolve through the same lookup.
+const NORMALIZED_ALIASES = new Map<string, string>();
+for (const [alias, id] of Object.entries(UNIT_ALIASES)) {
+  NORMALIZED_ALIASES.set(normalizeUnitKey(alias), id);
+}
+NORMALIZED_ALIASES.set('دونم', 'dunum');
+NORMALIZED_ALIASES.set('مترمربع', 'm2');
+NORMALIZED_ALIASES.set('نيوتنمتر', 'nm');
+NORMALIZED_ALIASES.set('رطلقدم', 'lbfft');
+
+export function findUnit(raw: string | null | undefined): UnitDef | null {
+  if (!raw) {
+    return null;
+  }
+  const trimmed = raw.trim();
+  if (trimmed === '"') {
+    return UNIT_BY_ID.get('in') ?? null;
+  }
+  const key = normalizeUnitKey(trimmed);
+  const id = NORMALIZED_ALIASES.get(key) ?? NORMALIZED_ALIASES.get(trimmed.toLowerCase());
+  if (!id) {
+    return null;
+  }
+  return UNIT_BY_ID.get(id) ?? null;
+}
+
+export function unitChoose(id: string): UnitDef | null {
+  return UNIT_BY_ID.get(id) ?? null;
+}
diff --git a/projects/sanad/product/src/lib/unit-parse.ts b/projects/sanad/product/src/lib/unit-parse.ts
new file mode 100644
index 0000000..7094531
--- /dev/null
+++ b/projects/sanad/product/src/lib/unit-parse.ts
@@ -0,0 +1,92 @@
+// Reading a measurement as written ("2.5", "10-12", "٢٫٥ bar"); pure, usable in
+// both browser and server.
+import { normalizeNumericText, parseNumber } from './hydraulics/units';
+import { findUnit } from './unit-defs';
+
+export type ParsedValue =
+  | { kind: 'single'; text: string; value: number }
+  | { kind: 'range'; first: string; second: string; firstValue: number; secondValue: number; separator: string };
+
+export function parseSingleNumber(raw: string): number | null {
+  const cleaned = raw.trim();
+  if (!cleaned) {
+    return null;
+  }
+  // parseNumber handles Arabic-Indic and Persian digits, decimal commas and
+  // Arabic decimal separators through normalizeNumericText.
+  const normalized = normalizeNumericText(cleaned);
+  if (/^-?\d+(?:[.,]\d+)?$/.test(normalized)) {
+    return parseNumber(normalized);
+  }
+  return null;
+}
+
+export function parseValue(raw: string): ParsedValue | null {
+  const text = raw.trim();
+  if (!text) {
+    return null;
+  }
+  const rangeMatch =
+    /^(.+?)\s*(–|—|−|-|\bto\b|(?<![\p{L}])إلى(?![\p{L}]))\s*(.+)$/iu.exec(
+      text,
+    );
+  if (rangeMatch) {
+    const first = (rangeMatch[1] ?? '').trim();
+    const separator = (rangeMatch[2] ?? '–').trim();
+    const second = (rangeMatch[3] ?? '').trim();
+    const firstValue = parseSingleNumber(first);
+    const secondValue = parseSingleNumber(second);
+    if (firstValue !== null && secondValue !== null) {
+      return {
+        kind: 'range',
+        first,
+        second,
+        firstValue,
+        secondValue,
+        separator: separator.toLowerCase() === 'to' ? '–' : separator,
+      };
+    }
+  }
+  const value = parseSingleNumber(text);
+  if (value === null) {
+    return null;
+  }
+  return { kind: 'single', text, value };
+}
+
+export function splitValueAndUnit(
+  value: string | number,
+  unit: string | null | undefined,
+): { valueText: string; unitText: string; original: string; unitWasSeparate: boolean } {
+  const rawValue = typeof value === 'number' ? String(value) : String(value ?? '').trim();
+  const rawUnit = typeof unit === 'string' ? unit.trim() : '';
+  if (rawUnit.length > 0) {
+    return {
+      valueText: rawValue,
+      unitText: rawUnit,
+      original: `${rawValue} ${rawUnit}`,
+      unitWasSeparate: true,
+    };
+  }
+  for (let index = rawValue.length - 1; index > 0; index -= 1) {
+    const candidateValue = rawValue.slice(0, index).trim();
+    const candidateUnit = rawValue.slice(index).trim();
+    if (!candidateValue || !candidateUnit) {
+      continue;
+    }
+    if (findUnit(candidateUnit) && parseValue(candidateValue)) {
+      return {
+        valueText: candidateValue,
+        unitText: candidateUnit,
+        original: rawValue,
+        unitWasSeparate: false,
+      };
+    }
+  }
+  return {
+    valueText: rawValue,
+    unitText: '',
+    original: rawValue,
+    unitWasSeparate: false,
+  };
+}
diff --git a/projects/sanad/product/src/lib/units.ts b/projects/sanad/product/src/lib/units.ts
index ccc00cc..fe6c4f8 100644
--- a/projects/sanad/product/src/lib/units.ts
+++ b/projects/sanad/product/src/lib/units.ts
@@ -4,14 +4,12 @@ import enRegions from '../../messages/en/regions.json';
 import type { LocaleCode, UnitsSystem } from '@/db/schema';
 import currenciesData from '../../content/regions/currencies.json';
 import {
-  ACRE_TO_M2,
-  DUNUM_TO_M2,
-  INCHES_TO_MM,
-  PSI_TO_KPA,
-  US_GALLON_TO_LITERS,
-  normalizeNumericText,
-  parseNumber,
-} from './hydraulics/units';
+  UNIT_BY_ID,
+  findUnit,
+  unitChoose,
+  type UnitDef,
+} from './unit-defs';
+import { parseValue, splitValueAndUnit } from './unit-parse';
 
 export type FormatMeasureResult = {
   original: string;
@@ -59,358 +57,6 @@ export function formatMoney(
   }).format(major);
 }
 
-type UnitCategory =
-  | 'length'
-  | 'area'
-  | 'volume'
-  | 'flow'
-  | 'pressure'
-  | 'torque'
-  | 'temperature'
-  | 'power'
-  | 'mass';
-
-type UnitSystemKind = 'metric' | 'imperial' | 'regional';
-
-type UnitDef = {
-  id: string;
-  key: string;
-  category: UnitCategory;
-  system: UnitSystemKind;
-  factor: number;
-  offset?: number;
-};
-
-const UNIT_DEFS: readonly UnitDef[] = [
-  // length, base metre
-  { id: 'mm', key: 'mm', category: 'length', system: 'metric', factor: 0.001 },
-  { id: 'cm', key: 'cm', category: 'length', system: 'metric', factor: 0.01 },
-  { id: 'm', key: 'm', category: 'length', system: 'metric', factor: 1 },
-  { id: 'km', key: 'km', category: 'length', system: 'metric', factor: 1000 },
-  { id: 'in', key: 'in', category: 'length', system: 'imperial', factor: INCHES_TO_MM / 1000 },
-  { id: 'ft', key: 'ft', category: 'length', system: 'imperial', factor: 0.3048 },
-  { id: 'yd', key: 'yd', category: 'length', system: 'imperial', factor: 0.9144 },
-  // area, base square metre
-  { id: 'mm2', key: 'areaMm2', category: 'area', system: 'metric', factor: 0.000001 },
-  { id: 'm2', key: 'areaM2', category: 'area', system: 'metric', factor: 1 },
-  { id: 'dunum', key: 'areaDunum', category: 'area', system: 'regional', factor: DUNUM_TO_M2 },
-  { id: 'acre', key: 'areaAcre', category: 'area', system: 'imperial', factor: ACRE_TO_M2 },
-  { id: 'ha', key: 'areaHa', category: 'area', system: 'metric', factor: 10_000 },
-  { id: 'ft2', key: 'areaFt2', category: 'area', system: 'imperial', factor: 0.09290304 },
-  // volume, base litre
-  { id: 'ml', key: 'volumeMl', category: 'volume', system: 'metric', factor: 0.001 },
-  { id: 'l', key: 'volumeL', category: 'volume', system: 'metric', factor: 1 },
-  { id: 'm3', key: 'volumeM3', category: 'volume', system: 'metric', factor: 1000 },
-  { id: 'gal', key: 'volumeGal', category: 'volume', system: 'imperial', factor: US_GALLON_TO_LITERS },
-  { id: 'ft3', key: 'volumeM3', category: 'volume', system: 'imperial', factor: 28.316846592 },
-  // flow, base litre per minute
-  { id: 'lmin', key: 'flowLmin', category: 'flow', system: 'metric', factor: 1 },
-  { id: 'lps', key: 'flowLps', category: 'flow', system: 'metric', factor: 60 },
-  { id: 'm3h', key: 'flowM3h', category: 'flow', system: 'metric', factor: 1000 / 60 },
-  { id: 'gpm', key: 'flowGpm', category: 'flow', system: 'imperial', factor: US_GALLON_TO_LITERS },
-  // pressure, base kPa
-  { id: 'pa', key: 'pressurePa', category: 'pressure', system: 'metric', factor: 0.001 },
-  { id: 'kpa', key: 'pressureKpa', category: 'pressure', system: 'metric', factor: 1 },
-  { id: 'mpa', key: 'pressureMpa', category: 'pressure', system: 'metric', factor: 1000 },
-  { id: 'bar', key: 'pressureBar', category: 'pressure', system: 'metric', factor: 100 },
-  { id: 'psi', key: 'pressurePsi', category: 'pressure', system: 'imperial', factor: PSI_TO_KPA },
-  // torque, base N·m
-  { id: 'nm', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1 },
-  { id: 'nmk', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1000 },
-  { id: 'lbfft', key: 'torqueLbfft', category: 'torque', system: 'imperial', factor: 1.3558179483314 },
-  { id: 'lbfin', key: 'torqueLbfin', category: 'torque', system: 'imperial', factor: 1.3558179483314 / 12 },
-  // temperature, base Celsius (affine)
-  { id: 'c', key: 'tempC', category: 'temperature', system: 'metric', factor: 1 },
-  { id: 'f', key: 'tempF', category: 'temperature', system: 'imperial', factor: 5 / 9, offset: -32 },
-  // power, base watt
-  { id: 'w', key: 'powerW', category: 'power', system: 'metric', factor: 1 },
-  { id: 'kw', key: 'powerKw', category: 'power', system: 'metric', factor: 1000 },
-  { id: 'hp', key: 'powerHp', category: 'power', system: 'imperial', factor: 745.6998715822702 },
-  // mass, base gram
-  { id: 'g', key: 'massG', category: 'mass', system: 'metric', factor: 1 },
-  { id: 'kg', key: 'massKg', category: 'mass', system: 'metric', factor: 1000 },
-  { id: 'lb', key: 'massLb', category: 'mass', system: 'imperial', factor: 453.59237 },
-  { id: 'oz', key: 'massOz', category: 'mass', system: 'imperial', factor: 28.349523125 },
-];
-
-const UNIT_BY_ID = new Map<string, UnitDef>(UNIT_DEFS.map((def) => [def.id, def]));
-
-function normalizeUnitKey(raw: string): string {
-  return raw
-    .trim()
-    .normalize('NFKC')
-    .toLowerCase()
-    .replace(/[°º˚]/g, 'deg')
-    .replace(/²/g, '2')
-    .replace(/³/g, '3')
-    .replace(/[µμ]/g, 'u')
-    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '');
-}
-
-const UNIT_ALIASES: Record<string, string> = {
-  mm: 'mm',
-  millimetre: 'mm',
-  millimetres: 'mm',
-  millimeter: 'mm',
-  millimeters: 'mm',
-  مم: 'mm',
-  مليمتر: 'mm',
-  ملم: 'mm',
-  cm: 'cm',
-  centimetre: 'cm',
-  centimetres: 'cm',
-  centimeter: 'cm',
-  centimeters: 'cm',
-  سم: 'cm',
-  سنتيمتر: 'cm',
-  m: 'm',
-  metre: 'm',
-  metres: 'm',
-  meter: 'm',
-  meters: 'm',
-  متر: 'm',
-  امتار: 'm',
-  km: 'km',
-  kilometre: 'km',
-  kilometres: 'km',
-  kilometer: 'km',
-  kilometers: 'km',
-  كم: 'km',
-  كلم: 'km',
-  in: 'in',
-  inch: 'in',
-  inches: 'in',
-  inch2: 'in',
-  بوصة: 'in',
-  انش: 'in',
-  إنش: 'in',
-  '"': 'in',
-  ft: 'ft',
-  foot: 'ft',
-  feet: 'ft',
-  قدم: 'ft',
-  اقدام: 'ft',
-  yd: 'yd',
-  yard: 'yd',
-  yards: 'yd',
-  ياردة: 'yd',
-  mm2: 'mm2',
-  sqmm: 'mm2',
-  squaremillimetre: 'mm2',
-  squaremillimetres: 'mm2',
-  squaremillimeter: 'mm2',
-  squaremillimeters: 'mm2',
-  مم2: 'mm2',
-  مممربع: 'mm2',
-  ملممربع: 'mm2',
-  مليمترمربع: 'mm2',
-  m2: 'm2',
-  sqm: 'm2',
-  squaremetre: 'm2',
-  squaremetres: 'm2',
-  squaremeter: 'm2',
-  squaremeters: 'm2',
-  مترمربع: 'm2',
-  م2: 'm2',
-  dunum: 'dunum',
-  dunums: 'dunum',
-  donum: 'dunum',
-  donums: 'dunum',
-  دونم: 'dunum',
-  دونوم: 'dunum',
-  دونمات: 'dunum',
-  acre: 'acre',
-  acres: 'acre',
-  فدان: 'acre',
-  افدنة: 'acre',
-  أكر: 'acre',
-  ha: 'ha',
-  hectare: 'ha',
-  hectares: 'ha',
-  هكتار: 'ha',
-  هكتارات: 'ha',
-  ft2: 'ft2',
-  sqft: 'ft2',
-  squarefoot: 'ft2',
-  squarefeet: 'ft2',
-  قدممربع: 'ft2',
-  ml: 'ml',
-  millilitre: 'ml',
-  millilitres: 'ml',
-  milliliter: 'ml',
-  milliliters: 'ml',
-  مل: 'ml',
-  مليلتر: 'ml',
-  l: 'l',
-  liter: 'l',
-  liters: 'l',
-  litre: 'l',
-  litres: 'l',
-  لتر: 'l',
-  لترات: 'l',
-  ليتر: 'l',
-  m3: 'm3',
-  cubicmetre: 'm3',
-  cubicmetres: 'm3',
-  cubicmeter: 'm3',
-  cubicmeters: 'm3',
-  مترمكعب: 'm3',
-  م3: 'm3',
-  gal: 'gal',
-  gallon: 'gal',
-  gallons: 'gal',
-  غالون: 'gal',
-  جالون: 'gal',
-  ft3: 'ft3',
-  cubicfoot: 'ft3',
-  cubicfeet: 'ft3',
-  lmin: 'lmin',
-  lpm: 'lmin',
-  literperminute: 'lmin',
-  litersperminute: 'lmin',
-  litreperminute: 'lmin',
-  litresperminute: 'lmin',
-  لتردقيقة: 'lmin',
-  للدقيقة: 'lmin',
-  lps: 'lps',
-  ls: 'lps',
-  literpersecond: 'lps',
-  literspersecond: 'lps',
-  litreperminute2: 'lps',
-  لترثانية: 'lps',
-  m3h: 'm3h',
-  m3hr: 'm3h',
-  cubicmetreperhour: 'm3h',
-  cubicmeterperhour: 'm3h',
-  مترمكعسالساعة: 'm3h',
-  مترمكعبساعة: 'm3h',
-  م3ساعة: 'm3h',
-  gpm: 'gpm',
-  galmin: 'gpm',
-  gallonperminute: 'gpm',
-  gallonsperminute: 'gpm',
-  غالونالدقيقة: 'gpm',
-  pa: 'pa',
-  pascal: 'pa',
-  pascals: 'pa',
-  باسكال: 'pa',
-  kpa: 'kpa',
-  kilopascal: 'kpa',
-  kilopascals: 'kpa',
-  كيلوباسكال: 'kpa',
-  كيلوباسكال2: 'kpa',
-  mpa: 'mpa',
-  megapascal: 'mpa',
-  megapascals: 'mpa',
-  ميغاباسكال: 'mpa',
-  ميجاباسكال: 'mpa',
-  bar: 'bar',
-  bars: 'bar',
-  بار: 'bar',
-  psi: 'psi',
-  psig: 'psi',
-  psia: 'psi',
-  رطلبوصةمربعة: 'psi',
-  رطللكلبوصةمربعة: 'psi',
-  nm: 'nm',
-  newtonmetre: 'nm',
-  newtonmetres: 'nm',
-  newtonmeter: 'nm',
-  newtonmeters: 'nm',
-  نيوتنمتر: 'nm',
-  'ن م': 'nm',
-  نم: 'nm',
-  nmk: 'nmk',
-  knm: 'nmk',
-  lbfft: 'lbfft',
-  lbft: 'lbfft',
-  ftlbf: 'lbfft',
-  ftlb: 'lbfft',
-  ftlbs: 'lbfft',
-  poundfoot: 'lbfft',
-  poundfeet: 'lbfft',
-  رطلفدم: 'lbfft',
-  رطلقدم: 'lbfft',
-  lbfin: 'lbfin',
-  inlb: 'lbfin',
-  inchpound: 'lbfin',
-  رطلبوصة: 'lbfin',
-  c: 'c',
-  degc: 'c',
-  celsius: 'c',
-  centigrade: 'c',
-  مئوية: 'c',
-  درجةمئوية: 'c',
-  f: 'f',
-  degf: 'f',
-  fahrenheit: 'f',
-  فهرنهايت: 'f',
-  درجةفهرنهايت: 'f',
-  w: 'w',
-  watt: 'w',
-  watts: 'w',
-  واط: 'w',
-  وات: 'w',
-  kw: 'kw',
-  kilowatt: 'kw',
-  kilowatts: 'kw',
-  كيلوواط: 'kw',
-  كيلووات: 'kw',
-  hp: 'hp',
-  horsepower: 'hp',
-  حصان: 'hp',
-  mg: 'mg',
-  milligram: 'mg',
-  milligrams: 'mg',
-  g: 'g',
-  gram: 'g',
-  grams: 'g',
-  غرام: 'g',
-  جم: 'g',
-  kg: 'kg',
-  kilogram: 'kg',
-  kilograms: 'kg',
-  كجم: 'kg',
-  كغ: 'kg',
-  كيلوغرام: 'kg',
-  lb: 'lb',
-  lbs: 'lb',
-  pound: 'lb',
-  pounds: 'lb',
-  رطل: 'lb',
-  oz: 'oz',
-  ounce: 'oz',
-  ounces: 'oz',
-  أونصة: 'oz',
-  اونصة: 'oz',
-};
-
-// Normalize the alias table keys too, so keys such as "N·m" and Arabic
-// spacing variants all resolve through the same lookup.
-const NORMALIZED_ALIASES = new Map<string, string>();
-for (const [alias, id] of Object.entries(UNIT_ALIASES)) {
-  NORMALIZED_ALIASES.set(normalizeUnitKey(alias), id);
-}
-NORMALIZED_ALIASES.set('دونم', 'dunum');
-NORMALIZED_ALIASES.set('مترمربع', 'm2');
-NORMALIZED_ALIASES.set('نيوتنمتر', 'nm');
-NORMALIZED_ALIASES.set('رطلقدم', 'lbfft');
-
-function findUnit(raw: string | null | undefined): UnitDef | null {
-  if (!raw) {
-    return null;
-  }
-  const trimmed = raw.trim();
-  if (trimmed === '"') {
-    return UNIT_BY_ID.get('in') ?? null;
-  }
-  const key = normalizeUnitKey(trimmed);
-  const id = NORMALIZED_ALIASES.get(key) ?? NORMALIZED_ALIASES.get(trimmed.toLowerCase());
-  if (!id) {
-    return null;
-  }
-  return UNIT_BY_ID.get(id) ?? null;
-}
 
 function unitsLanguage(locale: LocaleCode | string | null | undefined): 'en' | 'ar' {
   return locale === 'ar' ? 'ar' : 'en';
@@ -525,97 +171,6 @@ function chooseTargetUnit(
   }
 }
 
-function unitChoose(id: string): UnitDef | null {
-  return UNIT_BY_ID.get(id) ?? null;
-}
-
-type ParsedValue =
-  | { kind: 'single'; text: string; value: number }
-  | { kind: 'range'; first: string; second: string; firstValue: number; secondValue: number; separator: string };
-
-function parseSingleNumber(raw: string): number | null {
-  const cleaned = raw.trim();
-  if (!cleaned) {
-    return null;
-  }
-  // parseNumber handles Arabic-Indic and Persian digits, decimal commas and
-  // Arabic decimal separators through normalizeNumericText.
-  const normalized = normalizeNumericText(cleaned);
-  if (/^-?\d+(?:[.,]\d+)?$/.test(normalized)) {
-    return parseNumber(normalized);
-  }
-  return null;
-}
-
-function parseValue(raw: string): ParsedValue | null {
-  const text = raw.trim();
-  if (!text) {
-    return null;
-  }
-  const rangeMatch =
-    /^(.+?)\s*(–|—|−|-|\bto\b|(?<![\p{L}])إلى(?![\p{L}]))\s*(.+)$/iu.exec(
-      text,
-    );
-  if (rangeMatch) {
-    const first = (rangeMatch[1] ?? '').trim();
-    const separator = (rangeMatch[2] ?? '–').trim();
-    const second = (rangeMatch[3] ?? '').trim();
-    const firstValue = parseSingleNumber(first);
-    const secondValue = parseSingleNumber(second);
-    if (firstValue !== null && secondValue !== null) {
-      return {
-        kind: 'range',
-        first,
-        second,
-        firstValue,
-        secondValue,
-        separator: separator.toLowerCase() === 'to' ? '–' : separator,
-      };
-    }
-  }
-  const value = parseSingleNumber(text);
-  if (value === null) {
-    return null;
-  }
-  return { kind: 'single', text, value };
-}
-
-function splitValueAndUnit(
-  value: string | number,
-  unit: string | null | undefined,
-): { valueText: string; unitText: string; original: string; unitWasSeparate: boolean } {
-  const rawValue = typeof value === 'number' ? String(value) : String(value ?? '').trim();
-  const rawUnit = typeof unit === 'string' ? unit.trim() : '';
-  if (rawUnit.length > 0) {
-    return {
-      valueText: rawValue,
-      unitText: rawUnit,
-      original: `${rawValue} ${rawUnit}`,
-      unitWasSeparate: true,
-    };
-  }
-  for (let index = rawValue.length - 1; index > 0; index -= 1) {
-    const candidateValue = rawValue.slice(0, index).trim();
-    const candidateUnit = rawValue.slice(index).trim();
-    if (!candidateValue || !candidateUnit) {
-      continue;
-    }
-    if (findUnit(candidateUnit) && parseValue(candidateValue)) {
-      return {
-        valueText: candidateValue,
-        unitText: candidateUnit,
-        original: rawValue,
-        unitWasSeparate: false,
-      };
-    }
-  }
-  return {
-    valueText: rawValue,
-    unitText: '',
-    original: rawValue,
-    unitWasSeparate: false,
-  };
-}
 
 export function formatMeasure(
   value: string | number,
diff --git a/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx b/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
index 12ead2e..c726be6 100644
--- a/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
+++ b/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
@@ -17,15 +17,19 @@ import {
   Tech,
 } from '@/components/ui';
 import type { LocaleCode, UnitsSystem } from '@/db/schema';
-import { normalizeForComparison } from '@/modules/claims/numbers';
 import type { FactView } from '@/modules/claims/types';
+import { MaterialPriceCell } from '@/modules/regions/components/MaterialPriceCell';
+import { MaterialPriceTotal } from '@/modules/regions/components/MaterialPriceTotal';
+import { summarizeMaterialPrices } from '@/modules/regions/material-prices';
 import type { PriceNoteView } from '@/modules/regions/types';
-import { formatMoney } from '@/lib/units';
 import type { ChecklistItemView } from '../progress';
 import { flattenTokens } from '../tokens';
 import type { GuideMaterial } from '../types';
 import { GuideField } from './GuideText';
 import { subscribeQueueEvents, usePendingQueue } from './pending-queue';
+import { buildShoppingList, copyText } from './shopping-list';
+
+export { findMaterialPriceNote } from '@/modules/regions/material-prices';
 
 export type GuideMaterialsPanelProps = {
   projectId: string;
@@ -44,61 +48,6 @@ export type GuideMaterialsPanelProps = {
   twinMaterialNames?: Record<string, string>;
 };
 
-function noteSortTime(note: PriceNoteView): number {
-  const noted = Date.parse(note.notedOn);
-  if (Number.isFinite(noted)) return noted;
-  const created = Date.parse(note.createdAt);
-  return Number.isFinite(created) ? created : 0;
-}
-
-export function findMaterialPriceNote(
-  material: Pick<GuideMaterial, 'key' | 'name'>,
-  priceNotes: readonly PriceNoteView[],
-  options: {
-    currentUserId?: string;
-    twinMaterialNames?: Record<string, string>;
-  } = {},
-): PriceNoteView | null {
-  const names = new Set<string>([normalizeForComparison(material.name)]);
-  const twinName = options.twinMaterialNames?.[material.key];
-  if (twinName) {
-    names.add(normalizeForComparison(twinName));
-  }
-  const matching = [...priceNotes]
-    .filter((note) => names.has(normalizeForComparison(note.item)))
-    .sort((a, b) => noteSortTime(b) - noteSortTime(a));
-  const isOwnNote = (note: PriceNoteView): boolean => {
-    if (note.isOwn) return true;
-    const raw = note as PriceNoteView & { userId?: string };
-    return Boolean(options.currentUserId && raw.userId === options.currentUserId);
-  };
-  const own = matching.find(isOwnNote);
-  if (own) {
-    return own;
-  }
-  return matching.find((note) => note.status === 'approved') ?? null;
-}
-
-function fallbackCopy(text: string): boolean {
-  try {
-    const textarea = document.createElement('textarea');
-    textarea.value = text;
-    textarea.setAttribute('readonly', 'true');
-    textarea.style.position = 'fixed';
-    textarea.style.opacity = '0';
-    document.body.appendChild(textarea);
-    textarea.select();
-    const copied =
-      typeof document.execCommand === 'function'
-        ? document.execCommand('copy')
-        : false;
-    document.body.removeChild(textarea);
-    return copied;
-  } catch {
-    return false;
-  }
-}
-
 export function GuideMaterialsPanel({
   projectId,
   guideId,
@@ -208,102 +157,36 @@ export function GuideMaterialsPanel({
     });
   };
 
-  const buildShoppingList = (): string => {
-    const unticked = materials.filter(
-      (material) => effectiveChecked[material.key] !== true,
-    );
-    if (unticked.length === 0) {
-      return t('materials.shoppingListEmpty');
-    }
-    const checkLabel = tClaims('checkManual');
-    const plain = (value: string) => flattenTokens(value, facts, checkLabel);
-    const lines = unticked.map((material) => {
-      const quantity = [String(material.quantity ?? ''), material.unit]
-        .map((value) => plain(value).trim())
-        .filter((value) => value.length > 0)
-        .join(' ');
-      const parts = [plain(material.name)];
-      if (quantity) {
-        parts.push(quantity);
-      }
-      if (material.spec) {
-        parts.push(`${t('materials.spec')}: ${plain(material.spec)}`);
-      }
-      if (material.compatibility) {
-        parts.push(
-          `${t('materials.compatibility')}: ${plain(material.compatibility)}`,
-        );
-      }
-      if (material.note) {
-        parts.push(`${t('materials.note')}: ${plain(material.note)}`);
-      }
-      return `- ${parts.join(' | ')}`;
-    });
-    return `${t('materials.shoppingListTitle')}:\n${lines.join('\n')}`;
-  };
-
   const copyShoppingList = async () => {
     setCopyFailed(false);
-    const text = buildShoppingList();
-    try {
-      if (
-        typeof navigator !== 'undefined' &&
-        navigator.clipboard &&
-        typeof navigator.clipboard.writeText === 'function'
-      ) {
-        await navigator.clipboard.writeText(text);
-      } else if (!fallbackCopy(text)) {
-        setCopyFailed(true);
-        return;
-      }
+    const text = buildShoppingList(materials, effectiveChecked, facts, {
+      empty: t('materials.shoppingListEmpty'),
+      title: t('materials.shoppingListTitle'),
+      spec: t('materials.spec'),
+      compatibility: t('materials.compatibility'),
+      note: t('materials.note'),
+      checkManual: tClaims('checkManual'),
+    });
+    if (await copyText(text)) {
       setCopied(true);
       window.setTimeout(() => setCopied(false), 2000);
-    } catch {
-      if (fallbackCopy(text)) {
-        setCopied(true);
-        window.setTimeout(() => setCopied(false), 2000);
-      } else {
-        setCopyFailed(true);
-      }
+    } else {
+      setCopyFailed(true);
     }
   };
 
-  const visiblePriceNotes = userCountry
-    ? priceNotes.filter(
-        (note) =>
-          !note.country ||
-          note.country.trim().toUpperCase() ===
-            userCountry.trim().toUpperCase(),
-      )
-    : priceNotes;
-  const matchedPrices = materials.map((material) => ({
-    material,
-    note: findMaterialPriceNote(material, visiblePriceNotes, {
-      currentUserId,
-      twinMaterialNames,
-    }),
-  }));
-  const matchedNotes = matchedPrices
-    .map((entry) => entry.note)
-    .filter((note): note is PriceNoteView => Boolean(note));
-  const totalCurrency =
-    userCurrency?.trim().toUpperCase() ||
-    matchedNotes[0]?.currency.toUpperCase() ||
-    'USD';
-  const notesInCurrency = matchedNotes.filter(
-    (note) => note.currency.toUpperCase() === totalCurrency,
-  );
-  const totalMinor = notesInCurrency.reduce(
-    (sum, note) => sum + (note.amountMinor ?? note.amount),
-    0,
-  );
-  const missingPriceCount = matchedPrices.filter((entry) => !entry.note).length;
-  const otherCurrencyCount = matchedNotes.length - notesInCurrency.length;
-  const isOwnNote = (note: PriceNoteView): boolean => {
-    if (note.isOwn) return true;
-    const raw = note as PriceNoteView & { userId?: string };
-    return Boolean(currentUserId && raw.userId === currentUserId);
-  };
+  const {
+    matchedPrices,
+    totalMinor,
+    totalCurrency,
+    missingPriceCount,
+    otherCurrencyCount,
+  } = summarizeMaterialPrices(materials, priceNotes, {
+    currentUserId,
+    twinMaterialNames,
+    userCountry,
+    userCurrency,
+  });
 
   return (
     <div className="flex flex-col gap-4" data-testid="guide-materials">
@@ -473,44 +356,12 @@ export function GuideMaterialsPanel({
                     )}
                   </TableCell>
                   <TableCell>
-                    <div
-                      className="flex min-w-[9rem] flex-col gap-1"
-                      data-testid={`material-price-${material.key}`}
-                    >
-                      {priceNote ? (
-                        <>
-                          <span className="text-sm font-medium text-ink">
-                            <Tech>
-                              {`${formatMoney(
-                                priceNote.amountMinor ?? priceNote.amount,
-                                priceNote.currency,
-                                locale ?? 'en',
-                              )} ${priceNote.currency}`}
-                            </Tech>
-                          </span>
-                          <span className="text-xs text-muted">
-                            <Tech>{priceNote.notedOn.slice(0, 10)}</Tech>
-                          </span>
-                          <Badge
-                            tone={isOwnNote(priceNote) ? 'info' : 'neutral'}
-                          >
-                            {isOwnNote(priceNote)
-                              ? tRegions('prices.yourNote')
-                              : tRegions('prices.fromOthers')}
-                          </Badge>
-                          {priceNote.status === 'pending' &&
-                          isOwnNote(priceNote) ? (
-                            <Badge tone="warning">
-                              {tRegions('prices.waitingForApproval')}
-                            </Badge>
-                          ) : null}
-                        </>
-                      ) : (
-                        <span className="text-xs text-muted">
-                          {tRegions('prices.noPrice')}
-                        </span>
-                      )}
-                    </div>
+                    <MaterialPriceCell
+                      materialKey={material.key}
+                      priceNote={priceNote}
+                      currentUserId={currentUserId}
+                      locale={locale}
+                    />
                   </TableCell>
                   <TableCell>
                     <Checkbox
@@ -533,28 +384,13 @@ export function GuideMaterialsPanel({
       )}
 
       {materials.length > 0 ? (
-        <div
-          className="flex flex-col gap-1 rounded-card border border-line bg-page p-3 text-sm text-ink"
-          data-testid="materials-price-total"
-        >
-          <p className="font-semibold">
-            {tRegions('prices.total', {
-              amount: formatMoney(totalMinor, totalCurrency, locale ?? 'en'),
-              currency: totalCurrency,
-            })}
-          </p>
-          <p className="text-xs text-muted">
-            {tRegions('prices.totalNote', { currency: totalCurrency })}
-          </p>
-          <p className="text-xs text-muted">
-            {tRegions('prices.missingCount', { count: missingPriceCount })}
-          </p>
-          {otherCurrencyCount > 0 ? (
-            <p className="text-xs text-muted">
-              {tRegions('prices.otherCurrencyNote')}
-            </p>
-          ) : null}
-        </div>
+        <MaterialPriceTotal
+          totalMinor={totalMinor}
+          totalCurrency={totalCurrency}
+          missingPriceCount={missingPriceCount}
+          otherCurrencyCount={otherCurrencyCount}
+          locale={locale}
+        />
       ) : null}
     </div>
   );
diff --git a/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx b/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
index 8489493..54516d3 100644
--- a/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
+++ b/projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx
@@ -18,6 +18,7 @@ import type { LocaleCode, RiskLevel, TrustLevel } from '@/db/schema';
 import { Link, useRouter } from '@/i18n/navigation';
 import { useJob } from '@/lib/use-job';
 import type { FactView } from '@/modules/claims/types';
+import { GuideLanguageLabel } from '@/modules/regions/components/GuideLanguageLabel';
 import { GuideField, GuideLocaleProvider } from './GuideText';
 
 export type GuideSectionMissingKey =
@@ -78,7 +79,6 @@ export function GuideSectionClient({
 }: GuideSectionClientProps) {
   const t = useTranslations('workspace');
   const tGuides = useTranslations('guides');
-  const tRegions = useTranslations('regions');
   const router = useRouter();
 
   const [jobId, setJobId] = useState<string | null>(null);
@@ -360,11 +360,7 @@ export function GuideSectionClient({
                   data-testid={`guide-version-link-${guide.version}`}
                 >
                   {t('versionLabel', { version: guide.version })}
-                  {guide.locale ? (
-                    <span lang={guide.locale} className="font-normal text-muted">
-                      {' '}· {tRegions(`languageSwitch.languageNames.${guide.locale}`)}
-                    </span>
-                  ) : null}
+                  <GuideLanguageLabel locale={guide.locale} />
                 </Link>
                 {guide.isActive ? (
                   <Badge tone="primary">{t('activeVersion')}</Badge>
diff --git a/projects/sanad/product/src/modules/guides/components/shopping-list.ts b/projects/sanad/product/src/modules/guides/components/shopping-list.ts
new file mode 100644
index 0000000..6b560e8
--- /dev/null
+++ b/projects/sanad/product/src/modules/guides/components/shopping-list.ts
@@ -0,0 +1,90 @@
+// The materials shopping list: the text of the unticked materials, and copying it
+// to the clipboard (with an older fallback for browsers without the clipboard API).
+import type { FactView } from '@/modules/claims/types';
+import { flattenTokens } from '../tokens';
+import type { GuideMaterial } from '../types';
+
+export type ShoppingListLabels = {
+  empty: string;
+  title: string;
+  spec: string;
+  compatibility: string;
+  note: string;
+  checkManual: string;
+};
+
+export function buildShoppingList(
+  materials: readonly GuideMaterial[],
+  checked: Record<string, boolean>,
+  facts: readonly FactView[],
+  labels: ShoppingListLabels,
+): string {
+  const unticked = materials.filter(
+    (material) => checked[material.key] !== true,
+  );
+  if (unticked.length === 0) {
+    return labels.empty;
+  }
+  const plain = (value: string) =>
+    flattenTokens(value, facts, labels.checkManual);
+  const lines = unticked.map((material) => {
+    const quantity = [String(material.quantity ?? ''), material.unit]
+      .map((value) => plain(value).trim())
+      .filter((value) => value.length > 0)
+      .join(' ');
+    const parts = [plain(material.name)];
+    if (quantity) {
+      parts.push(quantity);
+    }
+    if (material.spec) {
+      parts.push(`${labels.spec}: ${plain(material.spec)}`);
+    }
+    if (material.compatibility) {
+      parts.push(`${labels.compatibility}: ${plain(material.compatibility)}`);
+    }
+    if (material.note) {
+      parts.push(`${labels.note}: ${plain(material.note)}`);
+    }
+    return `- ${parts.join(' | ')}`;
+  });
+  return `${labels.title}:\n${lines.join('\n')}`;
+}
+
+function fallbackCopy(text: string): boolean {
+  try {
+    const textarea = document.createElement('textarea');
+    textarea.value = text;
+    textarea.setAttribute('readonly', 'true');
+    textarea.style.position = 'fixed';
+    textarea.style.opacity = '0';
+    document.body.appendChild(textarea);
+    textarea.select();
+    const copied =
+      typeof document.execCommand === 'function'
+        ? document.execCommand('copy')
+        : false;
+    document.body.removeChild(textarea);
+    return copied;
+  } catch {
+    return false;
+  }
+}
+
+// Copies the text; false when neither the clipboard API nor the fallback works
+// (the panel then shows its "could not copy" message).
+export async function copyText(text: string): Promise<boolean> {
+  try {
+    if (
+      typeof navigator !== 'undefined' &&
+      navigator.clipboard &&
+      typeof navigator.clipboard.writeText === 'function'
+    ) {
+      await navigator.clipboard.writeText(text);
+      return true;
+    }
+    return fallbackCopy(text);
+  } catch (error) {
+    console.warn('Clipboard write failed; trying the fallback copy.', error);
+    return fallbackCopy(text);
+  }
+}
diff --git a/projects/sanad/product/src/modules/regions/components/GuideLanguageLabel.tsx b/projects/sanad/product/src/modules/regions/components/GuideLanguageLabel.tsx
new file mode 100644
index 0000000..2bac797
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/GuideLanguageLabel.tsx
@@ -0,0 +1,17 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import type { LocaleCode } from '@/db/schema';
+
+// The language name after a guide version in the version list ("· العربية").
+export function GuideLanguageLabel({ locale }: { locale?: LocaleCode }) {
+  const tRegions = useTranslations('regions');
+  if (!locale) {
+    return null;
+  }
+  return (
+    <span lang={locale} className="font-normal text-muted">
+      {' '}· {tRegions(`languageSwitch.languageNames.${locale}`)}
+    </span>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/MaterialPriceCell.tsx b/projects/sanad/product/src/modules/regions/components/MaterialPriceCell.tsx
new file mode 100644
index 0000000..328693b
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/MaterialPriceCell.tsx
@@ -0,0 +1,65 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import { Badge, Tech } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { formatMoney } from '@/lib/units';
+import { isOwnPriceNote } from '../material-prices';
+import type { PriceNoteView } from '../types';
+
+// One material's price in the guide's materials table: the amount, when it was
+// noted and whose note it is, or a short "no price" line.
+export function MaterialPriceCell({
+  materialKey,
+  priceNote,
+  currentUserId,
+  locale,
+}: {
+  materialKey: string;
+  priceNote: PriceNoteView | null;
+  currentUserId?: string;
+  locale?: LocaleCode;
+}) {
+  const tRegions = useTranslations('regions');
+  const own = priceNote ? isOwnPriceNote(priceNote, currentUserId) : false;
+  return (
+    <div
+      className="flex min-w-[9rem] flex-col gap-1"
+      data-testid={`material-price-${materialKey}`}
+    >
+      {priceNote ? (
+        <>
+          <span className="text-sm font-medium text-ink">
+            <Tech>
+              {`${formatMoney(
+                priceNote.amountMinor ?? priceNote.amount,
+                priceNote.currency,
+                locale ?? 'en',
+              )} ${priceNote.currency}`}
+            </Tech>
+          </span>
+          <span className="text-xs text-muted">
+            <Tech>{priceNote.notedOn.slice(0, 10)}</Tech>
+          </span>
+          <Badge
+            tone={own ? 'info' : 'neutral'}
+          >
+            {own
+              ? tRegions('prices.yourNote')
+              : tRegions('prices.fromOthers')}
+          </Badge>
+          {priceNote.status === 'pending' &&
+          own ? (
+            <Badge tone="warning">
+              {tRegions('prices.waitingForApproval')}
+            </Badge>
+          ) : null}
+        </>
+      ) : (
+        <span className="text-xs text-muted">
+          {tRegions('prices.noPrice')}
+        </span>
+      )}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/MaterialPriceTotal.tsx b/projects/sanad/product/src/modules/regions/components/MaterialPriceTotal.tsx
new file mode 100644
index 0000000..15fc929
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/MaterialPriceTotal.tsx
@@ -0,0 +1,48 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import type { LocaleCode } from '@/db/schema';
+import { formatMoney } from '@/lib/units';
+
+// The line under the guide's materials table: the total of the prices found in one
+// currency, how many materials have no price, and a note when some prices are in
+// another currency.
+export function MaterialPriceTotal({
+  totalMinor,
+  totalCurrency,
+  missingPriceCount,
+  otherCurrencyCount,
+  locale,
+}: {
+  totalMinor: number;
+  totalCurrency: string;
+  missingPriceCount: number;
+  otherCurrencyCount: number;
+  locale?: LocaleCode;
+}) {
+  const tRegions = useTranslations('regions');
+  return (
+  <div
+    className="flex flex-col gap-1 rounded-card border border-line bg-page p-3 text-sm text-ink"
+    data-testid="materials-price-total"
+  >
+    <p className="font-semibold">
+      {tRegions('prices.total', {
+        amount: formatMoney(totalMinor, totalCurrency, locale ?? 'en'),
+        currency: totalCurrency,
+      })}
+    </p>
+    <p className="text-xs text-muted">
+      {tRegions('prices.totalNote', { currency: totalCurrency })}
+    </p>
+    <p className="text-xs text-muted">
+      {tRegions('prices.missingCount', { count: missingPriceCount })}
+    </p>
+    {otherCurrencyCount > 0 ? (
+      <p className="text-xs text-muted">
+        {tRegions('prices.otherCurrencyNote')}
+      </p>
+    ) : null}
+  </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/RegionElectricitySection.tsx b/projects/sanad/product/src/modules/regions/components/RegionElectricitySection.tsx
new file mode 100644
index 0000000..62812fa
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/RegionElectricitySection.tsx
@@ -0,0 +1,88 @@
+import { getTranslations } from 'next-intl/server';
+import { Card, Section, Tech } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
+import {
+  RegionStatementMeta,
+  localizedPackText,
+} from '@/modules/regions/components/RegionStatementMeta';
+import type { RegionElectricity } from '@/modules/regions/types';
+
+// The electricity section of the region page: voltage, frequency, plug types and
+// the note, in the page's language.
+export async function RegionElectricitySection({
+  electricity,
+  locale,
+  reportCountry,
+}: {
+  electricity: RegionElectricity;
+  locale: LocaleCode;
+  reportCountry: string | null;
+}) {
+  const t = await getTranslations('regions');
+  const pageLocale = locale;
+  return (
+    <Section title={t('sections.electricity')}>
+      <Card padding="md">
+        <div className="flex flex-col gap-3 text-sm text-ink">
+          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
+            <div>
+              <dt className="text-xs font-semibold text-muted">
+                {t('sections.voltage')}
+              </dt>
+              <dd className="mt-0.5 font-medium" dir="auto">
+                {electricity.voltage !== null
+                  ? t('sections.voltageValue', {
+                      value: electricity.voltage,
+                    })
+                  : t('sections.unknownValue')}
+              </dd>
+            </div>
+            <div>
+              <dt className="text-xs font-semibold text-muted">
+                {t('sections.frequency')}
+              </dt>
+              <dd className="mt-0.5 font-medium" dir="auto">
+                {electricity.frequency !== null
+                  ? t('sections.frequencyValue', {
+                      value: electricity.frequency,
+                    })
+                  : t('sections.unknownValue')}
+              </dd>
+            </div>
+            <div>
+              <dt className="text-xs font-semibold text-muted">
+                {t('sections.plugTypes')}
+              </dt>
+              <dd className="mt-0.5 font-medium">
+                {electricity.plugTypes.length > 0 ? (
+                  <Tech>
+                    {electricity.plugTypes.join(', ')}
+                  </Tech>
+                ) : (
+                  t('sections.unknownValue')
+                )}
+              </dd>
+            </div>
+          </dl>
+          <p className="max-w-[68ch] text-sm text-muted" dir="auto">
+            {localizedPackText(
+              electricity.notes,
+              electricity.notesAr,
+              pageLocale,
+            )}
+          </p>
+          <RegionStatementMeta
+            certainty={electricity.certainty}
+            source={electricity.source}
+            checkedOn={electricity.checkedOn}
+          />
+          <RegionReportForm
+            country={reportCountry}
+            statementKey="electricity"
+          />
+        </div>
+      </Card>
+    </Section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/RegionNotesSections.tsx b/projects/sanad/product/src/modules/regions/components/RegionNotesSections.tsx
new file mode 100644
index 0000000..e1114eb
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/RegionNotesSections.tsx
@@ -0,0 +1,61 @@
+import { getTranslations } from 'next-intl/server';
+import { Card, Section } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
+import {
+  RegionStatementMeta,
+  localizedPackText,
+} from '@/modules/regions/components/RegionStatementMeta';
+import type { RegionPack } from '@/modules/regions/types';
+
+// The climate, water, building and farming notes of the region page; a group with
+// no notes is left out.
+export async function RegionNotesSections({
+  pack,
+  locale,
+  reportCountry,
+}: {
+  pack: RegionPack;
+  locale: LocaleCode;
+  reportCountry: string | null;
+}) {
+  const t = await getTranslations('regions');
+  const pageLocale = locale;
+  return (
+    <>
+      {(
+        [
+          ['climate', pack.climateNotes, t('sections.climate')],
+          ['water', pack.waterNotes, t('sections.water')],
+          ['building', pack.buildingPractices, t('sections.building')],
+          ['agriculture', pack.agricultureNotes, t('sections.agriculture')],
+        ] as const
+      ).map(([key, notes, title]) =>
+        notes.length > 0 ? (
+          <Section key={key} title={title}>
+            <div className="flex flex-col gap-3">
+              {notes.map((note, index) => (
+                <Card key={`${key}-${index}`} padding="md">
+                  <div className="flex flex-col gap-3 text-sm text-ink">
+                    <p className="max-w-[68ch]" dir="auto">
+                      {localizedPackText(note.text, note.textAr, pageLocale)}
+                    </p>
+                    <RegionStatementMeta
+                      certainty={note.certainty}
+                      source={note.source}
+                      checkedOn={note.checkedOn}
+                    />
+                    <RegionReportForm
+                      country={reportCountry}
+                      statementKey={`${key}[${index}]`}
+                    />
+                  </div>
+                </Card>
+              ))}
+            </div>
+          </Section>
+        ) : null,
+      )}
+    </>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/RegionStatementMeta.tsx b/projects/sanad/product/src/modules/regions/components/RegionStatementMeta.tsx
new file mode 100644
index 0000000..0a367bb
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/RegionStatementMeta.tsx
@@ -0,0 +1,62 @@
+import { getTranslations } from 'next-intl/server';
+import { ExternalLink } from 'lucide-react';
+import { Badge, Tech } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import type { RegionCertainty, RegionSource } from '@/modules/regions/types';
+
+// The line under each statement on the region page: how sure it is, its source and
+// when it was checked. Also the two small helpers the region page sections share.
+
+export function localizedPackText(
+  text: string,
+  textAr: string | undefined,
+  locale: LocaleCode,
+): string {
+  return locale === 'ar' ? textAr || text : text;
+}
+
+export function certaintyTone(
+  certainty: RegionCertainty,
+): 'success' | 'info' | 'neutral' {
+  if (certainty === 'official') return 'success';
+  if (certainty === 'reported') return 'info';
+  return 'neutral';
+}
+
+export async function RegionStatementMeta({
+  certainty,
+  source,
+  checkedOn,
+}: {
+  certainty: RegionCertainty;
+  source: RegionSource | null;
+  checkedOn: string;
+}) {
+  const t = await getTranslations('regions');
+  return (
+    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
+      <Badge tone={certaintyTone(certainty)}>
+        {t(`certainty.${certainty}`)}
+      </Badge>
+      {source ? (
+        <a
+          href={source.url}
+          target="_blank"
+          rel="noopener noreferrer"
+          data-testid="region-source-link"
+          className="inline-flex min-h-9 items-center gap-1 break-all font-medium text-primary underline underline-offset-2"
+        >
+          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
+          <span dir="auto">{source.title}</span>
+        </a>
+      ) : (
+        <span>{t('statement.noSource')}</span>
+      )}
+      {checkedOn ? (
+        <span>
+          <Tech>{t('statement.checkedOn', { date: checkedOn })}</Tech>
+        </span>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/SupplierAddForm.tsx b/projects/sanad/product/src/modules/regions/components/SupplierAddForm.tsx
new file mode 100644
index 0000000..1132afc
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/SupplierAddForm.tsx
@@ -0,0 +1,224 @@
+'use client';
+
+import { useId, useState } from 'react';
+import { Plus } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Input, Notice } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import type { SupplierView } from '../types';
+
+type SupplierResponse = {
+  supplier?: SupplierView;
+  error?: { code?: string; message?: string };
+};
+
+// The form for adding a local shop; the new shop waits for an admin's approval and
+// is shown to the person who added it straight away.
+export function SupplierAddForm({
+  country,
+  city,
+  locale,
+  onAdded,
+}: {
+  country: string | null;
+  city: string | null;
+  locale: LocaleCode;
+  onAdded: (supplier: SupplierView) => void;
+}) {
+  const t = useTranslations('regions');
+  const nameId = useId();
+  const cityId = useId();
+  const categoriesId = useId();
+  const urlId = useId();
+  const phoneId = useId();
+  const [form, setForm] = useState({
+    name: '',
+    city: city ?? '',
+    categories: '',
+    url: '',
+    phone: '',
+  });
+  const [adding, setAdding] = useState(false);
+  const [formError, setFormError] = useState<string | null>(null);
+  const [formSuccess, setFormSuccess] = useState<string | null>(null);
+
+  const addSupplier = async () => {
+    if (adding) return;
+    setFormError(null);
+    setFormSuccess(null);
+    if (form.name.trim().length === 0) {
+      setFormError(t('suppliers.nameRequired'));
+      return;
+    }
+    setAdding(true);
+    try {
+      const response = await fetch('/api/suppliers', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({
+          name: form.name.trim(),
+          city: form.city.trim(),
+          categories: form.categories.trim(),
+          url: form.url.trim(),
+          phone: form.phone.trim(),
+          ...(country ? { country } : {}),
+        }),
+      });
+      let payload: SupplierResponse = {};
+      try {
+        payload = (await response.json()) as SupplierResponse;
+      } catch {
+        payload = {};
+      }
+      if (!response.ok || !payload.supplier) {
+        setFormError(payload.error?.message ?? t('suppliers.error'));
+        setAdding(false);
+        return;
+      }
+      onAdded(payload.supplier);
+      setFormSuccess(t('suppliers.added'));
+      setForm({ name: '', city: form.city, categories: '', url: '', phone: '' });
+      setAdding(false);
+    } catch {
+      setFormError(t('suppliers.error'));
+      setAdding(false);
+    }
+  };
+
+  return (
+    <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
+      <h3 className="text-base font-semibold text-ink">
+        {t('suppliers.addTitle')}
+      </h3>
+      {formSuccess ? (
+        <Notice tone="success" live>
+          {formSuccess}
+        </Notice>
+      ) : null}
+      {formError ? (
+        <div data-testid="supplier-form-error">
+          <Notice tone="danger" live>
+            {formError}
+          </Notice>
+        </div>
+      ) : null}
+      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+        <label
+          htmlFor={nameId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
+        >
+          <span>{t('suppliers.name')}</span>
+          <Input
+            id={nameId}
+            name="supplierName"
+            value={form.name}
+            onChange={(event) =>
+              setForm((previous) => ({ ...previous, name: event.target.value }))
+            }
+            dir="auto"
+            required
+            maxLength={200}
+            data-testid="supplier-name"
+          />
+        </label>
+        <label
+          htmlFor={cityId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
+        >
+          <span>{t('suppliers.city')}</span>
+          <Input
+            id={cityId}
+            name="supplierCity"
+            value={form.city}
+            onChange={(event) =>
+              setForm((previous) => ({ ...previous, city: event.target.value }))
+            }
+            dir="auto"
+            maxLength={100}
+            data-testid="supplier-city"
+          />
+        </label>
+        <label
+          htmlFor={categoriesId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink sm:col-span-2"
+        >
+          <span>{t('suppliers.categories')}</span>
+          <Input
+            id={categoriesId}
+            name="supplierCategories"
+            value={form.categories}
+            onChange={(event) =>
+              setForm((previous) => ({
+                ...previous,
+                categories: event.target.value,
+              }))
+            }
+            dir="auto"
+            maxLength={500}
+            data-testid="supplier-categories"
+          />
+          <span className="text-xs font-normal text-muted">
+            {t('suppliers.categoriesHint')}
+          </span>
+        </label>
+        <label
+          htmlFor={urlId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
+        >
+          <span>{t('suppliers.website')}</span>
+          <Input
+            id={urlId}
+            name="supplierUrl"
+            type="url"
+            dir="ltr"
+            value={form.url}
+            onChange={(event) =>
+              setForm((previous) => ({ ...previous, url: event.target.value }))
+            }
+            maxLength={2048}
+            data-testid="supplier-url"
+          />
+          <span className="text-xs font-normal text-muted">
+            {t('suppliers.websiteHint')}
+          </span>
+        </label>
+        <label
+          htmlFor={phoneId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
+        >
+          <span>{t('suppliers.phone')}</span>
+          <Input
+            id={phoneId}
+            name="supplierPhone"
+            type="tel"
+            dir="ltr"
+            value={form.phone}
+            onChange={(event) =>
+              setForm((previous) => ({ ...previous, phone: event.target.value }))
+            }
+            maxLength={40}
+            data-testid="supplier-phone"
+          />
+          <span className="text-xs font-normal text-muted">
+            {t('suppliers.phoneHint')}
+          </span>
+        </label>
+      </div>
+      <div>
+        <Button
+          variant="primary"
+          loading={adding}
+          disabled={adding}
+          onClick={() => void addSupplier()}
+          data-testid="supplier-submit"
+        >
+          <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{adding ? t('suppliers.adding') : t('suppliers.submit')}</span>
+        </Button>
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/SupplierSearchPanel.tsx b/projects/sanad/product/src/modules/regions/components/SupplierSearchPanel.tsx
new file mode 100644
index 0000000..6516799
--- /dev/null
+++ b/projects/sanad/product/src/modules/regions/components/SupplierSearchPanel.tsx
@@ -0,0 +1,259 @@
+'use client';
+
+import { useEffect, useId, useRef, useState } from 'react';
+import { Search } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Input, Notice, StageProgress } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { useJob } from '@/lib/use-job';
+import SearchAnswerView from '@/modules/manual-search/components/SearchAnswerView';
+import type { SupplierSearchView } from '../types';
+
+type SearchResponse = {
+  jobId?: string;
+  error?: { code?: string; message?: string };
+};
+
+// The online shop search on the region page: starts a search job, shows its
+// progress and the answer with its links.
+export function SupplierSearchPanel({
+  country,
+  city,
+  initialSearch,
+  locale,
+}: {
+  country: string | null;
+  city: string | null;
+  initialSearch: SupplierSearchView | null;
+  locale: LocaleCode;
+}) {
+  const t = useTranslations('regions');
+  const searchItemId = useId();
+  const searchCityId = useId();
+  const [searchItem, setSearchItem] = useState('');
+  const [searchCity, setSearchCity] = useState(city ?? '');
+  const [search, setSearch] = useState<SupplierSearchView | null>(
+    initialSearch,
+  );
+  const [startingSearch, setStartingSearch] = useState(false);
+  const [jobId, setJobId] = useState<string | null>(null);
+  const [searchError, setSearchError] = useState<string | null>(null);
+  const [searchCached, setSearchCached] = useState(false);
+  const handledJobRef = useRef<string | null>(null);
+  const job = useJob<{ searchId?: string }>(jobId);
+
+  useEffect(() => {
+    if (!jobId) {
+      return;
+    }
+    if (job.status !== 'done' && job.status !== 'failed') {
+      return;
+    }
+    const key = `${jobId}:${job.status}`;
+    if (handledJobRef.current === key) {
+      return;
+    }
+    handledJobRef.current = key;
+    let cancelled = false;
+    async function complete() {
+      if (job.status === 'failed') {
+        if (!cancelled) {
+          setSearchError(
+            job.error === 'rate_limited'
+              ? t('suppliers.searchRateLimited')
+              : job.error === 'ai_unavailable' || job.error === 'budget_reached'
+                ? t('suppliers.searchAiUnavailable')
+                : t('suppliers.searchFailed'),
+          );
+          setJobId(null);
+          setStartingSearch(false);
+        }
+        return;
+      }
+      try {
+        const params = new URLSearchParams();
+        if (country) params.set('country', country);
+        if (searchCity.trim()) params.set('city', searchCity.trim());
+        if (searchItem.trim()) params.set('item', searchItem.trim());
+        const response = await fetch(
+          `/api/suppliers/search?${params.toString()}`,
+          { cache: 'no-store' },
+        );
+        if (response.ok) {
+          const payload = (await response.json()) as {
+            search?: SupplierSearchView | null;
+          };
+          if (!cancelled) {
+            setSearch(payload.search ?? null);
+            setSearchCached(Boolean(payload.search));
+          }
+        } else if (!cancelled) {
+          setSearchError(t('suppliers.searchFailed'));
+        }
+      } catch {
+        if (!cancelled) {
+          setSearchError(t('suppliers.searchFailed'));
+        }
+      } finally {
+        if (!cancelled) {
+          setJobId(null);
+          setStartingSearch(false);
+        }
+      }
+    }
+    void complete();
+    return () => {
+      cancelled = true;
+    };
+  }, [jobId, job.status, job.error, country, searchCity, searchItem, t]);
+
+  const startSearch = async () => {
+    if (startingSearch || jobId !== null) return;
+    if (searchItem.trim().length === 0) {
+      setSearchError(t('suppliers.error'));
+      return;
+    }
+    setStartingSearch(true);
+    setSearchError(null);
+    setSearchCached(false);
+    try {
+      const response = await fetch('/api/suppliers/search', {
+        method: 'POST',
+        headers: {
+          'Content-Type': 'application/json',
+          'x-locale': locale,
+        },
+        body: JSON.stringify({
+          item: searchItem.trim(),
+          city: searchCity.trim() || null,
+          ...(country ? { country } : {}),
+        }),
+      });
+      let payload: SearchResponse = {};
+      try {
+        payload = (await response.json()) as SearchResponse;
+      } catch {
+        payload = {};
+      }
+      if (!response.ok) {
+        const code = payload.error?.code;
+        setSearchError(
+          code === 'rate_limited'
+            ? t('suppliers.searchRateLimited')
+            : code === 'ai_unavailable'
+              ? t('suppliers.searchAiUnavailable')
+              : code === 'budget_reached'
+                ? t('suppliers.searchBudget')
+                : payload.error?.message ?? t('suppliers.searchFailed'),
+        );
+        setStartingSearch(false);
+        return;
+      }
+      if (payload.jobId) {
+        handledJobRef.current = null;
+        setJobId(payload.jobId);
+      } else {
+        setStartingSearch(false);
+      }
+    } catch {
+      setSearchError(t('suppliers.searchFailed'));
+      setStartingSearch(false);
+    }
+  };
+
+  const running =
+    startingSearch ||
+    (jobId !== null &&
+      (job.status === null ||
+        job.status === 'queued' ||
+        job.status === 'running'));
+
+  return (
+    <div className="flex flex-col gap-2 rounded-card border border-line bg-card p-4">
+      <h3 className="text-base font-semibold text-ink">
+        {t('suppliers.searchSectionTitle')}
+      </h3>
+      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+        <label
+          htmlFor={searchItemId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
+        >
+          <span>{t('suppliers.searchItem')}</span>
+          <Input
+            id={searchItemId}
+            value={searchItem}
+            onChange={(event) => setSearchItem(event.target.value)}
+            placeholder={t('suppliers.searchItemPlaceholder')}
+            dir="auto"
+            maxLength={200}
+            data-testid="supplier-search-item"
+          />
+        </label>
+        <label
+          htmlFor={searchCityId}
+          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
+        >
+          <span>{t('suppliers.searchCity')}</span>
+          <Input
+            id={searchCityId}
+            value={searchCity}
+            onChange={(event) => setSearchCity(event.target.value)}
+            dir="auto"
+            maxLength={100}
+            data-testid="supplier-search-city"
+          />
+        </label>
+      </div>
+      <div className="flex flex-wrap items-center gap-3">
+        <Button
+          variant="secondary"
+          loading={running}
+          disabled={running}
+          onClick={() => void startSearch()}
+          data-testid="supplier-search-button"
+        >
+          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>
+            {running ? t('suppliers.searching') : t('suppliers.searchButton')}
+          </span>
+        </Button>
+        {searchCached ? (
+          <span className="text-xs text-muted" data-testid="supplier-search-cached">
+            {t('suppliers.searchCached')}
+          </span>
+        ) : null}
+      </div>
+      {running && jobId ? (
+        <div data-testid="supplier-search-progress">
+          <StageProgress
+            stage={t('suppliers.searching')}
+            value={Math.max(5, job.progress)}
+          />
+        </div>
+      ) : null}
+      {searchError ? (
+        <div data-testid="supplier-search-error">
+          <Notice tone="danger" live>
+            {searchError}
+          </Notice>
+        </div>
+      ) : null}
+      {search ? (
+        <div
+          className="flex flex-col gap-2 rounded-card border border-line bg-card p-3"
+          data-testid="supplier-search-result"
+        >
+          <h4 className="text-sm font-semibold text-ink">
+            {t('suppliers.searchSectionTitle')}
+          </h4>
+          <SearchAnswerView
+            answer={search.answer}
+            links={search.links}
+            testIdPrefix="supplier-search"
+            linkKind="supplier"
+          />
+        </div>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx b/projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx
index 8674e39..fad6121 100644
--- a/projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx
+++ b/projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx
@@ -1,21 +1,12 @@
 'use client';
 
-import { useEffect, useId, useRef, useState } from 'react';
-import { Plus, Search } from 'lucide-react';
+import { useState } from 'react';
 import { useTranslations } from 'next-intl';
-import {
-  Badge,
-  Button,
-  Card,
-  Input,
-  Notice,
-  StageProgress,
-  Tech,
-} from '@/components/ui';
+import { Badge, Card, Tech } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
-import { useJob } from '@/lib/use-job';
-import SearchAnswerView from '@/modules/manual-search/components/SearchAnswerView';
 import type { SupplierSearchView, SupplierView } from '../types';
+import { SupplierAddForm } from './SupplierAddForm';
+import { SupplierSearchPanel } from './SupplierSearchPanel';
 
 export type SuppliersPanelProps = {
   country: string | null;
@@ -25,16 +16,6 @@ export type SuppliersPanelProps = {
   locale: LocaleCode;
 };
 
-type SupplierResponse = {
-  supplier?: SupplierView;
-  error?: { code?: string; message?: string };
-};
-
-type SearchResponse = {
-  jobId?: string;
-  error?: { code?: string; message?: string };
-};
-
 export function SuppliersPanel({
   country,
   city,
@@ -43,300 +24,18 @@ export function SuppliersPanel({
   locale,
 }: SuppliersPanelProps) {
   const t = useTranslations('regions');
-  const nameId = useId();
-  const cityId = useId();
-  const categoriesId = useId();
-  const urlId = useId();
-  const phoneId = useId();
-  const searchItemId = useId();
-  const searchCityId = useId();
-
   const [suppliers, setSuppliers] = useState<SupplierView[]>([
     ...initialSuppliers,
   ]);
-  const [form, setForm] = useState({
-    name: '',
-    city: city ?? '',
-    categories: '',
-    url: '',
-    phone: '',
-  });
-  const [adding, setAdding] = useState(false);
-  const [formError, setFormError] = useState<string | null>(null);
-  const [formSuccess, setFormSuccess] = useState<string | null>(null);
-
-  const [searchItem, setSearchItem] = useState('');
-  const [searchCity, setSearchCity] = useState(city ?? '');
-  const [search, setSearch] = useState<SupplierSearchView | null>(
-    initialSearch,
-  );
-  const [startingSearch, setStartingSearch] = useState(false);
-  const [jobId, setJobId] = useState<string | null>(null);
-  const [searchError, setSearchError] = useState<string | null>(null);
-  const [searchCached, setSearchCached] = useState(false);
-  const handledJobRef = useRef<string | null>(null);
-  const job = useJob<{ searchId?: string }>(jobId);
-
-  useEffect(() => {
-    if (!jobId) {
-      return;
-    }
-    if (job.status !== 'done' && job.status !== 'failed') {
-      return;
-    }
-    const key = `${jobId}:${job.status}`;
-    if (handledJobRef.current === key) {
-      return;
-    }
-    handledJobRef.current = key;
-    let cancelled = false;
-    async function complete() {
-      if (job.status === 'failed') {
-        if (!cancelled) {
-          setSearchError(
-            job.error === 'rate_limited'
-              ? t('suppliers.searchRateLimited')
-              : job.error === 'ai_unavailable' || job.error === 'budget_reached'
-                ? t('suppliers.searchAiUnavailable')
-                : t('suppliers.searchFailed'),
-          );
-          setJobId(null);
-          setStartingSearch(false);
-        }
-        return;
-      }
-      try {
-        const params = new URLSearchParams();
-        if (country) params.set('country', country);
-        if (searchCity.trim()) params.set('city', searchCity.trim());
-        if (searchItem.trim()) params.set('item', searchItem.trim());
-        const response = await fetch(
-          `/api/suppliers/search?${params.toString()}`,
-          { cache: 'no-store' },
-        );
-        if (response.ok) {
-          const payload = (await response.json()) as {
-            search?: SupplierSearchView | null;
-          };
-          if (!cancelled) {
-            setSearch(payload.search ?? null);
-            setSearchCached(Boolean(payload.search));
-          }
-        } else if (!cancelled) {
-          setSearchError(t('suppliers.searchFailed'));
-        }
-      } catch {
-        if (!cancelled) {
-          setSearchError(t('suppliers.searchFailed'));
-        }
-      } finally {
-        if (!cancelled) {
-          setJobId(null);
-          setStartingSearch(false);
-        }
-      }
-    }
-    void complete();
-    return () => {
-      cancelled = true;
-    };
-  }, [jobId, job.status, job.error, country, searchCity, searchItem, t]);
-
-  const addSupplier = async () => {
-    if (adding) return;
-    setFormError(null);
-    setFormSuccess(null);
-    if (form.name.trim().length === 0) {
-      setFormError(t('suppliers.nameRequired'));
-      return;
-    }
-    setAdding(true);
-    try {
-      const response = await fetch('/api/suppliers', {
-        method: 'POST',
-        headers: {
-          'Content-Type': 'application/json',
-          'x-locale': locale,
-        },
-        body: JSON.stringify({
-          name: form.name.trim(),
-          city: form.city.trim(),
-          categories: form.categories.trim(),
-          url: form.url.trim(),
-          phone: form.phone.trim(),
-          ...(country ? { country } : {}),
-        }),
-      });
-      let payload: SupplierResponse = {};
-      try {
-        payload = (await response.json()) as SupplierResponse;
-      } catch {
-        payload = {};
-      }
-      if (!response.ok || !payload.supplier) {
-        setFormError(payload.error?.message ?? t('suppliers.error'));
-        setAdding(false);
-        return;
-      }
-      setSuppliers((previous) => [payload.supplier!, ...previous]);
-      setFormSuccess(t('suppliers.added'));
-      setForm({ name: '', city: form.city, categories: '', url: '', phone: '' });
-      setAdding(false);
-    } catch {
-      setFormError(t('suppliers.error'));
-      setAdding(false);
-    }
-  };
-
-  const startSearch = async () => {
-    if (startingSearch || jobId !== null) return;
-    if (searchItem.trim().length === 0) {
-      setSearchError(t('suppliers.error'));
-      return;
-    }
-    setStartingSearch(true);
-    setSearchError(null);
-    setSearchCached(false);
-    try {
-      const response = await fetch('/api/suppliers/search', {
-        method: 'POST',
-        headers: {
-          'Content-Type': 'application/json',
-          'x-locale': locale,
-        },
-        body: JSON.stringify({
-          item: searchItem.trim(),
-          city: searchCity.trim() || null,
-          ...(country ? { country } : {}),
-        }),
-      });
-      let payload: SearchResponse = {};
-      try {
-        payload = (await response.json()) as SearchResponse;
-      } catch {
-        payload = {};
-      }
-      if (!response.ok) {
-        const code = payload.error?.code;
-        setSearchError(
-          code === 'rate_limited'
-            ? t('suppliers.searchRateLimited')
-            : code === 'ai_unavailable'
-              ? t('suppliers.searchAiUnavailable')
-              : code === 'budget_reached'
-                ? t('suppliers.searchBudget')
-                : payload.error?.message ?? t('suppliers.searchFailed'),
-        );
-        setStartingSearch(false);
-        return;
-      }
-      if (payload.jobId) {
-        handledJobRef.current = null;
-        setJobId(payload.jobId);
-      } else {
-        setStartingSearch(false);
-      }
-    } catch {
-      setSearchError(t('suppliers.searchFailed'));
-      setStartingSearch(false);
-    }
-  };
-
-  const running =
-    startingSearch ||
-    (jobId !== null &&
-      (job.status === null ||
-        job.status === 'queued' ||
-        job.status === 'running'));
 
   return (
     <div className="flex flex-col gap-5" data-testid="suppliers-panel">
-      <div className="flex flex-col gap-2 rounded-card border border-line bg-card p-4">
-        <h3 className="text-base font-semibold text-ink">
-          {t('suppliers.searchSectionTitle')}
-        </h3>
-        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
-          <label
-            htmlFor={searchItemId}
-            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
-          >
-            <span>{t('suppliers.searchItem')}</span>
-            <Input
-              id={searchItemId}
-              value={searchItem}
-              onChange={(event) => setSearchItem(event.target.value)}
-              placeholder={t('suppliers.searchItemPlaceholder')}
-              dir="auto"
-              maxLength={200}
-              data-testid="supplier-search-item"
-            />
-          </label>
-          <label
-            htmlFor={searchCityId}
-            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
-          >
-            <span>{t('suppliers.searchCity')}</span>
-            <Input
-              id={searchCityId}
-              value={searchCity}
-              onChange={(event) => setSearchCity(event.target.value)}
-              dir="auto"
-              maxLength={100}
-              data-testid="supplier-search-city"
-            />
-          </label>
-        </div>
-        <div className="flex flex-wrap items-center gap-3">
-          <Button
-            variant="secondary"
-            loading={running}
-            disabled={running}
-            onClick={() => void startSearch()}
-            data-testid="supplier-search-button"
-          >
-            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
-            <span>
-              {running ? t('suppliers.searching') : t('suppliers.searchButton')}
-            </span>
-          </Button>
-          {searchCached ? (
-            <span className="text-xs text-muted" data-testid="supplier-search-cached">
-              {t('suppliers.searchCached')}
-            </span>
-          ) : null}
-        </div>
-        {running && jobId ? (
-          <div data-testid="supplier-search-progress">
-            <StageProgress
-              stage={t('suppliers.searching')}
-              value={Math.max(5, job.progress)}
-            />
-          </div>
-        ) : null}
-        {searchError ? (
-          <div data-testid="supplier-search-error">
-            <Notice tone="danger" live>
-              {searchError}
-            </Notice>
-          </div>
-        ) : null}
-        {search ? (
-          <div
-            className="flex flex-col gap-2 rounded-card border border-line bg-card p-3"
-            data-testid="supplier-search-result"
-          >
-            <h4 className="text-sm font-semibold text-ink">
-              {t('suppliers.searchSectionTitle')}
-            </h4>
-            <SearchAnswerView
-              answer={search.answer}
-              links={search.links}
-              testIdPrefix="supplier-search"
-              linkKind="supplier"
-            />
-          </div>
-        ) : null}
-      </div>
+      <SupplierSearchPanel
+        country={country}
+        city={city}
+        initialSearch={initialSearch}
+        locale={locale}
+      />
 
       <div className="flex flex-col gap-3" data-testid="suppliers-list-section">
         {suppliers.length === 0 ? (
@@ -399,137 +98,14 @@ export function SuppliersPanel({
         )}
       </div>
 
-      <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
-        <h3 className="text-base font-semibold text-ink">
-          {t('suppliers.addTitle')}
-        </h3>
-        {formSuccess ? (
-          <Notice tone="success" live>
-            {formSuccess}
-          </Notice>
-        ) : null}
-        {formError ? (
-          <div data-testid="supplier-form-error">
-            <Notice tone="danger" live>
-              {formError}
-            </Notice>
-          </div>
-        ) : null}
-        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
-          <label
-            htmlFor={nameId}
````

Cut off after 3000 of 7156 lines. See the rest with: git show 4806dd4
