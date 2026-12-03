import { getCollection } from 'astro:content';

// Field alignment only, not MARC21 records, subfields, or an exchange format.
export const marc21Alignment: Record<string, string> = {
  title: '245',
  creator: '100/110 (see creatorType)',
  contributors: '700',
  'publication.publisher': '264',
  'publication.place': '264',
  'publication.released': '264',
  'publication.year': '264',
  edition: '250',
  'language.name': '041',
  'language.code': '041',
  'identifiers.gutenberg': '035',
  'identifiers.isbn.value': '020',
  'identifiers.isbn.qualifier': '020',
  description: '520',
  subjectHeadings: '600/610/650/651 (see each heading’s field)',
  'ddc.notation': '082',
  source: '856',
  'access.readingUrl': '856',
  'access.downloads': '856',
  'access.localPdf.path': '856 (site-relative path)',
  rights: '540',
  rightsUrl: '540',
};

export async function catalogueExport() {
  const resources = await getCollection('resources');
  return {
    notes: [
      'Selected descriptive fields aligned with MARC21, not complete MARC21 records or a MARC21 exchange format. The alignment tags and CSV header annotations include conceptual equivalents, not necessarily one-to-one field mappings.',
      'format is Waraq’s resource type (for example, eBook or simulation); access.downloads[].format is the recorded file format (PDF or EPUB). access.kind is the recorded access method, not a file format. A record may offer additional actions for its files.',
      'Records come from Waraq’s validated catalogue. Nulls and omitted optional fields remain unknown or unrecorded, not proof that information is unavailable or inapplicable. Schema defaults are included; creatorType is null when the creator is unrecorded.',
      'A populated field is not a blanket claim of independent verification. Read metadataSources, verificationNote, rights and access.availabilityNote together: source-pack information, licensing uncertainties and confirmed access failures retain their qualifications. verifiedOn is the original record-review date, not certification of every field; later scoped reviews are dated in their notes.',
      'CSV retains the same provenance and uncertainty notes. Blank cells mean null or unrecorded values, not a verified absence; lists retain JSON text. Do not infer a verified/unavailable status from presence or absence alone.',
      'subjects lists Waraq’s editorial browse categories, separate from recorded subjectHeadings and Dewey Decimal Classification (ddc). Recorded subject headings retain their individual MARC21 field tags. Descriptions, grade suggestions and plain-language ddc.subject topics are also Waraq editorial choices.',
      'DDC notation and its cited sourceEdition are retained as recorded; that classification reference may differ from both the reading edition and cover edition. cover.referenceEdition marks a reference cover; false identifies the recorded resource’s own cover. Cover dates and identifiers must not be substituted for resource metadata.',
      'Publication dates retain their recorded precision; Gutenberg releases are digital releases, not original publication dates.',
      'Source URLs, rights qualifications, verification dates and verification gaps are retained. Local asset paths are relative to the site base URL.',
      'Exporting metadata does not grant permission to reproduce linked files or cover artwork. No full text or artwork is included.',
    ],
    marc21Alignment,
    records: resources
      .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
      .map(({ id, data }) => ({ id, ...data })),
  };
}

function flatten(record: object, prefix = '', row: Record<string, unknown> = {}) {
  for (const [key, value] of Object.entries(record)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) flatten(value, path, row);
    else row[path] = value;
  }
  return row;
}

function csvCell(value: unknown): string {
  const text = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value);
  // Quoting alone does not prevent spreadsheet formulas. Account for leading
  // whitespace/control/format characters, and protect leading tab/CR/LF too.
  const safe = /^[\t\r\n]|^[\s\p{Cc}\p{Cf}]*[=+\-@]/u.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function catalogueCsv(records: Awaited<ReturnType<typeof catalogueExport>>['records']): string {
  const rows = records.map((record) => flatten(record));
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const headers = columns.map((path) => marc21Alignment[path] ? `${path} [MARC21 ${marc21Alignment[path]}]` : path);
  // UTF-8 BOM assists spreadsheet Unicode detection; CRLF and doubled quotes
  // preserve commas, quotation marks and multiline values. Lists stay JSON.
  return '\uFEFF' + [headers, ...rows.map((row) => columns.map((path) => row[path]))]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n') + '\r\n';
}
