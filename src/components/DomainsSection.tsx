import { useEffect, useRef, useState } from 'react';

const DOMAINS = [
  {
    emoji: '🤖',
    name: 'Artificial Intelligence and Machine Learning',
    image: '/src/assets/images/domain_aiml_neural_1796560758447.jpg',
    alt: 'Artificial Intelligence and Machine Learning neural network background',
  },
  {
    emoji: '☁️',
    name: 'Cloud computing and DevOps',
    image: '/src/assets/images/domain_cloud_devops_1796560759261.jpg',
    alt: 'Cloud computing and DevOps data pipeline background',
  },
  {
    emoji: '🛡️',
    name: 'Cybersecurity and Blockchain Technology',
    image: '/src/assets/images/domain_cyber_blockchain_1796560758604.jpg',
    alt: 'Cybersecurity shield and blockchain ledger background',
  },
  {
    emoji: '🌱',
    name: 'Agriculture and Livestock Development',
    image: '/src/assets/images/domain_agriculture_tech_1796560759565.jpg',
    alt: 'Smart precision agriculture and livestock development field background',
  },
  {
    emoji: '🩺',
    name: 'Healthcare and MedTech',
    image: '/src/assets/images/domain_healthcare_medtech_1796560759312.jpg',
    alt: 'Healthcare and MedTech medical pulse technology background',
  },
];

export function DomainsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="domains"
      ref={sectionRef}
      className="relative mx-auto max-w-[1320px] px-4 sm:px-6 py-20 sm:py-24"
    >
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl sm:text-5xl text-[#f7f2ff] tracking-tight">
          Hackathon Domains
        </h2>
        <div
          aria-hidden="true"
          className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-[#ff2fd1] to-[#35d8ff]"
        />
        <p className="mt-5 text-base sm:text-lg text-[#b9a9d9]">
          Pick the domain that fits your team, or bring your own idea.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-6 gap-5">
        {DOMAINS.map((domain, idx) => (
          <div
            key={domain.name}
            style={{ transitionDelay: visible ? `${idx * 90}ms` : '0ms' }}
            className={`neon-card neon-card-hover group relative overflow-hidden rounded-[6px] bg-gradient-to-br from-[#161440] to-[#0b0a1f] min-h-[210px] sm:min-h-[230px] p-6 sm:p-7 flex flex-col justify-between transition-[transform,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1 ${
              idx < 3 ? 'md:col-span-2' : 'md:col-span-3'
            } ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
          >
            {/* Domain-specific background artwork */}
            <img
              src={domain.image}
              alt={domain.alt}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-60 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-105 group-hover:opacity-75"
            />

            {/* Measured dark indigo contrast scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0a1f]/95 via-[#0b0a1f]/65 to-[#0b0a1f]/35"
            />

            <span
              aria-hidden="true"
              className="relative z-10 text-3xl sm:text-4xl leading-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-110 origin-left"
            >
              {domain.emoji}
            </span>

            <h3 className="relative z-10 mt-6 font-display text-xl sm:text-2xl text-white leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {domain.name}
            </h3>
          </div>
        ))}
      </div>
    </section>
  );
}
