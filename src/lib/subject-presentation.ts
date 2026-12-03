import type { CollectionEntry } from 'astro:content';
import { BookOpen, Calculator, FlaskConical, Globe, HeartPulse, Landmark, Languages, Laptop, ListChecks, Palette, Users, Wallet } from '@lucide/astro';

type Subject = CollectionEntry<'resources'>['data']['subjects'][number];
type Tone = 'sage' | 'blue' | 'amber';

export const subjectPresentation = {
  Arts: { icon: Palette, tone: 'amber' },
  Citizenship: { icon: Users, tone: 'sage' },
  Computing: { icon: Laptop, tone: 'blue' },
  Geography: { icon: Globe, tone: 'sage' },
  Health: { icon: HeartPulse, tone: 'sage' },
  History: { icon: Landmark, tone: 'amber' },
  Languages: { icon: Languages, tone: 'sage' },
  'Personal finance': { icon: Wallet, tone: 'amber' },
  'Study skills': { icon: ListChecks, tone: 'blue' },
  Literature: { icon: BookOpen, tone: 'amber' },
  Mathematics: { icon: Calculator, tone: 'blue' },
  Science: { icon: FlaskConical, tone: 'blue' },
} satisfies Record<Subject, { icon: typeof BookOpen; tone: Tone }>;
