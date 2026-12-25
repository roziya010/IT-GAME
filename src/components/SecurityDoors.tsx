import { Lock, LockOpen } from 'lucide-react';
import { LEVELS } from '../data/gameData';

interface SecurityDoorsProps {
  currentLevelIndex: number; // 0..4
  unlockedLevels: number[]; // indices completed
}

export function SecurityDoors({ currentLevelIndex, unlockedLevels }: SecurityDoorsProps) {
  return (
    <div
      className="grid grid-cols-5 gap-2 sm:gap-3"
      aria-label="Beshta xavfsizlik eshigi holati"
    >
      {LEVELS.map((level, index) => {
        const isUnlocked = unlockedLevels.includes(index);
        const isActive = index === currentLevelIndex && !isUnlocked;

        return (
          <div
            key={level.id}
            className={`relative flex flex-col items-center justify-between overflow-hidden rounded-md border px-2 py-2.5 sm:px-3 sm:py-3 transition-colors duration-500 ${
              isUnlocked
                ? 'border-emerald-500/45 bg-emerald-950/25'
                : isActive
                ? 'border-red-500/65 bg-red-950/25 shadow-[0_0_24px_rgba(220,38,38,0.18)]'
                : 'border-slate-800/90 bg-[#0B101B]/80'
            }`}
          >
            {/* Visual twin-door mini panel */}
            <div className="relative mb-2 flex h-7 w-full max-w-[68px] overflow-hidden rounded-sm border border-slate-700/70 bg-[#05080F]">
              {/* Left steel leaf */}
              <div
                className="h-full w-1/2 border-r border-slate-900/90 bg-gradient-to-br from-slate-700/55 to-slate-900 transition-transform duration-700 ease-out"
                style={{
                  transform: isUnlocked ? 'translateX(-82%)' : 'translateX(0%)',
                }}
              />
              {/* Right steel leaf */}
              <div
                className="h-full w-1/2 border-l border-slate-900/90 bg-gradient-to-bl from-slate-700/55 to-slate-900 transition-transform duration-700 ease-out"
                style={{
                  transform: isUnlocked ? 'translateX(82%)' : 'translateX(0%)',
                }}
              />
              {/* Center light revealed when unlocked */}
              <div
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                  isUnlocked ? 'opacity-100' : 'opacity-85'
                }`}
              >
                {isUnlocked ? (
                  <LockOpen className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                ) : (
                  <Lock
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-red-400' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>

            <span
              className={`font-mono text-[11px] font-semibold tracking-wider tabular-nums ${
                isUnlocked
                  ? 'text-emerald-300'
                  : isActive
                  ? 'text-red-300'
                  : 'text-slate-500'
              }`}
            >
              {level.code}
            </span>

            <span
              className={`mt-0.5 hidden text-center text-[11px] font-medium leading-tight sm:block truncate max-w-full ${
                isUnlocked
                  ? 'text-emerald-200/90'
                  : isActive
                  ? 'text-slate-100'
                  : 'text-slate-500'
              }`}
            >
              {isUnlocked ? 'Ochildi' : isActive ? 'Faol' : 'Qulf'}
            </span>
          </div>
        );
      })}
    </div>
  );
}
