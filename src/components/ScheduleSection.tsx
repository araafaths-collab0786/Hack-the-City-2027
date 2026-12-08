import { useEffect, useState } from 'react';
import { getCurrentISTMinutesSinceEventReporting } from '../utils/time';

interface TimelineItem {
  time: string;
  title: string;
  description: string;
  minuteOffset: number;
}

// Editable schedule items for February 5, 2027
const FEB_5_SCHEDULE: TimelineItem[] = [
  {
    time: '9:00 AM',
    title: 'Reporting & Attendance',
    description: 'Participant check-in and seating at Chandrayaan Hall.',
    minuteOffset: 0,
  },
  {
    time: '10:00 AM',
    title: 'Hackathon Begins',
    description: 'Official kick-off and problem statement reveal across all five domains.',
    minuteOffset: 60,
  },
  {
    time: '1:00 PM',
    title: 'Lunch',
    description: 'Afternoon lunch break for all registered teams.',
    minuteOffset: 240,
  },
  {
    time: '2:30 PM',
    title: 'Evaluation 1 - PPT Presentation',
    description:
      'Teams present their project ideas, solutions, and technical approach to the evaluation panel.',
    minuteOffset: 330,
  },
  {
    time: '6:00 PM',
    title: 'Refreshment 1',
    description: 'Evening refreshment break for all registered participants.',
    minuteOffset: 540,
  },
  {
    time: '8:30 PM',
    title: 'Dinner',
    description: 'Night Dinner break for all registered teams.',
    minuteOffset: 690,
  },
  {
    time: '10:00 PM',
    title: 'Evaluation 2 - Working Prototype',
    description:
      'Teams demonstrate their functional prototypes, showcasing implementation, features, and real-world applicability.',
    minuteOffset: 780,
  },
];

// Editable schedule items for February 6, 2027
const FEB_6_SCHEDULE: TimelineItem[] = [
  {
    time: '1:00 AM',
    title: 'Refreshment 2',
    description: 'Late-night refreshments to keep participants energised throughout the hackathon.',
    minuteOffset: 960,
  },
  {
    time: '5:00 AM',
    title: 'Refreshment 3',
    description: 'Early-morning refreshments before the final review.',
    minuteOffset: 1200,
  },
  {
    time: '6:30 AM',
    title: 'Final Review Open',
    description: 'Submit PPT, GitHub link, and demo link.',
    minuteOffset: 1290,
  },
  {
    time: '10:00 AM',
    title: 'Hackathon Ends & Demos',
    description: '24-hour clock stops followed by live demos, judging, and winners announcement.',
    minuteOffset: 1500,
  },
];

function TimelineColumn({
  heading,
  items,
  activeOffset,
}: {
  heading: string;
  items: TimelineItem[];
  activeOffset: number | null;
}) {
  return (
    <div className="rounded-[6px] border border-white/12 bg-[#161440]/80 backdrop-blur-xl p-6 sm:p-8">
      <div className="inline-block rounded-[6px] bg-gradient-to-r from-[#ff2fd1]/25 to-[#7b2ff7]/25 border border-[#ff2fd1]/50 px-5 py-2 mb-8">
        <h3 className="font-display text-lg sm:text-xl text-white tracking-wide">{heading}</h3>
      </div>

      <div className="relative pl-6 sm:pl-8 space-y-7">
        <div
          aria-hidden="true"
          className="absolute left-2 top-2 bottom-2 w-[2px] bg-gradient-to-b from-[#ff2fd1] via-[#7b2ff7] to-[#35d8ff]"
        />

        {items.map((item, idx) => {
          const nextOffset = items[idx + 1]?.minuteOffset ?? item.minuteOffset + 120;
          const isCurrent =
            activeOffset !== null &&
            activeOffset >= item.minuteOffset &&
            activeOffset < nextOffset;

          return (
            <div key={item.time + item.title} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[22px] sm:-left-[30px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
                  isCurrent
                    ? 'border-[#35d8ff] bg-[#ff2fd1] shadow-[0_0_14px_#35d8ff]'
                    : 'border-[#ff2fd1] bg-[#0b0a1f]'
                }`}
              />

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-digital text-xs font-bold tracking-[0.14em] text-[#35d8ff] tabular-nums">
                  {item.time}
                </span>
                {isCurrent && (
                  <span className="font-digital text-[11px] font-bold tracking-[0.12em] text-[#ff2fd1]">
                    · You are here
                  </span>
                )}
              </div>

              <h4 className="mt-1 font-display text-lg text-[#f7f2ff]">{item.title}</h4>
              <p className="mt-1 text-sm text-[#b9a9d9] leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ScheduleSection() {
  const [activeDay, setActiveDay] = useState<'all' | 'feb5' | 'feb6'>('all');
  const [activeOffset, setActiveOffset] = useState<number | null>(() =>
    getCurrentISTMinutesSinceEventReporting()
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveOffset(getCurrentISTMinutesSinceEventReporting());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="schedule"
      className="relative mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-24"
    >
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-digital text-xs tracking-[0.26em] text-[#35d8ff] uppercase mb-2">
            24-Hour Timeline
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-[#f7f2ff] tracking-tight">
            Schedule
          </h2>
          <div
            aria-hidden="true"
            className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-[#ff2fd1] to-[#35d8ff]"
          />
        </div>

        <div
          role="tablist"
          aria-label="Schedule Day Filter"
          className="inline-flex rounded-[6px] border border-white/15 bg-[#161440]/85 p-1"
        >
          {[
            { id: 'all', label: 'Full 24 Hours' },
            { id: 'feb5', label: 'Feb 5' },
            { id: 'feb6', label: 'Feb 6' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeDay === tab.id}
              onClick={() => setActiveDay(tab.id as 'all' | 'feb5' | 'feb6')}
              className={`min-h-[40px] rounded-[4px] px-4 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeDay === tab.id
                  ? 'bg-[#ff2fd1] text-white'
                  : 'text-[#b9a9d9] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid gap-6 ${
          activeDay === 'all' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-2xl'
        }`}
      >
        {(activeDay === 'all' || activeDay === 'feb5') && (
          <TimelineColumn
            heading="February 5, 2027"
            items={FEB_5_SCHEDULE}
            activeOffset={activeOffset}
          />
        )}
        {(activeDay === 'all' || activeDay === 'feb6') && (
          <TimelineColumn
            heading="February 6, 2027"
            items={FEB_6_SCHEDULE}
            activeOffset={activeOffset}
          />
        )}
      </div>
    </section>
  );
}
