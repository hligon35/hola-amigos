# HolaVerse — complete artwork brief

This is the production artwork checklist for the current 20-chapter app. All 255 static export entries are delivered. assets/Artwork/catalog.json maps the current files and checksums; the CSV uses those same paths. See artwork-production/COMPLETION.md for scope and validation. All artwork groups are connected in the app: characters, worlds, navigation, sanctuary scenery and equipment, lesson objects, activity spots, rewards and brand.

The manifest contains **255 export deliverables**. Export variants and platform derivatives are not all separate original drawings. Reuse character rigs, scene layers, crops, and palettes.

| Group | Export entries |
|---|---:|
| characters | 70 |
| worlds | 81 |
| sanctuary | 4 |
| equipment | 47 |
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

Separate animation-source brief (not included in these static exports): layered source/rig parts include body, head, eyes/open/blink, mouth/rest/talk, cheeks, limbs/paws, ears/gills, tail, and outfit attachment points. Suggested loops: idle 2–3 seconds, blink, talk 2–3 mouth frames, success hop under 0.6 seconds, gentle puzzled tilt under 0.4 seconds, and cozy rest. These can replace the code motion later; they are not extra AI features.

## 2. Adventure environments

For each of the **20 current chapter locations**, deliver one isolated island tile, one environment background, one mission vignette, and one rescue/homecoming vignette: **80 exports**. Add one tall ocean journey-map backdrop. The chapter locations and learning coverage below come from the current game content.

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
- Five original navigation glyphs: Adventure, Practice, Sanctuary, Family, Settings. Selection and focus indicators belong in code; retain the approved full-color PNG masters.
- Checkmarks, retry arrows, locks, play/speaker buttons, progress tracks, dotted paths, sparkles, and confetti are already procedural or can use a consistent vector icon set; no separate painted images are required.

## 7. Branding and app delivery

Logo mark, wordmark, splash emblem, 1024×1024 opaque iOS app icon, PWA 192 and 512 icons, maskable 512 icon, 180 Apple touch icon, 32 and 16 favicons, and a 1200×630 social sharing card. App icon variants derive from the approved logo master. Keep platform corners and masks outside the source art.

## 8. Curriculum coverage

Use these phrases to check that illustrations communicate the intended idea. Use reusable objects and activities rather than a separate text-heavy picture for every question. Proper names remain runtime text.

### Critter Cove

- **Hola** — Hello (choice)
- **Me llamo {name}** — My name is {name} (sentence)
- **La pelota roja** — The red ball (choice)
- **Gracias** — Thank you (cloze)
- **Hola** — Hello (cloze)

### Whisker Village

- **El gato** — The cat (match)
- **Agua** — Water (listen)
- **Dos** — Two (choice)
- **Agua, por favor** — Water, please (sentence)
- **La leche** — The milk (cloze)
- **Tengo hambre** — I am hungry (cloze)

### Bubble Lagoon

- **Azul** — Blue (match)
- **Tres** — Three (listen)
- **Pequeño** — Small (choice)
- **Mi familia es grande** — My family is big (sentence)
- **Verde** — Green (cloze)
- **Cuatro** — Four (cloze)

### Sunshine Market

- **La manzana** — The apple (match)
- **Quiero una manzana** — I want an apple (sentence)
- **Cinco** — Five (listen)
- **Pan** — Bread (cloze)
- **¿Cuánto cuesta?** — How much does it cost? (cloze)
- **Buenos días** — Good morning (cloze)

### Rainbow Park

- **Izquierda** — Left (match)
- **Derecha** — Right (listen)
- **¿Dónde está el gato?** — Where is the cat? (sentence)
- **Amigo** — Friend (cloze)
- **Jugar** — To play (cloze)
- **Vamos a jugar** — Let’s play (cloze)

### Amigos Plaza

- **¿Cómo estás?** — How are you? (listen)
- **Estoy bien, gracias** — I am well, thank you (sentence)
- **Me gusta la música** — I like music (choice)
- **Feliz** — Happy (cloze)
- **Hasta luego** — See you later (cloze)
- **Gracias, amigos** — Thank you, friends (cloze)

### Home Harbor

- **La casa** — The house (listen)
- **El libro** — The book (sentence)
- **Mi perro es pequeño** — My dog is small (choice)
- **La gata es pequeña** — The female cat is small (cloze)
- **Tengo un libro** — I have a book (listen)
- **Tu casa es grande** — Your house is big (sentence)
- **La casa. El libro.** — The house. The book. (cloze)
- **Tengo un libro. Tu casa es grande.** — I have a book. Your house is big. (cloze)

### Morning Meadow

- **Yo hablo español** — I speak Spanish (listen)
- **Ella come una manzana** — She eats an apple (sentence)
- **Nosotros bebemos agua** — We drink water (choice)
- **No tengo leche** — I do not have milk (cloze)
- **¿Tienes agua?** — Do you have water? (listen)
- **Me gusta leer** — I like to read (sentence)
- **Yo hablo español. Ella come una manzana.** — I speak Spanish. She eats an apple. (cloze)
- **¿Tienes agua? Me gusta leer.** — Do you have water? I like to read. (cloze)

### Travel Terminal

- **Necesito un billete** — I need a ticket (listen)
- **¿Dónde está la estación?** — Where is the station? (sentence)
- **El tren sale a las ocho** — The train leaves at eight (choice)
- **Quiero ir al museo** — I want to go to the museum (cloze)
- **¿A qué hora llega el autobús?** — At what time does the bus arrive? (listen)
- **Hay una parada cerca** — There is a stop nearby (sentence)
- **Voy a viajar mañana** — I am going to travel tomorrow (choice)
- **Perdí mi billete ayer** — I lost my ticket yesterday (cloze)
- **¿Puede ayudarme, por favor?** — Can you help me, please? (listen)
- **Necesito un billete. ¿Dónde está la estación?** — I need a ticket. Where is the station? (cloze)
- **Perdí mi billete ayer. ¿Puede ayudarme, por favor?** — I lost my ticket yesterday. Can you help me, please? (cloze)

### Kitchen Cove

- **Necesitamos dos tomates** — We need two tomatoes (listen)
- **Corta el pan, por favor** — Cut the bread, please (sentence)
- **Añade un poco de agua** — Add a little water (choice)
- **La sopa está caliente** — The soup is hot (cloze)
- **Prefiero comer verduras** — I prefer to eat vegetables (listen)
- **No como carne** — I do not eat meat (sentence)
- **Voy a preparar la cena** — I am going to prepare dinner (choice)
- **Comimos juntos ayer** — We ate together yesterday (cloze)
- **¿Quieres probar la sopa?** — Do you want to try the soup? (listen)
- **Necesitamos dos tomates. Corta el pan, por favor.** — We need two tomatoes. Cut the bread, please. (cloze)
- **Comimos juntos ayer. ¿Quieres probar la sopa?** — We ate together yesterday. Do you want to try the soup? (cloze)

### Discovery School

- **Tengo que estudiar hoy** — I have to study today (listen)
- **Estamos haciendo un proyecto** — We are doing a project (sentence)
- **Estudio porque quiero aprender** — I study because I want to learn (choice)
- **La tarea es difícil, pero interesante** — The homework is difficult, but interesting (cloze)
- **Mi clase empieza a las nueve** — My class starts at nine (listen)
- **¿Puedes repetir la pregunta?** — Can you repeat the question? (sentence)
- **Voy a trabajar con mis amigos** — I am going to work with my friends (choice)
- **Terminé la tarea anoche** — I finished the homework last night (cloze)
- **Necesito más tiempo para terminar** — I need more time to finish (listen)
- **Tengo que estudiar hoy. Estamos haciendo un proyecto.** — I have to study today. We are doing a project. (cloze)
- **Terminé la tarea anoche. Necesito más tiempo para terminar.** — I finished the homework last night. I need more time to finish. (cloze)

### Wellness Woods

- **Me duele la cabeza** — My head hurts (listen)
- **Estoy cansado hoy** — I am tired today (sentence)
- **Necesito descansar un poco** — I need to rest a little (choice)
- **Deberías beber más agua** — You should drink more water (cloze)
- **¿Desde cuándo te sientes mal?** — Since when have you felt unwell? (listen)
- **Me siento mejor ahora** — I feel better now (sentence)
- **Voy a llamar a mi familia** — I am going to call my family (choice)
- **Dormí bien anoche** — I slept well last night (cloze)
- **Espero que te mejores pronto** — I hope you get better soon (listen)
- **Me duele la cabeza. Estoy cansado hoy.** — My head hurts. I am tired today. (cloze)
- **Dormí bien anoche. Espero que te mejores pronto.** — I slept well last night. I hope you get better soon. (cloze)

### Forest Trail

- **Este árbol es más alto que ese** — This tree is taller than that one (listen)
- **El río está más limpio hoy** — The river is cleaner today (sentence)
- **Hay menos basura en el parque** — There is less rubbish in the park (choice)
- **Debemos cuidar los animales** — We must look after the animals (cloze)
- **La tortuga es tan pequeña como mi mano** — The turtle is as small as my hand (listen)
- **Había muchos pájaros aquí** — There were many birds here (sentence)
- **Recogimos la basura ayer** — We picked up the rubbish yesterday (choice)
- **Vamos a plantar un árbol** — We are going to plant a tree (cloze)
- **Si llueve, nos quedamos en casa** — If it rains, we stay at home (listen)
- **Este árbol es más alto que ese. El río está más limpio hoy.** — This tree is taller than that one. The river is cleaner today. (cloze)
- **Vamos a plantar un árbol. Si llueve, nos quedamos en casa.** — We are going to plant a tree. If it rains, we stay at home. (cloze)

### Community Square

- **Ayer fui al mercado** — Yesterday I went to the market (listen)
- **Compré un regalo para mi hermana** — I bought a gift for my sister (sentence)
- **Vimos a nuestros amigos en la plaza** — We saw our friends in the square (choice)
- **Me gustaría participar en la feria** — I would like to take part in the fair (cloze)
- **¿Te gustaría venir con nosotros?** — Would you like to come with us? (listen)
- **Podemos ayudar después de clase** — We can help after class (sentence)
- **La fiesta fue muy divertida** — The party was very fun (choice)
- **Antes vivía cerca del parque** — I used to live near the park (cloze)
- **Cuando era pequeño, jugaba aquí** — When I was little, I used to play here (listen)
- **Ayer fui al mercado. Compré un regalo para mi hermana.** — Yesterday I went to the market. I bought a gift for my sister. (cloze)
- **Antes vivía cerca del parque. Cuando era pequeño, jugaba aquí.** — I used to live near the park. When I was little, I used to play here. (cloze)

### Story Lighthouse

- **Mientras caminaba, vi una luz** — While I was walking, I saw a light (listen)
- **El mar estaba tranquilo aquella noche** — The sea was calm that night (sentence)
- **De repente, alguien abrió la puerta** — Suddenly, someone opened the door (choice)
- **Ya habíamos encontrado la llave** — We had already found the key (cloze)
- **Cuando llegamos, la luz se había apagado** — When we arrived, the light had gone out (listen)
- **Aunque tenía miedo, decidí entrar** — Although I was afraid, I decided to go in (sentence)
- **Si hubiera sabido la verdad, habría esperado** — If I had known the truth, I would have waited (choice)
- **La persona que vimos era la guardiana** — The person we saw was the keeper (cloze)
- **Al final, comprendimos lo que había pasado** — In the end, we understood what had happened (listen)
- **Nunca olvidaré lo que descubrimos aquella noche** — I will never forget what we discovered that night (sentence)
- **Mientras caminaba, vi una luz. El mar estaba tranquilo aquella noche.** — While I was walking, I saw a light. The sea was calm that night. (cloze)
- **Al final, comprendimos lo que había pasado. Nunca olvidaré lo que descubrimos aquella noche.** — In the end, we understood what had happened. I will never forget what we discovered that night. (cloze)

### Council Hall

- **En mi opinión, debemos escuchar a todos** — In my opinion, we must listen to everyone (listen)
- **Creo que esta propuesta es útil** — I think this proposal is useful (sentence)
- **No creo que sea la mejor solución** — I do not think it is the best solution (choice)
- **Es importante que todos participen** — It is important that everyone participates (cloze)
- **Estoy de acuerdo, aunque tengo una duda** — I agree, although I have a doubt (listen)
- **Sin embargo, necesitamos más información** — However, we need more information (sentence)
- **Según los datos, el plan funciona** — According to the data, the plan works (choice)
- **Por eso, propongo que probemos otra opción** — Therefore, I propose that we try another option (cloze)
- **Lo que más me preocupa es el coste** — What worries me most is the cost (listen)
- **Sugiero que escuchemos otra perspectiva** — I suggest that we listen to another perspective (sentence)
- **En mi opinión, debemos escuchar a todos. Creo que esta propuesta es útil.** — In my opinion, we must listen to everyone. I think this proposal is useful. (cloze)
- **Lo que más me preocupa es el coste. Sugiero que escuchemos otra perspectiva.** — What worries me most is the cost. I suggest that we listen to another perspective. (cloze)

### Future Workshop

- **Si tuviera más tiempo, aprendería otro idioma** — If I had more time, I would learn another language (listen)
- **Si tenemos tiempo, visitaremos el museo** — If we have time, we will visit the museum (sentence)
- **Me gustaría que vinieras mañana** — I would like you to come tomorrow (choice)
- **Cuando termine el proyecto, descansaré** — When I finish the project, I will rest (cloze)
- **Ojalá podamos trabajar juntos** — I hope we can work together (listen)
- **Para entonces, habremos terminado** — By then, we will have finished (sentence)
- **Es posible que cambien los planes** — It is possible that the plans will change (choice)
- **A menos que llueva, saldremos temprano** — Unless it rains, we will leave early (cloze)
- **Haría falta más ayuda para lograrlo** — More help would be needed to achieve it (listen)
- **En cuanto sepamos la fecha, te avisaremos** — As soon as we know the date, we will let you know (sentence)
- **Si tuviera más tiempo, aprendería otro idioma. Si tenemos tiempo, visitaremos el museo.** — If I had more time, I would learn another language. If we have time, we will visit the museum. (cloze)
- **Haría falta más ayuda para lograrlo. En cuanto sepamos la fecha, te avisaremos.** — More help would be needed to achieve it. As soon as we know the date, we will let you know. (cloze)

### Culture Gallery

- **Esta es la artista cuyo trabajo admiramos** — This is the artist whose work we admire (listen)
- **El cuadro representa una tradición local** — The painting represents a local tradition (sentence)
- **Se dice que esta historia es muy antigua** — It is said that this story is very old (choice)
- **Aunque no conozca la canción, puedo escuchar** — Even if I do not know the song, I can listen (cloze)
- **Quien quiera participar puede inscribirse** — Whoever wants to participate can register (listen)
- **Lo interesante es cómo cambia la tradición** — What is interesting is how the tradition changes (sentence)
- **No solo es bonito, sino también significativo** — It is not only beautiful, but also meaningful (choice)
- **Me sorprendió que hubiera tantas personas** — I was surprised that there were so many people (cloze)
- **Conviene distinguir los hechos de las opiniones** — It is useful to distinguish facts from opinions (listen)
- **Es fundamental que respetemos otras costumbres** — It is essential that we respect other customs (sentence)
- **Esta es la artista cuyo trabajo admiramos. El cuadro representa una tradición local.** — This is the artist whose work we admire. The painting represents a local tradition. (cloze)
- **Conviene distinguir los hechos de las opiniones. Es fundamental que respetemos otras costumbres.** — It is useful to distinguish facts from opinions. It is essential that we respect other customs. (cloze)

### Sanctuary Summit

- **¿Sería posible cambiar la fecha?** — Would it be possible to change the date? (listen)
- **Te agradecería que revisaras el informe** — I would appreciate it if you reviewed the report (sentence)
- **Buscamos una solución que beneficie a todos** — We are looking for a solution that benefits everyone (choice)
- **Hemos reducido los gastos sin perder calidad** — We have reduced expenses without losing quality (cloze)
- **Organizamos turnos para que nadie se canse** — We organize shifts so that nobody gets tired (listen)
- **Si hubiéramos actuado antes, habríamos ahorrado tiempo** — If we had acted earlier, we would have saved time (sentence)
- **A pesar de las dificultades, seguimos adelante** — Despite the difficulties, we keep moving forward (choice)
- **Lo resolveremos siempre que colaboremos** — We will solve it provided that we work together (cloze)
- **Llegamos a un acuerdo después de debatir** — We reached an agreement after debating (listen)
- **Con tal de que todos ayuden, terminaremos a tiempo** — Provided that everyone helps, we will finish on time (sentence)
- **¿Sería posible cambiar la fecha? Te agradecería que revisaras el informe.** — Would it be possible to change the date? I would appreciate it if you reviewed the report. (cloze)
- **Llegamos a un acuerdo después de debatir. Con tal de que todos ayuden, terminaremos a tiempo.** — We reached an agreement after debating. Provided that everyone helps, we will finish on time. (cloze)

### Voyager Lookout

- **Por un lado, aprendí mucho; por otro, necesito practicar** — On the one hand, I learned a lot; on the other, I need to practise (listen)
- **El hecho de que sea difícil no significa que sea imposible** — The fact that it is difficult does not mean that it is impossible (sentence)
- **Cuanto más practico, más confianza tengo** — The more I practise, the more confidence I have (choice)
- **Me alegra haber ayudado a mis amigos** — I am glad to have helped my friends (cloze)
- **De haberlo sabido, habría elegido otra ruta** — Had I known, I would have chosen another route (listen)
- **No fue hasta ayer cuando entendí el problema** — It was not until yesterday that I understood the problem (sentence)
- **Puede que me equivoque, pero quiero intentarlo** — I may be wrong, but I want to try (choice)
- **En conclusión, la experiencia mereció la pena** — In conclusion, the experience was worth it (cloze)
- **Seguiré aprendiendo por mucho que ya sepa** — I will keep learning no matter how much I already know (listen)
- **A medida que aprendo, descubro nuevas preguntas** — As I learn, I discover new questions (sentence)
- **Por un lado, aprendí mucho; por otro, necesito practicar. El hecho de que sea difícil no significa que sea imposible.** — On the one hand, I learned a lot; on the other, I need to practise. The fact that it is difficult does not mean that it is impossible. (cloze)
- **Seguiré aprendiendo por mucho que ya sepa. A medida que aprendo, descubro nuevas preguntas.** — I will keep learning no matter how much I already know. As I learn, I discover new questions. (cloze)

## Delivery and integration

- Supply editable source (Figma/Illustrator/PSD or equivalent), sRGB exports, transparent backgrounds for characters/objects, and optimized PNG/WebP. Use SVG for editable brand vectors and retain the approved PNG navigation masters.
- Use lowercase kebab-case paths listed in ARTWORK-ASSETS.csv. CSV entries enumerate all poses and fitted overlays individually.
- For each export, provide purpose, alt description, crop/safe zone, and anchor/pivot metadata. Provide a contact sheet for approval.
- For character animation, deliver editable rig/source plus a sprite atlas or agreed runtime format; confirm playback tooling before exporting proprietary animation files. Static pose exports remain usable without another dependency.
- Verify every character/outfit alignment on iPhone and iPad. Test locked, selected, success, retry, and reduced-motion states.
- Production order: approve a style sheet and one companion; complete one puppy/kitten/axolotl set; world/sanctuary backgrounds; remaining character variants; equipment and vocabulary; brand exports and final polish.

## Already handled outside artwork

Green/coral answer states with symbols, bounce/wobble feedback, progress fills, shell flights, sparkles, badge announcements, button press motion, page entrances, speech-bubble transitions, simple character bobbing, and sound/haptic controls are implemented in code. Three original synthesized game chimes are bundled; they do not require visual artwork.
