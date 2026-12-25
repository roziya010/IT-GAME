import { useEffect, useState } from 'react';
import { ArrowRight, LockOpen } from 'lucide-react';
import { LevelData } from '../data/gameData';

interface DoorTransitionProps {
  completedLevel: LevelData;
  nextLevel: LevelData;
  onContinue: () => void;
}

export function DoorTransition({
  completedLevel,
  nextLevel,
  onContinue,
}: DoorTransitionProps) {
  const [doorsOpen, setDoorsOpen] = useState(false);

  useEffect(() => {
    const tOpen = window.setTimeout(() => setDoorsOpen(true), 220);
    const tAuto = window.setTimeout(() => onContinue(), 3400);
    return () => {
      window.clearTimeout(tOpen);
      window.clearTimeout(tAuto);
    };
  }, [onContinue]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#04060A]">
      {/* Next room background revealed behind opening steel doors */}
      <img
        src={nextLevel.backgroundImage}
        alt={nextLevel.titleUz}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-[2600ms] ease-out"
        style={{ transform: doorsOpen ? 'scale(1)' : 'scale(1.12)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#04060A]/75 via-[#04060A]/55 to-[#04060A]/90" />

      {/* Center unlocked narration */}
      <div
        className={`relative z-10 mx-auto max-w-xl px-6 text-center transition-all duration-700 ${
          doorsOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-950/50 text-emerald-300 shadow-[0_0_40px_rgba(16,185,129,0.28)]">
          <LockOpen className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="font-mono text-xs tracking-[0.22em] text-emerald-300">
          {completedLevel.code}-ESHIK OCHILDI
        </p>

        <h2
          className="mt-2 font-display text-4xl font-bold tracking-wide text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          KEYINGI SEKTOR: {nextLevel.titleEn}
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
          {completedLevel.unlockNarrationUz}
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="mt-8 inline-flex items-center gap-2 rounded-md border border-slate-400/40 bg-[#0A0F1A]/85 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-red-400 hover:bg-red-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          Davom etish
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Heavy twin armored blast doors sliding apart */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r-2 border-red-900/60 bg-gradient-to-r from-[#060910] via-[#111827] to-[#0B111E] shadow-[20px_0_60px_rgba(0,0,0,0.9)] transition-transform duration-[1500ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: doorsOpen ? 'translate3d(-100%, 0, 0)' : 'translate3d(0, 0, 0)',
        }}
        aria-hidden="true"
      >
        <div className="absolute right-8 top-1/2 h-40 w-3 -translate-y-1/2 rounded-sm bg-red-600/35" />
      </div>
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l-2 border-red-900/60 bg-gradient-to-l from-[#060910] via-[#111827] to-[#0B111E] shadow-[-20px_0_60px_rgba(0,0,0,0.9)] transition-transform duration-[1500ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: doorsOpen ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)',
        }}
        aria-hidden="true"
      >
        <div className="absolute left-8 top-1/2 h-40 w-3 -translate-y-1/2 rounded-sm bg-red-600/35" />
      </div>
    </div>
  );
}
