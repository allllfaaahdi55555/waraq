# Waraq

Waraq is a digital library for students in grades 5–12, teachers, and anyone looking for learning materials. The site is available in English and Arabic. Catalogue records describe resources in their original languages, and switching the interface language does not translate the materials.

Readers can search the catalogue or browse by subject and grade. Each record explains how to access the resource and what is known about its source and reuse rights. Most materials open on the provider’s website. Some public-domain books can be read directly in Waraq, and NASA’s *Earth As Art* is available as a PDF. Learning paths bring related materials together in a suggested order, and the courses and tools pages point readers to other places to study and practise.

Readers can save resources and organise them into bookshelves without creating an account. These saves stay in the current browser unless readers choose to share or export them. The full catalogue is also available as JSON and CSV. These exports contain catalogue records, not copies of the materials.

## Running the site locally

Waraq is built with Astro, TypeScript, and CSS. Use Node.js 24 and npm. Run `npm ci` to install dependencies, then `npm run dev` to start the local site. To generate the static files in `dist/`, run `npm run build`.

## Publishing to GitHub Pages

The [deployment workflow](.github/workflows/deploy.yml) builds and publishes the site when changes are pushed to `main`. In the repository’s **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. Do not use **Deploy from a branch**: the root of `main` contains Astro source, not the generated site.

The workflow defaults to `https://allllfaaahdi55555.github.io/waraq/`. For a different address, set the `SITE_URL` and `BASE_PATH` repository variables. The feedback and librarian forms require the optional `PUBLIC_FEEDBACK_FORM_ENDPOINT` and `PUBLIC_LIBRARIAN_FORM_ENDPOINT` variables before they can receive messages.
