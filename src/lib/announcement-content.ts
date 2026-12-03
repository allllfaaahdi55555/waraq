import { announcementCopy } from '../i18n/announcements';
import { localeBase, type Locale } from '../i18n/ui';
import type { Announcement } from './announcements';
import { announcementBlocks, type InlineText } from './announcement-text';

export function announcementElement<K extends keyof HTMLElementTagNameMap>(tag: K, value?: string) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}
function inline(node: HTMLElement, parts: InlineText[]) {
  for (const part of parts) node.append(part.kind === 'text' ? document.createTextNode(part.text) : announcementElement(part.kind, part.text));
  return node;
}

export function announcementContent(record: Announcement, locale: Locale, heading: 'h3' | 'h4' = 'h4') {
  const t = announcementCopy(locale);
  const el = announcementElement;
  const nodes: HTMLElement[] = [];
  if (record.image) {
    const figure = el('figure');
    const img = el('img'); img.src = `${import.meta.env.BASE_URL}${record.image.path}`; img.alt = record.image.alt[locale]; img.loading = 'lazy';
    const credit = el('figcaption');
    const source = el('a', record.image.credit); source.href = record.image.source; source.dir = 'auto';
    source.target = '_blank'; source.rel = 'noreferrer'; credit.append(source);
    figure.append(img, credit); nodes.push(figure);
  }
  const body = el('div'); body.className = 'announcement-body';
  for (const block of announcementBlocks(record[record.originalLanguage ?? locale].body)) {
    if (block.kind === 'list') {
      const list = el('ul');
      list.append(...block.items.map((parts) => inline(el('li'), parts)));
      body.append(list);
    } else body.append(inline(el(block.kind === 'heading' ? heading : 'p'), block.text));
  }
  nodes.push(body);
  if (record.links.length) {
    const list = el('ul');
    for (const { href, label } of record.links) {
      const link = el('a', label[locale]);
      link.href = href.startsWith('/') ? `${localeBase(locale)}${href.slice(1)}` : href;
      link.target = '_blank'; link.rel = 'noreferrer';
      const item = el('li'); item.append(link); list.append(item);
    }
    nodes.push(el(heading, t.links), list);
  }
  return nodes;
}
