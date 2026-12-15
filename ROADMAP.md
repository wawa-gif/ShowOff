# ShowOff — Development Roadmap

This document tracks implementation across the six planned development phases.

---

## Phase 1 — Project Foundation
- [x] Inspect repository and establish Vite + React + TypeScript + Tailwind CSS v4 project
- [x] Configure Vitest, strict TypeScript, and modular `src/` architecture
- [x] Author `GAME_DESIGN.md`, `ROADMAP.md`, and `README.md`
- [x] Define strongly typed domain interfaces in `src/types/game.ts`
- [x] Create configurable data files (`balance.json`, `decks.json`, `scholars.json`, `consumables.json`, `bosses.json`)
- [x] Implement Zustand state store (`useGameStore.ts`) with LocalStorage persistence
- [x] Establish retro late-night TV game show / flashcard visual design system (`index.css`, `SuitIcon`, `AnswerCardView`)
- [x] Build Main Menu, Deck Selection, and Settings modal

## Phase 2 — Core Playable Prototype
- [x] Implement deterministic `SeededRNG` (`randomEngine.ts`)
- [x] Implement Letter Cards and Number Cards (`cardEngine.ts`)
- [x] Implement Starting Deck generation and sorting (`deckEngine.ts`)
- [x] Implement Answer-Aware Drawing System with non-mutating temporary fallback & discard recovery (`drawEngine.ts`)
- [x] Author 48 verified trivia questions across all 11 categories & 3 difficulties (`coreQuestions.json`)
- [x] Implement Answer Validation with case/whitespace/punctuation normalization & alternative answers (`answerValidator.ts`)
- [x] Implement Answer Combination detection (`combinationEngine.ts`)
- [x] Implement Deterministic Scoring Engine with ordered animation steps (`scoringEngine.ts`)
- [x] Implement Ante/Round Progression engine (`progressionEngine.ts`)
- [x] Build Gameplay Screen (Scoreboard HUD, Stage Header, Question Card, Answer Tray with click + drag-and-drop reordering, Scoring Feedback overlay, Hand Dock, Deck Inspector)
- [x] Implement Web Audio API synthesized retro game-show SFX (`audioEngine.ts`)
- [x] Write and pass Vitest suites covering validation, constructibility, discards, combinations, scoring, randomness, and progression
- [x] Verify live gameplay and responsive viewports in browser

## Phase 3 — Strategic Card Mechanics
- [ ] Activate Wildcards with interactive character picker modal
- [ ] Activate Compound Cards (`TH`, `CH`, `SH`, `ING`, `ON`, `ER`) and Word Cards
- [ ] Enable Card Enhancements (`Foil`, `Holographic`, `Golden`, `Glass`, `Lucky`, `Reinforced`, `Echo`, `Blank`) in gameplay & deck generation
- [ ] Implement Scholar passive effect engine (`scholarEngine.ts`) & drag-to-reorder Scholar rack
- [ ] Implement Consumable card engine (`consumableEngine.ts`) & deck-modification confirmation dialogs
- [ ] Upgrade step-by-step animated scoring sequence for card retriggers & Scholar activations

## Phase 4 — Roguelike Systems
- [ ] Implement Boss Round mechanics & pre-round Boss preview banners (`bossEngine.ts`)
- [ ] Implement Shop Screen (`shopEngine.ts`): buy Scholars, Consumables, Answer Cards, Booster Packs, Reroll, Sell, Card Removal/Upgrade
- [ ] Implement Booster Pack opening flow (Letter, Number, Scholar, Research, Enhancement, Wildcard packs)
- [ ] Connect Round Won currency rewards + interest bonuses directly into Shop transition
- [ ] Implement full 8-Ante progression loop with Boss rounds on Final Exam

## Phase 5 — Content Expansion
- [ ] Expand trivia database from 48 to 300+ verified questions across all categories and types (Fill-in-blank, True/False, Word-card MC)
- [ ] Implement all 15+ Scholars and all 8 Boss encounters
- [ ] Implement unlockable Starting Decks (Academic, Wild, Lucky, Specialist, Minimalist)
- [ ] Build Collection, Statistics, and Achievements screens
- [ ] Implement Endless Mode (Ante 9+)

## Phase 6 — Polish and Optimization
- [ ] Add procedural/toggleable retro synth background music track alongside SFX
- [ ] Enhance card deal, discard, glass-shatter, and CRT visual effects
- [ ] Full keyboard & screen-reader accessibility audit
- [ ] Progression & economy balance tuning pass
- [ ] Production optimization & deployment setup

---

## Unresolved Issues & Technical Limitations
- **Phase 3–5 Systems Pending Activation:** Scholars, Consumables, Shop/Booster Packs, Boss Round modifiers, and Wildcard/Compound/Word card interactions are scaffolded in types, data files, and stage racks (`StageHeader`) and will be activated in Phases 3 and 4.
- **Question Pool Size:** `src/data/questions/coreQuestions.json` currently contains 48 verified trivia questions (all confirmed constructible across Standard, Alphabet, and Numerical starting decks); Phase 5 will expand this to 300+ questions.
- **Responsive Mobile Compacting:** On narrow viewports (`< 640px`), the placeholder `Items` consumable rack is hidden in `StageHeader` to keep the Answer Cards and action buttons cleanly readable without horizontal overflow.
- **Audio & Assets:** Audio currently uses procedural Web Audio API synthesis with no background music track yet (planned for Phase 6).
