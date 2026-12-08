import { CheckCircle2, Download, ExternalLink, LogOut, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AdminStats, PaymentStatus, TeamRecord } from '../types/hackathon';
import { apiUrl } from '../utils/api';

interface AdminDashboardProps {
  token: string;
  adminEmail: string;
  onLogout: () => void;
  onOpenVerify: (bookingId: string, qrToken: string) => void;
  onStatsChanged: () => void;
}

function CountUpNumber({ target }: { target: number }) {
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);

  useEffect(() => {
    const start = displayRef.current;
    const diff = target - start;
    if (diff === 0) return;
    const duration = 500;
    const startTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(start + diff * eased);
      displayRef.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <span className="tabular-nums">{display}</span>;
}

export function AdminDashboard({
  token,
  adminEmail,
  onLogout,
  onOpenVerify,
  onStatsChanged,
}: AdminDashboardProps) {
  const [teams, setTeams] = useState<TeamRecord[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    teamsCount: 0,
    paymentsDone: 0,
    totalParticipants: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [teamToRemove, setTeamToRemove] = useState<TeamRecord | null>(null);
  const [removingTeamId, setRemovingTeamId] = useState<number | null>(null);

  const loadTeams = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(apiUrl('/api/admin/teams'), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load teams.');
      setTeams(data.teams || []);
      setStats(data.stats || { teamsCount: 0, paymentsDone: 0, totalParticipants: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, [token]);

  const filteredTeams = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teams.filter((t) => {
      if (paymentFilter !== 'All' && t.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      const inTeam =
        t.bookingId.toLowerCase().includes(q) ||
        t.teamName.toLowerCase().includes(q) ||
        t.leadName.toLowerCase().includes(q) ||
        t.leadEmail.toLowerCase().includes(q) ||
        t.leadCollege.toLowerCase().includes(q) ||
        t.upiTransactionId.toLowerCase().includes(q);
      const inMembers = t.participants.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          p.college.toLowerCase().includes(q)
      );
      return inTeam || inMembers;
    });
  }, [teams, query, paymentFilter]);

  const togglePayment = async (team: TeamRecord) => {
    const nextStatus: PaymentStatus = team.paymentStatus === 'Verified' ? 'Pending' : 'Verified';
    try {
      const res = await fetch(apiUrl(`/api/admin/teams/${team.id}/payment`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentStatus: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Update failed.');

      setTeams((prev) =>
        prev.map((t) => (t.id === team.id ? { ...t, paymentStatus: nextStatus } : t))
      );
      if (data.stats) setStats(data.stats);
      onStatsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update payment status.');
    }
  };

  const toggleAttendance = async (teamId: number, participantId: number, present: boolean) => {
    try {
      const res = await fetch(apiUrl(`/api/admin/attendance/${participantId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ present }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Update failed.');

      setTeams((prev) =>
        prev.map((t) =>
          t.id === teamId
            ? {
                ...t,
                participants: t.participants.map((p) =>
                  p.id === participantId ? { ...p, present } : p
                ),
              }
            : t
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update attendance.');
    }
  };

  const handleRemoveTeam = async (team: TeamRecord) => {
    setRemovingTeamId(team.id);
    setError('');
    try {
      const res = await fetch(apiUrl(`/api/admin/teams/${team.id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to remove team.');

      setTeams((prev) => prev.filter((t) => t.id !== team.id));
      if (data.stats) setStats(data.stats);
      setTeamToRemove(null);
      onStatsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove team.');
    } finally {
      setRemovingTeamId(null);
    }
  };

  const exportCsv = () => {
    const headers = [
      'Booking ID',
      'Team Name',
      'Lead Name',
      'Lead Email',
      'Lead Phone',
      'Lead College',
      'Participant Role',
      'Participant Name',
      'Participant Email',
      'Participant Phone',
      'Participant College',
      'Present',
      'Total Amount',
      'UPI Transaction ID',
      'Payment Status',
      'Confirmed Accurate',
      'Registered At',
    ];

    const escapeCsv = (val: string | number | boolean) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const rows: string[] = [headers.map(escapeCsv).join(',')];
    for (const t of filteredTeams) {
      for (const p of t.participants) {
        rows.push(
          [
            t.bookingId,
            t.teamName,
            t.leadName,
            t.leadEmail,
            t.leadPhone,
            t.leadCollege,
            p.role,
            p.name,
            p.email,
            p.phone,
            p.college,
            p.present ? 'PRESENT' : 'ABSENT',
            t.totalAmount,
            t.upiTransactionId,
            t.paymentStatus,
            t.confirmedAccurate ? 'Yes' : 'No',
            t.createdAt,
          ]
            .map(escapeCsv)
            .join(',')
        );
      }
    }

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hack_the_city_2027_registrations.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <span className="font-digital text-[11px] tracking-[0.2em] text-[#35d8ff] uppercase">
            Organiser Control Panel
          </span>
          <h3 className="font-display text-2xl text-white">Admin Dashboard</h3>
          <p className="text-xs text-[#b9a9d9]">Signed in as {adminEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-[#35d8ff] bg-[#35d8ff]/10 px-4 text-xs sm:text-sm font-semibold text-[#35d8ff] hover:bg-[#35d8ff]/20 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[4px] border border-white/20 px-4 text-xs sm:text-sm font-medium text-[#f7f2ff] hover:border-[#ff4d8d] hover:text-[#ff4d8d] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Three Stat Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="chamfer-box border border-[#ff2fd1]/45 bg-[#14082a]/80 p-5">
          <span className="text-xs text-[#b9a9d9]">Teams Registered</span>
          <p className="mt-1 font-digital text-3xl font-bold text-[#ff2fd1]">
            <CountUpNumber target={stats.teamsCount} />
          </p>
        </div>

        <div className="chamfer-box border border-emerald-400/45 bg-[#14082a]/80 p-5">
          <span className="text-xs text-[#b9a9d9]">Payments Done</span>
          <p className="mt-1 font-digital text-3xl font-bold text-emerald-400">
            <CountUpNumber target={stats.paymentsDone} />
          </p>
        </div>

        <div className="chamfer-box border border-[#35d8ff]/45 bg-[#14082a]/80 p-5">
          <span className="text-xs text-[#b9a9d9]">Total Participants</span>
          <p className="mt-1 font-digital text-3xl font-bold text-[#35d8ff]">
            <CountUpNumber target={stats.totalParticipants} />
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#b9a9d9]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by team, booking ID, member, college, or UPI ID..."
            className="w-full min-h-[44px] rounded-[4px] border border-white/15 bg-[#14082a]/85 pl-10 pr-4 text-sm text-white placeholder:text-[#b9a9d9]/60 focus:border-[#35d8ff] focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-[4px] border border-white/15 bg-[#14082a]/85 p-1">
          {(['All', 'Verified', 'Pending'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setPaymentFilter(status)}
              className={`min-h-[36px] rounded-[2px] px-3.5 text-xs font-medium cursor-pointer ${
                paymentFilter === status
                  ? 'bg-[#ff2fd1] text-white'
                  : 'text-[#b9a9d9] hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-[4px] border border-[#ff4d8d] bg-[#ff4d8d]/15 px-4 py-3 text-sm text-[#ff99bd]">
          {error}
        </div>
      )}

      {/* Teams Table */}
      <div className="overflow-x-auto rounded-[4px] border border-white/15 bg-[#14082a]/80">
        {loading ? (
          <p className="p-8 text-center text-sm text-[#b9a9d9]">Loading registered teams...</p>
        ) : filteredTeams.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#b9a9d9]">
            No teams match your current search or filter.
          </p>
        ) : (
          <table className="w-full min-w-[1040px] text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-white/15 bg-white/[0.04] text-[#b9a9d9]">
                <th className="p-3.5 font-semibold">Booking ID</th>
                <th className="p-3.5 font-semibold">Team &amp; Lead</th>
                <th className="p-3.5 font-semibold">Participants &amp; Attendance (Present)</th>
                <th className="p-3.5 font-semibold">UPI &amp; Amount</th>
                <th className="p-3.5 font-semibold">Screenshot</th>
                <th className="p-3.5 font-semibold">Payment Status</th>
                <th className="p-3.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredTeams.map((team) => (
                <tr key={team.id} className="align-top hover:bg-white/[0.02]">
                  <td className="p-3.5 font-digital font-bold text-[#ff2fd1] whitespace-nowrap">
                    {team.bookingId}
                  </td>

                  <td className="p-3.5 space-y-1">
                    <p className="font-semibold text-white">{team.teamName}</p>
                    <p className="text-xs text-[#f7f2ff]">{team.leadName}</p>
                    <p className="text-xs text-[#b9a9d9]">{team.leadEmail}</p>
                    <p className="text-xs text-[#b9a9d9] tabular-nums">{team.leadPhone}</p>
                    <p className="text-xs text-[#b9a9d9]">{team.leadCollege}</p>
                    <p className="text-[11px] text-emerald-300">
                      Details confirmed: {team.confirmedAccurate ? 'Yes' : 'No'}
                    </p>
                  </td>

                  <td className="p-3.5">
                    <div className="space-y-2">
                      {team.participants.map((p) => (
                        <label
                          key={p.id}
                          className="flex items-start justify-between gap-3 rounded-[4px] border border-white/10 bg-white/[0.03] px-3 py-2 cursor-pointer"
                        >
                          <div className="text-xs">
                            <p className="font-medium text-white">
                              {p.name}{' '}
                              <span className="text-[#35d8ff]">({p.role})</span>
                            </p>
                            <p className="text-[#b9a9d9]">
                              {p.email} · {p.phone}
                            </p>
                            <p className="text-[#b9a9d9]/80">{p.college}</p>
                          </div>

                          <span className="flex items-center gap-1.5 shrink-0 pt-0.5">
                            <input
                              type="checkbox"
                              checked={p.present}
                              onChange={(e) =>
                                toggleAttendance(team.id, p.id, e.target.checked)
                              }
                              className="h-4 w-4 accent-emerald-400 cursor-pointer"
                            />
                            <span
                              className={`font-digital text-[10px] font-bold ${
                                p.present ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {p.present ? 'PRESENT' : 'ABSENT'}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </td>

                  <td className="p-3.5 space-y-1 whitespace-nowrap">
                    <p className="font-digital font-bold text-[#35d8ff] tabular-nums">
                      ₹{team.totalAmount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-[#b9a9d9]">{team.participants.length} Persons</p>
                    <p className="text-xs font-mono text-white">{team.upiTransactionId}</p>
                  </td>

                  <td className="p-3.5">
                    {team.paymentScreenshot ? (
                      <button
                        type="button"
                        onClick={() => setLightboxImg(team.paymentScreenshot || null)}
                        className="overflow-hidden rounded border border-white/20 hover:border-[#35d8ff] cursor-pointer"
                      >
                        <img
                          src={team.paymentScreenshot}
                          alt={`Payment proof for ${team.bookingId}`}
                          className="h-14 w-20 object-cover"
                        />
                      </button>
                    ) : (
                      <span className="text-xs text-[#b9a9d9]">None</span>
                    )}
                  </td>

                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => togglePayment(team)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[4px] px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                        team.paymentStatus === 'Verified'
                          ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                          : 'border-amber-400/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {team.paymentStatus}
                    </button>
                  </td>

                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenVerify(team.bookingId, team.qrToken)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-white/20 px-2.5 text-xs text-white hover:border-[#35d8ff] cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => setTeamToRemove(team)}
                        aria-label={`Remove team ${team.teamName}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-[4px] border border-rose-400/40 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 hover:border-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Remove Team Confirmation Modal */}
      {teamToRemove && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Remove Team"
          onClick={() => {
            if (removingTeamId === null) setTeamToRemove(null);
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[6px] border border-rose-400/45 bg-[#14082a] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-digital text-[11px] font-bold uppercase tracking-[0.18em] text-rose-300">
                  Remove Registration
                </span>
                <h4 className="mt-1 font-display text-xl text-white">
                  Remove {teamToRemove.teamName}?
                </h4>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                disabled={removingTeamId !== null}
                onClick={() => setTeamToRemove(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[#b9a9d9] hover:text-white cursor-pointer disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-[4px] border border-white/12 bg-white/[0.03] p-3.5 text-xs text-[#d6c9f0] space-y-1">
              <p>
                <strong className="text-white">Booking ID:</strong>{' '}
                <span className="font-digital text-[#ff2fd1]">{teamToRemove.bookingId}</span>
              </p>
              <p>
                <strong className="text-white">Team Lead:</strong> {teamToRemove.leadName} (
                {teamToRemove.leadEmail})
              </p>
              <p>
                <strong className="text-white">Participants:</strong>{' '}
                {teamToRemove.participants.length}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#b9a9d9] leading-relaxed">
              This will permanently delete the team, all {teamToRemove.participants.length}{' '}
              participant records, and invalidate their ticket QR code and login session.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={removingTeamId !== null}
                onClick={() => setTeamToRemove(null)}
                className="min-h-[40px] rounded-[4px] border border-white/20 px-4 text-xs sm:text-sm font-medium text-white hover:border-white/40 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removingTeamId !== null}
                onClick={() => handleRemoveTeam(teamToRemove)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] bg-rose-600 px-4 text-xs sm:text-sm font-semibold text-white hover:bg-rose-500 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                {removingTeamId === teamToRemove.id ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Screenshot Lightbox */}
      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment Screenshot Preview"
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full rounded-[4px] border border-white/20 bg-[#14082a] p-4"
          >
            <button
              type="button"
              aria-label="Close screenshot preview"
              onClick={() => setLightboxImg(null)}
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded bg-black/60 text-white hover:text-[#ff2fd1] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImg}
              alt="Enlarged payment screenshot"
              className="mx-auto max-h-[75vh] w-auto object-contain rounded"
            />
          </div>
        </div>
      )}
    </div>
  );
}
