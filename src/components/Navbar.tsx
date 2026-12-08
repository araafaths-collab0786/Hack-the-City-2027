import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  activeSection: string;
  registrationClosed: boolean;
  onOpenPortal: (tab: 'participant' | 'admin') => void;
  loggedInLabel?: string | null;
}

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'domains', label: 'Domains' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'guidelines', label: 'Guidelines' },
  { id: 'food', label: 'Food' },
  { id: 'registration', label: 'Registration' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  activeSection,
  registrationClosed,
  onOpenPortal,
  loggedInLabel,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full border-b border-white/12 bg-[#0b0a1f]/60 backdrop-blur-[14px] no-print">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
          >
            <img
              src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
              alt="Hack the City 2027 Logo"
              crossOrigin="anonymous"
              className="h-9 w-9 rounded-[4px] object-contain"
            />
            <span className="font-display text-[17px] sm:text-[18px] tracking-tight text-[#f7f2ff] whitespace-nowrap">
              Hack the City <span className="text-[#ff2fd1]">2027</span>
            </span>
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden min-[1100px]:flex items-center gap-6 text-sm font-medium text-[#f7f2ff]/85"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                    isActive ? 'text-white' : 'text-[#b9a9d9]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`pointer-events-none absolute bottom-0 left-0 h-[2px] w-full bg-[#ff2fd1] transition-transform duration-300 origin-center ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenPortal('participant')}
              className="hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-[6px] border border-[#35d8ff]/75 bg-transparent px-4 text-sm font-medium text-[#35d8ff] transition-all hover:bg-[#35d8ff]/15 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loggedInLabel || 'Login'}
            </button>

            <button
              type="button"
              disabled={registrationClosed}
              onClick={() => handleLinkClick('registration')}
              className={`hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-[6px] px-4 sm:px-5 text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                registrationClosed
                  ? 'bg-white/10 text-white/45 cursor-not-allowed border border-white/12'
                  : 'bg-[#ff2fd1] text-white neon-glow-magenta hover:bg-[#ff4d8d] cursor-pointer'
              }`}
            >
              {registrationClosed ? 'Registration Closed' : 'Register'}
            </button>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="min-[1100px]:hidden inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-white/15 bg-[#161440]/80 text-white hover:border-[#ff2fd1] cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0b0a1f]/95 backdrop-blur-2xl p-6 min-[1100px]:hidden no-print"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-lg text-white">
              Hack the City <span className="text-[#ff2fd1]">2027</span>
            </span>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-white/15 text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-3 my-auto">
            {NAV_LINKS.map((item, idx) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="animate-word-rise py-2.5 font-display text-2xl text-[#f7f2ff] hover:text-[#ff2fd1] transition-colors border-b border-white/12"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenPortal('participant');
              }}
              className="min-h-[48px] w-full rounded-[6px] border border-[#35d8ff] text-[#35d8ff] font-semibold cursor-pointer"
            >
              {loggedInLabel || 'Login'}
            </button>
            <button
              type="button"
              disabled={registrationClosed}
              onClick={() => handleLinkClick('registration')}
              className={`min-h-[48px] w-full rounded-[6px] font-semibold ${
                registrationClosed
                  ? 'bg-white/10 text-white/50 cursor-not-allowed'
                  : 'bg-[#ff2fd1] text-white neon-glow-magenta cursor-pointer'
              }`}
            >
              {registrationClosed ? 'Registration Closed' : 'Register'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
