import { draftSchema, type StaffDraft } from './staff-records';
import { normalizeIsbn } from './isbn';
import { staffText, type StaffKey } from '../i18n/staff';

type Text = ReturnType<typeof staffText>;
const urls = new Set(['source', 'rightsUrl', 'readingUrl', 'pdfUrl', 'epubUrl', 'metadataSources', 'ddcSource', 'editionReference']);
const lines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

function parseEvidence(value: string): unknown {
  try { return JSON.parse(value); } catch { return null; }
}

function formDraft(form: HTMLFormElement) {
  const fields = new FormData(form);
  const values = Object.fromEntries([...fields].flatMap(([key, value]) => {
    if (typeof value !== 'string' || key === 'subjects' || !value.trim()) return [];
    const trimmed = value.trim();
    const normalized = key === 'gradeMin' || key === 'gradeMax' ? Number(trimmed)
      : ['contributors', 'metadataSources', 'recordedSubjects', 'recordedClassification'].includes(key) ? lines(trimmed)
      : key === 'isbn' ? normalizeIsbn(trimmed)
      : key === 'isbnEvidence' ? parseEvidence(trimmed)
      : key === 'isbnReviewed' ? value === 'on'
      : key === 'languageCode' ? trimmed.toLowerCase() : trimmed;
    return [[key, normalized] as const];
  }));
  return { ...values, subjects: fields.getAll('subjects') };
}

export function clearStaffErrors(form: HTMLFormElement) {
  form.querySelector('#staff-form-errors')!.textContent = '';
  for (const field of form.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
  for (const message of form.querySelectorAll<HTMLElement>('[data-field-error]')) {
    message.textContent = '';
    message.hidden = true;
  }
}

function issueMessage(field: string, code: string): StaffKey {
  if (field === 'subjects') return 'invalidSubjects';
  if (field === 'gradeMin' || field === 'gradeMax') return 'invalidGrade';
  if (field.startsWith('ddc') && code === 'custom') return 'ddcRequired';
  if (urls.has(field) && field !== 'readingUrl') return 'invalidUrl';
  return 'invalidField';
}

export function validateStaffForm(form: HTMLFormElement, t: Text) {
  clearStaffErrors(form);
  const parsed = draftSchema.safeParse(formDraft(form));
  if (parsed.success) return parsed.data;
  const fields = new Map(parsed.error.issues.map(({ path, code }) => [String(path[0]), code]));
  let first: HTMLElement | undefined;
  for (const message of form.querySelectorAll<HTMLElement>('[data-field-error]')) {
    const name = message.dataset.fieldError!;
    const code = fields.get(name);
    if (!code) continue;
    message.textContent = t(issueMessage(name, code));
    message.hidden = false;
    const disclosure = message.closest('details');
    if (disclosure) disclosure.open = true;
    for (const control of form.querySelectorAll<HTMLElement>(`[name="${name}"]`)) {
      control.setAttribute('aria-invalid', 'true');
      first ??= control;
    }
  }
  form.querySelector('#staff-form-errors')!.textContent = t('checkFields');
  first?.focus();
  return null;
}

export function loadStaffForm(form: HTMLFormElement, draft?: StaffDraft) {
  form.reset();
  // Hidden inputs reflect their value attribute and are not cleared by reset().
  (form.elements.namedItem('correctionFor') as HTMLInputElement).value = '';
  (form.elements.namedItem('isbnEvidence') as HTMLInputElement).value = '';
  clearStaffErrors(form);
  for (const [name, value] of Object.entries(draft ?? {})) {
    if (name === 'subjects') {
      for (const checkbox of form.querySelectorAll<HTMLInputElement>('[name="subjects"]')) {
        checkbox.checked = Array.isArray(value) && value.includes(checkbox.value);
      }
      continue;
    }
    const control = form.elements.namedItem(name);
    if (control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement) {
      if (name === 'isbnReviewed' && control instanceof HTMLInputElement) control.checked = value === true;
      else if (name === 'isbnEvidence') control.value = JSON.stringify(value);
      else control.value = Array.isArray(value) ? value.join('\n') : String(value);
    }
  }
  for (const disclosure of form.querySelectorAll('details')) {
    disclosure.open = [...disclosure.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')].some(({ value }) => Boolean(value));
  }
}