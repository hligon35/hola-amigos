# Four-phase gameplay expansion

## Phase 1 — Progression and mastery (implemented)

The existing six chapters and 35 learning objectives belong to Cove Explorer.
Difficulty names are game milestones, not certified language-proficiency ratings.

| Difficulty | Theme | Learning shells earned within that difficulty | Completion |
| --- | --- | --- | --- |
| Beginner | Cove Explorer | 300 | Unlock Island Adventurer |
| Intermediate | Island Adventurer | 750 | Unlock World Voyager |
| Advanced | World Voyager | 1,500 | Earn World Voyager mastery badge |

Every difficulty requires all its chapters, its shell target, and mastery of at
least 80% of its objectives (rounded up). Beginner therefore requires all six
chapters, 300 learning shells and 28 of 35 objectives mastered. Higher difficulties
have definitions and gates but no curriculum yet; they are explicitly labeled
as coming later. An empty curriculum can never count as completed. Future
missions carry a difficulty ID; model-level checks enforce both difficulty and
chapter prerequisites, including direct route access.

### Shell rules

| Learning event | Progression shells | Limit |
| --- | --- | --- |
| First correct answer without hints or earlier misses | 5 | Once per objective |
| First correct answer with hints or retries | 2 | Once per objective; replaces the 5-shell award |
| Scheduled unassisted review on a new calendar day | 3 | Five rewards per objective |
| First mastery | 10 | Once per objective |

These earnings also enter the spendable wallet. The progression total is derived
from each objective's bounded reward ledger and is never reduced by purchases.
Rescue bonuses, daily rewards, sibling rewards and pet care do not add to learning
shell totals. Early repeats, helped reviews and multiple reviews of a phrase on
the same calendar day do not earn additional learning shells. Mission replays can
reinforce memory but do not earn scheduled-review rewards.

An objective can supply up to 30 learning shells, or 27 if its first completion
was assisted. All 35 beginner objectives together provide 945–1,050, so the
300-shell requirement is attainable without perfect first attempts. The mastery
requirement prevents accumulating shells on a small subset of objectives to skip
the rest. Intermediate and advanced targets must be checked against their new
curricula during phase 2.

### Mastery and memory

Mastery requires three successful scheduled unassisted reviews on distinct local
calendar days, evidence of both recognition and recall, and memory level 3 or
higher. Initial teaching answers establish exercise-format evidence but do not
count toward the three retained-review days. Recall reviews require writing the
Spanish phrase from its meaning; recognition reviews use listening with meaning
choices. These are format variants of existing material; new contexts and broader
skill transfer are phase 2 work. Matching/listening games also record recognition.

Stages are Learning (no correct answer yet), Practicing, Confident (memory level
2+), and Mastered. Mistakes reset the memory interval level; clues lower it.
Current mastery may therefore drop, but previously awarded shells and unlocked
difficulties are permanent. The review reward cap never prevents further practice
or earning mastery later. Scheduling remains 1, 3, 7, 14 and 30 days as successful
recall develops. This is a personal, offline progression system; device time and
editable backups are not a tamper-proof competitive scoring system.

### Existing saves

Save version 3 migrates versions 1 and 2 while retaining explorers, pets,
equipment, wallet balance, chapter state and attempt history. An existing correct
objective gets a conservative 2-shell progression credit because earlier saves
cannot prove unassisted answers. This credit does not pay into the wallet again.
Historical memory levels and schedules remain, but missing evidence is never
invented: retained-review days and exercise formats start empty. New fields are
validated on restore. The existing storage key stays in use.

### Visible experience

Journey and family views expose learning-shell progress, chapter requirements and
mastered-objective counts. Journey includes expandable difficulty rules and phrase
mastery details. Current progression is visible without opening a separate screen;
long rule explanations and phrase lists stay collapsed on mobile.

## Phase 2 — Curriculum and adaptive learning (planned)

- Expand beginner coverage and author intermediate/advanced curricula with actual
  increases in vocabulary, grammar, sentence complexity and independence.
- Extend the existing discovery step with visual explanations and worked examples.
- Group objectives into transferable skills and introduce varied contexts and
  question banks rather than treating one phrase as proof of a broad skill.
- Target weak skills, balance review formats, and add chapter finales combining
  several skills with fewer clues and unlimited retries.
- Validate content, answer alternatives, shell budgets, difficulty gates and
  migration when objective IDs or counts change; preserve earned unlocks.

## Phase 3 — Adventure, story and pets (planned)

- Add multi-step missions: ordering food, following clues, making requests and
  helping recurring characters through Spanish choices.
- Connect destinations through a continuing story and meaningful discoveries.
- Let pets understand learned commands, participate in missions and develop bonds.
- Add cooperative family objectives while preserving individual learning progress.

## Phase 4 — Speaking, listening and release polish (planned)

- Add optional listen-and-repeat recording and local playback with explicit
  microphone permission and clear recording deletion controls.
- Evaluate pronunciation feedback separately; do not claim scoring until verified.
- Add varied voices, short conversations and progressively reduced English support.
- Finish accessibility, original artwork integration, offline and update checks,
  iPhone/iPad play-throughs and reward/learning balance based on real use.

Only phase 1 is implemented by this change. No deployment, signed build or OTA
publication is implied by committing the source.
