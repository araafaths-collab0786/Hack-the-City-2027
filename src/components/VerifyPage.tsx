import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { VerificationResult } from '../types/hackathon';
import { apiUrl } from '../utils/api';

interface VerifyPageProps {
  bookingId: string;
  token: string;
  onBack: () => void;
}

export function VerifyPage({ bookingId, token, onBack }: VerifyPageProps) {
  const [data, setData] = useState<VerificationResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(
      apiUrl(`/api/verify?bookingId=${encodeURIComponent(bookingId)}&token=${encodeURIComponent(token)}`)
    )
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || 'Verification failed.');
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to verify ticket.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId, token]);

  return (
    <div className="min-h-screen bg-[#14082a] px-4 py-12 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl rounded-[4px] border border-white/15 bg-[#1b0c38]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
              alt="Hack the City 2027"
              className="h-12 w-auto object-contain"
            />
            <div>
              <p className="font-digital text-[11px] tracking-[0.2em] text-[#35d8ff] uppercase">
                Live Attendance Verification
              </p>
              <h1 className="font-display text-xl sm:text-2xl text-white">
                Hack the City 2027
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-white/20 px-3.5 text-xs sm:text-sm text-[#f7f2ff] hover:border-[#35d8ff] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Site
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-[#b9a9d9]">Verifying QR ticket...</p>
        ) : error || !data ? (
          <div className="rounded-[4px] border border-[#ff4d8d] bg-[#ff4d8d]/15 p-6 text-center text-[#ff99bd]">
            {error || 'Ticket not found.'}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[4px] border border-white/10 bg-white/[0.03] p-4">
              <div>
                <span className="text-xs text-[#b9a9d9]">Booking ID</span>
                <p className="font-digital text-lg font-bold text-[#ff2fd1]">{data.bookingId}</p>
              </div>
              <div>
                <span className="text-xs text-[#b9a9d9]">Team Name</span>
                <p className="font-display text-lg text-white">{data.teamName}</p>
              </div>
              <div>
                <span className="text-xs text-[#b9a9d9]">College</span>
                <p className="text-sm text-[#f7f2ff]">{data.college}</p>
              </div>
              <div>
                <span className="text-xs text-[#b9a9d9]">Payment Status</span>
                <p
                  className={`text-sm font-semibold ${
                    data.paymentStatus === 'Verified' ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {data.paymentStatus}
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg text-white mb-3">
                Participant Attendance Status
              </h2>
              <div className="space-y-2.5">
                {data.participants.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-white/10 bg-white/[0.03] px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {p.name}{' '}
                        <span className="ml-2 text-xs font-normal text-[#b9a9d9]">({p.role})</span>
                      </p>
                      <p className="text-xs text-[#b9a9d9]">{p.college}</p>
                    </div>

                    {p.present ? (
                      <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-emerald-400/50 bg-emerald-500/20 px-3 py-1 font-digital text-xs font-bold tracking-wider text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        PRESENT
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-rose-400/50 bg-rose-500/20 px-3 py-1 font-digital text-xs font-bold tracking-wider text-rose-300">
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        ABSENT
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-center text-[#b9a9d9]">
              {data.timeline} · {data.venue}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
