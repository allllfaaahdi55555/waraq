import { z } from 'astro/zod';

export const announcementCategories = ['news', 'resources', 'learning', 'services', 'events'] as const;
export const announcementStates = ['draft', 'scheduled', 'archived', 'disabled'] as const;
export type AnnouncementCategory = typeof announcementCategories[number];
const text = (max: number) => z.string().trim().min(1).max(max);
const slug = text(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).refine((id) => id !== 'archive' && id !== 'category');
const bilingual = (max: number) => z.strictObject({ en: text(max), ar: text(max) });
const content = z.strictObject({ title: text(180), summary: text(500), body: text(12000) });
const external = (value: string) => {
  if (!/^https?:\/\//i.test(value)) return false;
  try { const url = new URL(value); return !!url.hostname && !url.username && !url.password; } catch { return false; }
};
const publicUrl = text(2048).refine(external);
// Internal paths are relative to the localized site root. No HTML, script URLs, or protocol-relative URLs.
const linkTarget = text(2048).refine((value) => external(value) || /^\/(?:[a-z0-9-]+\/)*(?:#[a-z0-9-]+)?$/.test(value));
export const announcementSchema = z.strictObject({
  id: slug, category: z.enum(announcementCategories), state: z.enum(announcementStates),
  publishOn: z.iso.date().optional(), expiresOn: z.iso.date().optional(), reviewedOn: z.iso.date().optional(),
  featured: z.boolean(), inUse: z.boolean().optional(), en: content, ar: content, originalLanguage: z.enum(['en', 'ar']).optional(),
  links: z.array(z.strictObject({ href: linkTarget, label: bilingual(180) })).max(8),
  image: z.strictObject({ path: text(200).regex(/^assets\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:avif|webp|png|jpe?g)$/), alt: bilingual(250), credit: text(250), source: publicUrl }).optional(),
}).superRefine((record, ctx) => {
  if (((record.state !== 'draft' && record.state !== 'disabled') || record.expiresOn) && !record.publishOn) ctx.addIssue({ code: 'custom', path: ['publishOn'] });
  if (record.expiresOn && record.publishOn && record.expiresOn < record.publishOn) ctx.addIssue({ code: 'custom', path: ['expiresOn'] });
});
export type Announcement = z.infer<typeof announcementSchema>;
export type AnnouncementStage = 'draft' | 'scheduled' | 'current' | 'archived' | 'disabled';
export const utcDay = () => new Date().toISOString().slice(0, 10);
export function announcementStage(record: Announcement, day: string): AnnouncementStage {
  if (record.state === 'draft' || record.state === 'disabled') return record.state;
  if (!record.publishOn || record.publishOn > day) return 'scheduled';
  return record.state === 'archived' || (record.expiresOn && record.expiresOn < day) ? 'archived' : 'current';
}
export const byAnnouncementDate = (a: Announcement, b: Announcement) => (b.publishOn ?? '').localeCompare(a.publishOn ?? '') || a.id.localeCompare(b.id);
export const announcementDate = (day: string, locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
