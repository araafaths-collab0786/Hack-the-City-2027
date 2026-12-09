import { CheckCircle2, Eye, EyeOff, Plus, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import type { TeamRecord } from '../types/hackathon';
import { apiUrl } from '../utils/api';
import { ParticipantTicket } from './ParticipantTicket';

interface MemberDraft {
  name: string;
  email: string;
  phone: string;
  college: string;
}

interface RegistrationSectionProps {
  registrationClosed: boolean;
  onSuccess: (team: TeamRecord, token: string, totalParticipants: number) => void;
  registeredTeam: TeamRecord | null;
  totalParticipants: number;
  onOpenVerify: (bookingId: string, qrToken: string) => void;
}

const EMPTY_MEMBER = (): MemberDraft => ({
  name: '',
  email: '',
  phone: '',
  college: '',
});

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });

  const isSupportedFormat = /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(rawUrl);
  if (isSupportedFormat && rawUrl.length <= 1_400_000) return rawUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = rawUrl;
  });

  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export function RegistrationSection({
  registrationClosed,
  onSuccess,
  registeredTeam,
  totalParticipants,
  onOpenVerify,
}: RegistrationSectionProps) {
  const [teamName, setTeamName] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadPassword, setLeadPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [leadCollege, setLeadCollege] = useState('');

  const [members, setMembers] = useState<MemberDraft[]>([EMPTY_MEMBER()]);
  const [upiTransactionId, setUpiTransactionId] = useState('');
  const [screenshot, setScreenshot] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const participantCount = 1 + members.length;
  const totalFee = participantCount * 500;

  // Progress bar math
  const leadDone =
    teamName.trim().length > 0 &&
    leadName.trim().length > 0 &&
    leadEmail.trim().length > 0 &&
    leadPhone.trim().length >= 10 &&
    leadPassword.length >= 8 &&
    leadCollege.trim().length > 0;
  const membersDone = members.every(
    (m) =>
      m.name.trim().length > 0 &&
      m.email.trim().length > 0 &&
      m.phone.trim().length >= 10 &&
      m.college.trim().length > 0
  );
  const paymentDone =
    upiTransactionId.trim().length >= 4 && screenshot.length > 0 && confirmed;

  const progressPct =
    (leadDone ? 34 : 0) + (membersDone ? 33 : 0) + (paymentDone ? 33 : 0);

  const handleMemberChange = (idx: number, field: keyof MemberDraft, value: string) => {
    setMembers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  };

  const addMember = () => {
    if (members.length < 3) {
      setMembers((prev) => [...prev, EMPTY_MEMBER()]);
    }
  };

  const removeMember = (idx: number) => {
    if (members.length > 1) {
      setMembers((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Payment proof must be an image file (PNG, JPG, or WebP).');
      setShakeKey((k) => k + 1);
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setScreenshot(dataUrl);
      setErrorMsg('');
    } catch {
      setErrorMsg('Unable to read screenshot image.');
      setShakeKey((k) => k + 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!leadDone || !membersDone || !paymentDone) {
      setErrorMsg(
        'Please complete all required fields, upload the payment screenshot, enter UPI Transaction ID, and check the confirmation box.'
      );
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(apiUrl('/api/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamName: teamName.trim(),
          lead: {
            name: leadName.trim(),
            email: leadEmail.trim(),
            phone: leadPhone.trim(),
            password: leadPassword,
            college: leadCollege.trim(),
          },
          members: members.map((m) => ({
            name: m.name.trim(),
            email: m.email.trim(),
            phone: m.phone.trim(),
            college: m.college.trim(),
          })),
          upiTransactionId: upiTransactionId.trim(),
          paymentScreenshot: screenshot,
          confirmedAccurate: confirmed,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Registration failed.');
        setShakeKey((k) => k + 1);
        return;
      }

      onSuccess(data.team, data.token, data.totalParticipants);
    } catch {
      setErrorMsg('Network error while submitting registration.');
      setShakeKey((k) => k + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full min-h-[44px] rounded-[6px] border border-white/15 bg-[#0b0a1f]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-[#b9a9d9]/50 focus:border-[#35d8ff] focus:outline-none';

  return (
    <section
      id="registration"
      className="relative mx-auto max-w-[1000px] px-4 sm:px-6 py-20 sm:py-24"
    >
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-5xl text-[#f7f2ff] tracking-tight">
            Team Registration
          </h2>
          <div
            aria-hidden="true"
            className="mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-[#ff2fd1] to-[#35d8ff]"
          />
        </div>
        <p className="font-digital text-xs sm:text-sm font-bold text-[#35d8ff]">
          ₹500 / Participant · Closes 1 Feb 2027, 7:30 PM
        </p>
      </div>

      {registrationClosed && !registeredTeam ? (
        <div className="rounded-[6px] border border-[#ff4d8d]/50 bg-[#161440]/85 backdrop-blur-xl p-10 text-center">
          <h3 className="font-display text-2xl sm:text-3xl text-[#ff4d8d]">
            Registration Closed
          </h3>
          <p className="mt-3 text-[#b9a9d9]">
            Team registration closed on 1 February 2027 at 7:30 PM IST. Already registered teams can
            still access their ticket via Participant Login.
          </p>
        </div>
      ) : registeredTeam ? (
        <div className="rounded-[6px] border border-[#35d8ff]/40 bg-[#161440]/85 backdrop-blur-xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl text-white">
              Registration Confirmed · {registeredTeam.bookingId}
            </h3>
            <p className="text-sm sm:text-base text-[#b9a9d9] max-w-lg">
              Your team account is active. You can always log back in with your Team Lead Email ID
              and password to unlock your ticket.
            </p>

            <a
              href="https://chat.whatsapp.com/LdfbEVglPcbITdcZa1Rkm6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[6px] bg-emerald-500 px-6 py-3 text-sm sm:text-base font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Join the WhatsApp Group · Official Group for Participants
            </a>
          </div>

          <div className="border-t border-white/15 pt-8">
            <h4 className="mb-6 text-center font-display text-xl sm:text-2xl text-[#35d8ff]">
              Download your ticket while coming to the hackathon
            </h4>
            <ParticipantTicket
              team={registeredTeam}
              totalParticipants={totalParticipants}
              onOpenVerify={onOpenVerify}
            />
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[6px] border border-white/12 bg-[#161440]/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-8"
        >
          {/* Progress Bar */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#b9a9d9]">
              <span>Registration Completion</span>
              <span className="font-digital text-[#35d8ff] tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-[2px] bg-white/10">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-gradient-to-r from-[#7b2ff7] via-[#ff2fd1] to-[#35d8ff] transition-all duration-300"
              />
            </div>
          </div>

          {/* Team Name */}
          <div>
            <label htmlFor="reg-team-name" className="block text-sm font-semibold text-white mb-2">
              Team Name *
            </label>
            <input
              id="reg-team-name"
              type="text"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Vice City Builders"
              className={inputCls}
            />
          </div>

          {/* Team Lead */}
          <div className="space-y-4 border-t border-white/15 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-[#ff2fd1]">Team Lead</h3>
              <span className="text-xs text-[#b9a9d9]">All fields compulsory · Used for Login</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-name" className="block text-xs text-[#b9a9d9] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="lead-name"
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Team Lead Name"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="lead-email" className="block text-xs text-[#b9a9d9] mb-1.5">
                  Email ID *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="lead@college.edu"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="lead-phone" className="block text-xs text-[#b9a9d9] mb-1.5">
                  Phone No *
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  required
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="lead-password" className="block text-xs text-[#b9a9d9] mb-1.5">
                  Password (min 8 chars) *
                </label>
                <div className="relative">
                  <input
                    id="lead-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={leadPassword}
                    onChange={(e) => setLeadPassword(e.target.value)}
                    placeholder="Create login password"
                    className={`${inputCls} pr-11`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center text-[#b9a9d9] hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="lead-college" className="block text-xs text-[#b9a9d9] mb-1.5">
                  College Name *
                </label>
                <input
                  id="lead-college"
                  type="text"
                  required
                  value={leadCollege}
                  onChange={(e) => setLeadCollege(e.target.value)}
                  placeholder="e.g. K.S.R. College of Engineering"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="space-y-6 border-t border-white/15 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl text-[#35d8ff]">Team Members</h3>
                <p className="text-xs text-[#b9a9d9]">
                  Member 2 is compulsory. Add up to Member 4 (max 4 participants total).
                </p>
              </div>
              {members.length < 3 && (
                <button
                  type="button"
                  onClick={addMember}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-[#35d8ff] bg-[#35d8ff]/10 px-4 text-xs sm:text-sm font-semibold text-[#35d8ff] hover:bg-[#35d8ff]/20 transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Member
                </button>
              )}
            </div>

            {members.map((member, idx) => (
              <div
                key={idx}
                className="rounded-[4px] border border-white/10 bg-white/[0.03] p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-digital text-xs font-bold tracking-wider text-white">
                    MEMBER {idx + 2} {idx === 0 ? '(COMPULSORY)' : '(OPTIONAL)'}
                  </span>
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#ff4d8d] hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    aria-label={`Member ${idx + 2} Name`}
                    value={member.name}
                    onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                    placeholder="Full Name *"
                    className={inputCls}
                  />
                  <input
                    type="email"
                    required
                    aria-label={`Member ${idx + 2} Email ID`}
                    value={member.email}
                    onChange={(e) => handleMemberChange(idx, 'email', e.target.value)}
                    placeholder="Email ID *"
                    className={inputCls}
                  />
                  <input
                    type="tel"
                    required
                    aria-label={`Member ${idx + 2} Phone Number`}
                    value={member.phone}
                    onChange={(e) => handleMemberChange(idx, 'phone', e.target.value)}
                    placeholder="Phone No *"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    required
                    aria-label={`Member ${idx + 2} College Name`}
                    value={member.college}
                    onChange={(e) => handleMemberChange(idx, 'college', e.target.value)}
                    placeholder="College Name *"
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Live Fee Box */}
          <div className="chamfer-box flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-[#ff2fd1]/50 bg-gradient-to-r from-[#7b2ff7]/25 to-[#ff2fd1]/20 px-6 py-4">
            <div>
              <span className="block text-xs text-[#b9a9d9]">
                Registration Fee (₹500 per head including Team Lead)
              </span>
              <span className="font-digital text-base sm:text-lg font-bold text-white tabular-nums">
                {participantCount} Participants × ₹500
              </span>
            </div>
            <div className="font-digital text-2xl sm:text-3xl font-bold text-[#35d8ff] tabular-nums">
              Total ₹{totalFee.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Payment Screenshot & UPI ID */}
          <div className="space-y-5 border-t border-white/15 pt-6">
            <h3 className="font-display text-xl text-white">Payment Verification</h3>

            <div>
              <label className="block text-xs text-[#b9a9d9] mb-2">
                Payment Screenshot (including Transaction ID) *
              </label>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex flex-col items-center justify-center rounded-[4px] border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                  dragOver
                    ? 'border-[#35d8ff] bg-[#35d8ff]/10'
                    : 'border-white/20 bg-white/[0.02] hover:border-[#ff2fd1]/70'
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                {screenshot ? (
                  <div className="space-y-3">
                    <img
                      src={screenshot}
                      alt="Uploaded payment screenshot preview"
                      className="mx-auto max-h-48 rounded border border-white/20 object-contain"
                    />
                    <span className="block text-xs font-medium text-[#35d8ff]">
                      Screenshot attached · Click or drop to replace
                    </span>
                  </div>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-[#ff2fd1] mb-2" aria-hidden="true" />
                    <span className="text-sm font-medium text-white">
                      Drop your payment screenshot here or click to upload
                    </span>
                    <span className="mt-1 text-xs text-[#b9a9d9]">PNG, JPG or WebP image</span>
                  </>
                )}
              </label>
            </div>

            <div>
              <label htmlFor="upi-tx-id" className="block text-xs text-[#b9a9d9] mb-1.5">
                UPI Transaction ID *
              </label>
              <input
                id="upi-tx-id"
                type="text"
                required
                value={upiTransactionId}
                onChange={(e) => setUpiTransactionId(e.target.value)}
                placeholder="Enter 12-digit UTR / UPI Transaction Reference"
                className={inputCls}
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#ff2fd1] cursor-pointer"
              />
              <span className="text-sm text-[#f7f2ff]">
                I confirm that the above details are true to the best of my knowledge.
              </span>
            </label>
          </div>

          {errorMsg && (
            <div
              key={shakeKey}
              role="alert"
              className="animate-shake rounded-[4px] border border-[#ff4d8d] bg-[#ff4d8d]/15 px-4 py-3 text-sm font-medium text-[#ff99bd]"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[50px] w-full rounded-[4px] bg-[#ff2fd1] px-6 py-3 font-semibold text-base text-white neon-glow-magenta hover:bg-[#ff4d8d] transition-all cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Completing Registration...' : 'Complete Registration'}
          </button>
        </form>
      )}
    </section>
  );
}
