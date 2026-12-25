import { useEffect, useState } from 'react';
import { Award, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  getRankForScore,
  LEVELS,
  POINTS_PER_CORRECT,
  TOTAL_QUESTIONS,
  VAULT_CLOSED_IMAGE,
  VAULT_OPEN_IMAGE,
} from '../data/gameData';
import { soundEngine } from '../audio/soundEngine';
import { AudioControls } from './AudioControls';

export interface LevelStat {
  levelId: number;
  code: string;
  titleEn: string;
  correct: number;
  total: number;
}

interface VictoryVaultScreenProps {
  score: number;
  correctCount: number;
  durationSec: number;
  levelStats: LevelStat[];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onVolumeChange: (val: number) => void;
  onRestart: () => void;
}

const MOTES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${12 + ((i * 19) % 76)}%`,
  bottom: `${8 + ((i * 11) % 35)}%`,
  delay: `${(i * 0.42).toFixed(2)}s`,
  duration: `${4.5 + (i % 4) * 1.1}s`,
  size: i % 3 === 0 ? 4 : 2.5,
}));

export function VictoryVaultScreen({
  score,
  correctCount,
  durationSec,
  levelStats,
  musicEnabled,
  sfxEnabled,
  volume,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
  onRestart,
}: VictoryVaultScreenProps) {
  // Dramatic 3-stage finale: blackout (silence) -> vault opening -> celebration
  const [phase, setPhase] = useState<'blackout' | 'opening' | 'revealed'>('blackout');

  useEffect(() => {
    // Stage 1: pure dark & silence for dramatic suspense
    const tImpact = window.setTimeout(() => {
      setPhase('opening');
      soundEngine.playVaultFinaleImpact();
    }, 1400);

    const tMusic = window.setTimeout(() => {
      soundEngine.setMusicMood('victory');
    }, 2100);

    const tReveal = window.setTimeout(() => {
      setPhase('revealed');
    }, 2900);

    return () => {
      window.clearTimeout(tImpact);
      window.clearTimeout(tMusic);
      window.clearTimeout(tReveal);
    };
  }, []);

  const maxScore = TOTAL_QUESTIONS * POINTS_PER_CORRECT;
  const accuracy = Math.round((correctCount / TOTAL_QUESTIONS) * 100);
  const rank = getRankForScore(score);
  const mins = Math.floor(durationSec / 60);
  const secs = String(durationSec % 60).padStart(2, '0');

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#020408]">
      {/* Closed vault -> Open vault cinematic light transition */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <img
          src={VAULT_CLOSED_IMAGE}
          alt="Yopiq zirhli raqamli darvoza"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms]"
          style={{
            opacity: phase === 'blackout' ? 0 : phase === 'opening' ? 0.8 : 0,
          }}
        />
        <img
          src={VAULT_OPEN_IMAGE}
          alt="Yorug'lik taratib ochilayotgan raqamli seyf"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover transition-all duration-[2200ms] ease-out"
          style={{
            opacity: phase === 'blackout' ? 0 : phase === 'opening' ? 0.35 : 0.78,
            transform: phase === 'revealed' ? 'scale(1)' : 'scale(1.09)',
          }}
        />

        {/* Intense radiant volumetric light bloom during opening */}
        <div
          className="absolute inset-0 transition-opacity duration-[2000ms]"
          style={{
            opacity: phase === 'blackout' ? 0 : phase === 'opening' ? 0.9 : 0.55,
            background:
              'radial-gradient(ellipse 52% 65% at 50% 48%, rgba(224, 242, 254, 0.38) 0%, rgba(56, 189, 248, 0.14) 38%, rgba(2, 4, 8, 0.88) 80%)',
          }}
        />

        {/* Soft contrast scrim for crystal-clear victory typography */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#02050A]/72 via-[#040914]/52 to-[#02050A]/88 transition-opacity duration-1000"
          style={{ opacity: phase === 'blackout' ? 1 : 0.88 }}
        />

        {/* Floating luminous dust motes */}
        {phase !== 'blackout' &&
          MOTES.map((mote) => (
            <span
              key={mote.id}
              className="absolute rounded-full bg-sky-100/80"
              style={{
                left: mote.left,
                bottom: mote.bottom,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                boxShadow: '0 0 12px rgba(186, 230, 253, 0.85)',
                animation: `vaultMoteFloat ${mote.duration} ease-in-out ${mote.delay} infinite`,
              }}
            />
          ))}
      </div>

      {/* Header audio controls */}
      <header
        className={`relative z-20 flex items-center justify-between gap-4 px-5 py-4 transition-opacity duration-1000 sm:px-8 ${
          phase === 'revealed' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="font-display text-xl font-bold tracking-wider text-white whitespace-nowrap shrink-0">
          CYBER ESCAPE ROOM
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
      </header>

      {/* Main victory display */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-12 pt-4 text-center sm:px-8">
        {phase === 'blackout' ? (
          <p className="font-mono text-xs tracking-[0.35em] text-slate-500 animate-pulse">
            . . .
          </p>
        ) : (
          <div
            className={`w-full rounded-lg border border-sky-200/25 bg-[#040914]/76 p-7 shadow-[0_32px_100px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all duration-1000 sm:p-11 ${
              phase === 'revealed'
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-6'
            }`}
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-sky-200/40 bg-sky-500/15 text-sky-100 shadow-[0_0_50px_rgba(125,211,252,0.35)]">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </div>

            <p className="font-mono text-xs font-semibold tracking-[0.28em] text-sky-300 sm:text-sm">
              SYSTEM UNLOCKED
            </p>

            <h1
              className="mt-3 font-display font-bold tracking-wide text-white"
              style={{
                fontSize: 'clamp(2.4rem, 5.5vw, 4.4rem)',
                lineHeight: 0.98,
                textWrap: 'balance',
              }}
            >
              CONGRATULATIONS, DIGITAL MASTER!
            </h1>

            <p className="mt-3 font-mono text-xs tracking-[0.18em] text-slate-300 sm:text-sm">
              YOU HAVE SURVIVED THE DIGITAL MISSION
            </p>

            {/* Unboxed core metrics separated by hairlines */}
            <div className="mt-8 grid grid-cols-2 gap-y-5 border-y border-slate-700/70 py-6 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-400">Yakuniy ball</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                  {score}
                  <span className="text-sm text-slate-400">/{maxScore}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">To‘g‘ri javoblar</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-emerald-300 tabular-nums sm:text-3xl">
                  {correctCount}/{TOTAL_QUESTIONS}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Aniqlik</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-sky-200 tabular-nums sm:text-3xl">
                  {accuracy}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Sarflangan vaqt</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-100 tabular-nums sm:text-3xl">
                  {mins}:{secs}
                </p>
              </div>
            </div>

            {/* Earned ranking in Uzbek */}
            <div className="mt-7 flex flex-col items-center">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-200">
                <Award className="h-4 w-4 text-sky-300" aria-hidden="true" />
                <span>
                  Daraja: {rank.titleEn} ({rank.titleUz})
                </span>
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                {rank.messageUz}
              </p>
            </div>

            {/* Level-by-level clean hairline summary */}
            <div className="mx-auto mt-8 max-w-2xl divide-y divide-slate-800/80 border-t border-slate-800/80 text-left text-xs sm:text-sm">
              {LEVELS.map((lvl) => {
                const stat = levelStats.find((s) => s.levelId === lvl.id);
                const correct = stat?.correct ?? 0;
                const total = stat?.total ?? lvl.questions.length;
                return (
                  <div
                    key={lvl.id}
                    className="flex items-center justify-between gap-4 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-sky-300 tabular-nums">
                        {lvl.code}
                      </span>
                      <span className="font-medium text-slate-100 truncate">
                        {lvl.titleEn}
                      </span>
                    </div>
                    <span className="font-mono text-slate-300 tabular-nums whitespace-nowrap">
                      {correct} / {total} to‘g‘ri
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 flex justify-center">
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2.5 rounded-md bg-white px-8 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_35px_rgba(224,242,254,0.3)] transition-all hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Qayta boshlash
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
