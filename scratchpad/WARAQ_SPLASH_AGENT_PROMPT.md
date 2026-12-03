# Waraq — Micro-sprint: Logo splash

Implement the attached Waraq splash concept in the existing Astro website, then stop. This is a focused motion task, not the next catalogue sprint.

## Source of truth
- The approved black SVG is already in `/scratchpad`. Inspect it and preserve **every original path**, especially `qaf-outline`, `qaf-inner-bowl`, `qaf-dot-left`, `qaf-dot-right`, `waw-bowl-and-tail`, `middle-page`, `upper-page-and-spine`. Do **not** reconstruct it with CSS, convert it to an image, or alter dot positions.
- The standalone `Waraq-Splash-Preview.html` demonstrates the intended staggered reveal, and `Waraq-Animated-Mark.svg` provides CSS keyframes with the original paths.
- Follow the existing site's white/ink, square-corner, quiet editorial style. Avoid a spinner, progress percentage, background gradients, decorative patterns, bounces, or sound.

## Implement
1. Promote the original SVG from scratchpad into a sensibly named file under `public/assets/`. Use it as the site's real header logo at a sensible size. Keep a copy of the source unchanged.
2. Create a **single lightweight Astro splash component** containing an inline copy of the original SVG's semantic path groups and native CSS animations. Bring in the preview's choreography, not its surrounding demonstration UI.
3. Show the full-screen white-background introduction **once per tab/session** on initial entry, with English `WARAQ` and `A digital school library` beneath the logo. Time roughly 1.4–1.7 seconds maximum, including exit. Skip it on ordinary navigation and refresh; it must never reappear unexpectedly.
4. Respect `prefers-reduced-motion`: skip the splash entirely. If storage is unavailable, default to no blocking splash.
5. Avoid a white flash before content, scroll jumps, focus traps, or permanently blocking overlays. Remove the overlay from interaction after exit. The rest of the website should remain unchanged.
6. No dependencies, JS animation libraries, framework hydration, fake loading logic, tests, lint runs, or unrelated refactors. Minimal CSS and a few lines of browser JS only. Do not add separate documentation; only update `AGENTS.md` if necessary to describe a new architectural convention.
7. Run the existing dev server and provide the URL so I can inspect the actual transition manually. Report only the changes and noteworthy tradeoffs.

**Quality bar:** The original calligraphy is the hero. Letter bodies resolve, three ascending page forms unfold, and the two slanted dots land accurately. Motion feels composed, not flashy. Code stays small.
