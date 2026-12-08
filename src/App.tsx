import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { DomainsSection } from './components/DomainsSection';
import { GuidelinesAndFoodSection } from './components/GuidelinesAndFoodSection';
import { HeroSection } from './components/HeroSection';
import { MarqueeSection } from './components/MarqueeSection';
import { Navbar } from './components/Navbar';
import { PortalPage } from './components/PortalPage';
import { RegistrationSection } from './components/RegistrationSection';
import { ScheduleSection } from './components/ScheduleSection';
import { VenueContactCtaFooter } from './components/VenueContactCtaFooter';
import { VerifyPage } from './components/VerifyPage';
import type { PublicStats, TeamRecord } from './types/hackathon';
import { apiUrl } from './utils/api';
import { isRegistrationClosedClient } from './utils/time';

const SECTION_IDS = [
  'hero',
  'about',
  'domains',
  'schedule',
  'guidelines',
  'food',
  'registration',
  'contact',
];

function readVerifyParams(): { bookingId: string; token: string } | null {
  const params = new URLSearchParams(window.location.search);
  const bookingId = params.get('verify');
  const token = params.get('token');
  if (bookingId && token) {
    return { bookingId, token };
  }
  return null;
}

function readInitialPage(): 'landing' | 'login' {
  const params = new URLSearchParams(window.location.search);
  return params.get('page') === 'login' ? 'login' : 'landing';
}

export default function App() {
  const [verifyTarget, setVerifyTarget] = useState<{ bookingId: string; token: string } | null>(
    () => readVerifyParams()
  );
  const [pageView, setPageView] = useState<'landing' | 'login'>(() => readInitialPage());
  const [portalTab, setPortalTab] = useState<'participant' | 'admin'>('participant');

  const [activeSection, setActiveSection] = useState('hero');
  const [stats, setStats] = useState<PublicStats>({
    teamsCount: 0,
    totalParticipants: 0,
    registrationClosed: isRegistrationClosedClient(),
  });

  // In-memory Bearer session state
  const [participantToken, setParticipantToken] = useState<string | null>(null);
  const [participantTeam, setParticipantTeam] = useState<TeamRecord | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/stats'));
      if (res.ok) {
        const data = (await res.json()) as PublicStats;
        setStats(data);
      }
    } catch {
      // keep existing client fallback
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const timer = window.setInterval(fetchStats, 60000);
    return () => window.clearInterval(timer);
  }, [fetchStats]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setVerifyTarget(readVerifyParams());
      setPageView(readInitialPage());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Active section highlight via IntersectionObserver
  useEffect(() => {
    if (verifyTarget || pageView !== 'landing') return;
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [verifyTarget, pageView]);

  const handleOpenPortal = (tab: 'participant' | 'admin') => {
    setPortalTab(tab);
    setPageView('login');
    window.history.pushState({}, '', '/?page=login');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToLanding = () => {
    setPageView('landing');
    window.history.pushState({}, '', '/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleRegistrationSuccess = (
    team: TeamRecord,
    token: string,
    totalParticipants: number
  ) => {
    setParticipantTeam(team);
    setParticipantToken(token);
    setStats((prev) => ({
      ...prev,
      teamsCount: prev.teamsCount + 1,
      totalParticipants,
    }));
  };

  const handleParticipantLogout = async () => {
    if (participantToken) {
      fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${participantToken}` },
      }).catch(() => {});
    }
    setParticipantToken(null);
    setParticipantTeam(null);
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setAdminEmail(null);
  };

  const handleOpenVerify = (bookingId: string, qrToken: string) => {
    const url = `/?verify=${encodeURIComponent(bookingId)}&token=${encodeURIComponent(qrToken)}`;
    window.history.pushState({}, '', url);
    setVerifyTarget({ bookingId, token: qrToken });
  };

  const handleBackFromVerify = () => {
    window.history.pushState({}, '', '/');
    setVerifyTarget(null);
    setPageView('landing');
  };

  if (verifyTarget) {
    return (
      <VerifyPage
        bookingId={verifyTarget.bookingId}
        token={verifyTarget.token}
        onBack={handleBackFromVerify}
      />
    );
  }

  if (pageView === 'login') {
    return (
      <PortalPage
        initialTab={portalTab}
        onBack={handleBackToLanding}
        participantToken={participantToken}
        participantTeam={participantTeam}
        totalParticipants={stats.totalParticipants}
        onParticipantAuthenticated={(team, token, total) => {
          setParticipantTeam(team);
          setParticipantToken(token);
          setStats((prev) => ({ ...prev, totalParticipants: total }));
        }}
        onParticipantLogout={handleParticipantLogout}
        adminToken={adminToken}
        adminEmail={adminEmail}
        onAdminAuthenticated={(token, email) => {
          setAdminToken(token);
          setAdminEmail(email);
        }}
        onAdminLogout={handleAdminLogout}
        onOpenVerify={handleOpenVerify}
        onStatsChanged={fetchStats}
      />
    );
  }

  const loggedInLabel = adminToken
    ? 'Admin Dashboard'
    : participantTeam
    ? `Ticket (${participantTeam.bookingId})`
    : null;

  return (
    <div className="relative min-h-screen bg-[#0b0a1f] text-[#f7f2ff]">
      <Navbar
        activeSection={activeSection}
        registrationClosed={stats.registrationClosed}
        onOpenPortal={handleOpenPortal}
        loggedInLabel={loggedInLabel}
      />

      <main>
        <HeroSection registrationClosed={stats.registrationClosed} />
        <MarqueeSection />
        <AboutSection stats={stats} />
        <DomainsSection />
        <ScheduleSection />
        <GuidelinesAndFoodSection registrationClosed={stats.registrationClosed} />
        <RegistrationSection
          registrationClosed={stats.registrationClosed}
          onSuccess={handleRegistrationSuccess}
          registeredTeam={participantTeam}
          totalParticipants={stats.totalParticipants}
          onOpenVerify={handleOpenVerify}
        />
        <VenueContactCtaFooter registrationClosed={stats.registrationClosed} />
      </main>
    </div>
  );
}
