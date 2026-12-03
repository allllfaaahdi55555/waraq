import type { Locale } from './ui';

const en = {
  title: 'Courses', intro: 'Find a course from an external provider or browse school-learning collections by grade.',
  individual: 'Individual courses', collections: 'School-learning collections', paths: 'Guided Learning Paths',
  pathsNote: 'Waraq’s Guided Learning Paths bring together resources in a suggested order. They are separate from the courses offered by external providers.',
  search: 'Search by topic or course name', placeholder: 'Try “Scratch” or “climate change”', subject: 'Subject', grade: 'Suggested grade',
  language: 'Instructional language', provider: 'Provider', all: 'All', reset: 'Reset filters',
  count: 'Courses found: {count}', empty: 'No courses match these filters. Try a broader topic or reset the filters.',
  gradeNote: 'Grades are Waraq’s suggestions, not provider placement levels or eligibility rules.',
  grades: 'Grades {range}', featured: 'Featured', view: 'View course', record: 'Catalogue record', back: 'Browse courses',
  introductory: 'Introductory', access: 'Access and requirements', free: 'Free materials', prerequisites: 'Before you start',
  hours: '{value} of study', weeks: '{value} of material', months: '{value} of self-paced material',
  month: 'One month of self-paced material', approximate: 'About {duration}', availability: 'Access needs checking in a browser.',
  edraak: 'Edraak school-learning collections', edraakIntro: 'Browse free mathematics and English programmes with Arabic-oriented instruction, videos and exercises. You need an account to join classes and track your learning.',
  edraakGrade: 'Choose a grade', gradeOption: 'Grade {grade}', edraakOpen: 'Open Grade {grade} collection', edraakSource: 'About Edraak school learning',
};
const ar: typeof en = {
  title: 'الدورات التعليمية', intro: 'ابحث عن دورة تقدّمها جهة خارجية أو تصفّح مجموعات التعلّم المدرسي حسب الصف.',
  individual: 'الدورات', collections: 'مجموعات التعلّم المدرسي', paths: 'مسارات التعلّم',
  pathsNote: 'تجمع مسارات التعلّم مصادر تختارها ورق وترتّبها لتقترح عليك طريقة لدراستها. وهي منفصلة عن الدورات التي تقدّمها الجهات الخارجية.',
  search: 'البحث بالموضوع أو اسم الدورة', placeholder: 'جرّب «سكراتش» أو «تغيّر المناخ»', subject: 'الموضوع', grade: 'الصف المقترح',
  language: 'لغة التدريس', provider: 'الجهة المقدّمة', all: 'الكل', reset: 'إعادة ضبط التصفية',
  count: 'عدد الدورات المطابقة: {count}', empty: 'لا توجد دورات مطابقة. جرّب موضوعًا أوسع أو أعد ضبط التصفية.',
  gradeNote: 'الصفوف المقترحة من ورق، وليست تصنيفًا من الجهة المقدّمة أو شرطًا للالتحاق.',
  grades: 'الصفوف {range}', featured: 'دورة مختارة', view: 'فتح الدورة', record: 'سجل الفهرس', back: 'تصفّح الدورات',
  introductory: 'تمهيدية', access: 'الوصول والمتطلبات', free: 'مواد مجانية', prerequisites: 'قبل البدء',
  hours: '{value} من الدراسة', weeks: 'مواد دراسية على مدى {value}', months: 'مواد للدراسة الذاتية على مدى {value}',
  month: 'مواد للدراسة الذاتية على مدى شهر', approximate: '{duration} تقريبًا', availability: 'يحتاج فتح الدورة إلى التحقّق في المتصفح.',
  edraak: 'مجموعات إدراك للتعلّم المدرسي', edraakIntro: 'تصفّح برامج مجانية في الرياضيات واللغة الإنجليزية موجّهة للمتعلمين بالعربية، وتضمّ فيديوهات وتمارين. يتطلب الانضمام إلى الصفوف ومتابعة تقدّمك حسابًا.',
  edraakGrade: 'اختر الصف', gradeOption: 'الصف {grade}', edraakOpen: 'فتح مجموعة الصف {grade}', edraakSource: 'عن التعلّم المدرسي في إدراك',
};
export const coursesCopy = (locale: Locale) => locale === 'ar' ? ar : en;