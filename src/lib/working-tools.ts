import { toolStore, toolStorageKey } from './staff-tool-storage';
import { watchStaffDrafts } from './staff-local-store';
import type { Tool } from './tools';
import { toolsCopy } from '../i18n/tools';
import { toolIndex } from './tool-search';
import { catalogueHref } from './working-catalogue';
import type { Locale } from '../i18n/ui';

export function watchWorkingTools(update: (tools: Tool[], removed: ReadonlySet<string>) => void) {
  let previous: string | undefined;
  const refresh = () => {
    const state = toolStore.read();
    const active = state.state === 'ready' ? state.records.filter((record) => record.active) : [];
    const signature = JSON.stringify(active);
    if (signature !== previous) { previous = signature; update(active.filter(({ removed }) => !removed).map(({ data }) => data), new Set(active.filter(({ removed }) => removed).map(({ data }) => data.id))); }
  };
  void toolStore.ready().then(refresh);
  watchStaffDrafts([toolStorageKey], refresh);
}
const text = <K extends keyof HTMLElementTagNameMap>(tag: K, content: string) => {
  const el = document.createElement(tag); el.textContent = content; return el;
};
function toolLink(label: string, href: string) {
  const a = text('a', label); a.href = href; a.className = 'text-link'; return a;
}
export function workingToolCard(tool: Tool, locale: Locale) {
  const t = toolsCopy(locale);
  const row = document.createElement('li');
  row.className = 'tool-card'; row.dataset.toolId = tool.id;
  row.dataset.toolIndex = toolIndex(tool);
  row.dataset.toolFacets = JSON.stringify({ category: tool.category, audience: tool.audience, minAge: tool.minAge, languages: tool.languages, cost: tool.cost, account: tool.account, delivery: tool.delivery });
  const title = document.createElement(tool.audience === 'teachers' ? 'h4' : 'h3');
  const name = text('bdi', tool.name); title.append(name);
  const facts = text('p', [t[tool.audience], t[tool.cost], t[tool.account], t[tool.delivery]].join(' · ')); facts.className = 'metadata-note';
  const open = toolLink(t[tool.delivery === 'download' ? 'getSoftware' : 'open'], tool.url); open.classList.add('tool-open');
  const details = document.createElement('details'); details.append(text('summary', t.details));
  const notes = [tool.limits?.[locale], tool.languages?.length && `${t.languages}: ${tool.languages.map((lang) => t[lang]).join(', ')}`, tool.grades && `${t.grades}: ${tool.grades.min}–${tool.grades.max}`, tool.minAge && `${t.minAge}: ${tool.minAge}`, tool.permissionUnder && `${t.permissionUnder} ${tool.permissionUnder}`, tool.recommendedAge && `${t.recommendedAge} ${tool.recommendedAge}+`, tool.reviewedOn && `${t.reviewedOn}: ${tool.reviewedOn}`];
  for (const note of notes) if (note) details.append(text('p', note));
  if (tool.alternativeUrl) details.append(toolLink(t.alternate, tool.alternativeUrl));
  if (tool.resourceId) details.append(toolLink(t.related, catalogueHref(tool.resourceId, locale)));
  tool.sources.forEach((url, index) => details.append(toolLink(`${t.source} ${index + 1}`, url)));
  row.append(title, text('p', tool.description[locale]), facts, open, details);
  return row;
}