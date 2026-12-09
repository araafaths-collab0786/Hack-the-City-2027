import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Loader2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import type { TeamRecord } from '../types/hackathon';
import { startRazorpayCheckout } from '../utils/razorpay';

interface ParticipantTicketProps {
  team: TeamRecord;
  totalParticipants: number;
  onOpenVerify?: (bookingId: string, qrToken: string) => void;
}

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}.00`;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

function buildPdfFromJpegCanvas(canvas: HTMLCanvasElement): Blob {
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const base64 = jpegDataUrl.split(',')[1] || '';
  const binaryStr = atob(base64);
  const imgBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    imgBytes[i] = binaryStr.charCodeAt(i);
  }

  // Center the ticket cleanly on an A4 portrait page (595.28 x 841.89 pt)
  const pageW = 595.28;
  const pageH = 841.89;
  const margin = 36;
  const drawW = pageW - margin * 2;
  const drawH = drawW * (canvas.height / canvas.width);
  const drawX = margin;
  const drawY = (pageH - drawH) / 2;

  const contentStream = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im0 Do\nQ\n`;
  const encoder = new TextEncoder();

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let byteOffset = 0;

  const pushText = (text: string) => {
    const bytes = encoder.encode(text);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };
  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  pushText('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  offsets[1] = byteOffset;
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = byteOffset;
  pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets[3] = byteOffset;
  pushText(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(
      2
    )}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets[4] = byteOffset;
  pushText(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushText('\nendstream\nendobj\n');

  const contentBytes = encoder.encode(contentStream);
  offsets[5] = byteOffset;
  pushText(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushText('endstream\nendobj\n');

  const xrefStart = byteOffset;
  pushText('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) {
    pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

export function ParticipantTicket({
  team,
  totalParticipants,
  onOpenVerify,
}: ParticipantTicketProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showSupport, setShowSupport] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Razorpay payment state for pending tickets
  const [currentStatus, setCurrentStatus] = useState(team.paymentStatus);
  const [currentUpiId, setCurrentUpiId] = useState(team.upiTransactionId);
  const [payingPending, setPayingPending] = useState(false);
  const [payError, setPayError] = useState('');
  const [paySuccessMsg, setPaySuccessMsg] = useState('');

  const memberCount = team.participants.length;
  const otherMembers = team.participants
    .filter((p) => p.role !== 'Lead')
    .map((p) => p.name)
    .join(', ');

  const verifyUrl = `${window.location.origin}/?verify=${encodeURIComponent(
    team.bookingId
  )}&token=${encodeURIComponent(team.qrToken)}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(verifyUrl, {
      width: 420,
      margin: 1,
      color: { dark: '#0b0b12', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // ignore QR generation errors
      });
    return () => {
      active = false;
    };
  }, [verifyUrl]);

  const renderTicketCanvas = async (): Promise<HTMLCanvasElement | null> => {
    const width = 1040;
    const height = 1060;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

      // Subtle outer backdrop
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(0, 0, width, height);

      const cardX = 36;
      const cardY = 36;
      const cardW = width - 72;
      const cardH = height - 72;
      const radius = 32;

      // Draw rounded white card
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, radius);
      ctx.fill();
      ctx.restore();

      // Side notches matching model ticket
      ctx.fillStyle = '#f3f4f6';
      const notchY = 408;
      ctx.beginPath();
      ctx.arc(cardX, notchY, 18, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cardX + cardW, notchY, 18, Math.PI / 2, (3 * Math.PI) / 2);
      ctx.fill();

      // Logo top-left
      try {
        const logo = await loadImg('/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png');
        ctx.drawImage(logo, cardX + 36, cardY + 34, 240, 175);
      } catch {
        // skip if logo fails
      }

      // Header text
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillText('Hack the City 2027', cardX + 310, cardY + 76);

      ctx.fillStyle = '#334155';
      ctx.font = '500 24px Arial, sans-serif';
      ctx.fillText('24 HRS INTER-COLLEGE HACKATHON', cardX + 310, cardY + 122);
      ctx.fillText('5-6 Feb 2027 | 9:00 AM', cardX + 310, cardY + 168);
      ctx.fillText('Chandrayaan Hall, K.S.R College of Engineering', cardX + 310, cardY + 214);

      // Vertical M-Ticket
      ctx.save();
      ctx.translate(cardX + cardW - 36, cardY + 185);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#334155';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.fillText('M-Ticket', 0, 0);
      ctx.restore();

      // Support pill
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(cardX + 36, notchY - 26, cardW - 72, 52, 26);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tap for support, details & more actions', width / 2, notchY + 8);
      ctx.textAlign = 'left';

      // QR code on left
      const activeQrUrl =
        qrDataUrl ||
        (await QRCode.toDataURL(verifyUrl, {
          width: 420,
          margin: 1,
          color: { dark: '#0b0b12', light: '#ffffff' },
        }).catch(() => ''));
      if (activeQrUrl) {
        const qrImg = await loadImg(activeQrUrl);
        ctx.drawImage(qrImg, cardX + 46, 488, 285, 285);
      }

      // Details on right
      const infoX = cardX + 365;
      const maxInfoW = cardW - 400;
      ctx.fillStyle = '#334155';
      ctx.font = '500 26px Arial, sans-serif';
      ctx.fillText(`${memberCount} Participants`, infoX, 522);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText(`BOOKING ID: ${team.bookingId}`, infoX, 572);

      ctx.fillStyle = '#1e293b';
      ctx.font = '500 24px Arial, sans-serif';
      let nextY = wrapText(ctx, `TEAM NAME: ${team.teamName}`, infoX, 622, maxInfoW, 30);
      nextY = wrapText(ctx, `TEAM LEAD: ${team.leadName}`, infoX, nextY + 6, maxInfoW, 30);
      nextY = wrapText(
        ctx,
        `TEAM MEMBERS: ${otherMembers || '—'}`,
        infoX,
        nextY + 6,
        maxInfoW,
        30
      );

      ctx.fillStyle = '#475569';
      ctx.font = '500 20px Arial, sans-serif';
      ctx.fillText(`TOTAL REGISTERED: ${totalParticipants} Participants`, infoX, nextY + 12);
      ctx.fillText('9:00 AM Reporting · 10:00 AM Start (5–6 Feb)', infoX, nextY + 42);

      // Cancellation pill
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(cardX + 36, 822, cardW - 72, 52, 26);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Cancellation not available for this venue', width / 2, 856);
      ctx.textAlign = 'left';

      // Footer
      ctx.fillStyle = '#0f172a';
      ctx.font = '500 28px Arial, sans-serif';
      ctx.fillText('Total Amount', cardX + 40, 944);

      ctx.textAlign = 'right';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText(formatINR(team.totalAmount), cardX + cardW - 40, 940);
      ctx.fillStyle = '#334155';
      ctx.font = '500 22px Arial, sans-serif';
      ctx.fillText(`${memberCount} Persons`, cardX + cardW - 40, 974);
    ctx.textAlign = 'left';

    return canvas;
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = await renderTicketCanvas();
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = `${team.bookingId}_HackTheCity2027_Ticket.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const canvas = await renderTicketCanvas();
      if (!canvas) return;
      const pdfBlob = buildPdfFromJpegCanvas(canvas);
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.download = `${team.bookingId}_HackTheCity2027_Ticket.pdf`;
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePayPendingWithRazorpay = async () => {
    setPayError('');
    setPaySuccessMsg('');
    setPayingPending(true);
    try {
      await startRazorpayCheckout({
        amountInPaise: team.totalAmount * 100,
        teamName: team.teamName,
        leadName: team.leadName,
        leadEmail: team.leadEmail,
        leadPhone: team.leadPhone,
        bookingId: team.bookingId,
        onSuccess: (_res, rawResp) => {
          setCurrentStatus('Verified');
          setCurrentUpiId(rawResp.razorpay_payment_id);
          setPaySuccessMsg(
            `Payment of ${formatINR(team.totalAmount)} verified! (ID: ${rawResp.razorpay_payment_id})`
          );
        },
        onError: (errMsg) => {
          setPayError(errMsg);
        },
      });
    } finally {
      setPayingPending(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Model Ticket Card */}
      <div className="print-only-ticket relative w-full max-w-[680px] rounded-[16px] bg-white text-[#0f172a] shadow-[0_20px_60px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Top Section */}
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 px-5 sm:px-7 pt-6 pb-5">
          <img
            src="/assets/aistudio/Hack_the_City_2027_Poster_de5eecce.png"
            alt="Hack the City 2027 Logo"
            className="w-[125px] sm:w-[140px] h-auto object-contain shrink-0"
          />

          <div className="flex-1 pr-6 space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold text-[#0f172a] tracking-tight">
              Hack the City 2027
            </h3>
            <p className="text-xs sm:text-sm font-medium text-[#334155] tracking-wide">
              24 HRS INTER-COLLEGE HACKATHON
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#1e293b]">
              5-6 Feb 2027 | 9:00 AM
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">
              Chandrayaan Hall, K.S.R College of Engineering
            </p>
          </div>

          <span
            aria-hidden="true"
            className="hidden sm:block absolute right-3 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-medium tracking-wider text-[#475569] whitespace-nowrap"
          >
            M-Ticket
          </span>
        </div>

        {/* Notched Support Divider */}
        <div className="relative px-5 sm:px-7 py-2">
          <span
            aria-hidden="true"
            className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#14082a] no-print"
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-[#14082a] no-print"
          />
          <button
            type="button"
            onClick={() => setShowSupport((s) => !s)}
            className="w-full rounded-full bg-[#f1f5f9] hover:bg-[#e2e8f0] py-2 px-4 text-center text-xs sm:text-sm font-medium text-[#334155] transition-colors cursor-pointer"
          >
            Tap for support, details &amp; more actions
          </button>

          {showSupport && (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-2">
              <p>
                <strong>Payment Status:</strong>{' '}
                <span
                  className={
                    currentStatus === 'Verified'
                      ? 'text-emerald-600 font-bold'
                      : 'text-amber-600 font-bold'
                  }
                >
                  {currentStatus}
                </span>{' '}
                (Ref: {currentUpiId})
              </p>

              {currentStatus !== 'Verified' && (
                <div className="pt-0.5 pb-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={payingPending}
                      onClick={handlePayPendingWithRazorpay}
                      className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#ff2fd1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#ff4d8d] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {payingPending ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Opening Razorpay...
                        </>
                      ) : (
                        <>
                          <CreditCard className="h-3.5 w-3.5" />
                          Pay {formatINR(team.totalAmount)} with Razorpay
                        </>
                      )}
                    </button>
                    <span className="text-[11px] text-slate-600 font-medium">
                      or Manual UPI to <code className="font-mono font-bold text-slate-800">9150587076@upi</code>
                    </span>
                  </div>
                  {payError && <p className="text-rose-600 text-[11px]">{payError}</p>}
                </div>
              )}

              {paySuccessMsg && (
                <p className="text-emerald-600 font-medium text-[11px]">{paySuccessMsg}</p>
              )}

              <p>
                <strong>Organiser Desk:</strong> Aneesha S (9943117109) · Araafath S (9150587076) ·
                Baladith R (8015616233) · Niranjan T (6380685858)
              </p>
              {onOpenVerify && (
                <button
                  type="button"
                  onClick={() => onOpenVerify(team.bookingId, team.qrToken)}
                  className="mt-1 inline-flex items-center gap-1 font-semibold text-[#7b2ff7] hover:underline cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Preview Live QR Attendance Page
                </button>
              )}
            </div>
          )}
        </div>

        {/* Middle QR & Booking Details */}
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-5 items-center px-5 sm:px-7 py-5">
          <div className="flex flex-col items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`Verification QR Code for ${team.bookingId}`}
                className="h-[185px] w-[185px] object-contain"
              />
            ) : (
              <div className="h-[185px] w-[185px] bg-slate-100 animate-pulse rounded" />
            )}
          </div>

          <div className="space-y-1.5 text-sm text-[#1e293b]">
            <p className="text-base font-medium text-[#334155]">
              {memberCount} Participants
            </p>
            <p className="text-base sm:text-lg font-bold text-[#0f172a] tracking-tight">
              BOOKING ID: {team.bookingId}
            </p>
            <p>
              <span className="font-semibold text-[#475569]">TEAM NAME:</span>{' '}
              <span className="font-semibold text-[#0f172a]">{team.teamName}</span>
            </p>
            <p>
              <span className="font-semibold text-[#475569]">TEAM LEAD:</span>{' '}
              <span className="font-medium text-[#0f172a]">{team.leadName}</span>
            </p>
            <p>
              <span className="font-semibold text-[#475569]">TEAM MEMBERS:</span>{' '}
              <span className="font-medium text-[#0f172a]">{otherMembers || '—'}</span>
            </p>
            <div className="pt-1.5 text-xs text-[#475569] space-y-0.5 border-t border-slate-100">
              <p>
                <span className="font-semibold">TOTAL REGISTERED:</span>{' '}
                <span className="tabular-nums">{totalParticipants} Participants</span>
              </p>
              <p>
                <span className="font-semibold">TIMELINE:</span> 5 Feb 9:00 AM Reporting · 10:00 AM
                Start – 6 Feb 10:00 AM
              </p>
            </div>
          </div>
        </div>

        {/* Cancellation Notice Pill */}
        <div className="px-5 sm:px-7 pb-4">
          <div className="w-full rounded-full bg-[#f1f5f9] py-2 px-4 text-center text-xs sm:text-sm font-medium text-[#475569]">
            Cancellation not available for this venue
          </div>
        </div>

        {/* Footer Amount Row */}
        <div className="flex items-center justify-between border-t border-slate-100 px-5 sm:px-7 py-4 bg-slate-50/70">
          <span className="text-base sm:text-lg font-medium text-[#0f172a]">Total Amount</span>
          <div className="text-right">
            <span className="block text-xl sm:text-2xl font-bold text-[#0f172a] tabular-nums">
              {formatINR(team.totalAmount)}
            </span>
            <span className="block text-xs font-medium text-[#475569]">
              {memberCount} Persons
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 no-print">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#ff2fd1] px-6 py-2.5 text-sm font-semibold text-white neon-glow-magenta hover:bg-[#ff4d8d] transition-all cursor-pointer disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          {downloading ? 'Rendering PNG...' : 'Download Ticket (PNG)'}
        </button>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloadingPdf}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] border border-[#35d8ff] bg-[#14082a]/80 px-5 py-2.5 text-sm font-semibold text-[#35d8ff] hover:bg-[#35d8ff]/15 transition-all cursor-pointer disabled:opacity-60"
        >
          <Printer className="h-4 w-4" />
          {downloadingPdf ? 'Rendering PDF...' : 'Download PDF'}
        </button>

        {onOpenVerify && (
          <button
            type="button"
            onClick={() => onOpenVerify(team.bookingId, team.qrToken)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-[#f7f2ff] hover:border-white/40 transition-all cursor-pointer"
          >
            <ExternalLink className="h-4 w-4" />
            QR Status
          </button>
        )}
      </div>
    </div>
  );
}
