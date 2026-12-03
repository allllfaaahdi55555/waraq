function buildCatalogueLayers() {
  const geometry = window.catalogueGeometry;
  const stage = { x: 435, y: 96, scale: 1.065, height: 824 };
  const select = (selector) => document.querySelector(selector);
  const card = select('.catalogue');
  Object.assign(card.style, { left: `${stage.x}px`, top: `${stage.y}px`, width: `${1280 * stage.scale}px`, height: `${stage.height * stage.scale}px` });

  function fragment(parent, rect, scale, className = '') {
    const layer = document.createElement('div');
    layer.className = `plate-piece ${className}`;
    Object.assign(layer.style, {
      width: `${rect.width * scale}px`, height: `${rect.height * scale}px`,
      backgroundSize: `${1280 * scale}px ${860 * scale}px`,
      backgroundPosition: `${-rect.x * scale}px ${-rect.y * scale}px`,
    });
    parent.append(layer);
    return layer;
  }

  const coordinates = (rect, screen = false) => ({
    x: rect.x * stage.scale + (screen ? stage.x : 0),
    y: rect.y * stage.scale + (screen ? stage.y : 0),
  });

  function insert(parent, rect, className) {
    const node = fragment(parent, rect, stage.scale, className);
    const {x, y} = coordinates(rect);
    Object.assign(node.style, {left: `${x}px`, top: `${y}px`});
    return node;
  }

  function buildInterface() {
    const head = select('.interface-head');
    const result = select('.interface-results');
    const { search: s, headerEnd: end, count } = geometry;
    const regions = [
      { x: 0, y: 0, width: 1280, height: s.y },
      { x: 0, y: s.y, width: s.x, height: s.height },
      { x: s.x + s.width, y: s.y, width: 1280 - s.x - s.width, height: s.height },
      { x: 0, y: s.y + s.height, width: 1280, height: end - s.y - s.height },
    ];
    regions.forEach((rect) => insert(head, rect));
    const search = insert(head, s, 'real-query');
    const well = insert(head, s, 'query-well');
    Object.assign(well.style, {backgroundImage: 'none', border: '1px solid #a5ad9f', backgroundColor: '#fffdf7'});
    head.insertBefore(well, search);
    const firstRow = geometry.cards[0].title.y - 14;
    const secondRow = geometry.cards[2].title.y - 14;
    const heading = insert(result, {x: 0, y: end, width: 1280, height: firstRow - end}, 'result-heading');
    const mask = document.createElement('div');
    Object.assign(mask.style, {position: 'absolute', background: 'var(--surface)',
      left: `${(count.x - 1) * stage.scale}px`, top: `${(count.y - end - 1) * stage.scale}px`,
      width: `${(count.width + 2) * stage.scale}px`, height: `${(count.height + 2) * stage.scale}px`});
    heading.append(mask);
    insert(result, count, 'result-count');
    [firstRow, secondRow].forEach((y, index) => insert(result, {x: 0, y, width: 1280,
      height: (index ? stage.height : secondRow) - y}, 'result-row'));
    return search;
  }

  function buildFeatures() {
    const host = select('.feature-pieces');
    const items = [];
    const add = (rect, x, y, scale, at) => {
      const node = fragment(host, rect, stage.scale);
      const {x: fromX, y: fromY} = coordinates(rect, true);
      const mask = insert(select('.interface-results'), rect, 'feature-source-mask');
      Object.assign(mask.style, {backgroundImage: 'none', backgroundColor: 'var(--surface)'});
      items.push({node, fromX, fromY, x, y, scale: scale / stage.scale, at});
    };
    add(geometry.count, 131, 265, 1.68, .12);
    ['Earth As Art', 'Earth at Night'].forEach((name, i) => {
      const item = geometry.cards.find((entry) => entry.name === name);
      const left = 166 + i * 865;
      const textX = left + 205;
      add(item.cover, left, 477, 2.15, .00 + i * .06);
      add(item.title, textX, 477, 2.72, .08 + i * .06);
      item.metadata.forEach((line, lineIndex) => {
        const y = 561 + (line.y - item.metadata[0].y) * 1.86;
        add(line, textX, y, 1.77, .16 + i * .06 + lineIndex * .025);
      });
    });
    return items;
  }

  const search = buildInterface();
  const rect = geometry.search;
  return { search, target: { ...coordinates(rect, true), width: rect.width * stage.scale,
    height: rect.height * stage.scale, paddingLeft: rect.padding * stage.scale, fontScale: 16 * stage.scale / 25 },
    featureItems: buildFeatures() };
}
