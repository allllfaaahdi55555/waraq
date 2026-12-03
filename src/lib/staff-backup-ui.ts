import { workspaceCopy } from '../i18n/staff-workspace';
import { staffText } from '../i18n/staff';
import type { Locale } from '../i18n/ui';
import {
  backupAreas,
  completeLimit,
  encodeVerifiedCompleteBackup,
  hasPreRestoreSnapshot,
  planStaffRestore,
  restoreStaffPlans,
  staffDraftKeys,
  undoLastRestore,
  verifyBackupIntegrity,
  type DraftArea,
  type RestoreCounts,
} from './staff-backup';
import { watchStaffDrafts } from './staff-local-store';
import { downloadStaffFile } from './staff-storage';
import { encodeToolBackup } from './staff-tool-storage';
import { publicationHandoff } from './staff-handoff';
import type { Tool } from './tools';

const filenames: Record<DraftArea, string> = {
  catalogue: 'waraq-staff.json',
  tools: 'waraq-tools.json',
  announcements: 'waraq-announcements.json',
  selections: 'waraq-selections.json',
};

function backupDownloads(root: HTMLElement, locale: Locale, status: HTMLElement) {
  const t = workspaceCopy(locale);
  const s = staffText(locale);
  const controls = [...root.querySelectorAll<HTMLButtonElement>('[data-staff-export]')];
  for (const button of controls) {
    button.addEventListener('click', async () => {
      const area = button.dataset.staffExport as DraftArea | 'complete';
      if (area === 'complete') {
        const backup = await encodeVerifiedCompleteBackup();
        if (backup === null) {
          status.textContent = t.exportBlocked;
          return;
        }
        downloadStaffFile('waraq-staff-complete.json', backup);
        status.textContent = t.verifiedBackup;
      } else {
        const snapshot = backupAreas[area].read();
        if (snapshot.state !== 'ready') {
          status.textContent = s(snapshot.state === 'invalid' ? 'storageInvalid' : 'storageUnavailable');
          return;
        }
        downloadStaffFile(filenames[area], snapshot.raw);
        status.textContent = '';
      }
    });
  }
}

function backupRestoration(root: HTMLElement, locale: Locale, status: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>('[data-staff-restore]')!;
  const input = form.querySelector('input')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const undoBtn = form.querySelector<HTMLButtonElement>('[data-staff-undo-restore]');
  const t = workspaceCopy(locale);
  const s = staffText(locale);
  const number = new Intl.NumberFormat(locale);
  const message = (counts: RestoreCounts) =>
    t.restored.replace(/\{(added|same|conflicts)\}/g, (_, key: keyof RestoreCounts) => number.format(counts[key]));
  let busy = false;

  const syncUndo = async () => {
    if (!undoBtn) return;
    undoBtn.hidden = !(await hasPreRestoreSnapshot());
  };
  void syncUndo();

  undoBtn?.addEventListener('click', async () => {
    if (busy || !confirm(t.confirmUndo)) return;
    busy = true;
    undoBtn.disabled = true;
    try {
      const ok = await undoLastRestore();
      status.textContent = ok ? t.undoDone : t.undoFailed;
      await syncUndo();
    } finally {
      undoBtn.disabled = false;
      busy = false;
    }
  });

  input.addEventListener('change', () => {
    status.textContent = '';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = input.files?.[0];
    if (!file || busy) return;
    busy = true;
    button.setAttribute('aria-disabled', 'true');
    input.disabled = true;
    let raw: string | undefined;
    try {
      if (file.size <= completeLimit) raw = await file.text();
    } catch {
      /* Report unreadable files below. */
    }
    try {
      if (raw !== undefined && (await verifyBackupIntegrity(raw)) === 'mismatch') {
        status.textContent = t.integrityFailed;
        return;
      }
      const plans = raw === undefined ? 'invalid' : planStaffRestore(raw);
      if (typeof plans === 'string') {
        status.textContent = plans === 'invalid' ? s('badImport') : t.restoreBlocked;
        return;
      }
      const planned = plans.reduce(
        (sum, plan) => ({ added: sum.added + plan.added, same: sum.same + plan.same, conflicts: sum.conflicts + plan.conflicts }),
        { added: 0, same: 0, conflicts: 0 },
      );
      if (planned.added && !confirm(`${t.confirmRestore}\n\n${message(planned)}`)) return;
      const { counts, failed } = await restoreStaffPlans(plans);
      status.textContent = `${failed ? `${t.restorePartial} ` : ''}${message(counts)}`;
      await syncUndo();
      if (!failed) form.reset();
    } finally {
      input.disabled = false;
      button.removeAttribute('aria-disabled');
      busy = false;
    }
  });
}

function backupRecovery(root: HTMLElement, locale: Locale, status: HTMLElement) {
  const t = workspaceCopy(locale);
  const s = staffText(locale);
  const panel = root.querySelector<HTMLDetailsElement>('[data-staff-recovery]')!;
  const rows = [...panel.querySelectorAll<HTMLElement>('[data-recovery-area]')];
  for (const row of rows) {
    row.addEventListener('click', async (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('button');
      if (!button) return;
      const area = row.dataset.recoveryArea as DraftArea;
      const snapshot = backupAreas[area].read();
      if (snapshot.state !== 'invalid') {
        refresh();
        return;
      }
      if (button.hasAttribute('data-area-download')) downloadStaffFile(`waraq-${area}-recovery.json`, snapshot.raw);
      else if (button.hasAttribute('data-area-clear') && confirm(s('confirmClear'))) {
        const cleared = await backupAreas[area].clear(snapshot.raw);
        status.textContent = `${t[area]}: ${s(cleared ? 'cleared' : 'clearFailed')}`;
        refresh();
        if (cleared) panel.querySelector('summary')?.focus();
      }
    });
  }
  function refresh() {
    for (const row of rows) {
      const area = row.dataset.recoveryArea as DraftArea;
      const snapshot = backupAreas[area].read();
      row.querySelector('[data-area-state]')!.textContent = t[snapshot.state];
      row.querySelector<HTMLElement>('[data-area-recovery]')!.hidden = snapshot.state !== 'invalid';
    }
  }
  watchStaffDrafts(staffDraftKeys, refresh);
  refresh();
  if (rows.some((row) => !row.querySelector<HTMLElement>('[data-area-recovery]')!.hidden)) panel.open = true;
}

function backupHandoff(root: HTMLElement, locale: Locale) {
  const t = workspaceCopy(locale);
  const dashboard = root.closest<HTMLElement>('#staff-dashboard')!;
  const publicRecords: { id: string }[] = JSON.parse(dashboard.dataset.publicRecords!);
  const publicTools: Tool[] = JSON.parse(dashboard.querySelector<HTMLElement>('[data-staff-tools]')!.dataset.publicTools!);
  const ids = (records: { id: string }[]) => new Set(records.map(({ id }) => id));
  const publicAnnouncements = new Set<string>(JSON.parse(root.dataset.announcementIds!));
  const status = root.querySelector('[data-staff-handoff-status]')!;
  root.querySelector('[data-staff-public-tools]')!.addEventListener('click', () => {
    downloadStaffFile('waraq-tools-public.json', encodeToolBackup(publicTools.map((data) => ({ id: data.id, correctionFor: data.id, data }))));
  });
  root.querySelector('[data-staff-handoff]')!.addEventListener('click', () => {
    const result = publicationHandoff(ids(publicRecords), ids(publicTools), publicAnnouncements);
    if (!result) {
      status.textContent = t.exportBlocked;
      return;
    }
    const { included, skipped, payload } = result;
    const counts = { ...included, skipped };
    const number = new Intl.NumberFormat(locale);
    const summary = t.handoffCounts.replace(/\{(catalogue|tools|announcements|skipped)\}/g, (_, key: keyof typeof counts) => number.format(counts[key]));
    if (included.catalogue + included.tools + included.announcements === 0) {
      status.textContent = `${t.handoffEmpty} ${summary}`;
      return;
    }
    downloadStaffFile('waraq-publication-handoff.json', JSON.stringify(payload, null, 2));
    status.textContent = summary;
  });
}

export function mountStaffBackup(root: HTMLElement) {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const status = root.querySelector<HTMLElement>('[data-staff-backup-status]')!;
  backupDownloads(root, locale, status);
  backupRestoration(root, locale, status);
  backupRecovery(root, locale, status);
  backupHandoff(root, locale);
  root.hidden = false;
}
