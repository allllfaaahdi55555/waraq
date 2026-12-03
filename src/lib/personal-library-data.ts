export const libraryKey = 'waraq-personal-library';
export const limits = { bytes: 512 * 1024, saved: 1500, shelves: 50, shelf: 150, history: 50, name: 80, description: 300 } as const;
export type Shelf = { id: string; name: string; description: string; resources: string[] };
export type Visit = { id: string; at: number };
export type Library = { version: 1; saved: string[]; shelves: Shelf[]; history: Visit[]; trackHistory: boolean };
export const emptyLibrary = (): Library => ({ version: 1, saved: [], shelves: [], history: [], trackHistory: true });
export const validId = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,95}$/.test(id);
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;
const ids = (values: unknown, max: number): values is string[] => Array.isArray(values) && values.length <= max && values.every(validId);
const unique = <T>(items: T[], key: (item: T) => string) => {
  const seen = new Set<string>();
  return items.filter((item) => { const id = key(item); return !seen.has(id) && !!seen.add(id); });
};
function isShelf(value: unknown): value is Shelf {
  return object(value) && validId(value.id) && text(value.name, limits.name) && !!value.name.trim()
    && text(value.description, limits.description) && ids(value.resources, limits.shelf);
}
function isVisit(value: unknown): value is Visit {
  return object(value) && validId(value.id) && typeof value.at === 'number' && Number.isSafeInteger(value.at)
    && value.at >= 0 && value.at <= 8.64e15;
}
export function decodeLibrary(raw: string): Library | null {
  if (new Blob([raw]).size > limits.bytes) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!object(value) || value.version !== 1 || typeof value.trackHistory !== 'boolean' || !ids(value.saved, limits.saved)
      || !Array.isArray(value.shelves) || value.shelves.length > limits.shelves || !value.shelves.every(isShelf)
      || !Array.isArray(value.history) || value.history.length > limits.history || !value.history.every(isVisit)) return null;
    const shelves = unique(value.shelves, (shelf) => shelf.id).map(({ id, name, description, resources }) => ({ id, name: name.trim(), description: description.trim(), resources: [...new Set(resources)] }));
    const saved = [...new Set([...value.saved, ...shelves.flatMap((shelf) => shelf.resources)])];
    if (saved.length > limits.saved) return null;
    const history = unique(value.history.map(({ id, at }) => ({ id, at })).sort((a, b) => b.at - a.at), (visit) => visit.id);
    return { version: 1, saved, shelves, history, trackHistory: value.trackHistory };
  } catch { return null; }
}

export function newShelf(name: string, description = '', resources: string[] = []): Shelf {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return { id, name, description, resources };
}

export function addToShelf(data: Library, shelf: Shelf, resources: string[]) {
  shelf.resources = [...new Set([...shelf.resources, ...resources])];
  const saved = new Set(data.saved);
  data.saved.unshift(...resources.filter((id) => !saved.has(id) && saved.add(id)));
}

export function unsaveResource(data: Library, id: string) {
  data.saved = data.saved.filter((item) => item !== id);
  for (const shelf of data.shelves) shelf.resources = shelf.resources.filter((item) => item !== id);
}

const sharePrefix = '#list=v1.';
export const shareHash = (resources: string[]) => `${sharePrefix}${resources.join('.')}`;
export function sharedIds(hash: string): (string | null)[] | null {
  if (!hash.startsWith('#list=')) return null;
  if (!hash.startsWith(sharePrefix) || hash.length <= sharePrefix.length || hash.length > sharePrefix.length + limits.shelf * 97) return [];
  const parts = hash.slice(sharePrefix.length).split('.');
  return parts.length <= limits.shelf ? [...new Set(parts)].map((id) => validId(id) ? id : null) : [];
}
