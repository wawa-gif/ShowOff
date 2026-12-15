# ShowOff — A Trivia Roguelike Deckbuilder

> **Knowing the right answer is only half the game. Playing it correctly is the other half.**

**ShowOff** is a single-player roguelike trivia deckbuilder built with React, TypeScript, Vite, Tailwind CSS, Zustand, and Motion. Instead of clicking multiple-choice options or typing freely, players construct trivia answers by selecting, ordering, and playing Letter and Number cards from their hand to trigger Balatro-inspired Answer Combinations and score multipliers.

---

## Current Status (Phase 1 & Phase 2 Prototype)

- **Playable Core Loop:** Select a starting deck, answer trivia questions using cards drawn from your deck, reorder selected cards, discard unwanted cards, skip unfavorable questions, inspect your draw/discard piles, clear Ante targets, and progress through rounds.
- **Hybrid Answer-Aware Draw Engine:** Guarantees every dealt question is constructible from your hand while preserving deck composition, randomized card positions, distractors, and safe discard recovery without silently mutating your permanent deck.
- **Deterministic Scoring & Combinations:** Supports 8 Answer Combinations (`Standard`, `Double Letter`, `Triple Letter`, `Flush`, `Rainbow`, `Pure Knowledge`, `Perfect Answer`, `Royal Answer`) and step-by-step animated score breakdowns.
- **48 Verified Trivia Questions:** Spans all 11 categories (`General Knowledge`, `Science`, `History`, `Geography`, `Mathematics`, `Technology`, `Entertainment`, `Literature`, `Sports`, `Gaming`, `Pop Culture`) across Easy, Medium, and Hard difficulties.
- **Retro Game-Show Presentation:** Late-night TV broadcast UI, tactile cream flashcards with 4-color suits, synthesized Web Audio API sound effects, toggleable CRT scanlines, reduced-motion accessibility, and LocalStorage run persistence.

---

## Tech Stack

- **Frontend:** React 19 + TypeScript (strict mode)
- **Build & Dev:** Vite 6
- **Styling:** Tailwind CSS v4 + custom arcade/CRT CSS
- **Animations:** Motion (`motion/react`)
- **State:** Zustand v5 + versioned LocalStorage persistence
- **Audio:** Web Audio API procedural sound synthesizer
- **Testing:** Vitest

---

## Setup & Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run automated test suite
npm test

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

### Deployment (GitHub Pages)

This repository includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) which automatically runs `npm test`, builds `./dist` with `base: './'`, and deploys to GitHub Pages on every push to `main`.

To enable it once in GitHub: open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.

---

## Controls & Shortcuts (Gameplay)

- **Click a card in hand:** Select it into the Answer Tray (appends to end) or deselect it.
- **Answer Tray:** Click any placed card to remove it, use `◀` / `▶` arrows to shift order, or **drag and drop** cards into a new position.
- **Keyboard:**
  - `A–Z` or `0–9`: Select the first matching unselected card in your hand.
  - `Backspace`: Remove the last card from the Answer Tray.
  - `Enter`: Submit answer (or advance after scoring feedback).
  - `Escape`: Clear current card selection.

---

## Project Structure

```text
src/
├── components/
│   ├── cards/          # Tactile AnswerCardView
│   ├── common/         # SuitIcon SVGs, Modal
│   └── gameplay/       # ScoreboardPanel, StageHeader, QuestionDisplay, AnswerTray, ScoringFeedbackOverlay, HandDock, DeckInspectorModal
├── data/
│   ├── balance.json    # Tunable points, combinations, Antes, round defaults
│   ├── decks.json      # Starting deck configurations
│   ├── scholars.json   # Scholar definitions (Phase 3 ready)
│   ├── consumables.json# Consumable definitions (Phase 3 ready)
│   ├── bosses.json     # Boss definitions (Phase 4 ready)
│   └── questions/
│       └── coreQuestions.json
├── engine/             # Pure deterministic game logic (no UI dependencies)
│   ├── randomEngine.ts
│   ├── cardEngine.ts
│   ├── deckEngine.ts
│   ├── answerValidator.ts
│   ├── drawEngine.ts
│   ├── combinationEngine.ts
│   ├── scoringEngine.ts
│   └── progressionEngine.ts
├── screens/            # MainMenu, DeckSelection, Gameplay, Results, Settings
├── stores/             # Zustand run/settings/stats store
├── tests/              # Vitest unit & constructibility suites
├── types/              # Strongly typed domain contracts
└── utilities/          # Web Audio API synth & versioned LocalStorage helpers
```
