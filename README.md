# Waraq — A Digital Library

A bilingual digital library serving students (Grades 5–12), teachers, library staff, and public readers, with a curated catalogue of 141 resources, English and Arabic interfaces, and search and browsing by subject and grade. Most resources open on provider sites (including Hindawi Foundation, Qatar Digital Library, Standard Ebooks, Project Gutenberg, NASA, OpenStax, and Wikisource). The library hosts NASA’s *Earth As Art* PDF alongside an in-browser HTML Reading Room for cleared public-domain classics; the JSON and CSV exports contain catalogue metadata only. The site uses static Astro, strict TypeScript, native CSS, self-hosted IBM Plex and Amiri fonts, and a Three.js + GLSL Living Ebru and curved 3D book gallery hero on the homepage.

## Local development
Requires Node.js 22.12+ (Node 24 recommended) and npm.

```sh
npm ci --no-audit
npm run dev
```

Open **http://localhost:4321/**.

- `npm run build` — generate the static site in `dist/`.
- `npm run preview` — serve the production build locally.

## Deployment target
GitHub Pages, using the included [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) workflow and `dist/` as the Pages artifact. Confirm the repository, owner, and GitHub Pages environment before publishing.

In GitHub **Settings → Secrets and variables → Actions → Variables**, set `SITE_URL=https://OWNER.github.io` and `BASE_PATH=/REPOSITORY/` for a project site (or leave `BASE_PATH=/` for a user site or custom domain), along with the Formspree endpoint variables below. Configuration is in `astro.config.mjs`; all internal links and bundled font URLs support the base path.

## Enable library forms later

Feedback & Suggestions and Ask a Librarian are implemented in English and Arabic, but they cannot receive messages until Formspree is configured. When ready, create a Formspree account, verify `s140257@student.squ.edu.om`, and create two forms. Set that address as the notification recipient for both.

Copy each form’s `https://formspree.io/f/...` URL. Set `PUBLIC_FEEDBACK_FORM_ENDPOINT` to the Feedback URL and `PUBLIC_LIBRARIAN_FORM_ENDPOINT` to the Ask a Librarian URL. Put these in `.env` for local development and supply them to the GitHub Actions build step for GitHub Pages. The endpoint URLs are public; do not put passwords or API keys in these variables.

Once configured, send a sample from each service using non-personal text and an email address you control. Confirm that Formspree records both submissions, the recipient receives both notifications, and replies to the librarian enquiry go to the supplied address.

## Catalogue metadata and MARC21 crosswalk

The schema is in [`src/content.config.ts`](src/content.config.ts). The JSON and CSV exports use the same records; the tags in the JSON alignment map and CSV headers are guides, not serialized [MARC21 Bibliographic](https://www.loc.gov/marc/bibliographic/) fields. **Direct** below means the value corresponds to the named concept, not that Waraq has encoded its indicators, subfields or authority data. **Approximate** means the value is local, less structured, or only conditionally usable in that field.

| Waraq field | MARC21 equivalent | Alignment |
| --- | --- | --- |
| `title` | 245 Title Statement | Direct at field level; the display title is not split into title and subtitle subfields. |
| `creator`, `creatorType`; `contributors` | 100/110 Main Entry—Personal/Corporate Name; 700 Added Entry—Personal Name | Approximate: these are display names, not established access points. 700 applies to named personal contributors, not corporate bodies. |
| `description` | 520 Summary, Etc. | Direct: Waraq’s editorial summary. |
| `publication.place`, `.publisher`, `.year` / `.released`; `edition` | 264 Production, Publication, Distribution, Manufacture, and Copyright Notice; 250 Edition Statement | Publication values correspond to 264 `$a`, `$b` and `$c` when they describe publication of the catalogued resource. A digital release is not the original publication. `edition` is approximate when it contains version notes rather than a formal statement. |
| `language.code`, `language.name` | 008/35–37 Language; 041 Language Code where applicable | The code corresponds to the language concept; MARC encoding depends on the record. The human-readable name is a display label, not a MARC language code. |
| `identifiers.isbn.value` / `.qualifier`; `identifiers.gutenberg` | 020 International Standard Book Number; 035 System Control Number | ISBN and qualifying information correspond to 020 `$a` and `$q` when applicable. 035 is only an approximate equivalent for the provider’s eBook number; Waraq does not encode a system control number with an agency identifier. |
| `subjectHeadings`; `ddc.notation` | 600/610/650/651 Subject Added Entry—Personal Name/Corporate Name/Topical Term/Geographic Name; 082 Dewey Decimal Classification Number | Recorded headings retain their tags but are not structured access points. The cited Dewey notation corresponds to 082 `$a`; `ddc.sourceEdition` describes the resource edition cited, not the DDC scheme edition in 082 `$2`. |
| `rights`, `rightsUrl`; `source`, access URLs and local PDF path | 540 Terms Governing Use and Reproduction Note; 856 Electronic Location and Access | Approximate at the record level: the rights note and its link describe terms; the 856 equivalents describe destinations. The downloads list is not a single 856 field, and a local path is relative to Waraq’s site. |
| `format` (resource type) | No direct equivalent | Waraq categories such as eBook, textbook, article and simulation mix aspects that MARC21 describes separately, for example in 336 Content Type and 655 Index Term—Genre/Form. |
| `access.downloads[].format` (file format) | 347 Digital File Characteristics `$b` (Encoding format) | Corresponds conceptually when the actual encoding is known, such as PDF or EPUB. This is not the resource type. HTML describes a web document, not every Read Online destination. |
| `access.kind` and derived actions (access method) | No direct equivalent; related to 856 | Read Online, View PDF, Download, External Resource and Abstract Only say what a visitor can do. They are not file formats or MARC codes. |

Waraq subjects (`subjects`) and grade ranges are editorial browse labels, not recorded subject headings or Dewey numbers. Dewey is shown only when supported by a cited source; its plain-language topic is Waraq’s explanation. Unknown values are not inferred. See `/policies/#collection` and `/ar/policies/#collection` for reader-facing explanations.

## My Library

Personal saves, bookshelf order and recent visits are stored separately from staff drafts. Use [`src/lib/personal-library-store.ts`](src/lib/personal-library-store.ts) to read or update the versioned data; saved values are public catalogue IDs, not copies of records. Shared links are snapshots of ordered IDs in the URL fragment. They work without a server or account but do not update when the original bookshelf changes. JSON import replaces the current library after confirmation.

## Accessibility and reading tools

Every non-reader page includes a global **Reading & narration** dock (`Alt+R`) alongside the **Reading settings** dialog and **Quick jump** palette (`Alt+K`):

- **Read entire page**, **Click text to read** (using `caretPositionFromPoint` and `Intl.Segmenter`), and **Read selection** (floating pill on text highlight).
- **Dual-layer highlighting** via the CSS Custom Highlight API (`::highlight(waraq-reading)` and `::highlight(waraq-reading-word)`), auto-scrolling, speed control, and persisted EN/AR voice preferences.
- **Reading ruler** with Band and Focus Mask modes controlled by pointer, touch, or `Alt+ArrowUp`/`Alt+ArrowDown`.

## Managing the library

Sign in at `/staff/sign-in/` (or `/ar/staff/sign-in/`) with the browser-local demonstration librarian account (`librarian@waraq.org` / `waraq-staff`) to open `/staff/` or `/ar/staff/`. Sessions are stored in IndexedDB (`waraq-library`) and synchronized across tabs via `BroadcastChannel`; there is no remote authentication server.

Use `/staff/` or `/ar/staff/` to manage catalogue records, Useful Tools, announcements (including featured slides for the homepage carousel), homepage selections, and Learning Path steps. Changes take effect throughout the library in the current browser profile. Other visitors still see the bundled collection. **Activate** and **Disable** control announcement visibility; scheduled and expiry dates follow UTC, with expiry inclusive. Without JavaScript or browser storage, readers still have the bundled site and its static metadata exports.

`src/lib/library-database.ts` stores staff changes in versioned IndexedDB. Each store imports its previous data once. Older drafts remain inactive until saved or activated. **Backup and recovery** exports complete backups with a SHA-256 integrity checksum and `exportedAt` timestamp, verifies checksums on import, saves a pre-restore safety snapshot so the most recent restore can be undone in one click, and skips existing records and conflicts.

**Download reviewed records** produces a versioned handoff, not a backup or a publication action. Catalogue entries use public field names; additions must have the required publication, access, and rights details, and corrections are merge candidates keyed by the existing ID. Review changes against the current record and retain fields the editor does not manage, including cover provenance, course details, and local file rights. Reconcile nested changes such as date precision and source/download entries rather than replacing them wholesale. Tools and announcements use their public record shapes and stable IDs. Check sources, links, image rights and dates, then apply approved records to the existing datasets. The export leaves out unreviewed or ambiguous records and announcements still marked Draft.

## Catalogue discovery and ISBN lookup

`src/lib/related-resources.ts` ranks the existing catalogue at static generation. Topic phrases and rare shared terms make a resource eligible; grade overlap, language, format and recorded access then refine the rank. Broad subjects alone do not qualify a match.

In the staff catalogue editor, **Look up ISBN** requests an Open Library edition and, when necessary, its named author records. Compare the returned fields before applying them. The draft keeps the exact source URLs and retrieval dates. Review the suggestions before exporting a publication handoff. If the API is unavailable from the browser, use the Open Library link or enter the metadata manually.

## Resource citations

Resource pages render references with citeproc-js at build time. The [CSL styles](https://github.com/citation-style-language/styles/tree/aa3089d81287d35b37028a94de0a7808dd0cf87a) and [English locale](https://github.com/citation-style-language/locales/tree/2a7d750cb8b1d01ad838b42a2309d58a4d695c1b) in `src/assets/csl/` retain their credits and CC BY-SA 3.0 notices. Citation-only mappings live in `src/lib/citation-metadata.ts`; they do not change catalogue records or exports.

## Maintenance

See the [preservation and recovery guide](docs/preservation.md) for what to back up, how to restore the project, and how to review links and hand over maintenance.

## Assets
The original SVG at `public/assets/waraq-logo.svg` is shared by the header, footer, favicon, and inline splash. `scratchpad/` is preserved and not published. Font OFL licenses (`IBM Plex Sans`, `IBM Plex Sans Arabic`, `IBM Plex Serif`, and `Amiri`) are retained beside the font files in `src/assets/fonts/`.

Photo reference for `public/assets/photos/` (no generative AI images; local crops/files with metadata in `src/data/service-media.ts`):

- `library-reading-area-*`: [Modern library reading area](https://unsplash.com/photos/books-on-shelves-in-a-modern-library-reading-area-kmVR1xWdSxs) — Leo Okuyama (Unsplash License).
- `about-book-stack.webp`: [Pile of books](https://unsplash.com/photos/pile-of-assorted-title-books-xY55bL5mZAM) — Daria Nepriakhina (Unsplash License).
- `about-open-books.webp`: [Open books](https://unsplash.com/photos/open-book-lot-Oaqk7qqNh_c) — Patrick Tomasso (Unsplash License).
- `service-ask-librarian.webp`: [The Portico Library Reading Room](https://commons.wikimedia.org/wiki/File:The_Portico_Library_Reading_Room.jpg) — Wikimedia Commons (CC0 1.0).
- `service-feedback.webp`: [The John Rylands Library Reading Room Enclosure](https://commons.wikimedia.org/wiki/File:The_John_Rylands_Library_Reading_Room_Enclosure.jpg) — Wikimedia Commons (CC0 1.0).
- `service-courses.webp`: [Big globe, Nottebohm Library](https://commons.wikimedia.org/wiki/File:Big_globe_notenbohm_library.jpg) — Hendrik Conscience Heritage Library via Wikimedia Commons (CC BY-SA 4.0).
- `service-tools.webp`: [Planispheric Astrolabe](https://commons.wikimedia.org/wiki/File:Planispheric_Astrolabe_MET_DP170383.jpg) — The Metropolitan Museum of Art Open Access (CC0 1.0).
- `service-staff.webp`: [Stockholm Public Library stacks](https://commons.wikimedia.org/wiki/File:Stockholm_Public_Library_stacks.jpg) — Wikimedia Commons (CC0 1.0).
- `announcement-reading.webp`: [LOC Main Reading Room](https://commons.wikimedia.org/wiki/File:LOC_Main_Reading_Room_Highsmith.jpg) — Library of Congress / Carol M. Highsmith Archive (Public Domain).
- `announcement-learning.webp`: [Reading room of Central library, IITD](https://commons.wikimedia.org/wiki/File:Reading_room_of_Central_library_iitd.jpg) — Wikimedia Commons (CC0 1.0).
