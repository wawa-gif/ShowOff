import {
  Calendar,
  Gauge,
  Monitor,
  Music,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import {
  ALL_SEASON_THEME_LIST,
  detectSeasonThemeForDate,
  SEASON_THEMES,
} from '@/theme/seasonalThemes';
import type {
  AnimationSpeed,
  GameSettings,
  SeasonThemeMode,
} from '@/types/game';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onUpdate: (partial: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const SPEED_OPTIONS: Array<{ value: AnimationSpeed; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
  { value: 'turbo', label: 'Turbo' },
  { value: 'instant', label: 'Instant' },
];

export function SettingsModal({
  open,
  settings,
  onUpdate,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal
      open={open}
      onClose={() => {
        setConfirmReset(false);
        onClose();
      }}
      title="Studio Settings"
      subtitle="Tune broadcast audio, scoring speed, CRT effects, and accessibility"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {/* Audio Mixer */}
        <div className="space-y-3 rounded-[4px] border border-[#413363] bg-[#101521] p-3.5">
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold">
                {settings.muted ? (
                  <VolumeX className="h-4 w-4 text-[#EF6461]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#55DDE0]" />
                )}
                Sound Effects Volume
              </span>
              <span className="font-mono-num text-xs text-[#F5C451]">
                {settings.muted
                  ? 'MUTED'
                  : `${Math.round(settings.sfxVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onUpdate({ sfxVolume: Number(e.target.value), muted: false })
              }
              className="mt-2 w-full accent-[#F5C451] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Music className="h-4 w-4 text-[#9B6DFF]" />
                Broadcast Music Volume
              </span>
              <span className="font-mono-num text-xs text-[#F5C451]">
                {settings.muted
                  ? 'MUTED'
                  : `${Math.round(settings.musicVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onUpdate({ musicVolume: Number(e.target.value), muted: false })
              }
              className="mt-2 w-full accent-[#9B6DFF] cursor-pointer"
            />
          </div>

          <label className="flex items-center justify-between border-t border-[#413363]/70 pt-2.5 text-xs text-[#D8CEE8] cursor-pointer">
            <span>Mute All Broadcast Audio</span>
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => onUpdate({ muted: e.target.checked })}
              className="h-4 w-4 accent-[#EF6461]"
            />
          </label>
        </div>

        {/* Scoring Animation Speed */}
        <div className="rounded-[4px] border border-[#413363] bg-[#101521] p-3.5">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Gauge className="h-4 w-4 text-[#65D6A6]" />
            Scoring Animation Speed
          </div>
          <div className="grid grid-cols-4 gap-2">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdate({ animationSpeed: opt.value })}
                className={`rounded-[3px] border py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer ${
                  settings.animationSpeed === opt.value
                    ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                    : 'border-[#413363] bg-[#171326] text-[#D8CEE8] hover:border-[#9B6DFF]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Seasonal & Holiday Theme */}
        <div className="rounded-[4px] border border-[#413363] bg-[#101521] p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Calendar className="h-4 w-4 text-[#F5C451]" />
              Holiday &amp; Seasonal Theme
            </span>
            <span className="font-mono-num text-[10px] uppercase text-[#55DDE0]">
              Auto: {SEASON_THEMES[detectSeasonThemeForDate()].name}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdate({ seasonTheme: 'auto' })}
              className={`rounded-[3px] border px-2 py-1.5 font-mono-num text-[11px] font-bold uppercase cursor-pointer ${
                settings.seasonTheme === 'auto'
                  ? 'border-[#55DDE0] bg-[#55DDE0]/20 text-[#55DDE0]'
                  : 'border-[#413363] bg-[#171326] text-[#D8CEE8] hover:border-[#9B6DFF]'
              }`}
            >
              Auto (Calendar)
            </button>
            {ALL_SEASON_THEME_LIST.map((theme) => {
              const active = settings.seasonTheme === (theme.id as SeasonThemeMode);
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onUpdate({ seasonTheme: theme.id })}
                  className={`flex items-center gap-1.5 rounded-[3px] border px-2 py-1.5 font-mono-num text-[11px] font-bold uppercase cursor-pointer ${
                    active
                      ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                      : 'border-[#413363] bg-[#171326] text-[#D8CEE8] hover:border-[#9B6DFF]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#101521]"
                    style={{ backgroundColor: theme.badgeColor }}
                  />
                  <span className="truncate">{theme.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Effects & Accessibility */}
        <div className="space-y-2.5 rounded-[4px] border border-[#413363] bg-[#101521] p-3.5">
          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-[#F5C451]" />
              Retro CRT Scanlines
            </span>
            <input
              type="checkbox"
              checked={settings.crtEnabled}
              onChange={(e) => onUpdate({ crtEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#F5C451]"
            />
          </label>

          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#9B6DFF]" />
              Background Animations
            </span>
            <input
              type="checkbox"
              checked={settings.backgroundAnimations}
              onChange={(e) =>
                onUpdate({ backgroundAnimations: e.target.checked })
              }
              className="h-4 w-4 accent-[#9B6DFF]"
            />
          </label>

          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#55DDE0]" />
              Flashing Mood Pulses
            </span>
            <input
              type="checkbox"
              checked={settings.flashingEffects}
              onChange={(e) => onUpdate({ flashingEffects: e.target.checked })}
              className="h-4 w-4 accent-[#55DDE0]"
            />
          </label>

          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>High-Score Screen Shake</span>
            <input
              type="checkbox"
              checked={settings.screenShake}
              onChange={(e) => onUpdate({ screenShake: e.target.checked })}
              className="h-4 w-4 accent-[#EF6461]"
            />
          </label>

          <label className="flex items-center justify-between text-sm cursor-pointer">
            <span>Reduced Motion</span>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => onUpdate({ reducedMotion: e.target.checked })}
              className="h-4 w-4 accent-[#65D6A6]"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              onUpdate({ tutorialCompleted: false });
              onClose();
            }}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-[3px] border border-[#55DDE0]/60 bg-[#142333] px-3 py-1.5 font-pixel text-xs font-bold uppercase tracking-wider text-[#55DDE0] hover:border-[#55DDE0] cursor-pointer"
          >
            Replay Interactive Tutorial
          </button>
        </div>

        {/* Reset Data */}
        <div className="rounded-[4px] border border-[#EF6461]/45 bg-[#EF6461]/10 p-3.5">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center justify-center gap-2 rounded-[3px] border border-[#EF6461]/60 bg-[#171326] px-3 py-2 font-pixel text-xs font-bold uppercase tracking-wider text-[#EF6461] hover:bg-[#EF6461]/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Saved Run &amp; Statistics
            </button>
          ) : (
            <div className="space-y-2 text-center">
              <p className="text-xs text-[#F2E8D5]">
                Erase your active run and lifetime trivia stats?
              </p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-[3px] bg-[#EF6461] px-3 py-1 font-pixel text-xs font-bold uppercase text-[#171326] cursor-pointer"
                >
                  Confirm Erase
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-[3px] border border-[#413363] bg-[#101521] px-3 py-1 text-xs font-semibold text-[#D8CEE8] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
