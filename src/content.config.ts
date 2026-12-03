import { defineCollection, z } from 'astro:content';
import { file } from 'astro/loaders';
import { resourceSubjects, resourceFormats, sourceAccessKinds, deweyNotation } from './lib/resource-fields';

import { courseAccessNote, courseProviderIds, courseProviders } from './lib/course-providers';

const resources = defineCollection({
  loader: file('src/data/resources.json'),
  schema: z.object({
    // MARC21-aligned descriptive fields, not MARC records or serialization.
    title: z.string(), // 245
    creator: z.string().nullable(), // 100 (personal) or 110 (corporate); null if not identified
    creatorType: z.enum(['personal', 'corporate']).nullable().default('personal'),
    contributors: z.array(z.string()).default([]), // 700: additional named authors
    subjects: z.array(z.enum(resourceSubjects)).min(1),
    grades: z.object({ min: z.number().int().min(5), max: z.number().int().max(12) }),
    description: z.string(), // 520: Waraq editorial summary
    format: z.enum(resourceFormats),
    publication: z.object({
      publisher: z.string(),
      released: z.string().date().optional(),
      year: z.string().regex(/^\d{4}$/).optional(),
      place: z.string().optional(),
    }), // 264: retain only the date precision supplied by the source
    edition: z.string().nullable(), // 250: null means not identified, never inferred from the cover
    language: z.object({ name: z.string(), code: z.string().regex(/^[a-z]{3}$/) }), // 041: ISO 639-2
    identifiers: z.object({
      gutenberg: z.string().regex(/^\d+$/).optional(), // 035
      isbn: z.object({ value: z.string(), qualifier: z.string() }).optional(), // 020: identify the actual format
    }).default({}),
    subjectHeadings: z.array(z.object({
      heading: z.string(),
      field: z.enum(['600', '610', '650', '651']),
    })).default([]), // Verified catalogue headings only, not editorial topics
    ddc: z.object({
      notation: z.string().regex(deweyNotation), // 082: retain the catalogue's segmentation marks
      subject: z.string(), // Plain-language topic, not a claim to an official DDC caption
      sourceUrl: z.string().url(),
      sourceEdition: z.string(),
    }).optional(),
    source: z.string().url(), // 856: official resource destination
    access: z.object({
      kind: z.enum(sourceAccessKinds).default('external-resource'),
      provider: z.string(),
      label: z.string(),
      readingUrl: z.string().url().optional(),
      availabilityNote: z.string().optional(),
      note: z.string().optional(),
      newWindow: z.boolean().default(false),
      downloads: z.array(z.object({
        label: z.string(),
        url: z.string().url(),
        format: z.enum(['PDF', 'EPUB']),
        language: z.enum(['English', 'Arabic']).optional(),
      })).default([]),
      localPdf: z.object({
        path: z.string().regex(/^assets\/reading\/[a-z0-9-]+\.pdf$/),
        sourceUrl: z.string().url(),
        rightsUrl: z.string().url(),
        rightsNote: z.string().min(1),
        verifiedOn: z.string().date(),
      }).optional(),
    }).refine((access) => !access.readingUrl || access.kind === 'read-online', 'A reading URL requires Read Online access.')
      .refine((access) => !access.localPdf || access.downloads.some((file) => file.format === 'PDF' && file.url === access.localPdf!.sourceUrl), 'A local PDF must match a recorded publisher PDF with source and rights provenance.'),
    rights: z.string().optional(),
    rightsUrl: z.string().url().optional(),
    verifiedOn: z.string().date().optional(),
    course: z.object({
      provider: z.enum(courseProviderIds),
      descriptionAr: z.string().min(1),
      keywords: z.object({ en: z.string(), ar: z.string() }),
      difficulty: z.literal('introductory').optional(),
      duration: z.object({ value: z.number().positive(), unit: z.enum(['hours', 'weeks', 'months']), approximate: z.boolean().optional() }).optional(),
      prerequisites: z.object({ en: z.string(), ar: z.string() }).optional(),
      noteAr: z.string().optional(),
    }).optional(),
    verificationNote: z.string().optional(),
    metadataSources: z.array(z.object({ label: z.string(), url: z.string().url() })).optional(),
    featured: z.boolean().default(false),
    cover: z.object({
      id: z.number().int().positive().optional(),
      url: z.string().url().optional(),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      edition: z.string(),
      editionUrl: z.string().url(),
      credit: z.string().default('Open Library'),
      referenceEdition: z.boolean().default(true),
      rightsUrl: z.string().url().optional(),
    }).refine((cover) => Boolean(cover.id) !== Boolean(cover.url), 'Use either an Open Library cover ID or an official image URL.').optional(),
    note: z.string().optional(),
  }).refine((data) => data.course || (data.rights !== undefined && data.rightsUrl && data.verifiedOn && data.access.note !== undefined), 'Records without course metadata require rights, a review date and an access note.').transform((data) => ({
    ...data,
    rights: data.rights ?? 'Waraq links to the provider’s course. No reuse license is recorded here.',
    access: { ...data.access, note: data.access.note ?? (data.course ? courseAccessNote(data.course.provider) : '') },
    ...(data.course && {
      metadataSources: [{ label: 'Official course', url: data.source }, ...courseProviders[data.course.provider].sources, ...(data.metadataSources ?? [])],
      verificationNote: data.verificationNote ?? 'Based on supplied course research. Waraq did not independently test enrolment or completion.',
    }),
    // An unrecorded creator has no known personal/corporate classification.
    creatorType: data.creator === null ? null : data.creatorType,
  })),
});

export const collections = { resources };
