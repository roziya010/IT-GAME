import { useEffect, useState } from 'react';
import { ShieldAlert, Play, RotateCcw } from 'lucide-react';
import { AtmosphereOverlay } from './AtmosphereOverlay';
import { AudioControls } from './AudioControls';
import { INTRO_IMAGE, MissionHistoryEntry } from '../data/gameData';
import { soundEngine } from '../audio/soundEngine';

interface IntroScreenProps {
  onStartMission: () => void;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onVolumeChange: (val: number) => void;
  history: MissionHistoryEntry[];
}

const LINE_ONE = 'YOU ARE TRAPPED INSIDE THE DIGITAL LAB.';
const LINE_TWO = 'THE SYSTEM WILL SHUT DOWN SOON.';
const LINE_THREE = 'YOUR ONLY WAY OUT IS TO SOLVE THE 5 SECURITY CHALLENGES.';

export function IntroScreen({
  onStartMission,
  musicEnabled,
  sfxEnabled,
  volume,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
  history,
}: IntroScreenProps) {
  const [stage, setStage] = useState<'boot' | 'warning' | 'briefing'>('boot');
  const [lockdownSeconds, setLockdownSeconds] = useState(10 * 60);
  const [showHistory, setShowHistory] = useState(false);
  const [typedLen, setTypedLen] = useState(0);

  const fullText = `${LINE_ONE}\n${LINE_TWO}\n${LINE_THREE}`;

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setStage('warning');
    }, 850);
    const t2 = window.setTimeout(() => {
      setStage('briefing');
    }, 2000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (stage !== 'briefing') return;
    if (typedLen >= fullText.length) return;
    const id = window.setTimeout(() => {
      setTypedLen((prev) => Math.min(fullText.length, prev + 3));
    }, 22);
    return () => window.clearTimeout(id);
  }, [stage, typedLen, fullText.length]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLockdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const minutes = String(Math.floor(lockdownSeconds / 60)).padStart(2, '0');
  const seconds = String(lockdownSeconds % 60).padStart(2, '0');

  const revealed = fullText.slice(0, typedLen).split('\n');
  const bestScore =
    history.length > 0 ? Math.max(...history.map((h) => h.score)) : null;

  const handleReplayIntro = () => {
    soundEngine.playMonitorBoot();
    setStage('boot');
    setTypedLen(0);
    window.setTimeout(() => setStage('warning'), 850);
    window.setTimeout(() => setStage('briefing'), 2000);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#04060A]">
      <AtmosphereOverlay
        backgroundImage={INTRO_IMAGE}
        imageAlt="Qorong'u futuristik kompyuter laboratoriyasi yo'lagi"
        scrimStrength="intro"
      />

      {/* Minimal top header */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div
          className="font-display text-xl font-bold tracking-wider text-slate-100 whitespace-nowrap shrink-0"
        >
          CYBER ESCAPE ROOM
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReplayIntro}
            className="hidden sm:flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-700/60 bg-[#0A0F1A]/80 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Intro qayta
          </button>
          <AudioControls
            musicEnabled={musicEnabled}
            sfxEnabled={sfxEnabled}
            volume={volume}
            onToggleMusic={onToggleMusic}
            onToggleSfx={onToggleSfx}
            onVolumeChange={onVolumeChange}
            compact
          />
        </div>
      </header>

      {/* Main cinematic monitor frame */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pb-12 pt-4 sm:px-8">
        <div className="animate-monitor-boot w-full rounded-lg border border-red-900/45 bg-[#060911]/82 p-7 shadow-[0_32px_90px_rgba(0,0,0,0.82)] backdrop-blur-md sm:p-11">
          {/* Quiet top metadata line (zero pills) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 text-red-500" aria-hidden="true" />
              <span className="font-mono tracking-wider text-red-300">
                THE DARK DIGITAL MISSION
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span className="text-slate-400">Tizim yopilishigacha:</span>
              <span className="text-base font-semibold text-red-400">
                {minutes}:{seconds}
              </span>
            </div>
          </div>

          {/* Glitch warning headline */}
          <div className="mt-8 text-center sm:mt-10">
            <p
              className={`font-mono text-sm font-semibold tracking-[0.22em] text-red-500 sm:text-base transition-opacity duration-500 ${
                stage === 'boot' ? 'opacity-0' : 'opacity-100 animate-glitch-text'
              }`}
            >
              WARNING: SYSTEM BREACH DETECTED
            </p>

            <h1
              className="mt-4 font-display font-bold tracking-tight text-white"
              style={{
                fontSize: 'clamp(2.6rem, 6.4vw, 5.2rem)',
                lineHeight: 0.96,
                textWrap: 'balance',
              }}
            >
              CYBER ESCAPE ROOM
            </h1>

            {/* Typewriter cinematic lines */}
            <div className="mx-auto mt-7 max-w-2xl space-y-2 font-mono text-xs leading-relaxed tracking-wider text-slate-200 sm:text-sm min-h-[76px]">
              {revealed[0] && <p>{revealed[0]}</p>}
              {revealed[1] && <p className="text-red-300">{revealed[1]}</p>}
              {revealed[2] && <p className="text-slate-300">{revealed[2]}</p>}
              {stage === 'briefing' && typedLen < fullText.length && (
                <span className="inline-block h-4 w-2 bg-red-500 align-middle" aria-hidden="true" />
              )}
            </div>

            {/* Uzbek open-lesson mission briefing */}
            <div className="mx-auto mt-6 max-w-2xl border-t border-slate-800/80 pt-6">
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Siz qorong‘u raqamli laboratoriya ichida qamalib qoldingiz. Chiqish uchun
                5 ta xavfsizlik eshigini ochib, jami 15 ta IT savoliga to‘g‘ri javob
                berishingiz kerak. Har bir to‘g‘ri javob uchun{' '}
                <span className="font-semibold text-white">10 ball</span> beriladi.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <span>5 ta daraja</span>
                <span aria-hidden="true">·</span>
                <span>15 ta savol</span>
                <span aria-hidden="true">·</span>
                <span>Original fon musiqasi va effektlar</span>
                {bestScore !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-200 tabular-nums">
                      Eng yaxshi natija: {bestScore} ball
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Primary glowing red CTA */}
            <div className="mt-9 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={onStartMission}
                className="group relative inline-flex items-center justify-center gap-3 rounded-md bg-red-600 px-10 py-4 font-display text-2xl font-bold tracking-[0.12em] text-white shadow-[0_0_40px_rgba(220,38,38,0.48)] transition-all duration-200 hover:bg-red-500 hover:shadow-[0_0_55px_rgba(239,68,68,0.68)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060911]"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                START MISSION
              </button>
              <p className="text-xs text-slate-400">
                Musiqa va ovoz effektlari tugmani bosganingizdan so‘ng ishga tushadi.
              </p>
            </div>
          </div>
        </div>

        {/* Optional quiet history drawer for open-lesson presenter */}
        {history.length > 0 && (
          <div className="mt-5 w-full max-w-2xl text-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                setShowHistory((s) => !s);
              }}
              className="text-xs font-medium text-slate-400 underline-offset-4 transition-colors hover:text-slate-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              {showHistory
                ? "Oldingi natijalarni yashirish"
                : `Oldingi natijalarni ko‘rish (${history.length})`}
            </button>
            {showHistory && (
              <div className="mt-3 rounded-md border border-slate-800/80 bg-[#070B14]/88 p-4 text-left backdrop-blur-md">
                <div className="divide-y divide-slate-800/80 text-xs">
                  {history.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-4 py-2 text-slate-300"
                    >
                      <span className="font-medium text-white">{entry.rankEn}</span>
                      <div className="flex items-center gap-3 font-mono tabular-nums text-slate-400">
                        <span>
                          {entry.correctCount}/{entry.totalQuestions} to‘g‘ri
                        </span>
                        <span className="text-slate-100">{entry.score} ball</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
