export type Locale = 'en' | 'ar';

const en = {
  brand: 'Waraq', home: 'Home', catalogue: 'Catalogue', about: 'About Waraq', policies: 'Library policies',
  brandDescription: 'Digital library & open reading', footerDescription: 'A digital library serving students, teachers, library staff, and public readers.',
  homeLink: 'Waraq Library home', mainNav: 'Main navigation', libraryNav: 'Library information', aboutLibrary: 'About the library',
  useLightTheme: 'Switch to light mode', useDarkTheme: 'Switch to dark mode',
  languageNav: 'Interface language', contactHelp: 'Contact & support', skip: 'Skip to content', backHome: 'Back to home', backCatalogue: 'Back to catalogue',
  schoolLibrary: 'Waraq Library', homeDescription: 'Browse Waraq Library’s catalogue of books, primary sources, and learning resources for students, teachers, and public readers.',
  homeIntro: 'Find books, primary sources, courses, and study tools for Grades 5–12 and public readers.', searchCatalogue: 'Search the catalogue',
  searchPlaceholder: 'Title, creator, or keyword', search: 'Search', browseAll: 'Browse the full catalogue',
  bySubject: 'Explore by subject', browseByGrade: 'Browse by grade',
  storiesAndReading: 'Stories and reading',
  learningPaths: 'Guided learning paths', pathsNav: 'Learning paths', pathsTopics: 'Learning path topics',
  pathsDescription: 'Explore Earth and climate, Omani heritage, programming or online citizenship through a short sequence of library resources.',
  pathsIntro: 'Follow the steps for your topic, using each resource to answer a question or try an activity.',
  gradeSingle: 'Grade {grade}', suggestedGrade: 'Suggested grade: {grade}',
  pathsResourceLanguage: 'Linked resources open in their original language.',
  englishContent: 'Search titles and names in their original language. You can search Waraq subjects in Arabic.',
  originalEnglish: 'Notes in English', resourceLanguageNote: 'Descriptions, access notes, and rights statements are in English.',
  catalogueDescription: 'Browse educational resources at Waraq Library by keyword, subject, grade range, resource type and access. For students in Grades 5–12.',
  searchResults: 'Search results', searchResources: 'Search resources', sortBy: 'Sort by',
  titleAsc: 'Title A–Z', titleDesc: 'Title Z–A', creatorAsc: 'Creator A–Z', creatorDesc: 'Creator Z–A',
  yearDesc: 'Publication year: newest', yearAsc: 'Publication year: oldest', advanced: 'Advanced Search',
  advancedHelp: 'Results must match every field and filter you use.',
  fieldSearch: 'Field-specific search', titleContains: 'Title contains', titleExample: 'e.g. astronomy',
  creatorContains: 'Creator contains', creatorExample: 'Name or organization',
  subjectContains: 'Recorded subject heading contains', subjectExample: 'e.g. natural selection',
  subjectHelp: 'To browse broader topics, use the Waraq subjects filter.',
  identifierLabel: 'ISBN / resource identifier', identifierExample: 'ISBN or Gutenberg number',
  identifierHelp: 'Enter an ISBN with or without spaces and hyphens.', ddcBegins: 'Dewey number begins with', ddcExample: 'e.g. 823.8',
  ddcHelp: 'Enter the first digits or the full Dewey number.',
  moreFilters: 'More filters and sorting', allSubjects: 'All subjects', gradeRange: 'Grade range', from: 'From', to: 'To', any: 'Any',
  gradeAdjusted: 'Grade range adjusted to {min}–{max}.', gradeHelp: 'Matches any grade in this range.', resourceType: 'Resource type', allTypes: 'All resource types', accessType: 'Access type', allAccess: 'All access types',
  language: 'Language', allLanguages: 'All languages', reset: 'Reset search and filters',
  appliedAria: 'Applied filters', noScript: 'Use your browser’s Find command to search the {count} resources below.',
  noResults: 'No matching resources', emptyHelp: 'Try fewer words or remove a filter.',
  metadataExport: 'Catalogue exports', downloadJson: 'Download JSON', downloadCsv: 'Download CSV',
  exportHelp: 'Download all {count} catalogue records, without the books or images.', exportDetails: 'About exports',
  title: 'Title', creator: 'Creator', catalogueSubject: 'Recorded subject heading', identifier: 'Identifier', type: 'Type', access: 'Access',
  grades: 'Grades {min}–{max}', gradeAbove: 'Grade {grade} and above', gradeBelow: 'Up to Grade {grade}', remove: 'Remove {label}',
  applied: '{count} applied', conditionOne: '{count} condition', conditionOther: '{count} conditions',
  resourceOne: '{count} resource', resourceOther: '{count} resources', countOf: '{count} of {total}',
  yearsLast: 'Unrecorded publication years appear last.', creatorsLast: 'Resources without a named creator appear last.',
  viewResource: 'View {title}', others: ' and others', published: 'Published {year}', digitalRelease: 'Digital release {year}', yearMissing: 'Publication year not recorded',
  'access.read-online': 'Read Online', 'access.view-pdf': 'View PDF', 'access.download': 'Download', 'access.external-resource': 'External Resource', 'access.abstract-only': 'Abstract Only',
  openSimulation: 'Open Simulation', openInteractiveTool: 'Open Interactive Tool',
  viewSourceDescription: 'View provider description', abstractOnlyHelp: 'Only the description is available.',
  downloadFormat: 'Download {format}', newTab: ' (opens in a new tab)', readAccess: 'Read & access', otherAccess: 'Other access options',
  destinationTab: 'Opens {provider} in a new tab.',
  accessLimitation: 'Access note', rightsReuse: 'Rights & reuse', gutenbergLicense: 'Project Gutenberg license', rightsGuidance: 'Rights & reuse guidance',
  coverRights: 'Public-domain status for the text does not clear the cover for reuse.',
  cover: 'Cover', via: 'via', referenceCover: 'Cover from a different edition.', imageGuidance: 'Image-use guidance', textCover: 'Text-only cover; no source artwork is reproduced.',
  overview: 'Overview', suggestedGrades: 'Suggested grades: {min}–{max}', beforeRead: 'Before you read', bibliography: 'Bibliographic details',
  citeResource: 'Cite this resource', citationStyle: 'Citation style', copyCitation: 'Copy citation', citationCopied: '{style} citation copied.',
  citationChicago: 'Chicago 18 (bibliography)', citationHarvard: 'Harvard (Cite Them Right)',
  citationIeeeNumber: 'Replace [1] with the reference number in your assignment.',
  citationCheckSource: 'Check missing or uncertain details against the original source.',
  citationArabicHelp: 'If your assignment requires it, transliterate Arabic names and titles or add an English title translation.',
  citationNasaCredits: 'The PDF credits Friedl, Yuen, and other contributors. See the PDF for full credits.',
  citationListing: 'This reference is for the provider’s listing. If you used a separate activity or document, cite that version instead.',
  citationLegal: 'This reference describes the linked copy. If you are citing a specific article, clause or amendment, use the legal citation required by your assignment.',
  citationManualCopy: 'Copy the selected reference manually.',
  digitalDetails: 'The release date is for the Gutenberg edition, not the original work.',
  creatorMissing: 'Creator not recorded', corporate: ' (corporate body)', additionalAuthors: 'Additional authors', digitalPublisher: 'Digital publisher', publisher: 'Publisher / organization',
  place: 'Place', gutenbergRelease: 'Gutenberg release', publicationDate: 'Publication date', dateMissing: 'Not verified for this edition.', textEdition: 'Text edition', edition: 'Edition / version',
  printMissing: 'Source print edition not identified', editionMissing: 'Edition not verified', identifierMissing: 'No verified identifier',
  relatedResources: 'Related resources', moreByAuthor: 'More by {author}', exploreSubject: 'Explore {subject}',
  waraqSubjects: 'Waraq subjects',
  dewey: 'Dewey Decimal Classification', catalogueSubjects: 'Recorded subject headings',
  ddcSource: 'DDC source', sourceNotation: 'Source notation',
  gutenbergDdc: 'The number refers to a reference edition, not the Gutenberg text.',
  gutenbergHeadings: 'From Project Gutenberg’s Library of Congress subject headings.',
  ddcTopicNote: 'The number may vary by edition.',
  sources: 'Sources & verification', cataloguingNotes: 'Cataloguing notes', reviewed: 'Record reviewed',
  gutenbergMetadata: 'Gutenberg metadata', openingText: 'opening text', officialSource: 'official source page',
  readTitle: 'Read {title}', readerDescription: 'Read the original {provider} PDF of {title}.', resourceDetails: 'Resource details', pdfOptions: 'PDF access options',
  openPdf: 'Open PDF directly', downloadPdf: 'Download PDF', readerHelp: 'If the reader is difficult to use, open the PDF directly or download it.',
  pdfDocument: '{title} — PDF document', pdfUnsupported: 'This browser cannot display the PDF here.', or: 'or', toRead: 'to read it.',
  sourceRights: '{provider} source & rights', originalPdf: 'Original publisher PDF', fileReviewed: 'File and permissions reviewed on',
  coverAlt: 'Cover of {title}, {edition}.', coverTooltip: 'Cover: {edition}.', referenceTooltip: 'Cover from a different edition.', policySections: 'Policy sections',
} as const;

export type TranslationKey = keyof typeof en;
const ar: Record<TranslationKey, string> = {
  brand: 'ورق', home: 'الرئيسية', catalogue: 'الفهرس', about: 'عن المكتبة', policies: 'سياسات المكتبة',
  brandDescription: 'مكتبة رقمية وقراءة مفتوحة', footerDescription: 'مكتبة رقمية تخدم الطلبة والمعلمين وأمناء المكتبات وعموم القرّاء.',
  homeLink: 'الصفحة الرئيسية لمكتبة ورق', mainNav: 'التنقل الرئيسي', libraryNav: 'معلومات المكتبة', aboutLibrary: 'عن المكتبة',
  useLightTheme: 'تفعيل الوضع الفاتح', useDarkTheme: 'تفعيل الوضع الداكن',
  languageNav: 'لغة الواجهة', contactHelp: 'التواصل والدعم', skip: 'انتقل إلى المحتوى', backHome: 'العودة إلى الرئيسية', backCatalogue: 'العودة إلى الفهرس',
  schoolLibrary: 'مكتبة ورق', homeDescription: 'تصفّح فهرس مكتبة ورق للكتب والمصادر الأولية ومواد التعلّم للطلبة والمعلمين وعموم القرّاء.',
  homeIntro: 'كتب ومصادر أولية ودورات وأدوات دراسة للصفوف ٥–١٢ وعموم القرّاء.', searchCatalogue: 'ابحث في الفهرس',
  searchPlaceholder: 'عنوان أو مؤلف أو كلمة مفتاحية', search: 'بحث', browseAll: 'تصفح الفهرس كاملًا',
  bySubject: 'تصفح حسب الموضوع', browseByGrade: 'تصفح حسب الصف',
  storiesAndReading: 'قصص وقراءات',
  learningPaths: 'مسارات التعلّم', pathsNav: 'مسارات التعلّم', pathsTopics: 'موضوعات مسارات التعلّم',
  pathsDescription: 'استكشف الأرض والمناخ، أو التراث العُماني، أو البرمجة، أو المواطنة الرقمية من خلال مجموعة قصيرة من مصادر المكتبة.',
  pathsIntro: 'اتّبع خطوات المسار الذي اخترته، واستعن بكل مصدر للإجابة عن سؤال أو لتجربة نشاط.',
  gradeSingle: 'الصف {grade}', suggestedGrade: 'الصف المقترح: {grade}',
  pathsResourceLanguage: 'تفتح المصادر بلغتها الأصلية.',
  englishContent: 'ابحث عن العناوين والأسماء بلغتها الأصلية. يمكنك البحث عن موضوعات ورق بالعربية.',
  originalEnglish: 'ملاحظات بالإنجليزية', resourceLanguageNote: 'الأوصاف وملاحظات الوصول وبيانات الحقوق بالإنجليزية.',
  catalogueDescription: 'ابحث في فهرس مكتبة ورق بكلمة مفتاحية، أو صفِّ المصادر حسب الموضوع أو الصف أو نوع المصدر أو طريقة الوصول.',
  searchResults: 'نتائج البحث', searchResources: 'ابحث عن مصدر', sortBy: 'ترتيب حسب',
  titleAsc: 'العنوان: A–Z', titleDesc: 'العنوان: Z–A', creatorAsc: 'المؤلف: A–Z', creatorDesc: 'المؤلف: Z–A',
  yearDesc: 'سنة النشر: الأحدث أولًا', yearAsc: 'سنة النشر: الأقدم أولًا', advanced: 'بحث متقدم',
  advancedHelp: 'تطابق النتائج كل ما أدخلته في حقول البحث وما اخترته من خيارات التصفية.',
  fieldSearch: 'البحث في حقول محددة', titleContains: 'العنوان يحتوي على', titleExample: 'مثل astronomy',
  creatorContains: 'اسم المؤلف يحتوي على', creatorExample: 'اسم شخص أو مؤسسة',
  subjectContains: 'رأس الموضوع يحتوي على', subjectExample: 'مثل natural selection',
  subjectHelp: 'لتصفّح الفئات العامة، استخدم قائمة «موضوعات ورق».',
  identifierLabel: 'ISBN / معرّف المصدر', identifierExample: 'رقم ISBN أو رقم غوتنبرغ',
  identifierHelp: 'يمكنك كتابة رقم ISBN بمسافات وشرطات أو من دونها.', ddcBegins: 'رقم تصنيف ديوي يبدأ بـ', ddcExample: 'مثل 823.8',
  ddcHelp: 'أدخل رقم ديوي كاملًا أو أرقامه الأولى.',
  moreFilters: 'خيارات التصفية والترتيب', allSubjects: 'جميع الموضوعات', gradeRange: 'نطاق الصفوف', from: 'من', to: 'إلى', any: 'أي صف',
  gradeAdjusted: 'عُدّل نطاق الصفوف إلى {min}–{max}.', gradeHelp: 'يظهر المصدر إذا كان مقترحًا لصف واحد على الأقل ضمن النطاق الذي اخترته.', resourceType: 'نوع المصدر', allTypes: 'جميع أنواع المصادر', accessType: 'طريقة الوصول', allAccess: 'جميع طرق الوصول',
  language: 'اللغة', allLanguages: 'جميع اللغات', reset: 'مسح البحث وخيارات التصفية',
  appliedAria: 'خيارات التصفية المحدّدة', noScript: 'تجد أدناه جميع المصادر وعددها {count}. استخدم أداة البحث في الصفحة للعثور على مصدر.',
  noResults: 'لا توجد مصادر مطابقة', emptyHelp: 'جرّب كلمات أقل أو أزل أحد خيارات التصفية.',
  metadataExport: 'تصدير الفهرس', downloadJson: 'تنزيل JSON', downloadCsv: 'تنزيل CSV',
  exportHelp: 'نزّل سجلات الفهرس كلها ({count}) من دون الكتب أو الصور.', exportDetails: 'عن ملفات التصدير',
  title: 'العنوان', creator: 'المؤلف', catalogueSubject: 'رأس الموضوع المسجّل', identifier: 'المعرّف', type: 'النوع', access: 'الوصول',
  grades: 'الصفوف {min}–{max}', gradeAbove: 'الصف {grade} فما فوق', gradeBelow: 'حتى الصف {grade}', remove: 'إزالة {label}',
  applied: 'المحدد: {count}', conditionOne: 'شرط بحث واحد', conditionOther: 'شروط البحث: {count}',
  resourceOne: 'مصدر واحد', resourceOther: '{count} مصدر', countOf: '{count} من أصل {total}',
  yearsLast: 'تظهر المصادر التي لا تحمل سنة نشر مسجّلة في آخر القائمة.', creatorsLast: 'تظهر المصادر التي لا تحمل اسم مؤلف مسجّلًا في آخر القائمة.',
  viewResource: 'عرض {title}', others: ' وآخرون', published: 'سنة النشر {year}', digitalRelease: 'الإصدار الرقمي {year}', yearMissing: 'سنة النشر غير مسجلة',
  'access.read-online': 'قراءة عبر الإنترنت', 'access.view-pdf': 'عرض PDF', 'access.download': 'تنزيل', 'access.external-resource': 'مصدر خارجي', 'access.abstract-only': 'وصف موجز فقط',
  openSimulation: 'فتح المحاكاة', openInteractiveTool: 'فتح الأداة التفاعلية',
  viewSourceDescription: 'عرض الوصف لدى الجهة المقدّمة', abstractOnlyHelp: 'لا يتوفر سوى الوصف.',
  downloadFormat: 'تنزيل {format}', newTab: ' (يفتح في علامة تبويب جديدة)', readAccess: 'طرق الوصول', otherAccess: 'طرق وصول أخرى',
  destinationTab: 'يفتح موقع {provider} في علامة تبويب جديدة.',
  accessLimitation: 'ملاحظة عن الوصول', rightsReuse: 'الحقوق وإعادة الاستخدام', gutenbergLicense: 'ترخيص مشروع غوتنبرغ', rightsGuidance: 'إرشادات الحقوق وإعادة الاستخدام',
  coverRights: 'وجود النص في الملكية العامة لا يعني السماح بإعادة استخدام الغلاف.',
  cover: 'الغلاف', via: 'عبر', referenceCover: 'الغلاف من طبعة أخرى.', imageGuidance: 'إرشادات استخدام الصور', textCover: 'غلاف نصي؛ لم تُنسخ صور من المصدر.',
  overview: 'نبذة عن المصدر', suggestedGrades: 'الصفوف المقترحة: {min}–{max}', beforeRead: 'قبل القراءة', bibliography: 'البيانات الببليوغرافية',
  citeResource: 'الاستشهاد بهذا المصدر', citationStyle: 'نمط الاستشهاد', copyCitation: 'نسخ المرجع', citationCopied: 'تم نسخ المرجع بنمط {style}.',
  citationChicago: 'شيكاغو 18 (قائمة المراجع)', citationHarvard: 'هارفارد (Cite Them Right)',
  citationIeeeNumber: 'استبدل [1] برقم المرجع في واجبك.',
  citationCheckSource: 'راجع المصدر الأصلي للتأكد من البيانات الناقصة أو غير المؤكدة.',
  citationArabicHelp: 'إذا كان واجبك يتطلّب ذلك، اكتب الأسماء والعناوين العربية بحروف لاتينية أو أضف ترجمة إنجليزية للعنوان.',
  citationNasaCredits: 'يذكر الملف فريدل ويوين ومساهمين آخرين. راجع الملف للاطّلاع على الأسماء.',
  citationListing: 'هذا المرجع يخص صفحة التعريف بالمصدر لدى الجهة التي تقدّمه. إذا استخدمت نشاطًا أو وثيقة منفصلة، فاستشهد بها مباشرة.',
  citationLegal: 'هذا المرجع يصف النسخة المتاحة عبر الرابط. إذا أردت الاستشهاد بمادة أو بند أو تعديل محدّد، فاتّبع طريقة التوثيق القانوني المطلوبة في واجبك.',
  citationManualCopy: 'انسخ المرجع المحدّد يدويًا.',
  digitalDetails: 'هذا تاريخ إصدار نسخة غوتنبرغ، لا تاريخ النشر الأول للعمل.',
  creatorMissing: 'اسم المؤلف غير مسجّل', corporate: ' (جهة مؤلفة)', additionalAuthors: 'مؤلفون إضافيون', digitalPublisher: 'الناشر الرقمي', publisher: 'الناشر / المؤسسة',
  place: 'مكان النشر', gutenbergRelease: 'إصدار غوتنبرغ', publicationDate: 'تاريخ النشر', dateMissing: 'لم يتأكد تاريخ نشر هذه الطبعة.', textEdition: 'طبعة النص', edition: 'الطبعة / الإصدار',
  printMissing: 'الطبعة الورقية التي نُقل عنها النص غير معروفة', editionMissing: 'بيانات الطبعة غير مؤكدة', identifierMissing: 'لا يوجد معرّف مؤكّد',
  relatedResources: 'مصادر ذات صلة', moreByAuthor: 'المزيد من أعمال {author}', exploreSubject: 'تصفّح موضوع {subject}',
  waraqSubjects: 'موضوعات ورق',
  dewey: 'تصنيف ديوي العشري', catalogueSubjects: 'رؤوس الموضوعات المسجّلة',
  ddcSource: 'مرجع تصنيف ديوي', sourceNotation: 'الرقم في المرجع',
  gutenbergDdc: 'الرقم لطبعة مرجعية، لا لنص غوتنبرغ.',
  gutenbergHeadings: 'من رؤوس موضوعات مكتبة الكونغرس الواردة في سجل غوتنبرغ.',
  ddcTopicNote: 'قد يختلف الرقم من طبعة إلى أخرى.',
  sources: 'المصادر والتحقّق', cataloguingNotes: 'ملاحظات الفهرسة', reviewed: 'تاريخ مراجعة السجل:',
  gutenbergMetadata: 'بيانات غوتنبرغ', openingText: 'بداية النص', officialSource: 'صفحة المصدر الرسمية',
  readTitle: 'قراءة {title}', readerDescription: 'اقرأ «{title}» بصيغة PDF الأصلية من {provider}.', resourceDetails: 'تفاصيل المصدر', pdfOptions: 'خيارات الوصول إلى PDF',
  openPdf: 'فتح PDF مباشرة', downloadPdf: 'تنزيل PDF', readerHelp: 'إذا واجهت صعوبة في استخدام القارئ، افتح ملف PDF مباشرة أو نزّله.',
  pdfDocument: '{title} — ملف PDF', pdfUnsupported: 'لا يمكن عرض الملف هنا في هذا المتصفح. يمكنك', or: 'أو', toRead: 'لقراءته.',
  sourceRights: 'المصدر والحقوق لدى {provider}', originalPdf: 'ملف PDF الأصلي لدى الناشر', fileReviewed: 'رُوجع الملف وأذونات استخدامه في',
  coverAlt: 'غلاف {title}، طبعة {edition}.', coverTooltip: 'الغلاف: {edition}.', referenceTooltip: 'الغلاف من طبعة أخرى.', policySections: 'أقسام السياسات',
};

export function localeFromPath(pathname: string): Locale {
  const path = pathname.startsWith(import.meta.env.BASE_URL) ? pathname.slice(import.meta.env.BASE_URL.length) : pathname.replace(/^\/+/, '');
  return /^ar(?:\/|$)/.test(path) ? 'ar' : 'en';
}
export function localeBase(locale: Locale) {
  return `${import.meta.env.BASE_URL}${locale === 'ar' ? 'ar/' : ''}`;
}
export function pageInLocale(pathname: string, locale: Locale) {
  const path = pathname.startsWith(import.meta.env.BASE_URL) ? pathname.slice(import.meta.env.BASE_URL.length) : pathname.replace(/^\/+/, '');
  return `${localeBase(locale)}${path.replace(/^ar(?:\/|$)/, '')}`;
}
export function useTranslations(locale: Locale) {
  const dictionary = locale === 'ar' ? ar : en;
  return (key: TranslationKey, values: Record<string, string | number> = {}) => dictionary[key].replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
export function resourceCount(count: number, locale: Locale, total?: number) {
  const t = useTranslations(locale);
  const label = locale === 'ar'
    ? count === 0 ? 'لا مصادر' : count === 1 ? 'مصدر واحد' : count === 2 ? 'مصدران' : `${count} ${count % 100 >= 3 && count % 100 <= 10 ? 'مصادر' : 'مصدرًا'}`
    : t(count === 1 ? 'resourceOne' : 'resourceOther', { count });
  return total === undefined ? label : t('countOf', { count: label, total });
}

const arabicTerms: Record<string, string> = {
  Literature: 'الأدب', History: 'التاريخ', Mathematics: 'الرياضيات', Science: 'العلوم', Geography: 'الجغرافيا', Arts: 'الفنون', Citizenship: 'المواطنة', Computing: 'الحوسبة', Health: 'الصحة', Languages: 'اللغات', 'Personal finance': 'المالية الشخصية', 'Study skills': 'مهارات الدراسة',
  eBook: 'كتاب إلكتروني', eTextbook: 'كتاب دراسي إلكتروني', 'Illustrated eBook': 'كتاب إلكتروني مصوّر', 'Interactive resource': 'مصدر تفاعلي',
  'Primary-source document': 'وثيقة مصدر أولي', 'Primary-source set': 'مجموعة مصادر أولية', 'Interactive online textbook': 'كتاب دراسي تفاعلي عبر الإنترنت', 'Teacher resource portal': 'بوابة مصادر للمعلمين',
  'Interactive course': 'مقرر تفاعلي', 'Online course': 'دورة عبر الإنترنت', 'Interactive simulation': 'محاكاة تفاعلية', 'Reference collection': 'مجموعة مرجعية', 'Lesson collection': 'مجموعة دروس', 'Educational article': 'مقال تعليمي', English: 'الإنجليزية', Arabic: 'العربية',
};
// Names can be in a different language from the resource itself.
export function nameLanguage(value: string): Locale {
  return /\p{Script=Arabic}/u.test(value) ? 'ar' : 'en';
}

// Display labels only: stored metadata, search values and URLs remain canonical.
export function term(value: string, locale: Locale) { return locale === 'ar' ? arabicTerms[value] ?? value : value; }
