# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `5cdd956`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/nav.json                        |  20 ++
 projects/sanad/product/messages/ar/ui.json                         | 226 ++++++++++++++
 projects/sanad/product/messages/en/nav.json                        |  20 ++
 projects/sanad/product/messages/en/ui.json                         | 226 ++++++++++++++
 projects/sanad/product/src/app/[locale]/(app)/layout.tsx           |  10 +
 projects/sanad/product/src/app/[locale]/(public)/layout.tsx        |  61 ++++
 projects/sanad/product/src/app/[locale]/design/design-showcase.tsx | 754 +++++++++++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/app/[locale]/design/page.tsx            |  37 +++
 projects/sanad/product/src/app/[locale]/language-switch.tsx        |  36 +--
 projects/sanad/product/src/app/[locale]/layout.tsx                 |   3 +-
 projects/sanad/product/src/app/[locale]/page.tsx                   |   2 +-
 projects/sanad/product/src/app/globals.css                         |  10 +
 projects/sanad/product/src/app/icon.svg                            |  11 +
 projects/sanad/product/src/components/shell/AppShell.tsx           |  77 +++++
 projects/sanad/product/src/components/shell/BottomNav.tsx          | 106 +++++++
 projects/sanad/product/src/components/shell/LanguageSwitch.tsx     |  88 ++++++
 projects/sanad/product/src/components/shell/MoreSheet.tsx          |  67 ++++
 projects/sanad/product/src/components/shell/SideNav.tsx            | 165 ++++++++++
 projects/sanad/product/src/components/shell/TestModeBanner.tsx     |  36 +++
 projects/sanad/product/src/components/shell/TopBar.tsx             |  41 +++
 projects/sanad/product/src/components/ui/accordion.tsx             |  45 +++
 projects/sanad/product/src/components/ui/badge.tsx                 |  52 ++++
 projects/sanad/product/src/components/ui/button.tsx                | 103 +++++++
 projects/sanad/product/src/components/ui/card.tsx                  |  95 ++++++
 projects/sanad/product/src/components/ui/checkbox.tsx              |  94 ++++++
 projects/sanad/product/src/components/ui/confidence.tsx            |  71 +++++
 projects/sanad/product/src/components/ui/confirm-dialog.tsx        |  57 ++++
 projects/sanad/product/src/components/ui/dialog.tsx                | 205 ++++++++++++
 projects/sanad/product/src/components/ui/empty-state.tsx           |  37 +++
 projects/sanad/product/src/components/ui/field.tsx                 |  95 ++++++
 projects/sanad/product/src/components/ui/icon-button.tsx           |  73 +++++
 projects/sanad/product/src/components/ui/index.ts                  |  81 +++++
 projects/sanad/product/src/components/ui/input.tsx                 |  48 +++
 projects/sanad/product/src/components/ui/link-button.tsx           |  76 +++++
 projects/sanad/product/src/components/ui/notice.tsx                |  89 ++++++
 projects/sanad/product/src/components/ui/page-header.tsx           |  65 ++++
 projects/sanad/product/src/components/ui/progress.tsx              |  74 +++++
 projects/sanad/product/src/components/ui/radio-cards.tsx           | 151 +++++++++
 projects/sanad/product/src/components/ui/rich-text.tsx             | 201 ++++++++++++
 projects/sanad/product/src/components/ui/risk-badge.tsx            |  51 +++
 projects/sanad/product/src/components/ui/section.tsx               |  55 ++++
 projects/sanad/product/src/components/ui/select.tsx                |  84 +++++
 projects/sanad/product/src/components/ui/sheet.tsx                 | 164 ++++++++++
 projects/sanad/product/src/components/ui/skeleton.tsx              |  42 +++
 projects/sanad/product/src/components/ui/stage-progress.tsx        |  64 ++++
 projects/sanad/product/src/components/ui/switch.tsx                |  89 ++++++
 projects/sanad/product/src/components/ui/table.tsx                 | 101 ++++++
 projects/sanad/product/src/components/ui/tabs.tsx                  | 171 ++++++++++
 projects/sanad/product/src/components/ui/tech.tsx                  |  16 +
 projects/sanad/product/src/components/ui/term.tsx                  |  30 ++
 projects/sanad/product/src/components/ui/textarea.tsx              |  99 ++++++
 projects/sanad/product/src/components/ui/toast.tsx                 | 226 ++++++++++++++
 projects/sanad/product/src/components/ui/trust-badge.tsx           |  63 ++++
 projects/sanad/product/src/config/nav.ts                           | 107 +++++++
 projects/sanad/product/src/lib/trust.ts                            |  43 +++
 projects/sanad/product/tests/e2e/design.spec.ts                    | 147 +++++++++
 projects/sanad/product/tests/unit/richtext.test.ts                 | 102 ++++++
 57 files changed, 5328 insertions(+), 34 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/nav.json b/projects/sanad/product/messages/ar/nav.json
new file mode 100644
index 0000000..41438ec
--- /dev/null
+++ b/projects/sanad/product/messages/ar/nav.json
@@ -0,0 +1,20 @@
+{
+  "skipToContent": "الانتقال إلى المحتوى الرئيسي",
+  "primaryNavigation": "التنقل الرئيسي",
+  "moreNavigation": "أقسام إضافية",
+  "more": "المزيد",
+  "moreTitle": "المزيد",
+  "moreDescription": "الأقسام الأخرى في التطبيق.",
+  "testModeBanner": "إجابات تجريبية: الذكاء الاصطناعي غير متصل",
+  "items": {
+    "home": "الرئيسية",
+    "explore": "استكشف",
+    "expert": "الخبير",
+    "projects": "مشاريعي",
+    "academy": "الأكاديمية",
+    "community": "المجتمع",
+    "skills": "المهارات",
+    "saved": "المحفوظات",
+    "profile": "حسابي"
+  }
+}
diff --git a/projects/sanad/product/messages/ar/ui.json b/projects/sanad/product/messages/ar/ui.json
new file mode 100644
index 0000000..ac877c3
--- /dev/null
+++ b/projects/sanad/product/messages/ar/ui.json
@@ -0,0 +1,226 @@
+{
+  "actions": {
+    "close": "إغلاق",
+    "cancel": "إلغاء",
+    "confirm": "تأكيد",
+    "dismiss": "إخفاء الإشعار",
+    "back": "رجوع"
+  },
+  "field": {
+    "required": "مطلوب"
+  },
+  "trust": {
+    "manufacturer": "وثيقة الشركة المصنّعة",
+    "standard": "معيار رسمي",
+    "expert": "مراجعة خبير",
+    "user_document": "وثيقتك",
+    "calculated": "محسوب بالمعادلة",
+    "general_ai": "شرح عام بالذكاء الاصطناعي",
+    "community": "من المجتمع، غير موثّق"
+  },
+  "risk": {
+    "low": "خطورة منخفضة",
+    "caution": "انتباه",
+    "high": "خطورة عالية",
+    "professional_only": "للمختصين فقط"
+  },
+  "confidence": {
+    "unsure": "غير متأكد",
+    "likely": "محتمل",
+    "veryLikely": "مرجّح جدًا",
+    "nearCertain": "شبه مؤكد",
+    "confirmed": "تم تأكيده"
+  },
+  "design": {
+    "eyebrow": "نظام التصميم",
+    "title": "مكوّنات ورشة العمل",
+    "description": "عرض لكل مكوّن مشترك ومؤشر حالة ونافذة وإطار تطبيق بجميع حالاته باللغتين العربية والإنجليزية.",
+    "backLabel": "العودة للبداية",
+    "primaryAction": "ابدأ الخطوة التالية",
+    "sections": {
+      "buttons": "الأزرار والأيقونات الاتجاهية",
+      "buttonsDesc": "ارتفاع جميع عناصر اللمس لا يقل عن 44 بكسل، مع خيار 52 بكسل لخطوات العمل الميداني.",
+      "forms": "حقول النماذج",
+      "formsDesc": "كل تسمية وتلميح ورسالة خطأ مرتبطة مباشرة بالحقل المخصّص لها.",
+      "layout": "البطاقات والأقسام والحالات الفارغة",
+      "disclosure": "علامات التبويب والقوائم المنسدلة",
+      "overlays": "النوافذ المنبثقة والألواح والإشعارات",
+      "progress": "التقدّم ومراحل الانتظار والهياكل المؤقتة",
+      "notices": "التنبيهات والشارات",
+      "trust": "شارات الثقة والخطورة ونسبة التأكد",
+      "trustDesc": "كل حالة تجمع بين الأيقونة والنص الواضح واللون معًا.",
+      "text": "الرموز التقنية والنص المنسّق الآمن",
+      "table": "جدول المواصفات المتجاوب"
+    },
+    "buttons": {
+      "action": "متابعة الخطوة",
+      "primary": "حفظ القياس",
+      "secondary": "مقارنة الكتيّبات",
+      "quiet": "تخطّ الآن",
+      "danger": "حذف المشروع",
+      "largeAction": "إنهاء الخطوة (52px)",
+      "largeSecondary": "اطلب المساعدة المباشرة (52px)",
+      "loading": "جارٍ فحص الكتيّب",
+      "disabled": "غير متاح",
+      "linkInternal": "عرض الدليل",
+      "iconLabel": "فتح قائمة الأدوات",
+      "directionsHeading": "قواعد الاتجاه",
+      "flipHint": "تُعكس الأسهم والمؤشرات في العربية، بينما تحافظ رموز التشغيل وعلامات الصح على اتجاهها.",
+      "nextStep": "الخطوة التالية",
+      "playAudio": "تشغيل الصوت",
+      "verifiedMark": "تم التحقق"
+    },
+    "forms": {
+      "modelLabel": "رقم طراز الجهاز",
+      "modelHint": "ستجده على الملصق الفضي داخل إطار الباب.",
+      "modelPlaceholder": "مثال: WAE24460GC/08",
+      "serialLabel": "قياس جهد الدائرة الكهربائية",
+      "serialError": "أدخل قيمة مقاسة قبل المتابعة.",
+      "serialPlaceholder": "مثال: 230 V",
+      "disabledLabel": "الفئة المؤكدة",
+      "disabledValue": "الأجهزة المنزلية — غسالة ملابس",
+      "notesLabel": "ماذا حدث قبل ظهور العطل؟",
+      "notesHint": "يتمدد هذا الحقل تلقائيًا أثناء الكتابة.",
+      "notesValue": "تبقى المياه داخل الحوض بعد دورة العصر، وتصدر المضخة طنينًا لمدة 20 ثانية ثم تتوقف مع رمز الخطأ E18.",
+      "selectLabel": "قطر الأنبوب",
+      "selectHint": "قِس القطر الخارجي باستخدام مسطرة أو فرجار.",
+      "selectPlaceholder": "اختر القياس",
+      "selectOpt1": "32 مم (سيفون مغسلة قياسي)",
+      "selectOpt2": "40 مم (سيفون مجلى المطبخ)",
+      "selectOpt3": "50 مم (مصرف أرضي)",
+      "checkboxChecked": "محبس تغذية المياه مغلق تمامًا",
+      "checkboxCheckedDesc": "تم التحقق بفتح الصنبور حتى توقّف تدفق الماء.",
+      "checkboxUnchecked": "وضع دلو ومناشف أسفل السيفون",
+      "checkboxDisabled": "تأكيد فصل الغاز (لا ينطبق على هذه المهمة)",
+      "radioLegend": "كيف تفضّل توفير دليل الشركة المصنّعة؟",
+      "radioOpt1Title": "البحث عن الكتيّب الرسمي",
+      "radioOpt1Desc": "البحث عن دليل الشركة المصنّعة لهذا الطراز تحديدًا.",
+      "radioOpt2Title": "رفع ملف PDF لديك",
+      "radioOpt2Desc": "يُحفظ كنسخة خاصة داخل مساحة مشروعك فقط.",
+      "radioOpt3Title": "المتابعة بإرشاد عام",
+      "radioOpt3Desc": "لن تُعرض مواصفات رقمية خاصة بطراز محدد.",
+      "switchLabel": "استخدام الوحدات المترية",
+      "switchDesc": "عرض عزم الشد بوحدة Nm وأقطار الأنابيب بوحدة mm.",
+      "switchOnLabel": "قراءة الخطوات صوتيًا",
+      "switchOnDesc": "إرشاد صوتي دون لمس الشاشة أثناء العمل."
+    },
+    "layout": {
+      "cardTitle": "فحص مضخة التصريف",
+      "cardSubtitle": "الوقت التقديري: 15–20 دقيقة",
+      "cardBody": "قبل فتح غطاء المصفاة، ضع وعاءً منخفضًا أسفل الفتحة السفلية واسحب خرطوم التفريغ الطارئ.",
+      "cardAction": "فتح القائمة",
+      "sectionAction": "تصدير السجل",
+      "emptyTitle": "لا توجد قياسات مسجّلة بعد",
+      "emptyText": "أضف قطر الأنبوب أو الخلوص أو قراءة جهاز القياس لتعتمد الحسابات على أرقامك الفعلية.",
+      "emptyAction": "إضافة قياس"
+    },
+    "tabs": {
+      "label": "أقسام الدليل",
+      "overview": "نظرة عامة",
+      "overviewBody": "افحص مصفاة العملات وريشة المضخة بحثًا عن قطع معدنية أو وبر أو دبابيس قبل استبدال المضخة.",
+      "tools": "الأدوات",
+      "toolsBody": "مفك مسطّح، وعاء تفريغ منخفض، منشفة ماصّة، ومصباح يدوي لفحص بيت المضخة.",
+      "safety": "السلامة",
+      "safetyBody": "افصل قابس الغسالة عن الكهرباء قبل فتح غطاء الصيانة، ولا تُدخل يدك داخل المبيت أثناء التوصيل."
+    },
+    "accordion": {
+      "q1Title": "لماذا يجب تأكيد الطراز قبل عرض قيم عزم الشد؟",
+      "q1Body": "قد يختلف إصداران من الجهاز نفسه في نوع البراغي والحشيات، وتأكيد لوحة البيانات يضمن دقة المواصفات.",
+      "q2Title": "ماذا يحدث إذا لم ترد المواصفة في الكتيّب؟",
+      "q2Body": "يرفض التطبيق التخمين ويشير إلى القيمة لتراجعها في دليل الصيانة المطبوع أو تقيس القطعة مباشرة.",
+      "q3Title": "هل يمكنني حفظ صور كل خطوة للرجوع إليها لاحقًا؟",
+      "q3Body": "نعم، تُحفظ صور التقدّم في سجل مشروعك الخاص لتسريع التشخيص إذا تكرر العطل مستقبلاً."
+    },
+    "overlays": {
+      "openDialog": "فتح نافذة حوار",
+      "openSheet": "فتح اللوح السفلي",
+      "openConfirm": "فتح نافذة التأكيد",
+      "triggerInfoToast": "عرض إشعار معلومات",
+      "triggerSuccessToast": "عرض إشعار نجاح",
+      "dialogTitle": "تأكيد تعريف الطراز",
+      "dialogDescription": "تحقّق من لوحة البيانات داخل إطار الباب وأكّد رمز الطراز أدناه.",
+      "dialogInputLabel": "رمز الطراز المؤكّد",
+      "dialogInputValue": "WAE24460GC/08",
+      "dialogSave": "تأكيد الطراز",
+      "sheetTitle": "تصفية الأدوات حسب الفئة",
+      "sheetDescription": "اختر فئات الأدوات التي تريد عرضها أثناء تجهيز طاولة العمل.",
+      "sheetBody": "الأدوات الأساسية مطلوبة لإنجاز العمل بأمان، بينما تساعد أدوات القياس على التحقق من الخلوص والوصلات.",
+      "sheetDone": "تطبيق التصفية",
+      "confirmTitle": "هل تريد حذف مسوّدة المشروع؟",
+      "confirmDescription": "ستُحذف الصور والملاحظات المرفوعة لهذه المسوّدة نهائيًا، مع بقاء سجلات تكلفة الذكاء الاصطناعي مجهّلة.",
+      "confirmButton": "حذف المسوّدة",
+      "toastInfoTitle": "جارٍ فحص الكتيّب الرسمي",
+      "toastInfoDesc": "البحث عن خلوص المضخة في الصفحة 14.",
+      "toastSuccessTitle": "تم حفظ القياس",
+      "toastSuccessDesc": "سُجّل القطر الخارجي للأنبوب بقيمة 40 مم.",
+      "toastWarningTitle": "تم حجب رقم غير موثّق",
+      "toastWarningDesc": "لم ترد قيمة عزم الشد في الكتيّب المحفوظ.",
+      "toastDangerTitle": "توقّف وافصل الكهرباء فورًا",
+      "toastDangerDesc": "تم رصد رطوبة قرب لوحة التوصيل الرئيسية."
+    },
+    "progress": {
+      "barLabel": "نسبة إنجاز الدليل",
+      "stageText": "جارٍ قراءة الملصق ومطابقة وثائق الشركة المصنّعة...",
+      "stageDetail": "استخراج رمز الطراز والتحقق من الكتيّبات المحفوظة.",
+      "skeletonCaption": "معاينة التحميل المؤقت"
+    },
+    "notices": {
+      "infoTitle": "تم إرفاق مرجع الكتيّب",
+      "infoBody": "تغطي الصفحة 14 من دليل الصيانة تنظيف مصفاة التصريف والتفريغ الطارئ.",
+      "successTitle": "اكتمل فحص السلامة",
+      "successBody": "تم فصل الكهرباء وإغلاق محبس المياه. يمكنك البدء بالخطوة الأولى.",
+      "warningTitle": "تحقّق من سلامة الحشية المطاطية",
+      "warningBody": "افحص الحلقة المطاطية بحثًا عن أي تشققات قبل إعادة تركيب غطاء المصفاة.",
+      "dangerTitle": "أعمال تمديدات الغاز تتطلب فنيًا مرخّصًا",
+      "dangerBody": "أغلق المحبس الرئيسي، وهوِّ المكان فورًا، وتواصل مع فني غاز معتمد."
+    },
+    "badges": {
+      "neutral": "مسوّدة",
+      "primary": "الخطوة 2 من 6",
+      "action": "الإجراء التالي",
+      "success": "موثّق",
+      "warning": "يحتاج مراجعة",
+      "danger": "توقّف",
+      "info": "صفحة 14"
+    },
+    "trust": {
+      "trustHeading": "شارات مصدر المعلومة (7 مستويات)",
+      "riskHeading": "مستويات الخطورة والسلامة (4 مستويات)",
+      "confidenceHeading": "درجة التأكد والتأكيد اليدوي"
+    },
+    "text": {
+      "techHeading": "الرموز التقنية داخل الجمل العربية",
+      "techSentenceBefore": "تحقّق من الطراز ",
+      "techSentenceMiddle": " وشدّ المشبك بعزم ",
+      "techSentenceAfter": " كما هو مذكور في الملف ",
+      "termHeading": "المصطلح المترجم مع اسمه الأصلي",
+      "termLabel": "مروحة المضخة",
+      "termOriginal": "Impeller",
+      "termLabel2": "سيفون حرف P",
+      "termOriginal2": "P-trap",
+      "richTextHeading": "عرض النص المنسّق الآمن",
+      "richTextSample": "ضع **وعاءً منخفضًا** أسفل الفتحة قبل فك الغطاء.\n\n- اسحب **خرطوم التفريغ** وانزع سدادته.\n- شدّ المشبك بعزم {token} بعد شطف المصفاة.\n- يتم تجاهل وسوم مثل <script>alert(1)</script> أو [الروابط الخارجية](https://example.com) فتظهر كنص عادي.",
+      "richTextTokenValue": "2.5 Nm (صفحة 14)"
+    },
+    "table": {
+      "label": "جدول مواصفات القطع والبراغي",
+      "colPart": "القطعة",
+      "colCode": "رقم القطعة",
+      "colSpec": "المواصفة",
+      "colQty": "الكمية",
+      "colSource": "المصدر",
+      "row1Part": "حلقة غطاء المصفاة",
+      "row1Code": "00611322",
+      "row1Spec": "EPDM 54 mm",
+      "row1Qty": "1",
+      "row2Part": "مشبك خرطوم زنبركي",
+      "row2Code": "00172272",
+      "row2Spec": "28–34 mm stainless",
+      "row2Qty": "2",
+      "row3Part": "مجموعة مضخة التصريف",
+      "row3Code": "00145787",
+      "row3Spec": "220–240 V / 30 W",
+      "row3Qty": "1"
+    }
+  }
+}
diff --git a/projects/sanad/product/messages/en/nav.json b/projects/sanad/product/messages/en/nav.json
new file mode 100644
index 0000000..a746806
--- /dev/null
+++ b/projects/sanad/product/messages/en/nav.json
@@ -0,0 +1,20 @@
+{
+  "skipToContent": "Skip to main content",
+  "primaryNavigation": "Main navigation",
+  "moreNavigation": "More sections",
+  "more": "More",
+  "moreTitle": "More",
+  "moreDescription": "Other sections in the app.",
+  "testModeBanner": "Test answers: the AI is not connected",
+  "items": {
+    "home": "Home",
+    "explore": "Explore",
+    "expert": "Expert",
+    "projects": "Projects",
+    "academy": "Academy",
+    "community": "Community",
+    "skills": "Skills",
+    "saved": "Saved",
+    "profile": "Profile"
+  }
+}
diff --git a/projects/sanad/product/messages/en/ui.json b/projects/sanad/product/messages/en/ui.json
new file mode 100644
index 0000000..5edc2fa
--- /dev/null
+++ b/projects/sanad/product/messages/en/ui.json
@@ -0,0 +1,226 @@
+{
+  "actions": {
+    "close": "Close",
+    "cancel": "Cancel",
+    "confirm": "Confirm",
+    "dismiss": "Dismiss notification",
+    "back": "Back"
+  },
+  "field": {
+    "required": "Required"
+  },
+  "trust": {
+    "manufacturer": "Manufacturer document",
+    "standard": "Standard",
+    "expert": "Expert reviewed",
+    "user_document": "Your document",
+    "calculated": "Calculated",
+    "general_ai": "General AI explanation",
+    "community": "Community, not verified"
+  },
+  "risk": {
+    "low": "Low risk",
+    "caution": "Caution",
+    "high": "High risk",
+    "professional_only": "Professional only"
+  },
+  "confidence": {
+    "unsure": "Unsure",
+    "likely": "Likely",
+    "veryLikely": "Very likely",
+    "nearCertain": "Near certain",
+    "confirmed": "Confirmed by you"
+  },
+  "design": {
+    "eyebrow": "Design system",
+    "title": "Workshop components",
+    "description": "Every shared control, status indicator, overlay, and shell pattern shown in real states for both English and Arabic.",
+    "backLabel": "Back to start",
+    "primaryAction": "Start next step",
+    "sections": {
+      "buttons": "Buttons and directional icons",
+      "buttonsDesc": "All touch controls are at least 44px high, with 52px available for active workspace steps.",
+      "forms": "Form controls",
+      "formsDesc": "Labels, hints, and error messages are linked directly to each control.",
+      "layout": "Cards, sections, and empty states",
+      "disclosure": "Tabs and native accordions",
+      "overlays": "Dialogs, sheets, and toasts",
+      "progress": "Progress, waiting stages, and skeletons",
+      "notices": "Notices and badges",
+      "trust": "Trust, risk, and confidence",
+      "trustDesc": "Every status combines an icon, clear wording, and colour.",
+      "text": "Technical notation and safe rich text",
+      "table": "Responsive specification table"
+    },
+    "buttons": {
+      "action": "Continue step",
+      "primary": "Save measurement",
+      "secondary": "Compare manuals",
+      "quiet": "Skip for now",
+      "danger": "Delete project",
+      "largeAction": "Mark step done (52px)",
+      "largeSecondary": "Ask live helper (52px)",
+      "loading": "Checking manual",
+      "disabled": "Unavailable",
+      "linkInternal": "View guide",
+      "iconLabel": "Open tool checklist",
+      "directionsHeading": "Direction rules",
+      "flipHint": "Arrows and chevrons flip in Arabic; playback and check symbols keep their orientation.",
+      "nextStep": "Next step",
+      "playAudio": "Play audio",
+      "verifiedMark": "Verified"
+    },
+    "forms": {
+      "modelLabel": "Appliance model number",
+      "modelHint": "Look on the silver rating plate inside the door frame.",
+      "modelPlaceholder": "e.g. WAE24460GC/08",
+      "serialLabel": "Circuit voltage measurement",
+      "serialError": "Enter a measured value before continuing.",
+      "serialPlaceholder": "e.g. 230 V",
+      "disabledLabel": "Confirmed category",
+      "disabledValue": "Home appliances — Washing machine",
+      "notesLabel": "What happened before the fault?",
+      "notesHint": "This field grows automatically as you type.",
+      "notesValue": "Water stays in the drum after the spin cycle. The pump hums for 20 seconds and then stops with error E18.",
+      "selectLabel": "Pipe diameter",
+      "selectHint": "Measure the outside diameter with a ruler or calliper.",
+      "selectPlaceholder": "Choose a size",
+      "selectOpt1": "32 mm (standard basin trap)",
+      "selectOpt2": "40 mm (kitchen sink trap)",
+      "selectOpt3": "50 mm (floor drain)",
+      "checkboxChecked": "Water supply valve is shut off",
+      "checkboxCheckedDesc": "Verified by opening the tap until the flow stopped.",
+      "checkboxUnchecked": "Bucket and towels placed under the trap",
+      "checkboxDisabled": "Gas isolation confirmed (not applicable to this task)",
+      "radioLegend": "How would you like to provide the manual?",
+      "radioOpt1Title": "Search official manuals",
+      "radioOpt1Desc": "Look up the manufacturer manual for this model number.",
+      "radioOpt2Title": "Upload a PDF you already have",
+      "radioOpt2Desc": "Stored privately in your own project workspace.",
+      "radioOpt3Title": "Continue with general guidance",
+      "radioOpt3Desc": "No model-specific specifications will be shown.",
+      "switchLabel": "Show metric units",
+      "switchDesc": "Display torque in Nm and pipe sizes in mm.",
+      "switchOnLabel": "Read steps aloud",
+      "switchOnDesc": "Hands-free audio cues while working."
+    },
+    "layout": {
+      "cardTitle": "Drain pump inspection",
+      "cardSubtitle": "Estimated time: 15–20 minutes",
+      "cardBody": "Before opening the filter cap, place a shallow tray under the lower access flap and pull out the emergency drain hose.",
+      "cardAction": "Open checklist",
+      "sectionAction": "Export log",
+      "emptyTitle": "No measurements recorded yet",
+      "emptyText": "Add a pipe diameter, clearance, or multimeter reading so calculations use your real numbers.",
+      "emptyAction": "Add measurement"
+    },
+    "tabs": {
+      "label": "Guide sections",
+      "overview": "Overview",
+      "overviewBody": "Check the coin trap and impeller blade for trapped coins, lint, or hairpins before replacing the drain pump.",
+      "tools": "Tools",
+      "toolsBody": "Flathead screwdriver, shallow drain tray, absorbent towel, and a torch to inspect the pump housing.",
+      "safety": "Safety",
+      "safetyBody": "Unplug the machine from the wall socket before opening the service flap. Never reach into the housing while powered."
+    },
+    "accordion": {
+      "q1Title": "Why must I confirm the model before seeing torque values?",
+      "q1Body": "Two revisions of the same appliance can use different fasteners and seals. Confirming the exact rating plate keeps specifications accurate.",
+      "q2Title": "What happens when a specification is not in the manual?",
+      "q2Body": "The app refuses to guess and marks the value so you can check the printed service sheet or measure the part directly.",
+      "q3Title": "Can I save photos of each step for next time?",
+      "q3Body": "Yes. Progress photos stay in your private project record so recurring faults are faster to diagnose later."
+    },
+    "overlays": {
+      "openDialog": "Open dialog",
+      "openSheet": "Open bottom sheet",
+      "openConfirm": "Open confirm dialog",
+      "triggerInfoToast": "Show info toast",
+      "triggerSuccessToast": "Show success toast",
+      "dialogTitle": "Confirm model identification",
+      "dialogDescription": "Check the rating plate inside the door frame and confirm the model code below.",
+      "dialogInputLabel": "Confirmed model code",
+      "dialogInputValue": "WAE24460GC/08",
+      "dialogSave": "Confirm model",
+      "sheetTitle": "Filter tools by group",
+      "sheetDescription": "Choose which tools to show while you prepare your workbench.",
+      "sheetBody": "Essential tools are required to complete the job safely. Measuring tools help verify clearances and pipe fittings.",
+      "sheetDone": "Apply filter",
+      "confirmTitle": "Delete this draft project?",
+      "confirmDescription": "Uploaded photos and notes for this draft will be permanently removed. AI cost records stay anonymous.",
+      "confirmButton": "Delete draft",
+      "toastInfoTitle": "Checking official manual",
+      "toastInfoDesc": "Looking up pump clearance on page 14.",
+      "toastSuccessTitle": "Measurement saved",
+      "toastSuccessDesc": "Outside pipe diameter recorded as 40 mm.",
+      "toastWarningTitle": "Unverified number masked",
+      "toastWarningDesc": "Torque value was not found in the stored manual.",
+      "toastDangerTitle": "Stop and disconnect power",
+      "toastDangerDesc": "Moisture detected near the main terminal block."
+    },
+    "progress": {
+      "barLabel": "Guide completion",
+      "stageText": "Reading the label and matching manufacturer documents...",
+      "stageDetail": "Extracting model code and checking stored manuals.",
+      "skeletonCaption": "Loading placeholder preview"
+    },
+    "notices": {
+      "infoTitle": "Manual reference attached",
+      "infoBody": "Page 14 of the service guide covers drain filter cleaning and emergency emptying.",
+      "successTitle": "Safety check complete",
+      "successBody": "Power disconnected and water supply shut off. You are ready for step 1.",
+      "warningTitle": "Verify gasket condition",
+      "warningBody": "Inspect the rubber O-ring for cracks before refitting the filter cap.",
+      "dangerTitle": "Gas line work requires a licensed technician",
+      "dangerBody": "Shut off the main valve, ventilate the room, and contact a certified gas fitter."
+    },
+    "badges": {
+      "neutral": "Draft",
+      "primary": "Step 2 of 6",
+      "action": "Next action",
+      "success": "Verified",
+      "warning": "Needs check",
+      "danger": "Stop",
+      "info": "Page 14"
+    },
+    "trust": {
+      "trustHeading": "Trust labels (7 levels)",
+      "riskHeading": "Safety risk levels (4 levels)",
+      "confidenceHeading": "Confidence scale and confirmation"
+    },
+    "text": {
+      "techHeading": "Technical codes inside sentences",
+      "techSentenceBefore": "Check model ",
+      "techSentenceMiddle": " and tighten the clamp to ",
+      "techSentenceAfter": " as listed in ",
+      "termHeading": "Translated term with original name",
+      "termLabel": "Pump rotor blade",
+      "termOriginal": "Impeller",
+      "termLabel2": "Drain siphon",
+      "termOriginal2": "P-trap",
+      "richTextHeading": "Safe RichText rendering",
+      "richTextSample": "Place a **shallow tray** beneath the flap before turning the cap.\n\n- Pull out the **drain hose** and remove its plug.\n- Tighten the clamp to {token} after rinsing the filter.\n- Ignore literal markup like <script>alert(1)</script> or [external links](https://example.com) — they stay plain text.",
+      "richTextTokenValue": "2.5 Nm (Page 14)"
+    },
+    "table": {
+      "label": "Materials and fasteners specification table",
+      "colPart": "Part",
+      "colCode": "Part number",
+      "colSpec": "Specification",
+      "colQty": "Quantity",
+      "colSource": "Source",
+      "row1Part": "Filter cap O-ring",
+      "row1Code": "00611322",
+      "row1Spec": "EPDM 54 mm",
+      "row1Qty": "1",
+      "row2Part": "Hose spring clamp",
+      "row2Code": "00172272",
+      "row2Spec": "28–34 mm stainless",
+      "row2Qty": "2",
+      "row3Part": "Drain pump assembly",
+      "row3Code": "00145787",
+      "row3Spec": "220–240 V / 30 W",
+      "row3Qty": "1"
+    }
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/layout.tsx b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
new file mode 100644
index 0000000..ac3b060
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/layout.tsx
@@ -0,0 +1,10 @@
+import type { ReactNode } from 'react';
+import { AppShell } from '@/components/shell/AppShell';
+
+type AppLayoutProps = {
+  children: ReactNode;
+};
+
+export default function AppLayout({ children }: AppLayoutProps) {
+  return <AppShell>{children}</AppShell>;
+}
diff --git a/projects/sanad/product/src/app/[locale]/(public)/layout.tsx b/projects/sanad/product/src/app/[locale]/(public)/layout.tsx
new file mode 100644
index 0000000..a5f6dc5
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(public)/layout.tsx
@@ -0,0 +1,61 @@
+import type { ReactNode } from 'react';
+import { hasLocale } from 'next-intl';
+import { getLocale, getTranslations } from 'next-intl/server';
+import { LanguageSwitch } from '@/components/shell/LanguageSwitch';
+import { TestModeBanner } from '@/components/shell/TestModeBanner';
+import { getBrandName } from '@/config/brand';
+import { Link } from '@/i18n/navigation';
+import { routing, type AppLocale } from '@/i18n/routing';
+
+type PublicLayoutProps = {
+  children: ReactNode;
+};
+
+export default async function PublicLayout({ children }: PublicLayoutProps) {
+  const rawLocale = await getLocale();
+  const locale: AppLocale = hasLocale(routing.locales, rawLocale)
+    ? rawLocale
+    : routing.defaultLocale;
+  const t = await getTranslations('nav');
+  const brandName = getBrandName(locale);
+
+  return (
+    <div className="flex min-h-dvh flex-col bg-page text-ink">
+      <a
+        href="#main-content"
+        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-on-solid"
+      >
+        {t('skipToContent')}
+      </a>
+
+      <TestModeBanner />
+
+      <header className="border-b border-line bg-card">
+        <div className="mx-auto flex min-h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
+          <Link
+            href="/"
+            className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
+          >
+            <span
+              aria-hidden="true"
+              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
+            >
+              {brandName.slice(0, 1)}
+            </span>
+            <span>{brandName}</span>
+          </Link>
+
+          <LanguageSwitch />
+        </div>
+      </header>
+
+      <main
+        id="main-content"
+        tabIndex={-1}
+        className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-center px-4 py-8 focus:outline-none sm:px-6"
+      >
+        {children}
+      </main>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx b/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx
new file mode 100644
index 0000000..3b7e2d7
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/design/design-showcase.tsx
@@ -0,0 +1,754 @@
+'use client';
+
+import { useState } from 'react';
+import {
+  ArrowRight,
+  Check,
+  ChevronRight,
+  FolderOpen,
+  Play,
+  Wrench,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Accordion,
+  Badge,
+  Button,
+  Card,
+  CardContent,
+  CardFooter,
+  CardHeader,
+  Checkbox,
+  Confidence,
+  ConfirmDialog,
+  Dialog,
+  EmptyState,
+  Field,
+  IconButton,
+  Input,
+  LinkButton,
+  Notice,
+  PageHeader,
+  Progress,
+  RadioCards,
+  RichText,
+  RiskBadge,
+  Section,
+  Select,
+  Sheet,
+  Skeleton,
+  StageProgress,
+  Switch,
+  Table,
+  TableBody,
+  TableCell,
+  TableHead,
+  TableHeaderCell,
+  TableRow,
+  Tabs,
+  Tech,
+  Term,
+  Textarea,
+  Toast,
+  TrustBadge,
+  useToast,
+} from '@/components/ui';
+import { RISK_LEVELS, TRUST_LEVELS } from '@/lib/trust';
+
+export function DesignShowcase() {
+  const t = useTranslations('ui');
+  const { toast } = useToast();
+
+  const [modelValue, setModelValue] = useState('WAE24460GC/08');
+  const [voltageValue, setVoltageValue] = useState('');
+  const [notesValue, setNotesValue] = useState(t('design.forms.notesValue'));
+  const [pipeSize, setPipeSize] = useState('40');
+  const [valveClosed, setValveClosed] = useState(true);
+  const [bucketReady, setBucketReady] = useState(false);
+  const [manualChoice, setManualChoice] = useState('search');
+  const [metricUnits, setMetricUnits] = useState(true);
+  const [readAloud, setReadAloud] = useState(false);
+
+  const [dialogOpen, setDialogOpen] = useState(false);
+  const [dialogModel, setDialogModel] = useState(
+    t('design.overlays.dialogInputValue'),
+  );
+  const [sheetOpen, setSheetOpen] = useState(false);
+  const [confirmOpen, setConfirmOpen] = useState(false);
+
+  return (
+    <div className="flex flex-col gap-10">
+      <PageHeader
+        eyebrow={t('design.eyebrow')}
+        title={t('design.title')}
+        description={t('design.description')}
+        backHref="/"
+        backLabel={t('design.backLabel')}
+        action={
+          <Button variant="action" size="md">
+            <span>{t('design.primaryAction')}</span>
+            <ArrowRight
+              aria-hidden="true"
+              className="h-4 w-4 shrink-0 rtl:-scale-x-100"
+            />
+          </Button>
+        }
+      />
+
+      <Section
+        id="buttons"
+        title={t('design.sections.buttons')}
+        description={t('design.sections.buttonsDesc')}
+      >
+        <Card className="flex flex-col gap-5">
+          <div className="flex flex-wrap items-center gap-3">
+            <Button variant="action">{t('design.buttons.action')}</Button>
+            <Button variant="primary">{t('design.buttons.primary')}</Button>
+            <Button variant="secondary">{t('design.buttons.secondary')}</Button>
+            <Button variant="quiet">{t('design.buttons.quiet')}</Button>
+            <Button variant="danger">{t('design.buttons.danger')}</Button>
+          </div>
+
+          <div className="flex flex-wrap items-center gap-3">
+            <Button variant="action" size="lg">
+              {t('design.buttons.largeAction')}
+            </Button>
+            <Button variant="secondary" size="lg">
+              {t('design.buttons.largeSecondary')}
+            </Button>
+            <Button variant="primary" loading>
+              {t('design.buttons.loading')}
+            </Button>
+            <Button variant="secondary" disabled>
+              {t('design.buttons.disabled')}
+            </Button>
+            <LinkButton href="/" variant="secondary">
+              <span>{t('design.buttons.linkInternal')}</span>
+              <ChevronRight
+                aria-hidden="true"
+                className="h-4 w-4 shrink-0 rtl:-scale-x-100"
+              />
+            </LinkButton>
+            <IconButton label={t('design.buttons.iconLabel')} variant="secondary">
+              <Wrench className="h-5 w-5" />
+            </IconButton>
+          </div>
+
+          <div className="border-t border-line pt-4">
+            <h3 className="text-sm font-semibold text-ink">
+              {t('design.buttons.directionsHeading')}
+            </h3>
+            <p className="mt-1 text-sm text-muted">
+              {t('design.buttons.flipHint')}
+            </p>
+            <div className="mt-3 flex flex-wrap items-center gap-3">
+              <Button variant="primary">
+                <span>{t('design.buttons.nextStep')}</span>
+                <ArrowRight
+                  aria-hidden="true"
+                  className="h-4 w-4 shrink-0 rtl:-scale-x-100"
+                />
+              </Button>
+              <Button variant="secondary">
+                <Play aria-hidden="true" className="h-4 w-4 shrink-0" />
+                <span>{t('design.buttons.playAudio')}</span>
+              </Button>
+              <Badge tone="success" icon={<Check className="h-3.5 w-3.5" />}>
+                {t('design.buttons.verifiedMark')}
+              </Badge>
+            </div>
+          </div>
+        </Card>
+      </Section>
+
+      <Section
+        id="forms"
+        title={t('design.sections.forms')}
+        description={t('design.sections.formsDesc')}
+      >
+        <Card className="flex flex-col gap-6">
+          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
+            <Field
+              label={t('design.forms.modelLabel')}
+              hint={t('design.forms.modelHint')}
+              required
+            >
+              <Input
+                value={modelValue}
+                onChange={(event) => setModelValue(event.target.value)}
+                placeholder={t('design.forms.modelPlaceholder')}
+              />
+            </Field>
+
+            <Field
+              label={t('design.forms.serialLabel')}
+              error={t('design.forms.serialError')}
+              required
+            >
+              <Input
+                value={voltageValue}
+                onChange={(event) => setVoltageValue(event.target.value)}
+                placeholder={t('design.forms.serialPlaceholder')}
+              />
+            </Field>
+
+            <Field label={t('design.forms.disabledLabel')}>
+              <Input value={t('design.forms.disabledValue')} disabled readOnly />
+            </Field>
+
+            <Field
+              label={t('design.forms.selectLabel')}
+              hint={t('design.forms.selectHint')}
+            >
+              <Select
+                value={pipeSize}
+                onChange={(event) => setPipeSize(event.target.value)}
+                placeholder={t('design.forms.selectPlaceholder')}
+                options={[
+                  { value: '32', label: t('design.forms.selectOpt1') },
+                  { value: '40', label: t('design.forms.selectOpt2') },
+                  { value: '50', label: t('design.forms.selectOpt3') },
+                ]}
+              />
+            </Field>
+          </div>
+
+          <Field
+            label={t('design.forms.notesLabel')}
+            hint={t('design.forms.notesHint')}
+          >
+            <Textarea
+              value={notesValue}
+              onChange={(event) => setNotesValue(event.target.value)}
+            />
+          </Field>
+
+          <div className="grid grid-cols-1 gap-6 border-t border-line pt-5 md:grid-cols-2">
+            <div className="flex flex-col gap-1">
+              <Checkbox
+                label={t('design.forms.checkboxChecked')}
+                description={t('design.forms.checkboxCheckedDesc')}
+                checked={valveClosed}
+                onChange={(event) => setValveClosed(event.target.checked)}
+              />
+              <Checkbox
+                label={t('design.forms.checkboxUnchecked')}
+                checked={bucketReady}
+                onChange={(event) => setBucketReady(event.target.checked)}
+              />
+              <Checkbox
+                label={t('design.forms.checkboxDisabled')}
+                disabled
+              />
+            </div>
+
+            <div className="flex flex-col gap-2">
+              <Switch
+                label={t('design.forms.switchLabel')}
+                description={t('design.forms.switchDesc')}
+                checked={metricUnits}
+                onCheckedChange={setMetricUnits}
+              />
+              <Switch
+                label={t('design.forms.switchOnLabel')}
+                description={t('design.forms.switchOnDesc')}
+                checked={readAloud}
+                onCheckedChange={setReadAloud}
+              />
+            </div>
+          </div>
+
+          <div className="border-t border-line pt-5">
+            <RadioCards
+              name="manual-source"
+              legend={t('design.forms.radioLegend')}
+              value={manualChoice}
+              onValueChange={setManualChoice}
+              columns={3}
+              options={[
+                {
+                  value: 'search',
+                  label: t('design.forms.radioOpt1Title'),
+                  description: t('design.forms.radioOpt1Desc'),
+                },
+                {
+                  value: 'upload',
+                  label: t('design.forms.radioOpt2Title'),
+                  description: t('design.forms.radioOpt2Desc'),
+                },
+                {
+                  value: 'general',
+                  label: t('design.forms.radioOpt3Title'),
+                  description: t('design.forms.radioOpt3Desc'),
+                },
+              ]}
+            />
+          </div>
+        </Card>
+      </Section>
+
+      <Section
+        id="layout"
+        title={t('design.sections.layout')}
+        action={
+          <Button variant="secondary" size="md">
+            {t('design.layout.sectionAction')}
+          </Button>
+        }
+      >
+        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
+          <Card interactive>
+            <CardHeader>
+              <h3 className="text-lg font-semibold text-ink">
+                {t('design.layout.cardTitle')}
+              </h3>
+              <p className="text-sm text-muted">
+                {t('design.layout.cardSubtitle')}
+              </p>
+            </CardHeader>
+            <CardContent>
+              <p className="text-sm text-ink">{t('design.layout.cardBody')}</p>
+            </CardContent>
+            <CardFooter>
+              <Button variant="primary">{t('design.layout.cardAction')}</Button>
+            </CardFooter>
+          </Card>
+
+          <EmptyState
+            icon={<FolderOpen className="h-6 w-6" />}
+            title={t('design.layout.emptyTitle')}
+            text={t('design.layout.emptyText')}
+            action={
+              <Button variant="secondary">
+                {t('design.layout.emptyAction')}
+              </Button>
+            }
+          />
+        </div>
+      </Section>
+
+      <Section id="disclosure" title={t('design.sections.disclosure')}>
+        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
+          <Card>
+            <Tabs
+              data-testid="design-tabs"
+              label={t('design.tabs.label')}
+              items={[
+                {
+                  id: 'overview',
+                  label: t('design.tabs.overview'),
+                  content: (
+                    <p className="text-sm text-ink">
+                      {t('design.tabs.overviewBody')}
+                    </p>
+                  ),
+                },
+                {
+                  id: 'tools',
+                  label: t('design.tabs.tools'),
+                  content: (
+                    <p className="text-sm text-ink">
+                      {t('design.tabs.toolsBody')}
+                    </p>
+                  ),
+                },
+                {
+                  id: 'safety',
+                  label: t('design.tabs.safety'),
+                  content: (
+                    <p className="text-sm text-ink">
+                      {t('design.tabs.safetyBody')}
+                    </p>
+                  ),
+                },
+              ]}
+            />
+          </Card>
+
+          <Accordion
+            items={[
+              {
+                id: 'q1',
+                title: t('design.accordion.q1Title'),
+                content: t('design.accordion.q1Body'),
+                defaultOpen: true,
+              },
+              {
+                id: 'q2',
+                title: t('design.accordion.q2Title'),
+                content: t('design.accordion.q2Body'),
+              },
+              {
+                id: 'q3',
+                title: t('design.accordion.q3Title'),
+                content: t('design.accordion.q3Body'),
+              },
+            ]}
+          />
+        </div>
+      </Section>
+
+      <Section id="overlays" title={t('design.sections.overlays')}>
+        <Card className="flex flex-col gap-5">
+          <div className="flex flex-wrap items-center gap-3">
+            <Button
+              data-testid="design-open-dialog"
+              variant="primary"
+              onClick={() => setDialogOpen(true)}
+            >
+              {t('design.overlays.openDialog')}
+            </Button>
+            <Button
+              data-testid="design-open-sheet"
+              variant="secondary"
+              onClick={() => setSheetOpen(true)}
+            >
+              {t('design.overlays.openSheet')}
+            </Button>
+            <Button
+              data-testid="design-open-confirm"
+              variant="danger"
+              onClick={() => setConfirmOpen(true)}
+            >
+              {t('design.overlays.openConfirm')}
+            </Button>
+            <Button
+              variant="quiet"
+              onClick={() =>
+                toast({
+                  title: t('design.overlays.toastInfoTitle'),
+                  description: t('design.overlays.toastInfoDesc'),
+                  tone: 'info',
+                })
+              }
+            >
+              {t('design.overlays.triggerInfoToast')}
+            </Button>
+            <Button
+              variant="quiet"
+              onClick={() =>
+                toast({
+                  title: t('design.overlays.toastSuccessTitle'),
+                  description: t('design.overlays.toastSuccessDesc'),
+                  tone: 'success',
+                })
+              }
+            >
+              {t('design.overlays.triggerSuccessToast')}
+            </Button>
+          </div>
+
+          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
+            <Toast
+              tone="info"
+              title={t('design.overlays.toastInfoTitle')}
+              description={t('design.overlays.toastInfoDesc')}
+            />
+            <Toast
+              tone="success"
+              title={t('design.overlays.toastSuccessTitle')}
+              description={t('design.overlays.toastSuccessDesc')}
+            />
+            <Toast
+              tone="warning"
+              title={t('design.overlays.toastWarningTitle')}
+              description={t('design.overlays.toastWarningDesc')}
+            />
+            <Toast
+              tone="danger"
+              title={t('design.overlays.toastDangerTitle')}
+              description={t('design.overlays.toastDangerDesc')}
+            />
+          </div>
+        </Card>
+
+        <Dialog
+          open={dialogOpen}
+          onClose={() => setDialogOpen(false)}
+          title={t('design.overlays.dialogTitle')}
+          description={t('design.overlays.dialogDescription')}
+          footer={
+            <>
+              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
+                {t('actions.cancel')}
+              </Button>
+              <Button variant="action" onClick={() => setDialogOpen(false)}>
+                {t('design.overlays.dialogSave')}
+              </Button>
+            </>
+          }
+        >
+          <Field label={t('design.overlays.dialogInputLabel')}>
+            <Input
+              value={dialogModel}
+              onChange={(event) => setDialogModel(event.target.value)}
+            />
+          </Field>
+        </Dialog>
+
+        <Sheet
+          open={sheetOpen}
+          onClose={() => setSheetOpen(false)}
+          title={t('design.overlays.sheetTitle')}
+          description={t('design.overlays.sheetDescription')}
+          footer={
+            <Button variant="primary" onClick={() => setSheetOpen(false)}>
+              {t('design.overlays.sheetDone')}
+            </Button>
+          }
+        >
+          <p className="text-sm text-ink">{t('design.overlays.sheetBody')}</p>
+        </Sheet>
+
+        <ConfirmDialog
+          open={confirmOpen}
+          onClose={() => setConfirmOpen(false)}
+          onConfirm={() => setConfirmOpen(false)}
+          title={t('design.overlays.confirmTitle')}
+          description={t('design.overlays.confirmDescription')}
+          confirmLabel={t('design.overlays.confirmButton')}
+          variant="danger"
+        />
+      </Section>
+
+      <Section id="progress" title={t('design.sections.progress')}>
+        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
+          <Card className="flex flex-col gap-4">
+            <Progress
+              value={65}
+              label={t('design.progress.barLabel')}
+              showLabel
+              showValue
+              tone="primary"
+            />
+            <StageProgress
+              stage={t('design.progress.stageText')}
+              detail={t('design.progress.stageDetail')}
+              value={42}
+            />
+          </Card>
+
+          <Card className="flex flex-col gap-3">
+            <p className="text-sm font-medium text-muted">
+              {t('design.progress.skeletonCaption')}
+            </p>
+            <div className="flex items-center gap-3">
+              <Skeleton variant="circle" />
+              <div className="min-w-0 flex-1">
+                <Skeleton variant="text" lines={2} />
+              </div>
+            </div>
+            <Skeleton variant="block" className="h-16" />
+          </Card>
+        </div>
+      </Section>
+
+      <Section id="notices" title={t('design.sections.notices')}>
+        <div className="flex flex-col gap-5">
+          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
+            <Notice tone="info" title={t('design.notices.infoTitle')}>
+              {t('design.notices.infoBody')}
+            </Notice>
+            <Notice tone="success" title={t('design.notices.successTitle')}>
+              {t('design.notices.successBody')}
+            </Notice>
+            <Notice tone="warning" title={t('design.notices.warningTitle')}>
+              {t('design.notices.warningBody')}
+            </Notice>
+            <Notice tone="danger" title={t('design.notices.dangerTitle')}>
+              {t('design.notices.dangerBody')}
+            </Notice>
+          </div>
+
+          <Card className="flex flex-wrap items-center gap-2.5">
+            <Badge tone="neutral">{t('design.badges.neutral')}</Badge>
+            <Badge tone="primary">{t('design.badges.primary')}</Badge>
+            <Badge tone="action">{t('design.badges.action')}</Badge>
+            <Badge tone="success">{t('design.badges.success')}</Badge>
+            <Badge tone="warning">{t('design.badges.warning')}</Badge>
+            <Badge tone="danger">{t('design.badges.danger')}</Badge>
+            <Badge tone="info">{t('design.badges.info')}</Badge>
+          </Card>
+        </div>
+      </Section>
+
+      <Section
+        id="trust"
+        title={t('design.sections.trust')}
+        description={t('design.sections.trustDesc')}
+      >
+        <Card className="flex flex-col gap-6">
+          <div>
+            <h3 className="text-sm font-semibold text-ink">
+              {t('design.trust.trustHeading')}
+            </h3>
+            <div className="mt-3 flex flex-wrap gap-2.5">
+              {TRUST_LEVELS.map((level) => (
+                <TrustBadge key={level} level={level} />
+              ))}
+            </div>
+          </div>
+
+          <div className="border-t border-line pt-5">
+            <h3 className="text-sm font-semibold text-ink">
+              {t('design.trust.riskHeading')}
+            </h3>
+            <div className="mt-3 flex flex-wrap gap-2.5">
+              {RISK_LEVELS.map((level) => (
+                <RiskBadge key={level} level={level} />
+              ))}
+            </div>
+          </div>
+
+          <div className="border-t border-line pt-5">
+            <h3 className="text-sm font-semibold text-ink">
+              {t('design.trust.confidenceHeading')}
+            </h3>
+            <div className="mt-3 flex flex-col gap-3">
+              <div className="flex flex-wrap gap-3">
+                <Confidence value={35} />
+                <Confidence value={68} />
+                <Confidence value={88} />
+                <Confidence value={98} />
+              </div>
+              <div>
+                <Confidence value={88} confirmed />
+              </div>
+            </div>
+          </div>
+        </Card>
+      </Section>
+
+      <Section id="text" title={t('design.sections.text')}>
+        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
+          <Card className="flex flex-col gap-5">
+            <div>
+              <h3 className="text-sm font-semibold text-ink">
+                {t('design.text.techHeading')}
+              </h3>
+              <p className="mt-2 max-w-[68ch] text-base text-ink">
+                {t('design.text.techSentenceBefore')}
+                <Tech mono>WAE24460GC/08</Tech>
+                {t('design.text.techSentenceMiddle')}
+                <Tech>2.5 Nm</Tech>
+                {t('design.text.techSentenceAfter')}
+                <Tech mono>service-manual-2026.pdf</Tech>.
+              </p>
+            </div>
+
+            <div className="border-t border-line pt-4">
+              <h3 className="text-sm font-semibold text-ink">
+                {t('design.text.termHeading')}
+              </h3>
+              <ul className="mt-2 list-disc space-y-1.5 ps-5 text-base text-ink">
+                <li>
+                  <Term
+                    label={t('design.text.termLabel')}
+                    original={t('design.text.termOriginal')}
+                  />
+                </li>
+                <li>
+                  <Term
+                    label={t('design.text.termLabel2')}
+                    original={t('design.text.termOriginal2')}
+                    mono
+                  />
+                </li>
+              </ul>
+            </div>
+          </Card>
+
+          <Card>
+            <h3 className="text-sm font-semibold text-ink">
+              {t('design.text.richTextHeading')}
+            </h3>
+            <RichText
+              className="mt-3 max-w-[68ch]"
+              text={t('design.text.richTextSample', {
+                token: '{{fact:torque}}',
+              })}
+              renderToken={(token) =>
+                token === 'fact:torque' ? (
+                  <Badge tone="success">
+                    <Tech>{t('design.text.richTextTokenValue')}</Tech>
+                  </Badge>
+                ) : undefined
+              }
+            />
+          </Card>
+        </div>
+      </Section>
+
+      <Section id="table" title={t('design.sections.table')}>
+        <Table
+          label={t('design.table.label')}
+          caption={t('design.table.label')}
+          className="min-w-[620px]"
+        >
+          <TableHead>
+            <TableRow>
+              <TableHeaderCell>{t('design.table.colPart')}</TableHeaderCell>
+              <TableHeaderCell>{t('design.table.colCode')}</TableHeaderCell>
+              <TableHeaderCell>{t('design.table.colSpec')}</TableHeaderCell>
+              <TableHeaderCell>{t('design.table.colQty')}</TableHeaderCell>
+              <TableHeaderCell>{t('design.table.colSource')}</TableHeaderCell>
+            </TableRow>
+          </TableHead>
+          <TableBody>
+            <TableRow>
+              <TableCell className="font-medium">
+                {t('design.table.row1Part')}
+              </TableCell>
+              <TableCell>
+                <Tech mono>{t('design.table.row1Code')}</Tech>
+              </TableCell>
+              <TableCell>
+                <Tech>{t('design.table.row1Spec')}</Tech>
+              </TableCell>
+              <TableCell>
+                <Tech>{t('design.table.row1Qty')}</Tech>
+              </TableCell>
+              <TableCell>
+                <TrustBadge level="manufacturer" />
+              </TableCell>
+            </TableRow>
+            <TableRow>
+              <TableCell className="font-medium">
+                {t('design.table.row2Part')}
+              </TableCell>
+              <TableCell>
+                <Tech mono>{t('design.table.row2Code')}</Tech>
+              </TableCell>
+              <TableCell>
+                <Tech>{t('design.table.row2Spec')}</Tech>
+              </TableCell>
+              <TableCell>
+                <Tech>{t('design.table.row2Qty')}</Tech>
+              </TableCell>
+              <TableCell>
+                <TrustBadge level="standard" />
+              </TableCell>
+            </TableRow>
+            <TableRow>
+              <TableCell className="font-medium">
+                {t('design.table.row3Part')}
+              </TableCell>
+              <TableCell>
+                <Tech mono>{t('design.table.row3Code')}</Tech>
+              </TableCell>
+              <TableCell>
+                <Tech>{t('design.table.row3Spec')}</Tech>
+              </TableCell>
+              <TableCell>
+                <Tech>{t('design.table.row3Qty')}</Tech>
+              </TableCell>
+              <TableCell>
+                <TrustBadge level="calculated" />
+              </TableCell>
+            </TableRow>
+          </TableBody>
+        </Table>
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/design/page.tsx b/projects/sanad/product/src/app/[locale]/design/page.tsx
new file mode 100644
index 0000000..bc0250a
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/design/page.tsx
@@ -0,0 +1,37 @@
+import { hasLocale } from 'next-intl';
+import { setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { AppShell } from '@/components/shell/AppShell';
+import { NAV_ITEMS } from '@/config/nav';
+import { routing } from '@/i18n/routing';
+import { getEnv } from '@/lib/env';
+import { DesignShowcase } from './design-showcase';
+
+export const dynamic = 'force-dynamic';
+
+type DesignPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function DesignPage({ params }: DesignPageProps) {
+  const isAvailable =
+    process.env.NODE_ENV !== 'production' || getEnv().ALLOW_TEST_AI;
+
+  if (!isAvailable) {
+    notFound();
+  }
+
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+
+  return (
+    <AppShell items={NAV_ITEMS} activeKey="projects">
+      <DesignShowcase />
+    </AppShell>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/language-switch.tsx b/projects/sanad/product/src/app/[locale]/language-switch.tsx
index 351e9e0..fa30ca0 100644
--- a/projects/sanad/product/src/app/[locale]/language-switch.tsx
+++ b/projects/sanad/product/src/app/[locale]/language-switch.tsx
@@ -1,32 +1,4 @@
-'use client';
-
-import { useLocale, useTranslations } from 'next-intl';
-import { Link, usePathname } from '@/i18n/navigation';
-import type { AppLocale } from '@/i18n/routing';
-import { cn } from '@/lib/cn';
-
-type LanguageSwitchProps = {
-  className?: string;
-};
-
-export function LanguageSwitch({ className }: LanguageSwitchProps) {
-  const locale = useLocale();
-  const pathname = usePathname();
-  const t = useTranslations('common');
-  const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';
-
-  return (
-    <Link
-      href={pathname}
-      locale={nextLocale}
-      hrefLang={nextLocale}
-      lang={nextLocale}
-      className={cn(
-        'inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-card px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary',
-        className,
-      )}
-    >
-      {t('language.switchTo')}
-    </Link>
-  );
-}
+export {
+  LanguageSwitch,
+  type LanguageSwitchProps,
+} from '@/components/shell/LanguageSwitch';
diff --git a/projects/sanad/product/src/app/[locale]/layout.tsx b/projects/sanad/product/src/app/[locale]/layout.tsx
index 5f1f266..2e8f16a 100644
--- a/projects/sanad/product/src/app/[locale]/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/layout.tsx
@@ -15,6 +15,7 @@ import {
   setRequestLocale,
 } from 'next-intl/server';
 import { notFound } from 'next/navigation';
+import { ToastProvider } from '@/components/ui/toast';
 import { getBrandName } from '@/config/brand';
 import { getLocaleDirection, routing } from '@/i18n/routing';
 
@@ -61,7 +62,7 @@ export default async function LocaleLayout({
     <html lang={locale} dir={dir}>
       <body className="min-h-dvh bg-page text-ink antialiased">
         <NextIntlClientProvider locale={locale} messages={messages}>
-          {children}
+          <ToastProvider>{children}</ToastProvider>
         </NextIntlClientProvider>
       </body>
     </html>
diff --git a/projects/sanad/product/src/app/[locale]/page.tsx b/projects/sanad/product/src/app/[locale]/page.tsx
index ba0b236..0d55791 100644
--- a/projects/sanad/product/src/app/[locale]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/page.tsx
@@ -3,7 +3,7 @@ import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
 import { getBrandName } from '@/config/brand';
 import { routing } from '@/i18n/routing';
-import { LanguageSwitch } from './language-switch';
+import { LanguageSwitch } from '@/components/shell/LanguageSwitch';
 
 type HomePageProps = {
   params: Promise<{ locale: string }>;
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index db981aa..cf8102c 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -8,11 +8,16 @@
   --color-card: #ffffff;
   --color-line: #d5dee2;
 
+  --color-on-solid: #ffffff;
+  --color-scrim: rgb(20 33 43 / 0.45);
+  --color-skeleton: #dde5e9;
+
   --color-primary: #0b5563;
   --color-primary-hover: #08424d;
   --color-primary-soft: #e1eff1;
 
   --color-action: #c2410c;
+  --color-action-hover: #9a340a;
   --color-action-soft: #fdebe1;
 
   --color-success: #1b7a43;
@@ -22,6 +27,7 @@
   --color-warning-soft: #fff3d6;
 
   --color-danger: #b42318;
+  --color-danger-hover: #911c13;
   --color-danger-soft: #fde8e6;
 
   --color-info: #1d4e89;
@@ -87,6 +93,10 @@
     outline: 3px solid var(--color-primary);
     outline-offset: 2px;
   }
+
+  dialog::backdrop {
+    background-color: var(--color-scrim);
+  }
 }
 
 @media (prefers-reduced-motion: reduce) {
diff --git a/projects/sanad/product/src/app/icon.svg b/projects/sanad/product/src/app/icon.svg
new file mode 100644
index 0000000..4ce2977
--- /dev/null
+++ b/projects/sanad/product/src/app/icon.svg
@@ -0,0 +1,11 @@
+<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
+  <rect width="32" height="32" rx="7" fill="#0B5563" />
+  <path
+    d="M21.2 11.4c-.5-2-2.4-3.4-5.2-3.4-3 0-5 1.5-5 3.7 0 2.3 1.8 3.2 5.1 3.9 3.6.8 5.4 1.9 5.4 4.4 0 2.6-2.3 4.3-5.6 4.3-3.1 0-5.2-1.4-5.7-3.7"
+    fill="none"
+    stroke="#FFFFFF"
+    stroke-width="3.2"
+    stroke-linecap="round"
+    stroke-linejoin="round"
+  />
+</svg>
diff --git a/projects/sanad/product/src/components/shell/AppShell.tsx b/projects/sanad/product/src/components/shell/AppShell.tsx
new file mode 100644
index 0000000..7e755e7
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/AppShell.tsx
@@ -0,0 +1,77 @@
+import type { ReactNode } from 'react';
+import { hasLocale } from 'next-intl';
+import { getLocale, getTranslations } from 'next-intl/server';
+import { getBrandName } from '@/config/brand';
+import { getNavItems, type NavItem, type NavItemKey } from '@/config/nav';
+import { routing, type AppLocale } from '@/i18n/routing';
+import { cn } from '@/lib/cn';
+import { BottomNav } from './BottomNav';
+import { SideNav, type ShellUser } from './SideNav';
+import { TestModeBanner } from './TestModeBanner';
+import { TopBar } from './TopBar';
+
+export type AppShellUser = ShellUser;
+
+export type AppShellProps = {
+  children: ReactNode;
+  user?: AppShellUser | null;
+  items?: readonly NavItem[];
+  activeKey?: NavItemKey;
+  showTestBanner?: boolean;
+};
+
+export async function AppShell({
+  children,
+  user = null,
+  items,
+  activeKey,
+  showTestBanner = false,
+}: AppShellProps) {
+  const rawLocale = await getLocale();
+  const locale: AppLocale = hasLocale(routing.locales, rawLocale)
+    ? rawLocale
+    : routing.defaultLocale;
+  const t = await getTranslations('nav');
+  const brandName = getBrandName(locale);
+  const navItems = items ?? getNavItems();
+
+  return (
+    <div className="flex min-h-dvh flex-col bg-page text-ink">
+      <a
+        href="#main-content"
+        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-on-solid"
+      >
+        {t('skipToContent')}
+      </a>
+
+      <TestModeBanner forceShow={showTestBanner} />
+
+      <div className="flex flex-1 flex-col lg:flex-row">
+        <TopBar brandName={brandName} user={user} />
+        <SideNav
+          brandName={brandName}
+          items={navItems}
+          activeKey={activeKey}
+          user={user}
+        />
+
+        <main
+          id="main-content"
+          tabIndex={-1}
+          className={cn(
+            'min-w-0 flex-1 focus:outline-none',
+            navItems.length > 0
+              ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10'
+              : 'pb-10',
+          )}
+        >
+          <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8">
+            {children}
+          </div>
+        </main>
+      </div>
+
+      <BottomNav items={navItems} activeKey={activeKey} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/shell/BottomNav.tsx b/projects/sanad/product/src/components/shell/BottomNav.tsx
new file mode 100644
index 0000000..bb6ed36
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/BottomNav.tsx
@@ -0,0 +1,106 @@
+'use client';
+
+import { useState } from 'react';
+import { Ellipsis } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import type { NavItem, NavItemKey } from '@/config/nav';
+import { Link, usePathname } from '@/i18n/navigation';
+import { cn } from '@/lib/cn';
+import { MoreSheet } from './MoreSheet';
+import { renderNavIcon, resolveActiveNavKey } from './SideNav';
+
+export type BottomNavProps = {
+  items: readonly NavItem[];
+  activeKey?: NavItemKey;
+};
+
+export function BottomNav({ items, activeKey }: BottomNavProps) {
+  const pathname = usePathname();
+  const t = useTranslations('nav');
+  const [moreOpen, setMoreOpen] = useState(false);
+
+  if (items.length === 0) {
+    return null;
+  }
+
+  const primaryItems = items.filter((item) => item.phonePrimary);
+  const moreItems = items.filter((item) => !item.phonePrimary);
+  const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);
+  const isMoreActive = moreItems.some((item) => item.key === resolvedActiveKey);
+
+  return (
+    <>
+      <nav
+        aria-label={t('primaryNavigation')}
+        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
+      >
+        <div className="mx-auto grid max-w-[1120px] auto-cols-fr grid-flow-col">
+          {primaryItems.map((item) => {
+            const isActive = item.key === resolvedActiveKey;
+            return (
+              <Link
+                key={item.key}
+                href={item.href}
+                aria-current={isActive ? 'page' : undefined}
+                className={cn(
+                  'flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-medium transition-colors duration-150',
+                  isActive
+                    ? 'text-primary'
+                    : 'text-muted hover:text-ink',
+                )}
+              >
+                <span
+                  className={cn(
+                    'inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
+                    isActive && 'bg-primary-soft',
+                  )}
+                >
+                  {renderNavIcon(item.icon, 'h-5 w-5')}
+                </span>
+                <span className="max-w-full truncate leading-tight">
+                  {t(`items.${item.key}`)}
+                </span>
+              </Link>
+            );
+          })}
+
+          {moreItems.length > 0 ? (
+            <button
+              type="button"
+              aria-expanded={moreOpen}
+              aria-haspopup="dialog"
+              onClick={() => setMoreOpen(true)}
+              className={cn(
+                'flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-xs font-medium transition-colors duration-150',
+                isMoreActive || moreOpen
+                  ? 'text-primary'
+                  : 'text-muted hover:text-ink',
+              )}
+            >
+              <span
+                className={cn(
+                  'inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
+                  (isMoreActive || moreOpen) && 'bg-primary-soft',
+                )}
+              >
+                <Ellipsis aria-hidden="true" className="h-5 w-5" />
+              </span>
+              <span className="max-w-full truncate leading-tight">
+                {t('more')}
+              </span>
+            </button>
+          ) : null}
+        </div>
+      </nav>
+
+      {moreItems.length > 0 ? (
+        <MoreSheet
+          open={moreOpen}
+          onClose={() => setMoreOpen(false)}
+          items={moreItems}
+          activeKey={resolvedActiveKey}
+        />
+      ) : null}
+    </>
+  );
+}
diff --git a/projects/sanad/product/src/components/shell/LanguageSwitch.tsx b/projects/sanad/product/src/components/shell/LanguageSwitch.tsx
new file mode 100644
index 0000000..e97eadb
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/LanguageSwitch.tsx
@@ -0,0 +1,88 @@
+'use client';
+
+import { Suspense } from 'react';
+import { Globe } from 'lucide-react';
+import { useSearchParams } from 'next/navigation';
+import { useLocale, useTranslations } from 'next-intl';
+import { Link, usePathname } from '@/i18n/navigation';
+import type { AppLocale } from '@/i18n/routing';
+import { cn } from '@/lib/cn';
+
+export type LanguageSwitchProps = {
+  className?: string;
+};
+
+const SWITCH_CLASSES =
+  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line bg-card px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary';
+
+function buildQueryObject(
+  searchParams: ReturnType<typeof useSearchParams>,
+): Record<string, string | string[]> | null {
+  const entries = Array.from(searchParams.entries());
+  if (entries.length === 0) {
+    return null;
+  }
+
+  const query: Record<string, string | string[]> = {};
+  for (const [key, value] of entries) {
+    const existing = query[key];
+    if (existing === undefined) {
+      query[key] = value;
+    } else if (Array.isArray(existing)) {
+      existing.push(value);
+    } else {
+      query[key] = [existing, value];
+    }
+  }
+  return query;
+}
+
+function LanguageSwitchWithQuery({ className }: LanguageSwitchProps) {
+  const locale = useLocale();
+  const pathname = usePathname();
+  const searchParams = useSearchParams();
+  const t = useTranslations('common');
+  const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';
+  const query = buildQueryObject(searchParams);
+
+  return (
+    <Link
+      href={query ? { pathname, query } : pathname}
+      locale={nextLocale}
+      hrefLang={nextLocale}
+      lang={nextLocale}
+      className={cn(SWITCH_CLASSES, className)}
+    >
+      <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
+      <span>{t('language.switchTo')}</span>
+    </Link>
+  );
+}
+
+function LanguageSwitchFallback({ className }: LanguageSwitchProps) {
+  const locale = useLocale();
+  const pathname = usePathname();
+  const t = useTranslations('common');
+  const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';
+
+  return (
+    <Link
+      href={pathname}
+      locale={nextLocale}
+      hrefLang={nextLocale}
+      lang={nextLocale}
+      className={cn(SWITCH_CLASSES, className)}
+    >
+      <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
+      <span>{t('language.switchTo')}</span>
+    </Link>
+  );
+}
+
+export function LanguageSwitch({ className }: LanguageSwitchProps) {
+  return (
+    <Suspense fallback={<LanguageSwitchFallback className={className} />}>
+      <LanguageSwitchWithQuery className={className} />
+    </Suspense>
+  );
+}
diff --git a/projects/sanad/product/src/components/shell/MoreSheet.tsx b/projects/sanad/product/src/components/shell/MoreSheet.tsx
new file mode 100644
index 0000000..b357799
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/MoreSheet.tsx
@@ -0,0 +1,67 @@
+'use client';
+
+import { ChevronRight } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Sheet } from '@/components/ui/sheet';
+import type { NavItem, NavItemKey } from '@/config/nav';
+import { Link } from '@/i18n/navigation';
+import { cn } from '@/lib/cn';
+import { renderNavIcon } from './SideNav';
+
+export type MoreSheetProps = {
+  open: boolean;
+  onClose: () => void;
+  items: readonly NavItem[];
+  activeKey: NavItemKey | null;
+};
+
+export function MoreSheet({
+  open,
+  onClose,
+  items,
+  activeKey,
+}: MoreSheetProps) {
+  const t = useTranslations('nav');
+
+  return (
+    <Sheet
+      open={open}
+      onClose={onClose}
+      title={t('moreTitle')}
+      description={t('moreDescription')}
+      side="bottom"
+    >
+      <nav aria-label={t('moreNavigation')}>
+        <ul className="flex flex-col gap-1">
+          {items.map((item) => {
+            const isActive = item.key === activeKey;
+            return (
+              <li key={item.key}>
+                <Link
+                  href={item.href}
+                  aria-current={isActive ? 'page' : undefined}
+                  onClick={onClose}
+                  className={cn(
+                    'flex min-h-12 items-center gap-3 rounded-control px-3 py-2 text-base font-medium transition-colors duration-150',
+                    isActive
+                      ? 'bg-primary-soft text-primary'
+                      : 'text-ink hover:bg-page hover:text-primary',
+                  )}
+                >
+                  {renderNavIcon(item.icon)}
+                  <span className="flex-1 truncate">
+                    {t(`items.${item.key}`)}
+                  </span>
+                  <ChevronRight
+                    aria-hidden="true"
+                    className="h-4 w-4 shrink-0 text-muted rtl:-scale-x-100"
+                  />
+                </Link>
+              </li>
+            );
+          })}
+        </ul>
+      </nav>
+    </Sheet>
+  );
+}
diff --git a/projects/sanad/product/src/components/shell/SideNav.tsx b/projects/sanad/product/src/components/shell/SideNav.tsx
new file mode 100644
index 0000000..04410c1
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/SideNav.tsx
@@ -0,0 +1,165 @@
+'use client';
+
+import type { ReactNode } from 'react';
+import {
+  Award,
+  Bookmark,
+  Compass,
+  GraduationCap,
+  House,
+  MessageSquare,
+  User,
+  Users,
+  Wrench,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import type { NavIconName, NavItem, NavItemKey } from '@/config/nav';
+import { Link, usePathname } from '@/i18n/navigation';
+import { cn } from '@/lib/cn';
+import { LanguageSwitch } from './LanguageSwitch';
+
+export type ShellUser = {
+  id?: string;
+  name: string;
+  email?: string;
+  role?: 'user' | 'reviewer' | 'admin';
+};
+
+export function renderNavIcon(icon: NavIconName, className?: string): ReactNode {
+  const iconClass = cn('h-5 w-5 shrink-0', className);
+  switch (icon) {
+    case 'house':
+      return <House aria-hidden="true" className={iconClass} />;
+    case 'compass':
+      return <Compass aria-hidden="true" className={iconClass} />;
+    case 'message-square':
+      return <MessageSquare aria-hidden="true" className={iconClass} />;
+    case 'wrench':
+      return <Wrench aria-hidden="true" className={iconClass} />;
+    case 'graduation-cap':
+      return <GraduationCap aria-hidden="true" className={iconClass} />;
+    case 'users':
+      return <Users aria-hidden="true" className={iconClass} />;
+    case 'award':
+      return <Award aria-hidden="true" className={iconClass} />;
+    case 'bookmark':
+      return <Bookmark aria-hidden="true" className={iconClass} />;
+    case 'user':
+      return <User aria-hidden="true" className={iconClass} />;
+  }
+}
+
+export function resolveActiveNavKey(
+  pathname: string,
+  items: readonly NavItem[],
+  explicitActiveKey?: NavItemKey,
+): NavItemKey | null {
+  if (explicitActiveKey) {
+    return explicitActiveKey;
+  }
+
+  for (const item of items) {
+    if (item.href === '/') {
+      if (pathname === '/') {
+        return item.key;
+      }
+      continue;
+    }
+
+    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
+      return item.key;
+    }
+  }
+
+  return null;
+}
+
+export type SideNavProps = {
+  brandName: string;
+  items: readonly NavItem[];
+  activeKey?: NavItemKey;
+  user?: ShellUser | null;
+};
+
+export function SideNav({ brandName, items, activeKey, user }: SideNavProps) {
+  const pathname = usePathname();
+  const t = useTranslations('nav');
+  const resolvedActiveKey = resolveActiveNavKey(pathname, items, activeKey);
+
+  return (
+    <div className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-e lg:border-line lg:bg-card">
+      <div className="sticky top-0 flex max-h-dvh flex-col">
+        <div className="flex min-h-16 shrink-0 items-center border-b border-line px-4">
+          <Link
+            href="/"
+            className="inline-flex min-h-11 items-center gap-2.5 rounded-control px-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
+          >
+            <span
+              aria-hidden="true"
+              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
+            >
+              {brandName.slice(0, 1)}
+            </span>
+            <span>{brandName}</span>
+          </Link>
+        </div>
+
+        {items.length > 0 ? (
+          <nav
+            aria-label={t('primaryNavigation')}
+            className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
+          >
+            <ul className="flex flex-col gap-1">
+              {items.map((item) => {
+                const isActive = item.key === resolvedActiveKey;
+                return (
+                  <li key={item.key}>
+                    <Link
+                      href={item.href}
+                      aria-current={isActive ? 'page' : undefined}
+                      className={cn(
+                        'flex min-h-11 items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150',
+                        isActive
+                          ? 'bg-primary-soft text-primary'
+                          : 'text-ink hover:bg-page hover:text-primary',
+                      )}
+                    >
+                      {renderNavIcon(item.icon)}
+                      <span className="truncate">
+                        {t(`items.${item.key}`)}
+                      </span>
+                    </Link>
+                  </li>
+                );
+              })}
+            </ul>
+          </nav>
+        ) : null}
+
+        <div className="flex shrink-0 flex-col gap-3 border-t border-line p-4">
+          {user ? (
+            <div className="flex items-center gap-2.5 rounded-control bg-page px-3 py-2 text-start">
+              <span
+                aria-hidden="true"
+                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
+              >
+                {user.name.slice(0, 1).toUpperCase()}
+              </span>
+              <div className="min-w-0 flex-1">
+                <p className="truncate text-sm font-medium text-ink">
+                  {user.name}
+                </p>
+                {user.email ? (
+                  <p className="truncate text-xs text-muted">
+                    <bdi dir="ltr">{user.email}</bdi>
+                  </p>
+                ) : null}
+              </div>
+            </div>
+          ) : null}
+          <LanguageSwitch className="w-full" />
+        </div>
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/shell/TestModeBanner.tsx b/projects/sanad/product/src/components/shell/TestModeBanner.tsx
new file mode 100644
index 0000000..05b3876
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/TestModeBanner.tsx
@@ -0,0 +1,36 @@
+import { TriangleAlert } from 'lucide-react';
+import { getTranslations } from 'next-intl/server';
+import { cn } from '@/lib/cn';
+import { getEnv } from '@/lib/env';
+
+export type TestModeBannerProps = {
+  forceShow?: boolean;
+  className?: string;
+};
+
+export async function TestModeBanner({
+  forceShow = false,
+  className,
+}: TestModeBannerProps) {
+  const isScripted = getEnv().AI_PROVIDER === 'scripted';
+  if (!forceShow && !isScripted) {
+    return null;
+  }
+
+  const t = await getTranslations('nav');
+
+  return (
+    <div
+      role="status"
+      className={cn(
+        'w-full border-b border-warning/30 bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-warning',
+        className,
+      )}
+    >
+      <div className="mx-auto flex max-w-[1120px] items-center justify-center gap-2">
+        <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
+        <span>{t('testModeBanner')}</span>
+      </div>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/shell/TopBar.tsx b/projects/sanad/product/src/components/shell/TopBar.tsx
new file mode 100644
index 0000000..1c5ddbc
--- /dev/null
+++ b/projects/sanad/product/src/components/shell/TopBar.tsx
@@ -0,0 +1,41 @@
+import { Link } from '@/i18n/navigation';
+import { LanguageSwitch } from './LanguageSwitch';
+import type { ShellUser } from './SideNav';
+
+export type TopBarProps = {
+  brandName: string;
+  user?: ShellUser | null;
+};
+
+export function TopBar({ brandName, user }: TopBarProps) {
+  return (
+    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm lg:hidden">
+      <div className="mx-auto flex min-h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-1.5">
+        <Link
+          href="/"
+          className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
+        >
+          <span
+            aria-hidden="true"
+            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
+          >
+            {brandName.slice(0, 1)}
+          </span>
+          <span>{brandName}</span>
+        </Link>
+
+        <div className="flex items-center gap-2">
+          {user ? (
+            <span
+              title={user.name}
+              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
+            >
+              {user.name.slice(0, 1).toUpperCase()}
+            </span>
+          ) : null}
+          <LanguageSwitch />
+        </div>
+      </div>
+    </header>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/accordion.tsx b/projects/sanad/product/src/components/ui/accordion.tsx
new file mode 100644
index 0000000..0e17760
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/accordion.tsx
@@ -0,0 +1,45 @@
+import type { ReactNode } from 'react';
+import { ChevronDown } from 'lucide-react';
+import { cn } from '@/lib/cn';
+
+export type AccordionItem = {
+  id: string;
+  title: string;
+  content: ReactNode;
+  defaultOpen?: boolean;
+};
+
+export type AccordionProps = {
+  items: readonly AccordionItem[];
+  name?: string;
+  className?: string;
+};
+
+export function Accordion({ items, name, className }: AccordionProps) {
+  return (
+    <div
+      className={cn(
+        'divide-y divide-line overflow-hidden rounded-card border border-line bg-card text-start',
+        className,
+      )}
+    >
+      {items.map((item) => (
+        <details
+          key={item.id}
+          name={name}
+          open={item.defaultOpen}
+          className="group"
+        >
+          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-base font-medium text-ink transition-colors duration-150 hover:bg-page [&::-webkit-details-marker]:hidden">
+            <span>{item.title}</span>
+            <ChevronDown
+              aria-hidden="true"
+              className="h-5 w-5 shrink-0 text-muted transition-transform duration-150 group-open:rotate-180"
+            />
+          </summary>
+          <div className="px-4 pb-4 text-sm text-muted">{item.content}</div>
+        </details>
+      ))}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/badge.tsx b/projects/sanad/product/src/components/ui/badge.tsx
new file mode 100644
index 0000000..9769752
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/badge.tsx
@@ -0,0 +1,52 @@
+import type { ReactNode } from 'react';
+import { cn } from '@/lib/cn';
+
+export type BadgeTone =
+  | 'neutral'
+  | 'primary'
+  | 'action'
+  | 'success'
+  | 'warning'
+  | 'danger'
+  | 'info';
+
+const TONE_CLASSES: Record<BadgeTone, string> = {
+  neutral: 'border-line bg-page text-ink',
+  primary: 'border-primary/25 bg-primary-soft text-primary',
+  action: 'border-action/25 bg-action-soft text-action-hover',
+  success: 'border-success/25 bg-success-soft text-success',
+  warning: 'border-warning/30 bg-warning-soft text-warning',
+  danger: 'border-danger/25 bg-danger-soft text-danger',
+  info: 'border-info/25 bg-info-soft text-info',
+};
+
+export type BadgeProps = {
+  tone?: BadgeTone;
+  icon?: ReactNode;
+  children: ReactNode;
+  className?: string;
+};
+
+export function Badge({
+  tone = 'neutral',
+  icon,
+  children,
+  className,
+}: BadgeProps) {
+  return (
+    <span
+      className={cn(
+        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
+        TONE_CLASSES[tone],
+        className,
+      )}
+    >
+      {icon ? (
+        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
+          {icon}
+        </span>
+      ) : null}
+      <span>{children}</span>
+    </span>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/button.tsx b/projects/sanad/product/src/components/ui/button.tsx
new file mode 100644
index 0000000..38574b1
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/button.tsx
@@ -0,0 +1,103 @@
+import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
+import { LoaderCircle } from 'lucide-react';
+import { cn } from '@/lib/cn';
+
+export type ButtonVariant =
+  | 'action'
+  | 'primary'
+  | 'secondary'
+  | 'quiet'
+  | 'danger';
+
+export type ButtonSize = 'md' | 'lg';
+
+const VARIANT_CLASSES: Record<ButtonVariant, string> = {
+  action:
+    'border-transparent bg-action text-on-solid hover:bg-action-hover disabled:bg-action/50',
+  primary:
+    'border-transparent bg-primary text-on-solid hover:bg-primary-hover disabled:bg-primary/50',
+  secondary:
+    'border-line bg-card text-ink hover:border-primary hover:bg-primary-soft hover:text-primary disabled:opacity-50',
+  quiet:
+    'border-transparent bg-transparent text-ink hover:bg-primary-soft hover:text-primary disabled:opacity-50',
+  danger:
+    'border-transparent bg-danger text-on-solid hover:bg-danger-hover disabled:bg-danger/50',
+};
+
+const SIZE_CLASSES: Record<ButtonSize, string> = {
+  md: 'min-h-11 px-4 py-2 text-sm',
+  lg: 'min-h-[52px] px-5 py-3 text-base',
+};
+
+export function getButtonClasses({
+  variant = 'primary',
+  size = 'md',
+  fullWidth = false,
+  className,
+}: {
+  variant?: ButtonVariant;
+  size?: ButtonSize;
+  fullWidth?: boolean;
+  className?: string;
+}): string {
+  return cn(
+    'relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border font-medium transition-colors duration-150 select-none disabled:cursor-not-allowed',
+    VARIANT_CLASSES[variant],
+    SIZE_CLASSES[size],
+    fullWidth && 'w-full',
+    className,
+  );
+}
+
+export type ButtonProps = Omit<
+  ButtonHTMLAttributes<HTMLButtonElement>,
+  'children'
+> & {
+  variant?: ButtonVariant;
+  size?: ButtonSize;
+  loading?: boolean;
+  fullWidth?: boolean;
+  children: ReactNode;
+  ref?: Ref<HTMLButtonElement>;
+};
+
+export function Button({
+  variant = 'primary',
+  size = 'md',
+  loading = false,
+  fullWidth = false,
+  type = 'button',
+  disabled,
+  className,
+  children,
+  ref,
+  ...props
+}: ButtonProps) {
+  return (
+    <button
+      ref={ref}
+      type={type}
+      disabled={disabled || loading}
+      aria-busy={loading || undefined}
+      className={getButtonClasses({ variant, size, fullWidth, className })}
+      {...props}
+    >
+      <span
+        className={cn(
+          'inline-flex items-center justify-center gap-2',
+          loading && 'opacity-0',
+        )}
+      >
+        {children}
+      </span>
+      {loading ? (
+        <span
+          aria-hidden="true"
+          className="absolute inset-0 inline-flex items-center justify-center"
+        >
+          <LoaderCircle className="h-5 w-5 animate-spin" />
+        </span>
+      ) : null}
+    </button>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/card.tsx b/projects/sanad/product/src/components/ui/card.tsx
new file mode 100644
index 0000000..52015be
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/card.tsx
@@ -0,0 +1,95 @@
+import type { HTMLAttributes, ReactNode } from 'react';
+import { cn } from '@/lib/cn';
+
+export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
+
+const PADDING_CLASSES: Record<CardPadding, string> = {
+  none: 'p-0',
+  sm: 'p-4',
+  md: 'p-5',
+  lg: 'p-6',
+};
+
+export type CardProps = HTMLAttributes<HTMLElement> & {
+  as?: 'div' | 'section' | 'article';
+  padding?: CardPadding;
+  interactive?: boolean;
+  children: ReactNode;
+};
+
+export function Card({
+  as: Component = 'div',
+  padding = 'md',
+  interactive = false,
+  className,
+  children,
+  ...props
+}: CardProps) {
+  return (
+    <Component
+      className={cn(
+        'rounded-card border border-line bg-card text-start text-ink',
+        PADDING_CLASSES[padding],
+        interactive && 'transition-colors duration-150 hover:border-primary',
+        className,
+      )}
+      {...props}
+    >
+      {children}
+    </Component>
+  );
+}
+
+export type CardHeaderProps = HTMLAttributes<HTMLDivElement> & {
+  children: ReactNode;
+};
+
+export function CardHeader({
+  className,
+  children,
+  ...props
+}: CardHeaderProps) {
+  return (
+    <div className={cn('flex flex-col gap-1', className)} {...props}>
+      {children}
+    </div>
+  );
+}
+
+export type CardContentProps = HTMLAttributes<HTMLDivElement> & {
+  children: ReactNode;
+};
+
+export function CardContent({
+  className,
+  children,
+  ...props
+}: CardContentProps) {
+  return (
+    <div className={cn('mt-3', className)} {...props}>
+      {children}
+    </div>
+  );
+}
+
+export type CardFooterProps = HTMLAttributes<HTMLDivElement> & {
+  children: ReactNode;
+};
+
+export function CardFooter({
+  className,
+  children,
+  ...props
+}: CardFooterProps) {
+  return (
+    <div
+      className={cn(
+        'mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4',
+        className,
+      )}
+      {...props}
+    >
+      {children}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/checkbox.tsx b/projects/sanad/product/src/components/ui/checkbox.tsx
new file mode 100644
index 0000000..3449733
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/checkbox.tsx
@@ -0,0 +1,94 @@
+'use client';
+
+import { useId, type InputHTMLAttributes, type Ref } from 'react';
+import { Check, CircleAlert } from 'lucide-react';
+import { cn } from '@/lib/cn';
+
+export type CheckboxProps = Omit<
+  InputHTMLAttributes<HTMLInputElement>,
+  'type'
+> & {
+  label: string;
+  description?: string;
+  error?: string;
+  ref?: Ref<HTMLInputElement>;
+};
+
+export function Checkbox({
+  id,
+  label,
+  description,
+  error,
+  disabled,
+  className,
+  ref,
+  'aria-describedby': ariaDescribedBy,
+  ...props
+}: CheckboxProps) {
+  const generatedId = useId();
+  const inputId = id ?? generatedId;
+  const descriptionId = description ? `${inputId}-desc` : undefined;
+  const errorId = error ? `${inputId}-error` : undefined;
+  const describedBy =
+    [errorId, descriptionId, ariaDescribedBy].filter(Boolean).join(' ') ||
+    undefined;
+
+  return (
+    <div className={cn('flex flex-col gap-1 text-start', className)}>
+      <label
+        htmlFor={inputId}
+        className={cn(
+          'group relative flex min-h-11 items-start gap-3 rounded-control px-1 py-2 transition-colors duration-150',
+          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
+        )}
+      >
+        <input
+          ref={ref}
+          id={inputId}
+          type="checkbox"
+          disabled={disabled}
+          aria-describedby={describedBy}
+          aria-invalid={error ? true : undefined}
+          className="peer sr-only"
+          {...props}
+        />
+        <span
+          aria-hidden="true"
+          className={cn(
+            'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border bg-card text-on-solid transition-colors duration-150',
+            error ? 'border-danger' : 'border-line group-hover:border-primary',
+            'peer-checked:border-primary peer-checked:bg-primary',
+            'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary',
+            '[&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100',
+          )}
+        >
+          <Check className="h-3.5 w-3.5 stroke-[2.75] transition-opacity duration-150" />
+        </span>
+        <span className="flex flex-col gap-0.5">
+          <span className="text-base font-medium leading-snug text-ink">
+            {label}
+          </span>
+          {description ? (
+            <span id={descriptionId} className="text-sm text-muted">
+              {description}
+            </span>
+          ) : null}
+        </span>
+      </label>
+
+      {error ? (
+        <p
+          id={errorId}
+          role="alert"
+          className="flex items-start gap-1.5 ps-8 text-sm text-danger"
+        >
+          <CircleAlert
+            aria-hidden="true"
+            className="mt-0.5 h-4 w-4 shrink-0"
+          />
+          <span>{error}</span>
+        </p>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/confidence.tsx b/projects/sanad/product/src/components/ui/confidence.tsx
new file mode 100644
index 0000000..41eb528
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/confidence.tsx
@@ -0,0 +1,71 @@
+'use client';
+
+import type { ReactNode } from 'react';
+import {
+  BadgeCheck,
+  Check,
+  CircleAlert,
+  CircleCheck,
+  Info,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import {
+  clampConfidence,
+  getConfidenceBand,
+  type ConfidenceBand,
+} from '@/lib/trust';
+import { Badge, type BadgeTone } from './badge';
+
+const BAND_TONES: Record<ConfidenceBand, BadgeTone> = {
+  unsure: 'warning',
+  likely: 'info',
+  veryLikely: 'primary',
+  nearCertain: 'success',
+};
+
+function renderBandIcon(band: ConfidenceBand): ReactNode {
+  switch (band) {
+    case 'unsure':
+      return <CircleAlert className="h-3.5 w-3.5" />;
+    case 'likely':
+      return <Info className="h-3.5 w-3.5" />;
+    case 'veryLikely':
+      return <CircleCheck className="h-3.5 w-3.5" />;
+    case 'nearCertain':
+      return <BadgeCheck className="h-3.5 w-3.5" />;
+  }
+}
+
+export type ConfidenceProps = {
+  value: number;
+  confirmed?: boolean;
+  className?: string;
+};
+
+export function Confidence({
+  value,
+  confirmed = false,
+  className,
+}: ConfidenceProps) {
+  const t = useTranslations('ui');
+  const score = clampConfidence(value);
+  const band = getConfidenceBand(score);
+
+  return (
+    <span className={cn('inline-flex flex-wrap items-center gap-2', className)}>
+      <Badge tone={BAND_TONES[band]} icon={renderBandIcon(band)}>
+        <span>{t(`confidence.${band}`)}</span>
+        <span aria-hidden="true">·</span>
+        <bdi dir="ltr" className="font-mono">
+          {score}%
+        </bdi>
+      </Badge>
+      {confirmed ? (
+        <Badge tone="success" icon={<Check className="h-3.5 w-3.5" />}>
+          {t('confidence.confirmed')}
+        </Badge>
+      ) : null}
+    </span>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/confirm-dialog.tsx b/projects/sanad/product/src/components/ui/confirm-dialog.tsx
new file mode 100644
index 0000000..968b0a2
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/confirm-dialog.tsx
@@ -0,0 +1,57 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import { Button } from './button';
+import { Dialog } from './dialog';
+
+export type ConfirmDialogProps = {
+  open: boolean;
+  onClose: () => void;
+  onConfirm: () => void | Promise<void>;
+  title: string;
+  description: string;
+  confirmLabel?: string;
+  cancelLabel?: string;
+  variant?: 'primary' | 'action' | 'danger';
+  loading?: boolean;
+};
+
+export function ConfirmDialog({
+  open,
+  onClose,
+  onConfirm,
+  title,
+  description,
+  confirmLabel,
+  cancelLabel,
+  variant = 'danger',
+  loading = false,
+}: ConfirmDialogProps) {
+  const t = useTranslations('ui');
+
+  return (
+    <Dialog
+      open={open}
+      onClose={loading ? () => {} : onClose}
+      title={title}
+      size="sm"
+      closeOnBackdropClick={!loading}
+      footer={
+        <>
+          <Button variant="secondary" onClick={onClose} disabled={loading}>
+            {cancelLabel ?? t('actions.cancel')}
+          </Button>
+          <Button
+            variant={variant}
+            loading={loading}
+            onClick={() => void onConfirm()}
+          >
+            {confirmLabel ?? t('actions.confirm')}
+          </Button>
+        </>
+      }
+    >
+      <p className="text-base text-muted">{description}</p>
+    </Dialog>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/dialog.tsx b/projects/sanad/product/src/components/ui/dialog.tsx
new file mode 100644
index 0000000..4042949
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/dialog.tsx
@@ -0,0 +1,205 @@
+'use client';
+
+import {
+  useEffect,
+  useId,
+  useRef,
+  type KeyboardEvent,
+  type MouseEvent,
+  type ReactNode,
+} from 'react';
+import { X } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+import { IconButton } from './icon-button';
+
+const FOCUSABLE_SELECTOR = [
+  'a[href]',
+  'area[href]',
+  'button:not([disabled])',
+  'input:not([disabled]):not([type="hidden"])',
+  'select:not([disabled])',
+  'textarea:not([disabled])',
+  '[tabindex]:not([tabindex="-1"])',
+].join(', ');
+
+export function getFocusableElements(container: HTMLElement): HTMLElement[] {
+  return Array.from(
+    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
+  ).filter((el) => el.getClientRects().length > 0);
+}
+
+export function trapFocusOnTab(
+  event: KeyboardEvent<HTMLDialogElement>,
+  dialog: HTMLDialogElement | null,
+): void {
+  if (event.key !== 'Tab' || !dialog) {
+    return;
+  }
+
+  const focusables = getFocusableElements(dialog);
+  if (focusables.length === 0) {
+    event.preventDefault();
+    dialog.focus();
+    return;
+  }
+
+  const first = focusables[0];
+  const last = focusables[focusables.length - 1];
+  const active = document.activeElement;
+
+  if (!first || !last) {
+    return;
+  }
+
+  if (event.shiftKey) {
+    if (active === first || !dialog.contains(active)) {
+      event.preventDefault();
+      last.focus();
+    }
+  } else if (active === last || !dialog.contains(active)) {
+    event.preventDefault();
+    first.focus();
+  }
+}
+
+export type DialogSize = 'sm' | 'md' | 'lg';
+
+const SIZE_CLASSES: Record<DialogSize, string> = {
+  sm: 'max-w-md',
+  md: 'max-w-lg',
+  lg: 'max-w-2xl',
+};
+
+export type DialogProps = {
+  open: boolean;
+  onClose: () => void;
+  title: string;
+  description?: string;
+  size?: DialogSize;
+  closeOnBackdropClick?: boolean;
+  footer?: ReactNode;
+  children: ReactNode;
+  className?: string;
+};
+
+export function Dialog({
+  open,
+  onClose,
+  title,
+  description,
+  size = 'md',
+  closeOnBackdropClick = true,
+  footer,
+  children,
+  className,
+}: DialogProps) {
+  const dialogRef = useRef<HTMLDialogElement | null>(null);
+  const openerRef = useRef<HTMLElement | null>(null);
+  const titleId = useId();
+  const descriptionId = useId();
+  const t = useTranslations('ui');
+
+  useEffect(() => {
+    const dialog = dialogRef.current;
+    if (!dialog) {
+      return;
+    }
+
+    if (open) {
+      if (!dialog.open) {
+        openerRef.current =
+          document.activeElement instanceof HTMLElement
+            ? document.activeElement
+            : null;
+        dialog.showModal();
+        const focusables = getFocusableElements(dialog);
+        const firstFocusable = focusables[0];
+        if (firstFocusable) {
+          firstFocusable.focus();
+        } else {
+          dialog.focus();
+        }
+      }
+    } else {
+      if (dialog.open) {
+        dialog.close();
+      }
+      const opener = openerRef.current;
+      openerRef.current = null;
+      if (opener && opener.isConnected) {
+        opener.focus();
+      }
+    }
+  }, [open]);
+
+  useEffect(() => {
+    const dialog = dialogRef.current;
+    return () => {
+      if (dialog?.open) {
+        dialog.close();
+      }
+    };
+  }, []);
+
+  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
+    if (closeOnBackdropClick && event.target === dialogRef.current) {
+      onClose();
+    }
+  };
+
+  return (
+    <dialog
+      ref={dialogRef}
+      tabIndex={-1}
+      aria-labelledby={titleId}
+      aria-describedby={description ? descriptionId : undefined}
+      onCancel={(event) => {
+        event.preventDefault();
+        onClose();
+      }}
+      onClose={() => {
+        if (open) {
+          onClose();
+        }
+      }}
+      onClick={handleBackdropClick}
+      onKeyDown={(event) => trapFocusOnTab(event, dialogRef.current)}
+      className={cn(
+        'm-auto w-[calc(100%-2rem)] overflow-hidden rounded-card border border-line bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]',
+        SIZE_CLASSES[size],
+        className,
+      )}
+    >
+      <div className="flex max-h-[85dvh] flex-col">
+        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
+          <div className="min-w-0 flex-1">
+            <h2 id={titleId} className="text-lg font-semibold text-ink">
+              {title}
+            </h2>
+            {description ? (
+              <p id={descriptionId} className="mt-1 text-sm text-muted">
+                {description}
+              </p>
+            ) : null}
+          </div>
+          <IconButton
+            label={t('actions.close')}
+            variant="quiet"
+            onClick={onClose}
+          >
+            <X className="h-5 w-5" />
+          </IconButton>
+        </div>
+
+        <div className="overflow-y-auto px-5 py-4">{children}</div>
+
+        {footer ? (
+          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-page px-5 py-3">
+            {footer}
+          </div>
+        ) : null}
+      </div>
+    </dialog>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/empty-state.tsx b/projects/sanad/product/src/components/ui/empty-state.tsx
new file mode 100644
index 0000000..03381f9
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/empty-state.tsx
@@ -0,0 +1,37 @@
+import type { ReactNode } from 'react';
+import { cn } from '@/lib/cn';
+
+export type EmptyStateProps = {
+  icon: ReactNode;
+  title: string;
+  text: string;
+  action?: ReactNode;
+  className?: string;
+};
+
+export function EmptyState({
+  icon,
+  title,
+  text,
+  action,
+  className,
+}: EmptyStateProps) {
+  return (
+    <div
+      className={cn(
+        'flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-card px-6 py-10 text-center',
+        className,
+      )}
+    >
+      <div
+        aria-hidden="true"
+        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary"
+      >
+        {icon}
+      </div>
+      <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
+      <p className="mt-1.5 max-w-[46ch] text-sm text-muted">{text}</p>
+      {action ? <div className="mt-5">{action}</div> : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/components/ui/field.tsx b/projects/sanad/product/src/components/ui/field.tsx
new file mode 100644
index 0000000..ad91158
--- /dev/null
+++ b/projects/sanad/product/src/components/ui/field.tsx
@@ -0,0 +1,95 @@
+'use client';
+
+import { createContext, useContext, useId, type ReactNode } from 'react';
+import { CircleAlert } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { cn } from '@/lib/cn';
+
+export type FieldControlProps = {
+  id: string;
+  describedBy?: string;
+  invalid: boolean;
+  required: boolean;
+};
+
+const FieldContext = createContext<FieldControlProps | null>(null);
+
+export function useFieldContext(): FieldControlProps | null {
+  return useContext(FieldContext);
+}
+
+export type FieldProps = {
+  id?: string;
+  label: string;
+  hint?: string;
+  error?: string;
````
