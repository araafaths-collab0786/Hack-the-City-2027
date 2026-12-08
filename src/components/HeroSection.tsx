import { Calendar } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getCountdownState } from '../utils/time';
import { HeroSkyTearCanvas } from './HeroSkyTearCanvas';

interface HeroSectionProps {
  registrationClosed: boolean;
}

type BoxVariant = 'left' | 'midLeft' | 'midRight' | 'right';

const VARIANT_STOPS: Record<BoxVariant, { start: string; mid: string; end: string }> = {
  left: { start: '#ffffff', mid: '#ff3d9a', end: '#00e5ff' },
  midLeft: { start: '#ff66d9', mid: '#9d4edd', end: '#ff2fd1' },
  midRight: { start: '#c77dff', mid: '#ff3d9a', end: '#ff66d9' },
  right: { start: '#ff3d9a', mid: '#7b2ff7', end: '#00e5ff' },
};

function CheckeredFlagIcon({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className={`h-3.5 w-5 shrink-0 drop-shadow-[0_0_6px_rgba(255,255,255,0.65)] ${
        flip ? '-scale-x-100' : ''
      }`}
    >
      <g transform="skewX(-12) translate(3, 1)">
        <rect x="0" y="0" width="5" height="5" fill="#ffffff" />
        <rect x="5" y="0" width="5" height="5" fill="#241046" />
        <rect x="10" y="0" width="5" height="5" fill="#ffffff" />
        <rect x="0" y="5" width="5" height="5" fill="#241046" />
        <rect x="5" y="5" width="5" height="5" fill="#ffffff" />
        <rect x="10" y="5" width="5" height="5" fill="#241046" />
        <rect x="0" y="10" width="5" height="5" fill="#ffffff" />
        <rect x="5" y="10" width="5" height="5" fill="#241046" />
        <rect x="10" y="10" width="5" height="5" fill="#ffffff" />
      </g>
    </svg>
  );
}

function FlipBox({
  value,
  label,
  variant,
}: {
  value: string;
  label: string;
  variant: BoxVariant;
}) {
  const gradId = `countdown-grad-${variant}`;
  const stops = VARIANT_STOPS[variant];
  const isOuterLeft = variant === 'left';
  const isOuterRight = variant === 'right';

  return (
    <div className="countdown-oct-shadow relative aspect-[118/124] w-full select-none">
      {/* Frosted dark violet-indigo glass body */}
      <div className="countdown-oct-clip absolute inset-[2px] flex flex-col items-center justify-center bg-gradient-to-b from-[#1a0d38]/75 via-[#12082a]/65 to-[#260b47]/75 backdrop-blur-md px-1.5 py-2">
        <span
          key={value}
          className="animate-digit-flip countdown-digit-glow font-display text-[24px] sm:text-[38px] leading-none tracking-wide text-white tabular-nums"
        >
          {value}
        </span>

        <span
          aria-hidden="true"
          className="my-1.5 sm:my-2 h-[1.5px] w-7 sm:w-12 bg-gradient-to-r from-transparent via-[#ff8cf7] to-transparent opacity-80"
        />

        <span className="font-digital text-[8px] sm:text-[11px] font-semibold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-[#f7f2ff]">
          {label}
        </span>
      </div>

      {/* Crisp 2px chamfered octagon neon vector frame */}
      <svg
        viewBox="0 0 118 124"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1={isOuterRight ? '0%' : '100%'}
            y1="0%"
            x2={isOuterLeft ? '0%' : '100%'}
            y2="100%"
          >
            <stop offset="0%" stopColor={stops.start} />
            <stop offset="50%" stopColor={stops.mid} />
            <stop offset="100%" stopColor={stops.end} />
          </linearGradient>
        </defs>
        <polygon
          points="16,2 102,2 116,16 116,108 102,122 16,122 2,108 2,16"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        {/* Bright corner flare lines matching the synthwave HUD */}
        {isOuterLeft && (
          <polyline
            points="16,122 2,108 2,16 16,2"
            fill="none"
            stroke="#e0fcff"
            strokeWidth="2.2"
            strokeOpacity="0.85"
          />
        )}
        {isOuterRight && (
          <polyline
            points="102,2 116,16 116,108 102,122"
            fill="none"
            stroke="#c8f8ff"
            strokeWidth="2.2"
            strokeOpacity="0.85"
          />
        )}
      </svg>
    </div>
  );
}

export function HeroSection({ registrationClosed }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [countdown, setCountdown] = useState(() => getCountdownState());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownState());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between"
    >
      {/* Vice City Background with graceful fallback & cursor-interactive WebGL torn paper sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-[#0b0a1f] via-[#161440] to-[#0b0a1f]"
      >
        <img
          src="/assets/aistudio/Can_My_PC_Run_GTA_6__Check_in_30_Seconds_9afe5539.jpg"
          alt=""
          crossOrigin="anonymous"
          className="animate-hero-drift h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a1f]/75 via-[#0b0a1f]/65 to-[#0b0a1f]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a1f]/85 via-[#0b0a1f]/45 to-[#0b0a1f]/75" />
        {/* Faint SVG film grain */}
        <div
          className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          }}
        />
        <HeroSkyTearCanvas
          imageSrc="/assets/aistudio/Can_My_PC_Run_GTA_6__Check_in_30_Seconds_9afe5539.jpg"
          containerRef={heroRef}
        />
      </div>

      {/* Main 2-column Hero Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] flex-1 flex items-center px-4 sm:px-6 pt-12 pb-10">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[15px] font-medium text-[#b9a9d9]">
              Department of CSE, K.S.R. College of Engineering presents
            </p>

            <h1 className="font-display text-[48px] sm:text-[72px] lg:text-[90px] xl:text-[102px] leading-[0.95] uppercase tracking-tight">
              <span className="inline-block overflow-hidden align-bottom">
                <span className="animate-word-rise inline-block bg-gradient-to-r from-[#ff2fd1] via-[#ff4d8d] to-[#ff8a4c] bg-clip-text text-transparent">
                  HACK
                </span>
              </span>{' '}
              <span className="inline-block overflow-hidden align-bottom">
                <span
                  style={{ animationDelay: '90ms' }}
                  className="animate-word-rise inline-block bg-gradient-to-r from-[#ff2fd1] via-[#ff4d8d] to-[#ff8a4c] bg-clip-text text-transparent"
                >
                  THE
                </span>
              </span>{' '}
              <span className="inline-block overflow-hidden align-bottom">
                <span
                  style={{ animationDelay: '180ms' }}
                  className="animate-word-rise inline-block bg-gradient-to-r from-[#ff2fd1] via-[#ff4d8d] to-[#ff8a4c] bg-clip-text text-transparent"
                >
                  CITY
                </span>
              </span>{' '}
              <span className="inline-block overflow-hidden align-bottom">
                <span
                  style={{ animationDelay: '270ms' }}
                  className="animate-word-rise inline-block bg-gradient-to-r from-[#ff2fd1] via-[#ff4d8d] to-[#ff8a4c] bg-clip-text text-transparent"
                >
                  2027
                </span>
              </span>
            </h1>

            <div className="inline-block -skew-x-12 rounded-[6px] border border-white/12 bg-[#161440]/90 px-5 py-2.5 shadow-lg">
              <span className="block skew-x-12 font-digital text-xs sm:text-sm italic font-bold tracking-[0.14em] text-[#35d8ff]">
                24 hrs non-stop hackathon
              </span>
            </div>

            <div className="flex items-center gap-3 max-w-lg">
              <span className="h-[2px] flex-1 bg-[#35d8ff]/70" aria-hidden="true" />
              <p className="text-[13px] sm:text-base font-medium text-[#f7f2ff] whitespace-nowrap">
                Think Bold. Build Smart. Create Impact.
              </p>
              <span className="h-[2px] flex-1 bg-[#35d8ff]/70" aria-hidden="true" />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                disabled={registrationClosed}
                onClick={() => scrollTo('registration')}
                className={`min-h-[48px] rounded-[6px] px-7 py-3 text-base font-semibold transition-all ${
                  registrationClosed
                    ? 'bg-white/10 text-white/45 border border-white/12 cursor-not-allowed'
                    : 'bg-[#ff2fd1] text-white neon-glow-magenta hover:bg-[#ff4d8d] cursor-pointer'
                }`}
              >
                {registrationClosed ? 'Registration Closed' : 'Register Now'}
              </button>

              <button
                type="button"
                onClick={() => scrollTo('schedule')}
                className="min-h-[48px] rounded-[6px] border border-[#35d8ff] bg-[#0b0a1f]/60 px-7 py-3 text-base font-semibold text-[#35d8ff] transition-all hover:bg-[#35d8ff]/15 cursor-pointer"
              >
                View Schedule
              </button>
            </div>
          </div>

          {/* Right Column: 280px Logo Circle + Countdown Card */}
          <div className="lg:col-span-5 flex flex-col items-center gap-6">
            <div className="animate-logo-pulse overflow-hidden flex h-[230px] w-[230px] sm:h-[280px] sm:w-[280px] items-center justify-center rounded-full border border-[#ff2fd1]/50 bg-gradient-to-br from-[#161440] to-[#0b0a1f] p-1.5 shadow-[0_0_30px_rgba(255,47,209,0.35)]">
              <img
                src="/assets/aistudio/Gemini_Generated_Image_9qou829qou829qou_cleanup-photoaidcom-cropped_b151379e.png"
                alt="Hack the City 2027 Official Circular Logo"
                crossOrigin="anonymous"
                className="h-full w-full object-cover rounded-full"
              />
            </div>

            <div
              aria-label="Event Countdown Timer"
              className="w-full max-w-[490px] flex flex-col items-center gap-3.5"
            >
              {/* Top Chamfered Date Banner with Side Laser Lines */}
              <div className="flex w-full items-center">
                <span
                  aria-hidden="true"
                  className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#ff2fd1] to-[#ffffff] shadow-[0_0_10px_#ff2fd1]"
                />
                <div className="countdown-oct-shadow shrink-0 countdown-hex-clip bg-gradient-to-r from-[#ff2fd1] via-[#f0abfc] to-[#ff2fd1] p-[2px]">
                  <div className="countdown-hex-clip flex items-center gap-2 bg-gradient-to-r from-[#160832] via-[#281154] to-[#160832] px-5 sm:px-6 py-1.5">
                    <Calendar
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]"
                      aria-hidden="true"
                    />
                    <span className="font-digital text-[11px] sm:text-xs font-bold italic tracking-[0.12em] text-white whitespace-nowrap">
                      5 - 6 February 2027
                    </span>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#ff2fd1] to-[#ffffff] shadow-[0_0_10px_#ff2fd1]"
                />
              </div>

              {/* Four Chamfered Octagonal Countdown Boxes */}
              <div className="grid w-full grid-cols-4 gap-2 sm:gap-3">
                <FlipBox
                  value={countdown.phase === 'ENDED' ? '00' : countdown.days}
                  label="DAYS"
                  variant="left"
                />
                <FlipBox
                  value={countdown.phase === 'ENDED' ? '00' : countdown.hours}
                  label="HOURS"
                  variant="midLeft"
                />
                <FlipBox
                  value={countdown.phase === 'ENDED' ? '00' : countdown.minutes}
                  label="MIN"
                  variant="midRight"
                />
                <FlipBox
                  value={countdown.phase === 'ENDED' ? '00' : countdown.seconds}
                  label="SEC"
                  variant="right"
                />
              </div>

              {/* Bottom Status Banner with Checkered Flags & Neon Streaks */}
              <div className="relative flex w-full items-center pt-0.5">
                <div
                  aria-hidden="true"
                  className="flex flex-1 flex-col gap-[3px]"
                >
                  <span className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#ff2fd1]/70" />
                  <span className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#c77dff] to-[#ffffff] shadow-[0_0_10px_#ff2fd1]" />
                  <span className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#7b2ff7]/70" />
                </div>

                <div className="countdown-oct-shadow shrink-0 countdown-hex-clip bg-gradient-to-r from-[#ff2fd1] via-[#c77dff] to-[#ff2fd1] p-[2px]">
                  <div className="countdown-hex-clip flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-[#160832] via-[#2b1059] to-[#160832] px-3.5 sm:px-6 py-1.5">
                    <CheckeredFlagIcon />
                    <span className="font-digital text-[9px] sm:text-xs font-bold italic tracking-[0.1em] sm:tracking-[0.16em] text-white whitespace-nowrap">
                      {countdown.phase === 'ENDED'
                        ? 'HACKATHON HAS ENDED'
                        : countdown.phase === 'LIVE'
                        ? 'HACKATHON IS LIVE NOW'
                        : 'RACE IS GONNA BEGUN SOON'}
                    </span>
                    <CheckeredFlagIcon flip />
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="flex flex-1 flex-col gap-[3px]"
                >
                  <span className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#ff2fd1]/70" />
                  <span className="h-[2px] w-full bg-gradient-to-l from-transparent via-[#c77dff] to-[#ffffff] shadow-[0_0_10px_#ff2fd1]" />
                  <span className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#7b2ff7]/70" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Strip Below Hero */}
      <div className="relative z-10 border-t border-white/12 bg-[#0b0a1f]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/12">
            <div className="py-5 sm:px-6 first:sm:pl-0">
              <p className="font-digital text-lg font-bold text-white">5–6 Feb 2027</p>
              <p className="mt-1 text-xs text-[#b9a9d9]">Reporting: 9:00 AM</p>
            </div>

            <div className="py-5 sm:px-6">
              <p className="font-digital text-lg font-bold text-[#35d8ff]">₹500 per head</p>
              <p className="mt-1 text-xs text-[#b9a9d9]">Registration fee, per participant</p>
            </div>

            <div className="py-5 sm:px-6">
              <p className="font-digital text-lg font-bold text-[#ff8a4c]">2–4 members</p>
              <p className="mt-1 text-xs text-[#b9a9d9]">Per team</p>
            </div>

            <div className="py-5 sm:px-6 last:sm:pr-0">
              <p className="font-digital text-lg font-bold text-[#ff2fd1]">Registration</p>
              <p className="mt-1 text-xs text-[#b9a9d9]">
                {registrationClosed ? 'Closed' : 'Open until 1 Feb, 7:30 PM'}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/12 px-4 py-3 text-center">
          <p className="text-xs sm:text-sm text-[#b9a9d9]">
            Online registration closes on 1 February 2027 at 7:30 PM IST. Reporting for the event is
            at 9:00 AM on 5 February at Chandrayaan Hall.
          </p>
        </div>
      </div>
    </section>
  );
}
