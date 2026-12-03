import { isbnCopy } from '../i18n/isbn-lookup';
import { staffText } from '../i18n/staff';
import { useTranslations, type Locale } from '../i18n/ui';
import { isbn13, normalizeIsbn } from './isbn';
import { lookUpEdition, type EditionLookup, type IsbnSuggestion } from './open-library-edition';
import { LookupFailure, openLibrary } from './open-library-requests';
import type { IsbnEvidence } from './staff-records';

type Copy = ReturnType<typeof isbnCopy>;
const control = (form: HTMLFormElement, name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
const read = (form: HTMLFormElement, field: IsbnSuggestion['field']) => field === 'language'
  ? [control(form, 'languageName').value, control(form, 'languageCode').value].filter(Boolean).join(' · ') : control(form, field).value.trim();
function labelFor(locale: Locale, field: IsbnSuggestion['field']) {
  const s = staffText(locale), t = useTranslations(locale), c = isbnCopy(locale);
  return ({ title: t('title'), subtitle: c.subtitle, creator: t('creator'), contributors: s('contributors'), publisher: t('publisher'), publicationDate: s('publicationDate'), publicationPlace: c.publicationPlace, isbn: s('isbn'), edition: t('edition'), language: t('language'), recordedSubjects: c.recordedSubjects, recordedClassification: c.recordedClassification, editionReference: c.editionReference })[field];
}
function sourceNote(data: IsbnEvidence[number] | EditionLookup, t: Copy) {
  const note = document.createElement('p'); note.className = 'metadata-note';
  const time = document.createElement('time'); time.dateTime = data.retrievedOn; time.dir = 'ltr'; time.textContent = data.retrievedOn;
  note.append(`${t.retrieved}: `, time);
  for (const [label, href] of [[t.editionSource, data.editionUrl], [t.isbnSource, data.isbnUrl], ...data.authorSources.map(({ url, retrievedOn }) => [`${t.authorSource} (${retrievedOn})`, url])]) {
    const a = document.createElement('a'); a.href = href; a.textContent = label; a.target = '_blank'; a.rel = 'noreferrer';
    note.append(' · ', a);
  }
  return note;
}
function comparisonRow(form: HTMLFormElement, suggestion: IsbnSuggestion, locale: Locale) {
  const t = isbnCopy(locale);
  const existing = read(form, suggestion.field);
  const proposed = suggestion.code ? `${suggestion.value} · ${suggestion.code}` : suggestion.value;
  const field = labelFor(locale, suggestion.field);
  const li = document.createElement('li');
  const title = document.createElement('strong'); title.textContent = field;
  const compare = document.createElement('dl');
  for (const [label, value] of [[t.existing, existing], [t.suggestion, proposed || suggestion.display || '']]) {
    const dt = document.createElement('dt'); dt.textContent = label;
    const dd = document.createElement('dd'); dd.dir = 'auto'; dd.textContent = value || t.blank;
    compare.append(dt, dd);
  }
  li.append(title, compare);
  const check = document.createElement('input'); check.type = 'checkbox';
  const eligible = !!suggestion.value && existing !== proposed;
  const label = document.createElement('label'); label.className = 'staff-isbn-choice';
  if (eligible) { check.setAttribute('aria-label', `${t.select}: ${field}`); label.append(check, t.select); }
  else label.textContent = suggestion.value ? t.unchanged : t.recordedOnly;
  li.append(label);
  return { li, check, existing, suggestion, eligible };
}
function applySuggestions(form: HTMLFormElement, data: EditionLookup, selected: IsbnSuggestion[]) {
  const controlEvidence = control(form, 'isbnEvidence');
  const receipts: IsbnEvidence = controlEvidence.value ? JSON.parse(controlEvidence.value) : [];
  const prior = receipts.find((receipt) => receipt.editionUrl === data.editionUrl && receipt.isbnUrl === data.isbnUrl && receipt.retrievedOn === data.retrievedOn);
  const fields = selected.map(({ field }) => field);
  const authors = fields.some((field) => field === 'creator' || field === 'contributors') ? data.authorSources : [];
  const authorSources = [...new Map([...(prior?.authorSources ?? []), ...authors].map((source) => [`${source.url} ${source.retrievedOn}`, source])).values()];
  if ((!prior && receipts.length >= 12) || authorSources.length > 12) return false;
  for (const { field, value, code } of selected) {
    if (field === 'language') {
      control(form, 'languageName').value = value;
      control(form, 'languageCode').value = code!;
    } else control(form, field).value = value;
  }
  if (prior) {
    prior.fields = [...new Set([...prior.fields, ...fields])];
    prior.authorSources = authorSources;
  } else receipts.push({ editionUrl: data.editionUrl, isbnUrl: data.isbnUrl, retrievedOn: data.retrievedOn, authorSources, fields, recordedDate: data.recordedDate });
  controlEvidence.value = JSON.stringify(receipts);
  (control(form, 'isbnReviewed') as HTMLInputElement).checked = false;
  return true;
}

export function mountStaffIsbnLookup(form: HTMLFormElement, locale: Locale, updateDuplicate: () => void) {
  const t = isbnCopy(locale);
  const get = <E extends HTMLElement = HTMLElement>(key: string) => form.querySelector<E>(`[data-isbn-${key}]`)!;
  const isbn = control(form, 'isbn');
  const status = get('status'), panel = get('review'), lookup = get<HTMLButtonElement>('lookup'), external = get<HTMLAnchorElement>('external');
  const evidence = get<HTMLDetailsElement>('evidence');
  let token = 0, result: EditionLookup | undefined, rows: ReturnType<typeof comparisonRow>[] = [];
  function reset() { token++; result = undefined; panel.hidden = external.hidden = true; status.textContent = ''; lookup.disabled = false; }
  function showEvidence() {
    const raw = control(form, 'isbnEvidence').value;
    const saved: IsbnEvidence = raw ? JSON.parse(raw) : [];
    get('receipts').replaceChildren(...saved.map((data) => sourceNote(data, t)));
    evidence.hidden = !saved.length;
  }
  function draw(data: EditionLookup) {
    rows = data.suggestions.map((suggestion) => comparisonRow(form, suggestion, locale));
    get('rows').replaceChildren(...rows.map(({ li }) => li));
    get('source').replaceChildren(sourceNote(data, t));
    for (const key of ['select-all', 'apply']) get<HTMLButtonElement>(key).disabled = !rows.some(({ eligible }) => eligible);
    panel.hidden = false;
  }
  async function search() {
    reset();
    const value = normalizeIsbn(isbn.value);
    if (!isbn13(value)) { status.textContent = t.invalid; isbn.focus(); return; }
    const request = token;
    external.href = `${openLibrary}/isbn/${value}`; external.hidden = false;
    lookup.disabled = true; status.textContent = t.looking;
    try {
      const found = await lookUpEdition(value, () => token === request);
      if (token !== request) return;
      result = found; draw(found);
      status.textContent = found.authorsIncomplete ? t.partialAuthors : '';
      panel.querySelector('h3')!.focus();
    } catch (error) {
      if (token === request) status.textContent = t[error instanceof LookupFailure ? error.issue : 'unavailable'];
    } finally { if (token === request) lookup.disabled = false; }
  }
  lookup.addEventListener('click', search);
  isbn.addEventListener('input', reset);
  get('select-all').addEventListener('click', () => { for (const row of rows) if (row.eligible) row.check.checked = true; });
  get('discard').addEventListener('click', () => { reset(); lookup.focus(); });
  get('apply').addEventListener('click', () => {
    const selected = rows.filter(({ eligible, check }) => eligible && check.checked);
    if (!result || !selected.length) { status.textContent = t.selectFirst; return; }
    if (selected.some(({ existing, suggestion }) => read(form, suggestion.field) !== existing)) { draw(result); status.textContent = t.changed; return; }
    if (!applySuggestions(form, result, selected.map(({ suggestion }) => suggestion))) { status.textContent = t.limit; return; }
    reset(); showEvidence(); evidence.open = true; updateDuplicate(); status.textContent = t.applied; lookup.focus();
  });
  form.closest('dialog')?.addEventListener('close', reset);
  return () => { reset(); showEvidence(); };
}