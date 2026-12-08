import { Coffee, ConciergeBell, Pizza } from 'lucide-react';
import type { SVGProps } from 'react';

interface GuidelinesAndFoodSectionProps {
  registrationClosed: boolean;
}

function PlateCutleryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 5v5a2 2 0 0 0 2 2v7" />
      <path d="M6 5v4" />
      <path d="M8 5v5a2 2 0 0 1-2 2" />
      <circle cx="13" cy="12" r="4" />
      <circle cx="13" cy="12" r="1.5" />
      <path d="M20 5v14" />
      <path d="M20 5c-1.5 1.5-2 3.5-2 6h2" />
    </svg>
  );
}

function SteamingBunIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M8.5 7.5c0-1 .8-1.8.8-2.8" />
      <path d="M12 7.5c0-1 .8-1.8.8-2.8" />
      <path d="M15.5 7.5c0-1 .8-1.8.8-2.8" />
      <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0c0 1.4-1.1 2.5-2.5 2.5H7c-1.4 0-2.5-1.1-2.5-2.5Z" />
      <path d="M9.5 11.5l-1 2.5" />
      <path d="M14.5 11.5l1 2.5" />
    </svg>
  );
}

const FOOD_ITEMS = [
  {
    name: 'Lunch',
    time: '5 Feb · Afternoon',
    icon: PlateCutleryIcon,
    dotClass: 'bg-[#00e5ff] shadow-[0_0_12px_#00e5ff]',
    ringClass: 'border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.65)]',
    stemClass: 'from-[#00e5ff]/85',
    iconColor: 'text-[#00e5ff] drop-shadow-[0_0_8px_rgba(0,229,255,0.7)]',
    iconBoxClass:
      'border-[#00e5ff]/45 bg-[#00e5ff]/10 shadow-[0_0_24px_rgba(0,229,255,0.22),inset_0_0_16px_rgba(0,229,255,0.14)]',
    ambientGlow: 'bg-[#00e5ff]/20',
    dividerClass: 'from-[#ff3d9a] to-[#00e5ff]',
  },
  {
    name: 'Evening refreshments',
    time: '5 Feb · Evening',
    icon: Coffee,
    dotClass: 'bg-[#ff9b42] shadow-[0_0_12px_#ff9b42]',
    ringClass: 'border-[#ff9b42] shadow-[0_0_12px_rgba(255,155,66,0.65)]',
    stemClass: 'from-[#ff9b42]/85',
    iconColor: 'text-[#ffa454] drop-shadow-[0_0_8px_rgba(255,155,66,0.7)]',
    iconBoxClass:
      'border-[#ff9b42]/45 bg-[#ff9b42]/10 shadow-[0_0_24px_rgba(255,155,66,0.22),inset_0_0_16px_rgba(255,155,66,0.14)]',
    ambientGlow: 'bg-[#ff9b42]/20',
    dividerClass: 'from-[#ff9b42] to-[#ff3d9a]',
  },
  {
    name: 'Dinner',
    time: '5 Feb · Night',
    icon: ConciergeBell,
    dotClass: 'bg-[#ff2fd1] shadow-[0_0_12px_#ff2fd1]',
    ringClass: 'border-[#ff2fd1] shadow-[0_0_12px_rgba(255,47,209,0.65)]',
    stemClass: 'from-[#ff2fd1]/85',
    iconColor: 'text-[#ff45c6] drop-shadow-[0_0_8px_rgba(255,47,209,0.7)]',
    iconBoxClass:
      'border-[#ff2fd1]/45 bg-[#ff2fd1]/10 shadow-[0_0_24px_rgba(255,47,209,0.22),inset_0_0_16px_rgba(255,47,209,0.14)]',
    ambientGlow: 'bg-[#ff2fd1]/20',
    dividerClass: 'from-[#00e5ff] to-[#ff2fd1]',
  },
  {
    name: 'Midnight refreshments',
    time: 'Late night',
    icon: Pizza,
    dotClass: 'bg-[#a855f7] shadow-[0_0_12px_#a855f7]',
    ringClass: 'border-[#a855f7] shadow-[0_0_12px_rgba(168,85,247,0.65)]',
    stemClass: 'from-[#a855f7]/85',
    iconColor: 'text-[#c084fc] drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]',
    iconBoxClass:
      'border-[#a855f7]/45 bg-[#a855f7]/10 shadow-[0_0_24px_rgba(168,85,247,0.22),inset_0_0_16px_rgba(168,85,247,0.14)]',
    ambientGlow: 'bg-[#a855f7]/20',
    dividerClass: 'from-[#a855f7] to-[#ff3d9a]',
  },
  {
    name: 'Morning refreshments',
    time: '6 Feb · Morning',
    icon: SteamingBunIcon,
    dotClass: 'bg-[#00e5ff] shadow-[0_0_12px_#00e5ff]',
    ringClass: 'border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.65)]',
    stemClass: 'from-[#00e5ff]/85',
    iconColor: 'text-[#00e5ff] drop-shadow-[0_0_8px_rgba(0,229,255,0.7)]',
    iconBoxClass:
      'border-[#00e5ff]/45 bg-[#00e5ff]/10 shadow-[0_0_24px_rgba(0,229,255,0.22),inset_0_0_16px_rgba(0,229,255,0.14)]',
    ambientGlow: 'bg-[#00e5ff]/20',
    dividerClass: 'from-[#00e5ff] to-[#ff3d9a]',
  },
];

export function GuidelinesAndFoodSection({
  registrationClosed,
}: GuidelinesAndFoodSectionProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Guidelines */}
      <section
        id="guidelines"
        className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-20 sm:py-24"
      >
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-5xl text-[#f7f2ff] tracking-tight">
            Guidelines
          </h2>
          <div
            aria-hidden="true"
            className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-[#ff2fd1] to-[#35d8ff]"
          />
          <p className="mt-5 text-base sm:text-lg text-[#b9a9d9]">
            Please read these before you register or report on the day.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="neon-card neon-card-hover rounded-[6px] bg-[#161440]/80 backdrop-blur-md p-6 transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]">
            <h3 className="font-display text-xl text-white">Event Essentials</h3>
            <div className="mt-4 rounded-[6px] border border-[#ff2fd1]/50 bg-[#ff2fd1]/15 p-3.5">
              <span className="font-digital text-[11px] font-bold uppercase tracking-wider text-[#ff2fd1]">
                Mandatory Requirements
              </span>
              <p className="mt-1 text-sm font-semibold text-white">
                Bringing a laptop is mandatory for every team participating in the hackathon.
              </p>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#b9a9d9] list-disc pl-5">
              <li>Valid college ID card and registration ticket.</li>
              <li>One junction box per team.</li>
              <li>
                Report to <strong className="text-white">Chandrayaan Hall by 9:00 AM</strong> for
                attendance and seating arrangements.
              </li>
              <li>
                Follow all instructions issued by the Organising Committee and event volunteers
                throughout the event.
              </li>
            </ul>
          </div>

          <div className="neon-card neon-card-hover rounded-[6px] bg-[#161440]/80 backdrop-blur-md p-6 transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]">
            <h3 className="font-display text-xl text-white">Judging &amp; Evaluation</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#b9a9d9] list-disc pl-5">
              <li>
                <strong className="text-white">Evaluation 1:</strong> Present your project concept,
                proposed solution, and technical approach.
              </li>
              <li>
                <strong className="text-white">Evaluation 2:</strong> Demonstrate your functional
                working prototype and its key features.
              </li>
              <li>
                Submit your{' '}
                <strong className="text-white">
                  PPT, GitHub repository link, and product demo link
                </strong>{' '}
                before the respective evaluation rounds and final review.
              </li>
              <li>
                Winners will be announced on the morning of{' '}
                <strong className="text-white">6 February 2027</strong>.
              </li>
            </ul>
          </div>

          <div className="neon-card neon-card-hover rounded-[6px] bg-[#161440]/80 backdrop-blur-md p-6 transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]">
            <h3 className="font-display text-xl text-white">Registration Guidelines</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#b9a9d9] list-disc pl-5">
              <li>
                Registration fee: <strong className="text-white">₹500 per head</strong>.
              </li>
              <li>
                Team size: <strong className="text-white">2–4 members</strong>.
              </li>
              <li>
                Online registration closes on{' '}
                <strong className="text-white">1 February 2027 at 7:30 PM</strong>.
              </li>
              <li>Problem statements will be released at the venue on the day of the event.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Food & Refreshments */}
      <section
        id="food"
        className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-20 sm:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-5xl text-[#f7f2ff] tracking-tight">
              Food &amp; Refreshments
            </h2>
            <div
              aria-hidden="true"
              className="animate-gradient-line mt-3.5 h-1 w-32 rounded-full"
            />
            <p className="mt-5 text-base sm:text-lg text-[#c7b9e6] leading-relaxed tracking-wide">
              Stay fuelled all night. Everything below is provided for every participant.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#00e5ff]/60 bg-gradient-to-r from-[#161442]/90 via-[#1a1347]/90 to-[#251142]/90 px-4 py-1.5 font-digital text-[11px] font-bold uppercase tracking-[0.12em] text-[#00e5ff] shadow-[0_0_16px_rgba(0,229,255,0.22)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#ff3d9a] shadow-[0_0_8px_#ff3d9a]"
            />
            For all registered participants
          </span>
        </div>

        {/* Integrated desktop timeline + five refreshment cards */}
        <div className="relative mt-12">
          {/* Desktop horizontal timeline rail connecting all five cards */}
          <div aria-hidden="true" className="hidden lg:block relative">
            <div className="food-timeline-rail absolute left-[10%] right-[10%] top-[10px] h-[2px] rounded-full" />
            <div className="grid grid-cols-5 gap-5">
              {FOOD_ITEMS.map((item) => (
                <div key={`${item.name}-node`} className="flex flex-col items-center">
                  <span
                    className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full border bg-[#060919] ${item.ringClass}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                  </span>
                  <span className={`h-3.5 w-[1.5px] bg-gradient-to-b ${item.stemClass} to-transparent`} />
                </div>
              ))}
            </div>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 items-stretch">
            {FOOD_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="food-neon-card group relative overflow-hidden rounded-[12px] bg-gradient-to-b from-[#0c1430]/95 via-[#080d22]/95 to-[#060918]/98 backdrop-blur-md px-5 py-7 min-h-[246px] flex flex-col items-center justify-between text-center transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5 sm:last:col-span-2 lg:last:col-span-1"
                >
                  {/* Subtle top ambient radial aura */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-32 w-32 rounded-full blur-2xl opacity-35 transition-opacity duration-300 group-hover:opacity-65 ${item.ambientGlow}`}
                  />

                  <div
                    className={`relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-[14px] border transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-110 ${item.iconBoxClass} ${item.iconColor}`}
                  >
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </div>

                  <div className="relative z-10 mt-5 flex w-full flex-1 flex-col items-center justify-center">
                    <h3 className="font-display text-lg text-white leading-snug tracking-tight min-h-[48px] flex items-center justify-center">
                      {item.name}
                    </h3>

                    <div
                      aria-hidden="true"
                      className={`mt-3 h-[2px] w-7 rounded-full bg-gradient-to-r ${item.dividerClass}`}
                    />

                    <p className="mt-3 text-[13px] font-medium tracking-wide text-[#c8d4eb]">
                      {item.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </section>

      {/* Full-Bleed Cinematic Registration Status & Poster Showcase */}
      <section
        aria-label="Registration Status"
        className="relative w-full overflow-hidden py-20 sm:py-28"
      >
        {/* True Full-Bleed Cinematic Background Layer */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/assets/aistudio/Neon_Vice_City_Sunset_Skyline_a819eecf.png"
            alt=""
            crossOrigin="anonymous"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-90 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a1f] via-[#07061a]/65 to-[#0b0a1f]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6">
          {/* Top Grid: Hero Content & Official Poster */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Side: Cinematic Hero Text & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div
                className={`inline-flex items-center gap-3 rounded-full border px-4 py-1.5 font-digital text-xs font-bold uppercase tracking-[0.18em] ${
                  registrationClosed
                    ? 'border-rose-400/45 bg-rose-500/15 text-rose-200 shadow-[0_0_16px_rgba(251,113,133,0.25)]'
                    : 'border-[#00e5ff]/40 bg-[#00e5ff]/10 text-[#35d8ff] shadow-[0_0_16px_rgba(0,229,255,0.25)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    registrationClosed
                      ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.85)]'
                      : 'bg-[#10e5b2] shadow-[0_0_8px_#10e5b2]'
                  }`}
                />
                {registrationClosed ? 'ONLINE REGISTRATION — CLOSED' : 'ONLINE REGISTRATION — OPEN'}
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white leading-[1.06] text-balance">
                  {registrationClosed ? 'REGISTRATION IS CLOSED.' : 'REGISTRATION IS OPEN.'}
                </h3>
                <p className="font-display text-sm sm:text-base text-[#ff9ce6] tracking-widest uppercase">
                  YOUR 24-HOUR JOURNEY STARTS HERE.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={registrationClosed}
                  onClick={() => scrollTo('registration')}
                  className={`group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[8px] px-8 text-base font-semibold transition-all ${
                    registrationClosed
                      ? 'bg-white/10 text-white/45 border border-white/12 cursor-not-allowed'
                      : 'venue-cta-btn text-white cursor-pointer hover:-translate-y-0.5'
                  }`}
                >
                  <span>{registrationClosed ? 'Registration Closed' : 'REGISTER NOW'}</span>
                  {!registrationClosed && (
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => scrollTo('schedule')}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-[8px] border border-[#35d8ff] bg-[#0b0a1f]/70 px-7 text-base font-semibold text-[#35d8ff] hover:bg-[#35d8ff]/15 transition-colors cursor-pointer"
                >
                  <span>VIEW EVENT SCHEDULE</span>
                  <span>→</span>
                </button>
              </div>
            </div>

            {/* Right Side: Official Event Poster Showcase without outer border box */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[20px] bg-gradient-to-tr from-[#ff2fd1]/25 via-[#7b2ff7]/25 to-[#00e5ff]/25 blur-2xl opacity-80"
              />

              <div className="relative overflow-hidden rounded-[12px] p-2 transition-all duration-300 hover:-translate-y-1.5">
                <img
                  src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
                  alt="Hack the City 2027 Official Event Poster"
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  className="block max-h-[360px] w-auto rounded-[8px] object-contain shadow-2xl bg-white"
                />
              </div>
            </div>
          </div>

          {/* Event Information Horizontal Strip */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-[12px] border border-white/12 bg-[#0e0c29]/75 backdrop-blur-md p-6">
            <div className="border-b sm:border-b-0 sm:border-r border-white/10 pb-4 sm:pb-0 sm:pr-4">
              <span className="font-digital text-[11px] font-bold uppercase tracking-[0.16em] text-[#a596cc]">
                EVENT DATE
              </span>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-white">5–6 February 2027</p>
            </div>

            <div className="border-b sm:border-b-0 lg:border-r border-white/10 pb-4 sm:pb-0 sm:pr-4">
              <span className="font-digital text-[11px] font-bold uppercase tracking-[0.16em] text-[#a596cc]">
                REPORTING TIME
              </span>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-white">09:00 AM, 5 Feb</p>
            </div>

            <div className="border-b lg:border-b-0 lg:border-r border-white/10 pb-4 lg:pb-0 lg:pr-4">
              <span className="font-digital text-[11px] font-bold uppercase tracking-[0.16em] text-[#a596cc]">
                VENUE
              </span>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-white">Chandrayaan Hall, KSRCE</p>
            </div>

            <div className="border-b sm:border-b-0 sm:border-r border-white/10 pb-4 sm:pb-0 sm:pr-4">
              <span className="font-digital text-[11px] font-bold uppercase tracking-[0.16em] text-[#a596cc]">
                ENTRY FEE
              </span>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#ff9ce6]">₹500 per participant</p>
            </div>

            <div>
              <span className="font-digital text-[11px] font-bold uppercase tracking-[0.16em] text-[#a596cc]">
                TEAM SIZE
              </span>
              <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#35d8ff]">2–4 members per team</p>
            </div>
          </div>

          {/* Registration Deadline Full-Width Announcement Strip */}
          <div className="mt-6 rounded-[12px] bg-gradient-to-r from-[#ff753a]/90 via-[#ff2fd1]/90 to-[#7b2ff7]/90 p-6 sm:p-8 text-center text-white shadow-[0_0_30px_rgba(255,47,209,0.35)]">
            <span className="font-digital text-xs font-bold uppercase tracking-[0.22em] text-white/90">
              REGISTRATION CLOSES
            </span>
            <h4 className="mt-2 font-display text-2xl sm:text-4xl tracking-tight">
              01 FEBRUARY 2027 · 07:30 PM IST
            </h4>
          </div>

          {/* Before You Arrive Requirements Section */}
          <div className="mt-10 rounded-[12px] border border-white/12 bg-[#0e0c29]/75 backdrop-blur-md p-6 sm:p-8">
            <h4 className="font-display text-xl sm:text-2xl text-white mb-6">BEFORE YOU ARRIVE</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                '₹500 per participant, including the team lead.',
                'Keep your UPI transaction ID and payment screenshot ready.',
                'Teams must consist of 2–4 members.',
                'Report at Chandrayaan Hall by 9:00 AM on 5 February.',
                'Problem statements will be released on the spot.',
              ].map((req, idx) => (
                <div key={idx} className="flex flex-col space-y-2">
                  <span className="font-digital text-xs font-bold text-[#ff2fd1]">
                    0{idx + 1}.
                  </span>
                  <p className="text-sm text-[#d6c9f0] leading-relaxed">{req}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
