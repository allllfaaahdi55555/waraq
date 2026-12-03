import { z } from 'astro/zod';
import { toolOptions } from './tool-options';
const text = (max: number) => z.string().trim().min(1).max(max);
const bilingual = (max: number) => z.strictObject({ en: text(max), ar: text(max) });
const id = text(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const age = z.number().int().min(1).max(120);
const grade = z.number().int().min(5).max(12);
const url = text(2048).refine((value) => {
  if (!/^https?:\/\//i.test(value)) return false;
  try { const parsed = new URL(value); return !!parsed.hostname && !parsed.username && !parsed.password; }
  catch { return false; }
});
export const toolSchema = z.strictObject({
  id, name: text(160), description: bilingual(1800), keywords: bilingual(1000), limits: bilingual(1800).optional(),
  category: z.enum(toolOptions.category), url, alternativeUrl: url.optional(), resourceId: id.optional(),
  audience: z.enum(toolOptions.audience).default('general'), grades: z.strictObject({ min: grade, max: grade }).refine(({ min, max }) => min <= max).optional(),
  languages: z.array(z.enum(toolOptions.languages)).max(2).refine((items) => new Set(items).size === items.length).optional(),
  cost: z.enum(toolOptions.cost).default('unknown'), account: z.enum(toolOptions.account).default('unknown'),
  delivery: z.enum(toolOptions.delivery).default('web'), minAge: age.optional(), permissionUnder: age.optional(), recommendedAge: age.optional(),
  sources: z.array(url).max(20).default([]), reviewedOn: z.iso.date().optional(), featured: z.boolean().default(false),
}).refine((tool) => (tool.minAge ?? 0) < 18 || tool.audience === 'teachers', { path: ['audience'] });
export type Tool = z.infer<typeof toolSchema>;
export const toolDraftSchema = z.strictObject({ id, correctionFor: id.optional(), data: toolSchema, active: z.boolean().optional(), removed: z.boolean().optional() });
export type ToolDraft = z.infer<typeof toolDraftSchema>;