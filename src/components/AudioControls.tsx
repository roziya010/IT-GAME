import { Music, Volume2, VolumeX, Zap } from 'lucide-react';

interface AudioControlsProps {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  volume: number;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onVolumeChange: (val: number) => void;
  compact?: boolean;
}

export function AudioControls({
  musicEnabled,
  sfxEnabled,
  volume,
  onToggleMusic,
  onToggleSfx,
  onVolumeChange,
  compact = false,
}: AudioControlsProps) {
  return (
    <div
      className={`flex items-center gap-2 border border-slate-700/60 bg-[#0A0F1A]/85 backdrop-blur-md ${
        compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
      } rounded-md`}
      aria-label="Audio boshqaruvi"
    >
      <button
        type="button"
        onClick={onToggleMusic}
        className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
          musicEnabled
            ? 'bg-red-600/20 text-red-200 hover:bg-red-600/30'
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
        }`}
        aria-pressed={musicEnabled}
        title={musicEnabled ? "Musiqani o'chirish" : "Musiqani yoqish"}
      >
        <Music className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">
          Musiqa: {musicEnabled ? 'Yoq.' : "O'ch."}
        </span>
      </button>

      <span className="h-4 w-px bg-slate-700/70" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleSfx}
        className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
          sfxEnabled
            ? 'bg-slate-700/60 text-slate-100 hover:bg-slate-700'
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
        }`}
        aria-pressed={sfxEnabled}
        title={sfxEnabled ? "Effektlarni o'chirish" : "Effektlarni yoqish"}
      >
        <Zap className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">
          SFX: {sfxEnabled ? 'Yoq.' : "O'ch."}
        </span>
      </button>

      <span className="hidden md:block h-4 w-px bg-slate-700/70" aria-hidden="true" />

      <div className="hidden md:flex items-center gap-2 pl-0.5">
        {volume === 0 ? (
          <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
        )}
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(volume * 100)}
          onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
          className="cyber-slider w-20"
          aria-label="Ovoz balandligi"
        />
        <span className="w-8 text-right font-mono text-[11px] text-slate-400 tabular-nums">
          {Math.round(volume * 100)}%
        </span>
      </div>
    </div>
  );
}
