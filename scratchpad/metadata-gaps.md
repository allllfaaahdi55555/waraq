# Metadata gaps — Sprint 16

## Scope and counts

Workspace-only review of all 30 records in `src/data/resources.json`, their collection schema, resource display and exports. No new web research or site validation was performed. Existing verification dates are preserved; this cleanup is not a new verification of the cited websites.

**30 records have at least one unrecorded or uncertain field when optional catalogue subject headings are included. Of these, 29 have gaps in the requested bibliographic areas; Earth As Art has only the additional subject-heading gap.** These are research/enrichment gaps, not schema failures or reasons to remove resources. Publication places, edition statements, identifiers and classifications may not exist or be appropriate for every web resource; absence is not evidence of verified inapplicability.

| Field | Records with no recorded value |
| --- | ---: |
| `creator` (and therefore `creatorType`) | 2 |
| Both `publication.released` and `publication.year` | 14 |
| `publication.place` | 22 |
| `edition` explicitly null | 16 |
| `identifiers` without a recorded Gutenberg number or qualified ISBN | 20 |
| `ddc` | 21 |
| `language.name` / `language.code` | 0 |
| `subjectHeadings` | 22 |

Additional uncertainty exists inside populated edition and provenance notes. A year-only date is adequate when that is the verified precision: Earth As Art's `publication.year: "2012"` does not need an invented month/day. All 30 records have a publisher/organization, source URL, rights statement, rights URL and original record-review date; this does not prove every populated field has independent verification.

## Interpretation and local corrections

- Unknown creators are not replaced by their access providers in cards or headings. Missing creators now have `creatorType: null`, rather than inheriting a personal-author classification. Existing named creators retain their existing classification.
- Missing bibliographic values use readable English/Arabic interface messages, not `null`, `undefined` or database placeholders. “Creator not recorded” does not claim the provider has never identified one.
- Elementary Algebra remains the title without `2e`. The unsupported “first-edition” wording in the rights/source labels was removed; do not infer a numbered edition from the title or 2017 date.
- Earth at Night now explicitly cites the existing NASA landing page and publisher PDF. Its page author/date remain separate from unverified book authorship/date. No PDF bibliography has been newly researched.
- The schema requires ISO review dates. No review date was advanced for this local cleanup.
- JSON preserves nulls, absent optional values and qualification notes. CSV preserves provenance, uncertainty and availability notes; blanks still collapse null and absence and must not be interpreted as verified unavailability. Neither format assigns a blanket “verified” flag to populated records.

## Evidence boundaries

`source`, `metadataSources`, `rightsUrl`, `verificationNote` and `access.availabilityNote` are the current evidence trail. Read them together. `verifiedOn` is the baseline record-review date; the scoped 2026-11-03 access/licensing revisits remain dated in their notes.

The five Library of Congress sets, Khan Academy course, NGA collection and AI Discoveries explicitly depend on supplied research notes for some fields. The original source-pack documents were not found at the previously referenced workspace/Desktop paths during this review. Their claims must not be promoted to independent verification; supply the original notes or authoritative evidence with future corrections.

An HTTP 403 or browser challenge does not establish a broken resource. A rendered landing page does not verify all linked content, bibliographic fields or reuse rights.

## Gutenberg texts: digital publication, text edition and reference covers

For all eight records, `publication.publisher` is Project Gutenberg and `publication.released` is the recorded **digital release**, not an original print date. `publication.place` is unrecorded for all eight. The Gutenberg identifier, English language, recorded headings and cited reference DDC remain intact. Lack of an ISBN for these identified digital texts is not itself a gap.

| Record | Exact unresolved fields / qualifications | Current reading source | External research needed |
| --- | --- | --- | --- |
| `alice-in-wonderland` | `publication.place`; the source print edition inside the `edition` note is unidentified. Millennium Fulcrum Edition 3.0 is recorded, not unknown. | [Gutenberg 11](https://www.gutenberg.org/ebooks/11) | Digital publisher place only if stated; identify the print source of this transcription, not the cover edition. |
| `treasure-island` | `publication.place`; `edition: null`. | [Gutenberg 120](https://www.gutenberg.org/ebooks/120) | Source text/print edition and any explicit digital publisher place. |
| `the-secret-garden` | `publication.place`; `edition: null`. | [Gutenberg 113](https://www.gutenberg.org/ebooks/113) | Source text/print edition; do not use the Standard Ebooks cover edition as the Gutenberg source. |
| `the-time-machine` | `publication.place`; `edition: null`. | [Gutenberg 35](https://www.gutenberg.org/ebooks/35) | Source text/print edition; the CreateSpace cover does not supply it. |
| `flatland` | `publication.place`; a specific source printing remains unidentified within `edition`. The second/revised-edition preface is already recorded. | [Gutenberg 201](https://www.gutenberg.org/ebooks/201) | Identify the transcription's particular printing, if possible; do not assume the Dover cover is that printing. |
| `frederick-douglass` | `publication.place` for the digital publisher. The transcribed title page already identifies Anti-Slavery Office, Boston, 1845; no numbered edition is stated. | [Gutenberg 23](https://www.gutenberg.org/ebooks/23) | Only add digital publication place with evidence. Boston/1845 belong to the transcribed print title page, not Gutenberg's publication fields. |
| `origin-of-species` | `publication.place` for the digital publisher. Sixth London edition, 1872 is already recorded in `edition`. | [Gutenberg 2009](https://www.gutenberg.org/ebooks/2009) | Only add an explicitly supported digital publication place; London/1872 must not replace the digital release. |
| `united-states-constitution` | `publication.place`. The Gutenberg transcription is based on multiple editions, not a uniquely identified original printing. | [Gutenberg 5](https://www.gutenberg.org/ebooks/5) | Document any more specific transcription sources if available; do not convert 1787 or the cover's 1987 date into the digital release. |

The following **classification references and cover editions are separate evidence**, not sources for filling unknown text-edition metadata. Preserve both sets of references:

| Record | DDC reference already recorded | Cover edition already recorded |
| --- | --- | --- |
| `alice-in-wonderland` | [OL30513595M](https://openlibrary.org/books/OL30513595M), Burning Bulb academic edition, 2010 | [OL31754751M](https://openlibrary.org/books/OL31754751M), Macmillan, 1866 |
| `treasure-island` | [OL32148705M](https://openlibrary.org/books/OL32148705M), World Publishing Company, 1972 | [OL40812029M](https://openlibrary.org/books/OL40812029M), CreateSpace, 2018 |
| `the-secret-garden` | [OL33029494M](https://openlibrary.org/books/OL33029494M), Methuen, 1987 | [OL37044748M](https://openlibrary.org/books/OL37044748M), Standard Ebooks, 2016 |
| `the-time-machine` | [OL13859044M](https://openlibrary.org/books/OL13859044M), Heritage Press, 1964 | [OL27553880M](https://openlibrary.org/books/OL27553880M), CreateSpace, 2014 |
| `flatland` | [OL1716091M](https://openlibrary.org/books/OL1716091M), Dover, 1992 | Same reference edition; still not the established Gutenberg source printing |
| `frederick-douglass` | [OL3574249M](https://openlibrary.org/books/OL3574249M), Bedford/St. Martin's, 2003 | [OL6564860M](https://openlibrary.org/books/OL6564860M), Anti-slavery Office, 1845 |
| `origin-of-species` | [OL24051778M](https://openlibrary.org/books/OL24051778M), Dover, 2006 | [OL37044502M](https://openlibrary.org/books/OL37044502M), Standard Ebooks, 2019 |
| `united-states-constitution` | [OL2493194M](https://openlibrary.org/books/OL2493194M), Library of Congress / Arion Press, 1987 | Same reference edition; not the Gutenberg transcription's publication |

## Other records

In the table, `publication.released/year` means **neither** `publication.released` nor `publication.year` is recorded. `identifiers` means no qualified ISBN or Gutenberg identifier is recorded; it does not imply an ISBN must exist. `subjectHeadings` means no verified provider/catalogue headings, not absence of Waraq's editorial browse subjects.

| Record | Exact missing fields | Current sources | Information requiring external research |
| --- | --- | --- | --- |
| `algebra-1` | `edition`, `ddc`, `subjectHeadings` | [OpenStax course/about page](https://openstax.org/books/algebra-1/pages/about-this-course) | Any explicit edition statement; a verified classification and catalogue headings for this resource. Preserve the already-qualified PDF ISBN; do not treat it as a print ISBN. |
| `prealgebra-2e` | `identifiers`, `ddc`, `subjectHeadings` | [OpenStax preface](https://openstax.org/books/prealgebra-2e/pages/preface) | Format-qualified identifier and cited classification/headings for the second edition. |
| `physics` | `edition`, `identifiers`, `ddc`, `subjectHeadings` | [OpenStax preface/reuse notices](https://openstax.org/books/physics/pages/preface); licensing references below | Version/edition statement, qualified identifier, classification and headings; publisher clarification of contradictory reuse notices for the specific revision. This is Physics, not College Physics. |
| `concepts-of-biology` | `edition`, `identifiers`, `ddc`, `subjectHeadings` | [OpenStax preface](https://openstax.org/books/concepts-biology/pages/preface) | Explicit edition/version and format-qualified identifier; cited classification and headings. Do not infer a first edition from the lack of “2e” in its title. |
| `mapping-our-world` | `creator`, `creatorType`, `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [NASA listing](https://www.nasa.gov/stem-content/mapping-our-world/); [partial legacy interface/credits](https://strategies.org/interactive/); [NASA media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/) | Creator responsibility versus development credits, actual publication/version and any applicable identifiers/classification. Verify usable data views and tool-specific reuse terms. NASA's listing is not evidence that NASA authored every component; retain Abstract Only. |
| `earth-as-art` | `subjectHeadings` only (optional enrichment) | [NASA page](https://www.nasa.gov/ebooks/earth-as-art/); [original publisher PDF](https://www.nasa.gov/wp-content/uploads/2021/06/703154main_earth_art-ebook.pdf), especially title, CIP and credit pages; existing local unmodified PDF | Verified catalogue subject headings if available. The recorded authors, year, publisher place, edition description, ISBN qualifier and DDC/CIP reference are supported by existing project notes. Do not invent a more precise date or an EPUB-specific ISBN. The official thumbnail is not a separate reference edition. |
| `american-revolution` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [LoC set](https://www.loc.gov/classroom-materials/american-revolution/); [LoC rights guidance](https://www.loc.gov/legal/); supplied-pack provenance note | Human confirmation of set metadata and destination; collection-level date/version/identifier/classification if assigned. General rights guidance does not verify individual item rights or titles. |
| `community-people-and-places` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [LoC set](https://www.loc.gov/classroom-materials/community-people-and-places/); [LoC rights guidance](https://www.loc.gov/legal/); supplied-pack provenance note | Same collection-level research as above; do not copy one item's author, date or language onto the whole set. |
| `found-poetry` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [LoC set](https://www.loc.gov/classroom-materials/found-poetry/); [LoC rights guidance](https://www.loc.gov/legal/); supplied-pack provenance note | Human verification of the set, any issued date/version and collection-level identifiers/classification/headings. |
| `computer-science-field-guide` | `publication.released/year`, `publication.place`, `identifiers`, `ddc`, `subjectHeadings` | [English guide](https://www.csfieldguide.org.nz/en/); [project background/licensing](https://www.csfieldguide.org.nz/en/appendices/about/) | Metadata for an identifiable current web version. The 2013 public project launch is not the publication date of this continuously updated site. Determine whether a fixed date/version or identifier is actually assigned. |
| `bam-body-and-mind` | `publication.released/year`, `publication.place`, `identifiers`, `ddc`, `subjectHeadings` | [Archived CDC teacher portal](https://archive.cdc.gov/www_cdc_gov/healthyschools/bam/teachers.htm); [CDC reuse guidance](https://www.cdc.gov/other/agencymaterials.html) | Original publication/version evidence if available. August 29, 2023 is a last-reviewed date, not publication. Do not substitute archive capture dates or remove the medical-guidance caution. |
| `elementary-algebra` | `identifiers`, `ddc`, `subjectHeadings`; formal edition/revision statement remains uncertain within the populated `edition` note | [Original-title OpenStax preface](https://openstax.org/books/elementary-algebra/pages/preface); licensing references below | Format-qualified identifier, cited classification/headings, exact edition wording if stated, and revision-specific licensing clarification. Not the 2e title; “first edition” is not independently established by this review. |
| `astronomy-2e` | `identifiers`, `ddc`, `subjectHeadings` | [OpenStax preface](https://openstax.org/books/astronomy-2e/pages/preface) | Identifier with actual format qualifier and classification/headings for Astronomy 2e, not its earlier edition. |
| `world-history-volume-1` | `edition`, `identifiers`, `ddc`, `subjectHeadings` | [OpenStax preface](https://openstax.org/books/world-history-volume-1/pages/preface) | Explicit edition statement and format-qualified identifier; classification/headings for this volume, not another volume or edition. |
| `earth-at-night` | `creator`, `creatorType`, `publication.released/year`, `publication.place`, `identifiers`, `ddc`, `subjectHeadings`; formal edition statement not established by its current descriptive `edition` note | [NASA eBook page](https://www.nasa.gov/ebooks/earth-at-night/); [publisher PDF](https://www.nasa.gov/wp-content/uploads/2019/11/earth_at_night_508.pdf); [NASA media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/) | Inspect title, copyright/CIP and credits in the linked book for responsible authors/editors, publication date/place, edition and format-specific identifiers/classification. December 9, 2019 belongs to the page; the separate 2017 image is not this book. Its official cover does not create a different reading edition. |
| `maps-world-digital-library` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [LoC set](https://www.loc.gov/classroom-materials/maps-from-the-world-digital-library/); [LoC rights guidance](https://www.loc.gov/legal/); supplied-pack provenance note | Confirm the set and its collection-level metadata. Individual historic maps have their own dates, languages, creators and rights; none should be generalized to the set. |
| `women-science-technology` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [LoC set](https://www.loc.gov/classroom-materials/women-in-science-and-technology); [LoC rights guidance](https://www.loc.gov/legal/); supplied-pack provenance note | Human confirmation of set title/scope and any assigned collection-level publication/version, identifier, classification and headings. |
| `fifth-grade-math` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [Khan Academy course](https://www.khanacademy.org/math/cc-fifth-grade-math); supplied official-source notes | Human access to actual course content and source notices, not a Client Challenge. Confirm any provider-assigned version/identifier and course-level reuse terms. Do not invent an ISBN or curriculum alignment. |
| `fractions-intro` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [PhET simulation page](https://phet.colorado.edu/en/simulations/fractions-intro); [terms](https://phet.colorado.edu/en/terms-of-use) | Simulation version and relevant release date, responsible credits and any assigned identifier/classification. Verify simulation-specific licensing rather than assuming all software/media share one license. |
| `ai-discoveries` | `publication.released/year`, `publication.place`, `identifiers`, `ddc`, `subjectHeadings`; independently verified edition wording is still needed | [Code.org curriculum](https://code.org/en-US/curriculum/artificial-intelligence-discoveries); [terms](https://code.org/terms-of-service); supplied-pack notes | Confirm the stated 2026–27 curriculum against the actual offered version and its release evidence. A school-year label is not an exact publication date. Find assigned identifiers/classification only if they exist. |
| `world-heritage-list` | `publication.released/year`, `publication.place`, `identifiers`, `ddc`, `subjectHeadings`; no fixed edition is assigned in `edition` | [Official list](https://whc.unesco.org/en/list/); [Terms / Policies](https://whc.unesco.org/en/disclaimer/) | Determine whether collection-level publication/version metadata or identifiers exist. Individual property's inscription year is not the list's publication date; do not invent a fixed edition or live count. The recorded English language covers the linked English list. |
| `elements-of-art` | `publication.released/year`, `publication.place`, `edition`, `identifiers`, `ddc`, `subjectHeadings` | [NGA collection](https://www.nga.gov/educational-resources/elements-art); supplied official-source notes | Human confirmation of collection metadata, destination and any date/version. Verify lesson/artwork rights at asset level. Individual lesson metadata must not be assigned to the entire collection. |

### Shared unresolved licensing evidence

For Physics and Elementary Algebra, retain the preface/reuse notices alongside the [April 22, 2026 OpenStax transition announcement](https://openstax.org/blog/openstax-licensing) and [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/). The publisher announcement provides context, not proof that every conflicting notice or older revision is governed identically. Request revision-specific clarification before reuse. No content or covers should be copied as part of this research.

### Language scope

No language value is absent: all records currently identify English (`eng`). For the five LoC sets, English describes the set page, not every included map, photograph, document or recording. Their existing notes preserve that distinction; item languages need separate research only if items are individually catalogued. Other portals and courses likewise describe their linked English resource, not every possible downstream page. Do not add inferred multilingual codes or imply an Arabic translation of the resources.

## Supplying researched corrections

For each change, provide the resource ID, exact field path, proposed value, authoritative URL and supporting quotation/page or title-page reference. For an identifier, state the format/edition it identifies; for DDC, supply the notation, catalogue source and reference edition. Mark a value as not applicable only with evidence. Distinguish book publication, digital release, page date, review date and curriculum-year labels. Keep existing qualifications and unknowns where the supplied evidence does not resolve them.
