# Hola Amigos — complete artwork brief

This is the production artwork checklist for the implemented six-chapter app. No custom images have been generated or connected yet. Current faces, islands, particles, progress bars, and slots use code-drawn placeholders. Proposed paths in the CSV are delivery targets, not files the runtime already loads.

The manifest contains **171 export deliverables**. Export variants and platform derivatives are not all separate original drawings. Reuse character rigs, scene layers, crops, and palettes.

| Group | Export entries |
|---|---:|
| characters | 70 |
| worlds | 25 |
| sanctuary | 4 |
| equipment | 19 |
| vocabulary | 17 |
| activities | 12 |
| rewards | 8 |
| navigation | 5 |
| brand | 11 |

## Art direction

Warm, playful original 2D characters with soft rounded shapes and expressive faces. Bright teal, lavender, coral, sky blue, and warm gold. Appealing to ages 9 and 12 without preschool styling. Original creatures only: do not copy Stitch, Roblox avatars, Duolingo characters, or their visual identities. Keep Spanish/English learning text in the app rather than embedding it in illustrations.

## 1. Characters — 10 designs, 7 states each

- **Coral axolotl companion** (`companion-coral`)
- **Moon axolotl companion** (`companion-moon`)
- **Sunny axolotl companion** (`companion-sunny`)
- **Dock puppy** (`pet-dock`)
- **Café kitten** (`pet-cafe`)
- **Lagoon axolotl** (`pet-lagoon`)
- **Market puppy** (`pet-market`)
- **Park kitten** (`pet-park`)
- **Festival axolotl** (`pet-festival`)
- **Market keeper** (`keeper`)

Every design needs: **neutral, happy, thinking, encouraging/retry, celebrate, speaking, and resting**. Encouraging expressions should feel supportive, never disappointed or angry. Deliver transparent 1024×1024 PNG/WebP pose exports, consistent feet baseline, centered pivot, full ears/tail/gills inside the canvas, and about 10% breathing room.

For animation-ready production, also retain layered source/rig parts: body, head, eyes/open/blink, mouth/rest/talk, cheeks, limbs/paws, ears/gills, tail, and outfit attachment points. Suggested loops: idle 2–3 seconds, blink, talk 2–3 mouth frames, success hop under 0.6 seconds, gentle puzzled tilt under 0.4 seconds, and cozy rest. These can replace the code motion later; they are not extra AI features.

## 2. Adventure environments

For each of **Critter Cove, Whisker Village, Bubble Lagoon, Sunshine Market, Rainbow Park, and Amigos Plaza**, deliver one isolated island tile, one environment background, one mission vignette, and one rescue/homecoming vignette: **24 exports**. Add one tall ocean journey-map backdrop.

Locations: dock/beach and lost ball; kitten café with bowls; lagoon with bubbles and axolotl family; produce market and keeper; park with branching trail/playground; festival plaza with music and friends. Use clear foreground interaction zones and simple, low-detail text-safe areas. Background master 2732×2048 with a centered portrait-safe crop; island 1024×1024 transparent; vignette 1600×1200 transparent. Keep essential clues separate from backgrounds.

## 3. Sanctuary and equipment

- Sky/back-wall, ground, and foreground layers, plus a friendly empty-pet placeholder: **4 exports**.
- Cozy, Ocean, and Sunny beds: **3 sprites**, with cropped shop thumbnails from the same masters.
- Sanctuary garden and Bubble castle: **2 scene sprites**, with reused cropped thumbnails.
- Explorer bandana and Starry scarf: **2 shop thumbnails** and **12 pet-aligned overlays** (each outfit fitted to all six rescue pets).
- Keep bed, outfit, and decoration layers separate. Outfit overlays use the pet's exact 1024×1024 canvas, anchor, and baseline.

## 4. Lesson objects — 17 illustrations

Red, blue, yellow, and green balls; apple; bread; glass of water; milk bowl; empty bowl; pet-food bowl; bubble; family group; matching small and large creatures; music notes/instrument; basket with five clearly countable apples; beach shell. Deliver isolated transparent 768×768 images, consistent angle/lighting, and obvious visual distinctions.

## 5. Activity illustrations — 12 spots

Greeting/wave, introduce yourself, say thank you, ask politely, hungry pet, drink water, eat a snack, play together, rest peacefully, happy feelings, friends helping one another, and follow a trail. Deliver transparent 1024×1024 spots. Reuse the approved character designs.

## 6. Rewards and navigation

- Five badge masters: First rescue, Cove explorer, Festival friend, Memory star, Sanctuary stylist. Generate locked silhouettes from the same masters.
- Shell currency, closed reward chest, open reward chest: 3 assets.
- Five original navigation glyphs: Adventure, Practice, Sanctuary, Family, Settings. Active/inactive tints belong in code.
- Checkmarks, retry arrows, locks, play/speaker buttons, progress tracks, dotted paths, sparkles, and confetti are already procedural or can use a consistent vector icon set; no separate painted images are required.

## 7. Branding and app delivery

Logo mark, wordmark, splash emblem, 1024×1024 opaque iOS app icon, PWA 192 and 512 icons, maskable 512 icon, 180 Apple touch icon, 32 and 16 favicons, and a 1200×630 social sharing card. App icon variants derive from the approved logo master. Keep platform corners and masks outside the source art.

## 8. Curriculum coverage

Use these phrases to check that illustrations communicate the intended idea. Do not create 35 separate text-heavy cards; reusable objects and activities cover multiple questions. Proper names remain runtime text.

### Critter Cove

- **Hola** — Hello (choice)
- **Me llamo {name}** — My name is {name} (sentence)
- **La pelota roja** — The red ball (choice)
- **Gracias** — Thank you (listen)
- **Hola** — Hello (cloze)

### Whisker Village

- **El gato** — The cat (match)
- **Agua** — Water (listen)
- **Dos** — Two (choice)
- **Agua, por favor** — Water, please (sentence)
- **La leche** — The milk (cloze)
- **Tengo hambre** — I am hungry (choice)

### Bubble Lagoon

- **Azul** — Blue (match)
- **Tres** — Three (listen)
- **Pequeño** — Small (choice)
- **Mi familia es grande** — My family is big (sentence)
- **Verde** — Green (cloze)
- **Cuatro** — Four (choice)

### Sunshine Market

- **La manzana** — The apple (match)
- **Quiero una manzana** — I want an apple (sentence)
- **Cinco** — Five (listen)
- **Pan** — Bread (cloze)
- **¿Cuánto cuesta?** — How much does it cost? (choice)
- **Buenos días** — Good morning (sentence)

### Rainbow Park

- **Izquierda** — Left (match)
- **Derecha** — Right (listen)
- **¿Dónde está el gato?** — Where is the cat? (sentence)
- **Amigo** — Friend (cloze)
- **Jugar** — To play (choice)
- **Vamos a jugar** — Let’s play (sentence)

### Amigos Plaza

- **¿Cómo estás?** — How are you? (listen)
- **Estoy bien, gracias** — I am well, thank you (sentence)
- **Me gusta la música** — I like music (choice)
- **Feliz** — Happy (cloze)
- **Hasta luego** — See you later (match)
- **Gracias, amigos** — Thank you, friends (sentence)

## Delivery and integration

- Supply editable source (Figma/Illustrator/PSD or equivalent), sRGB exports, transparent backgrounds for characters/objects, and optimized PNG/WebP. Use SVG for simple brand/navigation vectors.
- Use lowercase kebab-case paths listed in ARTWORK-ASSETS.csv. CSV entries enumerate all poses and fitted overlays individually.
- For each export, provide purpose, alt description, crop/safe zone, and anchor/pivot metadata. Provide a contact sheet for approval.
- For character animation, deliver editable rig/source plus a sprite atlas or agreed runtime format; confirm playback tooling before exporting proprietary animation files. Static pose exports remain usable without another dependency.
- Verify every character/outfit alignment on iPhone and iPad. Test locked, selected, success, retry, and reduced-motion states.
- Production order: approve a style sheet and one companion; complete one puppy/kitten/axolotl set; world/sanctuary backgrounds; remaining character variants; equipment and vocabulary; brand exports and final polish.

## Already handled outside artwork

Green/coral answer states with symbols, bounce/wobble feedback, progress fills, shell flights, sparkles, badge announcements, button press motion, page entrances, speech-bubble transitions, simple character bobbing, and sound/haptic controls are implemented in code. Three original synthesized game chimes are bundled; they do not require visual artwork.
