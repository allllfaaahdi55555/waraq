# Waraq preservation and recovery

This is a manual procedure for the school’s designated librarian or maintainer. It is not a record of completed backups, recovery drills or link reviews. GitHub Pages is the intended host; confirm ownership and deployment arrangements at handover.

## What to keep

- Preserve `src/` in full, including the original `src/data/resources.json`, schema, routes, export code, translations, fonts and license notices. Keep `public/` in full, including the logo, local photos and the unmodified `public/assets/reading/earth-as-art.pdf` with its recorded source, rights and credits.
- Keep `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, the project docs, and any deployment workflow when one exists. Save school-owned assignment and rights evidence separately if needed; do not publish `scratchpad/` or private material. Store credentials separately through the school’s approved process, not in the archive or Git.
- JSON and CSV exports are useful catalogue snapshots. They contain metadata, not books, documents or artwork, and cannot restore the project. Provider-hosted resources and cover images are linked, not preserved by Waraq. Do not copy them without clearance. `node_modules/`, `dist/` and `.astro/` are reproducible and need not be backed up.

## Keep history and backups separate

- **Git history** records committed changes and helps recover a known version or individual file. It does not protect uncommitted work or survive loss of the only copy.
- **A remote GitHub repository** holds pushed commits and can supply the source for GitHub Pages. It does not hold unpushed changes or local-only files and can be lost through deletion or loss of access. A Pages deployment is not the source repository.
- **Independent backups** are dated, complete copies kept outside the live project and remote repository. They must remain recoverable if the primary computer or GitHub account is unavailable.

## Make a backup

1. Copy the project inputs above into a staging folder, including hidden configuration files and current local edits. If Git is in use, include the hidden `.git/` directory from the primary working copy to preserve local history after checking that it contains no credentials or restricted material. Exclude generated folders, logs, credentials and unrelated files. Add a short note with the date, known-good commit if any, Node version and any required non-secret `SITE_URL` and `BASE_PATH` settings.
2. Make a dated ZIP, such as `waraq-YYYY-MM-DD.zip`. Open it and check that the catalogue, lockfile, local PDF, images and rights information are inside. Record its SHA-256 checksum (on Windows, `Get-FileHash waraq-YYYY-MM-DD.zip`) and compare it after copying.
3. Keep one copy on a school-controlled offline drive and one off-site in school-approved restricted storage independent of GitHub. Do not use a synced mirror as the only backup. Record the date and storage locations in the school’s maintenance log. Keep the two latest copies and the last term-end copy; replace old copies only after verifying the new ones.

**Suggested schedule:** Back up before significant edits or publishing, monthly when the site changes, and at term end. Do a trial restore once a school year and at handover. Review reported links when received and schedule a termly pass through the catalogue, prioritizing frequently used, previously flagged and classroom-critical resources.

## Recovery checklist

- [ ] Select a known-good archive and verify its checksum against the recorded value. Extract into a **new** folder on the replacement computer; leave the original project and published site untouched.
- [ ] Check for `src/data/resources.json`, `package-lock.json`, `public/` and the local NASA PDF. Install the supported Node.js version in `README.md`, then run `npm ci --no-audit` in the restored folder.
- [ ] Run `npm run dev` and open the local address printed in the terminal. If another instance is running, use a different port, for example `npm run dev -- --port 4322`. Inspect the homepage, English and Arabic catalogue, a resource page, both metadata exports and the local PDF reader. Check that the exports include the frozen collection, not just a filtered result. If reviewing a release, use the intended Pages base path and check the generated site locally before publishing.
- [ ] Record the archive date, restore date, what worked and any gaps. Publish only after review by an authorized maintainer. Keep the last working release available for rollback.

**Accidental change:** Save a copy of the current work first. Compare the affected file with a known-good Git revision or a separately extracted archive. Restore only the affected file or lines and keep unrelated edits; if the mistake was published, publish the reviewed correction rather than rewriting shared Git history.

## Review links and hand over

Open the recorded provider page, reading link, file or rights notice as applicable. Check that it leads to the intended item and that the advertised action works; a landing page alone does not prove an activity runs. Record the resource ID, URL, date, outcome and evidence. Distinguish moved content, sign-in requirements and security challenges from confirmed broken links. Before replacing a URL, confirm the official destination, item or edition, access and rights. Keep relevant provenance and do not add filler or make unsupported claims.

At handover, show the incoming librarian or maintainer where the source and copies are kept, who can edit and publish, and how to receive reports without student details. Confirm school-controlled repository and hosting access if configured, transfer access through approved channels, and show one link review and one restore. Note open rights or access issues and the next review dates. Record which steps were actually completed.
