import { z } from 'astro/zod';
import data from '../data/announcements.json';
import { announcementCategories, announcementSchema, announcementStage, byAnnouncementDate, utcDay, type AnnouncementCategory, type Announcement } from './announcements';

export const publishedAnnouncements = z.array(announcementSchema)
  .refine((records) => new Set(records.map(({ id }) => id)).size === records.length, 'Announcement IDs must be unique.')
  .parse(data);

const publicationDay = utcDay();
export const currentAnnouncements = publishedAnnouncements.filter((record) => announcementStage(record, publicationDay) === 'current').sort(byAnnouncementDate);
export const archivedAnnouncements = publishedAnnouncements.filter((record) => announcementStage(record, publicationDay) === 'archived').sort(byAnnouncementDate);
export type AnnouncementPage = { category?: AnnouncementCategory; archive?: boolean; record?: Announcement };
export function announcementPaths(): { path: string | undefined; props: AnnouncementPage }[] {
  return [
    { path: undefined, props: {} },
    { path: 'archive', props: { archive: true } },
    ...announcementCategories.flatMap((category) => [
      { path: `category/${category}`, props: { category } },
      { path: `archive/category/${category}`, props: { category, archive: true } },
    ]),
    ...[...currentAnnouncements, ...archivedAnnouncements].map((record) => ({ path: record.id, props: { record, archive: archivedAnnouncements.includes(record) } })),
  ];
}
