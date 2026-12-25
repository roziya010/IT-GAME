import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  HINT_PENALTY,
  LevelData,
  POINTS_PER_CORRECT,
  Question,
  TOTAL_QUESTIONS,
} from '../data/gameData';
import { AtmosphereOverlay } from './AtmosphereOverlay';
import { AudioControls } from './AudioControls';
import { SecurityDoors } from './SecurityDoors';

export type AnswerOutcome = 'idle' | 'correct' | 'wrong' | 'timeout';

interface QuizStageProps {
  level: LevelData;
  levelIndex: number;
  questionIndexInLevel: number;
  question: Question;
  globalQuestionNumber: number; // 1..15
  unlockedLevels: number[];
  score: number;
  timeRemaining: number;
  outcome: AnswerOutcome;
  selectedOptionIndex: number | null;
  hintVisible: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
  onSelectOption: (index: number) => void;
  onUseHint: () => void;
  onNext: () => void;
  onRestart: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onVolumeChange: (val: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizStage({
  level,
  levelIndex,
  questionIndexInLevel,
  question,
  globalQuestionNumber,
  unlockedLevels,
  score,
  timeRemaining,
  outcome,
  selectedOptionIndex,
  hintVisible,
  musicEnabled,
  sfxEnabled,
  volume,
  onSelectOption,
  onUseHint,
  onNext,
  onRestart,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
}: QuizStageProps) {
  const [narrationTyped, setNarrationTyped] = useState(0);
  const [confirmRestart, setConfirmRestart] = useState(false);

  const isAnswered = outcome !== 'idle';
  const isUrgent = !isAnswered && timeRemaining <= 5 && timeRemaining > 0;
  const progressPct = ((globalQuestionNumber - (isAnswered ? 0 : 1)) / TOTAL_QUESTIONS) * 100;
  const timePct = Math.max(0, Math.min(100, (timeRemaining / question.timeLimitSec) * 100));

  // Mysterious voice-style text narration typewriter on each new level
  useEffect(() => {
    setNarrationTyped(0);
  }, [level.id]);

  useEffect(() => {
    if (narrationTyped >= level.narrationUz.length) return;
    const id = window.setTimeout(() => {
      setNarrationTyped((prev) => Math.min(level.narrationUz.length, prev + 2));
    }, 20);
    return () => window.clearTimeout(id);
  }, [narrationTyped, level.narrationUz.length]);

  // Keyboard shortcuts for classroom presenter / laptop ergonomics
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (!isAnswered) {
        if (e.key === '1' || e.key.toLowerCase() === 'a') onSelectOption(0);
        if (e.key === '2' || e.key.toLowerCase() === 'b') onSelectOption(1);
        if (e.key === '3' || e.key.toLowerCase() === 'c') onSelectOption(2);
        if (e.key === '4' || e.key.toLowerCase() === 'd') onSelectOption(3);
        if (e.key.toLowerCase() === 'h' && !hintVisible) onUseHint();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnswered, hintVisible, onSelectOption, onUseHint, onNext]);

  const isLastInLevel = questionIndexInLevel === level.questions.length - 1;
  const isFinalQuestion = globalQuestionNumber === TOTAL_QUESTIONS;

  const nextButtonLabel = isFinalQuestion
    ? 'Yakuniy eshikni ochish'
    : isLastInLevel
    ? `${level.code}-eshikni ochish`
    : 'Keyingi savol';

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#04060A]">
      <AtmosphereOverlay
        backgroundImage={level.backgroundImage}
        imageAlt={level.titleUz}
        urgent={isUrgent}
        scrimStrength="game"
      />

      {/* Top HUD bar — tidy, single-row, projector-clear */}
      <header className="relative z-20 border-b border-slate-800/80 bg-[#050811]/78 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display text-lg font-bold tracking-wider text-white whitespace-nowrap shrink-0">
              CYBER ESCAPE
            </span>
            <span className="hidden sm:inline h-4 w-px bg-slate-700" aria-hidden="true" />
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300 truncate">
              <span className="font-mono text-red-400">Level {level.code}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-100 truncate">{level.titleEn}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {/* Live Score */}
            <div className="flex items-baseline gap-1.5 px-2 py-1 text-right">
              <span className="hidden sm:inline text-xs text-slate-400">Ball:</span>
              <span className="font-mono text-lg font-semibold text-white tabular-nums">
                {score}
              </span>
            </div>

            <AudioControls
              musicEnabled={musicEnabled}
              sfxEnabled={sfxEnabled}
              volume={volume}
              onToggleMusic={onToggleMusic}
              onToggleSfx={onToggleSfx}
              onVolumeChange={onVolumeChange}
              compact
            />

            {confirmRestart ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmRestart(false);
                    onRestart();
                  }}
                  className="whitespace-nowrap rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
                >
                  Qayta
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestart(false)}
                  className="whitespace-nowrap rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Bekor
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRestart(true)}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-700/60 bg-[#0A0F1A]/85 text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                title="O'yinni qayta boshlash"
                aria-label="O'yinni qayta boshlash"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Animated mission progress bar */}
        <div className="h-1 w-full bg-slate-900">
          <div
            className="h-full bg-gradient-to-r from-red-700 via-red-500 to-amber-400 transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main arena */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:px-8 sm:py-8">
        {/* Five locked laboratory doors */}
        <SecurityDoors
          currentLevelIndex={levelIndex}
          unlockedLevels={unlockedLevels}
        />

        {/* Mysterious voice-style text narration bar */}
        <div className="flex items-start gap-3 border-b border-slate-800/80 pb-4">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            <span className="mr-2 font-mono text-red-300">Tizim ovozi:</span>
            {level.narrationUz.slice(0, narrationTyped)}
            {narrationTyped < level.narrationUz.length && (
              <span className="ml-0.5 inline-block h-3.5 w-1.5 bg-red-400 align-middle" aria-hidden="true" />
            )}
          </p>
        </div>

        {/* Primary Question Console (single elevation depth) */}
        <section
          key={question.id}
          className={`animate-soft-rise rounded-lg border bg-[#070B14]/88 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.72)] backdrop-blur-md sm:p-8 ${
            outcome === 'correct'
              ? 'border-emerald-500/60'
              : outcome === 'wrong' || outcome === 'timeout'
              ? 'border-red-500/70 animate-error-shake'
              : isUrgent
              ? 'border-red-500/80'
              : 'border-slate-700/70'
          }`}
        >
          {/* Question header + live countdown timer */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{level.titleUz}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Savol {globalQuestionNumber} / {TOTAL_QUESTIONS}
              </span>
            </div>

            <div
              className={`flex items-center gap-2 font-mono text-base font-semibold tabular-nums transition-colors ${
                isUrgent
                  ? 'text-red-400'
                  : outcome === 'timeout'
                  ? 'text-red-500'
                  : 'text-slate-100'
              }`}
              aria-live="polite"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{String(timeRemaining).padStart(2, '0')}s</span>
            </div>
          </div>

          {/* Smooth question timer rail */}
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-1000 linear ${
                isUrgent || outcome === 'timeout' ? 'bg-red-500' : 'bg-slate-300'
              }`}
              style={{ width: `${timePct}%` }}
            />
          </div>

          {/* Question text */}
          <h1
            className="mt-6 text-xl font-semibold leading-snug text-white sm:text-2xl lg:text-[26px]"
            style={{ textWrap: 'balance' }}
          >
            {question.questionUz}
          </h1>

          {/* Optional monospace code / binary prompt */}
          {question.codeSnippet && (
            <div className="mt-4 overflow-x-auto rounded-md border border-slate-700/70 bg-[#04070D] px-4 py-3 font-mono text-sm tracking-wide text-red-200 sm:text-base">
              {question.codeSnippet}
            </div>
          )}

          {/* 4 Answer options */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            {question.options.map((option, idx) => {
              const isSelected = selectedOptionIndex === idx;
              const isCorrectOption = idx === question.correctIndex;

              let optionStyle =
                'border-slate-700/75 bg-[#0C1322]/85 text-slate-100 hover:border-red-400/70 hover:bg-[#131C30]';

              if (isAnswered) {
                if (isCorrectOption) {
                  optionStyle =
                    'border-emerald-400/80 bg-emerald-950/55 text-emerald-50';
                } else if (isSelected && !isCorrectOption) {
                  optionStyle = 'border-red-500/85 bg-red-950/55 text-red-50';
                } else {
                  optionStyle =
                    'border-slate-800/80 bg-[#090D16]/60 text-slate-500 opacity-70';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => onSelectOption(idx)}
                  className={`group flex min-h-[60px] w-full items-center gap-3.5 rounded-md border px-4 py-3.5 text-left text-sm font-medium leading-snug transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 sm:text-base ${optionStyle} ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold ${
                      isAnswered && isCorrectOption
                        ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                        : isAnswered && isSelected && !isCorrectOption
                        ? 'border-red-400/70 bg-red-500/20 text-red-200'
                        : 'border-slate-600/80 bg-slate-900/80 text-slate-300 group-hover:border-red-400/70 group-hover:text-white'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="flex-1">{option}</span>
                  {isAnswered && isCorrectOption && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Hint row / Feedback explanation */}
          <div className="mt-6 flex flex-col gap-4 border-t border-slate-800/80 pt-5">
            {!isAnswered ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                {hintVisible ? (
                  <div className="flex flex-1 items-start gap-2.5 text-sm text-amber-200/95">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <p>
                      <span className="font-semibold text-amber-300">Yordam: </span>
                      {question.hintUz}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onUseHint}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-700/80 bg-[#0D1424] px-4 py-2 text-xs font-medium text-amber-200 transition-colors hover:border-amber-500/60 hover:bg-amber-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:text-sm"
                  >
                    <Lightbulb className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    Yordam olish
                    <span className="font-mono text-xs text-amber-300/80">
                      (-{HINT_PENALTY} ball)
                    </span>
                  </button>
                )}

                <p className="hidden text-xs text-slate-500 md:block">
                  Klaviatura: 1–4 yoki A–D · H — yordam
                </p>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  {outcome === 'correct' ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                  )}
                  <div>
                    <p
                      className={`text-sm font-semibold sm:text-base ${
                        outcome === 'correct' ? 'text-emerald-300' : 'text-red-300'
                      }`}
                    >
                      {outcome === 'correct'
                        ? `To‘g‘ri javob! +${
                            hintVisible
                              ? Math.max(0, POINTS_PER_CORRECT - HINT_PENALTY)
                              : POINTS_PER_CORRECT
                          } ball`
                        : outcome === 'timeout'
                        ? 'Vaqt tugadi!'
                        : 'Noto‘g‘ri javob'}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      {question.explanationUz}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  {nextButtonLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
