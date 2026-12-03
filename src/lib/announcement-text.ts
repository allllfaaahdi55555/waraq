// A small plain-text format. Tokens never represent raw HTML or URL attributes.
export type InlineText = { kind: 'text' | 'strong' | 'em'; text: string };
export type TextBlock = { kind: 'paragraph' | 'heading'; text: InlineText[] } | { kind: 'list'; items: InlineText[][] };

function inline(value: string): InlineText[] {
  return value.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).filter(Boolean).map((text) => {
    if (/^\*\*[^*]+\*\*$/.test(text)) return { kind: 'strong', text: text.slice(2, -2) };
    if (/^\*[^*]+\*$/.test(text)) return { kind: 'em', text: text.slice(1, -1) };
    return { kind: 'text', text };
  });
}

export function announcementBlocks(body: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  let paragraph: string[] = [];
  let items: InlineText[][] = [];
  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ kind: 'paragraph', text: inline(paragraph.join(' ')) });
    paragraph = [];
  };
  const flushList = () => {
    if (items.length) blocks.push({ kind: 'list', items });
    items = [];
  };
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { flushParagraph(); flushList(); }
    else if (line.startsWith('- ')) { flushParagraph(); items.push(inline(line.slice(2))); }
    else {
      flushList();
      if (line.startsWith('## ')) { flushParagraph(); blocks.push({ kind: 'heading', text: inline(line.slice(3)) }); }
      else paragraph.push(line);
    }
  }
  flushParagraph(); flushList();
  return blocks;
}
