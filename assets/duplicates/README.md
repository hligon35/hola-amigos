# Duplicate Assets

Byte-identical copies of equipment artwork, quarantined here during the November 2026 asset review.

Later-chapter bandana and stars outfits intentionally reuse an earlier species master (tracked via `reusedFrom` in `assets/Artwork/catalog.json`). These 28 files were exact byte copies of their masters; the catalog entries now point directly at the master files:

- `bandana-dock.png` / `stars-dock.png` — masters for health, opinions, routine, solutions, travel
- `bandana-cafe.png` / `stars-cafe.png` — masters for community, cooking, future, home, reflection
- `bandana-lagoon.png` / `stars-lagoon.png` — masters for culture, nature, school, stories

Nothing references the files in this folder. If a chapter later gets unique outfit art, add the new file under `assets/Artwork/equipment/` and update its catalog entry; the copy here can then be deleted. Once confirmed unneeded, this folder is safe to remove entirely.
