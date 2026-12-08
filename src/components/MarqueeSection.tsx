const MARQUEE_TAGS = [
  '24 HOURS',
  '5 DOMAINS',
  '₹500 PER HEAD',
  'CHANDRAYAAN HALL',
  'INTER-COLLEGE',
  'TEAMS OF 2–4',
  'REPORTING 9:00 AM',
  'START 10:00 AM',
];

export function MarqueeSection() {
  return (
    <section aria-label="Event Highlights" className="border-y border-white/12 bg-[#0b0a1f]">
      {/* Endless Orbitron marquee with cyan diamond separators */}
      <div className="marquee-edge-fade relative overflow-hidden bg-[#161440]/60 py-3.5">
        <div className="animate-marquee flex w-max flex-nowrap items-center">
          {[0, 1].map((halfIdx) => (
            <div key={halfIdx} className="flex shrink-0 items-center">
              {[0, 1].map((repeatIdx) =>
                MARQUEE_TAGS.map((tag) => (
                  <div
                    key={`${halfIdx}-${repeatIdx}-${tag}`}
                    className="flex shrink-0 items-center"
                  >
                    <span className="px-5 font-digital text-xs sm:text-sm font-bold tracking-[0.18em] text-[#f7f2ff] whitespace-nowrap">
                      {tag}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rotate-45 bg-[#35d8ff] shadow-[0_0_8px_#35d8ff]"
                    />
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
