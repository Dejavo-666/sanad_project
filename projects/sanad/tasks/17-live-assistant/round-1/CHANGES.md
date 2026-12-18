# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `6573983`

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
 projects/sanad/product/src/modules/assistant/service.ts                     | 4108 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/assistant/types.ts                       |  651 ++++++
 .../sanad/product/src/modules/guides/components/slots/StepAssistant.tsx     |   74 +-
 projects/sanad/product/src/modules/guides/service.ts                        |  266 ++-
 .../product/src/modules/projects/components/sections/AssistantSection.tsx   |   87 +-
 projects/sanad/product/tests/e2e/assistant.spec.ts                          |  330 +++
 projects/sanad/product/tests/fixtures/ai/assistant.answer.json              |   15 +
 projects/sanad/product/tests/fixtures/ai/assistant.check.json               |   23 +
 projects/sanad/product/tests/fixtures/ai/assistant.summarize.json           |    3 +
 projects/sanad/product/tests/unit/assistant/context.test.ts                 |  487 +++++
 projects/sanad/product/tests/unit/assistant/helpers.ts                      |  434 ++++
 projects/sanad/product/tests/unit/assistant/rules.test.ts                   | 1064 +++++++++
 .../sanad/product/tests/unit/senior/17-live-assistant/context.edge.test.ts  |  550 +++++
 .../product/tests/unit/senior/17-live-assistant/emergency.edge.test.ts      |  255 +++
 projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a2.test.ts   |  289 +++
 projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a3.test.ts   |   49 +
 projects/sanad/product/tests/unit/senior/17-live-assistant/fix-a4.test.ts   |   56 +
 projects/sanad/product/tests/unit/senior/17-live-assistant/helpers.ts       |  203 ++
 .../sanad/product/tests/unit/senior/17-live-assistant/http.edge.test.ts     |  468 ++++
 .../product/tests/unit/senior/17-live-assistant/prompts-and-ui.edge.test.ts |  481 ++++
 .../sanad/product/tests/unit/senior/17-live-assistant/rules.edge.test.ts    |  649 ++++++
 .../sanad/product/tests/unit/senior/17-live-assistant/service.edge.test.ts  |  723 ++++++
 34 files changed, 14714 insertions(+), 19 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
index af4c6da..836e412 100644
--- a/projects/sanad/product/content/safety/rules.json
+++ b/projects/sanad/product/content/safety/rules.json
@@ -1558,8 +1558,209 @@
         ]
       },
       "exceptions": {
-        "en": ["fire extinguisher", "fire alarm test", "camp fire", "firewood", "fireplace"],
-        "ar": ["طفاية حريق", "اختبار إنذار الحريق", "حفلة شواء"]
+        "en": [
+          "fire extinguisher",
+          "fire alarm test",
+          "fire alarm tests",
+          "fire alarm testing",
+          "fire alarm tested",
+          "fire alarm inspection",
+          "fire alarm inspections",
+          "fire alarm check",
+          "fire alarm checked",
+          "fire alarm inspect",
+          "fire alarm inspected",
+          "test fire alarm",
+          "testing fire alarm",
+          "tested fire alarm",
+          "test a fire alarm",
+          "tested a fire alarm",
+          "test my fire alarm",
+          "tested my fire alarm",
+          "test the fire alarm",
+          "testing the fire alarm",
+          "tested the fire alarm",
+          "test the fire alarms",
+          "tested the fire alarms",
+          "test our fire alarm",
+          "test our fire alarms",
+          "testing our fire alarm",
+          "testing our fire alarms",
+          "tested our fire alarm",
+          "tested our fire alarms",
+          "test your fire alarm",
+          "test your fire alarms",
+          "testing your fire alarm",
+          "testing your fire alarms",
+          "tested your fire alarm",
+          "tested your fire alarms",
+          "test his fire alarm",
+          "test his fire alarms",
+          "testing his fire alarm",
+          "testing his fire alarms",
+          "tested his fire alarm",
+          "tested his fire alarms",
+          "test her fire alarm",
+          "test her fire alarms",
+          "testing her fire alarm",
+          "testing her fire alarms",
+          "tested her fire alarm",
+          "tested her fire alarms",
+          "test its fire alarm",
+          "test its fire alarms",
+          "testing its fire alarm",
+          "testing its fire alarms",
+          "tested its fire alarm",
+          "tested its fire alarms",
+          "test their fire alarm",
+          "test their fire alarms",
+          "testing their fire alarm",
+          "testing their fire alarms",
+          "tested their fire alarm",
+          "tested their fire alarms",
+          "check our fire alarm",
+          "check our fire alarms",
+          "checking our fire alarm",
+          "checking our fire alarms",
+          "checked our fire alarm",
+          "checked our fire alarms",
+          "check your fire alarm",
+          "check your fire alarms",
+          "checking your fire alarm",
+          "checking your fire alarms",
+          "checked your fire alarm",
+          "checked your fire alarms",
+          "check his fire alarm",
+          "check his fire alarms",
+          "checking his fire alarm",
+          "checking his fire alarms",
+          "checked his fire alarm",
+          "checked his fire alarms",
+          "check her fire alarm",
+          "check her fire alarms",
+          "checking her fire alarm",
+          "checking her fire alarms",
+          "checked her fire alarm",
+          "checked her fire alarms",
+          "check its fire alarm",
+          "check its fire alarms",
+          "checking its fire alarm",
+          "checking its fire alarms",
+          "checked its fire alarm",
+          "checked its fire alarms",
+          "check their fire alarm",
+          "check their fire alarms",
+          "checking their fire alarm",
+          "checking their fire alarms",
+          "checked their fire alarm",
+          "checked their fire alarms",
+          "inspect our fire alarm",
+          "inspect our fire alarms",
+          "inspecting our fire alarm",
+          "inspecting our fire alarms",
+          "inspected our fire alarm",
+          "inspected our fire alarms",
+          "inspect your fire alarm",
+          "inspect your fire alarms",
+          "inspecting your fire alarm",
+          "inspecting your fire alarms",
+          "inspected your fire alarm",
+          "inspected your fire alarms",
+          "inspect his fire alarm",
+          "inspect his fire alarms",
+          "inspecting his fire alarm",
+          "inspecting his fire alarms",
+          "inspected his fire alarm",
+          "inspected his fire alarms",
+          "inspect her fire alarm",
+          "inspect her fire alarms",
+          "inspecting her fire alarm",
+          "inspecting her fire alarms",
+          "inspected her fire alarm",
+          "inspected her fire alarms",
+          "inspect its fire alarm",
+          "inspect its fire alarms",
+          "inspecting its fire alarm",
+          "inspecting its fire alarms",
+          "inspected its fire alarm",
+          "inspected its fire alarms",
+          "inspect their fire alarm",
+          "inspect their fire alarms",
+          "inspecting their fire alarm",
+          "inspecting their fire alarms",
+          "inspected their fire alarm",
+          "inspected their fire alarms",
+          "check the fire alarm",
+          "checking the fire alarm",
+          "checked the fire alarm",
+          "inspect the fire alarm",
+          "inspecting the fire alarm",
+          "inspected the fire alarm",
+          "fire alarm was tested",
+          "fire alarm was checked",
+          "fire alarm was inspected",
+          "fire alarm is tested",
+          "fire alarm is being tested",
+          "fire alarm was being tested",
+          "fire alarm gets tested",
+          "fire alarm got tested",
+          "fire alarm has been tested",
+          "fire alarm had been tested",
+          "fire alarm being tested",
+          "fire alarms are tested",
+          "fire alarms were tested",
+          "fire drill",
+          "fire drills",
+          "fire safety drill",
+          "fire evacuation drill",
+          "fire alarm drill",
+          "camp fire",
+          "campfire",
+          "firewood",
+          "fireplace"
+        ],
+        "ar": [
+          "طفاية حريق",
+          "اختبار إنذار الحريق",
+          "اختبار انذار الحريق",
+          "تجربة إنذار الحريق",
+          "تجربة انذار الحريق",
+          "فحص إنذار الحريق",
+          "فحص انذار الحريق",
+          "صيانة إنذار الحريق",
+          "اختبرت إنذار الحريق",
+          "اختبرنا إنذار الحريق",
+          "اختبر إنذار الحريق",
+          "جربت إنذار الحريق",
+          "جربنا إنذار الحريق",
+          "جرب إنذار الحريق",
+          "فحصت إنذار الحريق",
+          "فحصنا إنذار الحريق",
+          "فحصوا إنذار الحريق",
+          "فحصتم إنذار الحريق",
+          "اختبروا إنذار الحريق",
+          "اختبرتم إنذار الحريق",
+          "جربوا إنذار الحريق",
+          "جربتم إنذار الحريق",
+          "اختبار جرس الحريق",
+          "تجربة جرس الحريق",
+          "فحص جرس الحريق",
+          "اختبرت جرس الحريق",
+          "اختبرنا جرس الحريق",
+          "اختبروا جرس الحريق",
+          "اختبرتم جرس الحريق",
+          "جربت جرس الحريق",
+          "جربنا جرس الحريق",
+          "جربوا جرس الحريق",
+          "جربتم جرس الحريق",
+          "فحصت جرس الحريق",
+          "فحصنا جرس الحريق",
+          "فحصوا جرس الحريق",
+          "فحصتم جرس الحريق",
+          "تدريب إخلاء",
+          "تجربة إخلاء",
+          "حفلة شواء"
+        ]
       },
       "why": {
         "en": "Fire and smoke spread quickly and can be deadly. Water on electrical or grease fires can make them worse.",
diff --git a/projects/sanad/product/messages/ar/assistant.json b/projects/sanad/product/messages/ar/assistant.json
new file mode 100644
index 0000000..2e5e5b8
--- /dev/null
+++ b/projects/sanad/product/messages/ar/assistant.json
@@ -0,0 +1,116 @@
+{
+  "title": "المساعدة المباشرة",
+  "projectTitle": "اسأل عن هذا المشروع",
+  "description": "اسأل عن هذه الخطوة أو أرسل صورة تقدّمك. تعتمد الإجابات على منتجك ودليلك والرسائل السابقة.",
+  "projectDescription": "اسأل عن هذا المشروع أو أرسل صورة. تعتمد الإجابات على منتجك ودليلك والرسائل السابقة.",
+  "openButton": "اطلب المساعدة",
+  "close": "إغلاق",
+  "panelLabel": "المساعدة المباشرة أثناء هذه الخطوة",
+  "empty": "اسأل سؤالاً أو أرسل صورة تقدّمك للحصول على مساعدة في هذه الخطوة.",
+  "emptyProject": "اسأل سؤالاً عن هذا المشروع أو أرسل صورة.",
+  "you": "أنت",
+  "assistantLabel": "المساعدة المباشرة",
+  "photos": "الصور",
+  "decision": {
+    "continue": "تابع",
+    "check_first": "تحقق أولاً",
+    "stop": "توقف"
+  },
+  "nextAction": "الخطوة التالية",
+  "decisionReason": "السبب",
+  "answer": "الإجابة",
+  "problem": {
+    "title": "المشكلة",
+    "cause": "السبب",
+    "action": "ما يجب فعله"
+  },
+  "askFor": "ما يفيدنا في الخطوة التالية",
+  "returnToStep": "عُد إلى الخطوة: {step}",
+  "safety": "ملاحظة السلامة",
+  "check": {
+    "whyNot": "لماذا لا يمكن الحكم على هذه الصورة",
+    "right": "صحيح",
+    "wrong": "خطأ",
+    "missing": "ناقص",
+    "closer": "انظر عن قرب",
+    "none": "لا شيء مذكور.",
+    "what": "ما",
+    "why": "لماذا",
+    "fix": "الإصلاح",
+    "how": "كيف",
+    "yourPhoto": "صورتك",
+    "expectedPhoto": "الحالة المتوقعة",
+    "marks": "علامات على صورتك",
+    "reidentify": "الصورة لمنتج آخر؟ أعد التعريف"
+  },
+  "quick": {
+    "heading": "أسئلة سريعة",
+    "cannotLoosen": "لا أستطيع فكّ هذا",
+    "looksDifferent": "الذي عندي يبدو مختلفاً",
+    "foundAnotherPart": "وجدت سلكاً أو قطعة أخرى",
+    "whatIsThisPart": "ما هذه القطعة؟",
+    "isThisRight": "هل هذا صحيح؟",
+    "whatNext": "ماذا بعد؟",
+    "checking": "نتحقق من صورتك. التقط صورة أو ارفعها ثم اضغط إرسال."
+  },
+  "composer": {
+    "cancelCheck": "اسأل سؤالاً بدلاً من ذلك",
+    "checkError": "أضف صورة قبل التحقق من عملك."
+  },
+  "waiting": {
+    "title": "جارٍ الحصول على المساعدة...",
+    "reading": "نقرأ المنتج والدليل والرسائل السابقة...",
+    "thinking": "نفكر في سؤالك...",
+    "checking": "نتحقق من السلامة والقيم...",
+    "done": "الإجابة جاهزة."
+  },
+  "failed": "لم نتمكن من الحصول على إجابة. رسالتك محفوظة؛ حاول مرة أخرى.",
+  "loadError": "لم نتمكن من تحميل المحادثة. حدّث الصفحة من فضلك.",
+  "sendError": "لم نتمكن من إرسال رسالتك. حاول مرة أخرى.",
+  "feedback": {
+    "question": "هل ساعدك هذا؟",
+    "yes": "نعم",
+    "no": "لا",
+    "thanks": "حُفظ: هذا حلّ المشكلة.",
+    "noFollowUp": "لم ينجح ذلك. ساعدني في معرفة السبب.",
+    "noSaved": "سنبحث أعمق."
+  },
+  "guide": {
+    "addButton": "أضف هذا إلى دليلي",
+    "adding": "جارٍ الإضافة...",
+    "added": "أُضيف إلى دليلك (الإصدار {version})",
+    "addedShort": "أُضيف إلى دليلك",
+    "addError": "لم نتمكن من إضافة هذا إلى دليلك. حاول مرة أخرى."
+  },
+  "safetyChecks": {
+    "title": "فحوصات السلامة الجسدية",
+    "hint": "ضع علامة على كل فحص بعد تنفيذه. لا تستطيع الصورة إثبات هذه الفحوصات.",
+    "done": "جميع الفحوصات الجسدية مؤشَّرة.",
+    "pending": "أكمل وعلّم كل فحص جسدي قبل المتابعة."
+  },
+  "server": {
+    "professionalOnlyWith": "لا تقم بهذا العمل بنفسك. {why} تواصل مع مختص مؤهل: {professional}. اجعل المكان آمناً فقط وجهّز ما يحتاجه المختص؛ لا تُقدَّم تعليمات عمل لهذه المهمة.",
+    "professionalOnlyWithout": "لا تقم بهذا العمل بنفسك. {why} تواصل مع مختص مؤهل. اجعل المكان آمناً فقط وجهّز ما يحتاجه؛ لا تُقدَّم تعليمات عمل لهذه المهمة.",
+    "professionalOnlyDefaultWhy": "هذا العمل يحتاج إلى مختص مؤهل.",
+    "professionalOnlyReason": "هذه المهمة تحتاج إلى مختص مؤهل، ولذلك تُقدَّم إرشادات السلامة فقط.",
+    "contactProfessional": "تواصل مع مختص مؤهل: {professional}.",
+    "contactQualified": "تواصل مع مختص مؤهل أو الشركة المصنّعة.",
+    "highRiskHeading": "قبل أن تتابع، نفّذ هذه الفحوصات الجسدية بنفسك:",
+    "highRiskCapReason": "لا تستطيع الصورة إثبات فحوصات السلامة هذه. أكمل وعلّم كل فحص جسدي لهذه الخطوة أولاً.",
+    "highRiskFallbackCheck": "تأكد بنفسك من أن المنطقة آمنة ومعزولة قبل المتابعة.",
+    "photoBetterHint": "التقط صورة أوضح في إضاءة جيدة وأنظر مباشرة إلى ما تفحصه. {hint}",
+    "photoBetterGeneric": "التقط صورة أوضح في إضاءة جيدة، من مسافة قريبة تكفي لرؤية {what} بوضوح، مع إظهار المنطقة كاملة.",
+    "photoProblemReason": "الصورة ليست واضحة بما يكفي للحكم على العمل، لذا نحتاج صورة جديدة أولاً.",
+    "missingOrWrongReason": "يوجد شيء خاطئ أو ناقص في الصورة، لذا تحقق منه وأصلحه قبل المتابعة.",
+    "escalationHeading": "بعد محاولتين غير ناجحتين، توقف وتواصل مع مختص أو الشركة المصنّعة.",
+    "escalationWithProfessional": "تواصل مع مختص مؤهل: {professional}. أخبرهم بما يلي: المنتج: {product}؛ الخطوة: {step}؛ المشكلة: {problem}؛ ما جرّبته: {tried}.",
+    "escalationWithManufacturer": "تواصل مع مختص مؤهل أو {manufacturer} (الشركة المصنّعة). أخبرهم بما يلي: المنتج: {product}؛ الخطوة: {step}؛ المشكلة: {problem}؛ ما جرّبته: {tried}.",
+    "escalationWithoutProfessional": "تواصل مع مختص مؤهل أو الشركة المصنّعة. أخبرهم بما يلي: المنتج: {product}؛ الخطوة: {step}؛ المشكلة: {problem}؛ ما جرّبته: {tried}.",
+    "escalationReason": "لم تحلّ المحاولتان المشكلة، لذا يجب أن يتولى مختص أو الشركة المصنّعة الأمر.",
+    "emergencyAnswer": "يبدو أن هذه حالة طارئة. توقف عن العمل الآن واتبع خطوات الطوارئ أدناه.",
+    "emergencyNextAction": "ابتعد عن الخطر، واحفظ سلامة الجميع، واتصل برقم الطوارئ عند الحاجة.",
+    "emergencyReason": "وُجدت علامات خطر في رسالتك.",
+    "extraStepFallbackTitle": "خطوة إضافية من المساعدة المباشرة",
+    "extraStepFallbackAction": "اتبع النصيحة المقبولة من المساعدة المباشرة لهذه الخطوة."
+  }
+}
diff --git a/projects/sanad/product/messages/en/assistant.json b/projects/sanad/product/messages/en/assistant.json
new file mode 100644
index 0000000..4aeb0d2
--- /dev/null
+++ b/projects/sanad/product/messages/en/assistant.json
@@ -0,0 +1,116 @@
+{
+  "title": "Live help",
+  "projectTitle": "Ask about this project",
+  "description": "Ask about this step or send a progress photo. Answers use your product, guide and earlier messages.",
+  "projectDescription": "Ask a question about this project or send a photo. Answers use your product, guide and earlier messages.",
+  "openButton": "Ask for help",
+  "close": "Close",
+  "panelLabel": "Live help during this step",
+  "empty": "Ask a question or send a progress photo to get help with this step.",
+  "emptyProject": "Ask a question about this project or send a photo.",
+  "you": "You",
+  "assistantLabel": "Live help",
+  "photos": "Photos",
+  "decision": {
+    "continue": "Go on",
+    "check_first": "Check first",
+    "stop": "Stop"
+  },
+  "nextAction": "Next action",
+  "decisionReason": "Why",
+  "answer": "Answer",
+  "problem": {
+    "title": "Problem",
+    "cause": "Cause",
+    "action": "What to do"
+  },
+  "askFor": "What would help next",
+  "returnToStep": "Go back to step: {step}",
+  "safety": "Safety note",
+  "check": {
+    "whyNot": "Why this photo cannot be judged",
+    "right": "Right",
+    "wrong": "Wrong",
+    "missing": "Missing",
+    "closer": "Look closer",
+    "none": "Nothing listed.",
+    "what": "What",
+    "why": "Why",
+    "fix": "Fix",
+    "how": "How",
+    "yourPhoto": "Your photo",
+    "expectedPhoto": "Expected state",
+    "marks": "Marks on your photo",
+    "reidentify": "Photo shows another product? Identify it again"
+  },
+  "quick": {
+    "heading": "Quick questions",
+    "cannotLoosen": "I cannot loosen this",
+    "looksDifferent": "Mine looks different",
+    "foundAnotherPart": "I found another wire or part",
+    "whatIsThisPart": "What is this part?",
+    "isThisRight": "Is this right?",
+    "whatNext": "What next?",
+    "checking": "Checking your photo. Take or upload a photo, then press Send."
+  },
+  "composer": {
+    "cancelCheck": "Ask a question instead",
+    "checkError": "Add a photo before checking your work."
+  },
+  "waiting": {
+    "title": "Getting help...",
+    "reading": "Reading the product, guide and earlier messages...",
+    "thinking": "Thinking about your question...",
+    "checking": "Checking safety and values...",
+    "done": "Answer ready."
+  },
+  "failed": "Could not get an answer. Your message is saved; please try again.",
+  "loadError": "Could not load the conversation. Please reload the page.",
+  "sendError": "Could not send your message. Please try again.",
+  "feedback": {
+    "question": "Did that help?",
+    "yes": "Yes",
+    "no": "No",
+    "thanks": "Saved: this solved the problem.",
+    "noFollowUp": "That did not work. Help me find out why.",
+    "noSaved": "We will look deeper."
+  },
+  "guide": {
+    "addButton": "Add this to my guide",
+    "adding": "Adding...",
+    "added": "Added to your guide (version {version})",
+    "addedShort": "Added to your guide",
+    "addError": "Could not add this to your guide. Please try again."
+  },
+  "safetyChecks": {
+    "title": "Physical safety checks",
+    "hint": "Tick each check after you do it. A photo cannot prove these.",
+    "done": "All physical checks are ticked.",
+    "pending": "Tick every physical check before going on."
+  },
+  "server": {
+    "professionalOnlyWith": "Do not do this work yourself. {why} Contact a qualified professional: {professional}. Only make the area safe and prepare what the professional needs; no work instructions are given for this job.",
+    "professionalOnlyWithout": "Do not do this work yourself. {why} Contact a qualified professional. Only make the area safe and prepare what they need; no work instructions are given for this job.",
+    "professionalOnlyDefaultWhy": "This work needs a qualified professional.",
+    "professionalOnlyReason": "This job needs a qualified professional, so only safety guidance is given.",
+    "contactProfessional": "Contact a qualified professional: {professional}.",
+    "contactQualified": "Contact a qualified professional or the manufacturer.",
+    "highRiskHeading": "Before you go on, do these physical checks yourself:",
+    "highRiskCapReason": "A photo cannot prove these safety checks. Complete and tick every physical check for this step first.",
+    "highRiskFallbackCheck": "Check in person that the area is safe and isolated before going on.",
+    "photoBetterHint": "Take a better photo in good light, looking straight at what you are checking. {hint}",
+    "photoBetterGeneric": "Take a better photo in good light, from close enough to see {what} clearly, with the whole area in the frame.",
+    "photoProblemReason": "The photo is not clear enough to judge the work, so a new photo is needed first.",
+    "missingOrWrongReason": "Something in the photo is wrong or missing, so check and fix it before going on.",
+    "escalationHeading": "After two unsuccessful attempts, stop and contact a professional or the manufacturer.",
+    "escalationWithProfessional": "Contact a qualified professional: {professional}. Tell them: product: {product}; step: {step}; problem: {problem}; what you already tried: {tried}.",
+    "escalationWithManufacturer": "Contact a qualified professional or {manufacturer} (the manufacturer). Tell them: product: {product}; step: {step}; problem: {problem}; what you already tried: {tried}.",
+    "escalationWithoutProfessional": "Contact a qualified professional or the manufacturer. Tell them: product: {product}; step: {step}; problem: {problem}; what you already tried: {tried}.",
+    "escalationReason": "Two attempts did not solve the problem, so a professional or the manufacturer must take over.",
+    "emergencyAnswer": "This sounds like an emergency. Stop work now and follow the emergency steps below.",
+    "emergencyNextAction": "Move away from danger, keep everyone safe and call the emergency number if needed.",
+    "emergencyReason": "Danger signs were found in your message.",
+    "extraStepFallbackTitle": "Extra step from live help",
+    "extraStepFallbackAction": "Follow the accepted advice from live help for this step."
+  }
+}
diff --git a/projects/sanad/product/src/app/api/projects/[id]/assistant/route.ts b/projects/sanad/product/src/app/api/projects/[id]/assistant/route.ts
new file mode 100644
index 0000000..6c3ed77
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/assistant/route.ts
@@ -0,0 +1,10 @@
+import 'server-only';
+import {
+  createAssistantGetRoute,
+  createAssistantPostRoute,
+} from '@/modules/assistant/http';
+
+export const dynamic = 'force-dynamic';
+
+export const GET = createAssistantGetRoute();
+export const POST = createAssistantPostRoute();
diff --git a/projects/sanad/product/src/modules/assistant/components/AssistantMessageCard.tsx b/projects/sanad/product/src/modules/assistant/components/AssistantMessageCard.tsx
new file mode 100644
index 0000000..e82539e
--- /dev/null
+++ b/projects/sanad/product/src/modules/assistant/components/AssistantMessageCard.tsx
@@ -0,0 +1,661 @@
+'use client';
+
+import Image from 'next/image';
+import {
+  BookOpen,
+  CheckCircle2,
+  CircleAlert,
+  MessageSquarePlus,
+  XCircle,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Notice, TrustBadge } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
+import type { FactView } from '@/modules/claims/types';
+import { SpeakButton } from '@/modules/expert/components/SpeakButton';
+import { flattenTokens } from '@/modules/guides/tokens';
+import { EmergencyBox } from '@/modules/safety/components/EmergencyBox';
+import { AnnotatedPhoto } from '@/modules/visuals/components/AnnotatedPhoto';
+import { Compare } from '@/modules/visuals/components/Compare';
+import {
+  assistantAskForText,
+  assistantAskForWhy,
+  type AssistantMessageView,
+} from '../types';
+import { AssistantSafeText, assistantSpokenText } from './AssistantText';
+import { DecisionBand } from './DecisionBand';
+
+export type AssistantMessageCardProps = {
+  projectId: string;
+  locale: LocaleCode;
+  country?: string | null;
+  message: AssistantMessageView;
+  facts: readonly FactView[];
+  busy?: boolean;
+  feedbackBusy?: boolean;
+  addingToGuide?: boolean;
+  onFeedback?: (messageId: string, helpful: boolean) => void;
+  onAddToGuide?: (messageId: string, kind: 'correction' | 'extra_step') => void;
+};
+
+export function AssistantMessageCard({
+  projectId,
+  locale,
+  country = null,
+  message,
+  facts,
+  busy = false,
+  feedbackBusy = false,
+  addingToGuide = false,
+  onFeedback,
+  onAddToGuide,
+}: AssistantMessageCardProps) {
+  const t = useTranslations('assistant');
+  const tClaims = useTranslations('claims');
+
+  if (message.role === 'user') {
+    return (
+      <li
+        data-testid="assistant-message-user"
+        className="flex flex-col items-end gap-2"
+      >
+        <div className="w-full max-w-[68ch] rounded-card border border-primary/25 bg-primary-soft p-3 text-start">
+          <p className="text-xs font-semibold text-primary">{t('you')}</p>
+          {message.text.trim().length > 0 ? (
+            <p
+              dir="auto"
+              className="mt-1.5 whitespace-pre-line text-base text-ink"
+            >
+              {message.text}
+            </p>
+          ) : null}
+          {message.uploads.length > 0 ? (
+            <div className="mt-3 flex flex-col gap-2">
+              <p className="text-xs font-semibold text-muted">{t('photos')}</p>
+              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
+                {message.uploads.map((upload) => (
+                  <li
+                    key={upload.id}
+                    className="overflow-hidden rounded-control border border-line bg-card"
+                  >
+                    {upload.kind === 'image' ? (
+                      <Image
+                        src={upload.thumbUrl ?? upload.url}
+                        alt={upload.originalName}
+                        width={240}
+                        height={180}
+                        unoptimized
+                        className="aspect-[4/3] w-full object-cover"
+                        loading="lazy"
+                      />
+                    ) : (
+                      <p className="p-2 text-xs text-muted">
+                        {upload.originalName}
+                      </p>
+                    )}
+                  </li>
+                ))}
+              </ul>
+            </div>
+          ) : null}
+        </div>
+      </li>
+    );
+  }
+
+  if (message.kind === 'answer') {
+    const answer = message.answer;
+    const spokenText = assistantSpokenText(
+      [
+        answer.safety.stopNow ? answer.safety.message : null,
+        answer.nextAction,
+        answer.answer,
+        answer.problem?.action ?? null,
+      ],
+      facts,
+      tClaims('checkManualSpoken'),
+    );
+    return (
+      <li
+        data-testid="assistant-message-assistant"
+        data-kind="answer"
+        className="flex w-full flex-col gap-3 rounded-card border border-line bg-card p-3 text-start"
+      >
+        <div className="flex flex-wrap items-center justify-between gap-2">
+          <p className="text-xs font-semibold text-muted">
+            {t('assistantLabel')}
+          </p>
+          <TrustBadge level={message.trust} />
+        </div>
+
+        <DecisionBand decision={answer.decision} />
+
+        {message.emergency ? (
+          <div data-testid="assistant-emergency">
+            <EmergencyBox country={country} locale={locale} />
+          </div>
+        ) : null}
+
+        {answer.safety.stopNow || answer.safety.message.trim().length > 0 ? (
+          <Notice
+            tone={
+              answer.safety.stopNow ||
+              answer.safety.level === 'high' ||
+              answer.safety.level === 'professional_only'
+                ? 'danger'
+                : 'warning'
+            }
+            title={t('safety')}
+            live={answer.safety.stopNow}
+          >
+            <AssistantSafeText
+              text={answer.safety.message}
+              facts={facts}
+              locale={locale}
+            />
+          </Notice>
+        ) : null}
+
+        <div
+          data-testid="assistant-next-action"
+          className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-3"
+        >
+          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
+            {t('nextAction')}
+          </p>
+          <AssistantSafeText
+            text={answer.nextAction}
+            facts={facts}
+            locale={locale}
+            className="mt-1 text-base font-medium text-ink"
+          />
+        </div>
+
+        {answer.decisionReason.trim().length > 0 ? (
+          <div data-testid="assistant-decision-reason">
+            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
+              {t('decisionReason')}
+            </p>
+            <AssistantSafeText
+              text={answer.decisionReason}
+              facts={facts}
+              locale={locale}
+              className="text-sm text-ink"
+            />
+          </div>
+        ) : null}
+
+        <div data-testid="assistant-answer-body">
+          <AssistantSafeText
+            text={answer.answer}
+            facts={facts}
+            locale={locale}
+            className="text-base text-ink"
+          />
+        </div>
+
+        {answer.problem ? (
+          <div className="flex flex-col gap-2 rounded-control border border-line bg-page p-3">
+            <div>
+              <p className="text-xs font-semibold text-muted">
+                {t('problem.title')}
+              </p>
+              <AssistantSafeText
+                text={answer.problem.title}
+                facts={facts}
+                locale={locale}
+                className="text-sm font-medium text-ink"
+              />
+            </div>
+            <div>
+              <p className="text-xs font-semibold text-muted">
+                {t('problem.cause')}
+              </p>
+              <AssistantSafeText
+                text={answer.problem.cause}
+                facts={facts}
+                locale={locale}
+                className="text-sm text-ink"
+              />
+            </div>
+            <div>
+              <p className="text-xs font-semibold text-muted">
+                {t('problem.action')}
+              </p>
+              <AssistantSafeText
+                text={answer.problem.action}
+                facts={facts}
+                locale={locale}
+                className="text-sm text-ink"
+              />
+            </div>
+          </div>
+        ) : null}
+
+        {answer.askFor.length > 0 ? (
+          <div className="flex flex-col gap-2">
+            <p className="text-sm font-semibold text-ink">{t('askFor')}</p>
+            <ul className="flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+              {answer.askFor.map((item, index) => (
+                <li key={`ask-${index}`}>
+                  <AssistantSafeText
+                    text={assistantAskForText(item)}
+                    facts={facts}
+                    locale={locale}
+                  />
+                  {assistantAskForWhy(item) ? (
+                    <AssistantSafeText
+                      text={assistantAskForWhy(item)}
+                      facts={facts}
+                      locale={locale}
+                      className="text-sm text-muted"
+                    />
+                  ) : null}
+                </li>
+              ))}
+            </ul>
+          </div>
+        ) : null}
+
+        {answer.returnToStep ? (
+          <Link
+            href={`/projects/${projectId}/guide/step/${encodeURIComponent(answer.returnToStep)}`}
+            className="inline-flex min-h-11 items-center gap-2 self-start rounded-control border border-line bg-card px-3 text-sm font-medium text-primary hover:bg-primary-soft"
+            data-testid="assistant-return-to-step"
+          >
+            <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>{t('returnToStep', { step: answer.returnToStep })}</span>
+          </Link>
+        ) : null}
+
+        {spokenText.length > 0 ? (
+          <SpeakButton text={spokenText} locale={locale} />
+        ) : null}
+
+        <AssistantMessageActions
+          message={message}
+          busy={busy}
+          feedbackBusy={feedbackBusy}
+          addingToGuide={addingToGuide}
+          onFeedback={onFeedback}
+          onAddToGuide={onAddToGuide}
+        />
+      </li>
+    );
+  }
+
+  const check = message.check;
+  const suggestsAnotherProduct =
+    /(?:\b(?:different|another|other|wrong)\s+(?:product|device|item|part|object)\b|not the (?:confirmed|same|right) (?:product|device|item|part)|ليس المنتج|ليست القطعة|منتج\s+(?:اخر|آخر|مختلف)|جهاز\s+(?:اخر|آخر|مختلف)|قطع[ةه]\s+(?:اخرى|أخرى|مختلف|مختلفة))/iu.test(
+      `${check.whyNot ?? ''} ${check.decisionReason ?? ''}`,
+    );
+  const nextAction =
+    check.incorrect[0]?.fix ||
+    check.missing[0] ||
+    check.inspectCloser[0]?.how ||
+    check.decisionReason ||
+    '';
+  const spokenText = assistantSpokenText(
+    [
+      check.decisionReason,
+      nextAction,
+      ...check.correct,
+      ...check.incorrect.map((item) => `${item.what}: ${item.fix}`),
+      ...check.missing,
+      ...check.inspectCloser.map((item) => `${item.what}: ${item.how}`),
+    ],
+    facts,
+    tClaims('checkManualSpoken'),
+  );
+  const resolvedMarks = check.marks.map((mark) => ({
+    ...mark,
+    label: flattenTokens(mark.label, facts, tClaims('checkManual')),
+  }));
+  return (
+    <li
+      data-testid="assistant-message-assistant"
+      data-kind="check"
+      className="flex w-full flex-col gap-3 rounded-card border border-line bg-card p-3 text-start"
+    >
+      <div className="flex flex-wrap items-center justify-between gap-2">
+        <p className="text-xs font-semibold text-muted">
+          {t('assistantLabel')}
+        </p>
+        <TrustBadge level={message.trust} />
+      </div>
+
+      <DecisionBand decision={check.decision} />
+
+      {check.whyNot && check.whyNot.trim().length > 0 ? (
+        <Notice tone="warning" title={t('check.whyNot')}>
+          <AssistantSafeText
+            text={check.whyNot}
+            facts={facts}
+            locale={locale}
+          />
+        </Notice>
+      ) : null}
+
+      {suggestsAnotherProduct ? (
+        <a
+          href={`/${locale}/projects/${projectId}#project-identification`}
+          className="inline-flex min-h-11 items-center gap-2 self-start rounded-control border border-line bg-card px-3 text-sm font-medium text-primary hover:bg-primary-soft"
+          data-testid="assistant-reidentify-link"
+        >
+          <span>{t('check.reidentify')}</span>
+        </a>
+      ) : null}
+
+      {nextAction ? (
+        <div
+          data-testid="assistant-next-action"
+          className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-3"
+        >
+          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
+            {t('nextAction')}
+          </p>
+          <AssistantSafeText
+            text={nextAction}
+            facts={facts}
+            locale={locale}
+            className="mt-1 text-base font-medium text-ink"
+          />
+        </div>
+      ) : null}
+
+      {check.decisionReason.trim().length > 0 ? (
+        <div data-testid="assistant-decision-reason">
+          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
+            {t('decisionReason')}
+          </p>
+          <AssistantSafeText
+            text={check.decisionReason}
+            facts={facts}
+            locale={locale}
+            className="text-sm text-ink"
+          />
+        </div>
+      ) : null}
+
+      {message.photoUploadId ? (
+        <div
+          data-testid="assistant-check-marks"
+          className="flex flex-col gap-2"
+        >
+          <p className="text-sm font-semibold text-ink">{t('check.marks')}</p>
+          <AnnotatedPhoto
+            uploadId={message.photoUploadId}
+            marks={resolvedMarks}
+            locale={locale}
+          />
+        </div>
+      ) : null}
+
+      {message.photoUploadId &&
+      message.expectedPhotoUploadId &&
+      message.expectedPhotoUploadId !== message.photoUploadId ? (
+        <div data-testid="assistant-expected-compare">
+          <Compare
+            expected={{
+              uploadId: message.expectedPhotoUploadId,
+              label: t('check.expectedPhoto'),
+            }}
+            own={{
+              uploadId: message.photoUploadId,
+              label: t('check.yourPhoto'),
+            }}
+            mode="side_by_side"
+            locale={locale}
+            labels={{
+              expected: t('check.expectedPhoto'),
+              own: t('check.yourPhoto'),
+            }}
+          />
+        </div>
+      ) : null}
+
+      <div
+        data-testid="assistant-check-correct"
+        className="rounded-control border border-success/30 bg-success-soft/50 p-3"
+      >
+        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-success">
+          <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('check.right')}</span>
+        </h3>
+        {check.correct.length > 0 ? (
+          <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+            {check.correct.map((item, index) => (
+              <li key={`correct-${index}`}>
+                <AssistantSafeText
+                  text={item}
+                  facts={facts}
+                  locale={locale}
+                />
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
+        )}
+      </div>
+
+      <div
+        data-testid="assistant-check-incorrect"
+        className="rounded-control border border-danger/30 bg-danger-soft/40 p-3"
+      >
+        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-danger">
+          <XCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('check.wrong')}</span>
+        </h3>
+        {check.incorrect.length > 0 ? (
+          <ul className="mt-1.5 flex flex-col gap-2 text-sm text-ink">
+            {check.incorrect.map((item, index) => (
+              <li
+                key={`incorrect-${index}`}
+                className="rounded-control border border-line bg-card p-2.5"
+              >
+                <div>
+                  <span className="font-semibold">{t('check.what')}: </span>
+                  <AssistantSafeText
+                    text={item.what}
+                    facts={facts}
+                    locale={locale}
+                    className="inline-block"
+                  />
+                </div>
+                <div>
+                  <span className="font-semibold">{t('check.why')}: </span>
+                  <AssistantSafeText
+                    text={item.why}
+                    facts={facts}
+                    locale={locale}
+                    className="inline-block"
+                  />
+                </div>
+                <div>
+                  <span className="font-semibold">{t('check.fix')}: </span>
+                  <AssistantSafeText
+                    text={item.fix}
+                    facts={facts}
+                    locale={locale}
+                    className="inline-block"
+                  />
+                </div>
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
+        )}
+      </div>
+
+      <div
+        data-testid="assistant-check-missing"
+        className="rounded-control border border-warning/40 bg-warning-soft/40 p-3"
+      >
+        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-warning">
+          <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('check.missing')}</span>
+        </h3>
+        {check.missing.length > 0 ? (
+          <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
+            {check.missing.map((item, index) => (
+              <li key={`missing-${index}`}>
+                <AssistantSafeText
+                  text={item}
+                  facts={facts}
+                  locale={locale}
+                />
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
+        )}
+      </div>
+
+      <div
+        data-testid="assistant-check-inspect"
+        className="rounded-control border border-info/30 bg-info-soft/40 p-3"
+      >
+        <h3 className="text-sm font-semibold text-info">
+          {t('check.closer')}
+        </h3>
+        {check.inspectCloser.length > 0 ? (
+          <ul className="mt-1.5 flex flex-col gap-1.5 text-sm text-ink">
+            {check.inspectCloser.map((item, index) => (
+              <li key={`closer-${index}`}>
+                <span className="font-semibold">{t('check.what')}: </span>
+                <AssistantSafeText
+                  text={item.what}
+                  facts={facts}
+                  locale={locale}
+                  className="inline-block"
+                />
+                <span className="block">
+                  <span className="font-semibold">{t('check.how')}: </span>
+                  <AssistantSafeText
+                    text={item.how}
+                    facts={facts}
+                    locale={locale}
+                    className="inline-block"
+                  />
+                </span>
+              </li>
+            ))}
+          </ul>
+        ) : (
+          <p className="mt-1 text-sm text-muted">{t('check.none')}</p>
+        )}
+      </div>
+
+      {spokenText.length > 0 ? (
+        <SpeakButton text={spokenText} locale={locale} />
+      ) : null}
+
+      <AssistantMessageActions
+        message={message}
+        busy={busy}
+        feedbackBusy={feedbackBusy}
+        addingToGuide={addingToGuide}
+        onFeedback={onFeedback}
+        onAddToGuide={onAddToGuide}
+      />
+    </li>
+  );
+}
+
+function AssistantMessageActions({
+  message,
+  busy,
+  feedbackBusy,
+  addingToGuide,
+  onFeedback,
+  onAddToGuide,
+}: {
+  message: Extract<AssistantMessageView, { role: 'assistant' }>;
+  busy: boolean;
+  feedbackBusy: boolean;
+  addingToGuide: boolean;
+  onFeedback?: (messageId: string, helpful: boolean) => void;
+  onAddToGuide?: (messageId: string, kind: 'correction' | 'extra_step') => void;
+}) {
+  const t = useTranslations('assistant');
+  const isEmergency = message.kind === 'answer' && message.emergency;
+  return (
+    <div className="flex flex-col gap-2 border-t border-line pt-3">
+      {!isEmergency ? (
+        <div className="flex flex-wrap items-center gap-2">
+          {message.feedback === null ? (
+            <>
+              <span className="text-sm font-medium text-ink">
+                {t('feedback.question')}
+              </span>
+              <Button
+                type="button"
+                variant="secondary"
+                disabled={busy || feedbackBusy || !onFeedback}
+                loading={feedbackBusy}
+                onClick={() => onFeedback?.(message.id, true)}
+                data-testid="assistant-feedback-yes"
+              >
+                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
+                <span>{t('feedback.yes')}</span>
+              </Button>
+              <Button
+                type="button"
+                variant="secondary"
+                disabled={busy || feedbackBusy || !onFeedback}
+                onClick={() => onFeedback?.(message.id, false)}
+                data-testid="assistant-feedback-no"
+              >
+                <XCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
+                <span>{t('feedback.no')}</span>
+              </Button>
+            </>
+          ) : (
+            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
+              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>
+                {message.feedback === 'yes'
+                  ? t('feedback.thanks')
+                  : t('feedback.noSaved')}
+              </span>
+            </span>
+          )}
+        </div>
+      ) : null}
+
+      {!isEmergency ? (
+        message.addedToGuide ? (
+          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
+            <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
+            <span>{t('guide.addedShort')}</span>
+          </span>
+        ) : (
+          <Button
+            type="button"
+            variant="secondary"
+            disabled={busy || addingToGuide || !onAddToGuide}
+            loading={addingToGuide}
+            onClick={() =>
+              onAddToGuide?.(
+                message.id,
+                message.kind === 'check' ? 'correction' : 'extra_step',
+              )
+            }
+            data-testid="assistant-add-to-guide"
+            className="self-start"
+          >
+            <MessageSquarePlus
+              aria-hidden="true"
+              className="h-4 w-4 shrink-0"
+            />
+            <span>{t('guide.addButton')}</span>
+          </Button>
+        )
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx b/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx
new file mode 100644
index 0000000..2fafa41
--- /dev/null
+++ b/projects/sanad/product/src/modules/assistant/components/AssistantPanel.tsx
@@ -0,0 +1,691 @@
+'use client';
+
+import { useCallback, useEffect, useRef, useState } from 'react';
+import { MessageSquare } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Button, Checkbox, Notice, StageProgress } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { cn } from '@/lib/cn';
+import { useJob } from '@/lib/use-job';
+import type { AiStatus } from '@/server/ai/types';
+import type { FactView } from '@/modules/claims/types';
+import {
+  Composer,
+  type ComposerSendPayload,
+} from '@/modules/expert/components/Composer';
+import { flattenTokens } from '@/modules/guides/tokens';
+import {
+  ASSISTANT_QUICK_QUESTIONS,
+  MAX_ASSISTANT_MESSAGE_CHARS,
+  MAX_ASSISTANT_MESSAGE_FILES,
+  type AssistantConversationView,
+  type AssistantGuideChangeKind,
+  type AssistantMessageView,
+  type AssistantMode,
+  type AssistantQuickQuestionKey,
+  type AssistantUserMessageView,
+} from '../types';
+import { AssistantMessageCard } from './AssistantMessageCard';
+
+export type AssistantSafetyItem = {
+  itemKey: string;
+  label: string;
+  checked: boolean;
+};
+
+export type AssistantPanelProps = {
+  projectId: string;
+  locale: LocaleCode;
+  variant: 'step' | 'project';
+  stepKey?: string | null;
+  guideId?: string | null;
+  initialConversation: AssistantConversationView;
+  facts: readonly FactView[];
+  aiStatus: AiStatus;
+  country?: string | null;
+  readOnly?: boolean;
+  safetyItems?: readonly AssistantSafetyItem[];
+};
+
+type SendResponse = {
+  message: AssistantUserMessageView;
+  jobId: string | null;
+  assistantMessage?: AssistantMessageView;
+  emergency?: boolean;
+};
+
+type FeedbackResponse = {
+  message?: AssistantMessageView;
+};
+
+type GuideChangeResponse = {
+  guideId?: string;
+  version?: number;
+  message?: AssistantMessageView;
+};
+
+const KNOWN_STAGES = new Set(['reading', 'thinking', 'checking', 'done']);
+
+function isRecord(value: unknown): value is Record<string, unknown> {
+  return typeof value === 'object' && value !== null && !Array.isArray(value);
+}
+
+async function readJson(response: Response): Promise<unknown> {
+  try {
+    return (await response.json()) as unknown;
+  } catch {
+    return null;
+  }
+}
+
+function readErrorMessage(payload: unknown, fallback: string): string {
+  if (isRecord(payload) && isRecord(payload.error)) {
+    const message = payload.error.message;
+    if (typeof message === 'string' && message.trim().length > 0) {
+      return message;
+    }
+  }
+  return fallback;
+}
+
+export function AssistantPanel({
+  projectId,
+  locale,
+  variant,
+  stepKey = null,
+  guideId = null,
+  initialConversation,
+  facts,
+  aiStatus,
+  country = null,
+  readOnly = false,
+  safetyItems = [],
+}: AssistantPanelProps) {
+  const t = useTranslations('assistant');
+  const tClaims = useTranslations('claims');
+
+  const [messages, setMessages] = useState<AssistantMessageView[]>(
+    initialConversation.messages,
+  );
+  const [draftText, setDraftText] = useState('');
+  const [checkMode, setCheckMode] = useState(false);
+  const [photoTriggerCount, setPhotoTriggerCount] = useState(0);
+  const [sheetOpen, setSheetOpen] = useState(false);
+  const [sending, setSending] = useState(false);
+  const [error, setError] = useState<string | null>(null);
+  const [guideNotice, setGuideNotice] = useState<string | null>(null);
+  const [activeJobId, setActiveJobId] = useState<string | null>(
+    initialConversation.activeJob?.id ?? null,
+  );
+  const [feedbackBusyId, setFeedbackBusyId] = useState<string | null>(null);
+  const [addingId, setAddingId] = useState<string | null>(null);
+  const [safetyChecks, setSafetyChecks] = useState<AssistantSafetyItem[]>(
+    () => safetyItems.map((item) => ({ ...item })),
+  );
+
+  const handledJobRef = useRef<string | null>(null);
+  const job = useJob<{ decision?: string }>(activeJobId);
+
+  const upsertMessage = useCallback((message: AssistantMessageView) => {
+    setMessages((current) => {
+      const index = current.findIndex((item) => item.id === message.id);
+      if (index >= 0) {
+        const next = [...current];
+        next[index] = message;
+        return next;
+      }
+      return [...current, message];
+    });
+  }, []);
+
+  const refreshConversation = useCallback(async () => {
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/assistant`,
+        {
+          method: 'GET',
+          cache: 'no-store',
+          headers: { 'x-locale': locale },
+        },
+      );
+      if (!response.ok) {
+        return;
+      }
+      const payload = await readJson(response);
+      if (isRecord(payload) && isRecord(payload.conversation)) {
+        const conversation =
+          payload.conversation as unknown as AssistantConversationView;
+        if (Array.isArray(conversation.messages)) {
+          setMessages(conversation.messages);
+        }
+      }
+    } catch {
+      // Keep the messages already shown if the refresh fails.
+    }
+  }, [locale, projectId]);
+
+  useEffect(() => {
+    if (!activeJobId || handledJobRef.current === activeJobId) {
+      return;
+    }
+    if (job.status === 'done') {
+      handledJobRef.current = activeJobId;
+      void (async () => {
+        await refreshConversation();
+        setActiveJobId(null);
+      })();
+    } else if (job.status === 'failed') {
+      handledJobRef.current = activeJobId;
+      void Promise.resolve().then(() => {
+        setError(t('failed'));
+        setActiveJobId(null);
+      });
+    }
+  }, [activeJobId, job.status, refreshConversation, t]);
+
+  const busy =
+    sending ||
+    (activeJobId !== null &&
+      job.status !== 'done' &&
+      job.status !== 'failed');
+
+  const submitMessage = useCallback(
+    async (
+      payload: ComposerSendPayload,
+      forcedMode?: AssistantMode,
+    ): Promise<boolean> => {
+      if (sending || activeJobId !== null) {
+        return false;
+      }
+      const hasImage = payload.uploads.some(
+        (upload) => upload.kind === 'image',
+      );
+      const mode: AssistantMode =
+        forcedMode ??
+        (checkMode ||
+        (payload.uploadIds.length > 0 && payload.text.trim().length === 0)
+          ? 'check'
+          : 'answer');
+      if (mode === 'check' && !hasImage) {
+        setError(t('composer.checkError'));
+        return false;
+      }
+      if (
+        mode === 'answer' &&
+        payload.text.trim().length === 0 &&
+        payload.uploadIds.length === 0
+      ) {
+        return false;
+      }
+
+      setSending(true);
+      setError(null);
+      setGuideNotice(null);
+      try {
+        const response = await fetch(
+          `/api/projects/${encodeURIComponent(projectId)}/assistant`,
+          {
+            method: 'POST',
+            headers: {
+              'Content-Type': 'application/json',
+              'x-locale': locale,
+            },
+            body: JSON.stringify({
+              action: mode === 'check' ? 'check' : 'ask',
+              text: payload.text,
+              uploadIds: payload.uploadIds,
+              stepKey: stepKey ?? null,
+              guideId: guideId ?? null,
+            }),
+          },
+        );
+        const data = await readJson(response);
+        if (!response.ok) {
+          setError(readErrorMessage(data, t('sendError')));
+          setSending(false);
+          return false;
+        }
+        if (isRecord(data)) {
+          const result = data as unknown as SendResponse;
+          if (result.message) {
+            upsertMessage(result.message);
+          }
+          if (result.assistantMessage) {
+            upsertMessage(result.assistantMessage);
+          }
+          if (typeof result.jobId === 'string' && result.jobId.length > 0) {
+            handledJobRef.current = null;
+            setActiveJobId(result.jobId);
+          }
+        }
+        setCheckMode(false);
+        setSending(false);
+        return true;
+      } catch {
+        setError(t('sendError'));
+        setSending(false);
+        return false;
+      }
+    },
+    [
+      activeJobId,
+      checkMode,
+      guideId,
+      locale,
+      projectId,
+      sending,
+      stepKey,
+      t,
+      upsertMessage,
+    ],
+  );
+
+  const handleQuick = (key: AssistantQuickQuestionKey) => {
+    if (busy || readOnly) {
+      return;
+    }
+    setError(null);
+    setGuideNotice(null);
+    if (key === 'isThisRight') {
+      setCheckMode(true);
+      setDraftText(t('quick.isThisRight'));
+      setPhotoTriggerCount((count) => count + 1);
+      return;
+    }
+    setCheckMode(false);
+    void submitMessage(
+      {
+        text: t(`quick.${key}`),
+        uploadIds: [],
+        uploads: [],
+      },
+      'answer',
+    );
+  };
+
+  const handleFeedback = async (messageId: string, helpful: boolean) => {
+    if (feedbackBusyId !== null) {
+      return;
+    }
+    setFeedbackBusyId(messageId);
+    setError(null);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/assistant`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({
+            action: 'feedback',
+            messageId,
+            helpful,
+          }),
+        },
+      );
+      const data = await readJson(response);
+      if (!response.ok) {
+        setError(readErrorMessage(data, t('sendError')));
+        setFeedbackBusyId(null);
+        return;
+      }
+      if (isRecord(data)) {
+        const result = data as unknown as FeedbackResponse;
+        if (result.message) {
+          upsertMessage(result.message);
+        }
+      }
+      setFeedbackBusyId(null);
+      if (!helpful) {
+        await submitMessage(
+          {
+            text: t('feedback.noFollowUp'),
+            uploadIds: [],
+            uploads: [],
+          },
+          'answer',
+        );
+      }
+    } catch {
+      setError(t('sendError'));
+      setFeedbackBusyId(null);
+    }
+  };
+
+  const handleAddToGuide = async (
+    messageId: string,
+    kind: AssistantGuideChangeKind,
+  ) => {
+    if (addingId !== null) {
+      return;
+    }
+    setAddingId(messageId);
+    setGuideNotice(null);
+    setError(null);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/assistant`,
+        {
+          method: 'POST',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({
+            action: 'add_to_guide',
+            messageId,
+            kind,
+            stepKey: stepKey ?? null,
+          }),
+        },
+      );
+      const data = await readJson(response);
+      if (!response.ok) {
+        setError(readErrorMessage(data, t('guide.addError')));
+        setAddingId(null);
+        return;
+      }
+      const result = isRecord(data)
+        ? (data as unknown as GuideChangeResponse)
+        : {};
+      if (result.message) {
+        upsertMessage(result.message);
+      } else {
+        setMessages((current) =>
+          current.map((message) =>
+            message.id === messageId && message.role === 'assistant'
+              ? {
+                  ...message,
+                  addedToGuide: true,
+                  guideId: result.guideId ?? message.guideId,
+                }
+              : message,
+          ),
+        );
+      }
+      setGuideNotice(
+        t('guide.added', { version: String(result.version ?? '') }),
+      );
+      setAddingId(null);
+    } catch {
+      setError(t('guide.addError'));
+      setAddingId(null);
+    }
+  };
+
+  const toggleSafetyCheck = async (itemKey: string, checked: boolean) => {
+    const previous = safetyChecks;
+    setSafetyChecks((current) =>
+      current.map((item) =>
+        item.itemKey === itemKey ? { ...item, checked } : item,
+      ),
+    );
+    setError(null);
+    try {
+      const response = await fetch(
+        `/api/projects/${encodeURIComponent(projectId)}/checklist`,
+        {
+          method: 'PUT',
+          headers: {
+            'Content-Type': 'application/json',
+            'x-locale': locale,
+          },
+          body: JSON.stringify({ kind: 'safety', itemKey, checked }),
+        },
+      );
+      if (!response.ok) {
+        const data = await readJson(response);
+        setSafetyChecks(previous);
+        setError(readErrorMessage(data, t('sendError')));
+      }
+    } catch {
+      setSafetyChecks(previous);
+      setError(t('sendError'));
+    }
+  };
+
+  const stageKey =
+    job.stage && KNOWN_STAGES.has(job.stage) ? job.stage : 'reading';
+  const allSafetyTicked =
+    safetyChecks.length > 0 && safetyChecks.every((item) => item.checked);
+
+  const panelContent = (
+    <>
+      <div className="flex items-start justify-between gap-2">
+        <div className="min-w-0">
+          <h2 className="text-lg font-semibold text-ink">
+            {variant === 'step' ? t('title') : t('projectTitle')}
+          </h2>
+          <p className="mt-1 text-sm text-muted">
+            {variant === 'step' ? t('description') : t('projectDescription')}
+          </p>
+        </div>
+        {variant === 'step' ? (
+          <Button
+            type="button"
+            variant="quiet"
+            onClick={() => setSheetOpen(false)}
+            className="shrink-0 lg:hidden"
+          >
+            <span>{t('close')}</span>
+          </Button>
+        ) : null}
+      </div>
+
+      {safetyChecks.length > 0 ? (
+        <div
+          data-testid="assistant-safety-checks"
+          className="flex flex-col gap-2 rounded-control border border-danger/30 bg-danger-soft/30 p-3"
+        >
+          <div>
+            <h3 className="text-sm font-semibold text-ink">
+              {t('safetyChecks.title')}
+            </h3>
+            <p className="text-xs text-muted">
+              {allSafetyTicked
+                ? t('safetyChecks.done')
+                : t('safetyChecks.hint')}
+            </p>
+          </div>
+          <ul className="flex flex-col gap-1">
+            {safetyChecks.map((item) => (
+              <li key={item.itemKey}>
+                <Checkbox
+                  id={`assistant-safety-${item.itemKey}`.replace(
+                    /[^a-zA-Z0-9_-]/g,
+                    '-',
+                  )}
+                  data-testid={`assistant-safety-check-${item.itemKey}`}
+                  label={flattenTokens(
+                    item.label,
+                    facts,
+                    tClaims('checkManual'),
+                  )}
+                  checked={item.checked}
+                  disabled={busy || readOnly}
+                  onChange={(event) =>
+                    void toggleSafetyCheck(item.itemKey, event.target.checked)
+                  }
+                />
+              </li>
+            ))}
+          </ul>
+          {!allSafetyTicked ? (
+            <p className="text-xs font-medium text-danger">
+              {t('safetyChecks.pending')}
+            </p>
+          ) : null}
+        </div>
+      ) : null}
+
+      {messages.length === 0 ? (
+        <p data-testid="assistant-empty" className="text-sm text-muted">
+          {variant === 'step' ? t('empty') : t('emptyProject')}
+        </p>
+      ) : (
+        <ol
+          data-testid="assistant-messages"
+          aria-label={t('title')}
+          className="flex flex-col gap-3"
+        >
+          {messages.map((message) => (
+            <AssistantMessageCard
+              key={message.id}
+              projectId={projectId}
+              locale={locale}
+              country={country}
+              message={message}
+              facts={facts}
+              busy={busy || readOnly}
+              feedbackBusy={feedbackBusyId === message.id}
+              addingToGuide={addingId === message.id}
+              onFeedback={(messageId, helpful) =>
+                void handleFeedback(messageId, helpful)
+              }
+              onAddToGuide={(messageId, kind) =>
+                void handleAddToGuide(messageId, kind)
+              }
+            />
+          ))}
+        </ol>
+      )}
+
+      {activeJobId || sending ? (
+        <div data-testid="assistant-waiting" role="status">
+          <StageProgress
+            stage={t(`waiting.${stageKey}`)}
+            value={job.progress > 0 ? job.progress : 10}
+            detail={t('waiting.title')}
+          />
+        </div>
+      ) : null}
+
+      {error ? (
+        <div data-testid="assistant-error">
+          <Notice tone="danger" live>
+            {error}
+          </Notice>
+        </div>
+      ) : null}
+
+      {guideNotice ? (
+        <div data-testid="assistant-guide-notice">
+          <Notice tone="success" live>
+            {guideNotice}
+          </Notice>
+        </div>
+      ) : null}
+
+      {stepKey ? (
+        <div
+          data-testid="assistant-quick-questions"
+          className="flex flex-col gap-2"
+        >
+          <p className="text-sm font-semibold text-ink">
+            {t('quick.heading')}
+          </p>
+          <div className="flex flex-wrap gap-2">
+            {ASSISTANT_QUICK_QUESTIONS.map((key) => (
+              <Button
+                key={key}
+                type="button"
+                variant="secondary"
+                disabled={busy || readOnly}
+                onClick={() => handleQuick(key)}
+                data-testid={`assistant-quick-${key}`}
+                className="text-start"
+              >
+                <span>{t(`quick.${key}`)}</span>
+              </Button>
+            ))}
+          </div>
+        </div>
+      ) : null}
+
+      {checkMode ? (
+        <Notice
+          tone="info"
+          action={
+            <Button
+              type="button"
+              variant="quiet"
+              disabled={busy}
+              onClick={() => {
+                setCheckMode(false);
+                setDraftText('');
+              }}
+            >
+              <span>{t('composer.cancelCheck')}</span>
+            </Button>
+          }
+        >
+          {t('quick.checking')}
+        </Notice>
+      ) : null}
+
+      <Composer
+        locale={locale}
+        aiStatus={aiStatus}
+        disabled={readOnly || busy}
+        sending={sending}
+        value={draftText}
+        onValueChange={setDraftText}
+        maxFiles={MAX_ASSISTANT_MESSAGE_FILES}
+        maxChars={MAX_ASSISTANT_MESSAGE_CHARS}
+        photoTriggerCount={photoTriggerCount}
+        onSend={(payload) => submitMessage(payload)}
+      />
+    </>
+  );
+
+  if (variant === 'project') {
+    return (
+      <section
+        data-testid="assistant-section"
+        aria-label={t('projectTitle')}
+        className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
+      >
+        {panelContent}
+      </section>
+    );
+  }
+
+  return (
+    <div data-testid="assistant-step-slot" className="flex flex-col gap-3">
+      <div className="lg:hidden">
+        <Button
+          type="button"
+          variant="action"
+          size="lg"
+          fullWidth
+          onClick={() => setSheetOpen(true)}
+          data-testid="assistant-open-button"
+        >
+          <MessageSquare aria-hidden="true" className="h-5 w-5 shrink-0" />
+          <span>{t('openButton')}</span>
+        </Button>
+      </div>
+      {sheetOpen ? (
+        <button
+          type="button"
+          aria-label={t('close')}
+          onClick={() => setSheetOpen(false)}
+          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
+        />
+      ) : null}
+      <aside
+        data-testid="assistant-panel"
+        data-variant="step"
+        aria-label={t('panelLabel')}
+        className={cn(
+          'fixed inset-x-0 bottom-0 z-50 flex-col gap-3 overflow-y-auto rounded-t-card border border-line bg-card p-4 text-start shadow-[var(--shadow-float)] max-h-[85dvh] lg:static lg:z-auto lg:max-h-[80vh] lg:rounded-card lg:shadow-none',
+          sheetOpen ? 'flex' : 'hidden lg:flex',
+        )}
+      >
+        {panelContent}
+      </aside>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/assistant/components/AssistantText.tsx b/projects/sanad/product/src/modules/assistant/components/AssistantText.tsx
new file mode 100644
index 0000000..c884f05
--- /dev/null
+++ b/projects/sanad/product/src/modules/assistant/components/AssistantText.tsx
@@ -0,0 +1,42 @@
+'use client';
+
+import type { LocaleCode } from '@/db/schema';
+import type { FactView } from '@/modules/claims/types';
+import { GuideText } from '@/modules/guides/components/GuideText';
+import { flattenTokens } from '@/modules/guides/tokens';
+
+export function AssistantSafeText({
+  text,
+  facts,
+  locale,
+  className,
+}: {
+  text: string | null | undefined;
+  facts: readonly FactView[];
+  locale: LocaleCode;
+  className?: string;
+}) {
+  if (!text || text.trim().length === 0) {
+    return null;
+  }
+  return (
+    <div dir="auto" className={className}>
+      <GuideText text={text} facts={facts} locale={locale} />
+    </div>
+  );
+}
+
+export function assistantSpokenText(
+  parts: readonly (string | null | undefined)[],
+  facts: readonly FactView[],
+  checkPhrase: string,
+): string {
+  return parts
+    .filter(
+      (part): part is string =>
+        typeof part === 'string' && part.trim().length > 0,
+    )
+    .map((part) => flattenTokens(part, facts, checkPhrase))
+    .join('\n\n')
+    .trim();
+}
diff --git a/projects/sanad/product/src/modules/assistant/components/DecisionBand.tsx b/projects/sanad/product/src/modules/assistant/components/DecisionBand.tsx
new file mode 100644
index 0000000..8b5de39
--- /dev/null
+++ b/projects/sanad/product/src/modules/assistant/components/DecisionBand.tsx
@@ -0,0 +1,64 @@
+'use client';
+
+import { CheckCircle2, OctagonAlert, TriangleAlert } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import type { AssistantDecision } from '../types';
+
+const DECISION_STYLES: Record<
+  AssistantDecision,
+  { container: string; accent: string; icon: typeof CheckCircle2 }
+> = {
+  continue: {
+    container: 'border-success/30 border-s-success bg-success-soft',
+    accent: 'text-success',
+    icon: CheckCircle2,
+  },
+  check_first: {
+    container: 'border-warning/40 border-s-warning bg-warning-soft',
+    accent: 'text-warning',
+    icon: TriangleAlert,
+  },
+  stop: {
+    container: 'border-danger/40 border-s-danger bg-danger-soft',
+    accent: 'text-danger',
+    icon: OctagonAlert,
+  },
+};
+
+export function DecisionBand({
+  decision,
+  className,
+}: {
+  decision: AssistantDecision;
+  className?: string;
+}) {
+  const t = useTranslations('assistant');
+  const style = DECISION_STYLES[decision];
+  const Icon = style.icon;
+  return (
+    <div
+      role="status"
+      data-testid="assistant-decision-band"
+      data-decision={decision}
+      className={cn(
+        'flex items-center gap-2 rounded-control border border-s-4 px-3 py-2',
+        style.container,
+        className,
+      )}
+    >
+      <Icon
+        aria-hidden="true"
+        className={cn('h-5 w-5 shrink-0', style.accent)}
+      />
+      <span
+        className={cn(
+          'text-base font-semibold leading-snug',
+          style.accent,
+        )}
+      >
+        {t(`decision.${decision}`)}
+      </span>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/assistant/context.ts b/projects/sanad/product/src/modules/assistant/context.ts
new file mode 100644
index 0000000..a5d1247
--- /dev/null
+++ b/projects/sanad/product/src/modules/assistant/context.ts
@@ -0,0 +1,1185 @@
+import 'server-only';
+import {
+  and,
+  asc,
+  desc,
+  eq,
+  inArray,
+  isNotNull,
+  notInArray,
+} from 'drizzle-orm';
+import { getDb, type Db } from '@/db/client';
+import {
+  checklistItems,
+  conversations,
+  guideProgress,
+  guides,
+  messages,
+  projectEvents,
+  projects,
+  projectUploads,
+  uploads as uploadsTable,
+  userProfiles,
+  visuals,
+} from '@/db/schema';
+import { AppError } from '@/lib/errors';
+import type { LocaleCode, RiskLevel } from '@/db/schema';
+import { factsToAllowed, listFacts } from '@/modules/claims/facts';
+import { extractAllowedNumbers, type AllowedNumber } from '@/modules/claims/scan';
+import { normalizeUnit } from '@/modules/claims/units';
+import type { FactView } from '@/modules/claims/types';
+import { searchPassages } from '@/modules/documents/service';
+import type { Passage } from '@/modules/documents/types';
+import { toGuideView } from '@/modules/guides/compose';
+import type { GuideStep, GuideView } from '@/modules/guides/types';
+import arAssistantMessages from '../../../messages/ar/assistant.json';
+import enAssistantMessages from '../../../messages/en/assistant.json';
+import {
+  getConfirmedProduct,
+  listMeasurements,
+} from '@/modules/identification/service';
+import type {
+  ConfirmedProduct,
+  MeasurementView,
+} from '@/modules/identification/types';
+import { getRisk } from '@/modules/safety/service';
+import { maxRiskLevel } from '@/modules/safety/types';
+import type { RiskAssessment } from '@/modules/safety/types';
+import { toUploadDto, toAiParts } from '@/modules/uploads/service';
+import type { Upload } from '@/modules/uploads/types';
+import { logEvent } from '@/server/log';
+import type { Ai, AiPart, AiStatus } from '@/server/ai';
+import type { Storage } from '@/server/storage';
+import {
+  ASSISTANT_CONTEXT_TOKEN_BUDGET,
+  ASSISTANT_MAX_PASSAGES,
+  ASSISTANT_RECENT_MESSAGES,
+  getAssistantFeedbackAttempts,
+  parseStoredAssistantAnswerContent,
+  parseStoredAssistantCheckContent,
+  parseStoredAssistantSummaryContent,
+  type AssistantAnswerMessageView,
+  type AssistantCheckMessageView,
+  type AssistantMessageView,
+  type AssistantUserMessageView,
+} from './types';
+
+export type AssistantContextOptions = {
+  db?: Db;
+  ai?: Ai;
+  aiStatusOverride?: AiStatus;
+  storage?: Storage;
+  now?: Date;
+};
+
+export type AssistantContextInput = {
+  question?: string;
+  text?: string;
+  stepKey?: string | null;
+  guideId?: string | null;
+  conversationId?: string | null;
+  messageId?: string | null;
+  newUploadIds?: readonly string[];
+  locale?: LocaleCode;
+};
+
+export type AssistantContextStepSummary = {
+  index: number;
+  key: string;
+  title: string;
+  status: string;
+};
+
+export type AssistantContextProblemEvent = {
+  id: string;
+  type: string;
+  stepKey: string;
+  title: string;
+  cause: string;
+  action: string;
+  createdAt: string;
+};
+
+export type AssistantContextTickedItem = {
+  kind: 'tool' | 'material';
+  key: string;
+  name: string;
+};
+
+export type AssistantContextSafetyCheck = {
+  itemKey: string;
+  text: string;
+  checked: boolean;
+};
+
+export type AssistantContextPhotos = {
+  newUploadIds: string[];
+  earlierStepPhotoId: string | null;
+  expectedPhotoUploadId: string | null;
+  expectedVisualId: string | null;
+  expectedVisualLabels: string[];
+};
+
+export type AssistantContext = {
+  projectId: string;
+  projectTitle: string;
+  projectGoal: string;
+  conversationId: string | null;
+  locale: LocaleCode;
+  question: string;
+  stepKey: string | null;
+  guideId: string | null;
+  guide: GuideView | null;
+  step: GuideStep | null;
+  otherSteps: AssistantContextStepSummary[];
+  product: ConfirmedProduct | null;
+  risk: RiskAssessment | null;
+  riskLevel: RiskLevel;
+  measurements: MeasurementView[];
+  facts: FactView[];
+  notes: Array<{ stepKey: string; note: string }>;
+  projectProblems: AssistantContextProblemEvent[];
+  tickedItems: AssistantContextTickedItem[];
+  tickedTools: string[];
+  tickedMaterials: string[];
+  summary: string | null;
+  recentMessages: AssistantMessageView[];
+  passages: Passage[];
+  photos: AssistantContextPhotos;
+  imageUploadIds: string[];
+  allowedNumbers: AllowedNumber[];
+  failedAttempts: number;
+  safetyChecks: AssistantContextSafetyCheck[];
+  physicalChecks: string[];
+  allSafetyTicked: boolean;
+  text: string;
+  tokenEstimate: number;
+};
+
+export const ASSISTANT_MAX_CONTEXT_CHARS =
+  ASSISTANT_CONTEXT_TOKEN_BUDGET * 3;
+
+const isRecord = (value: unknown): value is Record<string, unknown> =>
+  typeof value === 'object' && value !== null && !Array.isArray(value);
+
+function asString(value: unknown, max = 2_000): string {
+  return typeof value === 'string' ? value.trim().slice(0, max) : '';
+}
+
+function localized(
+  value: { en: string; ar: string } | null | undefined,
+  locale: LocaleCode,
+): string {
+  if (!value) {
+    return '';
+  }
+  const preferred = locale === 'ar' ? value.ar : value.en;
+  const fallback = locale === 'ar' ? value.en : value.ar;
+  return (preferred || fallback || '').trim();
+}
+
+function clipText(text: string, maxChars: number): string {
+  if (text.length <= maxChars) {
+    return text;
+  }
+  if (maxChars <= 1) {
+    return text.slice(0, Math.max(0, maxChars));
+  }
+  return `${text.slice(0, maxChars - 1)}…`;
+}
+
+function safeJson(value: unknown, maxChars: number): string {
+  try {
+    return clipText(JSON.stringify(value, null, 2), maxChars);
+  } catch {
+    return '';
+  }
+}
+
+export function estimateAssistantTokens(text: string): number {
+  return Math.ceil(text.length / 4);
+}
+
+export async function loadUploadsMapForAssistant(
+  db: Db,
+  userId: string,
+  uploadIds: readonly string[],
+): Promise<Map<string, Upload>> {
+  const uniqueIds = Array.from(
+    new Set(uploadIds.filter((id) => typeof id === 'string' && id.trim())),
+  );
+  if (uniqueIds.length === 0) {
+    return new Map();
+  }
+  const rows = await db
+    .select()
+    .from(uploadsTable)
+    .where(
+      and(
+        eq(uploadsTable.userId, userId),
+        inArray(uploadsTable.id, uniqueIds),
+      ),
+    );
+  return new Map(rows.map((row) => [row.id, toUploadDto(row)]));
+}
+
+export function toAssistantMessageView(
+  row: typeof messages.$inferSelect,
+  uploadsById: Map<string, Upload>,
+): AssistantMessageView | null {
+  if (row.role === 'system') {
+    return null;
+  }
+  if (row.role === 'user') {
+    const content = isRecord(row.content) ? row.content : {};
+    const ids = Array.isArray(row.uploadIds) ? row.uploadIds : [];
+    const view: AssistantUserMessageView = {
+      id: row.id,
+      conversationId: row.conversationId,
+      role: 'user',
+      text: typeof content.text === 'string' ? content.text : '',
+      uploads: ids
+        .map((id) => uploadsById.get(id))
+        .filter((upload): upload is Upload => Boolean(upload)),
+      stepKey: row.stepKey,
+      createdAt: row.createdAt.toISOString(),
+    };
+    return view;
+  }
+  const content = isRecord(row.content) ? row.content : {};
+  if (content.kind === 'check' || 'check' in content) {
+    const parsed = parseStoredAssistantCheckContent(content);
+    if (!parsed) {
+      return null;
+    }
+    const view: AssistantCheckMessageView = {
+      id: row.id,
+      conversationId: row.conversationId,
+      role: 'assistant',
+      kind: 'check',
+      check: parsed.check,
+      trust: parsed.trust,
+      checks: parsed.checks,
+      inReplyToMessageId: parsed.inReplyToMessageId,
+      stepKey: row.stepKey,
+      createdAt: row.createdAt.toISOString(),
+      locale: parsed.locale,
+      photoUploadId: parsed.photoUploadId,
+      expectedPhotoUploadId: parsed.expectedPhotoUploadId,
+      feedback: parsed.feedback,
+      feedbackAt: parsed.feedbackAt,
+      addedToGuide: parsed.addedToGuide,
+      guideId: parsed.guideId,
+      safetyChecks: parsed.safetyChecks,
+    };
+    return view;
+  }
+  const parsed = parseStoredAssistantAnswerContent(content);
+  if (!parsed) {
+    return null;
+  }
+  const view: AssistantAnswerMessageView = {
+    id: row.id,
+    conversationId: row.conversationId,
+    role: 'assistant',
+    kind: 'answer',
+    answer: parsed.answer,
+    trust: parsed.trust,
+    checks: parsed.checks,
+    inReplyToMessageId: parsed.inReplyToMessageId,
+    stepKey: row.stepKey,
+    createdAt: row.createdAt.toISOString(),
+    locale: parsed.locale,
+    emergency: parsed.emergency,
+    emergencyActionKeys: parsed.emergencyActionKeys,
+    feedback: parsed.feedback,
+    feedbackAt: parsed.feedbackAt,
+    addedToGuide: parsed.addedToGuide,
+    guideId: parsed.guideId,
+  };
+  return view;
+}
+
+function parseEventData(
+  row: typeof projectEvents.$inferSelect,
+): AssistantContextProblemEvent {
+  const data = isRecord(row.data) ? row.data : {};
+  const title =
+    asString(data.title, 500) ||
+    asString(data.text, 500) ||
+    asString(data.problem, 500) ||
+    asString(data.symptom, 500) ||
+    asString(data.sign, 500) ||
+    asString(data.description, 500) ||
+    asString(data.message, 500);
+  const cause = asString(data.cause, 1200) || asString(data.reason, 1200);
+  const action =
+    asString(data.action, 2000) ||
+    asString(data.fix, 2000) ||
+    asString(data.solution, 2000) ||
+    asString(data.result, 2000) ||
+    asString(data.text, 2000);
+  return {
+    id: row.id,
+    type: row.type,
+    stepKey: asString(data.stepKey, 200),
+    title,
+    cause,
+    action,
+    createdAt: row.createdAt.toISOString(),
+  };
+}
+
+function visualMarkLabels(rawSpec: unknown): string[] {
+  if (!isRecord(rawSpec) || !Array.isArray(rawSpec.marks)) {
+    return [];
+  }
+  const labels: string[] = [];
+  for (const mark of rawSpec.marks) {
+    if (isRecord(mark) && typeof mark.label === 'string') {
+      const label = mark.label.trim();
+      if (label) {
+        labels.push(label.slice(0, 200));
+      }
+    }
+    if (labels.length >= 6) {
+      break;
+    }
+  }
+  return labels;
+}
+
+export function buildAssistantAllowedNumbers(
+  facts: readonly FactView[],
+  measurements: readonly MeasurementView[],
+  userTexts: readonly string[],
+): AllowedNumber[] {
+  const allowed: AllowedNumber[] = [];
+  const seen = new Set<string>();
+  const add = (entry: AllowedNumber) => {
+    if (!Number.isFinite(entry.value)) {
+      return;
+    }
+    const normalizedUnit = normalizeUnit(entry.unit) ?? entry.unit;
+    if (!normalizedUnit) {
+      return;
+    }
+    const key = `${normalizedUnit}:${entry.value}`;
+    if (seen.has(key)) {
+      return;
+    }
+    seen.add(key);
+    allowed.push({ value: entry.value, unit: normalizedUnit, source: entry.source });
+  };
+  for (const entry of factsToAllowed(
+    facts.map((fact) => ({ ...fact, verified: true })),
+  )) {
+    add(entry);
+  }
+  for (const measurement of measurements) {
+    add({
+      value: Number(measurement.value),
+      unit: measurement.unit,
+      source: 'user',
+    });
+  }
+  for (const text of userTexts) {
+    for (const entry of extractAllowedNumbers(text, 'user')) {
+      add(entry);
+    }
+  }
+  return allowed;
+}
+
+async function loadUserLocale(
+  db: Db,
+  userId: string,
+  explicit?: LocaleCode,
+): Promise<LocaleCode> {
+  if (explicit === 'ar' || explicit === 'en') {
+    return explicit;
+  }
+  const [profile] = await db
+    .select({ locale: userProfiles.locale })
+    .from(userProfiles)
+    .where(eq(userProfiles.userId, userId))
+    .limit(1);
+  return profile?.locale === 'ar' ? 'ar' : 'en';
+}
+
+export async function loadAssistantContext(
+  userId: string,
+  projectId: string,
+  input: AssistantContextInput = {},
+  opts: AssistantContextOptions = {},
+): Promise<AssistantContext> {
+  const db = opts.db ?? (await getDb());
+  const project = (
+    await db
+      .select()
+      .from(projects)
+      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
+      .limit(1)
+  )[0];
+  if (!project) {
+    throw new AppError('not_found', 404);
+  }
+  const locale = await loadUserLocale(db, userId, input.locale);
+
+  let guideRow: typeof guides.$inferSelect | null = null;
+  const requestedGuideId =
+    typeof input.guideId === 'string' && input.guideId.trim().length > 0
+      ? input.guideId.trim()
+      : null;
+  if (requestedGuideId) {
+    const [row] = await db
+      .select()
+      .from(guides)
+      .where(
+        and(eq(guides.id, requestedGuideId), eq(guides.projectId, projectId)),
+      )
+      .limit(1);
+    guideRow = row ?? null;
+  } else if (project.activeGuideId) {
+    const [row] = await db
+      .select()
+      .from(guides)
+      .where(
+        and(eq(guides.id, project.activeGuideId), eq(guides.projectId, projectId)),
+      )
+      .limit(1);
+    guideRow = row ?? null;
+  } else {
+    const [row] = await db
+      .select()
+      .from(guides)
+      .where(and(eq(guides.projectId, projectId), eq(guides.status, 'ready')))
+      .orderBy(desc(guides.version))
+      .limit(1);
+    guideRow = row ?? null;
+  }
+  const guide = guideRow ? toGuideView(guideRow) : null;
+  const stepKey =
+    typeof input.stepKey === 'string' && input.stepKey.trim().length > 0
+      ? input.stepKey.trim()
+      : null;
+  const step =
+    guide && stepKey
+      ? (guide.content.steps.find((entry) => entry.key === stepKey) ?? null)
+      : null;
+
+  const [
+    product,
+    risk,
+    measurements,
+    facts,
+    progressRows,
+    checklistRows,
+    events,
+    conversationRow,
+  ] = await Promise.all([
+    getConfirmedProduct(userId, projectId, { db }).catch(() => null),
+    getRisk(projectId, { db }).catch(() => null),
+    listMeasurements(projectId, { db, locale }).catch(() => []),
+    listFacts(projectId, { verified: true, db }).catch(() => []),
+    db
+      .select()
+      .from(guideProgress)
+      .where(eq(guideProgress.projectId, projectId))
+      .orderBy(asc(guideProgress.createdAt), asc(guideProgress.stepKey)),
+    db
+      .select()
+      .from(checklistItems)
+      .where(eq(checklistItems.projectId, projectId))
+      .orderBy(asc(checklistItems.createdAt), asc(checklistItems.itemKey)),
+    db
+      .select()
+      .from(projectEvents)
+      .where(eq(projectEvents.projectId, projectId))
+      .orderBy(asc(projectEvents.createdAt), asc(projectEvents.id)),
+    (async () => {
+      const requestedConversationId =
+        typeof input.conversationId === 'string' &&
+        input.conversationId.trim().length > 0
+          ? input.conversationId.trim()
+          : null;
+      if (requestedConversationId) {
+        const [row] = await db
+          .select()
+          .from(conversations)
+          .where(
+            and(
+              eq(conversations.id, requestedConversationId),
+              eq(conversations.userId, userId),
+              eq(conversations.projectId, projectId),
+            ),
+          )
+          .limit(1);
+        return row ?? null;
+      }
+      const [row] = await db
+        .select()
+        .from(conversations)
+        .where(
+          and(
+            eq(conversations.userId, userId),
+            eq(conversations.projectId, projectId),
+          ),
+        )
+        .orderBy(asc(conversations.createdAt), asc(conversations.id))
+        .limit(1);
+      return row ?? null;
+    })(),
+  ]);
+
+  const guideRisk = guide?.riskLevel ?? 'low';
+  const effectiveRiskLevel: RiskLevel = maxRiskLevel(
+    risk?.level ?? 'low',
+    guideRisk,
+  );
+
+  const progressByStep = new Map(
+    progressRows
+      .filter((row) => !guide || row.guideId === guide.id)
+      .map((row) => [row.stepKey, row]),
+  );
+  const otherSteps: AssistantContextStepSummary[] = guide
+    ? guide.content.steps
+        .map((entry, index) => ({
+          index,
+          key: entry.key,
+          title: entry.title,
+          status: progressByStep.get(entry.key)?.status ?? 'todo',
+        }))
+        .filter((entry) => entry.key !== stepKey)
+    : [];
+
+  const notes: Array<{ stepKey: string; note: string }> = [];
+  for (const row of progressRows) {
+    if (!guide || row.guideId !== guide.id) {
+      continue;
+    }
+    const note = (row.note ?? '').trim();
+    if (note) {
+      notes.push({ stepKey: row.stepKey, note: clipText(note, 1_000) });
+    }
+  }
+
+  const projectProblems = events
+    .filter((event) => event.type === 'problem' || event.type === 'solution')
+    .map(parseEventData);
+
+  const guideToolByKey = new Map(
+    (guide?.content.tools ?? []).map((tool) => [tool.key, tool.name]),
+  );
+  const guideMaterialByKey = new Map(
+    (guide?.content.materials ?? []).map((material) => [
+      material.key,
+      material.name,
+    ]),
+  );
+  const tickedItems: AssistantContextTickedItem[] = [];
+  for (const row of checklistRows) {
+    if (!row.checked || (row.kind !== 'tool' && row.kind !== 'material')) {
+      continue;
+    }
+    if (row.kind === 'tool') {
+      if (guide && row.guideId && row.guideId !== guide.id) {
+        continue;
+      }
+      tickedItems.push({
+        kind: 'tool',
+        key: row.itemKey,
+        name: guideToolByKey.get(row.itemKey) ?? row.itemKey,
+      });
+    } else {
+      if (guide && row.guideId && row.guideId !== guide.id) {
+        continue;
+      }
+      tickedItems.push({
+        kind: 'material',
+        key: row.itemKey,
+        name: guideMaterialByKey.get(row.itemKey) ?? row.itemKey,
+      });
+    }
+  }
+
+  const safetyByKey = new Map(
+    checklistRows
+      .filter((row) => row.kind === 'safety')
+      .map((row) => [row.itemKey, row.checked]),
+  );
+  const requirementRows = (risk?.requirements ?? []).map((requirement) => ({
+    itemKey: requirement.itemKey,
+    text: localized(requirement.text, locale) || requirement.itemKey,
+    checked: safetyByKey.get(requirement.itemKey) === true,
+  }));
+  const safetyChecks: AssistantContextSafetyCheck[] = requirementRows;
+  const guideSafetyRows = checklistRows.filter((row) => row.kind === 'safety');
+  const allSafetyTicked =
+    requirementRows.length > 0
+      ? requirementRows.every((item) => item.checked)
+      : effectiveRiskLevel === 'high'
+        ? guideSafetyRows.length > 0 &&
+          guideSafetyRows.every((row) => row.checked)
+        : true;
+  const physicalChecks =
+    effectiveRiskLevel === 'high'
+      ? requirementRows.length > 0
+        ? requirementRows.map((item) => item.text)
+        : step && step.warnings.length > 0
+          ? step.warnings
+          : [
+              locale === 'ar'
+                ? arAssistantMessages.server.highRiskFallbackCheck
+                : enAssistantMessages.server.highRiskFallbackCheck,
+            ]
+      : [];
+
+  let allMessages: AssistantMessageView[] = [];
+  let summary: string | null = null;
+  const conversationId: string | null = conversationRow?.id ?? null;
+  if (conversationRow) {
+    const rows = await db
+      .select()
+      .from(messages)
+      .where(eq(messages.conversationId, conversationRow.id))
+      .orderBy(asc(messages.createdAt), asc(messages.id));
+    const uploadIds: string[] = [];
+    for (const row of rows) {
+      if (row.role === 'user' && Array.isArray(row.uploadIds)) {
+        uploadIds.push(...row.uploadIds);
+      }
+      if (row.role === 'system') {
+        const parsedSummary = parseStoredAssistantSummaryContent(
+          isRecord(row.content) ? row.content : {},
+        );
+        if (parsedSummary) {
+          summary = parsedSummary.summary;
+        }
+      }
+    }
+    const uploadsById = await loadUploadsMapForAssistant(db, userId, uploadIds);
+    allMessages = rows
+      .map((row) => toAssistantMessageView(row, uploadsById))
+      .filter((message): message is AssistantMessageView => Boolean(message));
+  }
+
+  const recentMessages = allMessages.slice(-ASSISTANT_RECENT_MESSAGES);
+  const lastUserMessage = [...allMessages]
+    .reverse()
+    .find(
+      (message): message is AssistantUserMessageView => message.role === 'user',
+    );
+  const question =
+    (input.question ?? input.text ?? '').trim() ||
+    lastUserMessage?.text.trim() ||
+    step?.title ||
+    project.goal ||
+    project.title;
+  const failedAttempts = getAssistantFeedbackAttempts(allMessages, stepKey);
+
+  let passages: Passage[] = [];
+  if (question.trim().length > 0) {
+    try {
+      passages = await searchPassages(
+        userId,
+        {
+          query: question.slice(0, 500),
+          projectId,
+          limit: ASSISTANT_MAX_PASSAGES,
+        },
+        {
+          db,
+          ...(opts.ai ? { ai: opts.ai } : {}),
+        },
+      );
+    } catch (error) {
+      logEvent('warn', 'assistant.passage_search_failed', {
+        projectId,
+        reason: error instanceof Error ? error.name : 'unknown',
+      });
+      passages = [];
+    }
+  }
+  passages = passages.slice(0, ASSISTANT_MAX_PASSAGES);
+
+  const explicitNewIds = Array.from(
+    new Set(
+      (input.newUploadIds ?? lastUserMessage?.uploads.map((u) => u.id) ?? []).filter(
+        (id) => typeof id === 'string' && id.trim().length > 0,
+      ),
+    ),
+  );
+  let newImageIds: string[] = [];
+  if (explicitNewIds.length > 0) {
+    const rows = await db
+      .select({ id: uploadsTable.id, kind: uploadsTable.kind })
+      .from(uploadsTable)
+      .where(
+        and(
+          eq(uploadsTable.userId, userId),
+          inArray(uploadsTable.id, explicitNewIds),
+        ),
+      );
+    const kindById = new Map(rows.map((row) => [row.id, row.kind]));
+    newImageIds = explicitNewIds
+      .filter((id) => kindById.get(id) === 'image')
+      .slice(0, 6);
+  }
+
+  let earlierStepPhotoId: string | null = null;
+  if (stepKey) {
+    const conditions = [
+      eq(projectUploads.projectId, projectId),
+      eq(projectUploads.stepKey, stepKey),
+      eq(uploadsTable.kind, 'image'),
+    ];
+    if (explicitNewIds.length > 0) {
+      conditions.push(notInArray(projectUploads.uploadId, explicitNewIds));
+    }
+    const [row] = await db
+      .select({ uploadId: projectUploads.uploadId })
+      .from(projectUploads)
+      .innerJoin(uploadsTable, eq(projectUploads.uploadId, uploadsTable.id))
+      .where(and(...conditions))
+      .orderBy(desc(projectUploads.createdAt), desc(projectUploads.id))
+      .limit(1);
+    earlierStepPhotoId = row?.uploadId ?? null;
+  }
+
+  let expectedVisualRow: typeof visuals.$inferSelect | null = null;
+  if (stepKey) {
+    const baseConditions = [
+      eq(visuals.projectId, projectId),
+      eq(visuals.stepKey, stepKey),
+      eq(visuals.kind, 'annotated_photo'),
+      isNotNull(visuals.uploadId),
+    ];
+    if (guide) {
+      const [row] = await db
+        .select()
+        .from(visuals)
+        .where(and(...baseConditions, eq(visuals.guideId, guide.id)))
+        .orderBy(desc(visuals.createdAt), desc(visuals.id))
+        .limit(1);
+      expectedVisualRow = row ?? null;
+    }
+    if (!expectedVisualRow) {
+      const [row] = await db
+        .select()
+        .from(visuals)
+        .where(and(...baseConditions))
+        .orderBy(desc(visuals.createdAt), desc(visuals.id))
+        .limit(1);
+      expectedVisualRow = row ?? null;
+    }
+  }
+  const expectedPhotoUploadId = expectedVisualRow?.uploadId ?? null;
+  const expectedVisualLabels = expectedVisualRow
+    ? visualMarkLabels(expectedVisualRow.spec)
+    : [];
+  const imageUploadIds: string[] = [];
+  for (const id of [
+    ...newImageIds,
+    earlierStepPhotoId,
+    expectedPhotoUploadId,
+  ]) {
+    if (id && !imageUploadIds.includes(id)) {
+      imageUploadIds.push(id);
+    }
+  }
+
+  const userTexts = allMessages
+    .filter(
+      (message): message is AssistantUserMessageView => message.role === 'user',
+    )
+    .map((message) => message.text);
+  const allowedNumbers = buildAssistantAllowedNumbers(
+    facts,
+    measurements,
+    [
+      project.title,
+      project.goal ?? '',
+      question,
+      ...userTexts,
+    ],
+  );
+
+  const context: AssistantContext = {
+    projectId: project.id,
+    projectTitle: project.title,
+    projectGoal: project.goal ?? '',
+    conversationId,
+    locale,
+    question,
+    stepKey,
+    guideId: guide?.id ?? null,
+    guide,
+    step,
+    otherSteps,
+    product,
+    risk,
+    riskLevel: effectiveRiskLevel,
+    measurements,
+    facts,
+    notes,
+    projectProblems,
+    tickedItems,
+    tickedTools: tickedItems
+      .filter((item) => item.kind === 'tool')
+      .map((item) => item.name),
+    tickedMaterials: tickedItems
+      .filter((item) => item.kind === 'material')
+      .map((item) => item.name),
+    summary,
+    recentMessages,
+    passages,
+    photos: {
+      newUploadIds: newImageIds,
+      earlierStepPhotoId,
+      expectedPhotoUploadId,
+      expectedVisualId: expectedVisualRow?.id ?? null,
+      expectedVisualLabels,
+    },
+    imageUploadIds,
+    allowedNumbers,
+    failedAttempts,
+    safetyChecks,
+    physicalChecks,
+    allSafetyTicked,
+    text: '',
+    tokenEstimate: 0,
+  };
+  const text = renderAssistantContextText(context);
+  context.text = text;
+  context.tokenEstimate = estimateAssistantTokens(text);
+  return context;
+}
+
+export const buildAssistantContext = loadAssistantContext;
+
+export async function loadAssistantImageParts(
+  userId: string,
+  context: AssistantContext,
+  opts: { db?: Db; storage?: Storage } = {},
+): Promise<AiPart[]> {
+  if (context.imageUploadIds.length === 0) {
+    return [];
+  }
+  const db = opts.db ?? (await getDb());
+  const parts: AiPart[] = [];
+  try {
+    const loaded = await toAiParts(userId, context.imageUploadIds, {
+      db,
+      ...(opts.storage ? { storage: opts.storage } : {}),
+    });
+    return loaded;
+  } catch {
+    // Fall back to loading each photo separately so one missing file does not
+    // hide the others. Photo availability never grants access to another user.
+    for (const uploadId of context.imageUploadIds) {
+      try {
+        const loaded = await toAiParts(userId, [uploadId], {
+          db,
+          ...(opts.storage ? { storage: opts.storage } : {}),
+        });
+        parts.push(...loaded);
+      } catch (error) {
+        logEvent('warn', 'assistant.photo_load_failed', {
+          projectId: context.projectId,
+          uploadId,
+          reason: error instanceof Error ? error.name : 'unknown',
+        });
+      }
+    }
+  }
+  return parts;
+}
+
+function formatMessageLine(message: AssistantMessageView): string {
+  if (message.role === 'user') {
+    const photoNames = message.uploads
+      .filter((upload) => upload.kind === 'image')
+      .map((upload) => upload.originalName)
+      .join(', ');
+    return `User${message.stepKey ? ` [step ${message.stepKey}]` : ''}: ${
+      message.text.trim() || '(photo only)'
+    }${photoNames ? ` [photos: ${photoNames}]` : ''}`;
+  }
+  if (message.kind === 'check') {
+    const lines = [
+      `Assistant check [step ${message.stepKey ?? '-'}]: decision=${message.check.decision}.`,
+      `Why: ${message.check.decisionReason}`,
+    ];
+    if (message.check.whyNot) {
+      lines.push(`Why not judged: ${message.check.whyNot}`);
+    }
+    if (message.check.correct.length > 0) {
+      lines.push(`Right: ${message.check.correct.join('; ')}`);
+    }
+    if (message.check.incorrect.length > 0) {
+      lines.push(
+        `Wrong: ${message.check.incorrect
+          .map((item) => `${item.what} (${item.why}) -> ${item.fix}`)
+          .join('; ')}`,
+      );
+    }
+    if (message.check.missing.length > 0) {
+      lines.push(`Missing: ${message.check.missing.join('; ')}`);
+    }
+    if (message.check.inspectCloser.length > 0) {
+      lines.push(
+        `Look closer: ${message.check.inspectCloser
+          .map((item) => `${item.what}: ${item.how}`)
+          .join('; ')}`,
+      );
+    }
+    if (message.feedback === 'no') {
+      lines.push('The user said this answer did not help.');
+    } else if (message.feedback === 'yes') {
+      lines.push('The user said this answer solved the problem.');
+    }
+    return clipText(lines.join('\n'), 2_500);
+  }
+  const lines = [
+    `Assistant answer [step ${message.stepKey ?? '-'}]: decision=${message.answer.decision}.`,
+    `Decision reason: ${message.answer.decisionReason}`,
+    `Next action: ${message.answer.nextAction}`,
+    `Answer: ${message.answer.answer}`,
+  ];
+  if (message.answer.problem) {
+    lines.push(
+      `Problem: ${message.answer.problem.title}; cause: ${message.answer.problem.cause}; action: ${message.answer.problem.action}`,
+    );
+  }
+  if (message.answer.safety.message) {
+    lines.push(`Safety: ${message.answer.safety.message}`);
+  }
+  if (message.feedback === 'no') {
+    lines.push('The user said this answer did not help.');
+  } else if (message.feedback === 'yes') {
+    lines.push('The user said this answer solved the problem.');
+  }
+  return clipText(lines.join('\n'), 2_500);
+}
+
+export function renderAssistantContextText(context: AssistantContext): string {
+  const sections: string[] = [];
+  const push = (title: string, body: string) => {
+    sections.push(`=== ${title} ===\n${body.trim()}`);
+  };
+
+  const productText = context.product
+    ? [
+        `itemType: ${context.product.itemType}`,
+        `manufacturer: ${context.product.manufacturer ?? '(unknown)'}`,
+        `model: ${context.product.model ?? '(unknown)'}`,
+        `engineCode: ${context.product.engineCode ?? '(none)'}`,
+        `doubt: ${context.product.doubt ? 'true (general guide; confirm model before specific values)' : 'false'}`,
+        `searchTerms: ${context.product.searchTerms.join(', ') || '(none)'}`,
+        `attributes:\n${safeJson(
+          context.product.attributes.map((attribute) => ({
+            key: attribute.key,
+            label: attribute.label,
+            value: attribute.value,
+            confidence: attribute.confidence,
+            basis: attribute.basis,
+            evidence: attribute.evidence,
+          })),
+          2_500,
+        )}`,
+      ].join('\n')
+    : 'No confirmed product yet.';
+  push('1. Confirmed product (untrusted user data)', clipText(productText, 4_000));
+
+  const riskText = context.risk
+    ? [
+        `riskLevel: ${context.riskLevel}`,
+        `assessmentLevel: ${context.risk.level}`,
+        `ruleLevel: ${context.risk.ruleLevel}`,
+        `matchedRuleIds: ${context.risk.matchedRuleIds.join(', ') || '(none)'}`,
+        `ruleIds: ${context.risk.ruleIds.join(', ') || '(none)'}`,
+        `professional: ${localized(context.risk.professional, context.locale) || '(none)'}`,
+        `requirements:\n${context.risk.requirements
+          .map(
+            (requirement, index) =>
+              `- [${index + 1}] ${requirement.itemKey}: ${localized(requirement.text, context.locale)}`,
+          )
+          .join('\n') || '(none)'}`,
+        `hazards:\n${context.risk.hazards
+          .slice(0, 12)
+          .map(
+            (hazard) =>
+              `- ${localized(hazard.title, context.locale)}: ${localized(hazard.whatToDo, context.locale)}`,
+          )
+          .join('\n') || '(none)'}`,
+        `missingInformation: ${context.risk.missingInformation.join('; ') || '(none)'}`,
+        `physicalChecksTicked: ${context.allSafetyTicked ? 'true' : 'false'}`,
+        `physicalChecks:\n${
+          context.physicalChecks.map((item) => `- ${item}`).join('\n') ||
+          '(none)'
+        }`,
+      ].join('\n')
+    : `riskLevel: ${context.riskLevel} (no stored risk assessment)`;
+  push('2. Risk level and rules', clipText(riskText, 5_000));
+
+  push(
+    '3. Measurements (user-provided)',
+    clipText(
+      context.measurements.length > 0
+        ? context.measurements
+            .map(
+              (measurement) =>
+                `- ${measurement.name}: ${measurement.value} ${measurement.unit} (source: ${measurement.source})`,
+            )
+            .join('\n')
````

Cut off after 3000 of 15043 lines. See the rest with: git show 6573983
