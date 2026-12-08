import { useEffect, useRef, useState } from 'react';
import type { PublicStats } from '../types/hackathon';

interface AboutSectionProps {
  stats: PublicStats;
}

interface EditorialCard {
  label: string;
  highlight: string;
  subtitle: string;
  description: string;
  delayClass: string;
}

const EDITORIAL_CARDS: EditorialCard[] = [
  {
    label: 'Duration',
    highlight: '24H',
    subtitle: 'Hours Non-Stop',
    description: 'One continuous building sprint.',
    delayClass: 'delay-[60ms]',
  },
  {
    label: 'Domains',
    highlight: '05',
    subtitle: 'Innovation Domains',
    description: 'Explore challenges across five domains.',
    delayClass: 'delay-[120ms]',
  },
  {
    label: 'Silver Jubilee',
    highlight: '25',
    subtitle: 'Years of Excellence',
    description: '25 years of K.S.R. College of Engineering.',
    delayClass: 'delay-[180ms]',
  },
  {
    label: 'Opportunities',
    highlight: 'PRIZES',
    subtitle: 'Rewards & Internships',
    description: 'Recognition and company internship opportunities.',
    delayClass: 'delay-[240ms]',
  },
];

export function AboutSection({ stats }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full bg-gradient-to-b from-[#0b0a1f] via-[#100D25] to-[#0b0a1f] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {/* Oversized Editorial Brutalist Header */}
        <header
          className={`relative pb-7 border-b border-[#2D2652] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 lg:gap-8">
            <h2 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] xl:text-[4.75rem] leading-[0.96] tracking-tight uppercase text-white max-w-4xl text-balance">
              THE CITY IS YOURS TO BUILD
            </h2>

            <p className="font-body text-sm sm:text-base font-medium text-[#C7C3DA] lg:text-right lg:pb-1.5 shrink-0">
              One city. 24 hours. Limitless possibilities.
            </p>
          </div>

          <span
            aria-hidden="true"
            className="absolute bottom-[-1px] left-0 h-[2px] w-24 bg-gradient-to-r from-[#06B6D4] to-[#D946EF]"
          />
        </header>

        {/* Event Introduction */}
        <div
          className={`mt-10 sm:mt-12 max-w-4xl space-y-5 transition-all duration-700 delay-75 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <p className="font-body text-xl sm:text-2xl leading-[1.45] font-medium text-white">
            One city. 24 hours. Limitless possibilities. Bring your boldest ideas to life at Hack
            the City 2027, hosted by the Department of Computer Science and Engineering, K.S.R.
            College of Engineering.
          </p>

          <p className="font-body text-base sm:text-[17px] leading-relaxed text-[#C7C3DA]">
            Go beyond ideas. Collaborate, innovate, develop functional prototypes, and demonstrate
            solutions that make a difference.
          </p>

          {stats.teamsCount > 0 && (
            <div className="pt-2">
              <p className="text-xs sm:text-sm text-[#C7C3DA] tabular-nums">
                Currently registered: <strong className="text-white">{stats.teamsCount}</strong>{' '}
                teams (<strong className="text-[#06B6D4]">{stats.totalParticipants}</strong>{' '}
                participants)
              </p>
            </div>
          )}
        </div>

        {/* Four White Showcase Cards with Neon Cyan-to-Magenta Borders */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {EDITORIAL_CARDS.map((card) => (
            <div
              key={card.label}
              className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                card.delayClass
              } ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
            >
              <article className="white-neon-card flex h-full min-h-[168px] flex-col items-center justify-center rounded-[10px] px-6 py-7 text-center">
                <div className="font-display text-3xl sm:text-4xl leading-none tracking-tight text-[#0B0A1F] tabular-nums">
                  {card.highlight}
                </div>
                <h3 className="mt-2.5 text-sm sm:text-[15px] font-semibold text-slate-600">
                  {card.subtitle}
                </h3>
                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-[26ch]">
                  {card.description}
                </p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
