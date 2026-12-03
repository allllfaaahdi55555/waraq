import type { Locale } from './ui';
const en = {
  title: 'Homepage & Learning Paths', target: 'Selection', books: 'Homepage books', tools: 'Homepage tools', paths: 'Homepage Learning Paths', courses: 'Homepage courses',
  choose: 'Choose an item', earlier: 'Move earlier', later: 'Move later', remove: 'Remove', add: 'Add', reset: 'Restore original selection',
  empty: 'No items selected.', changed: 'This selection changed in another tab. Reopen it before saving.', resetConfirm: 'Restore the original selection?',
};
const ar: typeof en = {
  title: 'الصفحة الرئيسية ومسارات التعلّم', target: 'القائمة', books: 'كتب الصفحة الرئيسية', tools: 'أدوات الصفحة الرئيسية', paths: 'مسارات التعلّم في الصفحة الرئيسية', courses: 'دورات الصفحة الرئيسية',
  choose: 'اختر عنصرًا', earlier: 'تقديم', later: 'تأخير', remove: 'إزالة', add: 'إضافة', reset: 'استعادة القائمة الأصلية',
  empty: 'لم تُحدّد أي عناصر.', changed: 'تغيّرت القائمة في علامة تبويب أخرى. افتحها مجددًا قبل الحفظ.', resetConfirm: 'هل تريد استعادة القائمة الأصلية؟',
};
export const selectionCopy = (locale: Locale) => locale === 'ar' ? ar : en;