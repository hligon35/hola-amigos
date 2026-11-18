# HolaVerse world artwork and voice handoff

**Completion update — November 18, 2026:** All 255 static export entries are now delivered, including the 86 non-world gaps. The current paths and checksums are in `assets/Artwork/catalog.json`; see [COMPLETION.md](COMPLETION.md). The comparison below is the original baseline audit.

This package covers all 20 current chapters with 81 world PNGs. See Production-Status.md for the saved count and validation-report.json for completed file checks.

## Review

Open world-gallery.html to browse each chapter and open its full PNG. The all-20-*-preview.png files are contact sheets for visual review. Artwork-Audit.md explains the existing asset inventory, the original brief, and remaining non-world gaps. expanded-artwork-audit.csv maps every checklist entry to its existing or delivered file.

## World files

Files use assets/art/worlds/<chapter>-<type>.png. Chapter IDs match the current game definitions. world-artwork-manifest.json maps all 20 chapters to these paths.

| Type | Files | Export | Background |
|---|---:|---|---|
| background | 20 | 2732 × 2048 | Opaque |
| island | 20 | 1024 × 1024 | Transparent |
| mission | 20 | 1600 × 1200 | Transparent |
| rescue | 20 | 1600 × 1200 | Transparent |
| journey-map | 1 | 2048 × 4096 | Opaque |

These are static illustrations, without baked lesson text or chapter labels. The opening/homecoming illustrations include the approved rescued pet; the app can render the selected companion separately. Later chapters reuse the existing approved species designs. They do not introduce fourteen independently designed pets.

Exports are resized from the generated originals. receipts/ records native dimensions, exported dimensions, prompts, source hashes and export hashes. Transparent artwork is padded for consistent placement. Original generated source files are preserved separately on the device. This package supplies artwork and documentation; runtime screen wiring and ElevenLabs audio integration are separate work.

## Voice handoff

HolaVerse-Voice-Casting.md has 12 copy-ready voice descriptions, Spanish auditions and English checks. voice-catalog.json provides stable role IDs with blank ElevenLabs voice IDs. speech-inventory.csv/json contains 399 extracted speech entries, including one dynamic name template that needs runtime handling. No audio was generated.

The complete cast is Coral, Moon, Sunny, Dock Puppy, Café Kitten, Lagoon Axolotl, Market Puppy, Park Kitten, Festival Axolotl, Market Keeper, Lesson A/Guide and Lesson B. The casting brief also describes a six-voice smaller cast.

## Additional derivatives

assets/art/brand includes favicon 16/32, an editable HolaVerse wordmark and a 1200 × 630 social card derived from the approved artwork. These do not replace the approved app icon or navigation illustrations.
