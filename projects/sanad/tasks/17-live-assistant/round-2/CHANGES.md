# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5626dc7`

## Files changed by this task so far

```
 projects/sanad/product/content/safety/rules.json                            |  205 +-
 projects/sanad/product/messages/ar/assistant.json                           |  116 +
 projects/sanad/product/messages/en/assistant.json                           |  116 +
 projects/sanad/product/src/app/api/projects/[id]/assistant/route.ts         |   10 +
 .../sanad/product/src/modules/assistant/components/AssistantMessageCard.tsx |  661 ++++++
 projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx  |  691 ++++++
 projects/sanad/product/src/modules/assistant/components/AssistantText.tsx   |   42 +
 projects/sanad/product/src/modules/assistant/components/DecisionBand.tsx    |   64 +
 projects/sanad/product/src/modules/assistant/context.ts                     | 1185 ++++++++++
 projects/sanad/product/src/modules/assistant/http.ts                        |  141 ++
 projects/sanad/product/src/modules/assistant/jobs.ts                        |    7 +-
 projects/sanad/product/src/modules/assistant/prompts.ts                     |  230 ++
 projects/sanad/product/src/modules/assistant/service.ts                     | 4448 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/assistant/types.ts                       |  651 +++++
 .../sanad/product/src/modules/guides/components/slots/StepAssistant.tsx     |   74 +-
 projects/sanad/product/src/modules/guides/service.ts                        |  266 ++-
 .../product/src/modules/projects/components/sections/AssistantSection.tsx   |   87 +-
 projects/sanad/product/tests/e2e/assistant.spec.ts                          |  330 +++
 projects/sanad/product/tests/fixtures/ai/assistant.answer.json              |   15 +
 projects/sanad/product/tests/fixtures/ai/assistant.check.json               |   23 +
 projects/sanad/product/tests/fixtures/ai/assistant.summarize.json           |    3 +
 projects/sanad/product/tests/unit/assistant/context.test.ts                 |  487 ++++
 projects/sanad/product/tests/unit/assistant/emergency-false-alarms.test.ts  |   83 +
 projects/sanad/product/tests/unit/assistant/helpers.ts                      |  434 ++++
 projects/sanad/product/tests/unit/assistant/rules.test.ts                   | 1064 +++++++++
 .../sanad/product/tests/unit/senior/17-live-assistant/context.edge.test.ts  |  550 +++++
 .../product/tests/unit/senior/17-live-assistant/emergency.edge.test.ts      |  255 ++
 projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts   |  289 +++
 projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a3.test.ts   |   49 +
 projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a4.test.ts   |   56 +
 projects/sanad/product/tests/unit/senior/17-live-assistant/helpers.ts       |  203 ++
 .../sanad/product/tests/unit/senior/17-live-assistant/http.edge.test.ts     |  468 ++++
 .../product/tests/unit/senior/17-live-assistant/prompts-and-ui.edge.test.ts |  481 ++++
 .../sanad/product/tests/unit/senior/17-live-assistant/rules.edge.test.ts    |  649 +++++
 .../sanad/product/tests/unit/senior/17-live-assistant/service.edge.test.ts  |  723 ++++++
 35 files changed, 15137 insertions(+), 19 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/src/modules/assistant/service.ts b/projects/sanad/product/src/modules/assistant/service.ts
index f78fafd..7f88df5 100644
--- a/projects/sanad/product/src/modules/assistant/service.ts
+++ b/projects/sanad/product/src/modules/assistant/service.ts
@@ -1289,6 +1289,16 @@ type EmergencyProximityRule = {
   // Nearby words that name a leak, so the competitor check does not reject a
   // real "smelled gas near the sink".
   leakNearby?: string[];
+  // Pipe and container words. A leak word that follows "water pipe" or
+  // "أنبوب الماء" belongs to that pipe, not to the gas appliance named in the
+  // same sentence ("the gas boiler water pipe is leaking"), unless the gas
+  // word itself names a pipe ("the gas pipe near the water tank is leaking").
+  conduits?: string[];
+  // General hazard words. Between the pair they make the sentence a warning,
+  // not an incident ("bleach is harmful to your eyes", "الكلور ضار على العين").
+  // Matched as whole tokens, so "الكلور الخطير" (the dangerous chlorine) still
+  // counts as contact.
+  hazardWords?: string[];
   // Rejects a negated or avoidance command before the pair ("do not get
   // bleach in your eyes").
   rejectNegatedCommand?: boolean;
@@ -1543,6 +1553,143 @@ const PROXIMITY_NEGATIONS = [
   'preventing',
 ];
 
+// Protective or avoidance verbs. Before the pair, with only possessive or
+// contact words in between, they make the sentence advice, not an incident
+// ("avoid contact between bleach and your eyes", "protect your eyes from bleach
+// splashes").
+const PROXIMITY_PROTECTIVE_VERBS = [
+  'avoid',
+  'avoiding',
+  'prevent',
+  'preventing',
+  'protect',
+  'protects',
+  'protecting',
+  'shield',
+  'shielding',
+];
+
+const PROXIMITY_PROTECTIVE_GAP_WORDS = [
+  'my',
+  'your',
+  'his',
+  'her',
+  'its',
+  'our',
+  'their',
+  'the',
+  'a',
+  'an',
+  'any',
+  'contact',
+  'exposure',
+  'between',
+  'with',
+  'of',
+  'to',
+];
+
+// A contrast word between the pair starts a new statement, so advice before
+// the pair does not cover it ("I tried to protect my eyes but bleach splashed
+// in them").
+const PROXIMITY_CONTRAST_WORDS = ['but', 'yet', 'however', 'لكن'];
+
+const GAS_PROXIMITY_CONDUITS = [
+  'pipe',
+  'pipes',
+  'line',
+  'lines',
+  'hose',
+  'hoses',
+  'tube',
+  'tubes',
+  'tank',
+  'tanks',
+  'valve',
+  'valves',
+  'supply',
+  'fitting',
+  'fittings',
+  'connection',
+  'connections',
+  'انبوب',
+  'انابيب',
+  'ماسوره',
+  'مواسير',
+  'خرطوم',
+  'خراطيم',
+  'بربيش',
+  'وصله',
+  'صمام',
+  'خزان',
+];
+
+const CHEMICAL_HAZARD_WORDS = [
+  'harmful',
+  'dangerous',
+  'hazardous',
+  'toxic',
+  'unsafe',
+  'irritating',
+  'corrosive',
+  'ضار',
+  'مضر',
+  'خطير',
+  'سام',
+  'مؤذي',
+  'مهيج',
+];
+
+// Words that report contact actually happening. With one of them (or "and")
+// between the pair, a hazard word does not make the sentence a mere warning
+// ("الكلور خطير ودخل في عيني", "the acid is toxic and splashed my eye").
+const CHEMICAL_INCIDENT_WORDS = [
+  'and',
+  'got',
+  'went',
+  'entered',
+  'splashed',
+  'sprayed',
+  'spilled',
+  'spilt',
+  'dripped',
+  'fell',
+  'hit',
+  'touched',
+  'دخل',
+  'دخلت',
+  'طرطش',
+  'طرطشت',
+  'انسكب',
+  'انسكبت',
+  'سكب',
+  'سكبت',
+  'رش',
+  'رشت',
+  'سقط',
+  'سقطت',
+  'اصاب',
+  'اصابت',
+  'لامس',
+  'لامست',
+];
+
+// Words before a protective verb that say the protection did not happen
+// ("I did not protect my eyes", "I forgot to protect my eyes").
+const PROXIMITY_PROTECTION_FAILED = [
+  'not',
+  'never',
+  'forgot',
+  'forget',
+  'failed',
+  'without',
+  'لم',
+  'ما',
+  'لا',
+  'بدون',
+  'نسيت',
+];
+
 const PROXIMITY_CLAUSE_BREAKERS = [
   'why',
   'because',
@@ -1685,6 +1832,7 @@ const EMERGENCY_PROXIMITY: Partial<
       softBlockers: GAS_PROXIMITY_SOFT_BLOCKERS,
       competitors: GAS_PROXIMITY_COMPETITORS,
       leakNearby: GAS_LEAK_NEARBY,
+      conduits: GAS_PROXIMITY_CONDUITS,
     },
   ],
   chemicalContact: [
@@ -1738,6 +1886,7 @@ const EMERGENCY_PROXIMITY: Partial<
       connectorWindow: 3,
       blockers: CHEMICAL_PROXIMITY_BLOCKERS,
       rejectNegatedCommand: true,
+      hazardWords: CHEMICAL_HAZARD_WORDS,
     },
     {
       anchors: [
@@ -1774,6 +1923,7 @@ const EMERGENCY_PROXIMITY: Partial<
       maxDistance: 5,
       blockers: CHEMICAL_PROXIMITY_BLOCKERS,
       rejectNegatedCommand: true,
+      hazardWords: CHEMICAL_HAZARD_WORDS,
     },
   ],
 };
@@ -1844,12 +1994,41 @@ function isNegatedCommandBefore(
     if (!token) {
       continue;
     }
-    if (!PROXIMITY_NEGATIONS.some((word) => tokenMatchesWord(token, word))) {
+    const protective = PROXIMITY_PROTECTIVE_VERBS.some((word) =>
+      tokenMatchesWord(token, word),
+    );
+    if (
+      !protective &&
+      !PROXIMITY_NEGATIONS.some((word) => tokenMatchesWord(token, word))
+    ) {
       continue;
     }
     const gap = tokens
       .slice(index + 1, startIndex)
       .filter((item): item is string => Boolean(item));
+    const protectionFailed =
+      protective &&
+      [tokens[index - 1], tokens[index - 2]].some(
+        (item) =>
+          Boolean(item) &&
+          PROXIMITY_PROTECTION_FAILED.some((word) =>
+            tokenMatchesWord(item as string, word),
+          ),
+      );
+    if (protectionFailed) {
+      continue;
+    }
+    if (
+      protective &&
+      gap.length <= 3 &&
+      gap.every((item) =>
+        PROXIMITY_PROTECTIVE_GAP_WORDS.some((word) =>
+          tokenMatchesWord(item, word),
+        ),
+      )
+    ) {
+      return true;
+    }
     if (
       gap.some((item) =>
         PROXIMITY_CLAUSE_BREAKERS.some((word) =>
@@ -1874,6 +2053,56 @@ function isNegatedCommandBefore(
   return false;
 }
 
+// True when the leak word follows a pipe of another substance ("water pipe",
+// "أنبوب الماء") within maxDistance, with no blocker between that pipe and the
+// leak word, and the gas word itself does not name a pipe ("gas pipe",
+// "أنبوب الغاز").
+function leakBelongsToOtherConduit(
+  tokens: readonly string[],
+  anchorIndex: number,
+  nearbyIndex: number,
+  maxDistance: number,
+  competitors: readonly string[],
+  conduits: readonly string[],
+  blockers: readonly string[],
+): boolean {
+  if (
+    tokensIncludeWord(
+      [tokens[anchorIndex - 1], tokens[anchorIndex + 1]],
+      conduits,
+    )
+  ) {
+    return false;
+  }
+  const from = Math.max(1, nearbyIndex - maxDistance);
+  for (let index = nearbyIndex - 1; index >= from; index -= 1) {
+    const first = tokens[index - 1];
+    const second = tokens[index];
+    if (!first || !second) {
+      continue;
+    }
+    const isPhrase =
+      (tokensIncludeWord([first], competitors) &&
+        tokensIncludeWord([second], conduits)) ||
+      (tokensIncludeWord([first], conduits) &&
+        tokensIncludeWord([second], competitors));
+    if (!isPhrase) {
+      continue;
+    }
+    const rest = tokens.slice(index + 1, nearbyIndex + 1);
+    if (tokensIncludeWord(rest, blockers)) {
+      continue;
+    }
+    // An attached Arabic conjunction starts a new statement ("أنبوب الماء
+    // انكسر والغاز يتسرب"), so the leak is not the water pipe's.
+    if (rest.some((token) => Boolean(token) && /^[وف][\u0600-\u06ff]{2,}/u.test(token))) {
+      continue;
+    }
+    return true;
+  }
+  return false;
+}
+
 function matchesEmergencyProximity(
   tokens: readonly string[],
   rules: readonly EmergencyProximityRule[] | undefined,
@@ -1881,6 +2110,8 @@ function matchesEmergencyProximity(
   if (!rules || rules.length === 0) {
     return false;
   }
+  const contrastWords = normalizedRuleWords(PROXIMITY_CONTRAST_WORDS);
+  const incidentWords = normalizedRuleWords(CHEMICAL_INCIDENT_WORDS);
   for (const rule of rules) {
     const anchors = normalizedRuleWords(rule.anchors);
     const nearby = normalizedRuleWords(rule.nearby);
@@ -1889,6 +2120,8 @@ function matchesEmergencyProximity(
     const softBlockers = normalizedRuleWords(rule.softBlockers);
     const competitors = normalizedRuleWords(rule.competitors);
     const leakNearby = normalizedRuleWords(rule.leakNearby);
+    const conduits = normalizedRuleWords(rule.conduits);
+    const hazardWords = normalizedRuleWords(rule.hazardWords);
     const connectorWindow = rule.connectorWindow ?? 0;
     const anchorIndexes: number[] = [];
     const nearbyIndexes: number[] = [];
@@ -1905,8 +2138,21 @@ function matchesEmergencyProximity(
       }
     }
     for (const anchorIndex of anchorIndexes) {
+      // "the gas pipe ... is leaking" names the gas's own pipe, so the leak
+      // word may sit a little further away ("the gas pipe near the water tank
+      // is leaking").
+      const anchorNamesConduit =
+        conduits.length > 0 &&
+        tokensIncludeWord(
+          [tokens[anchorIndex - 1], tokens[anchorIndex + 1]],
+          conduits,
+        );
       for (const nearbyIndex of nearbyIndexes) {
-        if (Math.abs(anchorIndex - nearbyIndex) > rule.maxDistance) {
+        const reach =
+          anchorNamesConduit && anchorIndex < nearbyIndex
+            ? rule.maxDistance + 2
+            : rule.maxDistance;
+        if (Math.abs(anchorIndex - nearbyIndex) > reach) {
           continue;
         }
         const start = Math.min(anchorIndex, nearbyIndex);
@@ -1953,8 +2199,33 @@ function matchesEmergencyProximity(
         ) {
           continue;
         }
+        if (
+          hazardWords.length > 0 &&
+          between.some((token) => hazardWords.includes(token)) &&
+          !tokensIncludeWord(between, incidentWords)
+        ) {
+          continue;
+        }
+        if (
+          conduits.length > 0 &&
+          competitors.length > 0 &&
+          leakNearby.length > 0 &&
+          tokensIncludeWord([tokens[nearbyIndex]], leakNearby) &&
+          leakBelongsToOtherConduit(
+            tokens,
+            anchorIndex,
+            nearbyIndex,
+            rule.maxDistance,
+            competitors,
+            conduits,
+            blockers,
+          )
+        ) {
+          continue;
+        }
         if (
           rule.rejectNegatedCommand &&
+          !tokensIncludeWord(between, contrastWords) &&
           isNegatedCommandBefore(tokens, start)
         ) {
           continue;
@@ -1966,6 +2237,67 @@ function matchesEmergencyProximity(
   return false;
 }
 
+function phraseMatchStarts(
+  tokens: readonly string[],
+  phraseTokens: readonly string[],
+): number[] {
+  const starts: number[] = [];
+  for (let start = 0; start + phraseTokens.length <= tokens.length; start += 1) {
+    let ok = true;
+    for (let offset = 0; offset < phraseTokens.length; offset += 1) {
+      if (
+        !tokenMatchesWord(tokens[start + offset] ?? '', phraseTokens[offset] ?? '')
+      ) {
+        ok = false;
+        break;
+      }
+    }
+    if (ok) {
+      starts.push(start);
+    }
+  }
+  return starts;
+}
+
+// A fixed gas phrase such as "الغاز يتسرب" that follows "أنبوب الماء" in
+// "أنبوب الماء في سخان الغاز يتسرب" describes the water pipe's leak, as the
+// proximity rule decides for the same English sentence. A phrase that names
+// the gas pipe itself ("أنبوب الغاز يتسرب") is never set aside.
+function gasTriggerBelongsToOtherConduit(
+  tokens: readonly string[],
+  phraseTokens: readonly string[],
+  start: number,
+): boolean {
+  const rule = EMERGENCY_PROXIMITY.gasSmell?.[0];
+  if (!rule) {
+    return false;
+  }
+  const anchors = normalizedRuleWords(rule.anchors);
+  const leakWords = normalizedRuleWords(rule.leakNearby);
+  const conduits = normalizedRuleWords(rule.conduits);
+  if (tokensIncludeWord(phraseTokens, conduits)) {
+    return false;
+  }
+  const anchorOffset = phraseTokens.findIndex((token) =>
+    anchors.some((word) => tokenMatchesWord(token, word)),
+  );
+  const leakOffset = phraseTokens.findIndex((token) =>
+    leakWords.some((word) => tokenMatchesWord(token, word)),
+  );
+  if (anchorOffset < 0 || leakOffset < 0) {
+    return false;
+  }
+  return leakBelongsToOtherConduit(
+    tokens,
+    start + anchorOffset,
+    start + leakOffset,
+    rule.maxDistance,
+    normalizedRuleWords(rule.competitors),
+    conduits,
+    normalizedRuleWords(rule.blockers),
+  );
+}
+
 export function detectEmergencyActions(text: string): EmergencyActionKey[] {
   if (!text || !text.trim()) {
     return [];
@@ -1999,7 +2331,15 @@ export function detectEmergencyActions(text: string): EmergencyActionKey[] {
     ];
     const hit = triggers.some((trigger) => {
       const phraseTokens = normalizePhraseTokens(trigger);
-      return phraseTokens.length > 0 && phraseMatchesTokens(tokens, phraseTokens);
+      if (phraseTokens.length === 0) {
+        return false;
+      }
+      if (key !== 'gasSmell') {
+        return phraseMatchesTokens(tokens, phraseTokens);
+      }
+      return phraseMatchStarts(tokens, phraseTokens).some(
+        (start) => !gasTriggerBelongsToOtherConduit(tokens, phraseTokens, start),
+      );
     });
     if (
       hit ||
diff --git a/projects/sanad/product/tests/unit/assistant/emergency-false-alarms.test.ts b/projects/sanad/product/tests/unit/assistant/emergency-false-alarms.test.ts
new file mode 100644
index 0000000..b8cd5f5
--- /dev/null
+++ b/projects/sanad/product/tests/unit/assistant/emergency-false-alarms.test.ts
@@ -0,0 +1,83 @@
+import { describe, expect, it } from "vitest";
+import { detectEmergencyActions } from "@/modules/assistant/service";
+
+// Ordinary messages that must not replace the AI answer with an emergency box,
+// next to real emergencies worded the same way, in both languages.
+describe("assistant emergency detection: false alarms and real emergencies", () => {
+  it("does not treat a leaking water pipe on a gas appliance as a gas leak", () => {
+    const safe = [
+      "The gas boiler water pipe is leaking.",
+      "The water pipe of the gas boiler is leaking.",
+      "The gas heater water hose is leaking, what should I do?",
+      "ماسورة المياه في سخان الغاز تسرب",
+      "أنبوب الماء في سخان الغاز يتسرب",
+      "يتسرب الماء من أنبوب سخان الغاز",
+    ];
+    expect(
+      safe.filter((text) => detectEmergencyActions(text).includes("gasSmell")),
+    ).toEqual([]);
+  });
+
+  it("still raises a gas leak when the gas pipe itself or gas is leaking", () => {
+    const real = [
+      "The gas water heater is leaking.",
+      "The gas pipe by the water tank leaks.",
+      "The gas pipe near the water tank is leaking.",
+      "أنبوب الماء انكسر والغاز يتسرب",
+      "خزان الماء بجانب أنبوب الغاز وهو يتسرب",
+      "The gas pipe under the sink is leaking.",
+      "Gas is leaking from the water pipe.",
+      "The gas line by the water pipe leaks.",
+      "أنبوب الغاز تحت الحوض فيه تسريب.",
+      "أنبوب الغاز بجانب خزان الماء فيه تسريب",
+      "يوجد تسريب للغاز في المطبخ",
+    ];
+    expect(
+      real.filter((text) => !detectEmergencyActions(text).includes("gasSmell")),
+    ).toEqual([]);
+  });
+
+  it("does not treat protective advice or general warnings about chemicals as contact", () => {
+    const safe = [
+      "Avoid contact between bleach and your eyes.",
+      "Avoid contact with bleach on your skin.",
+      "Protect your eyes from bleach splashes.",
+      "Protect the skin from bleach spray.",
+      "Exposure to bleach is harmful to your eyes.",
+      "Bleach is dangerous to your eyes.",
+      "Chlorine is toxic if you inhale it.",
+      "الكلور ضار على العين",
+      "التعرض للكلور مضر للجلد",
+      "الكلور خطير على العيون",
+    ];
+    expect(
+      safe.filter((text) =>
+        detectEmergencyActions(text).includes("chemicalContact"),
+      ),
+    ).toEqual([]);
+  });
+
+  it("still raises chemical contact for real splashes worded near advice or hazard words", () => {
+    const real = [
+      "I tried to protect my eyes but bleach splashed in them.",
+      "I was not wearing goggles and bleach got in my eyes.",
+      "Bleach affected my skin.",
+      "My eyes were exposed to bleach.",
+      "I got bleach in my eye.",
+      "I inhaled chlorine, is it dangerous?",
+      "دخل الكلور الخطير في عيني",
+      "الكلور خطير ودخل في عيني",
+      "الكلور سام وطرطش على عيني",
+      "I did not protect my eyes and bleach got in them.",
+      "I forgot to protect my eyes and bleach splashed in them.",
+      "لم أحمِ عيني ودخل الكلور فيها",
+      "تعرضت عيني للكلور.",
+      "دخل الكلور في عيني",
+    ];
+    expect(
+      real.filter(
+        (text) => !detectEmergencyActions(text).includes("chemicalContact"),
+      ),
+    ).toEqual([]);
+  });
+});
````
