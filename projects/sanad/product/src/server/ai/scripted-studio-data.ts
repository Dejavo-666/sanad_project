import type { QuizQuestion } from '@/modules/academy/types';

export const UNSAFE_SENTENCE =
  'Leave the unit running while you wash the indoor filter, and never check the drain.';
export const RAW_CODE_SENTENCE = 'Check the value {{check}} in the manual before you start.';

export const ENGLISH_QUIZ: QuizQuestion[] = [
  {
    id: 'filter-q-1',
    question: 'Why does a dusty filter make the indoor part cool less well?',
    options: [
      'It makes the room much colder than the chosen setting',
      'It changes the airflow so that it spins the other way',
      'It stops air moving freely through the filter',
    ],
    answer: 2,
    explanation: 'Dust fills the gaps in the mesh and blocks air moving freely through the filter.',
  },
  {
    id: 'filter-q-2',
    question: 'What should you do with the filter before putting it back?',
    options: [
      'Let the filter dry fully in the shade before refitting it',
      'Put the filter back while it is still wet from rinsing',
      'Dry the filter in strong direct sunlight on the balcony',
    ],
    answer: 0,
    explanation: 'A filter must be fully dry in the shade before it goes back into the indoor part.',
  },
  {
    id: 'filter-q-3',
    question: 'How do you clean stubborn dust on the mesh?',
    options: [
      'Scrub it hard with a stiff wire brush and warm water',
      'Rinse gently and use a soft brush on stubborn dust',
      'Run it through the washing machine with the laundry',
    ],
    answer: 1,
    explanation: 'Rinse gently and loosen stubborn dust with a soft brush so the mesh stays whole.',
  },
  {
    id: 'filter-q-4',
    question: 'How do you know the filter is fitted correctly?',
    options: [
      'Push the cover hard until it clicks even if the filter bends',
      'Leave one corner slightly open to let more air into the room',
      'Check the edges are seated and the cover closes evenly',
    ],
    answer: 2,
    explanation: 'The edges must sit in their slots and the cover must close evenly without force.',
  },
  {
    id: 'filter-q-5',
    question: 'When should you look at the filter again?',
    options: [
      'Check the filter again after dusty weather or a busy month',
      'Wait until the indoor part stops cooling completely',
      'Replace the whole indoor part instead of cleaning the filter',
    ],
    answer: 0,
    explanation: 'Look at the filter after dusty weather or a busy month so dust does not build up.',
  },
];

export const ARABIC_QUIZ: QuizQuestion[] = [
  {
    id: 'filter-q-1',
    question: 'لماذا يقلّ تبريد الجزء الداخلي حين يمتلئ الفلتر بالغبار؟',
    options: [
      'لأنه يجعل الغرفة أبرد بكثير من الدرجة المختارة',
      'لأنه يغيّر مسار الهواء فيجعله يدور في الاتجاه الآخر',
      'لأنه يمنع الهواء من المرور بحرّية عبر الفلتر',
    ],
    answer: 2,
    explanation: 'يملأ الغبار فراغات الشبك ويمنع الهواء من المرور بحرّية عبر الفلتر.',
  },
  {
    id: 'filter-q-2',
    question: 'ماذا تفعل بالفلتر قبل أن تعيده إلى مكانه؟',
    options: [
      'اتركه يجف تمامًا في الظل قبل أن تعيد تركيبه',
      'أعده إلى مكانه وهو ما زال مبللًا من الشطف',
      'جفّفه تحت أشعة الشمس المباشرة القوية في الشرفة',
    ],
    answer: 0,
    explanation: 'يجب أن يجف الفلتر تمامًا في الظل قبل أن يعود إلى الجزء الداخلي.',
  },
  {
    id: 'filter-q-3',
    question: 'كيف تنظّف الغبار العنيد على الشبك؟',
    options: [
      'افركه بقوة بفرشاة سلكية صلبة وماء دافئ',
      'اشطفه بلطف واستخدم فرشاة ناعمة للغبار العنيد',
      'ضع الشبك في الغسالة مع الملابس',
    ],
    answer: 1,
    explanation: 'اشطف الشبك بلطف وفكّك الغبار العنيد بفرشاة ناعمة حتى يبقى سليمًا.',
  },
  {
    id: 'filter-q-4',
    question: 'كيف تعرف أن الفلتر رُكّب بشكل صحيح؟',
    options: [
      'اضغط الغطاء بقوة حتى يطبق ولو انثنى الفلتر',
      'اترك زاوية مفتوحة قليلًا ليدخل هواء أكثر',
      'تأكد أن الحواف في مجاريها وأن الغطاء يُغلق باستواء',
    ],
    answer: 2,
    explanation: 'يجب أن تستقر الحواف في مجاريها وأن يُغلق الغطاء باستواء من دون قوة.',
  },
  {
    id: 'filter-q-5',
    question: 'متى ينبغي أن تتفقد الفلتر مرة أخرى؟',
    options: [
      'تفقّده مرة أخرى بعد طقس مغبر أو شهر مزدحم',
      'انتظر حتى يتوقف الجزء الداخلي عن التبريد تمامًا',
      'استبدل الجزء الداخلي كله بدل تنظيف الفلتر',
    ],
    answer: 0,
    explanation: 'تفقّد الفلتر بعد طقس مغبر أو شهر مزدحم حتى لا يتراكم الغبار.',
  },
];

export const ENGLISH_PARAGRAPHS = [
  'A split cooling unit moves room air through a mesh filter before that air reaches the cooling surfaces inside. When the mesh is clean, air passes freely and the unit can remove warmth and moisture with less effort. When dust, lint, pollen and pet hair fill the small openings, airflow drops. The room may feel warm and sticky while the indoor part works longer than it should. A clean filter also helps the drain stay clear because less dust reaches the wet surfaces.',
  'Turn the indoor part off at its own control, then disconnect it from power before you open the front cover. Wait until the surfaces are at room temperature if the unit was just running. Open the cover slowly and support it with one hand so the plastic hinges do not strain. Look at where the filter sits before you slide it out; some covers have two small tabs, and knowing their position makes fitting it back simple.',
  'Carry the filter over a sink or a shallow tray so loose dust falls there instead of on the floor. Tap the frame gently to release dry dust. Rinse both sides with clean lukewarm water, working from the clean side toward the dusty side. For sticky dust, add a small amount of mild soap and use a soft brush with light strokes. Never scrub the mesh with a stiff wire brush, a scouring pad or a hard jet of water.',
  'Shake off excess water and place the filter flat on a clean cloth in a shaded, airy place. Let it dry completely before you put it back. Strong direct sunlight can make thin plastic frames brittle, and heat from a heater can warp them. A wet filter left in the indoor part can hold moisture, smell musty and let water reach nearby surfaces. If the cloth under the filter becomes dark with dust, rinse it again before drying.',
  'While the filter dries, wipe the slot and the front cover with a soft damp cloth. Do not let water run into the indoor part. Look along the mesh for tears, bent edges or a frame that no longer sits flat. A small tear lets dust pass straight to the cooling surfaces. If the mesh is torn, fit a replacement filter made for this model. The manual shows the correct part and how to order it.',
  'When the filter is dry, slide it into its guides with the frame straight. Check that every edge sits in its slot and that no corner is folded. Close the cover gently and confirm it meets the body evenly on both sides. Then reconnect the unit to power and set it to a comfortable temperature. After a short run, listen for smooth airflow and check that the drain outlet is not blocked.',
  'Clean the filter once a month in normal use, and sooner after dusty weather, building work or a busy season. If you live near a sandy area, look at the mesh every week and rinse it when you see a grey coat. Keep a small note of the date of each cleaning so you can see how quickly it fills. A regular habit keeps cooling strong, lowers running time and helps the indoor part last longer.',
  'Turning the unit off before opening the cover is not optional. The indoor part contains a motor and connections that must stay dry. If you see smoke, smell burning, hear a loud rattle or find water dripping inside the room, stop and ask a qualified technician to inspect it. Never ignore repeated trouble or force a cover that will not close.',
];

export const ARABIC_PARAGRAPHS = [
  'تدفع وحدة التبريد المنفصلة هواء الغرفة عبر فلتر شبكي قبل أن يصل الهواء إلى أسطح التبريد الداخلية. حين يكون الشبك نظيفًا يمر الهواء بحرّية وتستطيع الوحدة إزالة الدفء والرطوبة بجهد أقل. وعندما يمتلئ الشبك بالغبار والوبر وحبوب اللقاح وشعر الحيوانات تضيق الفتحات ويقلّ تدفق الهواء. قد تبدو الغرفة دافئة ورطبة بينما يعمل الجزء الداخلي وقتًا أطول من المعتاد. والفلتر النظيف يساعد أيضًا في إبقاء مصرف الماء واضحًا لأن الغبار يصل إلى الأسطح المبللة أقل.',
  'أوقف الجزء الداخلي من أداته الخاصة ثم افصله عن التغذية قبل أن تفتح الغطاء الأمامي. انتظر حتى تعود الأسطح إلى حرارة الغرفة إن كانت الوحدة تعمل للتو. افتح الغطاء برفق واسنده بيد واحدة حتى لا تتعب المفصلات البلاستيكية. انظر إلى موضع الفلتر قبل سحبه؛ فبعض الأغطية فيها ألسنة صغيرة، ومعرفة موضعها تجعل إعادته سهلة.',
  'احمل الفلتر فوق حوض أو صينية ضحلة حتى يسقط الغبار الخفيف هناك لا على الأرض. انقر الإطار برفق لإخراج الغبار الجاف. اشطف الوجهين بماء فاتر نظيف، وابدأ من الجهة النظيفة نحو الجهة المغبرة. وللغبار اللاصق أضف قليلًا من الصابون اللطيف واستعمل فرشاة ناعمة بحركات خفيفة. لا تفرك الشبك بفرشاة سلكية صلبة ولا بليفة خشنة ولا بنفاثة ماء قوية.',
  'انفض الماء الزائد وضع الفلتر مستويًا على قماش نظيف في مكان ظليل جيد التهوية. اتركه يجف تمامًا قبل أن تعيده. فأشعة الشمس المباشرة القوية قد تجعل الإطارات البلاستيكية الرقيقة هشة، وحرارة المدفأة قد تلويها. والفلتر المبلل داخل الجزء الداخلي يحتفظ بالرطوبة وقد تنبعث منه رائحة عفونة ويصل الماء إلى الأسطح القريبة. إن اسودّ القماش تحت الفلتر بالغبار فاشطف الفلتر مرة أخرى قبل التجفيف.',
  'أثناء جفاف الفلتر امسح مجراه والغطاء الأمامي بقطعة قماش رطبة وناعمة. لا تدع الماء يجري داخل الجزء الداخلي. تفحص الشبك بحثًا عن تمزق أو حواف ملتوية أو إطار لم يعد مستويًا. فالتمزق الصغير يمرر الغبار مباشرة إلى أسطح التبريد. إن كان الشبك ممزقًا فركّب فلتر بديلًا مخصصًا لهذا الطراز. يوضح الدليل القطعة الصحيحة وكيفية طلبها.',
  'حين يجف الفلتر أدخله في مجاريه مستقيمًا. تأكد أن كل حافة في مجراها وأن لا زاوية مثنية. أغلق الغطاء برفق وتأكد أنه يلتقي بالجسم باستواء من الجهتين. ثم أعد توصيل التغذية واضبط درجة الحرارة المريحة. بعد تشغيل قصير استمع إلى هدوء تدفق الهواء وتأكد أن مخرج التصريف غير مسدود.',
  'نظّف الفلتر مرة كل شهر في الاستعمال العادي، وأبكر بعد الطقس المغبر أو أعمال البناء أو الموسم المزدحم. إن كنت قرب منطقة رملية فتفقّد الشبك كل أسبوع واشطفه إذا رأيت طبقة رمادية. دوّن تاريخ كل تنظيف في ملاحظة صغيرة لترى سرعة تراكم الغبار. العادة المنتظمة تحفظ قوة التبريد وتقلل مدة التشغيل وتساعد الجزء الداخلي على البقاء أطول.',
  'إيقاف الوحدة قبل فتح الغطاء ليس اختياريًا. فالجزء الداخلي فيه محرك ووصلات يجب أن تبقى جافة. إن رأيت دخانًا أو شممت رائحة احتراق أو سمعت طقطقة قوية أو وجدت ماءً ينقط داخل الغرفة فتوقف واطلب من فني مؤهل فحصها. لا تتجاهل الأعطال المتكررة ولا تجبر غطاءً لا يُغلق.',
];

export const EXTRA_SENTENCES = [
  'A dry cloth under the filter protects the floor and shows how much dust came out.',
  'Check the drain outlet after cleaning so water can leave the indoor part freely.',
  'If the mesh feels rough or looks grey after rinsing, clean it again with care.',
  'Keep the front cover open only while you work, then close it evenly.',
  'A soft brush reaches the corners without bending the thin frame.',
  'Dust from building work fills a filter quickly, so look at it after such work.',
  'Write the date on a small note so the next cleaning is easy to remember.',
  'Ask for help if the cover will not open or close without force.',
  'Rinse the filter from the clean side so dust does not push deeper into the mesh.',
  'A clean filter helps the room feel fresher and keeps airflow steady.',
];
