# ShowOff — Game Design Document

> **"Knowing the right answer is only half the game. Playing it correctly is the other half."**

## 1. High-Level Vision

**ShowOff** is a single-player roguelike trivia deckbuilder inspired by the synergistic scoring, deck manipulation, and ante progression of *Balatro*, fused with the card-based word/trivia answer construction of *Krillion*.

Instead of selecting multiple-choice buttons or typing freely on a keyboard, players answer trivia questions by **selecting, ordering, and playing Answer Cards** drawn from an evolving deck. Scoring is driven by both **knowing the answer** and **crafting high-value card combinations** (repeated letters, matching suits, full-hand clears, enhancements, and passive Scholar modifiers).

### Aesthetic Identity
- **Theme:** Late-night retro television trivia game show meets vintage academic flashcards and arcade CRT broadcast telemetry.
- **Visual Direction:** Deep velvet studio darks (`#0b0d14`, `#121622`), warm cream tactile flashcards (`#f5eedc`), marquee gold (`#f5b935`), electric cyan Knowledge Points (`#22d3ee`), and crimson-magenta Multipliers (`#f43f5e`), paired with a crisp four-color suit palette (Hearts crimson, Diamonds sky-gold/amber, Clubs emerald, Spades slate-indigo) and subtle optional CRT scanlines.

---

## 2. Core Gameplay Loop

1. **Deck Selection:** Player chooses a Starting Deck (plus an optional run seed).
2. **Ante & Round Entry:** Each Ante consists of 3 rounds: **Pop Quiz**, **Midterm**, and **Final Exam** (Boss round). Each round sets a target score and base reward.
3. **Question & Answer-Aware Draw:** A trivia question is drawn without repeating prior run questions; a 10-card hand is drawn using the hybrid Answer-Aware Drawing System.
4. **Construct Answer:** Player selects cards from hand into the Answer Tray in exact character/token order and may reorder cards via click or drag-and-drop.
5. **Live Combination Preview:** Before submission, the tray displays the live spelled string and the **highest applicable Answer Combination** without spoiling whether the answer is correct.
6. **Submit or Pivot:**
   - **Play Answer:** Consumes 1 Hand. If valid, runs the deterministic Balatro-style scoring cascade (`Knowledge Points × Multiplier`). If invalid, awards 0 points (unless modified by a Scholar/Boss).
   - **Discard:** Consumes 1 Discard to replace up to 5 unwanted cards while preserving answer constructibility.
   - **Skip Question:** Consumes 1 Question Skip (limited per round) to swap to a fresh question and redraw a hand.
7. **Round End:** Reaching or exceeding the Target Score clears the round and awards currency (base reward + remaining hands bonus + streak bonus). Exhausting all Hands before reaching the Target Score ends the run.
8. **Shop & Progression (Phases 3–4):** Between rounds, players spend currency on Scholars, Consumables, Booster Packs, and deck modifications, progressing through 8 Antes and unlocking Endless Mode.

---

## 3. Answer Card System & Suits

### Card Types
- **Letter Cards (`A–Z`):** Base points scaled by letter frequency/rarity (2–10 pts).
- **Number Cards (`0–9`):** Used for historical dates, mathematics, measurements, and numerical trivia (4–5 pts).
- **Word Cards (Phase 3+):** Complete tokens (`PACIFIC`, `TRUE`, `FALSE`, `OXYGEN`, etc.) for specialized formats.
- **Compound Cards (Phase 3+):** Multi-character chunks (`TH`, `CH`, `SH`, `ING`, `ON`, `ER`) that compress long answers and enable minimalist synergies.
- **Wildcards (Phase 3+):** Player-assigned character substitutions with lower base points unless boosted by Scholars.

### Card Suits
Every card carries one of four suits: **Hearts**, **Diamonds**, **Clubs**, **Spades**.
Duplicate letters/digits across different suits allow strategic routing toward **Flush** or **Rainbow** combinations and suit-specific Scholar triggers.

### Card Enhancements (Phase 3+)
`Foil` (+Knowledge Points), `Holographic` (+Mult), `Golden` (currency), `Glass` (high ×Mult with break risk), `Lucky` (probabilistic bonus), `Reinforced` (destruction immunity), `Echo` (retrigger), `Blank` (temporary shift).

---

## 4. Hybrid Answer-Aware Drawing System

A purely random draw from an 80+ card deck would frequently produce impossible trivia hands. Conversely, always dealing only exact answer cards would trivialize deckbuilding. ShowOff bridges both requirements via a deterministic, deck-respecting hybrid algorithm:

1. **Question Compatibility:** Prefer unused questions whose canonical or accepted answer fits within `handSize` (10 cards) and aligns with the round's difficulty weights.
2. **Deck-First Answer Coverage:** Search the player's shuffled `drawPile` (reshuffling `discardPile` if depleted) to pull real deck cards that construct the answer, preserving the player's suits, point values, and enhancements.
3. **Non-Mutating Fallback:** Only if the deck genuinely lacks a required character after reshuffling, generate a clearly stamped **Temporary Fallback Card** (`isTemporary: true`, `1 pt`). Temporary cards are never added to `permanentDeck` or `discardPile`.
4. **Blended Distractors & Shuffle:** Fill remaining hand slots up to `handSize` with natural `drawPile` draws biased toward the question's primary card kind (letters vs numbers) so the answer is concealed among plausible distractors, then shuffle all positions with `SeededRNG`.
5. **Discard Safety Recovery:** Discarding unwanted cards draws natural replacements first, then validates `canConstructTarget` against the question's valid answers. If the player discarded a needed character and natural replacements didn't cover it, trailing distractor slots are swapped for required characters from the `drawPile`/`discardPile` (or temporary fallback if exhausted) and shuffled into the newly drawn slots.

---

## 5. Trivia System & Validation

- **11 Categories:** General Knowledge, Science, History, Geography, Mathematics, Technology, Entertainment, Literature, Sports, Gaming, Pop Culture.
- **Difficulties & Base Knowledge Points:** Easy (`50`), Medium (`100`), Hard (`200`).
- **Validation Rules:**
  - Case-insensitive matching.
  - Whitespace and non-alphanumeric punctuation stripped during normalization (`normalizeAnswer`).
  - Supports `acceptedAnswers` (alternative spellings, abbreviations, numeric forms), ordered token concatenation, compound tokens, word cards, and assigned wildcards.
  - Empty submissions or unassigned wildcards are rejected.

---

## 6. Answer Combinations

Evaluated in order; by default, the **highest applicable multiplier** is used as the base multiplier (upgradable during a run).

| Combination | Requirement | Base Mult | Design Balance Note |
|---|---|---:|---|
| Standard Answer | Correct/valid card arrangement | 2× | Always available fallback |
| Double Letter | At least 2 identical played characters | 3× | Rewards repeated letters/digits |
| Triple Letter | At least 3 identical played characters | 4× | High-value duplicate payoff |
| Flush | All played cards share 1 suit (`minCards: 3`) | 5× | `minCards: 3` prevents 2-card trivial flushes |
| Rainbow | All 4 suits represented in played cards | 6× | Requires ≥4 cards across all suits |
| Pure Knowledge | No wildcards, hints, or temp fallback cards (`minCards: 6`) | 7× | `minCards: 6` rewards long unassisted answers without overriding Standard/Double/Triple/Flush/Rainbow on short answers |
| Perfect Answer | All 10 cards in hand played | 10× | Rare full-hand mastery (compound/long answers) |
| Royal Answer | All played cards are enhanced (`minCards: 2`) | 15× | Endgame deckbuilding payoff |

---

## 7. Deterministic Scoring Engine

`Final Score = round(Knowledge Points × Multiplier)`

**Evaluation Order (and UI Animation Sequence):**
1. **Validation:** Incorrect answer ⇒ `0` points, consumes 1 Hand (unless modified).
2. **Base Question Points:** Add difficulty base Knowledge Points (`50` / `100` / `200`).
3. **Individual Card Activation (Play Order):** For each played card (and Echo/Scholar retriggers):
   - Add card base points
   - Apply enhancement Knowledge Points (`Foil`) or additive Mult (`Holographic`) or multiplicative Mult (`Glass`)
4. **Answer Combination Activation:** Set/add highest combination multiplier (`×Mult`).
5. **Passive Modifiers (Scholars):** Left-to-right activation across equipped Scholars based on timing hooks.
6. **Final Score & Round Total Update.**

---

## 8. Roguelike Systems (Phases 3–5 Roadmap)

- **Scholars (Max 5 slots):** Passive modifiers such as *The Scholar*, *The Historian*, *The Linguist*, *The Gambler*, *Photographic Memory*, *The Perfectionist*, *The Valedictorian*, etc., implemented via a declarative effect/condition system.
- **Consumables (Max 2 slots initially):** *Dictionary*, *Encyclopedia*, *Eraser*, *Photocopier*, *Time Machine*, *Cheat Sheet*, *Research Paper*, *Lucky Guess*, *Open Book*, *High Stakes*.
- **8-Ante Progression & Endless Mode:** Pop Quiz → Midterm → Final Exam (Boss) per Ante, scaling target scores via `src/data/balance.json`.
- **Bosses:** *The Professor*, *The Librarian*, *The Examiner*, *The Mathematician*, *The Linguist*, *The Clock*, *The Principal*, *The Final Exam*.
- **Shop & Economy:** Round rewards + interest + rerolls, buying Scholars/Consumables/Cards/Booster Packs, upgrading combinations, removing/enhancing cards.
- **8 Starting Decks:** Standard, Alphabet, Numerical (unlocked initially) + Academic, Wild, Lucky, Specialist, Minimalist (unlockable).

---

## 9. Architectural Decisions & Gameplay Assumptions

1. **Pure Engine Isolation:** All game rules reside in `src/engine/*.ts` as pure TypeScript functions taking explicit state/RNG inputs, enabling deterministic Vitest testing, future server-side validation, or multiplayer synchronization.
2. **Data-Driven Balancing:** Point values, combination thresholds/multipliers, Ante target curves, deck recipes, and questions live in `src/data/*.json` rather than React components.
3. **Seeded Determinism:** `SeededRNG` (`xmur3` + `mulberry32`) serializes its internal integer state into `PersistedSaveData`, ensuring exact run reproducibility across browser reloads.
4. **Future Extensibility:** `TriviaQuestion`, `AnswerCard`, `ScholarCard`, `ConsumableCard`, `BossDefinition`, and `PersistedSaveData` include versioned schemas and future-ready fields (e.g., `source`, `enhancement`, `assignedValue`, `isTemporary`) so Phases 3–6 and eventual online leaderboards require additive extensions rather than breaking rewrites.
5. **Gameplay Assumptions:**
   - Standard prototype questions use canonical answers between 2 and 9 alphanumeric characters so every question fits cleanly within a 10-card hand without requiring compound cards yet.
   - `Flush` requires ≥3 cards and `Pure Knowledge` requires ≥6 cards (configurable in `src/data/balance.json`) so shorter answers showcase Standard, Double Letter, and Triple Letter combinations naturally.
   - Players may rearrange cards in the Answer Tray both via tactile arrow buttons (great for touch/keyboard) and drag-and-drop.
