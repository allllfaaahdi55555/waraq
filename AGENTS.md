# Waraq

## Working rules — highest priority
- Code only. The user handles all testing and validation.
- Do not run tests, builds, typechecks, linting, audits, browser checks, screenshots, link checks, or other validation commands. Do not add tests or validation tooling. Only do these when explicitly requested by the user.
- Read only what implementation requires; make focused changes. Avoid unrelated refactors, speculative infrastructure, and unnecessary documentation. Keep reports brief; never claim unperformed checks passed.
- Leave existing development servers running. Do not start or restart them unless asked.

## Stack & structure
- Static Astro, strict TypeScript, native CSS, npm; GitHub Pages compatible. No React, Tailwind, component kits, backend, runtime services, or unnecessary dependencies.
- `src/content.config.ts`: schema/file loader; `src/data/resources.json`: 30 resources; preserve existing records and provenance.
- `src/pages/`: thin routes; `src/views/`: shared page implementations; `src/layouts/Layout.astro`: shell and metadata; `src/components/`: shared UI; `src/styles/global.css`: tokens/responsive styles.
- Client JS stays limited to splash, catalogue search/filter/sort, cover fallback/visible-image priority, language-link URL synchronization, and theme preference. No hydration. Use `import.meta.env.BASE_URL` for assets and localization helpers for page URLs.

## Catalogue & access
- Share `ResourceCard.astro`, one normalized search index, and one filtering pipeline. Combine fields/filters with AND; grade ranges overlap. Preserve URL/history restoration, legacy access parameters, and complete no-JS catalogue.
- Results use an H2 above H3 resource titles and one debounced polite status for count/sort/grade corrections. Typing retains focus; submit/reset focus the result heading without duplicate announcements. Chip removal keeps neighboring focus. Native details own their expanded state. Keep card covers decorative; detail covers have edition-aware alternatives. PDF accessibility still depends on the browser and original file.
- Static `/exports/catalogue.json` and `/exports/catalogue.csv` endpoints share `src/lib/catalogue-export.ts` and the validated collection. Export every record, not filtered results; retain unknowns, provenance, separate cover metadata and MARC21-alignment qualifications. CSV quotes every cell, preserves lists as JSON, uses UTF-8/BOM and CRLF, and prefixes potential spreadsheet formulas with an apostrophe. JSON preserves original values; CSV is not a lossless backup.
- Advanced subjects search recorded headings, not editorial browse labels. Identifiers/DDC search resource metadata, never cover editions. Unknown creators/years sort last in either direction.
- `src/lib/access.ts` owns supported actions: Read Online, View PDF, Download, External Resource, Abstract Only. Never guess availability from format or offer fake downloads.
- Only local full text: unmodified NASA Earth As Art PDF, with original credits and source/rights provenance. Keep native reader and direct-open/download fallbacks. External PDFs stay publisher-hosted; no embedding or additional rehosting without clearance.

## Metadata & rights
- Policies distinguish implemented local-file/metadata exports from proposed Git, backups, recovery and periodic link reviews. `support@waraq.com` is a proposed, unverified mailbox, not an operational support channel; retain teacher/librarian reporting guidance and do not imply submissions or response guarantees.
- Never invent authors, dates, identifiers, DDC, licenses, availability, or grade endorsements. Unknowns remain null/absent; preserve source URLs, dates, qualifications, and verification gaps. Bibliography describes the linked resource, not its cover edition.
- Preserve MARC21-aligned fields, qualified ISBNs, cited DDC notation, and publication-date precision; Gutenberg dates are digital releases. This is not full MARC21 compliance. Subjects, summaries, and suggested grades are editorial.
- Retain US-only public-domain cautions, OpenStax licensing conflicts, mixed-rights LoC notices, and archived CDC medical limitations. Text rights do not establish artwork rights. No OpenStax covers or uncleared artwork; retain cover credits/reference-edition distinctions and typographic fallbacks.

## Localization
- English remains the default with unchanged URLs; Arabic mirrors pages under `/ar/`. Use Astro i18n configuration, shared views, `src/i18n/ui.ts` for typed interface strings/URL helpers, and `src/i18n/pages.ts` for About/policy copy. Never duplicate datasets or page implementations.
- Select language from the route, set `lang`/`dir`, and preserve the current route, query parameters and fragment when switching. Resource filter values stay canonical across languages; catalogue URL changes notify language links.
- Translate interface/editorial labels only. Keep original titles, bibliographic values, identifiers, DDC, descriptions, rights and source notes intact in English with explicit language/direction markup and an Arabic notice. Do not imply that resources are translated.

## Writing style — all current and future content
- Use natural, straightforward English and Arabic with familiar, precise vocabulary and simple syntax. Arabic must read naturally, not as a literal or overly formal translation. Avoid excessive qualifications and unnecessarily formal wording.
- Write connected sentences that develop ideas clearly, with naturally varied lengths. Avoid disconnected fragments and predictable patterns; use transitions only when they clarify a relationship.
- No promotional language, catchy slogans, dramatic claims, artificial enthusiasm, or generic AI formulas such as “More than just a library.”
- Explain what readers can do, what resources contain, and what happens next. Omit copy that repeats an obvious control or describes implementation. Put operational details in the relevant policy or maintainer documentation; keep access, privacy, and reuse limits where users need them.
- Revise only text that conflicts with these standards. Keep good copy unchanged and preserve facts, bibliographic records, citations, rights statements, and policy meaning.

## Design & assets
- Serve Grades 5–12.
- Preserve the restrained editorial layout, square corners, generous whitespace, faint dividers, and responsive thresholds (56rem/36rem). Use semantic color tokens for light/dark surfaces, forms, covers and splash. Theme follows the system until a manual `waraq-theme` localStorage choice; `ThemeScript.astro` applies it in the head before paint. Keep action-based sun/moon labels, storage-failure handling and reduced-motion support.
- Use `@lucide/astro` for compile-time SVG icons, not runtime icon libraries or Unicode arrows. Shared utility controls preserve EN / عربي URL state; a subtle divider separates utilities from navigation. Keep native selects/details, custom chevrons, visible `:focus-visible` outlines, and 160ms progressive-enhancement transitions.
- English/LTR and Arabic/RTL use logical CSS and isolated Latin metadata. Self-host IBM Plex Sans and IBM Plex Sans Arabic (Arabic subset, weights 400/500 from Fontsource) with their OFL notices in `src/assets/fonts/`. Treat ورق as feminine when referring to the library.
- Cover images stay on authorized providers with normal browser caching and intrinsic dimensions. Use Open Library’s medium/large variants on small screens and preconnect to its cover host. Covers start lazy; only initially visible images are promoted to eager/high priority. No service workers, cover preloading or unauthorized rehosting.
- Preserve `public/assets/waraq-logo.svg` geometry and dot positions, including the inline splash. Homepage splash: 1.6 seconds, repeats on refresh, skips reduced motion/back-forward restoration, dismisses on interaction, never locks scroll/focus; no session storage.
- Preserve `scratchpad/` untouched. Keep documentation to `AGENTS.md` and `README.md`.
