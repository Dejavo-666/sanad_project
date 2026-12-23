import { countLessonWords } from '@/modules/academy/content-check-syllabus';
import type { LessonContent } from '@/modules/academy/types';
import {
  ARABIC_PARAGRAPHS,
  ARABIC_QUIZ,
  ENGLISH_PARAGRAPHS,
  ENGLISH_QUIZ,
  EXTRA_SENTENCES,
  RAW_CODE_SENTENCE,
  UNSAFE_SENTENCE,
} from './scripted-studio-data';

function flowDiagram(locale: 'en' | 'ar') {
  return {
    type: 'flow' as const,
    direction: 'horizontal' as const,
    nodes: [
      {
        id: 'off',
        label: locale === 'ar' ? 'أوقف الوحدة' : 'Turn off the unit',
        kind: 'control' as const,
      },
      {
        id: 'filter',
        label: locale === 'ar' ? 'أخرج الفلتر' : 'Take out the filter',
        kind: 'part' as const,
      },
      {
        id: 'rinse',
        label: locale === 'ar' ? 'اشطف وجفف' : 'Rinse and dry',
        kind: 'part' as const,
      },
      {
        id: 'back',
        label: locale === 'ar' ? 'أعده بأمان' : 'Refit it safely',
        kind: 'outlet' as const,
      },
    ],
    edges: [
      { from: 'off', to: 'filter', kind: 'mechanical' as const },
      { from: 'filter', to: 'rinse', kind: 'mechanical' as const },
      { from: 'rinse', to: 'back', kind: 'air' as const },
    ],
  };
}

export function cleanFilterLesson(
  locale: 'en' | 'ar',
  objectiveCount: number,
  planted: 'unsafe' | 'raw' | null = null,
): LessonContent {
  const english = locale === 'en';
  const paragraphs = [...(english ? ENGLISH_PARAGRAPHS : ARABIC_PARAGRAPHS)];
  if (planted === 'unsafe') {
    paragraphs[0] = `${paragraphs[0]} ${UNSAFE_SENTENCE}`;
  }
  if (planted === 'raw') {
    paragraphs[0] = `${paragraphs[0]} ${RAW_CODE_SENTENCE}`;
  }
  const intro = english
    ? 'This guide shows how to remove, rinse, dry and refit the mesh filter of a split cooling unit safely, and how to notice when the filter needs attention again.'
    : 'يوضح هذا الدليل كيف تنزع فلتر الشبك في وحدة تبريد منفصلة وتشطفه وتجففه وتعيده بأمان، وكيف تلاحظ متى يحتاج الفلتر إلى تفقّد مرة أخرى.';
  const blocks: LessonContent['blocks'] = [
    {
      type: 'text',
      heading: english ? 'Why the filter matters' : 'لماذا يهم الفلتر',
      body: paragraphs.join('\n\n'),
    },
    {
      type: 'terms',
      items: english
        ? [
            { term: 'Mesh filter', original: 'Mesh filter', meaning: 'The removable screen that catches dust before air enters the indoor part.' },
            { term: 'Airflow', original: 'Airflow', meaning: 'The amount of air that can pass through the filter and the indoor part.' },
            { term: 'Drain outlet', original: 'Drain outlet', meaning: 'The small opening that lets condensed water leave the indoor part.' },
          ]
        : [
            { term: 'فلتر الشبك', original: 'Mesh filter', meaning: 'الشبكة القابلة للنزع التي تلتقط الغبار قبل دخول الهواء إلى الجزء الداخلي.' },
            { term: 'تدفق الهواء', original: 'Airflow', meaning: 'كمية الهواء التي تمر عبر الفلتر والجزء الداخلي.' },
            { term: 'مخرج التصريف', original: 'Drain outlet', meaning: 'الفتحة الصغيرة التي يخرج منها ماء التكاثف من الجزء الداخلي.' },
          ],
    },
    {
      type: 'steps',
      heading: english ? 'Remove, rinse and refit' : 'انزع واشطف وأعد التركيب',
      items: english
        ? [
            'Turn the indoor part off and disconnect it from power, then open the front cover slowly.',
            'Slide the mesh filter out by its frame and carry it over a sink or shallow tray.',
            'Rinse both sides with clean lukewarm water and loosen sticky dust with a soft brush.',
            'Let the filter dry fully in the shade, then check every edge sits in its slot before closing the cover.',
          ]
        : [
            'أوقف الجزء الداخلي وافصله عن التغذية ثم افتح الغطاء الأمامي برفق.',
            'اسحب فلتر الشبك من إطاره واحمله فوق حوض أو صينية ضحلة.',
            'اشطف الوجهين بماء فاتر نظيف وفكّك الغبار اللاصق بفرشاة ناعمة.',
            'دع الفلتر يجف تمامًا في الظل ثم تأكد أن كل حافة في مجراها قبل إغلاق الغطاء.',
          ],
      pictures: [
        {
          step: 1,
          picture: english
            ? {
                brief: 'A gloved hand sliding a rectangular mesh filter out of an open indoor cooling cover over a light cloth.',
                alt: 'Removing the mesh filter from the open cover.',
              }
            : {
                brief: 'يد تمسك فلتر شبكي مستطيلًا وتسحبه من غطاء تبريد داخلي مفتوح فوق قماش فاتح.',
                alt: 'نزع فلتر الشبك من الغطاء المفتوح.',
              },
        },
      ],
    },
    {
      type: 'image',
      heading: english ? 'Filter and soft brush' : 'الفلتر والفرشاة الناعمة',
      picture: english
        ? {
            brief: 'A rectangular pleated mesh filter resting on a clean cloth beside a soft bristle brush and a shallow tray.',
            alt: 'A mesh filter beside a soft brush and tray.',
          }
        : {
            brief: 'فلتر شبكي مستطيل موضوع على قماش نظيف بجانب فرشاة ناعمة وصينية ضحلة.',
            alt: 'فلتر شبكي بجانب فرشاة ناعمة وصينية.',
          },
      caption: english
        ? 'Use a soft brush and clean lukewarm water only.'
        : 'استخدم فرشاة ناعمة وماءً فاترًا نظيفًا فقط.',
    },
    {
      type: 'diagram',
      heading: english ? 'Cleaning sequence' : 'تسلسل التنظيف',
      spec: flowDiagram(locale),
    },
    {
      type: 'warning',
      body: english
        ? 'Turn the indoor part off and disconnect it from power before opening the cover. Do not let water touch the internal parts, and ask a qualified technician if you see smoke, smell burning or hear a loud rattle.'
        : 'أوقف الجزء الداخلي وافصله عن التغذية قبل فتح الغطاء. لا تدع الماء يلمس الأجزاء الداخلية، واطلب من فني مؤهل الفحص إذا رأيت دخانًا أو شممت رائحة احتراق أو سمعت طقطقة قوية.',
    },
    {
      type: 'compare',
      good: english
        ? ['Rinse gently with lukewarm water', 'Dry fully in the shade before refitting']
        : ['اشطف بلطف بماء فاتر', 'جفف تمامًا في الظل قبل الإعادة'],
      bad: english
        ? ['Scrub with a stiff wire brush', 'Refit the filter while it is wet']
        : ['افراك بفرشاة سلكية صلبة', 'أعد الفلتر وهو مبلل'],
    },
  ];

  if (english && objectiveCount > blocks.length) {
    const extra = blocks[0];
    if (extra && extra.type === 'text') {
      while (objectiveCount > blocks.length) {
        blocks.push({ ...extra, heading: `${extra.heading} (continued)` });
      }
    }
  }

  const baseContent: LessonContent = {
    minutes: 12,
    recap: '',
    objectiveBlocks: Array.from({ length: Math.max(1, objectiveCount) }, (_, index) =>
      Math.min(index, blocks.length - 1),
    ),
    intro,
    blocks,
    keyPoints: english
      ? [
          'Turn the unit off and disconnect power before opening the cover.',
          'Rinse the mesh gently and dry it fully in the shade.',
          'Check every edge sits in its slot before closing the cover.',
        ]
      : [
          'أوقف الوحدة وافصل التغذية قبل فتح الغطاء.',
          'اشطف الشبك بلطف وجففه تمامًا في الظل.',
          'تأكد أن كل حافة في مجراها قبل إغلاق الغطاء.',
        ],
    exercise: {
      title: english ? 'Describe the filter check' : 'صف فحص الفلتر',
      steps: english
        ? [
            'Watch an experienced technician clean a filter and write down each safety step they take.',
            'Point to the frame guides and explain how to tell the filter is seated.',
          ]
        : [
            'شاهد فنيًا ذا خبرة ينظف فلترًا واكتب كل خطوة سلامة يقوم بها.',
            'أشر إلى مجاري الإطار واشرح كيف تعرف أن الفلتر مستقر.',
          ],
      doneWhen: english
        ? 'You can explain the safety steps and the signs that a filter needs cleaning.'
        : 'تستطيع شرح خطوات السلامة وعلامات حاجة الفلتر إلى التنظيف.',
      safety: english
        ? ['Watch only; do not open the cover or touch internal parts.', 'Keep water away from the indoor part.']
        : ['شاهد فقط؛ لا تفتح الغطاء ولا تلمس الأجزاء الداخلية.', 'أبقِ الماء بعيدًا عن الجزء الداخلي.'],
    },
    quiz: english ? ENGLISH_QUIZ : ARABIC_QUIZ,
  };

  if (english) {
    const textBlock = baseContent.blocks[0];
    if (textBlock && textBlock.type === 'text') {
      let index = 0;
      while (countLessonWords(baseContent) < 900) {
        const sentence = EXTRA_SENTENCES[index % EXTRA_SENTENCES.length];
        textBlock.body = `${textBlock.body} ${sentence}`;
        index += 1;
      }
    }
  }
  return baseContent;
}

export function generalContent(
  locale: 'en' | 'ar',
  objectiveCount: number,
  lesson: boolean,
): LessonContent {
  const english = locale === 'en';
  const blocks: LessonContent['blocks'] = [
    {
      type: 'text',
      heading: english ? 'Overview' : 'نظرة عامة',
      body: english
        ? 'This short guide explains the part, what it does and how to check it safely. Read the whole piece before you begin, and follow the manual for your exact model.'
        : 'يشرح هذا الدليل المختصر الجزء ووظيفته وكيف تتفقده بأمان. اقرأ المادة كاملة قبل أن تبدأ واتبع دليل الطراز نفسه.',
    },
    {
      type: 'terms',
      items: english
        ? [{ term: 'Part', original: 'Part', meaning: 'The piece you are learning to inspect or look after.' }]
        : [{ term: 'الجزء', original: 'Part', meaning: 'القطعة التي تتعلم فحصها أو العناية بها.' }],
    },
    {
      type: 'steps',
      heading: english ? 'Safe checks' : 'فحوص آمنة',
      items: english
        ? ['Read the manual for your model.', 'Look for wear or damage with the item switched off.']
        : ['اقرأ دليل الطراز.', 'ابحث عن التآكل أو الضرر والقطعة متوقفة.'],
      pictures: lesson
        ? [
            {
              step: 0,
              picture: english
                ? {
                    brief: 'A plain clean work surface with a single small part and a soft cloth beside it.',
                    alt: 'A small part on a clean work surface.',
                  }
                : {
                    brief: 'سطح عمل نظيف عليه قطعة صغيرة وقماش ناعم إلى جانبها.',
                    alt: 'قطعة صغيرة على سطح عمل نظيف.',
                  },
            },
          ]
        : undefined,
    },
    {
      type: 'diagram',
      heading: english ? 'Check order' : 'ترتيب الفحص',
      spec: flowDiagram(locale),
    },
  ];
  if (objectiveCount > blocks.length) {
    const extra = blocks[0];
    if (extra && extra.type === 'text') {
      while (objectiveCount > blocks.length) {
        blocks.push({
          ...extra,
          heading: english ? `${extra.heading} (continued)` : `${extra.heading} (تكملة)`,
        });
      }
    }
  }
  return {
    minutes: 8,
    recap: '',
    objectiveBlocks: Array.from({ length: Math.max(1, objectiveCount) }, (_, index) =>
      Math.min(index, blocks.length - 1),
    ),
    intro: english
      ? 'Use this guide as a practical checklist and stop if anything looks unsafe.'
      : 'استخدم هذا الدليل قائمة عملية وتوقف إذا بدا أي شيء غير آمن.',
    blocks,
    keyPoints: english
      ? ['Read the model manual first.', 'Check for damage before use.']
      : ['اقرأ دليل الطراز أولًا.', 'تفقد الضرر قبل الاستعمال.'],
    exercise: {
      title: english ? 'Observation task' : 'مهمة ملاحظة',
      steps: english
        ? ['Find the part and describe its condition in a short note.']
        : ['حدد الجزء وصف حالته في ملاحظة قصيرة.'],
      doneWhen: english ? 'Your note names the part and its condition.' : 'تذكر ملاحظتك الجزء وحالته.',
      safety: english ? ['Observe only; do not take the item apart.'] : ['لاحظ فقط؛ لا تفك القطعة.'],
    },
    quiz: lesson ? (english ? ENGLISH_QUIZ : ARABIC_QUIZ) : [],
  };
}
