import type { Locale } from './ui';
const en = {
  lookup: 'Look up ISBN', looking: 'Looking up this edition…', invalid: 'Enter a valid ISBN-10 or ISBN-13. Check the last digit.',
  notFound: 'Open Library has no edition for this ISBN.', rateLimited: 'Open Library is limiting requests. Wait a little before trying again.',
  unavailable: 'Could not reach Open Library from this browser. Open the ISBN on Open Library or continue cataloguing manually.',
  unexpectedEdition: 'Open Library did not return a matching edition. Check the record manually.', open: 'Open ISBN on Open Library',
  review: 'Review edition suggestions', reviewHelp: 'Only selected fields will change. An ISBN does not establish online access, rights or suggested grades.',
  field: 'Field', existing: 'Existing value', suggestion: 'Open Library value', select: 'Use suggestion', blank: 'Not recorded',
  selectAll: 'Select all applicable fields', apply: 'Apply selected fields', discard: 'Discard suggestions',
  applied: 'Selected fields applied. Check them before marking the record reviewed.', selectFirst: 'Select at least one field to apply.',
  changed: 'The form changed after lookup. Compare the updated values and select fields again.', unchanged: 'Already recorded',
  recordedOnly: 'Check manually. The date is not in a supported format.', partialAuthors: 'Some author names could not be retrieved. Check the edition before changing the author list.',
  editionSource: 'Edition JSON', isbnSource: 'ISBN endpoint', authorSource: 'Author JSON', retrieved: 'Retrieved (UTC)',
  evidence: 'ISBN lookup sources', reviewed: 'I checked these ISBN suggestions against the edition.', limit: 'This draft cannot hold any more ISBN lookup receipts. Save a new draft to use another edition.',
  subtitle: 'Subtitle', publicationPlace: 'Publication place', recordedSubjects: 'Subject headings as recorded', recordedClassification: 'Classification as recorded', editionReference: 'Open Library edition reference', unverified: 'ISBN suggestions need review',
} as const;
const ar: Record<keyof typeof en, string> = {
  lookup: 'البحث برقم ISBN', looking: 'جارٍ البحث عن بيانات الطبعة…', invalid: 'أدخل رقم ISBN صالحًا من 10 أو 13 خانة. تأكّد من الخانة الأخيرة.',
  notFound: 'لم يعثر Open Library على طبعة بهذا الرقم.', rateLimited: 'بلغت الطلبات الحد الذي يسمح به Open Library. انتظر قليلًا ثم حاول مجددًا.',
  unavailable: 'تعذّر الاتصال بـ Open Library من هذا المتصفح. افتح صفحة الرقم في Open Library أو تابع إدخال البيانات يدويًا.',
  unexpectedEdition: 'لم يُرجع Open Library طبعة مطابقة. راجع السجل يدويًا.', open: 'افتح رقم ISBN في Open Library',
  review: 'مراجعة البيانات المقترحة للطبعة', reviewHelp: 'لن تتغيّر إلا الحقول التي تختارها. لا يحدّد رقم ISBN إمكانية الوصول أو حقوق الاستخدام أو الصفوف المقترحة.',
  field: 'الحقل', existing: 'القيمة الحالية', suggestion: 'قيمة Open Library', select: 'استخدام القيمة المقترحة', blank: 'غير مسجّلة',
  selectAll: 'تحديد كل الحقول المتاحة', apply: 'تطبيق القيم المحدّدة', discard: 'تجاهل القيم المقترحة',
  applied: 'طُبّقت القيم المحدّدة. تحقّق منها قبل تسجيل المراجعة.', selectFirst: 'حدّد حقلًا واحدًا على الأقل لتطبيقه.',
  changed: 'تغيّرت بيانات النموذج بعد البحث. قارن القيم المحدثة وحدّد الحقول مجددًا.', unchanged: 'مسجّلة بالفعل',
  recordedOnly: 'راجع التاريخ يدويًا، فصيغته غير مدعومة.', partialAuthors: 'تعذّر جلب بعض أسماء المؤلفين. راجع الطبعة قبل تعديل قائمة المؤلفين.',
  editionSource: 'بيانات الطبعة بصيغة JSON', isbnSource: 'رابط البحث برقم ISBN', authorSource: 'بيانات المؤلف بصيغة JSON', retrieved: 'تاريخ الجلب (UTC)',
  evidence: 'مراجع البحث برقم ISBN', reviewed: 'تحقّقت من هذه القيم المقترحة بالرجوع إلى الطبعة.', limit: 'بلغت هذه المسودّة الحد الأقصى لمراجع البحث. احفظ مسودّة جديدة لاستخدام طبعة أخرى.',
  subtitle: 'العنوان الفرعي', publicationPlace: 'مكان النشر', recordedSubjects: 'رؤوس الموضوعات كما وردت', recordedClassification: 'التصنيف كما ورد', editionReference: 'مرجع الطبعة في Open Library', unverified: 'القيم المقترحة من البحث تحتاج إلى مراجعة',
};
export const isbnCopy = (locale: Locale) => locale === 'ar' ? ar : en;