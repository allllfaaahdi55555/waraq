# Waraq · ورق

Waraq is a digital school library for students in grades 5–12, teachers, and other readers. Its English and Arabic interfaces share one catalogue, so readers can change the interface language without losing their place or changing the language of the materials.

[Open Waraq](https://allllfaaahdi55555.github.io/waraq/) · [Browse the catalogue](https://allllfaaahdi55555.github.io/waraq/catalogue/) · [تصفّح الفهرس](https://allllfaaahdi55555.github.io/waraq/ar/catalogue/)

## A look at the catalogue

![Find a resource: the English catalogue shows an Earth search, subject and grade filters, and matching resources.](docs/screenshots/catalogue-en.webp)

The catalogue brings together books, articles, and interactive resources. Readers can narrow a search by subject, grade, or how a resource can be accessed. Each record explains where the material comes from, how to open it, and what is known about its reuse rights.

<details>
<summary>See the Arabic catalogue</summary>

![Browse in Arabic: the same Earth search appears in the right-to-left catalogue.](docs/screenshots/catalogue-ar.webp)

</details>

## Around the library

### Find something to study

![Explore a topic: the Learning Paths page shows suggested sequences of catalogue resources.](docs/screenshots/learning-paths.webp)

The homepage highlights resources and library announcements. [Learning Paths](https://allllfaaahdi55555.github.io/waraq/learning-paths/) put related catalogue items in a suggested order, giving readers a place to start on an unfamiliar topic. The [Courses](https://allllfaaahdi55555.github.io/waraq/courses/) and [Useful Tools](https://allllfaaahdi55555.github.io/waraq/tools/) pages point to lessons and software outside the library.

### Read and save resources

![Read in Waraq: Alice’s Adventures in Wonderland is open in the Reading Room.](docs/screenshots/reading-room.webp)

Most materials open on the provider’s website. Waraq also has an in-browser Reading Room for selected public-domain books and a PDF copy of NASA’s *Earth As Art*. Reading settings include text-to-speech and a reading ruler. In [My Library](https://allllfaaahdi55555.github.io/waraq/my-library/), readers can save resources, organise them into bookshelves, and share a snapshot of a shelf without an account. Saved items stay in the current browser.

### Work with the collection

The catalogue is available as [JSON](https://allllfaaahdi55555.github.io/waraq/exports/catalogue.json) and [CSV](https://allllfaaahdi55555.github.io/waraq/exports/catalogue.csv). Both exports contain records, not copies of the materials. The staff workspace lets users draft catalogue changes, manage announcements and homepage selections, and back up their work. Staff changes stay in the current browser and are not published to the shared site.

## Run Waraq locally

Waraq is built with Astro, TypeScript, and CSS. With Node.js 24 installed, run:

```sh
npm ci
npm run dev
```

`npm run build` generates the static site in `dist/`.

## Publish to GitHub Pages

The [deployment workflow](.github/workflows/deploy.yml) builds the site when changes are pushed to `main`. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions** so Pages uses the generated files rather than the Astro source.

For a different site address, set the `SITE_URL` and `BASE_PATH` repository variables. The **Feedback or reports** and **Ask a librarian** forms use the Formspree endpoints set in `PUBLIC_FEEDBACK_FORM_ENDPOINT` and `PUBLIC_LIBRARIAN_FORM_ENDPOINT`, respectively. Set both variables before deploying a copy of the site.

## Staff demo account

Open [Staff sign-in](https://allllfaaahdi55555.github.io/waraq/staff/sign-in/) (or `/staff/sign-in/` on the local site) and enter the following:

| Field | Value |
| --- | --- |
| Email | `librarian@waraq.org` |
| Passcode | `waraq-staff` |

The demo profile appears as **Jihad Al-Fahdi**. This is a browser-only demo, not a secure staff login. Do not use it for private records.
