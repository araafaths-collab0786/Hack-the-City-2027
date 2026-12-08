import {
  ArrowRight,
  ArrowUp,
  Building2,
  Calendar,
  Check,
  Clock,
  MapPin,
  Phone,
  Share2,
  Ticket,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface VenueContactCtaFooterProps {
  registrationClosed: boolean;
}

const ORGANISERS = [
  { name: 'Aneesha S', phone: '9943117109' },
  { name: 'Araafath S', phone: '9150587076' },
  { name: 'Baladith R', phone: '8015616233' },
  { name: 'Niranjan T', phone: '6380685858' },
];

const QUICK_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'domains', label: 'Domains' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'guidelines', label: 'Guidelines' },
  { id: 'food', label: 'Food' },
  { id: 'registration', label: 'Registration' },
  { id: 'contact', label: 'Contact' },
];

const VENUE_STAGGER_DELAYS = [
  'delay-[80ms]',
  'delay-[140ms]',
  'delay-[200ms]',
  'delay-[260ms]',
  'delay-[320ms]',
];

export function VenueContactCtaFooter({
  registrationClosed,
}: VenueContactCtaFooterProps) {
  const [copied, setCopied] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [venueVisible, setVenueVisible] = useState(false);
  const venueRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVenueVisible(true);
      return;
    }

    const node = venueRef.current;
    if (!node) {
      setVenueVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVenueVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleShare = async () => {
    const shareUrl = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Hack the City 2027',
          text: '24-hour inter-college hackathon on 5–6 February 2027 at K.S.R. College of Engineering.',
          url: shareUrl,
        });
        return;
      }
    } catch {
      // fall through to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const venueDetails = [
    {
      label: 'VENUE',
      icon: MapPin,
      accentClass: 'text-[#35d8ff] border-[#35d8ff]/30',
      content: (
        <>
          <span className="font-semibold text-white">Chandrayaan Hall</span>
          <span className="text-[#d6c9f0]">, K.S.R. College of Engineering, Tiruchengode</span>
        </>
      ),
    },
    {
      label: 'REPORTING TIME',
      icon: Clock,
      accentClass: 'text-[#ff6bd6] border-[#ff6bd6]/30',
      content: (
        <>
          <span className="font-semibold text-[#ff9ce6] tabular-nums">9:00 AM</span>
          <span className="text-[#d6c9f0]">, 5 February 2027</span>
        </>
      ),
    },
    {
      label: 'EVENT DURATION',
      icon: Calendar,
      accentClass: 'text-[#35d8ff] border-[#35d8ff]/30',
      content: (
        <>
          <span className="font-semibold text-[#7ae7ff] tabular-nums">5 February 2027, 10:00 AM</span>
          <span className="text-[#d6c9f0]"> to </span>
          <span className="font-semibold text-[#7ae7ff] tabular-nums">6 February 2027, 10:00 AM</span>
        </>
      ),
    },
    {
      label: 'REGISTRATION',
      icon: Ticket,
      accentClass: 'text-[#c07cff] border-[#c07cff]/30',
      content: (
        <>
          <span className="text-[#d6c9f0]">Online, closes </span>
          <span className="font-semibold text-white tabular-nums">1 February 2027, 7:30 PM</span>
        </>
      ),
    },
    {
      label: 'ORGANISED BY',
      icon: Building2,
      accentClass: 'text-[#ff8a4c] border-[#ff8a4c]/30',
      content: (
        <>
          <span className="font-semibold text-white">Department of CSE</span>
          <span className="text-[#d6c9f0]">, K.S.R. College of Engineering</span>
        </>
      ),
    },
  ];

  return (
    <>
      <section
        id="venue"
        ref={venueRef}
        className="relative w-full overflow-hidden bg-[#07061a] py-24 sm:py-28 lg:py-32"
      >
        {/* Layered retro-futuristic Vice City atmosphere */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="venue-city-grid absolute inset-0 opacity-85" />

          {/* Controlled radial neon illumination */}
          <div className="animate-venue-ambient absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full bg-[#ff2fd1]/16 blur-[120px]" />
          <div className="animate-venue-ambient absolute top-1/3 left-1/2 -translate-x-1/2 h-[380px] w-[580px] rounded-full bg-[#7b2ff7]/18 blur-[130px]" />
          <div className="animate-venue-ambient absolute -bottom-24 -right-16 h-[420px] w-[460px] rounded-full bg-[#00e5ff]/14 blur-[120px]" />

          {/* Subtle diagonal atmospheric light streaks */}
          <div className="absolute -top-20 left-[18%] h-[140%] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-[#00e5ff]/15 to-transparent" />
          <div className="absolute -top-20 right-[22%] h-[140%] w-px rotate-[24deg] bg-gradient-to-b from-transparent via-[#ff2fd1]/14 to-transparent" />

          {/* Distant metropolitan skyline silhouette */}
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="absolute bottom-0 inset-x-0 h-32 sm:h-44 w-full opacity-75"
          >
            <defs>
              <linearGradient id="venueSkylineFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#17113d" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0b0a1f" stopOpacity="1" />
              </linearGradient>
            </defs>
            <path
              d="M0,220 L0,170 L38,170 L38,125 L72,125 L72,155 L110,155 L110,92 L148,92 L148,142 L192,142 L192,68 L226,68 L226,118 L272,118 L272,158 L315,158 L315,104 L356,104 L356,52 L388,52 L388,136 L432,136 L432,162 L485,162 L485,84 L524,84 L524,132 L578,132 L578,44 L616,44 L616,114 L668,114 L668,154 L718,154 L718,76 L760,76 L760,126 L812,126 L812,164 L860,164 L860,96 L906,96 L906,58 L942,58 L942,138 L992,138 L992,162 L1042,162 L1042,74 L1086,74 L1086,120 L1144,120 L1144,48 L1186,48 L1186,134 L1238,134 L1238,162 L1288,162 L1288,98 L1336,98 L1336,144 L1388,144 L1388,116 L1440,116 L1440,220 Z"
              fill="url(#venueSkylineFade)"
            />
            <path
              d="M192,68 L226,68 M356,52 L388,52 M578,44 L616,44 M906,58 L942,58 M1144,48 L1186,48"
              stroke="#35d8ff"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
            <path
              d="M110,92 L148,92 M485,84 L524,84 M718,76 L760,76 M1042,74 L1086,74"
              stroke="#ff2fd1"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
          </svg>

          {/* Smooth edge transitions matching adjacent #0b0a1f sections */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0b0a1f] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0b0a1f] to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6">
          {/* Section Heading */}
          <div
            className={`max-w-3xl transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              venueVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] leading-[1.12] text-[#f7f2ff] tracking-tight text-balance">
              Your 24-Hour Mission Begins Here
            </h2>
            <div
              aria-hidden="true"
              className="venue-accent-underline mt-4 h-1 w-32 rounded-full"
            />
          </div>

          {/* Two-Column Showcase Composition */}
          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Side: Layered Promotional Poster Showcase */}
            <div
              className={`md:col-span-5 relative transition-all duration-700 delay-100 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                venueVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[16px] bg-gradient-to-tr from-[#7b2ff7]/22 via-[#ff2fd1]/16 to-[#00e5ff]/18 blur-2xl opacity-80"
              />

              <div className="venue-poster-frame group relative rounded-[10px] bg-[#0e0c29]/88 backdrop-blur-xl p-3.5 sm:p-5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5">
                <div className="relative overflow-hidden rounded-[6px] bg-[#070618] p-2 sm:p-2.5 ring-1 ring-white/10">
                  {posterError ? (
                    <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-[4px] bg-gradient-to-br from-[#161440] to-[#0b0a1f] p-6 text-center">
                      <span className="font-display text-2xl text-white">Hack the City 2027</span>
                      <span className="mt-2 text-sm text-[#35d8ff]">
                        Chandrayaan Hall · 5–6 February 2027
                      </span>
                    </div>
                  ) : (
                    <img
                      src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
                      alt="Hack the City 2027 Official Event Poster"
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={() => setPosterError(true)}
                      className="block w-full h-auto rounded-[4px] object-contain"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Right Side: Structured Event Briefing Card */}
            <div
              className={`md:col-span-7 transition-all duration-700 delay-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                venueVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              <div className="venue-info-frame relative overflow-hidden rounded-[10px] bg-[#0e0c29]/84 backdrop-blur-xl p-6 sm:p-8 lg:p-10">
                {/* Subtle ambient interior corner sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[#35d8ff]/10 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-[#ff2fd1]/10 blur-3xl"
                />

                <div className="relative z-10 divide-y divide-white/10">
                  {venueDetails.map((item, idx) => {
                    const Icon = item.icon;
                    const delayClass = VENUE_STAGGER_DELAYS[idx] ?? 'delay-300';
                    return (
                      <div
                        key={item.label}
                        className={`flex items-start gap-4 py-4 first:pt-0 last:pb-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${delayClass} ${
                          venueVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border bg-[#161342]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${item.accentClass}`}
                        >
                          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="font-digital text-[11px] font-bold uppercase tracking-[0.18em] text-[#a596cc]">
                            {item.label}
                          </div>
                          <p className="mt-1.5 text-base sm:text-[17px] leading-snug text-[#f7f2ff] break-words">
                            {item.content}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Registration Status & Primary CTA */}
                <div className="relative z-10 mt-7 border-t border-white/12 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div
                    className={`inline-flex items-center gap-3 self-start sm:self-auto rounded-[8px] border px-4 py-2.5 ${
                      registrationClosed
                        ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                        : 'border-[#10e5b2]/35 bg-[#10e5b2]/10 text-[#86ffe5]'
                    }`}
                  >
                    <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
                      {!registrationClosed && (
                        <span
                          aria-hidden="true"
                          className="animate-venue-status-pulse absolute inset-0 rounded-full bg-[#00e5ff]/75"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`relative h-2.5 w-2.5 rounded-full ${
                          registrationClosed
                            ? 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.7)]'
                            : 'bg-[#10e5b2] shadow-[0_0_10px_#00e5ff]'
                        }`}
                      />
                    </span>
                    <span className="text-sm font-semibold tracking-wide whitespace-nowrap">
                      {registrationClosed
                        ? 'Online Registration Closed'
                        : 'Online Registration Open'}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={registrationClosed}
                    onClick={() => scrollTo('registration')}
                    className={`group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[8px] px-7 text-sm sm:text-base font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      registrationClosed
                        ? 'border border-white/12 bg-white/10 text-white/45 cursor-not-allowed'
                        : 'venue-cta-btn text-white hover:-translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    <span>{registrationClosed ? 'Registration Closed' : 'Register Now'}</span>
                    {!registrationClosed && (
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-20 sm:py-24"
      >
        <div className="mb-10">
          <h2 className="font-display text-3xl sm:text-5xl text-[#f7f2ff] tracking-tight">
            Contact us
          </h2>
          <div
            aria-hidden="true"
            className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-[#ff2fd1] to-[#35d8ff]"
          />
          <p className="mt-5 text-base sm:text-lg text-[#b9a9d9]">
            Questions about registration or the event? Call us.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Card 1: Student Organisers */}
          <div className="neon-card neon-card-hover rounded-[6px] bg-[#161440]/85 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]">
            <h3 className="font-display text-xl sm:text-2xl text-white mb-4">
              Student Organisers
            </h3>

            <div className="divide-y divide-dashed divide-white/15">
              {ORGANISERS.map((org) => (
                <a
                  key={org.phone}
                  href={`tel:${org.phone}`}
                  className="group flex min-h-[52px] items-center justify-between gap-4 rounded-[6px] px-2 py-3 transition-all hover:bg-[#ff2fd1]/10 hover:px-3 hover:shadow-[0_0_16px_rgba(255,47,209,0.22)]"
                >
                  <span className="font-medium text-sm sm:text-base text-[#f7f2ff] group-hover:text-white">
                    {org.name}
                  </span>
                  <span className="inline-flex items-center gap-2 font-digital text-xs sm:text-sm font-bold tracking-wider text-[#35d8ff] tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-[#ff2fd1]" aria-hidden="true" />
                    {org.phone}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Card 2: Faculty Coordinator (editable details) */}
          <div className="neon-card neon-card-hover rounded-[6px] bg-[#161440]/85 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]">
            <div>
              <h3 className="font-display text-xl sm:text-2xl text-white mb-4">
                Faculty Coordinator
              </h3>
              <div className="space-y-2 text-sm sm:text-base">
                <p className="font-semibold text-white">Department of CSE</p>
                <p className="text-[#b9a9d9]">K.S.R. College of Engineering, Tiruchengode</p>
                <p className="text-xs sm:text-sm text-[#35d8ff] pt-2">
                  Venue: Chandrayaan Hall · 5–6 February 2027
                </p>
              </div>
            </div>

            <p className="mt-6 border-t border-dashed border-white/15 pt-4 text-xs text-[#b9a9d9]">
              On-campus desk open from 9:00 AM on 5 February 2027.
            </p>
          </div>
        </div>
      </section>

      <section className="relative w-full overflow-hidden border-y border-white/12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0b0a1f] via-[#161440] to-[#0b0a1f]"
        >
          <img
            src="/assets/aistudio/Neon_Synthwave_Countdown__Sunset_City_Race_0d1cea16.png"
            alt=""
            crossOrigin="anonymous"
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-[#0b0a1f]/75" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1100px] px-4 sm:px-6 py-16 sm:py-20">
          <div className="rounded-[6px] border border-[#ff2fd1]/45 bg-[#0b0a1f]/65 backdrop-blur-md p-8 sm:p-12 text-center shadow-[0_0_40px_rgba(123,47,247,0.3)]">
            <span className="inline-flex items-center rounded-full border border-[#35d8ff]/50 bg-[#35d8ff]/15 px-4 py-1 font-digital text-xs font-bold tracking-[0.14em] text-[#35d8ff]">
              Event coming soon
            </span>

            <h2 className="mt-5 font-display text-3xl sm:text-5xl text-white tracking-tight text-balance">
              Ready to build something that matters?
            </h2>

            <p className="mt-4 mx-auto max-w-2xl text-base sm:text-lg text-[#b9a9d9]">
              ₹500 per participant. Teams of 2 to 4. Report at 9:00 AM, start at 10:00 AM on 5
              February 2027.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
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
                onClick={handleShare}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[6px] border border-[#35d8ff] bg-[#0b0a1f]/70 px-7 py-3 text-base font-semibold text-[#35d8ff] hover:bg-[#35d8ff]/15 transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {copied ? 'Link Copied' : 'Share this page'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden bg-[#0b0a1f] pt-14 pb-8 no-print">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
                  alt="Hack the City 2027 Logo"
                  crossOrigin="anonymous"
                  className="h-11 w-11 rounded-[4px] object-contain"
                />
                <span className="font-display text-xl text-white">
                  Hack the City <span className="text-[#ff2fd1]">2027</span>
                </span>
              </div>
              <p className="text-sm text-[#b9a9d9]">
                5–6 February 2027 · Chandrayaan Hall, K.S.R. College of Engineering
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-digital text-xs font-bold uppercase tracking-[0.18em] text-[#35d8ff]">
                Quick links
              </h3>
              <div className="grid grid-cols-2 gap-x-8 text-sm text-[#b9a9d9]">
                <ul className="space-y-2">
                  {QUICK_LINKS.slice(0, 4).map((link) => (
                    <li key={link.id}>
                      <a
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollTo(link.id);
                        }}
                        className="hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <ul className="space-y-2">
                  {QUICK_LINKS.slice(4).map((link) => (
                    <li key={link.id}>
                      <a
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollTo(link.id);
                        }}
                        className="hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-digital text-xs font-bold uppercase tracking-[0.18em] text-[#ff2fd1]">
                Get in touch
              </h3>
              <ul className="space-y-2 text-sm text-[#b9a9d9]">
                {ORGANISERS.map((org) => (
                  <li key={org.phone} className="flex items-center justify-between gap-4">
                    <span>{org.name}</span>
                    <a
                      href={`tel:${org.phone}`}
                      className="font-digital text-xs font-bold text-[#35d8ff] hover:underline tabular-nums"
                    >
                      {org.phone}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/12 pt-6 text-xs sm:text-sm text-[#b9a9d9]">
            <p>© 2027 Hack the City · Department of CSE, K.S.R. College of Engineering</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-white/15 px-4 text-xs font-medium text-white hover:border-[#35d8ff] cursor-pointer"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
