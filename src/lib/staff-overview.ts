import { reviewFlags } from './staff-review';
import { catalogueStore } from './staff-storage';
import { toolStore } from './staff-tool-storage';
import { announcementStore } from './staff-announcement-storage';
import { staffDraftKeys } from './staff-backup';
import { watchStaffDrafts, type LocalSnapshot } from './staff-local-store';
import { hasReviewDate } from './staff-handoff';
import type { Locale } from '../i18n/ui';

function totals<T>(snapshot: LocalSnapshot<T>, needsReview: (record: T) => boolean) {
  return snapshot.state === 'ready' ? [snapshot.records.length, snapshot.records.filter(needsReview).length] : null;
}
const controls = { catalogue: '[data-create-staff]', tools: '[data-create-tool]', announcements: '[data-ann-create]' } as const;
export function mountStaffOverview(root: HTMLElement, locale: Locale) {
  const number = new Intl.NumberFormat(locale);
  const shortcuts = [...root.querySelectorAll<HTMLButtonElement>('[data-staff-shortcut]')];
  const rows = [...root.querySelectorAll<HTMLElement>('[data-overview-area]')];
  for (const button of shortcuts) button.addEventListener('click', () => {
    const area = button.dataset.staffShortcut as keyof typeof controls;
    root.querySelector<HTMLButtonElement>(controls[area])?.click();
  });
  function refresh() {
    const stats = {
      catalogue: totals(catalogueStore.read(), ({ data }) => !!reviewFlags(data).length),
      tools: totals(toolStore.read(), ({ data }) => !hasReviewDate(data.reviewedOn) || !data.sources.length),
      announcements: totals(announcementStore.read(), ({ reviewedOn }) => !hasReviewDate(reviewedOn)),
    };
    for (const row of rows) {
      const counts = stats[row.dataset.overviewArea as keyof typeof stats];
      row.querySelector('[data-draft-total]')!.textContent = counts ? number.format(counts[0]) : '—';
      row.querySelector('[data-review-total]')!.textContent = counts ? number.format(counts[1]) : '—';
    }
    for (const button of shortcuts) button.disabled = !stats[button.dataset.staffShortcut as keyof typeof stats];
  }
  watchStaffDrafts(staffDraftKeys, refresh);
  refresh();
}
