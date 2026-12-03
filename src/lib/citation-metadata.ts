import type { CollectionEntry } from 'astro:content';
import { apaTitles } from './citation-titles.ts';

type Resource = CollectionEntry<'resources'>;
export type CitationStyle = 'apa' | 'mla' | 'chicago' | 'harvard' | 'ieee';
export type CitationName = { literal: string } | { family: string; given?: string };
export interface CitationItem {
  id: string;
  type: 'book' | 'webpage' | 'report' | 'software' | 'document';
  title: string;
  language: string;
  URL: string;
  author?: CitationName[];
  translator?: CitationName[];
  editor?: CitationName[];
  publisher?: string;
  'container-title'?: string;
  issued?: { 'date-parts': [number[]] };
  'original-date'?: { 'date-parts': [number[]] };
  edition?: string;
  genre?: string;
  number?: string;
}

// Citation-only projections of evidence already in the catalogue. In particular,
// edition notes aren't edition statements, and hosts aren't always publishers.
type SourceDetails = Pick<CitationItem, 'type' | 'title' | 'publisher' | 'edition' | 'genre' | 'number'>;
type SourceOverrides = Partial<SourceDetails> & {
  site?: string; organizations?: string[]; translators?: string[]; editors?: string[]; originalYear?: number; check?: true;
};
const sourceOverrides: Partial<Record<string, SourceOverrides>> = {
  'alice-in-wonderland': { edition: 'Millennium Fulcrum Edition 3.0', check: true },
  'origin-of-species': { title: 'The Origin of Species by Means of Natural Selection; Or, the Preservation of Favoured Races in the Struggle for Life', edition: '6', check: true },
  'wonderful-wizard-of-oz': { originalYear: 1900, check: true },
  'united-states-constitution': { type: 'document', check: true },
  'universal-declaration-of-human-rights': { type: 'document', check: true },
  'prealgebra-2e': { title: 'Prealgebra', edition: '2' },
  'astronomy-2e': { title: 'Astronomy', edition: '2' },
  'openstax-precalculus-2e': { title: 'Precalculus', edition: '2' },
  'advanced-high-school-statistics-4e': { edition: '4' },
  'earth-as-art': { check: true },
  'earth-at-night': { check: true },
  'the-hunt-for-h-g-growmore': { site: 'Free Kids Books' },
  'bahla-fort': { site: 'Experience Oman', publisher: 'Ministry of Heritage and Tourism' },
  'jabreen-castle': { site: 'Experience Oman', publisher: 'Ministry of Heritage and Tourism' },
  'nizwa-fort': { site: 'Experience Oman', publisher: 'Ministry of Heritage and Tourism' },
  'mapping-our-world': { type: 'webpage', site: 'NASA', publisher: 'NASA', check: true },
  'fractions-intro': { type: 'software', site: 'PhET Interactive Simulations', genre: 'Interactive simulation' },
  'energy-skate-park-basics': { type: 'software', site: 'PhET Interactive Simulations', genre: 'Interactive simulation' },
  'circuit-construction-kit-dc-virtual-lab': { type: 'software', site: 'PhET Interactive Simulations', genre: 'Interactive simulation' },
  'balancing-chemical-equations': { type: 'software', site: 'PhET Interactive Simulations', genre: 'Interactive simulation' },
  'geogebra-graphing-calculator': { type: 'software', site: 'GeoGebra', genre: 'Computer software' },
  'interland-be-internet-awesome': { type: 'software', site: 'Be Internet Awesome', genre: 'Online game' },
  'app-lab': { type: 'software', site: 'Code.org', publisher: 'Code.org', genre: 'Computer software' },
  'google-teachable-machine': { type: 'software', genre: 'Computer software' },
  'chrome-music-lab-song-maker': { type: 'software', site: 'Chrome Music Lab', genre: 'Computer software' },
  'google-earth-web': { type: 'software', genre: 'Computer software' },
  'nasa-eyes-on-the-solar-system': { type: 'software', genre: 'Computer software' },
  'math-learning-center-geoboard': { type: 'software', genre: 'Computer software' },
  'water-cycle-diagrams': { genre: 'Interactive diagram' },
  'where-the-wind-blows': { organizations: ['National Geographic Society', 'Esri'] },
  'sun-as-a-star-afterschool-activities': { site: 'NASA Science' },
  'stand-up-to-stress': { type: 'report', number: '24-MH-8156' },
  'heads-up-fact-sheet-for-athletes': { type: 'report', genre: 'Fact sheet' },
  'nida-mind-matters-nicotine-tobacco-vaping': { type: 'report', number: '19-DA-8052' },
  'unicef-youth-action-guide': { type: 'webpage', check: true }, // Catalogue title identifies the landing page; the PDFs differ.
  'oman-arabic-grade-8-term-1': { edition: 'Trial edition' },
  'frankenstein-booktime-arabic': { translators: ['Fayqa Girgis Hanna'], check: true },
  'magozwe-storybooks-canada-arabic': { translators: ['Maaouia Haj Mabrouk'] },
  'honeyguides-revenge-storybooks-canada-arabic': { translators: ['Maaouia Haj Mabrouk'] },
  'grandmas-bananas-storybooks-canada-arabic': { translators: ['Maaouia Haj Mabrouk'] },
  'al-ajniha-al-mutakassira-wikisource': { originalYear: 1912, check: true },
  'kalila-wa-dimna-1816-wikisource': { site: 'ويكي مصدر', translators: ['عبد الله بن المقفع'], editors: ['Silvestre de Sacy'], check: true },
  'world-heritage-list': { check: true },
  'computer-science-field-guide': { check: true },
};

const bookTypes = new Set(['eBook', 'eTextbook', 'Illustrated eBook', 'Interactive online textbook']);
const literal = (name: string): CitationName => ({ literal: name });
function personalName(name: string): CitationName {
  // Keep unsegmented Arabic display names intact rather than guessing family names or transliteration.
  if (/\p{Script=Arabic}/u.test(name)) return literal(name);
  if (name === 'Silvestre de Sacy') return { given: 'Silvestre', family: 'de Sacy' };
  if (name === 'Edwin “Jed” Herman') return { given: 'Edwin', family: 'Herman' };
  const lastSpace = name.lastIndexOf(' ');
  return lastSpace === -1 ? literal(name) : { given: name.slice(0, lastSpace), family: name.slice(lastSpace + 1) };
}

function authorsFor(data: Resource['data']): CitationName[] {
  const { creator, creatorType, contributors } = data;
  const authors = creator ? [creatorType === 'personal' ? personalName(creator) : literal(creator)] : [];
  return [...authors, ...contributors.map(personalName)];
}

function issuedDate(publication: Resource['data']['publication'], type: CitationItem['type']) {
  const recorded = type === 'webpage' || type === 'document'
    ? publication.released ?? publication.year
    : publication.year ?? publication.released?.slice(0, 4);
  return recorded ? { 'date-parts': [recorded.split('-').map(Number)] as [number[]] } : undefined;
}

export function citationMetadata({ id, data }: Resource, style: CitationStyle) {
  const source = sourceOverrides[id];
  const type = source?.type ?? (bookTypes.has(data.format) ? 'book' : 'webpage');
  const publisher = source?.publisher ?? data.publication.publisher;
  const site = source?.site ?? (type === 'webpage' ? publisher : undefined);
  const authors = source?.organizations?.map(literal) ?? authorsFor(data);
  const corporateName = authors.length === 1 && 'literal' in authors[0] ? authors[0].literal : undefined;
  const samePublisher = data.creatorType === 'corporate' && corporateName === publisher;
  const sameSite = data.creatorType === 'corporate' && corporateName === site;
  const omitMlaAuthor = style === 'mla' && (samePublisher || sameSite);
  const includePublisher = style === 'mla' ? publisher !== site : type !== 'webpage' && !samePublisher;
  const item: CitationItem = {
    id, type, title: (style === 'apa' ? apaTitles[id] : undefined) ?? source?.title ?? data.title,
    language: data.language.code === 'ara' ? 'ar' : 'en',
    URL: new URL(data.access.localPdf?.sourceUrl ?? data.source).href,
    author: authors.length && !omitMlaAuthor ? authors : undefined,
    translator: source?.translators?.map(personalName),
    editor: source?.editors?.map(personalName),
    issued: issuedDate(data.publication, type),
    'original-date': source?.originalYear ? { 'date-parts': [[source.originalYear]] } : undefined,
    edition: source?.edition,
    genre: source?.genre,
    number: source?.number,
    publisher: includePublisher ? publisher : undefined,
    'container-title': style !== 'apa' || (type === 'webpage' && !sameSite) ? site : undefined,
  };
  const check = source?.check || !item.issued || !data.creator || data.language.code === 'ara'
    || Boolean(data.edition && !source?.edition && data.identifiers.gutenberg);
  return { item, check: Boolean(check) };
}
