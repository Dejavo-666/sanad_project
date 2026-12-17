# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `f7f7d52`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0063_lesson_editor.sql                 |    9 +
 projects/sanad/product/messages/ar/lessonEditor.json                        |  292 ++++
 projects/sanad/product/messages/en/lessonEditor.json                        |  292 ++++
 .../product/src/app/[locale]/(app)/academy/lesson/[slug]/edit/page.tsx      |   63 +
 .../product/src/app/[locale]/(app)/academy/lesson/[slug]/history/page.tsx   |  454 ++++++
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |   27 +-
 .../sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx     |  108 ++
 projects/sanad/product/src/app/api/admin/lesson-pictures/route.ts           |   54 +
 projects/sanad/product/src/app/api/admin/lessons/[slug]/restore/route.ts    |   25 +
 projects/sanad/product/src/app/api/admin/lessons/[slug]/route.ts            |   51 +
 projects/sanad/product/src/app/api/admin/lessons/[slug]/versions/route.ts   |   15 +
 projects/sanad/product/src/db/schema/index.ts                               |    1 +
 projects/sanad/product/src/db/schema/learning.ts                            |    7 +
 projects/sanad/product/src/modules/academy/loader.ts                        |   79 +-
 projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx |  941 ++++++++++++
 .../sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx     | 1106 ++++++++++++++
 .../product/src/modules/lesson-editor/components/PictureSlotEditor.tsx      |  261 ++++
 .../product/src/modules/lesson-editor/components/PicturesWantedClient.tsx   |  285 ++++
 .../product/src/modules/lesson-editor/components/RestoreVersionButton.tsx   |  108 ++
 .../sanad/product/src/modules/lesson-editor/components/diagram-fields.ts    |  120 ++
 projects/sanad/product/src/modules/lesson-editor/components/issue-text.ts   |   93 ++
 projects/sanad/product/src/modules/lesson-editor/components/media-upload.ts |  130 ++
 projects/sanad/product/src/modules/lesson-editor/diff.ts                    |  270 ++++
 projects/sanad/product/src/modules/lesson-editor/service.ts                 | 2718 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/lesson-editor/types.ts                   |  686 +++++++++
 projects/sanad/product/src/modules/uploads/service.ts                       |   27 +
 projects/sanad/product/tests/e2e/lesson-editor.spec.ts                      |  283 ++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 projects/sanad/product/tests/unit/lesson-editor/routes.test.ts              |  225 +++
 projects/sanad/product/tests/unit/lesson-editor/service.test.ts             |  445 ++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/helpers.edge.test.ts   |  302 ++++
 .../product/tests/unit/senior/63-lesson-editor/persistence.edge.test.ts     |  426 ++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/pictures.edge.test.ts  |  190 +++
 .../sanad/product/tests/unit/senior/63-lesson-editor/round2.edge.test.ts    |  543 +++++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/round3.edge.test.ts    |  285 ++++
 .../sanad/product/tests/unit/senior/63-lesson-editor/routes.edge.test.ts    |  209 +++
 .../product/tests/unit/senior/63-lesson-editor/validation.edge.test.ts      |  494 +++++++
 37 files changed, 11619 insertions(+), 6 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/db/migrations/0063_lesson_editor.sql b/projects/sanad/product/db/migrations/0063_lesson_editor.sql
new file mode 100644
index 0000000..1570c56
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0063_lesson_editor.sql
@@ -0,0 +1,9 @@
+-- Task 63: Administrator lesson editor metadata on lesson content versions.
+
+ALTER TABLE lesson_contents
+  ADD COLUMN source text NOT NULL DEFAULT 'file'
+    CHECK (source IN ('file', 'admin', 'ai_pictures')),
+  ADD COLUMN edited_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  ADD COLUMN note text CHECK (note IS NULL OR char_length(note) <= 200);
+
+CREATE INDEX lesson_contents_edited_by_idx ON lesson_contents(edited_by);
diff --git a/projects/sanad/product/messages/ar/lessonEditor.json b/projects/sanad/product/messages/ar/lessonEditor.json
new file mode 100644
index 0000000..e700a5c
--- /dev/null
+++ b/projects/sanad/product/messages/ar/lessonEditor.json
@@ -0,0 +1,292 @@
+{
+  "links": {
+    "editLesson": "تحرير الدرس",
+    "history": "السجل",
+    "picturesWanted": "صور مطلوبة",
+    "backToLesson": "العودة إلى الدرس",
+    "backToEditor": "العودة إلى المحرر"
+  },
+  "editor": {
+    "eyebrow": "محرر الدروس",
+    "title": "تحرير الدرس: {title}",
+    "description": "عدّل الدرس بالإنجليزية والعربية، وأضف الصور والفيديوهات أو استبدلها، واحفظ مسودة، ثم انشر إصدارًا جديدًا.",
+    "history": "سجل الإصدارات",
+    "tabsLabel": "لغتا الدرس",
+    "tabEn": "الإنجليزية",
+    "tabAr": "العربية",
+    "needsEnglish": "يحتاج إلى الإنجليزية",
+    "needsArabic": "يحتاج إلى العربية",
+    "saveDraft": "حفظ مسودة",
+    "saving": "جارٍ الحفظ...",
+    "publish": "نشر",
+    "publishing": "جارٍ النشر...",
+    "savedDraft": "حُفظت المسودة.",
+    "publishedVersion": "نُشر الإصدار {version}.",
+    "noteLabel": "ملاحظة التغيير (اختياري)",
+    "noteHint": "وصف قصير لما تغيّر، حتى 200 حرف.",
+    "unsavedBar": "لديك تغييرات غير محفوظة. احفظ مسودة أو انشر قبل مغادرة هذه الصفحة.",
+    "publishError": "توقّف النشر. أصلح الحقول المعلّمة بخطأ.",
+    "draftError": "تعذّر حفظ المسودة. يرجى المحاولة مرة أخرى.",
+    "warningsTitle": "تنبيهات",
+    "warningsHint": "التنبيهات لا تمنع النشر، لكن يرجى مراجعتها.",
+    "errorsTitle": "أخطاء يجب إصلاحها",
+    "loading": "جارٍ التحميل...",
+    "savedAt": "آخر حفظ {time}",
+    "backToLesson": "العودة إلى الدرس"
+  },
+  "fields": {
+    "title": "العنوان",
+    "objectives": "ما الذي ستتعلّمه",
+    "objective": "الهدف {number}",
+    "addObjective": "إضافة هدف",
+    "removeObjective": "إزالة هدف",
+    "minutes": "الدقائق المقدّرة",
+    "recap": "مراجعة المتطلبات السابقة",
+    "intro": "المقدمة",
+    "keyPoints": "نقاط أساسية للتذكّر",
+    "keyPoint": "النقطة الأساسية {number}",
+    "addKeyPoint": "إضافة نقطة أساسية",
+    "removeKeyPoint": "إزالة نقطة أساسية",
+    "blocks": "أقسام الدرس",
+    "blockNumber": "القسم {number}",
+    "addBlock": "إضافة قسم",
+    "addBlockType": "نوع القسم",
+    "addBlockButton": "إضافة قسم",
+    "moveUp": "تحريك القسم للأعلى",
+    "moveDown": "تحريك القسم للأسفل",
+    "deleteBlock": "حذف القسم",
+    "confirmDelete": "حذف هذا القسم؟",
+    "confirmDeleteText": "سيُحذف القسم من اللغتين. لا يمكن التراجع بعد النشر.",
+    "confirmDeleteButton": "حذف القسم",
+    "cancel": "إلغاء",
+    "exercise": "التمرين العملي",
+    "exerciseTitle": "عنوان التمرين",
+    "exerciseSteps": "خطوات التمرين",
+    "exerciseStep": "الخطوة {number}",
+    "doneWhen": "يكتمل التمرين عندما",
+    "safety": "ملاحظات السلامة",
+    "safetyItem": "ملاحظة السلامة {number}",
+    "addExerciseStep": "إضافة خطوة للتمرين",
+    "removeExerciseStep": "إزالة خطوة التمرين",
+    "addSafety": "إضافة ملاحظة سلامة",
+    "removeSafety": "إزالة ملاحظة السلامة",
+    "quiz": "اختبار الفهم",
+    "quizQuestion": "السؤال {number}",
+    "quizQuestionText": "نص السؤال",
+    "quizOptions": "خيارات الإجابة",
+    "quizOption": "الخيار {number}",
+    "addQuizOption": "إضافة خيار",
+    "removeQuizOption": "إزالة الخيار",
+    "quizRightAnswer": "الإجابة الصحيحة",
+    "quizExplanation": "الشرح",
+    "addQuizQuestion": "إضافة سؤال",
+    "removeQuizQuestion": "إزالة السؤال",
+    "quizId": "رمز السؤال",
+    "recapHint": "اكتب من جملتين إلى أربع جمل فقط عندما يكون للدرس متطلبات سابقة، وإلا فاتركه فارغًا."
+  },
+  "blockTypes": {
+    "text": "نص",
+    "steps": "خطوات",
+    "order": "ترتيب",
+    "warning": "تحذير",
+    "compare": "مقارنة",
+    "terms": "مصطلحات",
+    "image": "صورة",
+    "video": "فيديو",
+    "diagram": "مخطط"
+  },
+  "block": {
+    "heading": "العنوان",
+    "body": "النص",
+    "items": "العناصر",
+    "itemNumber": "العنصر {number}",
+    "addItem": "إضافة عنصر",
+    "removeItem": "إزالة العنصر",
+    "moveStepUp": "تحريك الخطوة للأعلى",
+    "moveStepDown": "تحريك الخطوة للأسفل",
+    "stepNumber": "الخطوة {number}",
+    "caption": "التعليق",
+    "good": "افعل هذا",
+    "bad": "تجنّب هذا",
+    "goodItem": "الممارسة الصحيحة {number}",
+    "badItem": "ما يُتجنّب {number}",
+    "addGood": "إضافة ممارسة صحيحة",
+    "removeGood": "إزالة ممارسة صحيحة",
+    "addBad": "إضافة ما يُتجنّب",
+    "removeBad": "إزالة ما يُتجنّب",
+    "term": "المصطلح",
+    "original": "المصطلح الأصلي",
+    "meaning": "المعنى",
+    "termNumber": "المصطلح {number}",
+    "addTerm": "إضافة مصطلح",
+    "removeTerm": "إزالة المصطلح",
+    "diagramHint": "يمكن تعديل العنوان والتسميات والملاحظات فقط. يبقى شكل المخطط ثابتًا.",
+    "diagramLabels": "تسميات المخطط",
+    "diagramNote": "ملاحظة",
+    "diagramLabel": "التسمية",
+    "diagramReason": "السبب",
+    "diagramLabelNumber": "التسمية {number}",
+    "videoUpload": "رفع فيديو",
+    "replaceVideo": "استبدال الفيديو",
+    "removeVideo": "إزالة الفيديو",
+    "videoUploaded": "الفيديو مرفق.",
+    "videoNone": "لا يوجد فيديو مرفق بعد.",
+    "videoFailed": "تعذّر رفع الفيديو. يرجى المحاولة مرة أخرى.",
+    "videoUploading": "جارٍ رفع الفيديو..."
+  },
+  "picture": {
+    "title": "الصورة",
+    "brief": "وصف الصورة المطلوبة",
+    "briefHint": "صِف بدقّة ما يجب أن تُظهره الصورة، من 20 إلى 300 حرف.",
+    "alt": "النص البديل",
+    "altHint": "صِف الصورة لمن لا يستطيع رؤيتها، من 5 إلى 150 حرفًا.",
+    "current": "الصورة الحالية",
+    "noPicture": "لا توجد صورة بعد",
+    "uploadPicture": "رفع صورة",
+    "replacePicture": "استبدال",
+    "removePicture": "إزالة الصورة",
+    "removeConfirm": "إزالة الصورة من هذه الخانة؟",
+    "removeConfirmText": "تبقى الخانة ووصفها في الدرس. يمكنك رفع صورة أخرى لاحقًا.",
+    "removeConfirmButton": "إزالة الصورة",
+    "cancel": "إلغاء",
+    "creditLabel": "تسمية الصورة",
+    "creditPhoto": "صورة",
+    "creditDrawing": "رسم",
+    "creditAi": "رسم توضيحي بالذكاء الاصطناعي",
+    "addPictureToStep": "إضافة صورة لهذه الخطوة",
+    "removeStepPicture": "إزالة خانة الصورة",
+    "uploadFailed": "تعذّر رفع الصورة. يرجى المحاولة مرة أخرى.",
+    "uploading": "جارٍ رفع الصورة...",
+    "uploaded": "رُفعت الصورة.",
+    "pictureAlt": "معاينة صورة الدرس",
+    "slotLabel": "خانة الصورة",
+    "removeSlotConfirm": "إزالة خانة الصورة من اللغتين؟"
+  },
+  "exercise": {
+    "stepNumber": "الخطوة {number}"
+  },
+  "history": {
+    "eyebrow": "سجل الدرس",
+    "title": "سجل الإصدارات: {title}",
+    "description": "كل تغيير منشور إصدار. اعرضه أو قارنه بالإصدار السابق أو استعده كإصدار جديد.",
+    "versionsTitle": "الإصدارات",
+    "empty": "لا توجد إصدارات منشورة بعد.",
+    "versionLabel": "الإصدار {version}",
+    "date": "التاريخ",
+    "who": "من",
+    "source": "المصدر",
+    "note": "الملاحظة",
+    "view": "عرض",
+    "compare": "مقارنة بالسابق",
+    "restore": "استعادة",
+    "restoreConfirm": "استعادة الإصدار {version}؟",
+    "restoreConfirmText": "سيُنشر نسخة من الإصدار {version} كإصدار جديد. سيراها المتعلّمون فورًا.",
+    "restoreConfirmButton": "استعادة الإصدار",
+    "restoreCancel": "إلغاء",
+    "restoring": "جارٍ الاستعادة...",
+    "restored": "استُعيد كإصدار {version}.",
+    "restoreFailed": "تعذّرت استعادة الإصدار. يرجى المحاولة مرة أخرى.",
+    "compareTitle": "مقارنة الإصدار {version} بالإصدار {previous}",
+    "compareWithVersion": "مقارنة بالإصدار {previous}",
+    "backToHistory": "العودة إلى السجل",
+    "added": "مُضاف",
+    "removed": "محذوف",
+    "changed": "مُعدّل",
+    "unchanged": "دون تغيير",
+    "noPrevious": "لا يوجد إصدار سابق للمقارنة معه.",
+    "noChange": "لا توجد تغييرات في الأقسام بين هذين الإصدارين.",
+    "viewTitle": "الإصدار {version}",
+    "readOnlyNote": "عرض للقراءة فقط للإصدار {version}.",
+    "unknownVersion": "لم يُعثر على هذا الإصدار.",
+    "sourceFile": "ملف الدرس",
+    "sourceAdmin": "تحرير المسؤول",
+    "sourceAiPictures": "صور الذكاء الاصطناعي",
+    "unknownEditor": "محرر غير معروف",
+    "previousVersion": "الإصدار السابق",
+    "compareHeading": "مقارنة الأقسام",
+    "languageLabel": "اللغة المعروضة",
+    "current": "الإصدار {version}",
+    "previous": "الإصدار {previous}",
+    "typeChanged": "تغيّر نوع القسم"
+  },
+  "picturesWanted": {
+    "eyebrow": "صور مطلوبة",
+    "title": "صور مطلوبة",
+    "description": "كل خانة صورة ليس فيها صورة بعد. ارفع صورة لملء الخانة وانشر إصدارًا جديدًا للغتين.",
+    "counts": "أُضيف {added} من أصل {total} صورة",
+    "filterLabel": "تصفية حسب المجال",
+    "allFields": "جميع المجالات",
+    "applyFilter": "تصفية",
+    "empty": "لا توجد خانات صور تحتاج إلى صورة.",
+    "emptyFiltered": "لا توجد خانات صور تحتاج إلى صورة في هذا المجال.",
+    "field": "المجال",
+    "course": "الوحدة",
+    "lesson": "الدرس",
+    "brief": "وصف الصورة المطلوبة",
+    "alt": "النص البديل",
+    "upload": "رفع صورة",
+    "uploading": "جارٍ الرفع...",
+    "creditLabel": "تسمية الصورة",
+    "creditPhoto": "صورة",
+    "creditDrawing": "رسم",
+    "creditAi": "رسم توضيحي بالذكاء الاصطناعي",
+    "uploadFailed": "تعذّر إرفاق الصورة. يرجى المحاولة مرة أخرى.",
+    "attached": "أُضيفت الصورة ونُشر إصدار جديد.",
+    "page": "الصفحة {page} من {total}",
+    "previous": "الصفحة السابقة",
+    "next": "الصفحة التالية",
+    "slotImage": "قسم صورة",
+    "slotStep": "الخطوة {step}",
+    "totalSlots": "{missing} مفقودة من أصل {total} خانة",
+    "missingInField": "{missing} مفقودة",
+    "loadError": "تعذّر تحميل الصور. يرجى المحاولة مرة أخرى.",
+    "noPermission": "ليس لديك إذن لعرض هذه الصفحة."
+  },
+  "issueCodes": {
+    "required": "{field} مطلوب.",
+    "objectives_required": "{field} يجب أن يحتوي على هدف واحد على الأقل.",
+    "key_points_required": "{field} يجب أن يحتوي على نقطة أساسية واحدة على الأقل.",
+    "exercise_steps_required": "{field} يجب أن يحتوي على خطوة واحدة على الأقل.",
+    "video_required": "{field} يجب أن يحتوي على فيديو.",
+    "note_too_long": "{field} يجب ألا يتجاوز 200 حرف.",
+    "claim": "{field} يحتوي على قيمة مع وحدة: {claim}. احذفها أو اشرح دون قيمة.",
+    "word_count": "{field} يجب أن يحتوي على 800 إلى 1400 كلمة إنجليزية.",
+    "recap_sentences": "{field} يجب أن يحتوي على جملتين إلى أربع جمل.",
+    "recap_unexpected": "{field} يجب أن يكون فارغًا عند عدم وجود متطلبات سابقة.",
+    "quiz_count": "{field} يجب أن يحتوي على 5 إلى 6 أسئلة.",
+    "quiz_options_count": "{field} يجب أن يحتوي على 3 أو 4 خيارات.",
+    "duplicate_quiz_options": "{field} يحتوي على خيارات مكرّرة.",
+    "quiz_answer": "{field} يجب أن يختار أحد الخيارات.",
+    "quiz_answer_positions": "{field} لا يجوز أن تكون جميع إجاباته الصحيحة في الموضع نفسه.",
+    "duplicate_quiz_id": "{field} يجب أن يكون فريدًا.",
+    "picture_count": "{field} يجب أن يحتوي على 2 إلى 6 خانات صور إجمالًا.",
+    "picture_brief_length": "{field} يجب أن يحتوي على 20 إلى 300 حرف.",
+    "picture_alt_length": "{field} يجب أن يحتوي على 5 إلى 150 حرفًا.",
+    "caption_length": "{field} يجب أن يحتوي على 0 إلى 200 حرف.",
+    "picture_credit_required": "{field} مطلوب عند إرفاق صورة.",
+    "picture_step": "{field} يجب أن يشير إلى خطوة صحيحة.",
+    "picture_step_missing": "{field} يشير إلى خطوة غير موجودة.",
+    "picture_step_duplicate": "{field} يحتوي بالفعل على صورة لهذه الخطوة.",
+    "picture_forbidden_word": "{field} يجب ألا يطلب نصوصًا أو أرقامًا أو علامات تجارية أو شعارات.",
+    "step_pictures_missing": "{field} يجب أن يحتوي على صورة خطوة واحدة على الأقل.",
+    "safety_exercise": "{field} يحتوي على إجراء يدوي غير مسموح به في تمرين هذا الدرس.",
+    "safety_topic": "{field} يحتوي على إجراء يدوي غير مسموح به لهذا المستوى.",
+    "terms_required": "{field} يجب أن يتضمّن قسم مصطلحات.",
+    "diagram_required": "{field} يجب أن يتضمّن قسم مخطط.",
+    "diagram_dimension": "{field} لا يجوز أن يستخدم مخطط أبعاد.",
+    "diagram_spec": "{field} يحتوي على شكل مخطط غير صالح.",
+    "diagram_shape_changed": "{field} لا يمكنه تغيير شكل المخطط، بل عنوانه وتسمياته وملاحظاته فقط.",
+    "objective_blocks_count": "{field} يجب أن يربط كل هدف بقسم.",
+    "objective_block_missing": "{field} يشير إلى قسم غير موجود.",
+    "objective_blocks_differ": "{field} يجب أن يتطابق بين الإنجليزية والعربية.",
+    "pair_structure": "{field} يختلف بين الإنجليزية والعربية.",
+    "schema": "{field} غير صالح.",
+    "version_invalid": "{field} ليس إصدارًا صالحًا.",
+    "slot_invalid": "{field} ليس خانة صورة صالحة.",
+    "slot_missing": "{field} لم يُعثر عليه في هذا الدرس.",
+    "credit_invalid": "{field} يجب أن يكون صورة أو رسمًا أو رسمًا توضيحيًا بالذكاء الاصطناعي.",
+    "upload_required": "{field} مطلوب.",
+    "upload_not_image": "{field} يجب أن يكون صورة.",
+    "generic": "{field} فيه مشكلة."
+  }
+}
diff --git a/projects/sanad/product/messages/en/lessonEditor.json b/projects/sanad/product/messages/en/lessonEditor.json
new file mode 100644
index 0000000..cb991a9
--- /dev/null
+++ b/projects/sanad/product/messages/en/lessonEditor.json
@@ -0,0 +1,292 @@
+{
+  "links": {
+    "editLesson": "Edit lesson",
+    "history": "History",
+    "picturesWanted": "Pictures wanted",
+    "backToLesson": "Back to lesson",
+    "backToEditor": "Back to editor"
+  },
+  "editor": {
+    "eyebrow": "Lesson editor",
+    "title": "Edit lesson: {title}",
+    "description": "Change the lesson in English and Arabic, add or replace pictures and videos, save a draft, and publish a new version.",
+    "history": "Version history",
+    "tabsLabel": "Lesson languages",
+    "tabEn": "English",
+    "tabAr": "Arabic",
+    "needsEnglish": "Needs English",
+    "needsArabic": "Needs Arabic",
+    "saveDraft": "Save draft",
+    "saving": "Saving...",
+    "publish": "Publish",
+    "publishing": "Publishing...",
+    "savedDraft": "Draft saved.",
+    "publishedVersion": "Published version {version}.",
+    "noteLabel": "Change note (optional)",
+    "noteHint": "A short description of what changed, up to 200 characters.",
+    "unsavedBar": "You have unsaved changes. Save a draft or publish before leaving this page.",
+    "publishError": "Publishing was stopped. Fix the fields marked with an error.",
+    "draftError": "The draft could not be saved. Please try again.",
+    "warningsTitle": "Warnings",
+    "warningsHint": "Warnings do not stop publishing, but please review them.",
+    "errorsTitle": "Errors to fix",
+    "loading": "Loading...",
+    "savedAt": "Last saved {time}",
+    "backToLesson": "Back to lesson"
+  },
+  "fields": {
+    "title": "Title",
+    "objectives": "What you will learn",
+    "objective": "Objective {number}",
+    "addObjective": "Add objective",
+    "removeObjective": "Remove objective",
+    "minutes": "Estimated minutes",
+    "recap": "Recap for prerequisites",
+    "intro": "Introduction",
+    "keyPoints": "Key points to remember",
+    "keyPoint": "Key point {number}",
+    "addKeyPoint": "Add key point",
+    "removeKeyPoint": "Remove key point",
+    "blocks": "Lesson blocks",
+    "blockNumber": "Block {number}",
+    "addBlock": "Add block",
+    "addBlockType": "Block type",
+    "addBlockButton": "Add block",
+    "moveUp": "Move block up",
+    "moveDown": "Move block down",
+    "deleteBlock": "Delete block",
+    "confirmDelete": "Delete this block?",
+    "confirmDeleteText": "This removes the block from both languages. This cannot be undone after publishing.",
+    "confirmDeleteButton": "Delete block",
+    "cancel": "Cancel",
+    "exercise": "Practical exercise",
+    "exerciseTitle": "Exercise title",
+    "exerciseSteps": "Exercise steps",
+    "exerciseStep": "Step {number}",
+    "doneWhen": "Done when",
+    "safety": "Safety notes",
+    "safetyItem": "Safety note {number}",
+    "addExerciseStep": "Add exercise step",
+    "removeExerciseStep": "Remove exercise step",
+    "addSafety": "Add safety note",
+    "removeSafety": "Remove safety note",
+    "quiz": "Knowledge check",
+    "quizQuestion": "Question {number}",
+    "quizQuestionText": "Question text",
+    "quizOptions": "Answer options",
+    "quizOption": "Option {number}",
+    "addQuizOption": "Add option",
+    "removeQuizOption": "Remove option",
+    "quizRightAnswer": "Right answer",
+    "quizExplanation": "Explanation",
+    "addQuizQuestion": "Add question",
+    "removeQuizQuestion": "Remove question",
+    "quizId": "Question code",
+    "recapHint": "Write 2 to 4 sentences only when this lesson has prerequisites; otherwise leave empty."
+  },
+  "blockTypes": {
+    "text": "Text",
+    "steps": "Steps",
+    "order": "Order",
+    "warning": "Warning",
+    "compare": "Compare",
+    "terms": "Terms",
+    "image": "Picture",
+    "video": "Video",
+    "diagram": "Diagram"
+  },
+  "block": {
+    "heading": "Heading",
+    "body": "Text",
+    "items": "Items",
+    "itemNumber": "Item {number}",
+    "addItem": "Add item",
+    "removeItem": "Remove item",
+    "moveStepUp": "Move step up",
+    "moveStepDown": "Move step down",
+    "stepNumber": "Step {number}",
+    "caption": "Caption",
+    "good": "Do this",
+    "bad": "Avoid this",
+    "goodItem": "Good practice {number}",
+    "badItem": "Avoid {number}",
+    "addGood": "Add good practice",
+    "removeGood": "Remove good practice",
+    "addBad": "Add thing to avoid",
+    "removeBad": "Remove thing to avoid",
+    "term": "Term",
+    "original": "Original term",
+    "meaning": "Meaning",
+    "termNumber": "Term {number}",
+    "addTerm": "Add term",
+    "removeTerm": "Remove term",
+    "diagramHint": "Only the heading, labels and notes can be edited. The diagram shape stays fixed.",
+    "diagramLabels": "Diagram labels",
+    "diagramNote": "Note",
+    "diagramLabel": "Label",
+    "diagramReason": "Reason",
+    "diagramLabelNumber": "Label {number}",
+    "videoUpload": "Upload video",
+    "replaceVideo": "Replace video",
+    "removeVideo": "Remove video",
+    "videoUploaded": "Video is attached.",
+    "videoNone": "No video attached yet.",
+    "videoFailed": "The video could not be uploaded. Please try again.",
+    "videoUploading": "Uploading video..."
+  },
+  "picture": {
+    "title": "Picture",
+    "brief": "Picture brief",
+    "briefHint": "Describe exactly what the picture should show, 20 to 300 characters.",
+    "alt": "Alt text",
+    "altHint": "Describe the picture for someone who cannot see it, 5 to 150 characters.",
+    "current": "Current picture",
+    "noPicture": "No picture yet",
+    "uploadPicture": "Upload picture",
+    "replacePicture": "Replace",
+    "removePicture": "Remove picture",
+    "removeConfirm": "Remove the picture from this slot?",
+    "removeConfirmText": "The slot and its brief stay in the lesson. You can upload another picture later.",
+    "removeConfirmButton": "Remove picture",
+    "cancel": "Cancel",
+    "creditLabel": "Picture label",
+    "creditPhoto": "Photo",
+    "creditDrawing": "Drawing",
+    "creditAi": "AI illustration",
+    "addPictureToStep": "Add picture to this step",
+    "removeStepPicture": "Remove picture slot",
+    "uploadFailed": "The picture could not be uploaded. Please try again.",
+    "uploading": "Uploading picture...",
+    "uploaded": "Picture uploaded.",
+    "pictureAlt": "Lesson picture preview",
+    "slotLabel": "Picture slot",
+    "removeSlotConfirm": "Remove this picture slot from both languages?"
+  },
+  "exercise": {
+    "stepNumber": "Step {number}"
+  },
+  "history": {
+    "eyebrow": "Lesson history",
+    "title": "Version history: {title}",
+    "description": "Every published change is a version. View it, compare it with the previous version, or restore it as a new version.",
+    "versionsTitle": "Versions",
+    "empty": "No published versions yet.",
+    "versionLabel": "Version {version}",
+    "date": "Date",
+    "who": "Who",
+    "source": "Source",
+    "note": "Note",
+    "view": "View",
+    "compare": "Compare with previous",
+    "restore": "Restore",
+    "restoreConfirm": "Restore version {version}?",
+    "restoreConfirmText": "This publishes a copy of version {version} as a new version. Learners will see it immediately.",
+    "restoreConfirmButton": "Restore version",
+    "restoreCancel": "Cancel",
+    "restoring": "Restoring...",
+    "restored": "Restored as version {version}.",
+    "restoreFailed": "The version could not be restored. Please try again.",
+    "compareTitle": "Compare version {version} with version {previous}",
+    "compareWithVersion": "Compared with version {previous}",
+    "backToHistory": "Back to history",
+    "added": "Added",
+    "removed": "Removed",
+    "changed": "Changed",
+    "unchanged": "Unchanged",
+    "noPrevious": "There is no earlier version to compare with.",
+    "noChange": "No block changes between these versions.",
+    "viewTitle": "Version {version}",
+    "readOnlyNote": "Read-only view of version {version}.",
+    "unknownVersion": "This version was not found.",
+    "sourceFile": "Lesson file",
+    "sourceAdmin": "Administrator edit",
+    "sourceAiPictures": "AI pictures",
+    "unknownEditor": "Unknown editor",
+    "previousVersion": "Previous version",
+    "compareHeading": "Block comparison",
+    "languageLabel": "Language shown",
+    "current": "Version {version}",
+    "previous": "Version {previous}",
+    "typeChanged": "Block type changed"
+  },
+  "picturesWanted": {
+    "eyebrow": "Pictures wanted",
+    "title": "Pictures wanted",
+    "description": "Every picture slot that still has no picture. Upload a picture to fill the slot and publish a new version for both languages.",
+    "counts": "{added} of {total} pictures added",
+    "filterLabel": "Filter by field",
+    "allFields": "All fields",
+    "applyFilter": "Filter",
+    "empty": "No picture slots need a picture.",
+    "emptyFiltered": "No picture slots need a picture in this field.",
+    "field": "Field",
+    "course": "Module",
+    "lesson": "Lesson",
+    "brief": "Picture brief",
+    "alt": "Alt text",
+    "upload": "Upload picture",
+    "uploading": "Uploading...",
+    "creditLabel": "Picture label",
+    "creditPhoto": "Photo",
+    "creditDrawing": "Drawing",
+    "creditAi": "AI illustration",
+    "uploadFailed": "The picture could not be attached. Please try again.",
+    "attached": "Picture added and a new version was published.",
+    "page": "Page {page} of {total}",
+    "previous": "Previous page",
+    "next": "Next page",
+    "slotImage": "Picture block",
+    "slotStep": "Step {step}",
+    "totalSlots": "{missing} missing of {total} slots",
+    "missingInField": "{missing} missing",
+    "loadError": "Pictures could not be loaded. Please try again.",
+    "noPermission": "You do not have permission to view this page."
+  },
+  "issueCodes": {
+    "required": "{field} is required.",
+    "objectives_required": "{field} must have at least one objective.",
+    "key_points_required": "{field} must have at least one key point.",
+    "exercise_steps_required": "{field} must have at least one step.",
+    "video_required": "{field} must have a video.",
+    "note_too_long": "{field} must be 200 characters or fewer.",
+    "claim": "{field} contains a value with a unit: {claim}. Remove it or explain without a value.",
+    "word_count": "{field} must contain 800 to 1400 English words.",
+    "recap_sentences": "{field} must contain 2 to 4 sentences.",
+    "recap_unexpected": "{field} must be empty when there are no prerequisites.",
+    "quiz_count": "{field} must contain 5 to 6 questions.",
+    "quiz_options_count": "{field} must have 3 or 4 options.",
+    "duplicate_quiz_options": "{field} has duplicate options.",
+    "quiz_answer": "{field} must choose one of the options.",
+    "quiz_answer_positions": "{field} must not have every right answer in the same position.",
+    "duplicate_quiz_id": "{field} must be unique.",
+    "picture_count": "{field} must contain 2 to 6 picture slots in all.",
+    "picture_brief_length": "{field} must contain 20 to 300 characters.",
+    "picture_alt_length": "{field} must contain 5 to 150 characters.",
+    "caption_length": "{field} must contain 0 to 200 characters.",
+    "picture_credit_required": "{field} is required when a picture is attached.",
+    "picture_step": "{field} must point to a valid step.",
+    "picture_step_missing": "{field} points to a step that does not exist.",
+    "picture_step_duplicate": "{field} already has a picture on this step.",
+    "picture_forbidden_word": "{field} should not ask for text, numbers, brands or logos.",
+    "step_pictures_missing": "{field} should include at least one step picture.",
+    "safety_exercise": "{field} contains a hands-on action not allowed in this lesson's exercise.",
+    "safety_topic": "{field} contains a hands-on action not allowed for this level.",
+    "terms_required": "{field} must include a terms block.",
+    "diagram_required": "{field} must include a diagram block.",
+    "diagram_dimension": "{field} may not use a dimension diagram.",
+    "diagram_spec": "{field} has an invalid diagram shape.",
+    "diagram_shape_changed": "{field} cannot change the diagram shape, only its heading, labels and notes.",
+    "objective_blocks_count": "{field} must map every objective to a block.",
+    "objective_block_missing": "{field} points to a block that does not exist.",
+    "objective_blocks_differ": "{field} must match between English and Arabic.",
+    "pair_structure": "{field} differs between English and Arabic.",
+    "schema": "{field} is invalid.",
+    "version_invalid": "{field} is not a valid version.",
+    "slot_invalid": "{field} is not a valid picture slot.",
+    "slot_missing": "{field} was not found in this lesson.",
+    "credit_invalid": "{field} must be Photo, Drawing or AI illustration.",
+    "upload_required": "{field} is required.",
+    "upload_not_image": "{field} must be an image.",
+    "generic": "{field} has a problem."
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/edit/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/edit/page.tsx
new file mode 100644
index 0000000..2526059
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/edit/page.tsx
@@ -0,0 +1,63 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { isAppError } from '@/lib/errors';
+import { LessonEditor } from '@/modules/lesson-editor/components/LessonEditor';
+import { getEditableLesson } from '@/modules/lesson-editor/service';
+import type { LessonEditorLocale } from '@/modules/lesson-editor/types';
+import { requireRole } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type EditLessonPageProps = {
+  params: Promise<{ locale: string; slug: string }>;
+};
+
+async function requireAdminOrNotFound(): Promise<void> {
+  try {
+    await requireRole('admin');
+  } catch {
+    notFound();
+  }
+}
+
+export default async function EditLessonPage({ params }: EditLessonPageProps) {
+  const { locale, slug } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  await requireAdminOrNotFound();
+
+  let lesson;
+  try {
+    lesson = await getEditableLesson(slug);
+  } catch (error) {
+    if (isAppError(error) && error.status === 404) {
+      notFound();
+    }
+    throw error;
+  }
+  if (!lesson) {
+    notFound();
+  }
+
+  const pageLocale = locale as LessonEditorLocale;
+  const t = await getTranslations('lessonEditor');
+  const title = lesson.title[pageLocale] || lesson.slug;
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('editor.eyebrow')}
+        title={t('editor.title', { title })}
+        description={t('editor.description')}
+        backHref={`/academy/lesson/${slug}`}
+        backLabel={t('links.backToLesson')}
+      />
+      <LessonEditor initial={lesson} uiLocale={pageLocale} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/history/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/history/page.tsx
new file mode 100644
index 0000000..8c3ba75
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/history/page.tsx
@@ -0,0 +1,454 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { History } from 'lucide-react';
+import {
+  Badge,
+  Card,
+  EmptyState,
+  LinkButton,
+  Notice,
+  PageHeader,
+  Tech,
+} from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { isAppError } from '@/lib/errors';
+import { LessonBody } from '@/modules/academy/components/LessonBody';
+import type { Block, LessonContent } from '@/modules/academy/types';
+import { diffLessonContents } from '@/modules/lesson-editor/diff';
+import { RestoreVersionButton } from '@/modules/lesson-editor/components/RestoreVersionButton';
+import {
+  getEditableLesson,
+  listLessonVersions,
+} from '@/modules/lesson-editor/service';
+import type {
+  LessonEditorLocale,
+  LessonVersionSummary,
+} from '@/modules/lesson-editor/types';
+import { requireRole } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type HistoryPageProps = {
+  params: Promise<{ locale: string; slug: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+function parsePositiveInt(value: string | undefined): number | null {
+  if (!value || !/^\d+$/.test(value.trim())) return null;
+  const parsed = Number.parseInt(value.trim(), 10);
+  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
+}
+
+async function requireAdminOrNotFound(): Promise<void> {
+  try {
+    await requireRole('admin');
+  } catch {
+    notFound();
+  }
+}
+
+function sourceLabelKey(source: LessonVersionSummary['source']): string {
+  if (source === 'file') return 'history.sourceFile';
+  if (source === 'ai_pictures') return 'history.sourceAiPictures';
+  return 'history.sourceAdmin';
+}
+
+function collectBlockText(value: unknown, output: string[] = []): string[] {
+  if (typeof value === 'string') {
+    if (value.trim().length > 0) output.push(value);
+    return output;
+  }
+  if (Array.isArray(value)) {
+    for (const item of value) collectBlockText(item, output);
+    return output;
+  }
+  if (typeof value === 'object' && value !== null) {
+    for (const [key, item] of Object.entries(value)) {
+      if (key === 'type' || key === 'id' || key === 'uploadId' || key === 'credit') continue;
+      collectBlockText(item, output);
+    }
+  }
+  return output;
+}
+
+function BlockSummary({
+  block,
+  emptyLabel,
+}: {
+  block: Block | null;
+  emptyLabel: string;
+}) {
+  if (!block) {
+    return <p className="text-sm text-muted">{emptyLabel}</p>;
+  }
+  const lines = collectBlockText(block);
+  return (
+    <div className="flex flex-col gap-1.5 text-sm">
+      <Badge tone="neutral">
+        <Tech>{block.type}</Tech>
+      </Badge>
+      {lines.map((line, index) => (
+        <p key={`${block.type}-line-${index}`} className="whitespace-pre-wrap text-ink">
+          {line}
+        </p>
+      ))}
+    </div>
+  );
+}
+
+function formatDate(iso: string, locale: LessonEditorLocale): string {
+  try {
+    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-GB', {
+      dateStyle: 'medium',
+      timeStyle: 'short',
+      timeZone: 'Asia/Amman',
+    }).format(new Date(iso));
+  } catch {
+    return iso;
+  }
+}
+
+export default async function LessonHistoryPage({
+  params,
+  searchParams,
+}: HistoryPageProps) {
+  const { locale, slug } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  await requireAdminOrNotFound();
+
+  let editable;
+  let versions;
+  try {
+    [editable, versions] = await Promise.all([
+      getEditableLesson(slug),
+      listLessonVersions(slug),
+    ]);
+  } catch (error) {
+    if (isAppError(error) && error.status === 404) notFound();
+    throw error;
+  }
+
+  const pageLocale = locale as LessonEditorLocale;
+  const t = await getTranslations('lessonEditor');
+  const query = await searchParams;
+  const versionParam = parsePositiveInt(firstParam(query.version));
+  const compareParam = parsePositiveInt(firstParam(query.compare));
+  const lessonTitle = editable.title[pageLocale] || slug;
+  const backHref = `/academy/lesson/${slug}/history`;
+  const emptyLabel = t('history.noChange');
+
+  const selectedVersion =
+    versionParam !== null
+      ? versions.find((item) => item.version === versionParam) ?? null
+      : null;
+  const compareVersion =
+    compareParam !== null
+      ? versions.find((item) => item.version === compareParam) ?? null
+      : null;
+  const comparePrevious =
+    compareVersion !== null
+      ? versions.find((item) => item.version < compareVersion.version) ?? null
+      : null;
+
+  if (versionParam !== null) {
+    if (!selectedVersion) {
+      return (
+        <div className="flex flex-col gap-6">
+          <PageHeader
+            eyebrow={t('history.eyebrow')}
+            title={t('history.title', { title: lessonTitle })}
+            backHref={backHref}
+            backLabel={t('history.backToHistory')}
+          />
+          <Notice tone="warning">{t('history.unknownVersion')}</Notice>
+        </div>
+      );
+    }
+    const contentForLocale =
+      selectedVersion.content[pageLocale] ??
+      selectedVersion.content[pageLocale === 'en' ? 'ar' : 'en'];
+    const publicContent =
+      contentForLocale !== null
+        ? {
+            ...contentForLocale,
+            quiz: contentForLocale.quiz.map((question) => ({
+              id: question.id,
+              question: question.question,
+              options: question.options,
+            })),
+          }
+        : null;
+    return (
+      <div className="flex flex-col gap-6">
+        <PageHeader
+          eyebrow={t('history.eyebrow')}
+          title={t('history.viewTitle', { version: selectedVersion.version })}
+          description={t('history.title', { title: lessonTitle })}
+          backHref={backHref}
+          backLabel={t('history.backToHistory')}
+          action={
+            <LinkButton href={`/academy/lesson/${slug}/edit`} variant="secondary" size="md">
+              {t('links.editLesson')}
+            </LinkButton>
+          }
+        />
+        <Notice tone="info">
+          {t('history.readOnlyNote', { version: selectedVersion.version })}
+        </Notice>
+        <div
+          dir={pageLocale === 'ar' ? 'rtl' : 'ltr'}
+          lang={pageLocale}
+          className="flex flex-col gap-4"
+        >
+          <Card padding="md" className="flex max-w-[68ch] flex-col gap-3">
+            <h2 className="text-xl font-semibold text-ink">{lessonTitle}</h2>
+            {editable.objectives.length > 0 ? (
+              <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
+                {editable.objectives.map((objective, index) => (
+                  <li key={`objective-${index}`}>{objective[pageLocale]}</li>
+                ))}
+              </ul>
+            ) : null}
+          </Card>
+          {publicContent ? (
+            <LessonBody content={publicContent} />
+          ) : (
+            <Notice tone="warning">{t('history.unknownVersion')}</Notice>
+          )}
+        </div>
+      </div>
+    );
+  }
+
+  if (compareParam !== null) {
+    if (!compareVersion) {
+      return (
+        <div className="flex flex-col gap-6">
+          <PageHeader
+            eyebrow={t('history.eyebrow')}
+            title={t('history.title', { title: lessonTitle })}
+            backHref={backHref}
+            backLabel={t('history.backToHistory')}
+          />
+          <Notice tone="warning">{t('history.unknownVersion')}</Notice>
+        </div>
+      );
+    }
+    const otherLocale = pageLocale === 'en' ? 'ar' : 'en';
+    const currentContent =
+      compareVersion.content[pageLocale] ?? compareVersion.content[otherLocale];
+    const previousContent = comparePrevious
+      ? comparePrevious.content[pageLocale] ?? comparePrevious.content[otherLocale]
+      : null;
+    const diff = diffLessonContents(previousContent, currentContent);
+    return (
+      <div className="flex flex-col gap-6">
+        <PageHeader
+          eyebrow={t('history.eyebrow')}
+          title={
+            comparePrevious
+              ? t('history.compareTitle', {
+                  version: compareVersion.version,
+                  previous: comparePrevious.version,
+                })
+              : t('history.title', { title: lessonTitle })
+          }
+          description={t('history.title', { title: lessonTitle })}
+          backHref={backHref}
+          backLabel={t('history.backToHistory')}
+        />
+        {!comparePrevious ? (
+          <Notice tone="warning">{t('history.noPrevious')}</Notice>
+        ) : !currentContent || !previousContent ? (
+          <Notice tone="warning">{t('history.unknownVersion')}</Notice>
+        ) : (
+          <>
+            {diff.blocks.length === 0 || diff.same ? (
+              <Notice tone="info">{t('history.noChange')}</Notice>
+            ) : null}
+            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
+              <Badge tone="success">
+                <Tech>{t('history.added')}: {diff.summary.added}</Tech>
+              </Badge>
+              <Badge tone="danger">
+                <Tech>{t('history.removed')}: {diff.summary.removed}</Tech>
+              </Badge>
+              <Badge tone="warning">
+                <Tech>{t('history.changed')}: {diff.summary.changed}</Tech>
+              </Badge>
+              <Badge tone="neutral">
+                <Tech>{t('history.unchanged')}: {diff.summary.unchanged}</Tech>
+              </Badge>
+            </div>
+            <ul className="flex flex-col gap-4">
+              {diff.blocks.map((entry, entryIndex) => (
+                <li key={`diff-${entry.index}-${entry.status}-${entryIndex}`}>
+                  <Card padding="md" className="flex flex-col gap-3">
+                    <div className="flex flex-wrap items-center gap-2">
+                      <Badge
+                        tone={
+                          entry.status === 'added'
+                            ? 'success'
+                            : entry.status === 'removed'
+                              ? 'danger'
+                              : entry.status === 'changed'
+                                ? 'warning'
+                                : 'neutral'
+                        }
+                      >
+                        {t(`history.${entry.status}`)}
+                      </Badge>
+                      <span className="text-sm text-muted">
+                        <Tech>
+                          {t('fields.blockNumber', { number: entry.index + 1 })}
+                        </Tech>
+                      </span>
+                      {entry.typeChanged ? (
+                        <Badge tone="warning">{t('history.typeChanged')}</Badge>
+                      ) : null}
+                    </div>
+                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
+                      <div className="rounded-control border border-line bg-page/40 p-3">
+                        <p className="mb-2 text-xs font-semibold text-muted">
+                          <Tech>
+                            {t('history.previous')}: {comparePrevious.version}
+                          </Tech>
+                        </p>
+                        <BlockSummary block={entry.previous} emptyLabel={emptyLabel} />
+                      </div>
+                      <div className="rounded-control border border-line bg-page/40 p-3">
+                        <p className="mb-2 text-xs font-semibold text-muted">
+                          <Tech>
+                            {t('history.current')}: {compareVersion.version}
+                          </Tech>
+                        </p>
+                        <BlockSummary block={entry.current} emptyLabel={emptyLabel} />
+                      </div>
+                    </div>
+                    {entry.changes.length > 0 ? (
+                      <ul className="flex flex-col gap-1 text-xs text-muted">
+                        {entry.changes.map((change) => (
+                          <li key={change.path}>
+                            <Tech>{change.path}</Tech>: {change.before} → {change.after}
+                          </li>
+                        ))}
+                      </ul>
+                    ) : null}
+                  </Card>
+                </li>
+              ))}
+            </ul>
+          </>
+        )}
+        <div>
+          <LinkButton href={backHref} variant="secondary" size="md">
+            {t('history.backToHistory')}
+          </LinkButton>
+        </div>
+      </div>
+    );
+  }
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('history.eyebrow')}
+        title={t('history.title', { title: lessonTitle })}
+        description={t('history.description')}
+        backHref={`/academy/lesson/${slug}`}
+        backLabel={t('links.backToLesson')}
+        action={
+          <LinkButton href={`/academy/lesson/${slug}/edit`} variant="secondary" size="md">
+            {t('links.editLesson')}
+          </LinkButton>
+        }
+      />
+      {versions.length === 0 ? (
+        <EmptyState
+          icon={<History aria-hidden="true" className="h-6 w-6" />}
+          title={t('history.empty')}
+          text={t('history.description')}
+        />
+      ) : (
+        <section className="flex flex-col gap-3">
+          <h2 className="text-xl font-semibold text-ink">{t('history.versionsTitle')}</h2>
+          <ul className="flex flex-col gap-3">
+            {versions.map((version) => {
+              const previous = versions.find((item) => item.version < version.version);
+              const who = version.editor
+                ? version.editor.name || version.editor.email
+                : t('history.unknownEditor');
+              return (
+                <li key={`version-${version.version}`}>
+                  <Card padding="md" className="flex flex-col gap-4">
+                    <div className="flex flex-wrap items-start justify-between gap-3">
+                      <div className="flex flex-col gap-1">
+                        <h3 className="text-base font-semibold text-ink">
+                          <Tech>{t('history.versionLabel', { version: version.version })}</Tech>
+                        </h3>
+                        <p className="text-sm text-muted">
+                          <Tech>{formatDate(version.createdAt, pageLocale)}</Tech>
+                        </p>
+                      </div>
+                      <div className="flex flex-wrap gap-2">
+                        <LinkButton
+                          href={`${backHref}?version=${version.version}`}
+                          variant="secondary"
+                          size="md"
+                        >
+                          {t('history.view')}
+                        </LinkButton>
+                        {previous ? (
+                          <LinkButton
+                            href={`${backHref}?compare=${version.version}`}
+                            variant="secondary"
+                            size="md"
+                          >
+                            {t('history.compare')}
+                          </LinkButton>
+                        ) : null}
+                      </div>
+                    </div>
+                    <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
+                      <div>
+                        <dt className="text-xs font-semibold text-muted">{t('history.who')}</dt>
+                        <dd className="mt-0.5 text-ink">{who}</dd>
+                      </div>
+                      <div>
+                        <dt className="text-xs font-semibold text-muted">{t('history.source')}</dt>
+                        <dd className="mt-0.5 text-ink">
+                          {t(sourceLabelKey(version.source))}
+                        </dd>
+                      </div>
+                      <div>
+                        <dt className="text-xs font-semibold text-muted">{t('history.note')}</dt>
+                        <dd className="mt-0.5 text-ink">
+                          {version.note ?? '—'}
+                        </dd>
+                      </div>
+                    </dl>
+                    <div>
+                      <RestoreVersionButton
+                        slug={slug}
+                        version={version.version}
+                        locale={pageLocale}
+                      />
+                    </div>
+                  </Card>
+                </li>
+              );
+            })}
+          </ul>
+        </section>
+      )}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
index 4d67203..77d92ba 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
@@ -1,4 +1,4 @@
-import { BookOpen } from 'lucide-react';
+import { BookOpen, History, Pencil } from 'lucide-react';
 import { hasLocale } from 'next-intl';
 import { getTranslations, setRequestLocale } from 'next-intl/server';
 import { notFound } from 'next/navigation';
@@ -24,9 +24,10 @@ export default async function AcademyLessonPage({ params }: LessonPageProps) {
   setRequestLocale(locale);
 
   const user = await requirePageUser({ locale });
-  const [t, tLevels, lesson] = await Promise.all([
+  const [t, tLevels, tEditor, lesson] = await Promise.all([
     getTranslations('academy.lesson'),
     getTranslations('academy.levels'),
+    getTranslations('lessonEditor'),
     getLesson(slug, locale, user.id),
   ]);
 
@@ -44,6 +45,28 @@ export default async function AcademyLessonPage({ params }: LessonPageProps) {
         title={lesson.title[locale]}
         backHref={`/academy/course/${lesson.course.slug}`}
         backLabel={t('backToModule', { module: lesson.course.title[locale] })}
+        action={
+          user.role === 'admin' ? (
+            <div className="flex flex-wrap items-center gap-2">
+              <LinkButton
+                href={`/academy/lesson/${slug}/edit`}
+                variant="secondary"
+                size="md"
+              >
+                <Pencil aria-hidden="true" className="h-4 w-4 shrink-0" />
+                <span>{tEditor('links.editLesson')}</span>
+              </LinkButton>
+              <LinkButton
+                href={`/academy/lesson/${slug}/history`}
+                variant="secondary"
+                size="md"
+              >
+                <History aria-hidden="true" className="h-4 w-4 shrink-0" />
+                <span>{tEditor('links.history')}</span>
+              </LinkButton>
+            </div>
+          ) : undefined
+        }
       />
 
       {lesson.hasContent && lesson.content ? (
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx
new file mode 100644
index 0000000..89e2b01
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx
@@ -0,0 +1,108 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { ImagePlus } from 'lucide-react';
+import { Button, PageHeader, Select } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import {
+  PicturesWantedClient,
+  type PicturesWantedData,
+} from '@/modules/lesson-editor/components/PicturesWantedClient';
+import { listMissingPictures } from '@/modules/lesson-editor/service';
+import type { LessonEditorLocale } from '@/modules/lesson-editor/types';
+import { requireRole } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type LessonPicturesPageProps = {
+  params: Promise<{ locale: string }>;
+  searchParams: Promise<Record<string, string | string[] | undefined>>;
+};
+
+function firstParam(value: string | string[] | undefined): string | undefined {
+  return Array.isArray(value) ? value[0] : value;
+}
+
+function parsePage(value: string | undefined): number {
+  if (!value || !/^\d+$/.test(value.trim())) return 1;
+  const parsed = Number.parseInt(value.trim(), 10);
+  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
+}
+
+async function requireAdminOrNotFound(): Promise<void> {
+  try {
+    await requireRole('admin');
+  } catch {
+    notFound();
+  }
+}
+
+export default async function LessonPicturesPage({
+  params,
+  searchParams,
+}: LessonPicturesPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  await requireAdminOrNotFound();
+  const pageLocale = locale as LessonEditorLocale;
+  const query = await searchParams;
+  const field = firstParam(query.field)?.trim() || undefined;
+  const page = parsePage(firstParam(query.page));
+  const t = await getTranslations('lessonEditor');
+  const result = await listMissingPictures({
+    locale: pageLocale,
+    field: field ?? null,
+    page,
+  });
+  const initial: PicturesWantedData = {
+    items: result.items,
+    totalPictures: result.totalPictures,
+    addedPictures: result.addedPictures,
+    missingPictures: result.missingPictures,
+    filteredPictures: result.filteredPictures,
+    filteredMissingPictures: result.filteredMissingPictures,
+    page: result.page,
+    pageSize: result.pageSize,
+    totalPages: result.totalPages,
+    field: result.field,
+    locale: result.locale,
+    groups: result.groups,
+    fields: result.fields,
+  };
+
+  const fieldOptions = [
+    { value: '', label: t('picturesWanted.allFields') },
+    ...result.fields.map((entry) => ({
+      value: entry.slug,
+      label: entry.name[pageLocale] || entry.slug,
+    })),
+  ];
+
+  return (
+    <div className="flex flex-col gap-6">
+      <PageHeader
+        eyebrow={t('picturesWanted.eyebrow')}
+        title={t('picturesWanted.title')}
+        description={t('picturesWanted.description')}
+      />
+      <form
+        method="get"
+        action={`/${locale}/admin/lesson-pictures`}
+        className="flex flex-wrap items-end gap-3 rounded-card border border-line bg-card p-4"
+      >
+        <label className="flex min-w-[220px] flex-1 flex-col gap-1.5 text-sm text-start">
+          <span className="font-medium text-ink">{t('picturesWanted.filterLabel')}</span>
+          <Select name="field" defaultValue={result.field ?? ''} options={fieldOptions} />
+        </label>
+        <Button type="submit" variant="secondary">
+          <ImagePlus className="h-4 w-4" />
+          <span>{t('picturesWanted.applyFilter')}</span>
+        </Button>
+      </form>
+      <PicturesWantedClient initial={initial} locale={pageLocale} />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/admin/lesson-pictures/route.ts b/projects/sanad/product/src/app/api/admin/lesson-pictures/route.ts
new file mode 100644
index 0000000..2489fdf
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/lesson-pictures/route.ts
@@ -0,0 +1,54 @@
+import { AppError } from '@/lib/errors';
+import {
+  attachLessonPicture,
+  listMissingPictures,
+} from '@/modules/lesson-editor/service';
+import {
+  attachLessonPictureRequestSchema,
+  lessonPicturesQuerySchema,
+} from '@/modules/lesson-editor/types';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute(
+  { auth: 'admin', query: lessonPicturesQuerySchema },
+  async ({ user, query }) => {
+    const result = await listMissingPictures({
+      locale: query.locale ?? user.locale,
+      field: query.field,
+      page: query.page,
+    });
+    return {
+      items: result.items,
+      totalPictures: result.totalPictures,
+      addedPictures: result.addedPictures,
+      missingPictures: result.missingPictures,
+      filteredPictures: result.filteredPictures,
+      filteredMissingPictures: result.filteredMissingPictures,
+      page: result.page,
+      pageSize: result.pageSize,
+      totalPages: result.totalPages,
+      field: result.field,
+      locale: result.locale,
+      groups: result.groups,
+      fields: result.fields,
+    };
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'admin', body: attachLessonPictureRequestSchema },
+  async ({ user, body }) => {
+    const slug = body.slug ?? body.lessonSlug;
+    if (!slug) {
+      throw new AppError('bad_request', 400, {
+        fields: [{ path: 'slug', message: 'Lesson slug is required.' }],
+      });
+    }
+    const result = await attachLessonPicture(slug, body.slot, body.uploadId, body.credit, {
+      actorId: user.id,
+      source: 'admin',
+      note: body.note ?? null,
+    });
+    return { ok: true, ...result, result };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/admin/lessons/[slug]/restore/route.ts b/projects/sanad/product/src/app/api/admin/lessons/[slug]/restore/route.ts
new file mode 100644
index 0000000..afc8a16
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/lessons/[slug]/restore/route.ts
@@ -0,0 +1,25 @@
+import { AppError } from '@/lib/errors';
+import { restoreLessonVersion } from '@/modules/lesson-editor/service';
+import { restoreLessonRequestSchema } from '@/modules/lesson-editor/types';
+import { apiRoute } from '@/server/http';
+
+function requireSlug(params: Record<string, string>): string {
+  const slug = params.slug?.trim();
+  if (!slug) throw new AppError('not_found', 404);
+  return slug;
+}
+
+export const POST = apiRoute(
+  { auth: 'admin', body: restoreLessonRequestSchema },
+  async ({ user, params, body }) => {
+    const slug = requireSlug(params);
+    const version = body.version ?? body.versionNumber;
+    if (version === undefined) {
+      throw new AppError('bad_request', 400, {
+        fields: [{ path: 'version', message: 'Version is required.' }],
+      });
+    }
+    const result = await restoreLessonVersion(slug, version, { actorId: user.id });
+    return { ...result, result };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/admin/lessons/[slug]/route.ts b/projects/sanad/product/src/app/api/admin/lessons/[slug]/route.ts
new file mode 100644
index 0000000..318b0f0
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/lessons/[slug]/route.ts
@@ -0,0 +1,51 @@
+import { AppError } from '@/lib/errors';
+import {
+  getEditableLesson,
+  publishLesson,
+  saveLessonDraft,
+} from '@/modules/lesson-editor/service';
+import {
+  lessonEditorSaveRequestSchema,
+  type LessonEditorSaveRequest,
+} from '@/modules/lesson-editor/types';
+import { apiRoute } from '@/server/http';
+
+function requireSlug(params: Record<string, string>): string {
+  const slug = params.slug?.trim();
+  if (!slug) throw new AppError('not_found', 404);
+  return slug;
+}
+
+function isPublishRequest(body: LessonEditorSaveRequest): boolean {
+  const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : '';
+  return (
+    action === 'publish' ||
+    action === 'published' ||
+    body.publish === true ||
+    body.status === 'published' ||
+    body.status === 'publish'
+  );
+}
+
+export const GET = apiRoute({ auth: 'admin' }, async ({ params }) => {
+  const slug = requireSlug(params);
+  const lesson = await getEditableLesson(slug);
+  return { ...lesson, data: lesson };
+});
+
+const save = apiRoute(
+  { auth: 'admin', body: lessonEditorSaveRequestSchema },
+  async ({ user, params, body }) => {
+    const slug = requireSlug(params);
+    if (isPublishRequest(body)) {
+      const result = await publishLesson(slug, body, { actorId: user.id });
+      return { ...result, result };
+    }
+    const result = await saveLessonDraft(slug, body, { actorId: user.id });
+    return { ...result, result };
+  },
+);
+
+export const POST = save;
+export const PATCH = save;
+export const PUT = save;
diff --git a/projects/sanad/product/src/app/api/admin/lessons/[slug]/versions/route.ts b/projects/sanad/product/src/app/api/admin/lessons/[slug]/versions/route.ts
new file mode 100644
index 0000000..c2ff0fb
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/lessons/[slug]/versions/route.ts
@@ -0,0 +1,15 @@
+import { AppError } from '@/lib/errors';
+import { listLessonVersions } from '@/modules/lesson-editor/service';
+import { apiRoute } from '@/server/http';
+
+function requireSlug(params: Record<string, string>): string {
+  const slug = params.slug?.trim();
+  if (!slug) throw new AppError('not_found', 404);
+  return slug;
+}
+
+export const GET = apiRoute({ auth: 'admin' }, async ({ params }) => {
+  const slug = requireSlug(params);
+  const versions = await listLessonVersions(slug);
+  return { slug, versions };
+});
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index 16ed7e9..a2081c2 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -76,6 +76,7 @@ export {
 } from './learning';
 export type {
   AchievementKind,
+  LessonContentSource,
   LessonContentStatus,
   LessonProgressStatus,
   PracticalSubmissionStatus,
diff --git a/projects/sanad/product/src/db/schema/learning.ts b/projects/sanad/product/src/db/schema/learning.ts
index d723ecc..5db311a 100644
--- a/projects/sanad/product/src/db/schema/learning.ts
+++ b/projects/sanad/product/src/db/schema/learning.ts
@@ -59,6 +59,7 @@ export const lessons = pgTable(
 );
 
 export type LessonContentStatus = 'draft' | 'published' | 'rejected';
+export type LessonContentSource = 'file' | 'admin' | 'ai_pictures';
 
 export const lessonContents = pgTable(
   'lesson_contents',
@@ -75,6 +76,11 @@ export const lessonContents = pgTable(
       .$type<LessonContentStatus>()
       .notNull()
       .default('draft'),
+    source: text('source').$type<LessonContentSource>().notNull().default('file'),
+    editedBy: text('edited_by').references(() => user.id, {
+      onDelete: 'set null',
+    }),
+    note: text('note'),
     reviewedBy: text('reviewed_by').references(() => user.id, {
       onDelete: 'set null',
     }),
@@ -88,6 +94,7 @@ export const lessonContents = pgTable(
   (t) => [
     index('lesson_contents_lesson_id_idx').on(t.lessonId),
     index('lesson_contents_reviewed_by_idx').on(t.reviewedBy),
+    index('lesson_contents_edited_by_idx').on(t.editedBy),
     uniqueIndex('lesson_contents_lesson_locale_version_uidx').on(
       t.lessonId,
       t.locale,
diff --git a/projects/sanad/product/src/modules/academy/loader.ts b/projects/sanad/product/src/modules/academy/loader.ts
index 8a6ec83..b8bf066 100644
--- a/projects/sanad/product/src/modules/academy/loader.ts
+++ b/projects/sanad/product/src/modules/academy/loader.ts
@@ -2,6 +2,7 @@
 import crypto from 'node:crypto';
 import fs from 'node:fs';
 import path from 'node:path';
+import { and, desc, eq } from 'drizzle-orm';
 import { z } from 'zod';
 import type { Db } from '../../db/client';
 import { resolveProductPath } from '../../db/migrate';
@@ -30,6 +31,7 @@ export type LoadAcademyResult = {
   coursesLoaded: number;
   lessonsLoaded: number;
   contentsLoaded: number;
+  keptEdited: number;
 };
 
 type LessonMeta = {
@@ -391,10 +393,49 @@ export async function loadAcademyContent(
   let coursesLoaded = 0;
   let lessonsLoaded = 0;
   let contentsLoaded = 0;
+  let keptEdited = 0;
 
   await db.transaction(async (tx) => {
     const lessonIdBySlug = new Map<string, string>();
 
+    // Lessons whose current published content was edited through the admin
+    // editor keep their administrator-written title and objectives when lesson
+    // files are loaded again.
+    const existingLessonRows = await tx
+      .select({
+        id: lessons.id,
+        slug: lessons.slug,
+        title: lessons.title,
+        objectives: lessons.objectives,
+      })
+      .from(lessons);
+    const existingLessonBySlug = new Map(
+      existingLessonRows.map((row) => [row.slug, row]),
+    );
+    const publishedContentRows = await tx
+      .select({
+        lessonId: lessonContents.lessonId,
+        locale: lessonContents.locale,
+        version: lessonContents.version,
+        source: lessonContents.source,
+      })
+      .from(lessonContents)
+      .where(eq(lessonContents.status, 'published'))
+      .orderBy(desc(lessonContents.version));
+    const latestSourceByLessonLocale = new Map<string, string>();
+    for (const row of publishedContentRows) {
+      const key = `${row.lessonId}:${row.locale}`;
+      if (!latestSourceByLessonLocale.has(key)) {
+        latestSourceByLessonLocale.set(key, row.source);
+      }
+    }
+    const editedLessonIds = new Set<string>();
+    for (const [key, source] of latestSourceByLessonLocale) {
+      if (source !== 'file') {
+        editedLessonIds.add(key.slice(0, key.lastIndexOf(':')));
+      }
+    }
+
     for (const category of outline.categories) {
       for (const levelEntry of category.levels) {
         for (
@@ -447,6 +488,15 @@ export async function loadAcademyContent(
               continue;
             }
 
+            const existingLesson = existingLessonBySlug.get(lessonOutline.slug);
+            const keepEditedMetadata =
+              existingLesson !== undefined && editedLessonIds.has(existingLesson.id);
+            const lessonTitle = keepEditedMetadata
+              ? existingLesson.title
+              : lessonOutline.title;
+            const lessonObjectives = keepEditedMetadata
+              ? existingLesson.objectives
+              : lessonOutline.objectives;
             const [lessonRow] = await tx
               .insert(lessons)
               .values({
@@ -454,8 +504,8 @@ export async function loadAcademyContent(
                 courseId: courseRow.id,
                 slug: lessonOutline.slug,
                 sort: lessonIndex + 1,
-                title: lessonOutline.title,
-                objectives: lessonOutline.objectives,
+                title: lessonTitle,
+                objectives: lessonObjectives,
                 requires: lessonOutline.requires,
                 minutes: lessonOutline.minutes,
                 updatedAt: now,
@@ -465,8 +515,8 @@ export async function loadAcademyContent(
                 set: {
                   courseId: courseRow.id,
                   sort: lessonIndex + 1,
-                  title: lessonOutline.title,
-                  objectives: lessonOutline.objectives,
+                  title: lessonTitle,
+                  objectives: lessonObjectives,
                   requires: lessonOutline.requires,
                   minutes: lessonOutline.minutes,
                   updatedAt: now,
@@ -493,6 +543,24 @@ export async function loadAcademyContent(
         continue;
       }
 
+      const [latestPublished] = await tx
+        .select({ source: lessonContents.source })
+        .from(lessonContents)
+        .where(
+          and(
+            eq(lessonContents.lessonId, lessonId),
+            eq(lessonContents.locale, fileEntry.locale),
+            eq(lessonContents.status, 'published'),
+          ),
+        )
+        .orderBy(desc(lessonContents.version))
+        .limit(1);
+
+      if (latestPublished && latestPublished.source !== 'file') {
+        keptEdited += 1;
+        continue;
+      }
+
       const contentRecord: Record<string, unknown> = { ...fileEntry.content };
 
       await tx
@@ -505,6 +573,7 @@ export async function loadAcademyContent(
           content: contentRecord,
           trust: 'general_ai',
           status: 'published',
+          source: 'file',
           updatedAt: now,
         })
         .onConflictDoUpdate({
@@ -517,6 +586,7 @@ export async function loadAcademyContent(
             content: contentRecord,
             trust: 'general_ai',
             status: 'published',
+            source: 'file',
             updatedAt: now,
           },
         });
@@ -530,5 +600,6 @@ export async function loadAcademyContent(
     coursesLoaded,
     lessonsLoaded,
     contentsLoaded,
+    keptEdited,
   };
 }
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx b/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx
new file mode 100644
index 0000000..426954d
--- /dev/null
+++ b/projects/sanad/product/src/modules/lesson-editor/components/BlockEditor.tsx
@@ -0,0 +1,941 @@
+'use client';
+
+import { useRef, useState, type ChangeEvent } from 'react';
+import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Badge,
+  Button,
+  Card,
+  Field,
+  Input,
+  Notice,
+  Tech,
+  Textarea,
+} from '@/components/ui';
+import type { Block, Picture } from '@/modules/academy/types';
+import {
+  createEmptyBlock,
+  type LessonEditorBlockType,
+  type LessonEditorLocale,
+} from '../types';
+import { PictureSlotEditor, type PicturePatch } from './PictureSlotEditor';
+import {
+  collectDiagramEditableFields,
+  diagramFieldValue,
+  updateDiagramField,
+} from './diagram-fields';
+import { uploadVideoFile } from './media-upload';
+
+export type BlockEditorProps = {
+  block: Block;
+  otherBlock: Block | null;
+  locale: LessonEditorLocale;
+  otherLocale: LessonEditorLocale;
+  blockIndex: number;
+  blockCount: number;
+  errors: Record<string, string>;
+  onChangeBlock: (next: Block) => void;
+  onChangeBoth: (next: Block, nextOther: Block) => void;
+  onMoveUp: () => void;
+  onMoveDown: () => void;
+  onDelete: () => void;
+};
+
+function cloneBlock<T extends Block>(block: T): T {
+  return JSON.parse(JSON.stringify(block)) as T;
+}
+
+function emptyCompanion(block: Block): Block {
+  if (
+    block.type === 'text' ||
+    block.type === 'steps' ||
+    block.type === 'order' ||
+    block.type === 'warning' ||
+    block.type === 'compare' ||
+    block.type === 'terms' ||
+    block.type === 'image' ||
+    block.type === 'video'
+  ) {
+    return createEmptyBlock(block.type as LessonEditorBlockType);
+  }
+  return cloneBlock(block);
+}
+
+function patchPictureOnBlock(
+  source: Block,
+  kind: 'image' | 'step',
+  pictureIndex: number | null,
+  patch: PicturePatch,
+): Block {
+  const next = cloneBlock(source);
+  const mutate = (picture: Picture): Picture => {
+    const updated: Picture = { ...picture };
+    if (patch.brief !== undefined) updated.brief = patch.brief;
+    if (patch.alt !== undefined) updated.alt = patch.alt;
+    if (patch.uploadId !== undefined) {
+      if (patch.uploadId === null) delete updated.uploadId;
+      else updated.uploadId = patch.uploadId;
+    }
+    if (patch.credit !== undefined) {
+      if (patch.credit === null) delete updated.credit;
+      else updated.credit = patch.credit;
+    }
+    return updated;
+  };
+  if (kind === 'image' && next.type === 'image') {
+    next.picture = mutate(next.picture);
+    return next;
+  }
+  if ((next.type === 'steps' || next.type === 'order') && pictureIndex !== null) {
+    const entry = next.pictures?.[pictureIndex];
+    if (entry) {
+      entry.picture = mutate(entry.picture);
+    }
+  }
+  return next;
+}
+
+export function BlockEditor({
+  block,
+  otherBlock,
+  locale,
+  otherLocale,
+  blockIndex,
+  blockCount,
+  errors,
+  onChangeBlock,
+  onChangeBoth,
+  onMoveUp,
+  onMoveDown,
+  onDelete,
+}: BlockEditorProps) {
+  const t = useTranslations('lessonEditor');
+  const basePath = `${locale}.blocks[${blockIndex}]`;
+  const [confirmDelete, setConfirmDelete] = useState(false);
+  const [videoUploading, setVideoUploading] = useState(false);
+  const [videoError, setVideoError] = useState<string | null>(null);
+  const videoInputRef = useRef<HTMLInputElement | null>(null);
+  const needsOtherLabel = otherLocale === 'ar' ? t('editor.needsArabic') : t('editor.needsEnglish');
+  const matchedOther = otherBlock && otherBlock.type === block.type ? otherBlock : null;
+  const companion = (): Block => matchedOther ?? emptyCompanion(block);
+
+  const mutateCurrent = (mutator: (draft: Block) => void): void => {
+    const next = cloneBlock(block);
+    mutator(next);
+    onChangeBlock(next);
+  };
+
+  const mutateBoth = (mutator: (draft: Block, other: Block) => void): void => {
+    const next = cloneBlock(block);
+    const nextOther = cloneBlock(companion());
+    mutator(next, nextOther);
+    onChangeBoth(next, nextOther);
+  };
+
+  const applyPicturePatch = (
+    kind: 'image' | 'step',
+    pictureIndex: number | null,
+    patch: PicturePatch,
+    shared: boolean,
+  ): void => {
+    if (shared) {
+      onChangeBoth(
+        patchPictureOnBlock(block, kind, pictureIndex, patch),
+        patchPictureOnBlock(companion(), kind, pictureIndex, patch),
+      );
+    } else {
+      onChangeBlock(patchPictureOnBlock(block, kind, pictureIndex, patch));
+    }
+  };
+
+  const errorText = (suffix: string): string | undefined => errors[`${basePath}${suffix}`];
+  const blockErrors = Object.entries(errors).filter(
+    ([path]) =>
+      path === basePath ||
+      path === `${basePath}.spec` ||
+      path === `${basePath}.items` ||
+      path === `${basePath}.good` ||
+      path === `${basePath}.bad` ||
+      path === `${basePath}.pictures`,
+  );
+
+  const handleVideoFile = async (event: ChangeEvent<HTMLInputElement>) => {
+    const file = event.target.files?.[0];
+    event.target.value = '';
+    if (!file) return;
+    setVideoUploading(true);
+    setVideoError(null);
+    try {
+      const uploadId = await uploadVideoFile(file, locale);
+      mutateBoth((draft, other) => {
+        if (draft.type === 'video') draft.uploadId = uploadId;
+        if (other.type === 'video') other.uploadId = uploadId;
+      });
+    } catch {
+      setVideoError(t('block.videoFailed'));
+    } finally {
+      setVideoUploading(false);
+    }
+  };
+
+  const moveItem = (from: number, to: number) => {
+    if (to < 0) return;
+    mutateBoth((draft, other) => {
+      if (
+        (draft.type !== 'steps' && draft.type !== 'order') ||
+        (other.type !== 'steps' && other.type !== 'order')
+      ) {
+        return;
+      }
+      if (to >= draft.items.length || to >= other.items.length) return;
+      for (const target of [draft, other]) {
+        const [moved] = target.items.splice(from, 1);
+        target.items.splice(to, 0, moved ?? '');
+        target.pictures = (target.pictures ?? [])
+          .map((entry) => {
+            let step = entry.step;
+            if (step === from) step = to;
+            else if (from < to && step > from && step <= to) step -= 1;
+            else if (from > to && step >= to && step < from) step += 1;
+            return { ...entry, step };
+          })
+          .sort((left, right) => left.step - right.step);
+      }
+    });
+  };
+
+  const renderItemsBlock = (
+    typedBlock: Extract<Block, { type: 'steps' | 'order' }>,
+    typedOther: Extract<Block, { type: 'steps' | 'order' }> | null,
+  ) => {
+    const pictures = typedBlock.pictures ?? [];
+    const otherPictures = typedOther?.pictures ?? [];
+    const picturesByStep = new Map<number, { index: number; picture: Picture }>();
+    pictures.forEach((entry, index) => {
+      if (!picturesByStep.has(entry.step)) {
+        picturesByStep.set(entry.step, { index, picture: entry.picture });
+      }
+    });
+    return (
+      <>
+        <Field
+          label={`${t('block.heading')}${!typedOther || typedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+          error={errorText('.heading')}
+        >
+          <Input
+            type="text"
+            value={typedBlock.heading}
+            onChange={(event) => {
+              const value = event.target.value;
+              mutateCurrent((draft) => {
+                if (draft.type === 'steps' || draft.type === 'order') draft.heading = value;
+              });
+            }}
+          />
+        </Field>
+
+        <div className="flex flex-col gap-3">
+          {typedBlock.items.map((item, itemIndex) => {
+            const pictureEntry = picturesByStep.get(itemIndex);
+            const otherStepPicture = otherPictures.find((entry) => entry.step === itemIndex) ?? null;
+            const otherItem = typedOther?.items[itemIndex] ?? '';
+            return (
+              <div key={`item-${itemIndex}`} className="flex flex-col gap-2 rounded-control border border-line p-3">
+                <Field
+                  label={`${t('block.stepNumber', { number: itemIndex + 1 })}${otherItem.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+                  error={errorText(`.items[${itemIndex}]`)}
+                >
+                  <div className="flex items-start gap-2">
+                    <Textarea
+                      value={item}
+                      onChange={(event) => {
+                        const value = event.target.value;
+                        mutateCurrent((draft) => {
+                          if (draft.type === 'steps' || draft.type === 'order') {
+                            draft.items[itemIndex] = value;
+                          }
+                        });
+                      }}
+                      rows={2}
+                      autoGrow={false}
+                    />
+                    <div className="flex shrink-0 items-center gap-1">
+                      <Button
+                        type="button"
+                        variant="quiet"
+                        disabled={itemIndex === 0}
+                        aria-label={t('block.moveStepUp')}
+                        onClick={() => moveItem(itemIndex, itemIndex - 1)}
+                      >
+                        <ArrowUp className="h-4 w-4" />
+                      </Button>
+                      <Button
+                        type="button"
+                        variant="quiet"
+                        disabled={itemIndex >= typedBlock.items.length - 1}
+                        aria-label={t('block.moveStepDown')}
+                        onClick={() => moveItem(itemIndex, itemIndex + 1)}
+                      >
+                        <ArrowDown className="h-4 w-4" />
+                      </Button>
+                      <Button
+                        type="button"
+                        variant="quiet"
+                        aria-label={t('block.removeItem')}
+                        onClick={() =>
+                          mutateBoth((draft, other) => {
+                            if (
+                              (draft.type === 'steps' || draft.type === 'order') &&
+                              (other.type === 'steps' || other.type === 'order')
+                            ) {
+                              draft.items.splice(itemIndex, 1);
+                              other.items.splice(itemIndex, 1);
+                              for (const target of [draft, other]) {
+                                const nextPictures = (target.pictures ?? [])
+                                  .filter((entry) => entry.step !== itemIndex)
+                                  .map((entry) =>
+                                    entry.step > itemIndex
+                                      ? { ...entry, step: entry.step - 1 }
+                                      : entry,
+                                  );
+                                target.pictures = nextPictures;
+                              }
+                            }
+                          })
+                        }
+                      >
+                        <Trash2 className="h-4 w-4" />
+                      </Button>
+                    </div>
+                  </div>
+                </Field>
+
+                {pictureEntry ? (
+                  <PictureSlotEditor
+                    locale={locale}
+                    otherLocale={otherLocale}
+                    picture={pictureEntry.picture}
+                    otherPicture={otherStepPicture?.picture ?? null}
+                    path={`${basePath}.pictures[${pictureEntry.index}].picture`}
+                    errors={errors}
+                    onChange={(patch, shared) =>
+                      applyPicturePatch('step', pictureEntry.index, patch, shared)
+                    }
+                    onRemoveSlot={() =>
+                      mutateBoth((draft, other) => {
+                        if (
+                          (draft.type === 'steps' || draft.type === 'order') &&
+                          (other.type === 'steps' || other.type === 'order')
+                        ) {
+                          draft.pictures?.splice(pictureEntry.index, 1);
+                          other.pictures?.splice(pictureEntry.index, 1);
+                        }
+                      })
+                    }
+                  />
+                ) : (
+                  <div>
+                    <Button
+                      type="button"
+                      variant="secondary"
+                      onClick={() =>
+                        mutateBoth((draft, other) => {
+                          if (
+                            (draft.type === 'steps' || draft.type === 'order') &&
+                            (other.type === 'steps' || other.type === 'order')
+                          ) {
+                            draft.pictures = [...(draft.pictures ?? []), { step: itemIndex, picture: { brief: '', alt: '' } }];
+                            other.pictures = [...(other.pictures ?? []), { step: itemIndex, picture: { brief: '', alt: '' } }];
+                          }
+                        })
+                      }
+                    >
+                      <Plus className="h-4 w-4" />
+                      <span>{t('picture.addPictureToStep')}</span>
+                    </Button>
+                  </div>
+                )}
+                {errorText(`.pictures[${pictureEntry?.index ?? 0}].step`) ? (
+                  <p role="alert" className="text-sm text-danger">
+                    {errorText(`.pictures[${pictureEntry?.index ?? 0}].step`)}
+                  </p>
+                ) : null}
+              </div>
+            );
+          })}
+          <div>
+            <Button
+              type="button"
+              variant="secondary"
+              onClick={() =>
+                mutateBoth((draft, other) => {
+                  if (
+                    (draft.type === 'steps' || draft.type === 'order') &&
+                    (other.type === 'steps' || other.type === 'order')
+                  ) {
+                    draft.items.push('');
+                    other.items.push('');
+                  }
+                })
+              }
+            >
+              <Plus className="h-4 w-4" />
+              <span>{t('block.addItem')}</span>
+            </Button>
+          </div>
+        </div>
+      </>
+    );
+  };
+
+  return (
+    <section
+      data-testid={`lesson-editor-block-${blockIndex}`}
+      data-block-type={block.type}
+      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
+    >
+      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
+        <div className="flex flex-wrap items-center gap-2">
+          <Badge tone="primary">
+            <Tech>{t('fields.blockNumber', { number: blockIndex + 1 })}</Tech>
+          </Badge>
+          <Badge tone="neutral">{t(`blockTypes.${block.type}`)}</Badge>
+        </div>
+        <div className="flex flex-wrap items-center gap-1">
+          <Button
+            type="button"
+            variant="quiet"
+            disabled={blockIndex === 0}
+            aria-label={t('fields.moveUp')}
+            onClick={onMoveUp}
+          >
+            <ArrowUp className="h-4 w-4" />
+            <span>{t('fields.moveUp')}</span>
+          </Button>
+          <Button
+            type="button"
+            variant="quiet"
+            disabled={blockIndex >= blockCount - 1}
+            aria-label={t('fields.moveDown')}
+            onClick={onMoveDown}
+          >
+            <ArrowDown className="h-4 w-4" />
+            <span>{t('fields.moveDown')}</span>
+          </Button>
+          <Button
+            type="button"
+            variant="quiet"
+            onClick={() => setConfirmDelete(true)}
+          >
+            <Trash2 className="h-4 w-4" />
+            <span>{t('fields.deleteBlock')}</span>
+          </Button>
+        </div>
+      </div>
+
+      {confirmDelete ? (
+        <Notice tone="warning" title={t('fields.confirmDelete')} live>
+          <p className="text-sm">{t('fields.confirmDeleteText')}</p>
+          <div className="mt-3 flex flex-wrap gap-2">
+            <Button
+              type="button"
+              variant="danger"
+              onClick={() => {
+                setConfirmDelete(false);
+                onDelete();
+              }}
+            >
+              {t('fields.confirmDeleteButton')}
+            </Button>
+            <Button type="button" variant="secondary" onClick={() => setConfirmDelete(false)}>
+              {t('fields.cancel')}
+            </Button>
+          </div>
+        </Notice>
+      ) : null}
+
+      {blockErrors.length > 0 ? (
+        <Notice tone="danger" live>
+          <ul className="flex flex-col gap-1 text-sm">
+            {blockErrors.map(([path, message]) => (
+              <li key={path}>{message}</li>
+            ))}
+          </ul>
+        </Notice>
+      ) : null}
+
+      {block.type === 'text' ? (
+        <>
+          <Field
+            label={`${t('block.heading')}${!matchedOther || matchedOther.type !== 'text' || matchedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+            error={errorText('.heading')}
+          >
+            <Input
+              type="text"
+              data-testid="block-heading-input"
+              value={block.heading}
+              onChange={(event) => {
+                const value = event.target.value;
+                mutateCurrent((draft) => {
+                  if (draft.type === 'text') draft.heading = value;
+                });
+              }}
+            />
+          </Field>
+          <Field
+            label={`${t('block.body')}${!matchedOther || matchedOther.type !== 'text' || matchedOther.body.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+            error={errorText('.body')}
+          >
+            <Textarea
+              data-testid="block-body-input"
+              value={block.body}
+              onChange={(event) => {
+                const value = event.target.value;
+                mutateCurrent((draft) => {
+                  if (draft.type === 'text') draft.body = value;
+                });
+              }}
+              rows={4}
+              autoGrow={false}
+            />
+          </Field>
+        </>
+      ) : null}
+
+      {block.type === 'warning' ? (
+        <Field
+          label={`${t('block.body')}${!matchedOther || matchedOther.type !== 'warning' || matchedOther.body.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+          error={errorText('.body')}
+        >
+          <Textarea
+            value={block.body}
+            onChange={(event) => {
+              const value = event.target.value;
+              mutateCurrent((draft) => {
+                if (draft.type === 'warning') draft.body = value;
+              });
+            }}
+            rows={3}
+            autoGrow={false}
+          />
+        </Field>
+      ) : null}
+
+      {block.type === 'steps' || block.type === 'order'
+        ? renderItemsBlock(
+            block,
+            matchedOther && (matchedOther.type === 'steps' || matchedOther.type === 'order')
+              ? matchedOther
+              : null,
+          )
+        : null}
+
+      {block.type === 'image' ? (
+        <>
+          <Field
+            label={`${t('block.heading')}${!matchedOther || matchedOther.type !== 'image' || matchedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+            error={errorText('.heading')}
+          >
+            <Input
+              type="text"
+              value={block.heading}
+              onChange={(event) => {
+                const value = event.target.value;
+                mutateCurrent((draft) => {
+                  if (draft.type === 'image') draft.heading = value;
+                });
+              }}
+            />
+          </Field>
+          <PictureSlotEditor
+            locale={locale}
+            otherLocale={otherLocale}
+            picture={block.picture}
+            otherPicture={matchedOther && matchedOther.type === 'image' ? matchedOther.picture : null}
+            path={`${basePath}.picture`}
+            errors={errors}
+            onChange={(patch, shared) => applyPicturePatch('image', null, patch, shared)}
+          />
+          <Field
+            label={`${t('block.caption')}${!matchedOther || matchedOther.type !== 'image' ? ` (${needsOtherLabel})` : matchedOther.caption.trim().length === 0 && block.caption.trim().length > 0 ? ` (${needsOtherLabel})` : ''}`}
+            error={errorText('.caption')}
+          >
+            <Input
+              type="text"
+              value={block.caption}
+              onChange={(event) => {
+                const value = event.target.value;
+                mutateCurrent((draft) => {
+                  if (draft.type === 'image') draft.caption = value;
+                });
+              }}
+            />
+          </Field>
+        </>
+      ) : null}
+
+      {block.type === 'compare'
+        ? (() => {
+            const otherCompare =
+              matchedOther && matchedOther.type === 'compare' ? matchedOther : null;
+            return (
+              <>
+                <div className="flex flex-col gap-2">
+                  <p className="text-sm font-semibold text-ink">{t('block.good')}</p>
+                  {block.good.map((item, index) => (
+                    <Field
+                      key={`good-${index}`}
+                      label={`${t('block.goodItem', { number: index + 1 })}${!otherCompare || !otherCompare.good[index] ? ` (${needsOtherLabel})` : ''}`}
+                      error={errorText(`.good[${index}]`)}
+                    >
+                      <div className="flex items-start gap-2">
+                        <Input
+                          type="text"
+                          value={item}
+                          onChange={(event) => {
+                            const value = event.target.value;
+                            mutateCurrent((draft) => {
+                              if (draft.type === 'compare') draft.good[index] = value;
+                            });
+                          }}
+                        />
+                        <Button
+                          type="button"
+                          variant="quiet"
+                          aria-label={t('block.removeGood')}
+                          onClick={() =>
+                            mutateBoth((draft, other) => {
+                              if (draft.type === 'compare' && other.type === 'compare') {
+                                draft.good.splice(index, 1);
+                                other.good.splice(index, 1);
+                              }
+                            })
+                          }
+                        >
+                          <Trash2 className="h-4 w-4" />
+                        </Button>
+                      </div>
+                    </Field>
+                  ))}
+                  <div>
+                    <Button
+                      type="button"
+                      variant="secondary"
+                      onClick={() =>
+                        mutateBoth((draft, other) => {
+                          if (draft.type === 'compare' && other.type === 'compare') {
+                            draft.good.push('');
+                            other.good.push('');
+                          }
+                        })
+                      }
+                    >
+                      <Plus className="h-4 w-4" />
+                      <span>{t('block.addGood')}</span>
+                    </Button>
+                  </div>
+                </div>
+                <div className="flex flex-col gap-2">
+                  <p className="text-sm font-semibold text-ink">{t('block.bad')}</p>
+                  {block.bad.map((item, index) => (
+                    <Field
+                      key={`bad-${index}`}
+                      label={`${t('block.badItem', { number: index + 1 })}${!otherCompare || !otherCompare.bad[index] ? ` (${needsOtherLabel})` : ''}`}
+                      error={errorText(`.bad[${index}]`)}
+                    >
+                      <div className="flex items-start gap-2">
+                        <Input
+                          type="text"
+                          value={item}
+                          onChange={(event) => {
+                            const value = event.target.value;
+                            mutateCurrent((draft) => {
+                              if (draft.type === 'compare') draft.bad[index] = value;
+                            });
+                          }}
+                        />
+                        <Button
+                          type="button"
+                          variant="quiet"
+                          aria-label={t('block.removeBad')}
+                          onClick={() =>
+                            mutateBoth((draft, other) => {
+                              if (draft.type === 'compare' && other.type === 'compare') {
+                                draft.bad.splice(index, 1);
+                                other.bad.splice(index, 1);
+                              }
+                            })
+                          }
+                        >
+                          <Trash2 className="h-4 w-4" />
+                        </Button>
+                      </div>
+                    </Field>
+                  ))}
+                  <div>
+                    <Button
+                      type="button"
+                      variant="secondary"
+                      onClick={() =>
+                        mutateBoth((draft, other) => {
+                          if (draft.type === 'compare' && other.type === 'compare') {
+                            draft.bad.push('');
+                            other.bad.push('');
+                          }
+                        })
+                      }
+                    >
+                      <Plus className="h-4 w-4" />
+                      <span>{t('block.addBad')}</span>
+                    </Button>
+                  </div>
+                </div>
+              </>
+            );
+          })()
+        : null}
+
+      {block.type === 'terms'
+        ? (() => {
+            const otherTerms = matchedOther && matchedOther.type === 'terms' ? matchedOther : null;
+            return (
+              <div className="flex flex-col gap-3">
+                {block.items.map((item, index) => {
+                  const otherItem = otherTerms?.items[index];
+                  return (
+                    <div key={`term-${index}`} className="flex flex-col gap-3 rounded-control border border-line p-3">
+                      <div className="flex items-center justify-between gap-2">
+                        <p className="text-sm font-semibold text-ink">
+                          {t('block.termNumber', { number: index + 1 })}
+                        </p>
+                        <Button
+                          type="button"
+                          variant="quiet"
+                          onClick={() =>
+                            mutateBoth((draft, other) => {
+                              if (draft.type === 'terms' && other.type === 'terms') {
+                                draft.items.splice(index, 1);
+                                other.items.splice(index, 1);
+                              }
+                            })
+                          }
+                        >
+                          <Trash2 className="h-4 w-4" />
+                          <span>{t('block.removeTerm')}</span>
+                        </Button>
+                      </div>
+                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
+                        <Field
+                          label={`${t('block.term')}${!otherItem || otherItem.term.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+                          error={errorText(`.items[${index}].term`)}
+                        >
+                          <Input
+                            type="text"
+                            value={item.term}
+                            onChange={(event) => {
+                              const value = event.target.value;
+                              mutateCurrent((draft) => {
+                                if (draft.type === 'terms') draft.items[index].term = value;
+                              });
+                            }}
+                          />
+                        </Field>
+                        <Field
+                          label={`${t('block.original')}${!otherItem || otherItem.original.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+                          error={errorText(`.items[${index}].original`)}
+                        >
+                          <Input
+                            type="text"
+                            value={item.original}
+                            onChange={(event) => {
+                              const value = event.target.value;
+                              mutateCurrent((draft) => {
+                                if (draft.type === 'terms') draft.items[index].original = value;
+                              });
+                            }}
+                          />
+                        </Field>
+                        <Field
+                          label={`${t('block.meaning')}${!otherItem || otherItem.meaning.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+                          error={errorText(`.items[${index}].meaning`)}
+                        >
+                          <Input
+                            type="text"
+                            value={item.meaning}
+                            onChange={(event) => {
+                              const value = event.target.value;
+                              mutateCurrent((draft) => {
+                                if (draft.type === 'terms') draft.items[index].meaning = value;
+                              });
+                            }}
+                          />
+                        </Field>
+                      </div>
+                    </div>
+                  );
+                })}
+                <div>
+                  <Button
+                    type="button"
+                    variant="secondary"
+                    onClick={() =>
+                      mutateBoth((draft, other) => {
+                        if (draft.type === 'terms' && other.type === 'terms') {
+                          draft.items.push({ term: '', original: '', meaning: '' });
+                          other.items.push({ term: '', original: '', meaning: '' });
+                        }
+                      })
+                    }
+                  >
+                    <Plus className="h-4 w-4" />
+                    <span>{t('block.addTerm')}</span>
+                  </Button>
+                </div>
+              </div>
+            );
+          })()
+        : null}
+
+      {block.type === 'diagram'
+        ? (() => {
+            const fields = collectDiagramEditableFields(block.spec);
+            const otherSpec = matchedOther && matchedOther.type === 'diagram' ? matchedOther.spec : null;
+            return (
+              <>
+                <Field
+                  label={`${t('block.heading')}${!matchedOther || matchedOther.type !== 'diagram' || matchedOther.heading.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+                  error={errorText('.heading')}
+                >
+                  <Input
+                    type="text"
+                    value={block.heading}
+                    onChange={(event) => {
+                      const value = event.target.value;
+                      mutateCurrent((draft) => {
+                        if (draft.type === 'diagram') draft.heading = value;
+                      });
+                    }}
+                  />
+                </Field>
+                <Notice tone="info">{t('block.diagramHint')}</Notice>
+                <div className="flex flex-col gap-3">
+                  {fields.map((field, index) => {
+                    const baseLabel =
+                      field.kind === 'note'
+                        ? t('block.diagramNote')
+                        : field.kind === 'reason'
+                          ? t('block.diagramReason')
+                          : t('block.diagramLabel');
+                    const otherValue = otherSpec ? diagramFieldValue(otherSpec, field.path) : '';
+                    const showNeeds =
+                      field.kind !== 'note' && otherValue.trim().length === 0;
+                    return (
+                      <Field
+                        key={field.path}
+                        label={`${baseLabel} ${index + 1}${showNeeds ? ` (${needsOtherLabel})` : ''}`}
+                      >
+                        <Input
+                          type="text"
+                          value={field.value}
+                          onChange={(event) => {
+                            const value = event.target.value;
+                            mutateCurrent((draft) => {
+                              if (draft.type === 'diagram') {
+                                draft.spec = updateDiagramField(draft.spec, field.segments, value);
+                              }
+                            });
+                          }}
+                        />
+                      </Field>
+                    );
+                  })}
+                </div>
+                {errorText('.spec') ? (
+                  <p role="alert" className="text-sm text-danger">
+                    {errorText('.spec')}
+                  </p>
+                ) : null}
+              </>
+            );
+          })()
+        : null}
+
+      {block.type === 'video' ? (
+        <>
+          <input
+            ref={videoInputRef}
+            data-testid="video-file-input"
+            type="file"
+            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
+            className="hidden"
+            tabIndex={-1}
+            onChange={(event) => void handleVideoFile(event)}
+          />
+          <div className="flex flex-wrap items-center gap-2">
+            <Button
+              type="button"
+              variant={block.uploadId ? 'secondary' : 'primary'}
+              loading={videoUploading}
+              onClick={() => videoInputRef.current?.click()}
+            >
+              {videoUploading
+                ? t('block.videoUploading')
+                : block.uploadId
+                  ? t('block.replaceVideo')
+                  : t('block.videoUpload')}
+            </Button>
+            {block.uploadId ? (
+              <Button
+                type="button"
+                variant="secondary"
+                onClick={() =>
+                  mutateBoth((draft, other) => {
+                    if (draft.type === 'video') draft.uploadId = '';
+                    if (other.type === 'video') other.uploadId = '';
+                  })
+                }
+              >
+                {t('block.removeVideo')}
+              </Button>
+            ) : null}
+          </div>
+          <p className="text-sm text-muted">
+            {block.uploadId ? t('block.videoUploaded') : t('block.videoNone')}
+          </p>
+          {videoError ? (
+            <Notice tone="danger" live>
+              {videoError}
+            </Notice>
+          ) : null}
+          {errorText('.uploadId') ? (
+            <p role="alert" className="text-sm text-danger">
+              {errorText('.uploadId')}
+            </p>
+          ) : null}
+          <Field
+            label={`${t('block.caption')}${!matchedOther || matchedOther.type !== 'video' || matchedOther.caption.trim().length === 0 ? ` (${needsOtherLabel})` : ''}`}
+            error={errorText('.caption')}
+          >
+            <Input
+              type="text"
+              value={block.caption}
+              onChange={(event) => {
+                const value = event.target.value;
+                mutateCurrent((draft) => {
+                  if (draft.type === 'video') draft.caption = value;
+                });
+              }}
+            />
+          </Field>
+        </>
+      ) : null}
+
+      {block.type === 'diagram' ? (
+        <Card padding="sm" className="bg-page/40">
+          <p className="text-xs text-muted">{t('block.diagramLabels')}</p>
+        </Card>
+      ) : null}
+    </section>
+  );
+}
diff --git a/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx b/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx
new file mode 100644
index 0000000..6a74d31
--- /dev/null
+++ b/projects/sanad/product/src/modules/lesson-editor/components/LessonEditor.tsx
@@ -0,0 +1,1106 @@
+'use client';
+
+import { useState } from 'react';
+import { Plus, Save, Send, Trash2 } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import {
+  Button,
+  Card,
+  Field,
+  Input,
+  LinkButton,
+  Notice,
+  Select,
+  Tabs,
+  Tech,
+  Textarea,
+} from '@/components/ui';
+import type { LessonContent, QuizQuestion } from '@/modules/academy/types';
+import {
+  appendBlockInBothLanguages,
+  cloneLessonContent,
+  createEmptyQuizQuestion,
+  EDITOR_ADDABLE_BLOCK_TYPES,
+  type LessonEditorBlockType,
+  type LessonEditorLessonData,
+  type LessonEditorLocale,
+  type LessonEditorSaveRequest,
+} from '../types';
+import { BlockEditor } from './BlockEditor';
+import { issueText, plainFieldIssueText, type IssueTranslator } from './issue-text';
+
+export type LessonEditorProps = {
+  initial: LessonEditorLessonData;
+  uiLocale: LessonEditorLocale;
+};
+
+type EditorState = {
+  title: { en: string; ar: string };
+  objectives: Array<{ en: string; ar: string }>;
+  content: { en: LessonContent; ar: LessonContent };
+  note: string;
+};
+
+type ApiIssueLike = {
+  path?: unknown;
+  field?: unknown;
+  code?: unknown;
+  message?: unknown;
+  severity?: unknown;
+  details?: unknown;
+};
+
+function cloneQuiz(quiz: QuizQuestion[]): QuizQuestion[] {
+  return JSON.parse(JSON.stringify(quiz)) as QuizQuestion[];
+}
+
+function normalizeInitialContent(
+  value: LessonContent | undefined,
+  fallback: LessonContent,
+): LessonContent {
+  return value ? cloneLessonContent(value) : cloneLessonContent(fallback);
+}
+
+export function LessonEditor({ initial, uiLocale }: LessonEditorProps) {
+  const t = useTranslations('lessonEditor');
+  const translator: IssueTranslator = (key, values) =>
+    values ? t(key as never, values as never) : t(key as never);
+  const otherOf = (locale: LessonEditorLocale): LessonEditorLocale =>
+    locale === 'en' ? 'ar' : 'en';
+  const needsLabel = (locale: LessonEditorLocale): string =>
+    locale === 'ar' ? t('editor.needsArabic') : t('editor.needsEnglish');
+
+  const initialContent = {
+    en: normalizeInitialContent(initial.drafts.en?.content, initial.content.en),
+    ar: normalizeInitialContent(initial.drafts.ar?.content, initial.content.ar),
+  };
+  const initialState: EditorState = {
+    title: { ...initial.title },
+    objectives: initial.objectives.map((item) => ({ en: item.en, ar: item.ar })),
+    content: initialContent,
+    note: initial.drafts.en?.note ?? initial.drafts.ar?.note ?? '',
+  };
+
+  const [state, setState] = useState<EditorState>(initialState);
+  const [baseline, setBaseline] = useState<string>(JSON.stringify(initialState));
+  const [activeLocale, setActiveLocale] = useState<LessonEditorLocale>(uiLocale);
+  const [newBlockType, setNewBlockType] = useState<LessonEditorBlockType>('text');
+  const [errors, setErrors] = useState<Record<string, string>>({});
+  const [warnings, setWarnings] = useState<string[]>([]);
+  const [generalNotice, setGeneralNotice] = useState<string | null>(null);
+  const [saving, setSaving] = useState(false);
+  const [publishing, setPublishing] = useState(false);
+
+  const dirty = JSON.stringify(state) !== baseline;
+  const activeContent = state.content[activeLocale];
+  const otherContent = state.content[otherOf(activeLocale)];
+
+  const updateCurrent = (
+    locale: LessonEditorLocale,
+    updater: (content: LessonContent) => LessonContent,
+  ): void => {
+    setState((previous) => ({
+      ...previous,
+      content: {
+        ...previous.content,
+        [locale]: updater(previous.content[locale]),
+      },
+    }));
+  };
+
+  const updateBoth = (
+    updater: (content: LessonContent, locale: LessonEditorLocale) => LessonContent,
+  ): void => {
+    setState((previous) => ({
+      ...previous,
+      content: {
+        en: updater(previous.content.en, 'en'),
+        ar: updater(previous.content.ar, 'ar'),
+      },
+    }));
+  };
+
+  const replaceBlock = (locale: LessonEditorLocale, index: number, nextBlock: LessonContent['blocks'][number]): void => {
+    updateCurrent(locale, (content) => ({
+      ...content,
+      blocks: content.blocks.map((block, blockIndex) =>
+        blockIndex === index ? nextBlock : block,
+      ),
+    }));
+  };
+
+  const replaceBothBlocks = (
+    index: number,
+    nextActive: LessonContent['blocks'][number],
+    nextOther: LessonContent['blocks'][number],
+  ): void => {
+    const other = otherOf(activeLocale);
+    setState((previous) => ({
+      ...previous,
+      content: {
+        ...previous.content,
+        [activeLocale]: {
+          ...previous.content[activeLocale],
+          blocks: previous.content[activeLocale].blocks.map((block, blockIndex) =>
+            blockIndex === index ? nextActive : block,
+          ),
+        },
+        [other]: {
+          ...previous.content[other],
+          blocks: previous.content[other].blocks.map((block, blockIndex) =>
+            blockIndex === index ? nextOther : block,
+          ),
+        },
+      },
+    }));
+  };
+
+  const moveBlock = (index: number, delta: -1 | 1): void => {
+    const target = index + delta;
+    updateBoth((content) => {
+      if (target < 0 || target >= content.blocks.length) return content;
+      const blocks = [...content.blocks];
+      const current = blocks[index];
+      const swap = blocks[target];
+      if (!current || !swap) return content;
+      blocks[index] = swap;
+      blocks[target] = current;
+      const objectiveBlocks = content.objectiveBlocks.map((value) => {
+        if (value === index) return target;
+        if (value === target) return index;
+        return value;
+      });
+      return { ...content, blocks, objectiveBlocks };
+    });
+  };
+
+  const deleteBlock = (index: number): void => {
+    updateBoth((content) => {
+      const blocks = content.blocks.filter((_block, blockIndex) => blockIndex !== index);
+      const maxIndex = Math.max(0, blocks.length - 1);
+      const objectiveBlocks = content.objectiveBlocks
+        .filter((value) => value !== index)
+        .map((value) => {
+          const shifted = value > index ? value - 1 : value;
+          return Math.min(shifted, maxIndex);
+        });
+      return { ...content, blocks, objectiveBlocks };
+    });
+  };
+
+  const addBlock = (): void => {
+    setState((previous) => ({
+      ...previous,
+      content: appendBlockInBothLanguages(previous.content, newBlockType),
+    }));
+  };
+
+  const updateObjective = (
+    locale: LessonEditorLocale,
+    index: number,
+    value: string,
+  ): void => {
+    setState((previous) => ({
+      ...previous,
+      objectives: previous.objectives.map((objective, objectiveIndex) =>
+        objectiveIndex === index ? { ...objective, [locale]: value } : objective,
+      ),
+    }));
+  };
+
+  const addObjective = (): void => {
+    setState((previous) => ({ ...previous, objectives: [...previous.objectives, { en: '', ar: '' }] }));
+    updateBoth((content) => ({
+      ...content,
+      objectiveBlocks: [
+        ...content.objectiveBlocks,
+        Math.min(0, Math.max(0, content.blocks.length - 1)),
+      ],
+    }));
+  };
+
+  const removeObjective = (index: number): void => {
+    setState((previous) => ({
+      ...previous,
+      objectives: previous.objectives.filter((_objective, objectiveIndex) => objectiveIndex !== index),
+    }));
+    updateBoth((content) => ({
+      ...content,
+      objectiveBlocks: content.objectiveBlocks.filter((_value, objectiveIndex) => objectiveIndex !== index),
+    }));
+  };
+
+  const updateQuizQuestionText = (
+    locale: LessonEditorLocale,
+    questionIndex: number,
+    patch: Partial<Pick<QuizQuestion, 'question' | 'explanation'>>,
+  ): void => {
+    updateCurrent(locale, (content) => ({
+      ...content,
+      quiz: content.quiz.map((question, index) =>
+        index === questionIndex ? { ...question, ...patch } : question,
+      ),
+    }));
+  };
+
+  const updateQuizOption = (
+    locale: LessonEditorLocale,
+    questionIndex: number,
+    optionIndex: number,
+    value: string,
+  ): void => {
+    updateCurrent(locale, (content) => ({
+      ...content,
+      quiz: content.quiz.map((question, index) =>
+        index === questionIndex
+          ? {
+              ...question,
+              options: question.options.map((option, idx) => (idx === optionIndex ? value : option)),
+            }
+          : question,
+      ),
+    }));
+  };
+
+  const setQuizAnswer = (questionIndex: number, optionIndex: number): void => {
+    updateBoth((content) => ({
+      ...content,
+      quiz: content.quiz.map((question, index) =>
+        index === questionIndex ? { ...question, answer: optionIndex } : question,
+      ),
+    }));
+  };
+
+  const addQuizQuestion = (): void => {
+    const nextQuestion = createEmptyQuizQuestion(state.content[activeLocale].quiz.length);
+    updateBoth((content) => ({
+      ...content,
+      quiz: [...content.quiz, cloneQuiz([nextQuestion])[0]!],
+    }));
+  };
+
+  const removeQuizQuestion = (questionIndex: number): void => {
+    updateBoth((content) => ({
+      ...content,
+      quiz: content.quiz.filter((_question, index) => index !== questionIndex),
+    }));
+  };
+
+  const addQuizOption = (questionIndex: number): void => {
+    updateBoth((content) => ({
+      ...content,
+      quiz: content.quiz.map((question, index) =>
+        index === questionIndex ? { ...question, options: [...question.options, ''] } : question,
+      ),
+    }));
+  };
+
+  const removeQuizOption = (questionIndex: number, optionIndex: number): void => {
+    updateBoth((content) => ({
+      ...content,
+      quiz: content.quiz.map((question, index) => {
+        if (index !== questionIndex || question.options.length <= 1) return question;
+        const options = question.options.filter((_option, idx) => idx !== optionIndex);
+        const answer =
+          question.answer === optionIndex
+            ? 0
+            : question.answer > optionIndex
+              ? question.answer - 1
+              : question.answer;
+        return { ...question, options, answer: Math.min(answer, Math.max(0, options.length - 1)) };
+      }),
+    }));
+  };
+
+  const parseApiFailure = async (
+    response: Response,
+    fallback: string,
+  ): Promise<void> => {
+    let payload: { error?: { message?: unknown; details?: unknown } } | null = null;
+    try {
+      payload = (await response.json()) as { error?: { message?: unknown; details?: unknown } };
+    } catch {
+      payload = null;
+    }
+    const details =
+      payload?.error?.details && typeof payload.error.details === 'object'
+        ? (payload.error.details as Record<string, unknown>)
+        : {};
+    const rawList: unknown[] = Array.isArray(details.errors)
+      ? details.errors
+      : Array.isArray(details.fields)
+        ? details.fields
+        : [];
+    const nextErrors: Record<string, string> = {};
+    for (const raw of rawList) {
+      if (!raw || typeof raw !== 'object') continue;
+      const issue = raw as ApiIssueLike;
+      const path =
+        typeof issue.path === 'string'
+          ? issue.path
+          : typeof issue.field === 'string'
+            ? issue.field
+            : '';
+      if (!path) continue;
+      const code = typeof issue.code === 'string' ? issue.code : undefined;
+      const message = typeof issue.message === 'string' ? issue.message : '';
+      nextErrors[path] = plainFieldIssueText(
+        path,
+        code,
+        message,
+        translator,
+        issue.details,
+      );
+    }
+    setErrors(nextErrors);
+    const rawWarnings: unknown[] = Array.isArray(details.warnings) ? details.warnings : [];
+    setWarnings(
+      rawWarnings.map((raw) => {
+        if (!raw || typeof raw !== 'object') return '';
+        const warning = raw as ApiIssueLike;
+        if (
+          typeof warning.path === 'string' &&
+          typeof warning.code === 'string'
+        ) {
+          return issueText(
+            {
+              severity: 'warning',
+              path: warning.path,
+              field: warning.path,
+              code: warning.code,
+              message: typeof warning.message === 'string' ? warning.message : '',
+              details:
+                warning.details && typeof warning.details === 'object'
````

Cut off after 3000 of 11977 lines. See the rest with: git show f7f7d52
