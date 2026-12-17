# What git recorded, round 5

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a248bec`

## Files changed by this task so far

```
 projects/sanad/product/messages/ar/claims.json                            |   17 +
 projects/sanad/product/messages/ar/expert.json                            |  123 +++
 projects/sanad/product/messages/en/claims.json                            |   17 +
 projects/sanad/product/messages/en/expert.json                            |  123 +++
 projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx        |   70 ++
 projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx             |   52 ++
 projects/sanad/product/src/app/api/conversations/[id]/messages/route.ts   |    3 +
 projects/sanad/product/src/app/api/conversations/[id]/project/route.ts    |    3 +
 projects/sanad/product/src/app/api/conversations/[id]/retry/route.ts      |    3 +
 projects/sanad/product/src/app/api/conversations/[id]/route.ts            |    9 +
 projects/sanad/product/src/app/api/conversations/route.ts                 |    7 +
 projects/sanad/product/src/app/api/voice/speak/route.ts                   |    3 +
 projects/sanad/product/src/app/api/voice/transcribe/route.ts              |    3 +
 projects/sanad/product/src/config/nav.ts                                  |    2 +-
 projects/sanad/product/src/modules/claims/scan.ts                         | 1245 ++++++++++++++++++++++++++
 projects/sanad/product/src/modules/claims/units.ts                        | 1009 +++++++++++++++++++++
 projects/sanad/product/src/modules/expert/components/AnswerCard.tsx       |  365 ++++++++
 projects/sanad/product/src/modules/expert/components/Composer.tsx         |  490 ++++++++++
 projects/sanad/product/src/modules/expert/components/ConversationList.tsx |  188 ++++
 projects/sanad/product/src/modules/expert/components/ExpertWorkspace.tsx  |  610 +++++++++++++
 projects/sanad/product/src/modules/expert/components/MessageList.tsx      |  155 ++++
 projects/sanad/product/src/modules/expert/components/SpeakButton.tsx      |  333 +++++++
 projects/sanad/product/src/modules/expert/components/VoiceButton.tsx      |  459 ++++++++++
 projects/sanad/product/src/modules/expert/http.ts                         |  245 +++++
 projects/sanad/product/src/modules/expert/jobs.ts                         |   18 +-
 projects/sanad/product/src/modules/expert/prompts.ts                      |  244 +++++
 projects/sanad/product/src/modules/expert/service.ts                      | 1768 +++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/expert/types.ts                        |  302 +++++++
 projects/sanad/product/src/modules/expert/user-data.ts                    |    9 +-
 projects/sanad/product/tests/e2e/expert.spec.ts                           |  168 ++++
 projects/sanad/product/tests/fixtures/ai/expert.answer.json               |   37 +
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts      |   78 +-
 projects/sanad/product/tests/unit/claims/scan.test.ts                     |  329 +++++++
 projects/sanad/product/tests/unit/claims/units.test.ts                    |   92 ++
 projects/sanad/product/tests/unit/expert/http.test.ts                     |  311 +++++++
 projects/sanad/product/tests/unit/expert/service.test.ts                  |  882 ++++++++++++++++++
 36 files changed, 9767 insertions(+), 5 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/messages/ar/claims.json b/projects/sanad/product/messages/ar/claims.json
new file mode 100644
index 0000000..1e96cbc
--- /dev/null
+++ b/projects/sanad/product/messages/ar/claims.json
@@ -0,0 +1,17 @@
+{
+  "checkManual": "راجع الدليل",
+  "checkManualSpoken": "راجع الدليل",
+  "checkManualExplain": "أُخفي هذا الرقم لأنه لم يُتحقق منه من دليل رسمي أو من قياس أدخلته أنت. راجع دليل الشركة المصنّعة أو لوحة البيانات على الجهاز قبل استخدام أي قيمة.",
+  "checkManualButtonLabel": "لماذا أُخفيت هذه القيمة؟ راجع الدليل.",
+  "kinds": {
+    "torque": "عزم الشد",
+    "pressure": "الضغط",
+    "electrical": "كهرباء",
+    "fastener": "برغي أو سن",
+    "clearance": "خلوص أو تآكل",
+    "pipe": "قياس أنبوب",
+    "fluid": "كمية سائل",
+    "chemical": "جرعة كيميائية",
+    "temperature": "درجة حرارة"
+  }
+}
diff --git a/projects/sanad/product/messages/ar/expert.json b/projects/sanad/product/messages/ar/expert.json
new file mode 100644
index 0000000..7b0bb54
--- /dev/null
+++ b/projects/sanad/product/messages/ar/expert.json
@@ -0,0 +1,123 @@
+{
+  "page": {
+    "eyebrow": "الخبير الذكي",
+    "title": "اسأل الخبير العملي",
+    "description": "اكتب أو تحدّث أو أرسل صوراً أو مستندات أو مقاطع فيديو قصيرة. يتحقق الخبير أولاً مما أمامك ويطلب التفاصيل الناقصة بدلاً من التخمين.",
+    "backToList": "جميع المحادثات",
+    "newConversation": "محادثة جديدة",
+    "openConversations": "المحادثات",
+    "linkedProject": "المشروع المرتبط: {title}",
+    "openProject": "افتح المشروع"
+  },
+  "list": {
+    "heading": "المحادثات",
+    "emptyTitle": "لا توجد محادثات بعد",
+    "emptyText": "ابدأ بكتابة سؤالك أدناه أو بإرفاق صورة لما تعمل عليه.",
+    "untitled": "محادثة بدون عنوان",
+    "messagesCount": "{count, plural, =0 {لا توجد رسائل} one {رسالة واحدة} two {رسالتان} few {# رسائل} many {# رسالة} other {# رسالة}}",
+    "deleteLabel": "حذف المحادثة {title}",
+    "deleteTitle": "حذف هذه المحادثة؟",
+    "deleteDescription": "سيُحذف سجل الرسائل في هذه المحادثة نهائياً. تبقى الصور المحفوظة سابقاً داخل مشاريعك دون تغيير.",
+    "deleteConfirm": "حذف المحادثة",
+    "deleteFailed": "تعذّر حذف المحادثة. يرجى المحاولة مرة أخرى."
+  },
+  "welcome": {
+    "title": "ما الذي تعمل عليه؟",
+    "description": "أرسل صورة واضحة أو مقطع فيديو قصيراً أو صفحة من الدليل أو صف ما حدث. تُفحص كل إجابة للتأكد من عدم تخمين أي مواصفات غير موثّقة.",
+    "starterHeading": "أمثلة لأسئلة يمكنك طرحها",
+    "starter1": "سيفون حوض المطبخ يسرّب الماء من الأسفل عند فتح الحنفية.",
+    "starter2": "الغسالة تتوقف قبل العصر وتعرض رمز خطأ على الشاشة.",
+    "starter3": "ساعدني في التعرف على هذه القطعة من الصورة قبل شراء بديل."
+  },
+  "messages": {
+    "listLabel": "رسائل المحادثة",
+    "you": "أنت",
+    "expert": "الخبير الذكي",
+    "attachedFiles": "الملفات المرفقة",
+    "emptyThread": "أرسل أول رسالة أو صورة أدناه للبدء."
+  },
+  "answer": {
+    "nextStep": "الخطوة التالية",
+    "identifiedHeading": "ما يبدو عليه الشيء",
+    "askForHeading": "تفاصيل مفيدة لإرسالها الآن",
+    "sendPhoto": "التقط أو ارفع صورة",
+    "sendMeasurement": "أدخل قياساً",
+    "sendText": "أجب عن هذا",
+    "followUpsHeading": "أسئلة متابعة مقترحة",
+    "makeProjectHeading": "تابع هذا العمل كمشروع",
+    "makeProjectDescription": "أنشئ مشروعاً يحتفظ بالصور وسياق هذه المحادثة.",
+    "makeProjectButton": "حوّله إلى مشروع",
+    "creatingProject": "جارٍ إنشاء المشروع...",
+    "projectCreated": "تم إنشاء المشروع وربطه بهذه المحادثة.",
+    "projectCreateError": "تعذّر إنشاء المشروع الآن. يرجى المحاولة مرة أخرى.",
+    "openLinkedProject": "افتح المشروع المرتبط",
+    "rewrittenNote": "أُزيلت أرقام غير موثّقة أثناء مراجعة الإجابة.",
+    "maskedNote": "أُخفيت بعض الأرقام غير الموثّقة حتى تراجعها في الدليل الرسمي."
+  },
+  "safety": {
+    "stopTitle": "توقّف فوراً",
+    "noticeTitle": "ملاحظة سلامة"
+  },
+  "waiting": {
+    "queued": "جارٍ تجهيز الإجابة...",
+    "lookingAtFiles": "جارٍ فحص صورك وملفاتك...",
+    "readingHistory": "جارٍ مراجعة المحادثة...",
+    "thinking": "جارٍ التفكير في سؤالك...",
+    "checkingAnswer": "جارٍ مراجعة الإجابة للسلامة والمواصفات...",
+    "done": "الإجابة جاهزة.",
+    "detail": "يمكنك إعادة تحميل الصفحة أو مغادرتها — ستبقى إجابتك محفوظة هنا."
+  },
+  "failed": {
+    "title": "تعذّر إكمال الإجابة",
+    "fallback": "حدث خطأ أثناء تجهيز الإجابة. رسالتك محفوظة — حاول مرة أخرى.",
+    "retry": "حاول مرة أخرى",
+    "retrying": "جارٍ إعادة المحاولة..."
+  },
+  "composer": {
+    "label": "رسالتك",
+    "placeholder": "صف المشكلة أو رقم الطراز أو ما تراه أمامك...",
+    "send": "إرسال",
+    "sending": "جارٍ الإرسال...",
+    "attachFiles": "إرفاق ملفات",
+    "hideFiles": "إخفاء المرفقات",
+    "filesLimit": "حتى {max} ملفات لكل رسالة ({count}/{max} مرفق).",
+    "maxFilesReached": "يمكنك إرفاق {max} ملفات كحد أقصى في الرسالة الواحدة.",
+    "charCount": "{count} / {max}",
+    "sendError": "تعذّر إرسال رسالتك. يرجى المحاولة مرة أخرى.",
+    "measurementTitle": "إضافة قياس: {what}",
+    "measurementValueLabel": "القيمة",
+    "measurementValuePlaceholder": "مثال: 13",
+    "measurementUnitLabel": "الوحدة",
+    "measurementAdd": "أضف إلى الرسالة",
+    "measurementCancel": "إلغاء",
+    "measurementInvalid": "أدخل رقماً صالحاً قبل إضافة القياس.",
+    "photoPromptNotice": "التقط أو ارفع صورة من أجل: {what}"
+  },
+  "aiUnavailable": {
+    "title": "الخبير الذكي غير متاح حالياً",
+    "noKey": "الخبير الذكي غير مهيأ بعد. أضف مفتاح Gemini API في إعدادات البيئة لتفعيل الإجابات.",
+    "budgetReached": "تم الوصول إلى الحد اليومي للإنفاق على الذكاء الاصطناعي. سيعود الخبير للعمل عند تجدد الحد اليومي."
+  },
+  "voice": {
+    "record": "تحدّث",
+    "stopRecording": "إيقاف التسجيل",
+    "recording": "جارٍ التسجيل...",
+    "transcribing": "جارٍ تحويل الصوت إلى نص...",
+    "timer": "{elapsed} / {max}",
+    "levelLabel": "مستوى الميكروفون",
+    "unsupported": "تسجيل الصوت غير مدعوم في هذا المتصفح.",
+    "permissionDeniedTitle": "تم حظر الوصول إلى الميكروفون",
+    "permissionDenied": "اسمح بالوصول إلى الميكروفون لهذا الموقع من شريط العنوان أو إعدادات الموقع في المتصفح ثم حاول مرة أخرى.",
+    "recordError": "تعذّر تسجيل الصوت. تحقّق من الميكروفون وحاول مرة أخرى.",
+    "transcribeError": "تعذّر تحويل التسجيل إلى نص. يمكنك كتابة رسالتك بدلاً من ذلك.",
+    "emptyTranscript": "لم يُلتقط كلام واضح في التسجيل. حاول التحدث بصوت أوضح بالقرب من الميكروفون."
+  },
+  "speak": {
+    "readAloud": "اقرأ بصوت عالٍ",
+    "pause": "إيقاف مؤقت",
+    "resume": "متابعة",
+    "stop": "إيقاف",
+    "loading": "جارٍ تجهيز الصوت...",
+    "error": "تعذّر تشغيل الصوت الآن."
+  }
+}
diff --git a/projects/sanad/product/messages/en/claims.json b/projects/sanad/product/messages/en/claims.json
new file mode 100644
index 0000000..6329952
--- /dev/null
+++ b/projects/sanad/product/messages/en/claims.json
@@ -0,0 +1,17 @@
+{
+  "checkManual": "check the manual",
+  "checkManualSpoken": "check the manual",
+  "checkManualExplain": "This number was hidden because it was not verified against an official manual or a measurement you gave. Check the manufacturer manual or the rating label on the product before using a value.",
+  "checkManualButtonLabel": "Why was this value hidden? Check the manual.",
+  "kinds": {
+    "torque": "Torque",
+    "pressure": "Pressure",
+    "electrical": "Electrical",
+    "fastener": "Fastener or thread",
+    "clearance": "Clearance or wear",
+    "pipe": "Pipe size",
+    "fluid": "Fluid amount",
+    "chemical": "Chemical dose",
+    "temperature": "Temperature"
+  }
+}
diff --git a/projects/sanad/product/messages/en/expert.json b/projects/sanad/product/messages/en/expert.json
new file mode 100644
index 0000000..568d7ac
--- /dev/null
+++ b/projects/sanad/product/messages/en/expert.json
@@ -0,0 +1,123 @@
+{
+  "page": {
+    "eyebrow": "AI expert",
+    "title": "Ask the practical expert",
+    "description": "Type, speak, or share photos, documents, or short videos. The expert identifies what you have first and asks for missing details instead of guessing.",
+    "backToList": "All conversations",
+    "newConversation": "New conversation",
+    "openConversations": "Conversations",
+    "linkedProject": "Linked project: {title}",
+    "openProject": "Open project"
+  },
+  "list": {
+    "heading": "Conversations",
+    "emptyTitle": "No conversations yet",
+    "emptyText": "Start by asking a question below or attaching a photo of what you are working on.",
+    "untitled": "Untitled conversation",
+    "messagesCount": "{count, plural, =0 {No messages} one {1 message} other {# messages}}",
+    "deleteLabel": "Delete conversation {title}",
+    "deleteTitle": "Delete this conversation?",
+    "deleteDescription": "This permanently removes the messages in this conversation. Photos already saved in a project stay in that project.",
+    "deleteConfirm": "Delete conversation",
+    "deleteFailed": "Could not delete the conversation. Please try again."
+  },
+  "welcome": {
+    "title": "What are you working on?",
+    "description": "Send a clear photo, a short video, a manual page, or describe what happened. Every answer is checked so unverified specifications are never guessed.",
+    "starterHeading": "Example questions",
+    "starter1": "My kitchen sink trap is leaking underneath when the tap runs.",
+    "starter2": "My washing machine stops before spinning and shows an error code.",
+    "starter3": "Help me identify this part from a photo before I buy a replacement."
+  },
+  "messages": {
+    "listLabel": "Conversation messages",
+    "you": "You",
+    "expert": "AI expert",
+    "attachedFiles": "Attached files",
+    "emptyThread": "Send your first message or photo below to start."
+  },
+  "answer": {
+    "nextStep": "Next step",
+    "identifiedHeading": "What this appears to be",
+    "askForHeading": "Helpful details to send next",
+    "sendPhoto": "Take or upload photo",
+    "sendMeasurement": "Enter measurement",
+    "sendText": "Reply to this",
+    "followUpsHeading": "Suggested follow-ups",
+    "makeProjectHeading": "Track this as a project",
+    "makeProjectDescription": "Create a project with the photos and context from this conversation.",
+    "makeProjectButton": "Make this a project",
+    "creatingProject": "Creating project...",
+    "projectCreated": "Project created and linked to this conversation.",
+    "projectCreateError": "Could not create the project right now. Please try again.",
+    "openLinkedProject": "Open linked project",
+    "rewrittenNote": "Unverified numbers were removed during checking.",
+    "maskedNote": "Some unverified numbers were hidden so you can check the official manual."
+  },
+  "safety": {
+    "stopTitle": "Stop now",
+    "noticeTitle": "Safety note"
+  },
+  "waiting": {
+    "queued": "Starting your answer...",
+    "lookingAtFiles": "Looking at your photos and files...",
+    "readingHistory": "Reviewing your conversation...",
+    "thinking": "Thinking through your question...",
+    "checkingAnswer": "Checking the answer for safety and specifications...",
+    "done": "Answer ready.",
+    "detail": "You can reload or leave this page — your answer will stay here."
+  },
+  "failed": {
+    "title": "Could not finish the answer",
+    "fallback": "Something went wrong while checking the answer. Your message is saved — try again when ready.",
+    "retry": "Try again",
+    "retrying": "Trying again..."
+  },
+  "composer": {
+    "label": "Your message",
+    "placeholder": "Describe the issue, model number, or what you see...",
+    "send": "Send",
+    "sending": "Sending...",
+    "attachFiles": "Attach files",
+    "hideFiles": "Hide uploader",
+    "filesLimit": "Up to {max} files per message ({count}/{max} attached).",
+    "maxFilesReached": "You can attach at most {max} files to one message.",
+    "charCount": "{count} / {max}",
+    "sendError": "Could not send your message. Please try again.",
+    "measurementTitle": "Add measurement: {what}",
+    "measurementValueLabel": "Value",
+    "measurementValuePlaceholder": "e.g. 13",
+    "measurementUnitLabel": "Unit",
+    "measurementAdd": "Add to message",
+    "measurementCancel": "Cancel",
+    "measurementInvalid": "Enter a valid number before adding the measurement.",
+    "photoPromptNotice": "Take or upload a photo for: {what}"
+  },
+  "aiUnavailable": {
+    "title": "AI expert is unavailable right now",
+    "noKey": "The AI expert is not configured yet. Add a Gemini API key in the environment settings to enable answers.",
+    "budgetReached": "Today's AI spending limit has been reached. The AI expert will resume when the daily limit resets."
+  },
+  "voice": {
+    "record": "Speak",
+    "stopRecording": "Stop recording",
+    "recording": "Recording...",
+    "transcribing": "Transcribing your voice...",
+    "timer": "{elapsed} / {max}",
+    "levelLabel": "Microphone level",
+    "unsupported": "Voice recording is not supported in this browser.",
+    "permissionDeniedTitle": "Microphone access is blocked",
+    "permissionDenied": "Allow microphone access for this site in your browser's address bar or site settings, then try again.",
+    "recordError": "Could not record audio. Check your microphone and try again.",
+    "transcribeError": "Could not transcribe your recording. You can type your message instead.",
+    "emptyTranscript": "No speech was detected in the recording. Please try speaking closer to the microphone."
+  },
+  "speak": {
+    "readAloud": "Read aloud",
+    "pause": "Pause",
+    "resume": "Resume",
+    "stop": "Stop",
+    "loading": "Preparing audio...",
+    "error": "Could not play audio right now."
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx
new file mode 100644
index 0000000..8fc2833
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/expert/[id]/page.tsx
@@ -0,0 +1,70 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { isAppError } from '@/lib/errors';
+import { ExpertWorkspace } from '@/modules/expert/components/ExpertWorkspace';
+import { getConversation, listConversations } from '@/modules/expert/service';
+import type { ConversationDetailView } from '@/modules/expert/types';
+import { aiStatus } from '@/server/ai';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ExpertConversationPageProps = {
+  params: Promise<{ locale: string; id: string }>;
+};
+
+export default async function ExpertConversationPage({
+  params,
+}: ExpertConversationPageProps) {
+  const { locale, id } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  const user = await requirePageUser({ locale: pageLocale });
+
+  let conversation: ConversationDetailView;
+  try {
+    conversation = await getConversation(user.id, id);
+  } catch (error) {
+    if (isAppError(error) && error.code === 'not_found') {
+      notFound();
+    }
+    throw error;
+  }
+
+  const [t, conversations] = await Promise.all([
+    getTranslations('expert'),
+    listConversations(user.id),
+  ]);
+  const status = aiStatus();
+
+  const pageTitle = conversation.title?.trim() || t('list.untitled');
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('page.eyebrow')}
+        title={pageTitle}
+        backHref="/expert"
+        backLabel={t('page.backToList')}
+      />
+
+      <ExpertWorkspace
+        key={conversation.id}
+        locale={pageLocale}
+        aiStatus={status}
+        initialConversations={conversations}
+        initialConversation={conversation}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
new file mode 100644
index 0000000..1c38d02
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/expert/page.tsx
@@ -0,0 +1,52 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { ExpertWorkspace } from '@/modules/expert/components/ExpertWorkspace';
+import { listConversations } from '@/modules/expert/service';
+import { aiStatus } from '@/server/ai';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type ExpertPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+export default async function ExpertPage({ params }: ExpertPageProps) {
+  const { locale } = await params;
+
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+
+  const user = await requirePageUser({ locale: pageLocale });
+  const [t, conversations] = await Promise.all([
+    getTranslations('expert'),
+    listConversations(user.id),
+  ]);
+  const status = aiStatus();
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('page.eyebrow')}
+        title={t('page.title')}
+        description={t('page.description')}
+      />
+
+      <ExpertWorkspace
+        key="new"
+        locale={pageLocale}
+        aiStatus={status}
+        initialConversations={conversations}
+        initialConversation={null}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/conversations/[id]/messages/route.ts b/projects/sanad/product/src/app/api/conversations/[id]/messages/route.ts
new file mode 100644
index 0000000..c7c4d8e
--- /dev/null
+++ b/projects/sanad/product/src/app/api/conversations/[id]/messages/route.ts
@@ -0,0 +1,3 @@
+import { createConversationMessagesPostRoute } from '@/modules/expert/http';
+
+export const POST = createConversationMessagesPostRoute();
diff --git a/projects/sanad/product/src/app/api/conversations/[id]/project/route.ts b/projects/sanad/product/src/app/api/conversations/[id]/project/route.ts
new file mode 100644
index 0000000..3e44bb4
--- /dev/null
+++ b/projects/sanad/product/src/app/api/conversations/[id]/project/route.ts
@@ -0,0 +1,3 @@
+import { createConversationProjectPostRoute } from '@/modules/expert/http';
+
+export const POST = createConversationProjectPostRoute();
diff --git a/projects/sanad/product/src/app/api/conversations/[id]/retry/route.ts b/projects/sanad/product/src/app/api/conversations/[id]/retry/route.ts
new file mode 100644
index 0000000..05e2f5c
--- /dev/null
+++ b/projects/sanad/product/src/app/api/conversations/[id]/retry/route.ts
@@ -0,0 +1,3 @@
+import { createConversationRetryPostRoute } from '@/modules/expert/http';
+
+export const POST = createConversationRetryPostRoute();
diff --git a/projects/sanad/product/src/app/api/conversations/[id]/route.ts b/projects/sanad/product/src/app/api/conversations/[id]/route.ts
new file mode 100644
index 0000000..2cad8b7
--- /dev/null
+++ b/projects/sanad/product/src/app/api/conversations/[id]/route.ts
@@ -0,0 +1,9 @@
+import {
+  createConversationByIdDeleteRoute,
+  createConversationByIdGetRoute,
+  createConversationByIdPatchRoute,
+} from '@/modules/expert/http';
+
+export const GET = createConversationByIdGetRoute();
+export const PATCH = createConversationByIdPatchRoute();
+export const DELETE = createConversationByIdDeleteRoute();
diff --git a/projects/sanad/product/src/app/api/conversations/route.ts b/projects/sanad/product/src/app/api/conversations/route.ts
new file mode 100644
index 0000000..339c012
--- /dev/null
+++ b/projects/sanad/product/src/app/api/conversations/route.ts
@@ -0,0 +1,7 @@
+import {
+  createConversationsGetRoute,
+  createConversationsPostRoute,
+} from '@/modules/expert/http';
+
+export const GET = createConversationsGetRoute();
+export const POST = createConversationsPostRoute();
diff --git a/projects/sanad/product/src/app/api/voice/speak/route.ts b/projects/sanad/product/src/app/api/voice/speak/route.ts
new file mode 100644
index 0000000..fc3a378
--- /dev/null
+++ b/projects/sanad/product/src/app/api/voice/speak/route.ts
@@ -0,0 +1,3 @@
+import { createVoiceSpeakPostRoute } from '@/modules/expert/http';
+
+export const POST = createVoiceSpeakPostRoute();
diff --git a/projects/sanad/product/src/app/api/voice/transcribe/route.ts b/projects/sanad/product/src/app/api/voice/transcribe/route.ts
new file mode 100644
index 0000000..129be8c
--- /dev/null
+++ b/projects/sanad/product/src/app/api/voice/transcribe/route.ts
@@ -0,0 +1,3 @@
+import { createVoiceTranscribePostRoute } from '@/modules/expert/http';
+
+export const POST = createVoiceTranscribePostRoute();
diff --git a/projects/sanad/product/src/config/nav.ts b/projects/sanad/product/src/config/nav.ts
index 8d9578d..affd4ff 100644
--- a/projects/sanad/product/src/config/nav.ts
+++ b/projects/sanad/product/src/config/nav.ts
@@ -49,7 +49,7 @@ export const NAV_ITEMS: readonly NavItem[] = [
     key: 'expert',
     href: '/expert',
     icon: 'message-square',
-    enabled: false,
+    enabled: true,
     phonePrimary: true,
   },
 
diff --git a/projects/sanad/product/src/modules/claims/scan.ts b/projects/sanad/product/src/modules/claims/scan.ts
new file mode 100644
index 0000000..d508fb3
--- /dev/null
+++ b/projects/sanad/product/src/modules/claims/scan.ts
@@ -0,0 +1,1245 @@
+// Pure module usable in both browser and server; intentionally omits 'server-only'.
+
+import {
+  normalizeUnit,
+  sameValue,
+  type ClaimKind,
+  type Quantity,
+} from './units';
+
+export type { ClaimKind, Quantity };
+
+export type AllowedNumber = {
+  value: number;
+  unit: string;
+  source: 'user' | 'calculated' | 'fact';
+};
+
+export type ClaimHit = {
+  text: string;
+  value: string;
+  unit: string;
+  kind: ClaimKind;
+  start: number;
+  end: number;
+};
+
+type IndexedNormalized = {
+  norm: string;
+  origStart: number[];
+  origEnd: number[];
+};
+
+const ARABIC_STRIP_RE =
+  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/;
+
+const WORD_CHAR_RE = /[\p{L}\p{N}_]/u;
+
+function buildIndexedNormalized(text: string): IndexedNormalized {
+  const chars: string[] = [];
+  const origStart: number[] = [];
+  const origEnd: number[] = [];
+
+  for (let i = 0; i < text.length; i += 1) {
+    const ch = text[i] ?? '';
+    if (ARABIC_STRIP_RE.test(ch)) {
+      if (origEnd.length > 0) {
+        origEnd[origEnd.length - 1] = i + 1;
+      }
+      continue;
+    }
+
+    const code = ch.charCodeAt(0);
+    let mapped = ch;
+    if (code >= 0x0660 && code <= 0x0669) {
+      mapped = String(code - 0x0660);
+    } else if (code >= 0x06f0 && code <= 0x06f9) {
+      mapped = String(code - 0x06f0);
+    } else if (code === 0x066b) {
+      mapped = '.';
+    } else if (ch === '−' || ch === '–' || ch === '—') {
+      mapped = '-';
+    } else if (ch === 'º' || ch === '˚') {
+      // Masculine ordinal and ring-above are often typed instead of the degree sign.
+      mapped = '°';
+    }
+
+    chars.push(mapped);
+    origStart.push(i);
+    origEnd.push(i + 1);
+  }
+
+  return {
+    norm: chars.join(''),
+    origStart,
+    origEnd,
+  };
+}
+
+type Span = { start: number; end: number };
+
+function findProtectedTokenSpans(norm: string): Span[] {
+  const spans: Span[] = [];
+  let i = 0;
+  while (i < norm.length - 1) {
+    if (norm[i] === '{' && norm[i + 1] === '{') {
+      const closeIdx = norm.indexOf('}}', i + 2);
+      if (closeIdx !== -1) {
+        spans.push({ start: i, end: closeIdx + 2 });
+        i = closeIdx + 2;
+        continue;
+      }
+    }
+    i += 1;
+  }
+  return spans;
+}
+
+function overlapsAny(start: number, end: number, spans: readonly Span[]): boolean {
+  for (const span of spans) {
+    if (start < span.end && end > span.start) {
+      return true;
+    }
+  }
+  return false;
+}
+
+// Single-letter Arabic proclitics (and, with, so, like, for) are written
+// attached to the next word, including numbers: "و٢٥", "ب٢٥".
+const ARABIC_PROCLITIC_RE = /[وبفكل]/;
+
+function hasStartBoundary(text: string, index: number): boolean {
+  if (index <= 0) {
+    return true;
+  }
+  const prev = text[index - 1] ?? '';
+  if (!WORD_CHAR_RE.test(prev)) {
+    return true;
+  }
+  if (ARABIC_PROCLITIC_RE.test(prev) && /[0-9]/.test(text[index] ?? '')) {
+    const beforePrev = index >= 2 ? (text[index - 2] ?? '') : '';
+    return index < 2 || !WORD_CHAR_RE.test(beforePrev);
+  }
+  return false;
+}
+
+function hasEndBoundary(text: string, index: number): boolean {
+  if (index >= text.length) {
+    return true;
+  }
+  const next = text[index] ?? '';
+  return !WORD_CHAR_RE.test(next);
+}
+
+// Parse numbers including decimals, thousands commas (1,500), and fractions (1/2, 1-1/2).
+function parseNumericExpression(raw: string): number | null {
+  const cleaned = raw.trim().replace(/\s+/g, '');
+  if (cleaned.length === 0) {
+    return null;
+  }
+
+  // Mixed fraction like 1-1/2
+  const mixedMatch = /^([0-9]+)-([0-9]+)\/([0-9]+)$/.exec(cleaned);
+  if (mixedMatch) {
+    const whole = Number(mixedMatch[1]);
+    const num = Number(mixedMatch[2]);
+    const den = Number(mixedMatch[3]);
+    if (den === 0) {
+      return null;
+    }
+    return whole + num / den;
+  }
+
+  // Simple fraction like 1/2, 3/4, 5/16
+  const fracMatch = /^([0-9]+)\/([0-9]+)$/.exec(cleaned);
+  if (fracMatch) {
+    const num = Number(fracMatch[1]);
+    const den = Number(fracMatch[2]);
+    if (den === 0) {
+      return null;
+    }
+    return num / den;
+  }
+
+  // Thousands-separated integer/decimal like 1,500 or 1,500.5
+  const normalizedNum = /^[0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]+)?$/.test(cleaned)
+    ? cleaned.replace(/,/g, '')
+    : cleaned;
+
+  const value = Number(normalizedNum);
+  return Number.isFinite(value) ? value : null;
+}
+
+type CandidateMatch = {
+  normStart: number;
+  normEnd: number;
+  kind: ClaimKind;
+  valueLabel: string;
+  unit: string;
+  quantities: Quantity[];
+  priority: number;
+};
+
+// Number pattern supporting integers, decimals, thousands commas, and pipe/wrench fractions.
+const SINGLE_NUM =
+  '(?:[0-9]+-[0-9]+\\/[0-9]+|[0-9]+\\/[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]+)?|[0-9]+(?:\\.[0-9]+)?)';
+// "20-25", "20 to 25", "between 20 and 25", "20 or 25", "٢٠ إلى ٢٥", "٢٠ و٢٥" (Arabic "and" is attached).
+const RANGE_SEP =
+  '(?:\\s*(?:-|to|إلى|الى|حتى)\\s*|\\s+(?:and|or|أو|او)\\s+|\\s+و\\s*)';
+const NUM_OR_RANGE = `(${SINGLE_NUM})(?:${RANGE_SEP}(${SINGLE_NUM}))?`;
+
+const AR_PREFIX = '(?:[وبفكل]?(?:ال)?|لل)?';
+
+function extractWindowContext(
+  norm: string,
+  start: number,
+  end: number,
+  radius = 48,
+): string {
+  const left = Math.max(0, start - radius);
+  const right = Math.min(norm.length, end + radius);
+  return norm.slice(left, right).toLowerCase();
+}
+
+const FASTENER_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:socket|spanner|wrench|hex|allen|torx|bolt|bolts|nut|nuts|screw|screws|stud|studs|washer|washers|thread|threads|fastener|fasteners|drill|bit|head|drive|${AR_PREFIX}(?:مفتاح|مفاتيح|لقمة|لقم|بوكس|برغي|براغي|مسمار|مسامير|صامولة|صمولة|عزقة|سن|أسنان|ريشة|حبة))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const CLEARANCE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:gap|clearance|thickness|wear|tolerance|play|runout|lash|backlash|endplay|spark\\s*plug|rotor|disc|pad|pads|feeler|valve\\s*lash|min(?:imum)?\\s*(?:thickness|depth|limit)|${AR_PREFIX}(?:خلوص|فجوة|سماكة|سمك|تآكل|تفاوت|لعب|شمعة|بوجيه|فرامل|قرص|فحمات))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const PIPE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:pipe|pipes|piping|tubing|tube|hose|fitting|fittings|elbow|tee|valve|coupling|manifold|drain|trap|conduit|pvc|pex|cpvc|hdpe|copper|galvanized|diameter|bore|id|od|${AR_PREFIX}(?:أنبوب|أنابيب|انبوب|انابيب|ماسورة|مواسير|مواسر|قطر|صمام|محبس|كوع|قسام|وصلة|تصريف|خرطوم))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const FLUID_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:oil|coolant|antifreeze|refrigerant|freon|fluid|brake\\s*fluid|transmission|gearbox|atf|hydraulic|power\\s*steering|lubricant|capacity|fill|refill|sump|crankcase|r134a|r410a|r32|r600a|r290|r1234yf|${AR_PREFIX}(?:زيت|سائل|تبريد|فرامل|مبرد|فريون|غاز\\s*التبريد|هيدروليك|ناقل\\s*الحركة|جير|قير|تعبئة|سعة|محرك))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const REFRIGERANT_MASS_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:refrigerant|freon|charge|r134a|r410a|r32|r600a|r290|r1234yf|ac\\s*gas|${AR_PREFIX}(?:فريون|غاز\\s*التبريد|شحن|مبرد))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const CABLE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:wire|cable|conductor|breaker|fuse|circuit|gauge|${AR_PREFIX}(?:سلك|كابل|كيبل|مقطع|قاطع|فيوز))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const CHEMICAL_PPM_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:fertilizer|pesticide|fungicide|herbicide|insecticide|chlorine|bleach|chemical|nutrient|solution|spray|dose|dosage|dilution|mix|${AR_PREFIX}(?:سماد|أسمدة|مبيد|مبيدات|كلور|محلول|رش|جرعة|تركيز|تخفيف))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const ELECTRICAL_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:volts?|voltage|battery|batteries|power|supply|adapter|charger|motor|circuit|outlet|socket|mains|breaker|fuse|wire|cable|dc|ac|panel|inverter|solar|relay|switch|coil|heater|pump|lamp|led|terminal|multimeter|electrical|electric|${AR_PREFIX}(?:فولت|جهد|بطارية|بطاريات|كهرباء|كهربائي|كهربائية|طاقة|محول|شاحن|محرك|موتور|دائرة|مقبس|بريز|قاطع|فيوز|سلك|كابل|كيبل|لوحة|إنفرتر|شمسي|شمسية|مرحل|مفتاح|ملف|سخان|مضخة|مصباح|أفوميتر|ملتيميتر))(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const TEMPERATURE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:ovens?|bak(?:e|ed|ing)|preheat(?:ed|ing)?|cook(?:ed|ing)?|roast(?:ed|ing)?|simmer(?:ing)?|boil(?:ed|ing)?|fry(?:ing)?|grill(?:ed|ing)?|heat(?:ed|ing|er)?|temp(?:erature|s)?|thermostats?|thermal|soil|seedlings?|germinat(?:e|ion)|plants?|greenhouse|water|kettle|boiler|iron|solder(?:ing)?|kiln|furnace|fridge|freezer|refrigerator|chill(?:ed|ing)?|warm(?:ed|ing|th)?|food|meat|dough|bread|ferment(?:ation|ing)?|fri(?:ed|es)|deep[-\\s]?fry(?:ing)?|cool(?:s|ed|ing|er)?|coolant|radiator|oil|milk|chicken|poultry|eggs?|fish|incubat(?:e|ed|ion|or|ing)|compost|pasteuri[sz](?:e|ed|ation|ing)|sterili[sz](?:e|ed|ation|ing)|yog(?:h)?urt|syrup|candy|jam|canning|brew(?:ing)?|${AR_PREFIX}(?:فرن|أفران|افران|خبز|طهي|طبخ|شوي|شواء|حرارة|حراره|سخونة|تسخين|تدفئة|تبريد|تجميد|غليان|ترموستات|ثرموستات|تربة|تربه|شتلة|شتلات|نبات|نباتات|إنبات|انبات|ماء|مياه|مكواة|مكواه|كاوية|كاويه|لحام|سخان|غلاية|ثلاجة|فريزر|طعام|لحم|عجين|عجينة|قلي|زيت|حليب|لبن|زبادي|دجاج|بيض|سمك|حضانة|تفقيس|سماد|كمبوست|تعقيم|بسترة|مربى|قطر)|اخبز|أخبز|يخبز|تخبز|اطبخ|اطه|اشوي|سخن|اغلي|يغلي|تغلي|ساخن|دافئ|اقل|اقلي|يقلى|تقلى|مقلي|مقلية|يبرد|تبرد)(?:$|[^\\p{L}])`,
+  'u',
+);
+
+const ANGLE_CONTEXT_RE = new RegExp(
+  `(?:^|[^\\p{L}])(?:angles?|angled|turn(?:s|ed|ing)?|rotat(?:e|ed|es|ing|ion)|twist(?:ed|ing)?|bend(?:ing)?|bent|tilt(?:ed|ing)?|incline|slope|pitch|clockwise|counterclockwise|anticlockwise|quarter[-\\s]?turn|elbow|bevel|miter|mitre|chamfer|${AR_PREFIX}(?:زاوية|زاويه|زوايا|دوران|ميل|انحناء|ثني|كوع|عقارب)|أدر|ادر|يدار|لف|اثن|اثني)(?:$|[^\\p{L}])`,
+  'u',
+);
+
+// An angle noun right after the number: "90° angle", "45° elbow", "٩٠° باتجاه عقارب الساعة".
+const ANGLE_AFTER_RE = new RegExp(
+  `^[\\s)]*(?:angles?|bends?|elbows?|turns?|rotations?|clockwise|counterclockwise|anticlockwise|bevel|miter|mitre|chamfer|${AR_PREFIX}(?:زاوية|زاويه|انحناء|كوع|دوران)|باتجاه|عكس)(?:$|[^\\p{L}])`,
+  'u',
+);
+
+// Clause breaks: an angle word before one of these belongs to another instruction.
+const CLAUSE_BREAK_RE =
+  /[.!?;,،؛:\n]|\s(?:and|then|until|before|after|while|when|so|but|ثم|حتى|قبل|بعد|عندما|لكن)\s|\sو/gu;
+
+// A bare degree sign is read as an angle only when an angle word is in the same
+// instruction just before the number, or an angle noun follows it, and no
+// temperature word is near. Values over 360 are never treated as angles.
+function looksLikeAngle(
+  norm: string,
+  start: number,
+  end: number,
+  values: readonly number[],
+): boolean {
+  if (values.some((v) => v < 0 || v > 360)) {
+    return false;
+  }
+  if (TEMPERATURE_CONTEXT_RE.test(extractWindowContext(norm, start, end))) {
+    return false;
+  }
+  let left = norm.slice(Math.max(0, start - 48), start).toLowerCase();
+  let cut = 0;
+  for (const m of left.matchAll(CLAUSE_BREAK_RE)) {
+    cut = (m.index ?? 0) + m[0].length;
+  }
+  left = left.slice(cut);
+  if (ANGLE_CONTEXT_RE.test(left)) {
+    return true;
+  }
+  return ANGLE_AFTER_RE.test(norm.slice(end, end + 24).toLowerCase());
+}
+
+// Unitless temperatures named by a word before the number:
+// "درجة حرارة ١٨٠", "على حرارة ١٨٠", "a temperature of 180".
+const TEMPERATURE_LEAD_WORD = `(?:${AR_PREFIX}(?:درجة|درجه)\\s+${AR_PREFIX}(?:حرارة|حراره)|${AR_PREFIX}(?:حرارة|حراره)|temperatures?|temps?)`;
+const TEMPERATURE_LEAD_CONNECTOR =
+  '(?:of|to|at|is|are|be|should|must|needs?|has|have|reach(?:es)?|stays?|remains?|kept|set|over|above|below|under|least|most|max(?:imum)?|min(?:imum)?|approx(?:imately)?|roughly|exactly|not|exceed|=|:|~|≈|<|>|≤|≥|around|about|between|from|on|على|إلى|الى|عند|بين|من|حوالي|حوالى|نحو|تبلغ|هي|المطلوبة|المطلوبه|المناسبة|المناسبه|المثالية|المثاليه|الداخلية|الداخليه|القصوى|الدنيا|يجب|أن|ان|تكون|يكون|تصل|يصل|تبقى|لا|تتجاوز|تزيد|تقل|عن|أقل|اقل|أعلى|اعلى|أكثر|اكثر|فوق|تحت|تقريبا|بحدود)';
+const NOT_TEMPERATURE_FOLLOWER =
+  '(?:%|٪|percent|minutes?|mins?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|times|steps?|دقيقة|دقيقه|دقائق|ساعة|ساعه|ساعات|ثانية|ثانيه|ثوان|ثواني|يوم|يوما|أيام|ايام|أسبوع|اسبوع|أسابيع|شهر|أشهر|مرة|مره|مرات|بالمئة|بالمائة|في\\s*المئة|points?|readings?|places?|locations?|spots?|sensors?|zones?|probes?|people|persons?|نقاط|نقطة|قراءات|قراءة|أماكن|اماكن|مواضع|حساسات|أشخاص|اشخاص)';
+
+type PatternRule = {
+  regex: RegExp;
+  kind: ClaimKind;
+  priority: number;
+  resolve: (
+    match: RegExpExecArray,
+    norm: string,
+  ) => {
+    normStart: number;
+    normEnd: number;
+    valueLabel: string;
+    unit: string;
+    quantities: Quantity[];
+  } | null;
+};
+
+function makeRangeQuantities(
+  rawFirst: string,
+  rawSecond: string | undefined,
+  canonicalUnit: string,
+): { valueLabel: string; quantities: Quantity[] } | null {
+  const firstVal = parseNumericExpression(rawFirst);
+  if (firstVal === null) {
+    return null;
+  }
+  if (rawSecond !== undefined && rawSecond.length > 0) {
+    const secondVal = parseNumericExpression(rawSecond);
+    if (secondVal === null) {
+      return null;
+    }
+    return {
+      valueLabel: `${rawFirst}-${rawSecond}`,
+      quantities: [
+        { value: firstVal, unit: canonicalUnit },
+        { value: secondVal, unit: canonicalUnit },
+      ],
+    };
+  }
+  return {
+    valueLabel: rawFirst,
+    quantities: [{ value: firstVal, unit: canonicalUnit }],
+  };
+}
+
+function buildPatternRules(): PatternRule[] {
+  const rules: PatternRule[] = [];
+
+  // 1. Chemical dose (highest priority so "20 ml per litre" wins over "20 ml")
+  rules.push({
+    kind: 'chemical',
+    priority: 100,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(mg|g|kg|ml|cc|l|litres?|liters?|grams?|غرام|جرام|غم|جم|كغ|كجم|كيلوغرام|كيلوجرام|كيلو|مل|مليلتر|لتر|سم³|سم3)\\s*(?:\\/|per\\s+|لكل\\s+|في\\s+ال|بال)(litre|liter|l|hectare|ha|dunum|donum|m²|m2|لتر|هكتار|دونم|متر\\s*مربع)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const numUnitRaw = (match[3] ?? '').trim();
+      const denUnitRaw = (match[4] ?? '').trim().replace(/\s+/g, ' ');
+      const numCanonical = normalizeUnit(numUnitRaw);
+      const denKey = denUnitRaw.toLowerCase();
+      let denCanonical: string | null = null;
+      if (denKey === 'l' || denKey === 'litre' || denKey === 'liter' || denKey === 'لتر') {
+        denCanonical = 'L';
+      } else if (denKey === 'ha' || denKey === 'hectare' || denKey === 'هكتار') {
+        denCanonical = 'ha';
+      } else if (denKey === 'dunum' || denKey === 'donum' || denKey === 'دونم') {
+        denCanonical = 'dunum';
+      } else if (denKey === 'm²' || denKey === 'm2' || denKey === 'متر مربع') {
+        denCanonical = 'm²';
+      }
+      if (!numCanonical || !denCanonical) {
+        return null;
+      }
+      const combinedUnit = normalizeUnit(`${numCanonical}/${denCanonical}`);
+      if (!combinedUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], combinedUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: combinedUnit, ...parsed };
+    },
+  });
+
+  // Chemical dose: ppm in chemical context
+  rules.push({
+    kind: 'chemical',
+    priority: 95,
+    regex: new RegExp(`${NUM_OR_RANGE}\\s*(ppm)`, 'giu'),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!CHEMICAL_PPM_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'mg/L');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: 'mg/L', ...parsed };
+    },
+  });
+
+  // 2. Torque (always critical)
+  rules.push({
+    kind: 'torque',
+    priority: 90,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(n\\s*[·.*-]\\s*m|n\\s+m|nm|kgf\\s*[·.*-]\\s*m|kgf\\s+m|kgfm|kg\\s*[·.-]\\s*m|ft\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*ft|in\\s*[·.-]?\\s*lbs?|lbs?\\s*[·.-]?\\s*in|newton[-\\s]?met(?:er|re)s?|foot[-\\s]?pounds?|inch[-\\s]?pounds?|نيوتن\\s*[·.-]?\\s*متر|ن\\s*[·.]\\s*م|كجم\\s*[·.]?\\s*متر|كغ\\s*[·.]\\s*م|قدم\\s*-?\\s*رطل|رطل\\s*-?\\s*قدم|بوصة\\s*رطل|إنش\\s*رطل)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const rawUnit = (match[3] ?? '').trim();
+      const canonicalUnit = normalizeUnit(rawUnit);
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // 3. Pressure (always critical)
+  rules.push({
+    kind: 'pressure',
+    priority: 90,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(MPa|kPa|bars?|psig?|psia|بار|كيلو\\s*باسكال|ميغا\\s*باسكال|ميجا\\s*باسكال|رطل\\s*(?:\\/|لكل\\s+)بوصة\\s*مربعة)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const rawUnit = (match[3] ?? '').trim();
+      const canonicalUnit = normalizeUnit(rawUnit);
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // 4. Electrical: multi-char & symbol units (case-insensitive safe) + wire gauge mm² / AWG
+  rules.push({
+    kind: 'electrical',
+    priority: 90,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(mV|kV|volts?|VAC|VDC|mA|amps?|amperes?|kW|mW|watts?|kΩ|MΩ|Ω|kOhms?|MOhms?|ohms?|mAh|Ah|amp[-\\s]?hours?|mm²|mm2|sq\\s*mm|AWG|فولت|كيلو\\s*فولت|ملي\\s*فولت|أمبير\\s*ساعة|امبير\\s*ساعة|ملي\\s*أمبير\\s*ساعة|ملي\\s*أمبير|ملي\\s*امبير|أمبير|امبير|كيلو\\s*واط|كيلو\\s*وات|كيلوات|واط|وات|كيلو\\s*أوم|ميغا\\s*أوم|ميجا\\s*أوم|أوم|اوم|مم²|مم2|ملم²|ملم2|مليمتر\\s*مربع|ملليمتر\\s*مربع)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const rawUnit = (match[3] ?? '').trim();
+      const canonicalUnit = normalizeUnit(rawUnit);
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // Electrical: single-letter uppercase V, A, W (case-sensitive so lowercase "a" is never matched!)
+  rules.push({
+    kind: 'electrical',
+    priority: 85,
+    regex: new RegExp(`${NUM_OR_RANGE}\\s*(V|A|W)(?!-[0-9])`, 'gu'),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const rawUnit = match[3] ?? '';
+      const canonicalUnit = normalizeUnit(rawUnit);
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // Electrical: lowercase 'v' (e.g. "12v battery", "230v mains") when an electrical word is near
+  rules.push({
+    kind: 'electrical',
+    priority: 82,
+    regex: new RegExp(`${NUM_OR_RANGE}\\s*(v)(?!-[0-9])`, 'gu'),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!ELECTRICAL_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'V');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: 'V', ...parsed };
+    },
+  });
+
+  // Electrical: cable gauge like "14 gauge wire" / "gauge 14"
+  rules.push({
+    kind: 'electrical',
+    priority: 80,
+    regex: new RegExp(`${NUM_OR_RANGE}\\s*gauge`, 'giu'),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!CABLE_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'AWG');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: 'AWG', ...parsed };
+    },
+  });
+
+  // 5a. Temperature with explicit scale symbol or name (always critical — including food & plant care)
+  rules.push({
+    kind: 'temperature',
+    priority: 90,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(°\\s*[CF]|℃|℉|deg(?:rees?)?\\s*[CF]|(?:degrees?\\s+)?(?:celsius|fahrenheit)|°\\s*[مف]|[مف]°|درجات\\s*مئوية|درجة\\s*مئوية|درجه\\s*مئويه|درجة\\s*سيلسيوس|درجة\\s*فهرنهايت|مئوية|سيلسيوس|فهرنهايت)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const rawUnit = (match[3] ?? '').replace(/\s+/g, ' ').trim();
+      const canonicalUnit =
+        normalizeUnit(rawUnit.replace(/°\s+/, '°')) ?? normalizeUnit(rawUnit);
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // 5b. Temperature with bare degree sign (e.g. "اخبز على حرارة 180°.")
+  rules.push({
+    kind: 'temperature',
+    priority: 84,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})°?(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*°`,
+      'gu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
+      if (!parsed) {
+        return null;
+      }
+      if (
+        looksLikeAngle(
+          norm,
+          start,
+          end,
+          parsed.quantities.map((q) => q.value),
+        )
+      ) {
+        // "Turn the knob 90°" is an angle, not a temperature.
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
+    },
+  });
+
+  // 5c. Temperature with bare degrees/deg/درجة/درجات when a temperature word is near
+  rules.push({
+    kind: 'temperature',
+    priority: 82,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(degrees?|deg|درجات|درجة|درجه)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!TEMPERATURE_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], '°C');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
+    },
+  });
+
+  // 5d. Temperature with capital C/F (e.g. "Set the iron to 350 C.") when a temperature word is near
+  rules.push({
+    kind: 'temperature',
+    priority: 82,
+    regex: new RegExp(
+      `(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?\\s*(C|F)(?!-[0-9])`,
+      'gu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!TEMPERATURE_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const canonicalUnit = match[3] === 'F' ? '°F' : '°C';
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // 5e. Temperature named before a bare number: "درجة حرارة ١٨٠", "a temperature of 180".
+  // Only the number (or range) is the hit; explicit-unit rules above win on overlap.
+  rules.push({
+    kind: 'temperature',
+    priority: 80,
+    regex: new RegExp(
+      `(?<![\\p{L}])(${TEMPERATURE_LEAD_WORD}\\s*(?:${TEMPERATURE_LEAD_CONNECTOR}\\s*){0,4})(-?${SINGLE_NUM})(?:${RANGE_SEP}(-?${SINGLE_NUM}))?(?!\\s*${NOT_TEMPERATURE_FOLLOWER})(?!${RANGE_SEP}-?${SINGLE_NUM}\\s*${NOT_TEMPERATURE_FOLLOWER})`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index + (match[1] ?? '').length;
+      const end = match.index + match[0].length;
+      if (!hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[2] ?? '', match[3], '°C');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: '°C', ...parsed };
+    },
+  });
+
+  // 6. Fastener threads: M8, M10x1.25, M12×1.75 (case-sensitive M)
+  rules.push({
+    kind: 'fastener',
+    priority: 88,
+    regex: /M([1-9][0-9]?)(?:\s*[x×]\s*([0-9]+(?:\.[0-9]+)?))?/gu,
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const diameter = Number(match[1]);
+      if (!Number.isFinite(diameter) || diameter < 1 || diameter > 68) {
+        return null;
+      }
+      const pitch = match[2];
+      if (pitch) {
+        const pitchNum = Number(pitch);
+        if (!Number.isFinite(pitchNum) || pitchNum <= 0) {
+          return null;
+        }
+        const unit = `M:${pitchNum}`;
+        return {
+          normStart: start,
+          normEnd: end,
+          valueLabel: `${diameter}x${pitch}`,
+          unit,
+          quantities: [{ value: diameter, unit }],
+        };
+      }
+      return {
+        normStart: start,
+        normEnd: end,
+        valueLabel: String(diameter),
+        unit: 'M',
+        quantities: [{ value: diameter, unit: 'M' }],
+      };
+    },
+  });
+
+  // Fastener / pipe thread standards: 1/2" BSP, 3/4" NPT, 1/2 inch BSP
+  rules.push({
+    kind: 'fastener',
+    priority: 88,
+    regex: new RegExp(
+      `(${SINGLE_NUM})\\s*(?:"|″|in(?:ch(?:es)?)?|بوصة|إنش|انش)?\\s*(BSP[TP]?|NPTF?)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const val = parseNumericExpression(match[1] ?? '');
+      const canonicalUnit = normalizeUnit(match[2] ?? '');
+      if (val === null || !canonicalUnit) {
+        return null;
+      }
+      return {
+        normStart: start,
+        normEnd: end,
+        valueLabel: match[1] ?? '',
+        unit: canonicalUnit,
+        quantities: [{ value: val, unit: canonicalUnit }],
+      };
+    },
+  });
+
+  // 7. Pipe nominal sizes: DN25, DN 25, PN16, PN 16
+  rules.push({
+    kind: 'pipe',
+    priority: 88,
+    regex: /(DN|PN)\s*([0-9]+(?:\.[0-9]+)?)/giu,
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const canonicalUnit = (match[1] ?? '').toUpperCase();
+      const val = Number(match[2]);
+      if (!Number.isFinite(val)) {
+        return null;
+      }
+      return {
+        normStart: start,
+        normEnd: end,
+        valueLabel: match[2] ?? '',
+        unit: canonicalUnit,
+        quantities: [{ value: val, unit: canonicalUnit }],
+      };
+    },
+  });
+
+  // 8. Clearance: 0.x mm (always critical even without keywords!) and µm / mil / thou
+  rules.push({
+    kind: 'clearance',
+    priority: 82,
+    regex: new RegExp(
+      `(0\\.[0-9]+)(?:${RANGE_SEP}(0\\.[0-9]+))?\\s*(mm|millimet(?:er|re)s?|مم|ملم|مليمتر|ملليمتر)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'mm');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: 'mm', ...parsed };
+    },
+  });
+
+  // 9. Context-dependent dimensions: mm, in, ", µm, mil (fastener / clearance / pipe)
+  rules.push({
+    kind: 'fastener', // resolved dynamically based on context
+    priority: 75,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(mm|millimet(?:er|re)s?|µm|μm|microns?|mils?|thou|in(?:ch(?:es)?)?|"|″|مم|ملم|مليمتر|ملليمتر|بوصة|إنش|انش)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      const rawUnit = (match[3] ?? '').trim();
+      if (!hasStartBoundary(norm, start)) {
+        return null;
+      }
+      // Symbols " and ″ don't need a letter boundary after, but word units do.
+      if (rawUnit !== '"' && rawUnit !== '″' && !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      // Avoid matching the English preposition "in" (e.g. "wait 2 in the room").
+      if (rawUnit.toLowerCase() === 'in') {
+        const after = norm.slice(end, end + 15).toLowerCase();
+        if (/^\s+(?:the|a|an|this|that|your|my|front|back|place|order)\b/.test(after)) {
+          return null;
+        }
+      }
+
+      const canonicalUnit = normalizeUnit(rawUnit);
+      if (!canonicalUnit) {
+        return null;
+      }
+
+      const ctx = extractWindowContext(norm, start, end);
+      const isClearance =
+        canonicalUnit === 'µm' ||
+        canonicalUnit === 'mil' ||
+        CLEARANCE_CONTEXT_RE.test(ctx);
+      const isFastener = FASTENER_CONTEXT_RE.test(ctx);
+      const isPipe = PIPE_CONTEXT_RE.test(ctx);
+
+      if (!isClearance && !isFastener && !isPipe) {
+        return null;
+      }
+
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // 10. Fluid amounts: L, mL, qt, gal near fluid keywords; g/kg/oz near refrigerant keywords
+  rules.push({
+    kind: 'fluid',
+    priority: 75,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(litres?|liters?|mL|ml|millilit(?:er|re)s?|quarts?|qts?|gallons?|gals?|لتر|لترات|ليتر|مل|مليلتر|ملليلتر|كوارت|غالون|جالون)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!FLUID_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const canonicalUnit = normalizeUnit(match[3] ?? '');
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  // Single-letter uppercase L near fluid keywords
+  rules.push({
+    kind: 'fluid',
+    priority: 74,
+    regex: new RegExp(`${NUM_OR_RANGE}\\s*(L)`, 'gu'),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!FLUID_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], 'L');
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: 'L', ...parsed };
+    },
+  });
+
+  // Grams / kg / oz near refrigerant keywords
+  rules.push({
+    kind: 'fluid',
+    priority: 74,
+    regex: new RegExp(
+      `${NUM_OR_RANGE}\\s*(grams?|g|kg|oz|ounces?|غرام|جرام|غم|جم|كغ|كجم|أونصة)`,
+      'giu',
+    ),
+    resolve: (match, norm) => {
+      const start = match.index;
+      const end = start + match[0].length;
+      if (!hasStartBoundary(norm, start) || !hasEndBoundary(norm, end)) {
+        return null;
+      }
+      const ctx = extractWindowContext(norm, start, end);
+      if (!REFRIGERANT_MASS_CONTEXT_RE.test(ctx)) {
+        return null;
+      }
+      const canonicalUnit = normalizeUnit(match[3] ?? '');
+      if (!canonicalUnit) {
+        return null;
+      }
+      const parsed = makeRangeQuantities(match[1] ?? '', match[2], canonicalUnit);
+      if (!parsed) {
+        return null;
+      }
+      return { normStart: start, normEnd: end, unit: canonicalUnit, ...parsed };
+    },
+  });
+
+  return rules;
+}
+
+const PATTERN_RULES = buildPatternRules();
+
+function classifyContextDimensionKind(
+  norm: string,
+  start: number,
+  end: number,
+  unit: string,
+): ClaimKind {
+  const ctx = extractWindowContext(norm, start, end);
+  if (unit === 'µm' || unit === 'mil' || CLEARANCE_CONTEXT_RE.test(ctx)) {
+    return 'clearance';
+  }
+  if (FASTENER_CONTEXT_RE.test(ctx)) {
+    return 'fastener';
+  }
+  return 'pipe';
+}
+
+function isQuantityAllowed(
+  quantity: Quantity,
+  allowed: readonly AllowedNumber[],
+): boolean {
+  for (const entry of allowed) {
+    if (sameValue(quantity, { value: entry.value, unit: entry.unit })) {
+      return true;
+    }
+  }
+  return false;
+}
+
+function areAllQuantitiesAllowed(
+  quantities: readonly Quantity[],
+  allowed: readonly AllowedNumber[],
+): boolean {
+  if (quantities.length === 0) {
+    return false;
+  }
+  return quantities.every((q) => isQuantityAllowed(q, allowed));
+}
+
+export function scanClaims(
+  text: string,
+  allowed: AllowedNumber[] = [],
+): ClaimHit[] {
+  if (!text || text.trim().length === 0) {
+    return [];
+  }
+
+  const indexed = buildIndexedNormalized(text);
+  const { norm, origStart, origEnd } = indexed;
+  const protectedSpans = findProtectedTokenSpans(norm);
+
+  const candidates: CandidateMatch[] = [];
+
+  for (const rule of PATTERN_RULES) {
+    rule.regex.lastIndex = 0;
+    let match: RegExpExecArray | null = rule.regex.exec(norm);
+    while (match !== null) {
+      const resolved = rule.resolve(match, norm);
+      if (
+        resolved &&
+        !overlapsAny(resolved.normStart, resolved.normEnd, protectedSpans)
+      ) {
+        const kind =
+          rule.priority === 75 &&
+          (resolved.unit === 'mm' ||
+            resolved.unit === 'in' ||
+            resolved.unit === 'µm' ||
+            resolved.unit === 'mil')
+            ? classifyContextDimensionKind(
+                norm,
+                resolved.normStart,
+                resolved.normEnd,
+                resolved.unit,
+              )
+            : rule.kind;
+
+        candidates.push({
+          normStart: resolved.normStart,
+          normEnd: resolved.normEnd,
+          kind,
+          valueLabel: resolved.valueLabel,
+          unit: resolved.unit,
+          quantities: resolved.quantities,
+          priority: rule.priority,
+        });
+      }
+      if (match[0].length === 0) {
+        rule.regex.lastIndex += 1;
+      }
+      match = rule.regex.exec(norm);
+    }
+  }
+
+  // Prefer higher priority, then longer match, then earlier start.
+  candidates.sort((a, b) => {
+    if (b.priority !== a.priority) {
+      return b.priority - a.priority;
+    }
+    const lenDiff = b.normEnd - b.normStart - (a.normEnd - a.normStart);
+    if (lenDiff !== 0) {
+      return lenDiff;
+    }
+    return a.normStart - b.normStart;
+  });
+
+  const acceptedSpans: Span[] = [];
+  const accepted: CandidateMatch[] = [];
+
+  for (const candidate of candidates) {
+    if (overlapsAny(candidate.normStart, candidate.normEnd, acceptedSpans)) {
+      continue;
+    }
+    acceptedSpans.push({ start: candidate.normStart, end: candidate.normEnd });
+    accepted.push(candidate);
+  }
+
+  accepted.sort((a, b) => a.normStart - b.normStart);
+
+  const hits: ClaimHit[] = [];
+  for (const item of accepted) {
+    if (areAllQuantitiesAllowed(item.quantities, allowed)) {
+      continue;
+    }
+
+    const start = origStart[item.normStart] ?? 0;
+    const end = origEnd[item.normEnd - 1] ?? text.length;
+    hits.push({
+      text: text.slice(start, end),
+      value: item.valueLabel,
+      unit: item.unit,
+      kind: item.kind,
+      start,
+      end,
+    });
+  }
+
+  return hits;
+}
+
+export function maskClaims(text: string, hits: ClaimHit[]): string {
+  if (!text || hits.length === 0) {
+    return text;
+  }
+
+  const ordered = [...hits]
+    .filter(
+      (hit) =>
+        Number.isInteger(hit.start) &&
+        Number.isInteger(hit.end) &&
+        hit.start >= 0 &&
+        hit.end > hit.start &&
+        hit.end <= text.length,
+    )
+    .sort((a, b) => a.start - b.start || b.end - a.end);
+
+  if (ordered.length === 0) {
+    return text;
+  }
+
+  const parts: string[] = [];
+  let cursor = 0;
+
+  for (const hit of ordered) {
+    if (hit.start < cursor) {
+      continue;
+    }
+    parts.push(text.slice(cursor, hit.start));
+    parts.push('{{check}}');
+    cursor = hit.end;
+  }
+
+  parts.push(text.slice(cursor));
+  return parts.join('');
+}
+
+// Bare measurement extractor for user-provided messages so replies like "13 mm"
+// or "4.5 L" are recognized as user-supplied numbers even without repeating
+// surrounding keywords like "socket" or "oil".
+const USER_BARE_UNIT_RE = new RegExp(
+  `${NUM_OR_RANGE}\\s*(mm|cm|in(?:ch(?:es)?)?|"|″|µm|μm|mils?|thou|mL|ml|L|litres?|liters?|quarts?|qts?|gallons?|gals?|g|grams?|kg|oz|lb|lbs|مم|ملم|سم|بوصة|إنش|انش|مل|لتر|غرام|جرام|كغ|كجم)`,
+  'giu',
+);
+
+export function extractAllowedNumbers(
+  text: string,
+  source: AllowedNumber['source'] = 'user',
+): AllowedNumber[] {
+  if (!text || text.trim().length === 0) {
+    return [];
+  }
+
+  const results: AllowedNumber[] = [];
+  const seen = new Set<string>();
+
+  const pushUnique = (value: number, unit: string) => {
+    const canonical = normalizeUnit(unit);
+    if (!canonical || !Number.isFinite(value)) {
+      return;
+    }
+    const key = `${canonical}:${value}`;
+    if (!seen.has(key)) {
+      seen.add(key);
+      results.push({ value, unit: canonical, source });
+    }
+  };
+
+  // 1. All critical hits found in the text (split ranges into both endpoints).
+  const indexed = buildIndexedNormalized(text);
+  const hits = scanClaims(text, []);
+  for (const hit of hits) {
+    if (hit.unit.startsWith('M:')) {
+      const mParts = hit.value.split('x');
+      const diameter = Number(mParts[0]);
+      if (Number.isFinite(diameter)) {
+        pushUnique(diameter, hit.unit);
+        pushUnique(diameter, 'M');
+      }
+      continue;
+    }
+
+    const negRangeMatch =
+      /^(-?[0-9]+(?:\.[0-9]+)?)-(-?[0-9]+(?:\.[0-9]+)?)$/.exec(hit.value);
+    if (negRangeMatch && negRangeMatch[1] && negRangeMatch[2]) {
+      const v1 = parseNumericExpression(negRangeMatch[1]);
+      const v2 = parseNumericExpression(negRangeMatch[2]);
+      if (v1 !== null) {
+        pushUnique(v1, hit.unit);
+      }
+      if (v2 !== null) {
+        pushUnique(v2, hit.unit);
+      }
+      continue;
+    }
+
+    const rangeParts = hit.value.split('-');
+    if (
+      rangeParts.length === 2 &&
+      !hit.value.includes('/') &&
+      rangeParts[0] &&
+      rangeParts[1]
+    ) {
+      const v1 = parseNumericExpression(rangeParts[0]);
+      const v2 = parseNumericExpression(rangeParts[1]);
+      if (v1 !== null) {
+        pushUnique(v1, hit.unit);
+      }
+      if (v2 !== null) {
+        pushUnique(v2, hit.unit);
+      }
+      continue;
+    }
+
+    const single = parseNumericExpression(hit.value);
+    if (single !== null) {
+      pushUnique(single, hit.unit);
+    }
+  }
+
+  // 2. Also capture bare measurements the user typed directly (e.g. "13 mm", "3/4 inch", "4.5 L").
+  USER_BARE_UNIT_RE.lastIndex = 0;
+  let match: RegExpExecArray | null = USER_BARE_UNIT_RE.exec(indexed.norm);
+  while (match !== null) {
+    const start = match.index;
+    const end = start + match[0].length;
+    const rawUnit = (match[3] ?? '').trim();
+    const okBoundary =
+      hasStartBoundary(indexed.norm, start) &&
+      (rawUnit === '"' || rawUnit === '″' || hasEndBoundary(indexed.norm, end));
+
+    if (okBoundary) {
+      const canonical = normalizeUnit(rawUnit);
+      if (canonical) {
+        const v1 = parseNumericExpression(match[1] ?? '');
+        if (v1 !== null) {
+          pushUnique(v1, canonical);
+        }
+        if (match[2]) {
+          const v2 = parseNumericExpression(match[2]);
+          if (v2 !== null) {
+            pushUnique(v2, canonical);
+          }
+        }
+      }
+    }
+    match = USER_BARE_UNIT_RE.exec(indexed.norm);
+  }
+
+  return results;
+}
diff --git a/projects/sanad/product/src/modules/claims/units.ts b/projects/sanad/product/src/modules/claims/units.ts
new file mode 100644
index 0000000..2faac74
--- /dev/null
+++ b/projects/sanad/product/src/modules/claims/units.ts
@@ -0,0 +1,1009 @@
+// Pure module usable in both browser and server; intentionally omits 'server-only'.
+
+export type ClaimKind =
+  | 'torque'
+  | 'pressure'
+  | 'electrical'
+  | 'fastener'
+  | 'clearance'
+  | 'pipe'
+  | 'fluid'
+  | 'chemical'
+  | 'temperature';
+
+export type Quantity = {
+  value: number;
+  unit: string;
+};
+
+export type UnitDimension =
+  | 'torque'
+  | 'pressure'
+  | 'voltage'
+  | 'current'
+  | 'power'
+  | 'resistance'
+  | 'capacity'
+  | 'wire_area'
+  | 'length'
+  | 'volume'
+  | 'mass'
+  | 'dose_mass_vol'
+  | 'dose_vol_vol'
+  | 'dose_mass_area'
+  | 'dose_vol_area'
+  | 'temperature'
+  | 'nominal';
+
+type UnitSpec = {
+  canonical: string;
+  dimension: UnitDimension;
+  toBase: (value: number) => number;
+  fromBase: (value: number) => number;
+  aliases: readonly string[];
+};
+
+const linear = (factor: number) => ({
+  toBase: (v: number) => v * factor,
+  fromBase: (v: number) => v / factor,
+});
+
+const UNIT_SPECS: readonly UnitSpec[] = [
+  // Torque (base: Nm)
+  {
+    canonical: 'Nm',
+    dimension: 'torque',
+    ...linear(1),
+    aliases: [
+      'nm',
+      'n·m',
+      'n.m',
+      'n-m',
+      'n m',
+      'n*m',
+      'newton-meter',
+      'newton-metre',
+      'newton meter',
+      'newton metre',
+      'newton-meters',
+      'newton-metres',
+      'newton meters',
+      'newton metres',
+      'نيوتن متر',
+      'نيوتن.متر',
+      'نيوتن·متر',
+      'نيوتن-متر',
+      'نيوتن/متر',
+      'ن.م',
+      'ن·م',
+    ],
+  },
+  {
+    canonical: 'kgf·m',
+    dimension: 'torque',
+    ...linear(9.80665),
+    aliases: [
+      'kgf·m',
+      'kgf.m',
+      'kgf-m',
+      'kgf m',
+      'kgfm',
+      'kg·m',
+      'kg.m',
+      'kg-m',
+      'kgm',
+      'كجم متر',
+      'كجم.متر',
+      'كجم·متر',
+      'كغ متر',
+      'كغ.م',
+      'كغ·م',
+    ],
+  },
+  {
+    canonical: 'ft-lb',
+    dimension: 'torque',
+    ...linear(1.3558179483314004),
+    aliases: [
+      'ft-lb',
+      'ft-lbs',
+      'ft·lb',
+      'ft·lbs',
+      'ft.lb',
+      'ft.lbs',
+      'ft lb',
+      'ft lbs',
+      'ftlb',
+      'ftlbs',
+      'lb-ft',
+      'lbs-ft',
+      'lb·ft',
+      'lb.ft',
+      'lb ft',
+      'lbs ft',
+      'lbft',
+      'foot-pound',
+      'foot-pounds',
+      'foot pound',
+      'foot pounds',
+      'قدم رطل',
+      'قدم-رطل',
+      'رطل قدم',
+      'رطل-قدم',
+    ],
+  },
+  {
+    canonical: 'in-lb',
+    dimension: 'torque',
+    ...linear(0.1129848290276167),
+    aliases: [
+      'in-lb',
+      'in-lbs',
+      'in·lb',
+      'in·lbs',
+      'in.lb',
+      'in.lbs',
+      'in lb',
+      'in lbs',
+      'inlb',
+      'inlbs',
+      'lb-in',
+      'lbs-in',
+      'lb·in',
+      'lb.in',
+      'lb in',
+      'lbs in',
+      'lbin',
+      'inch-pound',
+      'inch-pounds',
+      'inch pound',
+      'inch pounds',
+      'بوصة رطل',
+      'إنش رطل',
+      'انش رطل',
+    ],
+  },
+
+  // Pressure (base: kPa)
+  {
+    canonical: 'Pa',
+    dimension: 'pressure',
+    ...linear(0.001),
+    aliases: ['pa', 'pascal', 'pascals', 'باسكال'],
+  },
+  {
+    canonical: 'kPa',
+    dimension: 'pressure',
+    ...linear(1),
+    aliases: ['kpa', 'kilopascal', 'kilopascals', 'كيلوباسكال', 'كيلو باسكال'],
+  },
+  {
+    canonical: 'MPa',
+    dimension: 'pressure',
+    ...linear(1000),
+    aliases: [
+      'mpa',
+      'megapascal',
+      'megapascals',
+      'ميغاباسكال',
+      'ميجاباسكال',
+      'ميغا باسكال',
+      'ميجا باسكال',
+    ],
+  },
+  {
+    canonical: 'bar',
+    dimension: 'pressure',
+    ...linear(100),
+    aliases: ['bar', 'bars', 'بار'],
+  },
+  {
+    canonical: 'psi',
+    dimension: 'pressure',
+    ...linear(6.894757293168361),
+    aliases: [
+      'psi',
+      'psig',
+      'psia',
+      'رطل/بوصة مربعة',
+      'رطل لكل بوصة مربعة',
+      'بي اس اي',
+    ],
+  },
+
+  // Electrical: Voltage (base: V)
+  {
+    canonical: 'mV',
+    dimension: 'voltage',
+    ...linear(0.001),
+    aliases: ['mv', 'millivolt', 'millivolts', 'ملي فولت', 'ميللي فولت', 'مللي فولت'],
+  },
+  {
+    canonical: 'V',
+    dimension: 'voltage',
+    ...linear(1),
+    aliases: ['v', 'volt', 'volts', 'vac', 'vdc', 'v ac', 'v dc', 'فولت'],
+  },
+  {
+    canonical: 'kV',
+    dimension: 'voltage',
+    ...linear(1000),
+    aliases: ['kv', 'kilovolt', 'kilovolts', 'كيلوفولت', 'كيلو فولت'],
+  },
+
+  // Electrical: Current (base: A)
+  {
+    canonical: 'mA',
+    dimension: 'current',
+    ...linear(0.001),
+    aliases: [
+      'ma',
+      'milliamp',
+      'milliamps',
+      'milliampere',
+      'milliamperes',
+      'ملي أمبير',
+      'ملي امبير',
+      'ميللي أمبير',
+      'مللي أمبير',
+    ],
+  },
+  {
+    canonical: 'A',
+    dimension: 'current',
+    ...linear(1),
+    aliases: ['a', 'amp', 'amps', 'ampere', 'amperes', 'أمبير', 'امبير'],
+  },
+
+  // Electrical: Power (base: W)
+  {
+    canonical: 'mW',
+    dimension: 'power',
+    ...linear(0.001),
+    aliases: ['mw', 'milliwatt', 'milliwatts', 'ملي واط', 'ملي وات'],
+  },
+  {
+    canonical: 'W',
+    dimension: 'power',
+    ...linear(1),
+    aliases: ['w', 'watt', 'watts', 'واط', 'وات'],
+  },
+  {
+    canonical: 'kW',
+    dimension: 'power',
+    ...linear(1000),
+    aliases: [
+      'kw',
+      'kilowatt',
+      'kilowatts',
+      'كيلوواط',
+      'كيلو واط',
+      'كيلوات',
+      'كيلو وات',
+    ],
+  },
+
+  // Electrical: Resistance (base: Ω)
+  {
+    canonical: 'Ω',
+    dimension: 'resistance',
+    ...linear(1),
+    aliases: ['ω', 'ohm', 'ohms', 'أوم', 'اوم'],
+  },
+  {
+    canonical: 'kΩ',
+    dimension: 'resistance',
+    ...linear(1000),
+    aliases: ['kω', 'kohm', 'kohms', 'كيلو أوم', 'كيلوأوم', 'كيلو اوم'],
+  },
+  {
+    canonical: 'MΩ',
+    dimension: 'resistance',
+    ...linear(1_000_000),
+    aliases: ['mω', 'mohm', 'mohms', 'ميغا أوم', 'ميجا أوم', 'ميغا اوم'],
+  },
+
+  // Electrical: Capacity (base: Ah)
+  {
+    canonical: 'mAh',
+    dimension: 'capacity',
+    ...linear(0.001),
+    aliases: ['mah', 'ملي أمبير ساعة', 'ملي امبير ساعة', 'مللي أمبير ساعة'],
+  },
+  {
+    canonical: 'Ah',
+    dimension: 'capacity',
+    ...linear(1),
+    aliases: [
+      'ah',
+      'amp-hour',
+      'amp-hours',
+      'amp hour',
+      'amp hours',
+      'أمبير ساعة',
+      'امبير ساعة',
+      'أمبير/ساعة',
+    ],
+  },
+
+  // Electrical: Wire cross-section (base: mm²)
+  {
+    canonical: 'mm²',
+    dimension: 'wire_area',
+    ...linear(1),
+    aliases: [
+      'mm²',
+      'mm2',
+      'sq mm',
+      'sqmm',
+      'mm^2',
+      'مم²',
+      'مم2',
+      'ملم²',
+      'ملم2',
+      'مليمتر مربع',
+      'ملليمتر مربع',
+    ],
+  },
+  {
+    canonical: 'AWG',
+    dimension: 'wire_area',
+    toBase: (awg: number) => 0.012668 * Math.pow(92, (36 - awg) / 19.5),
+    fromBase: (mm2: number) => {
+      if (mm2 <= 0) {
+        return Number.NaN;
+      }
+      return 36 - (19.5 * Math.log(mm2 / 0.012668)) / Math.log(92);
+    },
+    aliases: ['awg', 'gauge', 'wire gauge'],
+  },
+
+  // Length (base: mm)
+  {
+    canonical: 'µm',
+    dimension: 'length',
+    ...linear(0.001),
+    aliases: ['µm', 'μm', 'um', 'micron', 'microns', 'ميكرون', 'ميكرومتر'],
+  },
+  {
+    canonical: 'mil',
+    dimension: 'length',
+    ...linear(0.0254),
+    aliases: ['mil', 'mils', 'thou'],
+  },
+  {
+    canonical: 'mm',
+    dimension: 'length',
+    ...linear(1),
+    aliases: [
+      'mm',
+      'millimeter',
+      'millimeters',
+      'millimetre',
+      'millimetres',
+      'مم',
+      'ملم',
+      'مليمتر',
+      'ملليمتر',
+    ],
+  },
+  {
+    canonical: 'cm',
+    dimension: 'length',
+    ...linear(10),
+    aliases: [
+      'cm',
+      'centimeter',
+      'centimeters',
+      'centimetre',
+      'centimetres',
+      'سم',
+      'سنتيمتر',
+    ],
+  },
+  {
+    canonical: 'in',
+    dimension: 'length',
+    ...linear(25.4),
+    aliases: ['in', '"', '″', 'inch', 'inches', 'بوصة', 'إنش', 'انش'],
+  },
+  {
+    canonical: 'm',
+    dimension: 'length',
+    ...linear(1000),
+    aliases: ['m', 'meter', 'meters', 'metre', 'metres', 'م', 'متر'],
+  },
+
+  // Volume / Fluid (base: mL)
+  {
+    canonical: 'mL',
+    dimension: 'volume',
+    ...linear(1),
+    aliases: [
+      'ml',
+      'milliliter',
+      'milliliters',
+      'millilitre',
+      'millilitres',
+      'cc',
+      'cm³',
+      'cm3',
+      'مل',
+      'مليلتر',
+      'ملليلتر',
+      'سم³',
+      'سم3',
+    ],
+  },
+  {
+    canonical: 'fl oz',
+    dimension: 'volume',
+    ...linear(29.5735295625),
+    aliases: ['fl oz', 'fl. oz.', 'fl.oz', 'fluid ounce', 'fluid ounces'],
+  },
+  {
+    canonical: 'qt',
+    dimension: 'volume',
+    ...linear(946.352946),
+    aliases: ['qt', 'qts', 'quart', 'quarts', 'كوارت'],
+  },
+  {
+    canonical: 'L',
+    dimension: 'volume',
+    ...linear(1000),
+    aliases: ['l', 'liter', 'liters', 'litre', 'litres', 'لتر', 'لترات', 'ليتر'],
+  },
+  {
+    canonical: 'gal',
+    dimension: 'volume',
+    ...linear(3785.411784),
+    aliases: ['gal', 'gals', 'gallon', 'gallons', 'غالون', 'جالون'],
+  },
+
+  // Mass (base: g)
+  {
+    canonical: 'mg',
+    dimension: 'mass',
+    ...linear(0.001),
+    aliases: ['mg', 'milligram', 'milligrams', 'ملغ', 'مليغرام', 'مليجرام'],
+  },
+  {
+    canonical: 'g',
+    dimension: 'mass',
+    ...linear(1),
+    aliases: ['g', 'gr', 'gram', 'grams', 'غرام', 'جرام', 'غم', 'جم'],
+  },
+  {
+    canonical: 'oz',
+    dimension: 'mass',
+    ...linear(28.349523125),
+    aliases: ['oz', 'ounce', 'ounces', 'أونصة', 'اونصة', 'أوقية'],
+  },
+  {
+    canonical: 'lb',
+    dimension: 'mass',
+    ...linear(453.59237),
+    aliases: ['lb', 'lbs', 'pound', 'pounds', 'رطل'],
+  },
+  {
+    canonical: 'kg',
+    dimension: 'mass',
+    ...linear(1000),
+    aliases: [
+      'kg',
+      'kgs',
+      'kilogram',
+      'kilograms',
+      'كغ',
+      'كجم',
+      'كيلوغرام',
+      'كيلوجرام',
+      'كيلو',
+    ],
+  },
+
+  // Chemical dose: mass/volume (base: g/L)
+  {
+    canonical: 'mg/L',
+    dimension: 'dose_mass_vol',
+    ...linear(0.001),
+    aliases: [
+      'mg/l',
+      'mg per l',
+      'mg per litre',
+      'mg per liter',
+      'ppm',
+      'ملغ/لتر',
+      'مليغرام/لتر',
+      'ملغ لكل لتر',
+      'مليغرام لكل لتر',
+    ],
+  },
+  {
+    canonical: 'g/L',
+    dimension: 'dose_mass_vol',
+    ...linear(1),
+    aliases: [
+      'g/l',
+      'g per l',
+      'g per litre',
+      'g per liter',
+      'gram per litre',
+      'grams per litre',
+      'gram per liter',
+      'grams per liter',
+      'غرام/لتر',
+      'جرام/لتر',
+      'غم/لتر',
+      'غرام لكل لتر',
+      'جرام لكل لتر',
+      'غم لكل لتر',
+      'غرام في اللتر',
+      'جرام في اللتر',
+    ],
+  },
+  {
+    canonical: 'kg/L',
+    dimension: 'dose_mass_vol',
+    ...linear(1000),
+    aliases: ['kg/l', 'kg per l', 'kg per litre', 'kg per liter', 'كغ/لتر', 'كجم/لتر'],
+  },
+
+  // Chemical dose: volume/volume (base: mL/L)
+  {
+    canonical: 'mL/L',
+    dimension: 'dose_vol_vol',
+    ...linear(1),
+    aliases: [
+      'ml/l',
+      'ml per l',
+      'ml per litre',
+      'ml per liter',
+      'cc/l',
+      'cc per l',
+      'cc per litre',
+      'cc per liter',
+      'مل/لتر',
+      'مل لكل لتر',
+      'مليلتر لكل لتر',
+      'مل في اللتر',
+      'سم³/لتر',
+      'سم3/لتر',
+    ],
+  },
+  {
+    canonical: 'L/L',
+    dimension: 'dose_vol_vol',
+    ...linear(1000),
+    aliases: ['l/l', 'l per l', 'l per litre', 'l per liter', 'لتر/لتر', 'لتر لكل لتر'],
+  },
+
+  // Chemical dose: mass/area (base: g/ha; 1 ha = 10 dunums = 10,000 m²)
+  {
+    canonical: 'g/ha',
+    dimension: 'dose_mass_area',
+    ...linear(1),
+    aliases: [
+      'g/ha',
+      'g per ha',
+      'g per hectare',
+      'grams per hectare',
+      'غرام/هكتار',
+      'جرام/هكتار',
+      'غرام لكل هكتار',
+      'جرام لكل هكتار',
+    ],
+  },
+  {
+    canonical: 'g/dunum',
+    dimension: 'dose_mass_area',
+    ...linear(10),
+    aliases: [
+      'g/dunum',
+      'g/donum',
+      'g per dunum',
+      'g per donum',
+      'grams per dunum',
+      'غرام/دونم',
+      'جرام/دونم',
+      'غرام لكل دونم',
+      'جرام لكل دونم',
+      'غم لكل دونم',
+    ],
+  },
+  {
+    canonical: 'kg/ha',
+    dimension: 'dose_mass_area',
+    ...linear(1000),
+    aliases: [
+      'kg/ha',
+      'kg per ha',
+      'kg per hectare',
+      'كغ/هكتار',
+      'كجم/هكتار',
+      'كيلو/هكتار',
+      'كغ لكل هكتار',
+      'كجم لكل هكتار',
+      'كيلوغرام لكل هكتار',
+    ],
+  },
+  {
+    canonical: 'kg/dunum',
+    dimension: 'dose_mass_area',
+    ...linear(10_000),
+    aliases: [
+      'kg/dunum',
+      'kg/donum',
+      'kg per dunum',
+      'kg per donum',
+      'كغ/دونم',
+      'كجم/دونم',
+      'كيلو/دونم',
+      'كغ لكل دونم',
+      'كجم لكل دونم',
+      'كيلوغرام لكل دونم',
+      'كيلو لكل دونم',
+    ],
+  },
+  {
+    canonical: 'g/m²',
+    dimension: 'dose_mass_area',
+    ...linear(10_000),
+    aliases: ['g/m²', 'g/m2', 'g per m²', 'g per m2', 'غرام لكل متر مربع', 'جرام لكل متر مربع'],
+  },
+
+  // Chemical dose: volume/area (base: mL/ha)
+  {
+    canonical: 'mL/ha',
+    dimension: 'dose_vol_area',
+    ...linear(1),
+    aliases: ['ml/ha', 'ml per ha', 'ml per hectare', 'مل/هكتار', 'مل لكل هكتار'],
+  },
+  {
+    canonical: 'mL/dunum',
+    dimension: 'dose_vol_area',
+    ...linear(10),
+    aliases: [
+      'ml/dunum',
+      'ml/donum',
+      'ml per dunum',
+      'ml per donum',
+      'مل/دونم',
+      'مل لكل دونم',
+      'مليلتر لكل دونم',
+    ],
+  },
+  {
+    canonical: 'L/ha',
+    dimension: 'dose_vol_area',
+    ...linear(1000),
+    aliases: ['l/ha', 'l per ha', 'l per hectare', 'litres per hectare', 'liters per hectare', 'لتر/هكتار', 'لتر لكل هكتار'],
+  },
+  {
+    canonical: 'L/dunum',
+    dimension: 'dose_vol_area',
+    ...linear(10_000),
+    aliases: [
+      'l/dunum',
+      'l/donum',
+      'l per dunum',
+      'l per donum',
+      'litres per dunum',
+      'liters per dunum',
+      'لتر/دونم',
+      'لتر لكل دونم',
+    ],
+  },
+
+  // Temperature (base: °C)
+  {
+    canonical: '°C',
+    dimension: 'temperature',
+    toBase: (c: number) => c,
+    fromBase: (c: number) => c,
+    aliases: [
+      '°c',
+      '°',
+      '℃',
+      'deg',
+      'degree',
+      'degrees',
+      'deg c',
+      'degc',
+      'degrees c',
+      'degree c',
+      'celsius',
+      'degrees celsius',
+      '°م',
+      'م°',
+      'درجة',
+      'درجه',
+      'درجات',
+      'درجة مئوية',
+      'درجات مئوية',
+      'درجه مئويه',
+      'مئوية',
+      'سيلسيوس',
+      'درجة سيلسيوس',
+    ],
+  },
+  {
+    canonical: '°F',
+    dimension: 'temperature',
+    toBase: (f: number) => ((f - 32) * 5) / 9,
+    fromBase: (c: number) => (c * 9) / 5 + 32,
+    aliases: [
+      '°f',
+      '℉',
+      'deg f',
+      'degf',
+      'degrees f',
+      'degree f',
+      'fahrenheit',
+      'degrees fahrenheit',
+      '°ف',
+      'ف°',
+      'درجة فهرنهايت',
+      'فهرنهايت',
+    ],
+  },
+  {
+    canonical: 'K',
+    dimension: 'temperature',
+    toBase: (k: number) => k - 273.15,
+    fromBase: (c: number) => c + 273.15,
+    aliases: ['kelvin', 'كلفن'],
+  },
+
+  // Nominal exact identifiers (non-convertible)
+  {
+    canonical: 'M',
+    dimension: 'nominal',
+    ...linear(1),
+    aliases: ['m-thread'],
+  },
+  {
+    canonical: 'DN',
+    dimension: 'nominal',
+    ...linear(1),
+    aliases: ['dn'],
+  },
+  {
+    canonical: 'PN',
+    dimension: 'nominal',
+    ...linear(1),
+    aliases: ['pn'],
+  },
+  {
+    canonical: 'BSP',
+    dimension: 'nominal',
+    ...linear(1),
+    aliases: ['bsp', 'bspt', 'bspp'],
+  },
+  {
+    canonical: 'NPT',
+    dimension: 'nominal',
+    ...linear(1),
+    aliases: ['npt', 'nptf'],
+  },
+  {
+    canonical: 'Torx',
+    dimension: 'nominal',
+    ...linear(1),
+    aliases: ['torx'],
+  },
+];
+
+const ARABIC_DIACRITICS =
+  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
+
+export function normalizeDigits(text: string): string {
+  let out = '';
+  for (let i = 0; i < text.length; i += 1) {
+    const code = text.charCodeAt(i);
+    if (code >= 0x0660 && code <= 0x0669) {
+      out += String(code - 0x0660);
+    } else if (code >= 0x06f0 && code <= 0x06f9) {
+      out += String(code - 0x06f0);
+    } else if (code === 0x066b) {
+      out += '.';
+    } else {
+      out += text[i] ?? '';
+    }
+  }
+  return out;
+}
+
+function cleanUnitKey(unit: string): string {
+  return normalizeDigits(unit)
+    .replace(ARABIC_DIACRITICS, '')
+    .replace(/\u200f|\u200e/g, '')
+    .replace(/[−–—]/g, '-')
+    .replace(/\s+/g, ' ')
+    .trim()
+    .toLowerCase();
+}
+
+const SPEC_BY_ALIAS = new Map<string, UnitSpec>();
+const SPEC_BY_CANONICAL = new Map<string, UnitSpec>();
+
+for (const spec of UNIT_SPECS) {
+  SPEC_BY_CANONICAL.set(spec.canonical, spec);
+  SPEC_BY_ALIAS.set(cleanUnitKey(spec.canonical), spec);
+  for (const alias of spec.aliases) {
+    SPEC_BY_ALIAS.set(cleanUnitKey(alias), spec);
+  }
+}
+
+// Preserve case sensitivity for units where case distinguishes scale:
+// mW vs MW (milliwatt vs megawatt), MΩ vs mΩ, M (thread) vs m (metre).
+function lookupUnitSpec(rawUnit: string): UnitSpec | null {
+  const trimmed = rawUnit.trim();
+  if (trimmed.length === 0) {
+    return null;
+  }
+
+  if (trimmed === 'M') {
+    return SPEC_BY_CANONICAL.get('M') ?? null;
+  }
+  if (trimmed === 'MΩ' || trimmed === 'MOhm' || trimmed === 'MOhms') {
+    return SPEC_BY_CANONICAL.get('MΩ') ?? null;
+  }
+  if (trimmed === 'MPa') {
+    return SPEC_BY_CANONICAL.get('MPa') ?? null;
+  }
+  if (trimmed === 'mV') {
+    return SPEC_BY_CANONICAL.get('mV') ?? null;
+  }
+  if (trimmed === 'mA') {
+    return SPEC_BY_CANONICAL.get('mA') ?? null;
+  }
+  if (trimmed === 'mW') {
+    return SPEC_BY_CANONICAL.get('mW') ?? null;
+  }
+  if (trimmed === 'mAh') {
+    return SPEC_BY_CANONICAL.get('mAh') ?? null;
+  }
+  if (trimmed === 'mL' || trimmed === 'ml') {
+    return SPEC_BY_CANONICAL.get('mL') ?? null;
+  }
+  if (trimmed === 'K') {
+    return SPEC_BY_CANONICAL.get('K') ?? null;
+  }
+  if (trimmed === 'C') {
+    return SPEC_BY_CANONICAL.get('°C') ?? null;
+  }
+  if (trimmed === 'F') {
+    return SPEC_BY_CANONICAL.get('°F') ?? null;
+  }
+
+  const key = cleanUnitKey(trimmed);
+  return SPEC_BY_ALIAS.get(key) ?? null;
+}
+
+export function normalizeUnit(unit: string): string | null {
+  const trimmed = unit.trim();
+  if (/^M:[0-9]+(?:\.[0-9]+)?$/.test(trimmed)) {
+    return trimmed;
+  }
+  const spec = lookupUnitSpec(trimmed);
+  return spec ? spec.canonical : null;
+}
+
+export function getUnitDimension(unit: string): UnitDimension | null {
+  if (/^M:[0-9]+(?:\.[0-9]+)?$/.test(unit.trim())) {
+    return 'nominal';
+  }
+  return lookupUnitSpec(unit)?.dimension ?? null;
+}
+
+export function convert(
+  value: number,
+  fromUnit: string,
+  toUnit: string,
+): number | null {
+  if (!Number.isFinite(value)) {
+    return null;
+  }
+
+  const fromNorm = normalizeUnit(fromUnit);
+  const toNorm = normalizeUnit(toUnit);
+  if (!fromNorm || !toNorm) {
+    return null;
+  }
+
+  if (fromNorm === toNorm) {
+    return value;
+  }
+
+  const fromSpec = SPEC_BY_CANONICAL.get(fromNorm);
+  const toSpec = SPEC_BY_CANONICAL.get(toNorm);
+  if (!fromSpec || !toSpec) {
+    return null;
+  }
+
+  if (
+    fromSpec.dimension === 'nominal' ||
+    toSpec.dimension === 'nominal' ||
+    fromSpec.dimension !== toSpec.dimension
+  ) {
+    return null;
+  }
+
+  const baseValue = fromSpec.toBase(value);
+  const converted = toSpec.fromBase(baseValue);
+  if (!Number.isFinite(converted)) {
+    return null;
+  }
+  return converted;
+}
+
+export function sameValue(
+  a: Quantity,
+  b: Quantity,
+  tolerance = 0.01,
+): boolean {
+  if (
+    !Number.isFinite(a.value) ||
+    !Number.isFinite(b.value) ||
+    !Number.isFinite(tolerance) ||
+    tolerance < 0
+  ) {
+    return false;
+  }
+
+  const normA = normalizeUnit(a.unit);
+  const normB = normalizeUnit(b.unit);
+  if (!normA || !normB) {
+    return false;
+  }
+
+  // Exact match for pitched metric thread tokens like M:1.25
+  if (normA.startsWith('M:') || normB.startsWith('M:')) {
+    if (normA !== normB) {
+      return false;
+    }
+    return numbersWithinTolerance(a.value, b.value, tolerance);
+  }
+
+  const specA = SPEC_BY_CANONICAL.get(normA);
+  const specB = SPEC_BY_CANONICAL.get(normB);
+  if (!specA || !specB) {
+    return false;
+  }
+
+  if (specA.dimension === 'nominal' || specB.dimension === 'nominal') {
+    if (specA.canonical !== specB.canonical) {
+      return false;
+    }
+    return numbersWithinTolerance(a.value, b.value, tolerance);
+  }
+
+  if (specA.dimension !== specB.dimension) {
+    return false;
+  }
+
+  const baseA = specA.toBase(a.value);
+  const baseB = specB.toBase(b.value);
+  if (!Number.isFinite(baseA) || !Number.isFinite(baseB)) {
+    return false;
+  }
+
+  return numbersWithinTolerance(baseA, baseB, tolerance);
+}
+
+function numbersWithinTolerance(
+  a: number,
+  b: number,
+  tolerance: number,
+): boolean {
+  const diff = Math.abs(a - b);
+  if (diff <= 1e-9) {
+    return true;
+  }
+  const scale = Math.max(Math.abs(a), Math.abs(b));
+  if (scale === 0) {
+    return diff === 0;
+  }
+  return diff / scale <= tolerance;
+}
diff --git a/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx b/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx
new file mode 100644
index 0000000..6720306
--- /dev/null
+++ b/projects/sanad/product/src/modules/expert/components/AnswerCard.tsx
@@ -0,0 +1,365 @@
+'use client';
+
+import { useCallback, useState } from 'react';
+import {
+  Camera,
+  FolderPlus,
+  MessageSquare,
+  Ruler,
+  TriangleAlert,
+  Wrench,
+} from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  CardContent,
+  CardFooter,
+  CardHeader,
+  Confidence,
+  LinkButton,
+  Notice,
+  RichText,
+  RiskBadge,
+  TrustBadge,
+} from '@/components/ui';
+import type { LocaleCode, TrustLevel } from '@/db/schema';
+import { cn } from '@/lib/cn';
+import {
+  formatSpokenAnswerText,
+  normalizeConfidenceScore,
+  type ExpertAnswer,
+  type ExpertAskFor,
+  type ExpertSuggestProject,
+  type StoredClaimCheck,
+} from '../types';
+import { SpeakButton } from './SpeakButton';
+
+function CheckManualMarker() {
+  const tClaims = useTranslations('claims');
+  const [expanded, setExpanded] = useState(false);
+
+  return (
+    <span className="inline-flex flex-wrap items-baseline gap-1 align-baseline">
+      <button
+        type="button"
+        data-testid="claim-check-marker"
+        aria-expanded={expanded}
+        aria-label={tClaims('checkManualButtonLabel')}
+        title={tClaims('checkManualExplain')}
+        onClick={() => setExpanded((prev) => !prev)}
+        className="inline-flex cursor-pointer items-center gap-1 rounded-control border border-warning/40 bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning transition-colors duration-150 hover:border-warning"
+      >
+        <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
+        <span>{tClaims('checkManual')}</span>
+      </button>
+      {expanded ? (
+        <span
+          role="note"
+          className="ms-1 inline rounded-control border border-warning/30 bg-warning-soft px-2 py-0.5 text-xs text-ink"
+        >
+          {tClaims('checkManualExplain')}
+        </span>
+      ) : null}
+    </span>
+  );
+}
+
+export type AnswerCardProps = {
+  answer: ExpertAnswer;
+  trust?: TrustLevel;
+  checks?: StoredClaimCheck;
+  locale: LocaleCode;
+  linkedProjectId?: string | null;
+  busy?: boolean;
+  makingProject?: boolean;
+  onRequestPhoto?: (item: ExpertAskFor) => void;
+  onRequestMeasurement?: (item: ExpertAskFor) => void;
+  onRequestText?: (item: ExpertAskFor) => void;
+  onSendFollowUp?: (question: string) => void;
+  onMakeProject?: (suggestion: ExpertSuggestProject | null) => void;
+  className?: string;
+};
+
+export function AnswerCard({
+  answer,
+  trust = 'general_ai',
+  checks,
+  locale,
+  linkedProjectId = null,
+  busy = false,
+  makingProject = false,
+  onRequestPhoto,
+  onRequestMeasurement,
+  onRequestText,
+  onSendFollowUp,
+  onMakeProject,
+  className,
+}: AnswerCardProps) {
+  const t = useTranslations('expert');
+  const tClaims = useTranslations('claims');
+
+  const renderToken = useCallback((token: string) => {
+    if (token === 'check') {
+      return <CheckManualMarker />;
+    }
+    return undefined;
+  }, []);
+
+  const safetyMessage = answer.safety.message.trim();
+  const showSafetyNotice = answer.safety.stopNow || safetyMessage.length > 0;
+  const safetyTone =
+    answer.safety.stopNow ||
+    answer.safety.level === 'professional_only' ||
+    answer.safety.level === 'high'
+      ? 'danger'
+      : answer.safety.level === 'caution'
+        ? 'warning'
+        : 'info';
+
+  const spokenText = formatSpokenAnswerText(
+    answer,
+    tClaims('checkManualSpoken'),
+  );
+
+  return (
+    <Card
+      as="article"
+      padding="md"
+      data-testid="expert-answer-card"
+      className={cn('flex flex-col gap-4', className)}
+    >
+      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
+        <div className="flex flex-wrap items-center gap-2">
+          <TrustBadge level={trust} />
+          <RiskBadge level={answer.safety.level} />
+        </div>
+      </CardHeader>
+
+      <CardContent className="mt-0 flex flex-col gap-4">
+        {/* 1. Stop or safety notice */}
+        {showSafetyNotice ? (
+          <Notice
+            tone={safetyTone}
+            live={answer.safety.stopNow}
+            title={
+              answer.safety.stopNow
+                ? t('safety.stopTitle')
+                : t('safety.noticeTitle')
+            }
+          >
+            {safetyMessage}
+          </Notice>
+        ) : null}
+
+        {/* 2. Next step (action colour) */}
+        <div
+          data-testid="answer-next-step"
+          className="rounded-card border border-action/30 border-s-4 border-s-action bg-action-soft p-4 text-start"
+        >
+          <p className="text-xs font-semibold uppercase tracking-wide text-action-hover">
+            {t('answer.nextStep')}
+          </p>
+          <RichText
+            text={answer.nextStep}
+            renderToken={renderToken}
+            className="mt-1.5 text-base font-medium text-ink"
+          />
+        </div>
+
+        {/* 3. Answer */}
+        <div data-testid="answer-body" className="max-w-[68ch]">
+          <RichText text={answer.answer} renderToken={renderToken} />
+        </div>
+
+        {checks?.masked ? (
+          <p className="text-xs text-muted">{t('answer.maskedNote')}</p>
+        ) : checks?.rewritten ? (
+          <p className="text-xs text-muted">{t('answer.rewrittenNote')}</p>
+        ) : null}
+
+        {/* 4. Identified with Confidence */}
+        {answer.identified.length > 0 ? (
+          <div className="flex flex-col gap-2 border-t border-line pt-3">
+            <h3 className="text-sm font-semibold text-ink">
+              {t('answer.identifiedHeading')}
+            </h3>
+            <ul className="flex flex-col gap-2">
+              {answer.identified.map((item, idx) => (
+                <li
+                  key={`${item.name}-${idx}`}
+                  className="flex flex-col gap-1.5 rounded-control border border-line bg-page p-3"
+                >
+                  <div className="flex flex-wrap items-center justify-between gap-2">
+                    <span className="text-sm font-semibold text-ink">
+                      {item.name}
+                    </span>
+                    <Confidence
+                      value={normalizeConfidenceScore(item.confidence)}
+                    />
+                  </div>
+                  <p className="text-sm text-muted">{item.basis}</p>
+                </li>
+              ))}
+            </ul>
````

Cut off after 3000 of 10036 lines. See the rest with: git show a248bec
