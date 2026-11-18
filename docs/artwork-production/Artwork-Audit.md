# HolaVerse artwork audit

**Completion update — November 18, 2026:** All 255 static export entries are now delivered, including the 86 non-world gaps. The current paths and checksums are in `assets/Artwork/catalog.json`; see [COMPLETION.md](COMPLETION.md). The comparison below is the original baseline audit.

Compared the repository’s `assets/` and `public/` folders with `docs/ARTWORK.md`, `docs/ARTWORK-ASSETS.csv`, the runtime artwork registry and all 20 current chapter definitions. The opening paragraph of the old artwork brief is stale: production images are already implemented.

## What is already present

| Brief group | Existing usable matches | Original brief entries | Findings |
|---|---:|---:|---|
| Character poses | 66 | 70 | Most of the cast is complete. Four production poses are absent. Drafts were excluded. |
| Worlds and chapter scenes | 0 | 25 | No dedicated island tiles, chapter backgrounds, opening vignettes, homecoming vignettes or journey backdrop were found. |
| Sanctuary layers | 3 | 4 | Sky, ground and foreground exist. The pet house is an additional asset, not the requested empty-pet silhouette. |
| Equipment | 0 | 19 | Beds, garden/castle scene sprites and fitted outfit overlays are absent. Equipment names in the game do not indicate that image files exist. |
| Vocabulary objects | 0 | 17 | The brief’s individual lesson object exports are absent. |
| Activity spots | 0 | 12 | There are useful extra player illustrations, but not the complete twelve requested action spots. |
| Rewards | 6 | 8 | Existing badge images cover four badge roles, currency and open reward. A distinct stylist badge and closed chest are absent. |
| Navigation | 5 | 5 | All five approved PNG navigation images exist and are implemented. The brief proposed SVG; preserve the approved PNG art. |
| Branding | 4 | 11 | Native app icon, PWA 192/512 and Apple touch exports exist. Other brand exports need delivery. |
| **Total** | **84** | **171** | Filename and semantic matches were considered; a different folder name alone did not count as missing artwork. |

The asset folder also contains many avatar variants, shared player illustrations, two additional badge designs, the pet house, previews and production receipts. These were reviewed as extra assets; they are not substitutes for absent world environments or fitted equipment layers.

### Character gaps

- `companion-coral-resting`: a draft exists, but no production export.
- `companion-sunny-encouraging`.
- `keeper-speaking`.
- `keeper-resting`.

Existing runtime fallbacks preserve the same character’s identity when those poses are requested. Forty-two existing matched images differ from the brief’s target dimensions. Those are export/quality-review issues, not 42 new character designs. The inspected PNG matches with alpha requirements contain actual transparent pixels; final edge and alignment review is still necessary for production.

Layered illustration source, character rigs and animation-ready mouth/eye parts were not found. Static PNG poses do not establish that those source deliverables exist.

## All 20 chapters

The original world brief covers only six chapters. Complete coverage for the current game calls for **80 chapter images plus one shared journey backdrop**: one island tile, one environment background, one chapter-opening vignette and one happy homecoming vignette per chapter. This adds 56 world exports to the original checklist. The checklist generator also emits 28 additional outfit-overlay entries for the fourteen later chapters. Together this produces 255 delivery entries. Those extra outfit exports can reuse an approved species-aligned master when the underlying pet design is reused; they do not imply twenty unique pet designs.

| Chapter ID | Location | Visual direction |
|---|---|---|
| `dock` | Critter Cove | Sunny jetty, beach, palms and the missing red ball |
| `cafe` | Whisker Village | Seaside kitten café, bowls, serving counter and round tables |
| `lagoon` | Bubble Lagoon | Calm lagoon, lily pads, stepping stones and family gathering spots |
| `market` | Sunshine Market | Produce stalls, bread baskets, apples and a welcoming square |
| `park` | Rainbow Park | Branching left/right paths, benches and a safe play area |
| `festival` | Amigos Plaza | Bunting, lanterns, music stage and space for friends |
| `home` | Home Harbor | Cottage, sheltered porch, garden gate and harbor view |
| `routine` | Morning Meadow | Breakfast picnic, cottage garden and daily routines |
| `travel` | Travel Terminal | Friendly station, ticket counter, bags and waiting area |
| `cooking` | Kitchen Cove | Safe preparation counter, bowls, measures and wholesome ingredients |
| `school` | Discovery School | Sunny classroom courtyard, books and project tables |
| `health` | Wellness Woods | Rest bench, water, fruit and a calming woodland path |
| `nature` | Forest Trail | Big/small plants, shallow stream and nature lookout |
| `community` | Community Square | Shared garden, gathering table, pavilion and homes |
| `stories` | Story Lighthouse | Lighthouse, reading nook, blank picture books and calm sea |
| `opinions` | Council Hall | Circular discussion table, comfortable chairs and picture boards |
| `future` | Future Workshop | Harmless models, building materials and sustainable ideas |
| `culture` | Culture Gallery | Original art, pottery, textiles and instruments |
| `solutions` | Sanctuary Summit | Cooperative planning, sheltered gazebo and safe island views |
| `reflection` | Voyager Lookout | Safe garden lookout, bench, telescope and blank travel journal |

The later chapters only specify a puppy, kitten or axolotl species. The scene plan reuses the approved existing species designs rather than silently creating fourteen new character identities. If each later rescued pet should have its own design and seven poses, that is an additional character-design brief.

## Delivery plan

- Background: `assets/art/worlds/<chapter>-background.png`, 2732 × 2048, opaque 4:3, with a clear interaction zone and portrait-safe center.
- Island tile: `assets/art/worlds/<chapter>-island.png`, 1024 × 1024, transparent, with a consistent three-quarter overhead view.
- Opening: `assets/art/worlds/<chapter>-mission.png`, 1600 × 1200, transparent vignette using the approved pet; the app can render the selected companion separately.
- Homecoming: `assets/art/worlds/<chapter>-rescue.png`, 1600 × 1200, transparent, safe happy welcome.
- Journey backdrop: `assets/art/worlds/journey-map.png`, 2048 × 4096, opaque, quiet ocean with three spacious difficulty bands.

No instructional text, labels, chapter numbers or answer choices belong inside the paintings. Generated source dimensions are recorded separately from export dimensions; resizing a source does not create new native detail. Transparent exports must preserve real alpha, not a painted checkerboard.

`world-production-queue.json` contains the exact prompts and status for every world export. `artwork-audit.json` maps the original brief to actual files. Production receipts distinguish generated sources, resized exports and missing entries. Existing artwork is preserved.

## Other gaps, after the worlds

Outside the world set, the original checklist has 62 missing entries: four character poses, one empty-pet placeholder, nineteen equipment exports, seventeen vocabulary objects, twelve activity spots, two rewards and seven brand exports. Covering one fitted outfit export per later chapter adds 28 reusable overlay entries, so the expanded non-world checklist has 90 missing entries at baseline. Some are derivatives that can be made from approved existing masters. Some require original illustrations or fitted overlays. This delivery also supplies four of those entries as brand derivatives: the wordmark, favicon 16, favicon 32 and social card. That leaves 86 expanded non-world checklist entries undelivered; the 28 later-chapter outfit variants may reuse species-aligned masters. New derivatives are recorded separately rather than being described as newly painted scenes.

The voice brief and speech inventory are separate outputs. They do not modify the current device-speech implementation or create paid ElevenLabs audio.
