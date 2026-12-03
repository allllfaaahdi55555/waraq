import type { CollectionEntry } from 'astro:content';
import { normalizeSearch } from './catalogue';
import { courseProviders, type CourseProvider } from './course-providers';
import { term, type Locale } from '../i18n/ui';
import { coursesCopy } from '../i18n/courses';

const existing = new Map<string, { provider: CourseProvider; ar: string; keywords: string; accessAr: string }>([
  ['fifth-grade-math', { provider: 'khan-academy', ar: 'تدرّب على الأعداد العشرية والكسور والضرب والحجم والمستوى الإحداثي في دورة رياضيات تفاعلية.', keywords: 'رياضيات الصف الخامس كسور عشرية إحداثيات', accessAr: 'تقدّم أكاديمية خان التمارين وأدوات متابعة التقدّم على موقعها. راجع سجل الفهرس للاطّلاع على ملاحظة الوصول.' }],
  ['ai-discoveries', { provider: 'code-org', ar: 'تعرّف على مبادئ الذكاء الاصطناعي من خلال البرمجة والبيانات وتطوير الويب وتقييم الأدوات الرقمية.', keywords: 'ذكاء اصطناعي برمجة بيانات تطوير الويب', accessAr: 'قد تحتاج إلى حساب لبعض الأنشطة أو ميزات الفصول الدراسية.' }],
]);
const featured = new Set(['openlearn-diagrams-charts-and-graphs', 'harvard-cs50-programming-with-scratch', 'openlearn-climate-change']);

export function discoverCourses(entries: CollectionEntry<'resources'>[]) {
  return entries.flatMap((entry) => {
    const { id, data } = entry;
    const metadata = data.course;
    const previous = existing.get(id);
    if (!metadata && !previous) return [];
    const provider = (metadata?.provider ?? previous?.provider)!;
    const descriptionAr = (metadata?.descriptionAr ?? previous?.ar)!;
    const index = normalizeSearch([
      data.title, courseProviders[provider].name, data.description, descriptionAr, metadata?.keywords.en,
      metadata?.keywords.ar ?? previous?.keywords, ...data.subjects, ...data.subjects.map((subject) => term(subject, 'ar')),
    ].join(' '));
    return [{ entry, provider, descriptionAr, index, featured: featured.has(id), accessAr: previous?.accessAr }];
  }).sort((a, b) => Number(b.featured) - Number(a.featured) || a.entry.data.title.localeCompare(b.entry.data.title, 'en'));
}

export function courseDuration(duration: NonNullable<NonNullable<CollectionEntry<'resources'>['data']['course']>['duration']>, locale: Locale) {
  const t = coursesCopy(locale);
  if (duration.unit === 'months' && duration.value === 1) return t.month;
  const unit = { hours: 'hour', weeks: 'week', months: 'month' } as const;
  const value = new Intl.NumberFormat(locale, { style: 'unit', unit: unit[duration.unit], unitDisplay: 'long' }).format(duration.value);
  const label = t[duration.unit].replace('{value}', value);
  return duration.approximate ? t.approximate.replace('{duration}', label) : label;
}