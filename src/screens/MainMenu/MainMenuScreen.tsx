import {
  Archive,
  BarChart3,
  BookOpen,
  ChevronRight,
  Info,
  Palette,
  Play,
  Radio,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { Modal } from '@/components/common/Modal';
import { createLetterCard } from '@/engine/cardEngine';
import { CollectionModal } from '@/screens/Collection/CollectionModal';
import { CreditsModal } from '@/screens/MainMenu/CreditsModal';
import { StatisticsModal } from '@/screens/Statistics/StatisticsModal';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type { GameSettings, RunStatistics } from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';

interface MainMenuScreenProps {
  hasSavedRun: boolean;
  stats: RunStatistics;
  settings: GameSettings;
  seasonTheme: SeasonThemeConfig;
  onNewRun: () => void;
  onContinueRun: () => void;
  onStartTutorial: () => void;
  onOpenSettings: () => void;
  onOpenWardrobe: () => void;
}

const SHOWCASE_CARDS = [
  createLetterCard('menu_s', 'S', 'hearts'),
  createLetterCard('menu_h', 'H', 'diamonds'),
  createLetterCard('menu_o1', 'O', 'clubs'),
  createLetterCard('menu_w', 'W', 'spades'),
  createLetterCard('menu_o2', 'O', 'hearts'),
  createLetterCard('menu_f1', 'F', 'diamonds'),
  createLetterCard('menu_f2', 'F', 'clubs'),
];

export function MainMenuScreen({
  hasSavedRun,
  stats,
  settings,
  seasonTheme,
  onNewRun,
  onContinueRun,
  onStartTutorial,
  onOpenSettings,
  onOpenWardrobe,
}: MainMenuScreenProps) {
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);

  const accuracy =
    stats.totalCorrect + stats.totalIncorrect > 0
      ? Math.round(
          (stats.totalCorrect / (stats.totalCorrect + stats.totalIncorrect)) *
            100
        )
      : 0;

  return (
    <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-3 sm:px-4 py-6 sm:py-8 safe-pb">
      <motion.div
        initial={settings.reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl space-y-4 sm:space-y-6 text-center"
      >
        {/* Dimensional & Seasonal Broadcast Signal Pill */}
        <button
          type="button"
          onClick={onOpenSettings}
          title="Click to customize Seasonal & Holiday Theme in Settings"
          className="inline-flex items-center gap-2 rounded-[4px] border border-[#9B6DFF]/65 bg-[#171326]/90 px-3.5 py-1 font-mono-num text-[11px] font-bold tracking-widest uppercase text-[#55DDE0] shadow-[0_0_20px_rgba(155,109,255,0.22)] hover:border-[#F5C451] cursor-pointer"
        >
          <Radio className="h-3.5 w-3.5 text-[#EF6461]" />
          <span>CH-88 · {seasonTheme.broadcastTag}</span>
          <span
            className="rounded-[2px] px-1.5 py-0.5 text-[9px] font-bold text-[#171326]"
            style={{ backgroundColor: seasonTheme.badgeColor }}
          >
            {seasonTheme.name}
          </span>
        </button>

        {/* Prominent ShowOff Pixel Marquee Title */}
        <div className="space-y-1">
          <h1
            className="font-marquee text-5xl min-[390px]:text-6xl sm:text-8xl leading-none tracking-wider uppercase text-[#F5C451]"
            style={{
              textShadow:
                '3px 3px 0 #171326, -2px 0 0 rgba(85,221,224,0.35), 2px 0 0 rgba(239,100,97,0.35)',
            }}
          >
            SHOWOFF
          </h1>
          <p className="font-pixel text-sm sm:text-xl tracking-wide text-[#F2E8D5]">
            Knowing the answer is only half the game.
          </p>
          <p className="font-mono-num text-xs sm:text-sm text-[#55DDE0]">
            Playing it correctly is the other half.
          </p>
        </div>

        {/* Fanned Floating Vintage Flashcards */}
        <div className="flex items-end justify-center pt-3 pb-2 sm:pt-5 sm:pb-3 overflow-x-clip">
          {SHOWCASE_CARDS.map((card, idx) => {
            const mid = (SHOWCASE_CARDS.length - 1) / 2;
            const norm = mid > 0 ? (idx - mid) / mid : 0;
            const fanRotate = Number((norm * 9).toFixed(2));
            const fanY = Math.round(norm * norm * 12);

            return (
              <AnswerCardView
                key={card.id}
                card={card}
                cardSetId={settings.equippedCardSet}
                compact
                fanRotate={fanRotate}
                fanY={fanY}
                zIndex={idx + 1}
                dealIndex={idx}
                hoverIndex={idx}
                idleSway={!settings.reducedMotion}
                reducedMotion={settings.reducedMotion}
                className="-ml-3.5 first:ml-0 min-[400px]:-ml-2 sm:-ml-1.5"
              />
            );
          })}
        </div>

        {/* Retro Arcade Console Controls */}
        <div className="mx-auto flex max-w-md flex-col gap-2.5">
          {hasSavedRun && (
            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={onContinueRun}
              className="group arcade-btn flex items-center justify-between rounded-[4px] border-2 border-[#55DDE0] bg-[#172836] px-5 py-3 font-pixel text-lg font-bold tracking-wider uppercase text-[#55DDE0] shadow-[0_4px_0_#145059] hover:scale-[1.02] hover:shadow-[0_4px_0_#145059,0_0_18px_rgba(85,221,224,0.28)] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <ChevronRight className="h-5 w-5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                <RotateCcw className="h-5 w-5" />
                Continue
              </span>
              <span className="font-mono-num text-[10px] uppercase text-[#F2E8D5]/80">
                Resume Tape
              </span>
            </button>
          )}

          <button
            type="button"
            onMouseEnter={() => audioEngine.playMenuHover()}
            onClick={onNewRun}
            className="group arcade-btn flex items-center justify-between rounded-[4px] border-2 border-[#F5C451] bg-[#F5C451] px-5 py-3.5 font-pixel text-xl font-bold tracking-wider uppercase text-[#171326] shadow-[0_5px_0_#946809] hover:scale-[1.02] hover:shadow-[0_5px_0_#946809,0_0_22px_rgba(245,196,81,0.35)] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <ChevronRight className="h-5 w-5 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
              <Play className="h-5 w-5 fill-current" />
              New Run
            </span>
            <span className="font-mono-num text-[10px] font-bold uppercase text-[#171326]/80">
              Start Show
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={() => {
                audioEngine.playButtonClick();
                setCollectionOpen(true);
              }}
              className="group arcade-btn flex items-center justify-center gap-2 rounded-[4px] border-2 border-[#413363] bg-[#211A33] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#F2E8D5] hover:border-[#9B6DFF] hover:text-[#C8AEFF] hover:scale-[1.02] cursor-pointer"
            >
              <Archive className="h-4 w-4 text-[#9B6DFF]" />
              Collection
            </button>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={() => {
                audioEngine.playButtonClick();
                setStatsOpen(true);
              }}
              className="group arcade-btn flex items-center justify-center gap-2 rounded-[4px] border-2 border-[#413363] bg-[#211A33] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#F2E8D5] hover:border-[#55DDE0] hover:text-[#55DDE0] hover:scale-[1.02] cursor-pointer"
            >
              <BarChart3 className="h-4 w-4 text-[#55DDE0]" />
              Statistics
            </button>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={() => {
                audioEngine.playButtonClick();
                onOpenSettings();
              }}
              className="group arcade-btn flex items-center justify-center gap-2 rounded-[4px] border-2 border-[#413363] bg-[#211A33] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#F2E8D5] hover:border-[#F5C451] hover:text-[#F5C451] hover:scale-[1.02] cursor-pointer"
            >
              <Settings className="h-4 w-4 text-[#F5C451]" />
              Settings
            </button>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={() => {
                audioEngine.playButtonClick();
                setCreditsOpen(true);
              }}
              className="group arcade-btn flex items-center justify-center gap-2 rounded-[4px] border-2 border-[#413363] bg-[#211A33] px-4 py-2.5 font-pixel text-sm font-bold uppercase tracking-wider text-[#F2E8D5] hover:border-[#65D6A6] hover:text-[#65D6A6] hover:scale-[1.02] cursor-pointer"
            >
              <Info className="h-4 w-4 text-[#65D6A6]" />
              Credits
            </button>
          </div>

          <button
            type="button"
            onMouseEnter={() => audioEngine.playMenuHover()}
            onClick={() => {
              audioEngine.playButtonClick();
              onOpenWardrobe();
            }}
            className="arcade-btn flex items-center justify-center gap-2 rounded-[4px] border-2 border-[#C89B3C] bg-[#24130D] px-4 py-2 font-pixel text-sm font-bold uppercase tracking-wider text-[#F5C451] hover:border-[#F5C451] hover:scale-[1.02] cursor-pointer"
          >
            <Palette className="h-4 w-4" />
            Playmats &amp; Card Sets
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={() => {
                audioEngine.playButtonClick();
                onStartTutorial();
              }}
              className="arcade-btn flex items-center justify-center gap-2 rounded-[4px] border border-[#55DDE0]/60 bg-[#142333] px-4 py-2 font-mono-num text-xs font-bold uppercase tracking-wider text-[#55DDE0] hover:border-[#55DDE0] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Interactive Tutorial
            </button>

            <button
              type="button"
              onMouseEnter={() => audioEngine.playMenuHover()}
              onClick={() => {
                audioEngine.playButtonClick();
                setHowToPlayOpen(true);
              }}
              className="arcade-btn flex items-center justify-center gap-2 rounded-[4px] border border-[#413363] bg-[#101521]/90 px-4 py-2 font-mono-num text-xs font-bold uppercase tracking-wider text-[#B8AED1] hover:border-[#F5C451] hover:text-[#F2E8D5] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#F5C451]" />
              Rules &amp; Controls
            </button>
          </div>
        </div>

        {/* Broadcast Telemetry Bar */}
        <div className="broadcast-panel mx-auto grid max-w-2xl grid-cols-2 sm:grid-cols-4 gap-3 rounded-[6px] px-4 py-3 text-left">
          <div>
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              High Score
            </div>
            <div className="font-marquee text-2xl leading-none text-[#F5C451]">
              {stats.highestScore.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              Best Answer
            </div>
            <div className="font-marquee text-2xl leading-none text-[#55DDE0]">
              {stats.highestSingleAnswer.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              Accuracy
            </div>
            <div className="font-marquee text-2xl leading-none text-[#65D6A6]">
              {accuracy}%
            </div>
          </div>
          <div>
            <div className="font-mono-num text-[10px] uppercase text-[#B8AED1]">
              Best Streak
            </div>
            <div className="font-marquee text-2xl leading-none text-[#EF6461]">
              {stats.longestStreak}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Modals */}
      <Modal
        open={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
        title="Contestant Rules"
        subtitle="Channel 88 Broadcast Protocol"
      >
        <div className="space-y-3 text-sm text-[#D8CEE8] leading-relaxed">
          <div className="broadcast-screen rounded-[4px] p-3.5">
            <h3 className="font-pixel text-sm font-bold uppercase text-[#F5C451]">
              1. Spell Answers From Your Hand
            </h3>
            <p className="mt-1">
              Click (or type) ivory Letter and Number flashcards in exact left-to-right order to construct the trivia answer on the staging felt.
            </p>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3.5">
            <h3 className="font-pixel text-sm font-bold uppercase text-[#55DDE0]">
              2. Build Scoring Combinations
            </h3>
            <p className="mt-1">
              Score = <strong>Knowledge Points × Multiplier</strong>. Repeated letters grant <em>Double/Triple Letter</em>, matching suits (3+) trigger <em>Suit Flush (5×)</em>, all 4 suits trigger <em>Rainbow (6×)</em>, and 6+ unassisted cards trigger <em>Pure Knowledge (7×)</em>.
            </p>
          </div>
          <div className="broadcast-screen rounded-[4px] p-3.5">
            <h3 className="font-pixel text-sm font-bold uppercase text-[#EF6461]">
              3. Discard &amp; Skip Wisely
            </h3>
            <p className="mt-1">
              Discard up to 5 unwanted cards to sculpt suits and higher-point letters while preserving constructibility, or spend a Skip for a fresh prompt.
            </p>
          </div>
        </div>
      </Modal>

      <CollectionModal
        open={collectionOpen}
        reducedMotion={settings.reducedMotion}
        onClose={() => setCollectionOpen(false)}
      />

      <StatisticsModal
        open={statsOpen}
        stats={stats}
        onClose={() => setStatsOpen(false)}
      />

      <CreditsModal
        open={creditsOpen}
        onClose={() => setCreditsOpen(false)}
      />
    </div>
  );
}
