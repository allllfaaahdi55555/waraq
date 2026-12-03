export type ReadingUnit = {
  text: string;
  lang: string;
  range: Range;
  block: HTMLElement;
  wordRange: (charIndex: number, charLength?: number) => Range | undefined;
};

type Run = { lang: string; text: string; nodes: { node: Text; start: number }[] };

const BLOCK_SELECTOR = 'h1, h2, h3, h4, p, li, dt, dd, blockquote, figcaption';
const SKIP_SELECTOR = '[hidden], [aria-hidden="true"], .visually-hidden, nav, dialog, script, style, .reading-tools, .accessibility-dock, .selection-speak-pill, .reading-ruler-layer, template';

function isReadableBlock(el: HTMLElement, root: HTMLElement): boolean {
  if (el.closest(SKIP_SELECTOR)) return false;
  if (el.closest('form') && !el.closest('fieldset > legend, .page-intro')) return false;
  const style = getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  // Avoid duplicating outer containers that hold inner readable blocks (e.g. <li><p>...</p></li>)
  const nested = el.querySelector(BLOCK_SELECTOR);
  if (nested && root.contains(nested)) return false;
  return Boolean(el.textContent?.trim());
}

export function pageReadingBlocks(root: HTMLElement): HTMLElement[] {
  const candidates = [...root.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)];
  return candidates.filter((el) => isReadableBlock(el, root));
}

function textRuns(block: HTMLElement): Run[] {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest(SKIP_SELECTOR)
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  const runs: Run[] = [];
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const lang = node.parentElement?.closest<HTMLElement>('[lang]')?.lang || document.documentElement.lang || 'en';
    let run = runs.at(-1);
    if (!run || (run.lang !== lang && node.data.trim())) {
      run = { lang, text: '', nodes: [] };
      runs.push(run);
    }
    run.nodes.push({ node, start: run.text.length });
    run.text += node.data;
  }
  return runs;
}

function sentences(text: string, lang: string) {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(text));
  }
  return Array.from(text.matchAll(/[^.!?؟…]+[.!?؟…]*|[.!?؟…]+/gu), (match) => ({
    segment: match[0],
    index: match.index!,
  }));
}

function rangeFor(run: Run, start: number, end: number): Range | undefined {
  if (end <= start) return undefined;
  const first = run.nodes.find(({ node, start: offset }) => start < offset + node.length);
  const last = run.nodes.find(({ node, start: offset }) => end <= offset + node.length);
  if (!first || !last) return undefined;
  const range = document.createRange();
  range.setStart(first.node, Math.max(0, start - first.start));
  range.setEnd(last.node, Math.max(0, Math.min(last.node.length, end - last.start)));
  return range;
}

function buildUnitsForRun(run: Run, block: HTMLElement): ReadingUnit[] {
  return sentences(run.text, run.lang).flatMap(({ segment, index }) => {
    const trimmed = segment.trim();
    if (!trimmed) return [];
    const sentStart = index + segment.length - segment.trimStart().length;
    const sentEnd = sentStart + trimmed.length;
    const sentRange = rangeFor(run, sentStart, sentEnd);
    if (!sentRange) return [];

    // Keep utterances under ~220 chars for speech engines that truncate long requests.
    const chunks = trimmed.match(/.{1,220}(?=\s|$)|\S+/gu) ?? [trimmed];
    let searchFrom = sentStart;
    return chunks
      .map((rawChunk) => {
        const chunkText = rawChunk.trim();
        if (!chunkText) return null;
        const foundAt = run.text.indexOf(chunkText, searchFrom);
        const chunkStart = foundAt >= 0 ? foundAt : searchFrom;
        const chunkEnd = chunkStart + chunkText.length;
        searchFrom = chunkEnd;
        const chunkRange = rangeFor(run, chunkStart, chunkEnd) ?? sentRange;
        return {
          text: chunkText,
          lang: run.lang,
          range: chunkRange,
          block,
          wordRange(charIndex: number, charLength?: number) {
            if (charIndex < 0 || charIndex >= chunkText.length) return undefined;
            let len = charLength ?? 0;
            if (len <= 0) {
              const tail = chunkText.slice(charIndex);
              const match = tail.match(/^\S+/u);
              len = match ? match[0].length : 1;
            }
            const wordStart = chunkStart + charIndex;
            const wordEnd = Math.min(chunkEnd, wordStart + len);
            return rangeFor(run, wordStart, wordEnd);
          },
        } satisfies ReadingUnit;
      })
      .filter((item): item is ReadingUnit => item !== null);
  });
}

export function readingUnits(blocks: HTMLElement[]): ReadingUnit[] {
  return blocks.flatMap((block) => textRuns(block).flatMap((run) => buildUnitsForRun(run, block)));
}

function caretNodeAt(x: number, y: number): { node: Node; offset: number } | undefined {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  if (typeof doc.caretPositionFromPoint === 'function') {
    const pos = doc.caretPositionFromPoint(x, y);
    if (pos) return { node: pos.offsetNode, offset: pos.offset };
  }
  if (typeof doc.caretRangeFromPoint === 'function') {
    const range = doc.caretRangeFromPoint(x, y);
    if (range) return { node: range.startContainer, offset: range.startOffset };
  }
  return undefined;
}

export function sentenceAtPoint(
  x: number,
  y: number,
  root: HTMLElement,
): { units: ReadingUnit[]; index: number } | undefined {
  const target = document.elementFromPoint(x, y) as HTMLElement | null;
  if (!target || !root.contains(target) || target.closest(SKIP_SELECTOR)) return undefined;

  const blocks = pageReadingBlocks(root);
  const units = readingUnits(blocks);
  if (!units.length) return undefined;

  const caret = caretNodeAt(x, y);
  if (caret && caret.node.nodeType === Node.TEXT_NODE) {
    const exactIndex = units.findIndex((unit) => {
      try {
        return unit.range.isPointInRange(caret.node, caret.offset);
      } catch {
        return false;
      }
    });
    if (exactIndex >= 0) return { units, index: exactIndex };
  }

  const clickedBlock = target.closest<HTMLElement>(BLOCK_SELECTOR);
  if (clickedBlock) {
    const blockIndex = units.findIndex((unit) => unit.block === clickedBlock || clickedBlock.contains(unit.block));
    if (blockIndex >= 0) return { units, index: blockIndex };
  }

  return undefined;
}

export function selectionUnits(selection: Selection, root: HTMLElement): ReadingUnit[] {
  if (!selection.rangeCount || selection.isCollapsed) return [];
  const selRange = selection.getRangeAt(0);
  const common = selRange.commonAncestorContainer;
  const host = common.nodeType === Node.ELEMENT_NODE ? (common as HTMLElement) : common.parentElement;
  if (!host || !root.contains(host)) return [];

  const text = selection.toString().trim();
  if (!text) return [];

  const lang = host.closest<HTMLElement>('[lang]')?.lang || document.documentElement.lang || 'en';
  const blocks = pageReadingBlocks(root).filter((block) => selRange.intersectsNode(block));
  if (blocks.length) {
    const allUnits = readingUnits(blocks).filter((unit) => {
      try {
        return selRange.intersectsNode(unit.range.commonAncestorContainer) &&
          unit.range.compareBoundaryPoints(Range.END_TO_START, selRange) < 0 &&
          unit.range.compareBoundaryPoints(Range.START_TO_END, selRange) > 0;
      } catch {
        return false;
      }
    });
    if (allUnits.length) return allUnits;
  }

  // Fallback for inline selection outside standard block selectors
  return sentences(text, lang)
    .map(({ segment }) => segment.trim())
    .filter(Boolean)
    .map((segment) => ({
      text: segment,
      lang,
      range: selRange,
      block: host,
      wordRange: () => undefined,
    }));
}

export function highlightReading(sentenceRange?: Range, wordRange?: Range) {
  const api = globalThis as unknown as {
    CSS?: { highlights?: Map<string, unknown> };
    Highlight?: new (range: Range) => unknown;
  };
  if (!api.CSS?.highlights || !api.Highlight) return;
  if (sentenceRange) api.CSS.highlights.set('waraq-reading', new api.Highlight(sentenceRange));
  else api.CSS.highlights.delete('waraq-reading');

  if (wordRange) api.CSS.highlights.set('waraq-reading-word', new api.Highlight(wordRange));
  else api.CSS.highlights.delete('waraq-reading-word');
}
