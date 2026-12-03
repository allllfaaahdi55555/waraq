# Waraq showcase

**One search opens a whole library.** Warm paper, forest green, and the original calligraphy frame the real interface. A query is the visual link between compositions; use musical accents for the handoffs and leave enough stillness to read.

| Time | Proposed shot |
|---|---|
| 0–11s | Identity and library photograph. Type “Earth”; carry the word into the real catalogue on the musical downbeat. |
| 11–22s | Open up the results into a small editorial selection, pairing genuine covers or typographic fallbacks with their entries. |
| 22–34s | Follow *Earth As Art* from its resource page into the existing PDF reader, then contrast it with a real interactive resource. |
| 34–45s | Match the same catalogue state across English and Arabic, preserving the query and using RTL as the direction of motion. |
| 45–53s | Return to the original calligraphy. Hold “A digital school library” through the musical resolve. |

Only the 10.8-second proof and the style frames are produced. `out/waraq-proof-v2.mp4` is the current cut; `out/waraq-proof.mp4` is the first cut. In v2 the real catalogue header arrives before the query docks. Results then build in rows, and two captured entries come forward as separate cover, title, and metadata layers. `catalogue-layers.js` uses browser-measured rectangles to crop the real screenshot. `cues.js` shares timing with the score and Foley. The bilingual composition remains a still concept.

From `showcase/`: `npm ci`, `npm run preview -- --background`, or `npm run render`. `npm run capture -- http://127.0.0.1:4321/` refreshes the catalogue plates against an already running Waraq site. `npm run score` rebuilds the two separate stems from the included recorded samples.

**Sources:** Waraq’s original SVG, catalogue, and IBM Plex fonts (OFL notices in `assets/identity/`); [library photograph by Leo Okuyama](https://unsplash.com/photos/books-on-shelves-in-a-modern-library-reading-area-kmVR1xWdSxs) ([Unsplash License](https://unsplash.com/license)). Original piano sketch arranged from [Sadiquecat’s recorded upright G4](https://freesound.org/people/Sadiquecat/sounds/794463/) (CC0). Foley: [Capt.Jack’s recorded keystroke](https://freesound.org/people/Capt.Jack/sounds/813211/) (CC0) and [planish’s hard-cover page turn](https://commons.wikimedia.org/wiki/File:Turning_a_page.ogg) (public domain). No narration, vocals, or synthesized effects. Catalogue captures retain the website’s linked cover provenance; they are not a separate cover asset library.
