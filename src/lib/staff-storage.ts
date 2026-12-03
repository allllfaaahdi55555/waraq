import { decodeStaffBackup, encodeStaffBackup, staffFileLimit, staffRecordLimit, type StaffRecord } from './staff-records';
import { localDraftStore, type LocalSnapshot } from './staff-local-store';
export const staffStorageKey = 'waraq-staff-records-v1';
export type StaffSnapshot = LocalSnapshot<StaffRecord>;
export const catalogueStore = localDraftStore(staffStorageKey, decodeStaffBackup, encodeStaffBackup, staffRecordLimit, staffFileLimit);
export const { read: readStaffStorage, write: writeStaffStorage } = catalogueStore;

export function downloadStaffFile(filename: string, raw: string) {
  const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
