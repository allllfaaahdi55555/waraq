import type { CollectionEntry } from 'astro:content';
import { normalizeSearch } from './catalogue';

type Resource = CollectionEntry<'resources'>;
// A few cross-language topic bridges for concepts that the catalogue names in different ways.
const bridges = [
  'climate change|global warming|greenhouse effect|climate action|weather and climate|rain shadows|atmospheric circulation|تغير المناخ|التغير المناخي|الاحتباس الحراري|العمل المناخي',
  'water cycle|rain shadows|monsoon|atmospheric circulation|دورة المياه|ظل المطر|الرياح الموسمية',
  'solar system|exoplanets|planetary orbits|النظام الشمسي|المجموعة الشمسية|الكواكب الخارجية',
  'fractions|fraction number line|الكسور',
  'digital citizenship|cyberbullying|online safety|المواطنة الرقمية|التنمر الإلكتروني|السلامة الرقمية',
  'natural selection|evolutionary biology|الانتخاب الطبيعي|التطور البيولوجي',
].map((row) => row.split('|').map((term) => ` ${normalizeSearch(term)} `));
const stop = new Set('about above across after also and are around before between both can class classroom collection collections common content could course courses describes different each education educational english explore explores find first for from general grade grades guide has have how includes information introduction introduces into its kids learn learners learning lesson lessons library materials more most new offers one online other our over pages part people practice provides reading record resource resources school science set several short shows skills some sources stories student students study support teacher teachers than their them then these they this those through title topics under use used uses very was were what when where which while who why will with work works world would years you your في من الى على عن هذا هذه ذلك التي الذي كما بين بعد قبل خلال عبر حول مع خلال يمكن يتعلم تعلم يقدم دراسة مقدمة مصادر كتاب كتب الدروس الصف الفصول الفصل الاول الثاني الطلاب الطلبة الطالب الطلاب علوم العالم مجموعة العربية المحتوى المعلمين'.split(' '));

function words(value: string) {
  return normalizeSearch(value).match(/\p{L}+/gu)?.map((token) => {
    if (/^[a-z]{5,}ies$/.test(token)) return `${token.slice(0, -3)}y`;
    if (/^[a-z]{5,}s$/.test(token) && !/(ss|us|is|ics)$/.test(token)) return token.slice(0, -1);
    return token;
  }) ?? [];
}
function topicWeight(text: string, phrases: string[]) {
  const normalized = ` ${normalizeSearch(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
  return phrases.some((phrase) => normalized.includes(phrase));
}
function profile(entry: Resource) {
  const { data } = entry;
  const primary = [data.title, ...data.subjectHeadings.map(({ heading }) => heading.split(' -- ')[0])];
  const supporting = [data.description, data.course?.descriptionAr ?? '', data.course?.keywords.en ?? '', data.course?.keywords.ar ?? ''].join(' ');
  const terms = new Map<string, number>();
  const phrases = new Set<string>();
  const relevant = (token: string) => token.length >= 3 && !stop.has(token);
  for (const term of words(supporting).filter(relevant)) terms.set(term, 0.85);
  for (const field of primary) {
    const tokens = words(field);
    for (const [i, token] of tokens.entries()) {
      if (!relevant(token)) continue;
      terms.set(token, 2.5);
      if (tokens[i + 1] && relevant(tokens[i + 1])) phrases.add(`${token} ${tokens[i + 1]}`);
    }
  }
  const topics = bridges.map((group) => topicWeight(primary.join(' '), group) ? 2 : topicWeight(supporting, group) ? 1 : 0);
  return { entry, terms, phrases, topics };
}

type Profile = ReturnType<typeof profile>;
function relevance(a: Profile, b: Profile, rarity: ReadonlyMap<string, number>) {
  const left = a.entry.data, right = b.entry.data;
  const sameSubject = left.subjects.some((subject) => right.subjects.includes(subject));
  const matches = [...a.terms].flatMap(([key, weight]) => {
    const other = b.terms.get(key);
    return other === undefined ? [] : [{ score: Math.min(weight, other) * rarity.get(key)!, anchored: Math.max(weight, other) > 1 }];
  });
  const anchorCount = matches.filter(({ anchored, score }) => anchored && score >= 1).length;
  const lexical = matches.map(({ score }) => score).sort((x, y) => y - x).slice(0, 5).reduce((sum, value) => sum + value, 0);
  const phrase = [...a.phrases].some((value) => b.phrases.has(value));
  const bridge = a.topics.some((weight, i) => weight + b.topics[i] >= 3 && weight && b.topics[i]);
  if (!phrase && !bridge && !(lexical >= 5 && (anchorCount >= 2 || (sameSubject && matches.length >= 3 && anchorCount >= 1)))) return 0;
  const overlap = Math.min(left.grades.max, right.grades.max) - Math.max(left.grades.min, right.grades.min) + 1;
  const formats = [left.format, right.format];
  const complementary = formats[0] !== formats[1] && formats.some((format) => /Interactive|Lesson|Primary-source/.test(format));
  return lexical + (bridge ? 7 : 0) + (phrase ? 5 : 0) + (sameSubject ? 1.1 : 0)
    + (overlap > 0 ? Math.min(overlap, 4) * 0.25 : -1) + (left.language.code === right.language.code ? 0.9 : 0)
    + (complementary ? 0.45 : 0) - (right.access.availabilityNote ? 2.5 : 0);
}

export type ResourceDiscovery = { related: Resource[]; moreByCreator: boolean; subject?: Resource['data']['subjects'][number] };
export function makeResourceDiscovery(entries: Resource[], sourceId?: string) {
  const index = entries.map(profile);
  const counts = new Map<string, number>();
  for (const { terms } of index) for (const key of terms.keys()) counts.set(key, (counts.get(key) ?? 0) + 1);
  const rarity = new Map([...counts].map(([key, count]) => [key, Math.min(2.6, Math.log((entries.length + 1) / (count + 1)))]));
  const available = index.filter(({ entry }) => entry.data.access.kind !== 'abstract-only');
  return index.filter(({ entry }) => !sourceId || entry.id === sourceId).map((source): { resource: Resource; discovery: ResourceDiscovery } => {
    const { entry: resource } = source;
    const related = available.filter(({ entry }) => entry.id !== resource.id).map((peer) => ({ entry: peer.entry, score: relevance(source, peer, rarity) }))
      .filter(({ score }) => score >= 5).sort((a, b) => b.score - a.score || (a.entry.id < b.entry.id ? -1 : 1)).slice(0, 4).map(({ entry }) => entry);
    const author = resource.data.creatorType === 'personal' && resource.data.creator ? normalizeSearch(resource.data.creator) : '';
    const others = available.filter(({ entry }) => entry.id !== resource.id);
    const moreByCreator = Boolean(author) && others.some(({ entry }) => entry.data.creatorType === 'personal' && normalizeSearch(entry.data.creator ?? '') === author);
    const subject = resource.data.subjects.find((value) => others.some(({ entry }) => entry.data.subjects.includes(value)));
    return { resource, discovery: { related, moreByCreator, subject } };
  });
}
