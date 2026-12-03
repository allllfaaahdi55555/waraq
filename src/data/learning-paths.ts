import type { Locale } from '../i18n/ui';

type LocalizedText = Record<Locale, string>;
interface LearningPath {
  id: string;
  title: LocalizedText;
  introduction: LocalizedText;
  steps: readonly { resourceId: string; prompt: LocalizedText }[];
}

export const learningPaths: readonly LearningPath[] = [
  {
    id: 'earth-and-climate',
    title: { en: 'Earth, water and climate', ar: 'الأرض والماء والمناخ' },
    introduction: {
      en: 'Follow water through the environment, then use maps and images to think about the difference between weather and climate.',
      ar: 'تتبّع حركة الماء في الطبيعة، ثم استخدم الخرائط والصور لتفهم الفرق بين الطقس والمناخ.',
    },
    steps: [
      { resourceId: 'water-cycle-diagrams', prompt: {
        en: 'Start with the interactive diagram. Trace a drop from the ocean to a cloud and back to the ground. How might it return to the ocean?',
        ar: 'ابدأ بالمخطط التفاعلي. تتبّع قطرة ماء من المحيط إلى السحابة ثم إلى اليابسة. كيف يمكن أن تعود إلى المحيط؟',
      } },
      { resourceId: 'where-the-wind-blows', prompt: {
        en: 'Compare the wind and rainfall maps. Find a dry place and a rainy one. How might wind and mountains explain the difference?',
        ar: 'قارن بين خرائط الرياح والأمطار. ابحث عن منطقة جافة وأخرى كثيرة الأمطار. كيف يمكن أن تفسّر الرياح والجبال هذا الفرق؟',
      } },
      { resourceId: 'earth-as-art', prompt: {
        en: 'Choose a satellite image from the book. Describe a pattern you see and note one thing you can’t tell from the image alone.',
        ar: 'اختر من الكتاب صورة التُقطت بالأقمار الصناعية. صِف نمطًا تراه فيها، واكتب شيئًا لا تستطيع معرفته من الصورة وحدها.',
      } },
      { resourceId: 'a-guide-to-climate-change', prompt: {
        en: 'Read how scientists study changes over time. Pick one kind of evidence from the article and explain why a single day of weather cannot show a change in climate.',
        ar: 'اقرأ كيف يدرس العلماء التغيّرات على مرّ الزمن. اختر نوعًا من الأدلة الواردة في المقال، ووضّح لماذا لا يكفي طقس يوم واحد لإثبات تغيّر المناخ.',
      } },
    ],
  },
  {
    id: 'oman-heritage',
    title: { en: 'Forts and castles of Oman', ar: 'قلاع عُمان وحصونها' },
    introduction: {
      en: 'Compare three historic sites to see how their buildings served defence, government and learning.',
      ar: 'قارن بين ثلاثة مواقع تاريخية لتعرف كيف استُخدمت مبانيها للدفاع وإدارة شؤون الحكم والتعلّم.',
    },
    steps: [
      { resourceId: 'nizwa-fort', prompt: {
        en: 'Find two features that made the fort difficult to enter. Explain how each one helped defend it.',
        ar: 'ابحث عن ميزتين جعلتا دخول الحصن صعبًا، واشرح كيف ساعدت كل منهما في الدفاع عنه.',
      } },
      { resourceId: 'bahla-fort', prompt: {
        en: 'Compare Bahla’s hilltop setting with what you read about Nizwa. What did Bahla’s walls and position help protect?',
        ar: 'قارن موقع قلعة بهلاء على التل بما قرأته عن حصن نزوى. ماذا ساعدت أسوار القلعة وموقعها على حمايته؟',
      } },
      { resourceId: 'jabreen-castle', prompt: {
        en: 'Read how the castle was used for more than defence. Choose one detail from the article that helps explain life or learning there.',
        ar: 'اقرأ عن استخدامات الحصن إلى جانب الدفاع. اختر تفصيلًا من المقال يساعدك على فهم الحياة أو التعلّم فيه.',
      } },
    ],
  },
  {
    id: 'first-programs',
    title: { en: 'Your first programs', ar: 'خطواتك الأولى في البرمجة' },
    introduction: {
      en: 'Start with how computers represent information, then change a block program and try another one in a simulator.',
      ar: 'ابدأ بالتعرّف على طريقة تمثيل المعلومات في الحاسوب، ثم عدّل برنامجًا باللبنات البرمجية وجرّب برنامجًا آخر في المحاكي.',
    },
    steps: [
      { resourceId: 'binary-numbers', prompt: {
        en: 'Try a number activity using only 0 and 1. Work out how to write two different numbers with the same two symbols.',
        ar: 'جرّب نشاطًا عن الأعداد باستخدام ٠ و١ فقط. كيف تكتب عددين مختلفين بهذين الرمزين؟',
      } },
      { resourceId: 'scratch-starter-projects', prompt: {
        en: 'Choose a starter and select See Inside. Predict what changing one block will do, then run the project and compare the result with your prediction.',
        ar: 'اختر مشروعًا واضغط «انظر داخله» (See Inside). توقّع ما سيحدث إذا غيّرت إحدى اللبنات، ثم شغّل المشروع وقارن النتيجة بتوقّعك.',
      } },
      { resourceId: 'microbit-make-it-code-it', prompt: {
        en: 'Try the Dice project in the MakeCode simulator. Find the blocks that respond to a shake and show a number. You don’t need a physical micro:bit for this project.',
        ar: 'جرّب مشروع النرد (Dice) في محاكي MakeCode. ابحث عن اللبنات التي تستجيب للهزّ وتعرض رقمًا. لا تحتاج إلى جهاز micro:bit لهذا المشروع.',
      } },
    ],
  },
  {
    id: 'digital-citizenship',
    title: { en: 'Making choices online', ar: 'كيف تتصرّف على الإنترنت؟' },
    introduction: {
      en: 'Think about what you share online and how to respond when a conversation turns hurtful.',
      ar: 'فكّر فيما تشاركه على الإنترنت، وكيف تردّ إذا تحوّلت المحادثة إلى إساءة.',
    },
    steps: [
      { resourceId: 'interland-be-internet-awesome', prompt: {
        en: 'Play Kind Kingdom and pick one choice that shows kindness online. Think of how you could make a similar choice in a group chat.',
        ar: 'العب Kind Kingdom واختر تصرّفًا يُظهر اللطف مع الآخرين. كيف يمكنك التصرّف بطريقة مشابهة في دردشة جماعية؟',
      } },
      { resourceId: 'quick-digital-citizenship-lessons', prompt: {
        en: 'In the Grades 6–8 section, choose a lesson about online behaviour. Write a short reply that disagrees with an idea without attacking the person who shared it.',
        ar: 'اختر درسًا عن التعامل مع الآخرين على الإنترنت من قسم الصفوف ٦–٨. اكتب ردًا قصيرًا تخالف فيه رأيًا من دون الإساءة إلى صاحبه.',
      } },
      { resourceId: 'unicef-how-to-stop-cyberbullying', prompt: {
        en: 'Read UNICEF’s advice on recognizing and reporting cyberbullying. List two ways to help a friend and name a trusted adult you could ask for help.',
        ar: 'اقرأ نصائح اليونيسف للتعرّف على التنمّر الإلكتروني والإبلاغ عنه. اذكر طريقتين لمساعدة صديق، وفكّر في شخص بالغ تثق به ويمكنك طلب المساعدة منه.',
      } },
    ],
  },
];
