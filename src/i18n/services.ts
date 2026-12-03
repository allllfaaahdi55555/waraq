import type { Locale } from './ui';

export type Service = 'feedback' | 'ask-a-librarian';

const en = {
  feedback: 'Feedback & suggestions', 'ask-a-librarian': 'Ask a librarian', report: 'Report a problem',
  feedbackIntro: 'Suggest a resource or tell us what needs fixing.',
  askIntro: 'Ask for help finding resources, doing research, or using the library.',
  category: 'What is this about?', choose: 'Choose a topic', optional: 'Optional',
  suggest: 'Suggest a book or resource', incorrect: 'Report incorrect information', broken: 'Report a broken link',
  improvement: 'Suggest a website improvement', general: 'General feedback',
  finding: 'Finding books and resources', research: 'Research assistance', citations: 'Citations and referencing',
  using: 'Using the library', other: 'Other questions', resource: 'Resource', resourceTitle: 'Book or resource title',
  resourcePage: 'Affected page or link', reference: 'Source for the correction', suggestedLink: 'Link to the resource',
  message: 'Your feedback', question: 'Your question', suggestDetails: 'Why would this resource be useful?',
  incorrectDetails: 'What is incorrect, and what should it say?', brokenDetails: 'Which link failed, and what happened when you opened it?',
  improvementDetails: 'What would you change, and why?', email: 'Email for replies',
  privacy: 'Do not include student names, IDs, records, or passwords.', privacyLink: 'How we handle submissions',
  send: 'Send', sending: 'Sending…', sent: 'Your message was submitted.', another: 'Write another message',
  unavailable: 'This form is not accepting messages right now. Ask a teacher or school librarian for help.',
  noScript: 'Enable JavaScript to use this form, or ask a teacher or school librarian for help.',
  error: 'The form did not accept your message. Your text is still here.',
  uncertain: 'We could not confirm whether your message was received. Check your connection before trying again.',
  fix: 'Check the highlighted fields.', required: 'Fill in this field.', invalidEmail: 'Enter a valid email address.',
  invalidUrl: 'Enter a full link starting with https:// or http://.', invalid: 'Check this field.',
};
const ar: typeof en = {
  feedback: 'الملاحظات والاقتراحات', 'ask-a-librarian': 'اسأل أمين المكتبة', report: 'الإبلاغ عن مشكلة',
  feedbackIntro: 'اقترح مصدرًا أو أخبرنا بما يحتاج إلى تصحيح.',
  askIntro: 'اطلب المساعدة في العثور على المصادر أو إجراء بحث أو استخدام المكتبة.',
  category: 'ما موضوع رسالتك؟', choose: 'اختر موضوعًا', optional: 'اختياري',
  suggest: 'اقتراح كتاب أو مصدر', incorrect: 'الإبلاغ عن معلومة خاطئة', broken: 'الإبلاغ عن رابط لا يعمل',
  improvement: 'اقتراح تحسين للموقع', general: 'ملاحظات عامة',
  finding: 'العثور على كتب ومصادر', research: 'المساعدة في البحث', citations: 'الاقتباس وتوثيق المراجع',
  using: 'استخدام المكتبة', other: 'أسئلة أخرى', resource: 'المصدر', resourceTitle: 'عنوان الكتاب أو المصدر',
  resourcePage: 'الصفحة أو الرابط المعني', reference: 'مرجع التصحيح', suggestedLink: 'رابط المصدر',
  message: 'ملاحظاتك', question: 'سؤالك', suggestDetails: 'كيف يمكن أن يفيد هذا المصدر القرّاء؟',
  incorrectDetails: 'ما المعلومة الخاطئة؟ وما التصحيح المقترح؟', brokenDetails: 'ما الرابط الذي لم يعمل؟ وماذا حدث عند فتحه؟',
  improvementDetails: 'ما الذي تقترح تغييره؟ ولماذا؟', email: 'البريد الإلكتروني للرد',
  privacy: 'لا تذكر أسماء الطلاب أو أرقامهم أو سجلاتهم أو كلمات المرور.', privacyLink: 'كيف نتعامل مع الرسائل',
  send: 'إرسال', sending: 'جارٍ الإرسال…', sent: 'تم إرسال رسالتك.', another: 'كتابة رسالة أخرى',
  unavailable: 'هذا النموذج لا يستقبل الرسائل حاليًا. اطلب المساعدة من معلّمك أو أمين مكتبة مدرستك.',
  noScript: 'فعّل JavaScript لاستخدام النموذج، أو اطلب المساعدة من معلّمك أو أمين مكتبة مدرستك.',
  error: 'لم يقبل النموذج رسالتك. لا يزال النص موجودًا هنا.',
  uncertain: 'لم نتمكّن من تأكيد استلام رسالتك. تحقّق من اتصالك قبل المحاولة مرة أخرى.',
  fix: 'راجع الحقول المميّزة.', required: 'املأ هذا الحقل.', invalidEmail: 'أدخل عنوان بريد إلكتروني صالحًا.',
  invalidUrl: 'أدخل رابطًا كاملًا يبدأ بـ https:// أو http://.', invalid: 'راجع هذا الحقل.',
};
export const serviceCopy = (locale: Locale) => locale === 'ar' ? ar : en;
export const serviceTopics = {
  feedback: ['suggest', 'incorrect', 'broken', 'improvement', 'general'],
  'ask-a-librarian': ['finding', 'research', 'citations', 'using', 'other'],
} as const;
