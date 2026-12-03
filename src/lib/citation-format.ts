import CSL from 'citeproc';
import type { CitationItem, CitationStyle } from './citation-metadata';

// Preserve CSL's emphasis, but never pass arbitrary markup to the page or clipboard.
function safeEntry(entry: string) {
  const text = entry.trim()
    .replace(/^<div class="csl-entry">([\s\S]*)<\/div>$/, '$1')
    .trim()
    // IEEE separates its reference number and text into two layout columns.
    .replace(/^<div class="csl-left-margin">(\[\d+\])<\/div>\s*<div class="csl-right-inline">([\s\S]*)<\/div>$/, '$1 $2');
  const formatting = /(<\/?(?:i|b|sup|sub)>|<span style="font-style:normal;">|<\/span>)/;
  // Isolate Arabic phrases inside the English syntax of the two reference styles.
  const arabic = /\p{Script=Arabic}[\p{Script=Arabic}\p{Mark}]*(?:[ \u00a0،؛–-]+[\p{Script=Arabic}\p{Mark}\d]+)*(?: \(\d+\))?/gu;
  return text.split(formatting).map((part, index) => index % 2 ? part : part
    .replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(arabic, '<bdi dir="rtl" lang="ar">$&</bdi>')).join('');
}

export function formatCitation(item: CitationItem, style: CitationStyle, xml: string, englishLocale: string) {
  const locale = style === 'harvard' ? 'en-GB' : 'en-US';
  const engine = new CSL.Engine({ retrieveLocale: () => englishLocale, retrieveItem: () => item }, xml, locale, true);
  engine.setOutputFormat('html');
  engine.updateItems([item.id]);
  const bibliography = engine.makeBibliography();
  const entry = bibliography && bibliography[1][0];
  if (!entry) throw new Error(`No CSL bibliography entry for ${item.id}`);
  // The upstream APA style emits a bare “Retrieved” even with no access date.
  // Don't add one: the catalogue has no date of access for the student's copy.
  return safeEntry(style === 'apa' && !item.issued ? entry.replace(/\bRetrieved (?=https?:\/\/)/, '') : entry);
}
