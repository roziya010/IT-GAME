interface AtmosphereOverlayProps {
  backgroundImage: string;
  imageAlt: string;
  urgent?: boolean;
  scrimStrength?: 'intro' | 'game' | 'vault';
}

export function AtmosphereOverlay({
  backgroundImage,
  imageAlt,
  urgent = false,
  scrimStrength = 'game',
}: AtmosphereOverlayProps) {
  const scrimClass =
    scrimStrength === 'intro'
      ? 'bg-gradient-to-b from-[#04060A]/80 via-[#04060A]/55 to-[#04060A]/92'
      : scrimStrength === 'vault'
      ? 'bg-gradient-to-b from-[#04060A]/65 via-[#04060A]/30 to-[#04060A]/85'
      : 'bg-gradient-to-b from-[#04060A]/85 via-[#050810]/74 to-[#04060A]/94';

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#04060A]" aria-hidden="true">
      {/* Real generated architectural photograph with subtle slow breathing */}
      <img
        src={backgroundImage}
        alt={imageAlt}
        referrerPolicy="no-referrer"
        className="h-full w-full scale-[1.03] object-cover object-center opacity-55 transition-opacity duration-1000 animate-subtle-flicker"
      />

      {/* Contrast scrim guaranteeing >= 4.5:1 projector legibility */}
      <div className={`absolute inset-0 ${scrimClass}`} />

      {/* Subtle crimson emergency floor wash */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 68% 42% at 50% 100%, rgba(185, 28, 28, 0.28) 0%, rgba(4, 6, 10, 0) 72%)',
        }}
      />

      {/* Atmospheric animated fog layers (compositor-only transform + opacity) */}
      <div
        className="absolute -inset-x-[18%] bottom-0 h-[55vh] animate-fog-slow"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 30% 80%, rgba(148, 163, 184, 0.16) 0%, rgba(15, 23, 42, 0) 70%), radial-gradient(ellipse 45% 55% at 74% 85%, rgba(185, 28, 28, 0.11) 0%, rgba(15, 23, 42, 0) 72%)',
          filter: 'blur(38px)',
        }}
      />
      <div
        className="absolute -inset-x-[20%] top-[10%] h-[50vh] animate-fog-reverse"
        style={{
          background:
            'radial-gradient(ellipse 50% 55% at 65% 40%, rgba(100, 116, 139, 0.13) 0%, rgba(15, 23, 42, 0) 70%)',
          filter: 'blur(44px)',
        }}
      />

      {/* Subtle CRT scanlines */}
      <div className="crt-scanlines absolute inset-0 opacity-25" />

      {/* Cinematic deep edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: 'inset 0 0 180px 45px rgba(2, 4, 8, 0.88)',
        }}
      />

      {/* Urgent red perimeter glow when timer <= 5 seconds */}
      {urgent && (
        <div
          className="absolute inset-0 animate-urgent-vignette"
          style={{
            boxShadow: 'inset 0 0 110px 24px rgba(220, 38, 38, 0.55)',
          }}
        />
      )}
    </div>
  );
}
