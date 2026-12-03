import { getCollection, type CollectionEntry } from 'astro:content';
import { openSync, readSync, closeSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { readingEditions, type ReadingEdition } from '../data/reading-editions';
import { makeResourceDiscovery } from './related-resources';

// Preserve the native reader's existing local-file safeguard in both languages.
function readingBytes(resource: CollectionEntry<'resources'>) {
  const file = resolve('public', resource.data.access.localPdf!.path);
  const descriptor = openSync(file, 'r');
  const header = Buffer.alloc(5);
  try { readSync(descriptor, header, 0, 5, 0); }
  finally { closeSync(descriptor); }
  if (header.toString() !== '%PDF-') throw new Error(`Not a PDF: ${file}`);
  return statSync(file).size;
}
export async function resourcePaths() {
  return makeResourceDiscovery(await getCollection('resources')).map((props) => ({ params: { id: props.resource.id }, props }));
}
export async function readingPaths(): Promise<{ params: { id: string }; props: { resource: CollectionEntry<'resources'>; bytes?: number; edition?: ReadingEdition } }[]> {
  const entries = await getCollection('resources');
  return entries
    .filter(({ id, data }) => Boolean(data.access.localPdf) || Boolean(readingEditions[id]))
    .map((resource) => ({
      params: { id: resource.id },
      props: {
        resource,
        ...(resource.data.access.localPdf ? { bytes: readingBytes(resource) } : {}),
        ...(readingEditions[resource.id] ? { edition: readingEditions[resource.id] } : {}),
      },
    }));
}
