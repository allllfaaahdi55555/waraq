import { normalizeSearch } from './catalogue';
import type { Tool } from './tools';
import type { ToolFilter } from './tool-options';

const filler = new Set(['a', 'an', 'the', 'to', 'for', 'how', 'عن', 'في', 'على']);
export const toolQuery = (value: string) => normalizeSearch(value.slice(0, 300)).split(/\s+/).filter((word) => word && !filler.has(word));
export const toolIndex = (tool: Tool) => normalizeSearch([tool.name, tool.description.en, tool.description.ar, tool.keywords.en, tool.keywords.ar].join(' '));
export function matchesTool(tool: Pick<Tool, ToolFilter | 'minAge'>, index: string, words: string[], filters: [ToolFilter, string][]) {
  return words.every((word) => index.includes(word)) && filters.every(([key, value]) => {
    if (key === 'languages') return tool.languages?.some((language) => language === value) ?? false;
    if (key === 'audience' && value === 'students') return tool.audience !== 'teachers' && (tool.minAge ?? 0) < 18;
    return tool[key] === value;
  });
}