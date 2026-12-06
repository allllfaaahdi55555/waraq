import type { Locale } from './ui';

const en = {
  navSignIn: 'Staff sign-in',
  navSignedIn: 'Staff account ({name})',
  title: 'Staff sign-in',
  description: 'Sign in to the Waraq staff workspace.',
  heading: 'Sign in to Waraq Staff',
  lead: 'Manage local catalogue drafts, tools, announcements, homepage selections, and backups in this browser.',
  email: 'Staff email',
  passcode: 'Passcode',
  submit: 'Sign in',
  invalidCredentials: 'The email or passcode is incorrect.',
  storageError: 'Browser storage is unavailable in this session.',
  signedInAs: 'Signed in as {name}',
  staffIdLabel: 'Staff ID',
  signedInAtLabel: 'Session started',
  signOut: 'Sign out',
  gateHeading: 'Staff sign-in required',
  gateNote: 'Sign in with the demonstration staff account to open the cataloguing, announcement, selection, and backup tools.',
  gateButton: 'Go to staff sign-in',
  alreadySignedIn: 'You are already signed in as {name}.',
  openDashboard: 'Open staff dashboard',
} as const;

const ar: Record<keyof typeof en, string> = {
  navSignIn: 'دخول الموظفين',
  navSignedIn: 'حساب الموظفين ({name})',
  title: 'تسجيل دخول الموظفين',
  description: 'سجّل الدخول إلى مساحة عمل موظفي مكتبة ورق.',
  heading: 'تسجيل دخول موظفي ورق',
  lead: 'أدر مسودّات الفهرس والأدوات والإعلانات وقوائم الصفحة الرئيسية والنسخ الاحتياطية محليًا في هذا المتصفح.',
  email: 'البريد الوظيفي',
  passcode: 'رمز الدخول',
  submit: 'تسجيل الدخول',
  invalidCredentials: 'البريد الإلكتروني أو رمز الدخول غير صحيح.',
  storageError: 'تعذّر الوصول إلى تخزين المتصفح في هذه الجلسة.',
  signedInAs: 'مسجّل الدخول باسم {name}',
  staffIdLabel: 'الرقم الوظيفي',
  signedInAtLabel: 'بدء الجلسة',
  signOut: 'تسجيل الخروج',
  gateHeading: 'يلزم تسجيل دخول الموظفين',
  gateNote: 'سجّل الدخول بحساب الموظفين التجريبي لفتح أدوات الفهرسة والإعلانات والاختيارات والنسخ الاحتياطي.',
  gateButton: 'الانتقال إلى تسجيل دخول الموظفين',
  alreadySignedIn: 'أنت مسجّل الدخول حاليًا باسم {name}.',
  openDashboard: 'فتح لوحة الموظفين',
};

export const staffAuthCopy = (locale: Locale) => (locale === 'ar' ? ar : en);
