import { ArrowLeft, Eye, EyeOff, LogOut, Shield, UserCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TeamRecord } from '../types/hackathon';
import { apiUrl } from '../utils/api';
import { AdminDashboard } from './AdminDashboard';
import { ParticipantTicket } from './ParticipantTicket';

interface PortalPageProps {
  initialTab: 'participant' | 'admin';
  onBack: () => void;
  participantToken: string | null;
  participantTeam: TeamRecord | null;
  totalParticipants: number;
  onParticipantAuthenticated: (team: TeamRecord, token: string, totalParticipants: number) => void;
  onParticipantLogout: () => void;
  adminToken: string | null;
  adminEmail: string | null;
  onAdminAuthenticated: (token: string, email: string) => void;
  onAdminLogout: () => void;
  onOpenVerify: (bookingId: string, qrToken: string) => void;
  onStatsChanged: () => void;
}

export function PortalPage({
  initialTab,
  onBack,
  participantToken,
  participantTeam,
  totalParticipants,
  onParticipantAuthenticated,
  onParticipantLogout,
  adminToken,
  adminEmail,
  onAdminAuthenticated,
  onAdminLogout,
  onOpenVerify,
  onStatsChanged,
}: PortalPageProps) {
  const [tab, setTab] = useState<'participant' | 'admin'>(initialTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminNeedsSetup, setAdminNeedsSetup] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setError('');
  }, [initialTab]);

  useEffect(() => {
    if (tab !== 'admin' || adminToken) return;
    fetch(apiUrl('/api/admin/bootstrap-status'))
      .then((r) => r.json())
      .then((d) => setAdminNeedsSetup(Boolean(d.needsSetup)))
      .catch(() => setAdminNeedsSetup(false));
  }, [tab, adminToken]);

  const handleParticipantLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/auth/participant-login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Login failed.');
      onParticipantAuthenticated(data.team, data.token, data.totalParticipants);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = adminNeedsSetup ? '/api/admin/bootstrap' : '/api/auth/admin-login';
      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Admin authentication failed.');
      setAdminNeedsSetup(false);
      onAdminAuthenticated(data.token, data.email);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to enter dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full min-h-[44px] rounded-[6px] border border-white/15 bg-[#0b0a1f]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-[#b9a9d9]/55 focus:border-[#35d8ff] focus:outline-none';

  const isWide =
    (tab === 'admin' && Boolean(adminToken)) ||
    (tab === 'participant' && Boolean(participantToken && participantTeam));

  return (
    <div className="min-h-screen bg-[#0b0a1f] text-[#f7f2ff] px-4 sm:px-6 py-8">
      {/* Top Portal Header */}
      <div className="mx-auto max-w-[1320px] flex flex-wrap items-center justify-between gap-4 pb-8 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-white/15 bg-[#161440]/80 px-4 text-sm font-medium text-white hover:border-[#35d8ff] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Event Page
        </button>

        <div className="flex items-center gap-2.5">
          <img
            src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
            alt="Hack the City 2027 Logo"
            crossOrigin="anonymous"
            className="h-9 w-9 rounded-[4px] object-contain"
          />
          <span className="font-display text-lg text-white">
            Hack the City <span className="text-[#ff2fd1]">2027</span>
          </span>
        </div>
      </div>

      {/* Centred Glass Card / Wide Dashboard */}
      <div
        className={`mx-auto w-full rounded-[6px] border border-white/12 bg-[#161440]/90 backdrop-blur-xl p-5 sm:p-8 shadow-2xl ${
          isWide ? 'max-w-[1320px]' : 'max-w-md mt-6'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 no-print">
          <div className="inline-flex w-full sm:w-auto rounded-[6px] border border-white/12 bg-[#0b0a1f] p-1">
            <button
              type="button"
              onClick={() => {
                setTab('participant');
                setPassword('');
                setError('');
              }}
              className={`flex-1 sm:flex-initial inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[4px] px-4 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                tab === 'participant'
                  ? 'bg-[#ff2fd1] text-white'
                  : 'text-[#b9a9d9] hover:text-white'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              Participant Login
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setPassword('');
                setError('');
              }}
              className={`flex-1 sm:flex-initial inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[4px] px-4 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                tab === 'admin'
                  ? 'bg-[#35d8ff] text-[#0b0a1f]'
                  : 'text-[#b9a9d9] hover:text-white'
              }`}
            >
              <Shield className="h-4 w-4" />
              Admin Login
            </button>
          </div>
        </div>

        {/* Participant Tab */}
        {tab === 'participant' && (
          <>
            {participantToken && participantTeam ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4 no-print">
                  <div>
                    <span className="font-digital text-xs text-[#35d8ff]">
                      {participantTeam.bookingId} · {participantTeam.paymentStatus}
                    </span>
                    <h1 className="font-display text-2xl text-white">
                      {participantTeam.teamName}
                    </h1>
                    <p className="text-xs text-[#b9a9d9]">
                      Lead: {participantTeam.leadName} ({participantTeam.leadEmail}) ·{' '}
                      {participantTeam.leadCollege}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="https://chat.whatsapp.com/LdfbEVglPcbITdcZa1Rkm6"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center rounded-[6px] bg-emerald-500 px-4 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      Official Group for Participants
                    </a>
                    <button
                      type="button"
                      onClick={onParticipantLogout}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] border border-white/20 px-4 text-xs sm:text-sm text-white hover:border-[#ff4d8d] hover:text-[#ff4d8d] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
                  {participantTeam.participants.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-[6px] border border-white/12 bg-[#0b0a1f]/75 p-3.5 text-xs"
                    >
                      <span className="font-digital text-[10px] font-bold text-[#ff2fd1]">
                        {p.role}
                      </span>
                      <p className="mt-1 font-semibold text-white text-sm">{p.name}</p>
                      <p className="text-[#b9a9d9]">{p.email}</p>
                      <p className="text-[#b9a9d9] tabular-nums">{p.phone}</p>
                      <p className="text-[#b9a9d9]/80">{p.college}</p>
                    </div>
                  ))}
                </div>

                <p className="text-center font-display text-lg sm:text-xl text-[#35d8ff] no-print">
                  Download your Registration ticket while coming to Hackathon
                </p>

                <ParticipantTicket
                  team={participantTeam}
                  totalParticipants={totalParticipants}
                  onOpenVerify={onOpenVerify}
                />
              </div>
            ) : (
              <form onSubmit={handleParticipantLogin} className="space-y-4">
                <div>
                  <h1 className="font-display text-2xl text-white">Participant Login</h1>
                  <p className="mt-1 text-xs sm:text-sm text-[#b9a9d9]">
                    Enter your registered Team Lead Email ID and password to unlock your ticket.
                  </p>
                </div>

                <div>
                  <label htmlFor="p-email" className="block text-xs text-[#b9a9d9] mb-1.5">
                    Team Lead&apos;s Email ID
                  </label>
                  <input
                    id="p-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="lead@college.edu"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="p-pass" className="block text-xs text-[#b9a9d9] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="p-pass"
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`${inputCls} pr-11`}
                    />
                    <button
                      type="button"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center text-[#b9a9d9] hover:text-white cursor-pointer"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="rounded-[6px] border border-[#ff4d8d] bg-[#ff4d8d]/15 px-3.5 py-2.5 text-xs sm:text-sm text-[#ff99bd]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-[46px] w-full rounded-[6px] bg-[#ff2fd1] font-semibold text-white neon-glow-magenta hover:bg-[#ff4d8d] cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Signing In...' : 'Unlock My Ticket'}
                </button>
              </form>
            )}
          </>
        )}

        {/* Admin Tab */}
        {tab === 'admin' && (
          <>
            {adminToken && adminEmail ? (
              <AdminDashboard
                token={adminToken}
                adminEmail={adminEmail}
                onLogout={onAdminLogout}
                onOpenVerify={onOpenVerify}
                onStatsChanged={onStatsChanged}
              />
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div>
                  <h1 className="font-display text-2xl text-white">
                    {adminNeedsSetup ? 'First-Run Admin Setup' : 'Admin Login'}
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-[#b9a9d9]">
                    {adminNeedsSetup
                      ? 'Create the organiser admin account once to secure the dashboard.'
                      : 'Sign in with your organiser Email ID and password.'}
                  </p>
                </div>

                <div>
                  <label htmlFor="a-email" className="block text-xs text-[#b9a9d9] mb-1.5">
                    Email ID
                  </label>
                  <input
                    id="a-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="organiser@ksrce.ac.in"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="a-pass" className="block text-xs text-[#b9a9d9] mb-1.5">
                    Password {adminNeedsSetup ? '(min 8 chars)' : ''}
                  </label>
                  <div className="relative">
                    <input
                      id="a-pass"
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={adminNeedsSetup ? 8 : 1}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className={`${inputCls} pr-11`}
                    />
                    <button
                      type="button"
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center text-[#b9a9d9] hover:text-white cursor-pointer"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p className="rounded-[6px] border border-[#ff4d8d] bg-[#ff4d8d]/15 px-3.5 py-2.5 text-xs sm:text-sm text-[#ff99bd]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-[46px] w-full rounded-[6px] bg-[#35d8ff] font-semibold text-[#0b0a1f] neon-glow-cyan hover:bg-[#66e3ff] cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? 'Verifying...'
                    : adminNeedsSetup
                    ? 'Claim Admin Account & Enter'
                    : 'Enter Dashboard'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
