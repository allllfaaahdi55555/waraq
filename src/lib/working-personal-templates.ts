import { watchCatalogue, catalogueId, catalogueHref, updateBookmark } from './working-catalogue';
import type { ResourceTemplates } from './personal-resource-list';
import { nameLanguage, term } from '../i18n/ui';

export function watchPersonalTemplates(templates: ResourceTemplates, update: () => void) {
  const seed = new Map(templates);
  const generic = [...seed.values()][0];
  if (!generic) return;
  let first = true;
  watchCatalogue((records) => {
    if (first && !records.length) { first = false; return; }
    first = false;
    const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    templates.clear();
    for (const [key, template] of seed) templates.set(key, template);
    for (const record of records) {
      const id = catalogueId(record), data = record.data;
      if (record.removed) { templates.delete(id); continue; }
      const original = seed.get(id);
      const template = (original ?? generic).cloneNode(true) as HTMLTemplateElement;
      const row = template.content.firstElementChild as HTMLElement;
      const link = row.querySelector<HTMLAnchorElement>('a')!;
      const title = link.querySelector('bdi')!;
      link.href = catalogueHref(id, locale);
      title.textContent = data.title; title.lang = nameLanguage(data.title);
      const format = link.querySelector('.personal-format')!;
      const creator = link.querySelector('small:not(.personal-format)'); creator?.remove();
      if (data.creator) {
        const person = document.createElement('small'); const name = document.createElement('bdi');
        name.textContent = data.creator; name.lang = nameLanguage(data.creator); person.append(name); format.before(person);
      }
      if (!original) {
        const cover = link.querySelector('.resource-cover')!;
        cover.replaceChildren(); cover.removeAttribute('title'); cover.classList.add('cover-placeholder');
        format.querySelector('svg')?.remove();
      }
      for (const child of [...format.childNodes]) if (child.nodeType === Node.TEXT_NODE) child.remove();
      format.append(term(data.format, locale));
      template.dataset.title = data.title;
      template.dataset.search = [data.title, data.creator, ...data.subjects.map((subject) => term(subject, locale))].filter(Boolean).join(' ');
      updateBookmark(row, id, data.title);
      templates.set(id, template);
    }
    update();
  });
}