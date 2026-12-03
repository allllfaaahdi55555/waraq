import { watchSelections, type LibrarySelection } from './library-selections';
import { catalogueEntries, catalogueHref, catalogueId, watchCatalogue, workingEntries } from './working-catalogue';
import { nameLanguage, useTranslations } from '../i18n/ui';
import type { StaffRecord } from './staff-records';

export function mountWorkingPaths() {
  const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en', t = useTranslations(locale);
  const paths = [...document.querySelectorAll<HTMLElement>('[data-working-path]')].map((host) => {
    const list = host.querySelector('ol')!, grade = host.querySelector<HTMLElement>('[data-path-grade]')!;
    const nodes = [...list.querySelectorAll<HTMLElement>('[data-path-resource]')];
    return { host, list, grade, defaultGrade: grade.textContent, gradeHidden: grade.hidden, nodes, seed: new Map(nodes.map((entry) => [entry.dataset.pathResource!, entry])) };
  });
  if (!paths.length) return;
  let selections: LibrarySelection[] = [], records: StaffRecord[] = [], run = 0;
  const gradeLabel = (min: number, max: number) => min === max ? t('gradeSingle', { grade: min }) : t('grades', { min, max });
  async function render() {
    const ticket = ++run;
    const relevant = selections.filter(({ id }) => id.startsWith('path-'));
    if (!relevant.length && !records.length) {
      for (const { list, grade, defaultGrade, gradeHidden, nodes } of paths) {
        list.replaceChildren(...nodes); grade.hidden = gradeHidden; grade.textContent = defaultGrade;
      }
      return;
    }
    const all = await catalogueEntries().catch(() => []);
    if (ticket !== run || !all.length) return;
    const entries = workingEntries(all, records), edited = new Set(records.map(catalogueId));
    for (const { host, list, grade, nodes, seed } of paths) {
      const ids = relevant.find(({ id }) => id === `path-${host.dataset.workingPath}`)?.ids ?? [...seed.keys()];
      const grades: { min: number; max: number }[] = [];
      const steps = ids.flatMap((id) => {
        const entry = entries.get(id);
        if (!entry) return [];
        const { data } = entry;
        grades.push(data.grades);
        const original = seed.get(id);
        if (original && !edited.has(id)) return [original];
        const node = (original ?? nodes[0])?.cloneNode(true) as HTMLElement | undefined;
        if (!node) return [];
        const link = node.querySelector<HTMLAnchorElement>('h4 a')!, title = link.querySelector('bdi')!;
        title.textContent = data.title; title.lang = nameLanguage(data.title); link.href = catalogueHref(id, locale);
        node.querySelector('[data-step-grade]')!.textContent = gradeLabel(data.grades.min, data.grades.max);
        if (!original) { node.querySelector('.path-cover')?.remove(); node.querySelector('[data-step-prompt]')?.remove(); }
        return [node];
      });
      const min = Math.max(...grades.map((range) => range.min)), max = Math.min(...grades.map((range) => range.max));
      grade.hidden = !grades.length || min > max;
      if (!grade.hidden) grade.textContent = gradeLabel(min, max);
      list.replaceChildren(...steps);
    }
  }
  watchSelections((value) => { selections = value; void render(); });
  watchCatalogue((value) => { records = value; void render(); });
}