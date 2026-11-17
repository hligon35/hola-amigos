# Four-phase gameplay expansion

## Phases 1 and 2 — Progression, curriculum and adaptive learning (implemented)

Difficulty labels describe game content, not certified language proficiency.

| Difficulty | Theme | Chapters | Objectives | Required mastered | Learning-shell target |
| --- | --- | --- | --- | --- | --- |
| Beginner | Cove Explorer | 8 | 51 | 41 | 300 |
| Intermediate | Island Adventurer | 6 | 66 | 53 | 750 |
| Advanced | World Voyager | 6 | 72 | 58 | 1,500 |

Every difficulty requires its chapters, shell target and 80% objective mastery,
rounded up. First unassisted answers earn 5 learning shells; assisted first
answers earn 2 instead. Scheduled unassisted reviews on new days earn 3 (five
awards per objective); first mastery earns 10. These earnings enter the spendable
wallet, but purchases never reduce permanent progression. Rescue, daily and sibling
bonuses do not count toward difficulty targets. Immediate repeats do not earn
extra progression shells. Maximum per objective is 30, or 27 with assisted first
completion. Even with help on every first answer, available totals are 1,377,
1,782 and 1,944 respectively. Advanced learners may need more scheduled reviews
after reaching minimum mastery to reach the shell target.

Mastery requires three scheduled successful review days, recognition and recall
evidence, and memory level 3+. Errors can lower current mastery; earned shells
and unlocked difficulties remain permanent. The system uses local device time;
it is not a competitive, tamper-proof scoring service.

### Curriculum

Beginner retains the six original chapters and adds Home Harbor (articles,
agreement and possession) and Morning Meadow (present tense, negation and likes).
Intermediate adds travel, cooking, school projects, wellbeing conversations,
nature and community scenarios. Concepts include plans, obligations, reasons,
comparisons, completed past events and past background.

Advanced adds lighthouse narration, council opinions, future hypotheses, cultural
explanation, sanctuary negotiation and reflection. Material includes imperfect
versus preterite, past perfect, subjunctive patterns, conditionals, relative clauses
and connected discourse. Discovery cards contain grammar explanations and worked
Spanish/English examples. This is a structured practice curriculum, not proof of
fluency or exhaustive coverage of a CEFR level.

### Adaptive practice and varied contexts

Listening, meaning choices, scrambled sentence assembly and written recall share
stable objective IDs. Recognition distractors favor related skills in the same
difficulty. Answer positions vary. Contextual recall prompts put learned language
into chapter situations. Explicit regional/paraphrased alternatives include
billete/boleto; the engine does not claim to accept every valid translation.
Input is case-, accent- and punctuation-tolerant; canonical spelling is displayed.

Practice selects due material before optional early practice, then prioritizes weak
memory levels and lower accuracy. It fills missing recognition/recall evidence
first, then alternates formats. Queues contain at most eight objectives. Skill-group
summaries aggregate multiple objectives, so one phrase does not certify a whole
category. Early practice remains available without additional progression credit.

### Finales and interface

Each chapter ends with two finale steps. New chapters teach individual phrases
first, then combine familiar material into longer contextual responses. Finales
skip discovery and require independent success to advance. Clues and unlimited
retries remain available; assisted success resets the same step for another
attempt. Retries cannot duplicate rewards or pets. Pausing retains progress.

Maps are divided by difficulty, with locked previews and model-level route guards.
Journey and family views display shell requirements and mastery. Group summaries
and phrase details are expandable. Sanctuary animal types follow chapter content.
The Festival Friend badge remains tied to the original six rescues.

### Saves and validation

Save version 3, storage key and all previously released objective IDs are unchanged.
Versions 1/2 retain their pets, equipment, wallet, chapter state and attempt history
on migration. Historical correct objectives receive conservative 2-shell
progression credit without paying the wallet again or inventing mastery evidence.
Existing completed chapters and earned difficulty unlocks survive the curriculum
expansion. New chapters are available to revisit; other learners use expanded
requirements. No previously earned difficulty unlock is removed.

Tests cover the entire three-tier journey, assisted shell budgets, locked routes,
finale resets, rewards, adaptive ordering/formats, content consistency and old-save
preservation. Web/iOS exports check bundling. Physical-device play-throughs and
learner evaluation remain release work.

## Phase 3 — Adventure, story and pets (implemented; details below)

- Interactive multi-step scenes for ordering food, following clues and helping
  recurring characters through Spanish choices.
- A continuing story, connected discoveries and new destinations.
- Pets that understand learned commands, participate in missions and develop bonds.
- Cooperative family goals preserving individual progress.

## Phase 4 — Speaking, listening and release polish (planned)

- Optional recording and playback, microphone consent and deletion controls.
- Pronunciation feedback only after service validation.
- Varied voices, short conversations and less English support.
- Accessibility, artwork, offline/update checks, iPhone/iPad play-throughs and
  learning/reward balance based on actual use.

Committing source does not publish an OTA update or signed native build.

## Phase 3 implementation update

The friendship-map adventure now has a three-step Spanish-choice scene for every
chapter, with recurring keeper/pet roles and sequential map-page discoveries.
Scenes require completed lessons and the previous discovery. Correct choices move
the scene forward; wrong choices have no penalty. Story completion pays 15 shop
shells once and contributes to the chapter pet's bond. It never awards mastery or
learning shells. Story progress resumes from saved steps.

Rescued pets can learn Ven aquí, Busca la pelota and Descansa. Correct typed
commands are recorded once. A pet that knows the search command can scout in its
chapter's story, revealing a clue. Bond grows through three trained commands and
one story discovery, reaching Adventure partner at four points. No bond decay or
absence penalty is applied. There is no speech recognition in this phase.

Each difficulty has a cooperative discovery quest: at least two different local
explorers must independently finish one story scene in that difficulty. A one-time
20-shop-shell reward goes to currently eligible explorers. Learning progress stays
separate; profiles added after the reward is claimed do not receive it again.

Optional validated story, training and familyQuests fields extend save v3 without
changing existing keys or data. Older saves need no backfill. Tests cover pause/
restore, prerequisites, retries, repeated claims, bonds and progression isolation.
Phase 3 is implemented; physical-device verification remains phase 4 work.

## Phase 4 implementation update

Speaking studio, six short conversations, available Spanish voice variation,
difficulty-based speech rate and local recording controls are implemented. See
[PHASE4-RELEASE.md](PHASE4-RELEASE.md) for privacy, native-build requirements and
remaining release checks. Automated pronunciation scoring is not claimed. Physical
iPhone/iPad verification and the full artwork set remain outstanding release work.
