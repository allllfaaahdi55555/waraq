export const courseProviderIds = ['openlearn', 'code-org', 'harvard', 'khan-academy'] as const;
export type CourseProvider = typeof courseProviderIds[number];
export const courseProviders = {
  openlearn: {
    name: 'OpenLearn — The Open University', cost: 'free', account: 'optional-for-study', registrationAge: 13,
    access: {
      en: 'Course material is free. Studying usually does not require an account. Completion recognition and some activities require an account. You must be 13 or older to register.',
      ar: 'مواد الدورة مجانية، ولا تحتاج عادةً إلى حساب للدراسة. يلزم حساب لإثبات إتمام الدورة وبعض الأنشطة. الحد الأدنى للتسجيل 13 عامًا.',
    },
    sources: [
      { label: 'OpenLearn and schools', url: 'https://www.open.edu/openlearn/education-development/openlearn-and-schools' },
      { label: 'OpenLearn FAQ', url: 'https://www.open.edu/openlearn/about-openlearn/frequently-asked-questions-on-openlearn' },
    ],
  },
  'code-org': {
    name: 'Code.org', account: 'some-activities',
    access: {
      en: 'Some activities and progress saving may require an account. These linked versions use English; Arabic availability for them is not confirmed.',
      ar: 'قد تحتاج إلى حساب لبعض الأنشطة أو لحفظ تقدّمك. النسخ المرتبطة هنا بالإنجليزية، ولم يتأكد توفرها بالعربية.',
    },
    sources: [
      { label: 'Code.org information for families', url: 'https://code.org/cs/parents' },
      { label: 'Code.org curriculum', url: 'https://code.org/en-US/curriculum' },
      { label: 'Code.org language information', url: 'https://code.org/ar/global' },
    ],
  },
  harvard: {
    name: 'Harvard CS50', cost: 'free', account: 'submission-and-completion',
    access: {
      en: 'OpenCourseWare materials are free. Certain submission and completion steps require accounts.',
      ar: 'مواد الدورة المفتوحة مجانية. تتطلب بعض خطوات تسليم المشاريع وإتمام الدورة حسابات.',
    },
    sources: [],
  },
  'khan-academy': { name: 'Khan Academy', sources: [] },
} as const satisfies Record<CourseProvider, {
  name: string; access?: { en: string; ar: string }; sources: readonly { label: string; url: string }[];
  cost?: 'free'; account?: 'optional-for-study' | 'some-activities' | 'submission-and-completion'; registrationAge?: number;
}>;

export function courseAccessNote(provider: CourseProvider) {
  const info = courseProviders[provider];
  return 'access' in info ? info.access.en : 'Opens the course on the provider’s site.';
}