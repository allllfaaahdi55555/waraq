function buildWaraqTimeline() {
  const cue = window.waraqCues;
  const timeline = gsap.timeline({ paused: true });
  const { search, target, featureItems } = buildCatalogueLayers();
  const { fontScale, ...dock } = target;
  const ease = 'power3.inOut';

  function opening() {
    timeline.fromTo('.hero-photo', { clipPath: 'inset(0 0 0 38%)' },
      { clipPath: 'inset(0 0 0 9%)', duration: 1.12, ease: 'power3.out' }, 0)
      .fromTo('.hero-photo img', { x: 80, scale: 1.24 },
        { x: 0, scale: 1.025, duration: 1.72, ease: 'power3.out' }, 0)
      .fromTo('.signature', { x: -18, opacity: 0 },
        { x: 0, opacity: 1, duration: .46, ease: 'power3.out' }, .12)
      .fromTo('.identity h1 .crop > span', { yPercent: 112 },
        { yPercent: 0, duration: .64, ease: 'power4.out', stagger: .09 }, .25)
      .fromTo('.identity p', { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: .42, ease: 'power2.out' }, .87)
      .to('.hero-photo img', { x: 48, scale: 1.09, duration: 1.48, ease: 'power2.inOut' }, cue.shell)
      .to('.identity h1, .identity p', { x: -34, opacity: 0, duration: .31, ease: 'power2.in' }, cue.submit - .10);
  }

  function enquiry() {
    const query = '#query';
    const chars = [...document.querySelectorAll('.query-value span')];
    timeline.fromTo(query, { x: 121, y: 694, opacity: 0, clipPath: 'inset(0 100% 0 0)' },
      { x: 121, y: 675, opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: .53, ease: 'power3.out' }, cue.search)
      .set(chars, { display: 'none' }, 0)
      .set('.prompt', { opacity: 0 }, cue.keys[0])
      .set('.caret', { opacity: 1 }, cue.keys[0]);
    chars.forEach((char, i) => timeline.set(char, { display: 'inline' }, cue.keys[i]));
    const travel = cue.landing - cue.submit;
    timeline.set('.caret', { opacity: 0 }, cue.keys.at(-1) + .26)
      .to('.search-icon', { opacity: 0, duration: .18 }, cue.submit)
      .to(query, { ...dock, boxShadow: '0 0 0 transparent', duration: travel, ease }, cue.submit)
      .to('.query-value', { scale: fontScale, transformOrigin: 'left center', duration: travel, ease }, cue.submit)
      .set(search, { opacity: 1 }, cue.landing)
      .set(query, { opacity: 0 }, cue.landing);
  }

  function catalogue() {
    const settle = 'power3.out';
    timeline.set(search, { opacity: 0 }, 0)
      .fromTo('.catalogue', { x: 440, clipPath: 'inset(0 0 100% 0)' },
        { x: 0, clipPath: 'inset(0 0 45% 0)', duration: .79, ease: 'power2.inOut' }, cue.shell)
      .to('.catalogue', { clipPath: 'inset(0 0 0% 0)', duration: .66, ease: 'power2.inOut' }, cue.results - .11)
      .fromTo('.search-heading .crop > span', { yPercent: 106 },
        { yPercent: 0, duration: .56, stagger: .075, ease: 'power4.out' }, cue.landing + .05)
      .fromTo('.result-heading', { opacity: 0 }, { opacity: 1, duration: .21 }, cue.results - .1)
      .fromTo('.result-count', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, ease: settle }, cue.results)
      .fromTo('.result-row', { y: 27, opacity: 0, clipPath: 'inset(0 0 45% 0)' },
        { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: .44, stagger: .20, ease: settle }, cue.results + .15);
  }

  function focusResults() {
    timeline.set('.feature-source-mask', { opacity: 0 }, 0)
      .set('.feature-source-mask', { opacity: 1 }, cue.feature)
      .fromTo('.feature-ground', { opacity: 0 }, { opacity: 1, duration: .64, ease: 'power2.inOut' }, cue.feature)
      .fromTo('.feature-fields', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .48, ease: 'power3.out' }, cue.feature + .16)
      .fromTo('.feature-rule', { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: .45, ease: 'power3.out' }, cue.feature + .32)
      .fromTo('.feature-panels > div', { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: .48, stagger: .08, ease: 'power2.out' }, cue.feature + .32);
    for (const { node, fromX, fromY, x, y, scale, at } of featureItems) {
      timeline.set(node, { x: fromX, y: fromY, opacity: 0 }, 0)
        .set(node, { opacity: 1 }, cue.feature)
        .to(node, { x, y, scale, duration: .73, ease }, cue.feature + at);
    }
  }

  opening();
  enquiry();
  catalogue();
  focusResults();
  timeline.set({}, {}, cue.duration);
  return timeline;
}
