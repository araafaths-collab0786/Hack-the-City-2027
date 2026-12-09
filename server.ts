import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';
import Razorpay from 'razorpay';

dotenv.config();

const PORT = Number(process.env.PORT) || 8080;
const REGISTRATION_CLOSE_ISO = '2027-02-01T19:30:00+05:30';
const FEE_PER_PARTICIPANT = 500;

const DATA_DIR = process.env.DATA_DIR?.trim()
  ? path.resolve(process.env.DATA_DIR.trim())
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_PATH = path.join(DATA_DIR, 'hackathon.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS admin_config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id TEXT UNIQUE NOT NULL,
    team_name TEXT NOT NULL,
    lead_name TEXT NOT NULL,
    lead_email TEXT UNIQUE NOT NULL,
    lead_phone TEXT NOT NULL,
    lead_college TEXT NOT NULL,
    lead_password_hash TEXT NOT NULL,
    upi_transaction_id TEXT NOT NULL,
    payment_screenshot TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'Pending',
    confirmed_accurate INTEGER NOT NULL DEFAULT 1,
    total_amount INTEGER NOT NULL,
    qr_token TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    college TEXT NOT NULL,
    present INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    role TEXT NOT NULL,
    team_id INTEGER,
    email TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
`);

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex || keyHex.length % 2 !== 0) return false;
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function safeCompareText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isRegistrationClosed(): boolean {
  return Date.now() > Date.parse(REGISTRATION_CLOSE_ISO);
}

function createSession(role: 'admin' | 'participant', email: string, teamId: number | null): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  db.prepare(
    'INSERT INTO sessions (token, role, team_id, email, expires_at) VALUES (?, ?, ?, ?, ?)'
  ).run(token, role, teamId, email, expiresAt);
  return token;
}

interface SessionRow {
  token: string;
  role: string;
  team_id: number | null;
  email: string;
  expires_at: number;
}

function getSessionFromRequest(req: express.Request): SessionRow | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const row = db
    .prepare('SELECT token, role, team_id, email, expires_at FROM sessions WHERE token = ?')
    .get(token) as SessionRow | undefined;
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return row;
}

interface TeamDbRow {
  id: number;
  booking_id: string;
  team_name: string;
  lead_name: string;
  lead_email: string;
  lead_phone: string;
  lead_college: string;
  upi_transaction_id: string;
  payment_screenshot?: string;
  payment_status: string;
  confirmed_accurate: number;
  total_amount: number;
  qr_token: string;
  created_at: string;
}

interface ParticipantDbRow {
  id: number;
  team_id: number;
  role: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  present: number;
}

function hydrateTeam(teamRow: TeamDbRow, includeScreenshot = false) {
  const participantRows = db
    .prepare(
      'SELECT id, team_id, role, name, email, phone, college, present FROM participants WHERE team_id = ? ORDER BY id ASC'
    )
    .all(teamRow.id) as unknown as ParticipantDbRow[];

  return {
    id: teamRow.id,
    bookingId: teamRow.booking_id,
    teamName: teamRow.team_name,
    leadName: teamRow.lead_name,
    leadEmail: teamRow.lead_email,
    leadPhone: teamRow.lead_phone,
    leadCollege: teamRow.lead_college,
    upiTransactionId: teamRow.upi_transaction_id,
    ...(includeScreenshot ? { paymentScreenshot: teamRow.payment_screenshot } : {}),
    paymentStatus: teamRow.payment_status === 'Verified' ? 'Verified' : 'Pending',
    confirmedAccurate: Boolean(teamRow.confirmed_accurate),
    totalAmount: teamRow.total_amount,
    qrToken: teamRow.qr_token,
    createdAt: teamRow.created_at,
    participants: participantRows.map((p) => ({
      id: p.id,
      teamId: p.team_id,
      role: p.role,
      name: p.name,
      email: p.email,
      phone: p.phone,
      college: p.college,
      present: Boolean(p.present),
    })),
  };
}

function getGlobalCounts() {
  const teamCountRow = db.prepare('SELECT COUNT(*) as cnt FROM teams').get() as { cnt: number };
  const participantCountRow = db
    .prepare('SELECT COUNT(*) as cnt FROM participants')
    .get() as { cnt: number };
  const verifiedRow = db
    .prepare("SELECT COUNT(*) as cnt FROM teams WHERE payment_status = 'Verified'")
    .get() as { cnt: number };

  return {
    teamsCount: Number(teamCountRow?.cnt || 0),
    totalParticipants: Number(participantCountRow?.cnt || 0),
    paymentsDone: Number(verifiedRow?.cnt || 0),
  };
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidPhone(phone: unknown): phone is string {
  if (typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function isValidScreenshot(dataUrl: unknown): dataUrl is string {
  if (typeof dataUrl !== 'string') return false;
  if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) {
    return false;
  }
  return dataUrl.length <= 5_500_000;
}

function hasEnvAdmin(): boolean {
  return Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim());
}

interface OriginAllowlist {
  exact: Set<string>;
  patterns: RegExp[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeOriginEntry(entry: string): string {
  const cleaned = entry.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  if (!cleaned) return '';
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned.toLowerCase();
  }
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleaned)) {
    return `http://${cleaned.toLowerCase()}`;
  }
  return `https://${cleaned.toLowerCase()}`;
}

function buildOriginAllowlist(): OriginAllowlist {
  const raw = process.env.CORS_ORIGIN ?? '';
  const exact = new Set<string>([
    'https://hack-the-city-2027.vercel.app',
  ]);
  const patterns: RegExp[] = [
    /^https:\/\/hack-the-city-2027(?:-[a-z0-9-]+)?\.vercel\.app$/i,
  ];

  for (const part of raw.split(/[\s,]+/)) {
    const normalized = normalizeOriginEntry(part);
    if (!normalized) continue;
    if (normalized.includes('*')) {
      const regexBody = normalized.split('*').map(escapeRegex).join('[^/]+');
      patterns.push(new RegExp(`^${regexBody}$`, 'i'));
    } else {
      exact.add(normalized);
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    exact.add('http://localhost:3000');
    exact.add('http://127.0.0.1:3000');
    exact.add('http://localhost:5173');
    exact.add('http://127.0.0.1:5173');
  }

  return { exact, patterns };
}

const originAllowlist = buildOriginAllowlist();

function isOriginAllowed(origin: string): boolean {
  const normalized = origin.trim().replace(/\/+$/, '').toLowerCase();
  if (originAllowlist.exact.has(normalized)) return true;
  return originAllowlist.patterns.some((pattern) => pattern.test(normalized));
}

const app = express();
app.set('trust proxy', 1);

app.use((req, res, next) => {
  const originHeader = req.headers.origin;
  if (originHeader) {
    const normalizedOrigin = originHeader.trim().replace(/\/+$/, '');
    const allowed = isOriginAllowed(normalizedOrigin);
    res.setHeader('Vary', 'Origin');
    if (allowed) {
      res.setHeader('Access-Control-Allow-Origin', normalizedOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Max-Age', '86400');
    }
    if (req.method === 'OPTIONS') {
      if (allowed) {
        res.status(204).end();
      } else {
        res.status(403).json({ error: 'Origin not allowed by CORS.' });
      }
      return;
    }
  }
  next();
});

app.use(express.json({ limit: '6mb' }));

// Health check for Railway / uptime probes
app.get('/api/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ ok: true });
  } catch {
    res.status(503).json({ ok: false });
  }
});

// Public live stats (no PII)
app.get('/api/stats', (_req, res) => {
  const counts = getGlobalCounts();
  res.json({
    teamsCount: counts.teamsCount,
    totalParticipants: counts.totalParticipants,
    registrationClosed: isRegistrationClosed(),
  });
});

// ==========================================
// Razorpay Standard Web Checkout Endpoints
// ==========================================

// Create Order (POST /api/create-order and /api/razorpay/create-order)
app.post(['/api/create-order', '/api/razorpay/create-order'], async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      res.status(401).json({ error: 'Razorpay API credentials not configured on the server.' });
      return;
    }

    const body = req.body ?? {};
    const amount = Number(body.amount);
    const currency =
      typeof body.currency === 'string' && body.currency.trim()
        ? body.currency.trim().toUpperCase()
        : 'INR';
    const receipt =
      typeof body.receipt === 'string' && body.receipt.trim()
        ? body.receipt.trim().slice(0, 40)
        : `rcpt_${Date.now()}`;

    if (!amount || Number.isNaN(amount) || amount < 100) {
      res.status(400).json({ error: 'Amount must be at least 100 paise (₹1.00).' });
      return;
    }

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: Math.round(amount),
      currency,
      receipt,
      notes: typeof body.notes === 'object' && body.notes !== null ? body.notes : {},
    });

    res.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    });
  } catch (err: unknown) {
    console.error('Razorpay order creation error:', err);
    const errorObj = err as { statusCode?: number; error?: { code?: string; description?: string } };
    if (errorObj?.statusCode === 401 || errorObj?.error?.code === 'BAD_REQUEST_ERROR') {
      res.status(401).json({ error: errorObj?.error?.description || 'Razorpay authentication failed.' });
      return;
    }
    res.status(500).json({ error: errorObj?.error?.description || 'Failed to create Razorpay order.' });
  }
});

// Verify Payment Signature (POST /api/verify-payment and /api/razorpay/verify-payment)
app.post(['/api/verify-payment', '/api/razorpay/verify-payment'], (req, res) => {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      res.status(500).json({ success: false, error: 'Razorpay key secret not configured on server.' });
      return;
    }

    const body = req.body ?? {};
    const order_id = body.razorpay_order_id || body.order_id;
    const payment_id = body.razorpay_payment_id || body.payment_id;
    const signature = body.razorpay_signature || body.signature;

    if (!order_id || !payment_id || !signature) {
      res.status(400).json({
        success: false,
        error: 'Missing required parameters: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.',
      });
      return;
    }

    const text = `${order_id}|${payment_id}`;
    const generated_signature = crypto
      .createHmac('sha256', keySecret)
      .update(text)
      .digest('hex');

    const genBuf = Buffer.from(generated_signature);
    const sigBuf = Buffer.from(String(signature));

    if (genBuf.length !== sigBuf.length || !crypto.timingSafeEqual(genBuf, sigBuf)) {
      res.status(400).json({
        success: false,
        error: 'Payment verification failed: Signature mismatch.',
      });
      return;
    }

    if (body.bookingId) {
      try {
        db.prepare(
          "UPDATE teams SET payment_status = 'Verified', upi_transaction_id = ? WHERE booking_id = ?"
        ).run(String(payment_id), String(body.bookingId));
      } catch (err) {
        console.error('Error auto-verifying team booking:', err);
      }
    }

    res.json({
      success: true,
      message: 'Payment verified successfully.',
      order_id,
      payment_id,
    });
  } catch (err) {
    console.error('Razorpay signature verification error:', err);
    res.status(500).json({ success: false, error: 'Internal server error verifying signature.' });
  }
});

// Registration endpoint
app.post('/api/register', (req, res) => {
  if (isRegistrationClosed()) {
    res.status(403).json({ error: 'Registration closed on 1 February 2027 at 7:30 PM IST.' });
    return;
  }

  const body = req.body ?? {};
  const teamName = typeof body.teamName === 'string' ? body.teamName.trim() : '';
  const lead = body.lead ?? {};
  const membersInput = Array.isArray(body.members) ? body.members : [];
  let upiTransactionId =
    typeof body.upiTransactionId === 'string' ? body.upiTransactionId.trim() : '';
  let paymentScreenshot = body.paymentScreenshot;
  const confirmedAccurate = body.confirmedAccurate === true;

  // Check if paid and verified online via Razorpay
  const razorpayPaymentId =
    typeof body.razorpayPaymentId === 'string' ? body.razorpayPaymentId.trim() : '';
  const razorpayOrderId =
    typeof body.razorpayOrderId === 'string' ? body.razorpayOrderId.trim() : '';
  const razorpaySignature =
    typeof body.razorpaySignature === 'string' ? body.razorpaySignature.trim() : '';

  let isOnlineVerified = false;
  const razorpaySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (razorpayPaymentId && razorpayOrderId && razorpaySignature && razorpaySecret) {
    const text = `${razorpayOrderId}|${razorpayPaymentId}`;
    const generated = crypto.createHmac('sha256', razorpaySecret).update(text).digest('hex');
    const genBuf = Buffer.from(generated);
    const sigBuf = Buffer.from(razorpaySignature);
    if (genBuf.length === sigBuf.length && crypto.timingSafeEqual(genBuf, sigBuf)) {
      isOnlineVerified = true;
      upiTransactionId = razorpayPaymentId;
      if (!paymentScreenshot) {
        paymentScreenshot = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><rect width="100%" height="100%" fill="%23161440"/><text x="50%" y="40%" fill="%2335d8ff" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle">Razorpay Verified Payment</text><text x="50%" y="65%" fill="%23f7f2ff" font-family="sans-serif" font-size="14" text-anchor="middle">${razorpayPaymentId}</text></svg>`;
      }
    }
  }

  if (!teamName || teamName.length > 100) {
    res.status(400).json({ error: 'Please enter a valid Team Name (1–100 characters).' });
    return;
  }

  if (
    typeof lead.name !== 'string' ||
    !lead.name.trim() ||
    !isValidEmail(lead.email) ||
    !isValidPhone(lead.phone) ||
    typeof lead.college !== 'string' ||
    !lead.college.trim() ||
    typeof lead.password !== 'string' ||
    lead.password.length < 8
  ) {
    res.status(400).json({
      error: 'Team Lead details are incomplete. Password must be at least 8 characters.',
    });
    return;
  }

  if (membersInput.length < 1 || membersInput.length > 3) {
    res.status(400).json({
      error: 'A team must have 2 to 4 participants (Team Lead + 1 to 3 members).',
    });
    return;
  }

  const normalizedMembers: Array<{
    role: string;
    name: string;
    email: string;
    phone: string;
    college: string;
  }> = [];

  for (let i = 0; i < membersInput.length; i++) {
    const m = membersInput[i] ?? {};
    if (
      typeof m.name !== 'string' ||
      !m.name.trim() ||
      !isValidEmail(m.email) ||
      !isValidPhone(m.phone) ||
      typeof m.college !== 'string' ||
      !m.college.trim()
    ) {
      res.status(400).json({ error: `Member ${i + 2} details are incomplete or invalid.` });
      return;
    }
    normalizedMembers.push({
      role: `Member ${i + 2}`,
      name: m.name.trim(),
      email: m.email.trim().toLowerCase(),
      phone: m.phone.trim(),
      college: m.college.trim(),
    });
  }

  if (!upiTransactionId || upiTransactionId.length < 4 || upiTransactionId.length > 80) {
    res.status(400).json({ error: 'Please provide a valid UPI or Razorpay Transaction ID.' });
    return;
  }

  if (!isOnlineVerified && !isValidScreenshot(paymentScreenshot)) {
    res.status(400).json({ error: 'Please upload a valid payment screenshot image (PNG/JPG/WebP).' });
    return;
  }

  if (!confirmedAccurate) {
    res.status(400).json({ error: 'You must confirm that the details are true.' });
    return;
  }

  const leadEmailLower = lead.email.trim().toLowerCase();
  const participantCount = 1 + normalizedMembers.length;
  const totalAmount = participantCount * FEE_PER_PARTICIPANT;
  const leadPasswordHash = hashPassword(lead.password);
  const qrToken = crypto.randomBytes(16).toString('hex');
  const nowIso = new Date().toISOString();
  const paymentStatus = isOnlineVerified ? 'Verified' : 'Pending';

  try {
    db.exec('BEGIN IMMEDIATE');
    const existing = db
      .prepare('SELECT id FROM teams WHERE lead_email = ?')
      .get(leadEmailLower) as { id: number } | undefined;
    if (existing) {
      db.exec('ROLLBACK');
      res.status(409).json({ error: 'This Team Lead Email ID is already registered.' });
      return;
    }

    const countRow = db.prepare('SELECT COALESCE(MAX(id), 0) as maxId FROM teams').get() as {
      maxId: number;
    };
    const nextNum = Number(countRow.maxId) + 1;
    const bookingId = `HTC2027T${nextNum}`;

    const insertTeam = db
      .prepare(
        `INSERT INTO teams (
          booking_id, team_name, lead_name, lead_email, lead_phone, lead_college,
          lead_password_hash, upi_transaction_id, payment_screenshot, payment_status,
          confirmed_accurate, total_amount, qr_token, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
      )
      .run(
        bookingId,
        teamName,
        lead.name.trim(),
        leadEmailLower,
        lead.phone.trim(),
        lead.college.trim(),
        leadPasswordHash,
        upiTransactionId,
        paymentScreenshot,
        paymentStatus,
        totalAmount,
        qrToken,
        nowIso
      );

    const teamId = Number(insertTeam.lastInsertRowid);

    const insertParticipant = db.prepare(
      `INSERT INTO participants (team_id, role, name, email, phone, college, present)
       VALUES (?, ?, ?, ?, ?, ?, 0)`
    );

    insertParticipant.run(
      teamId,
      'Lead',
      lead.name.trim(),
      leadEmailLower,
      lead.phone.trim(),
      lead.college.trim()
    );

    for (const member of normalizedMembers) {
      insertParticipant.run(
        teamId,
        member.role,
        member.name,
        member.email,
        member.phone,
        member.college
      );
    }

    db.exec('COMMIT');

    const teamRow = db
      .prepare(
        `SELECT id, booking_id, team_name, lead_name, lead_email, lead_phone, lead_college,
                upi_transaction_id, payment_status, confirmed_accurate, total_amount, qr_token, created_at
         FROM teams WHERE id = ?`
      )
      .get(teamId) as unknown as TeamDbRow;

    const token = createSession('participant', leadEmailLower, teamId);
    const counts = getGlobalCounts();

    res.status(201).json({
      token,
      team: hydrateTeam(teamRow, false),
      totalParticipants: counts.totalParticipants,
    });
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback errors
    }
    console.error('Registration failed:', err);
    res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
});

// Participant Login
app.post('/api/auth/participant-login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Email ID and password are required.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT id, booking_id, team_name, lead_name, lead_email, lead_phone, lead_college,
              lead_password_hash, upi_transaction_id, payment_status, confirmed_accurate,
              total_amount, qr_token, created_at
       FROM teams WHERE lead_email = ?`
    )
    .get(email) as (TeamDbRow & { lead_password_hash: string }) | undefined;

  if (!row || !verifyPassword(password, row.lead_password_hash)) {
    res.status(401).json({ error: 'Invalid Email ID or password.' });
    return;
  }

  const token = createSession('participant', email, row.id);
  const counts = getGlobalCounts();

  res.json({
    token,
    team: hydrateTeam(row, false),
    totalParticipants: counts.totalParticipants,
  });
});

// Participant Me
app.get('/api/participant/me', (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== 'participant' || !session.team_id) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const row = db
    .prepare(
      `SELECT id, booking_id, team_name, lead_name, lead_email, lead_phone, lead_college,
              upi_transaction_id, payment_status, confirmed_accurate, total_amount, qr_token, created_at
       FROM teams WHERE id = ?`
    )
    .get(session.team_id) as TeamDbRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Team not found.' });
    return;
  }

  const counts = getGlobalCounts();
  res.json({
    team: hydrateTeam(row, false),
    totalParticipants: counts.totalParticipants,
  });
});

// Admin bootstrap status
app.get('/api/admin/bootstrap-status', (_req, res) => {
  if (hasEnvAdmin()) {
    res.json({ needsSetup: false, envConfigured: true });
    return;
  }
  const existingAdmin = db.prepare('SELECT id FROM admin_config WHERE id = 1').get();
  res.json({ needsSetup: !existingAdmin, envConfigured: false });
});

// One-time Admin bootstrap when env credentials are not set
app.post('/api/admin/bootstrap', (req, res) => {
  if (hasEnvAdmin()) {
    res.status(409).json({ error: 'Admin credentials are already configured via environment.' });
    return;
  }
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || password.length < 8) {
    res.status(400).json({ error: 'Provide a valid Admin Email ID and password (min 8 chars).' });
    return;
  }

  const existing = db.prepare('SELECT id FROM admin_config WHERE id = 1').get();
  if (existing) {
    res.status(409).json({ error: 'Admin account has already been configured.' });
    return;
  }

  const hash = hashPassword(password);
  db.prepare('INSERT INTO admin_config (id, email, password_hash, created_at) VALUES (1, ?, ?, ?)').run(
    email,
    hash,
    new Date().toISOString()
  );

  const token = createSession('admin', email, null);
  res.status(201).json({ token, email });
});

// Admin Login
app.post('/api/auth/admin-login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Admin Email ID and password are required.' });
    return;
  }

  if (hasEnvAdmin()) {
    const envEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD!.trim();
    if (!safeCompareText(email, envEmail) || !safeCompareText(password, envPass)) {
      res.status(401).json({ error: 'Invalid Admin credentials.' });
      return;
    }
    const token = createSession('admin', envEmail, null);
    res.json({ token, email: envEmail });
    return;
  }

  const adminRow = db
    .prepare('SELECT email, password_hash FROM admin_config WHERE id = 1')
    .get() as { email: string; password_hash: string } | undefined;

  if (!adminRow) {
    res.status(409).json({ error: 'Admin account has not been set up yet.' });
    return;
  }

  if (!safeCompareText(email, adminRow.email) || !verifyPassword(password, adminRow.password_hash)) {
    res.status(401).json({ error: 'Invalid Admin credentials.' });
    return;
  }

  const token = createSession('admin', adminRow.email, null);
  res.json({ token, email: adminRow.email });
});

// Admin Teams List + Stats
app.get('/api/admin/teams', (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== 'admin') {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  const rows = db
    .prepare(
      `SELECT id, booking_id, team_name, lead_name, lead_email, lead_phone, lead_college,
              upi_transaction_id, payment_screenshot, payment_status, confirmed_accurate,
              total_amount, qr_token, created_at
       FROM teams ORDER BY id DESC`
    )
    .all() as unknown as TeamDbRow[];

  const teams = rows.map((r) => hydrateTeam(r, true));
  const stats = getGlobalCounts();
  res.json({ teams, stats });
});

// Admin Toggle Payment Status
app.patch('/api/admin/teams/:id/payment', (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== 'admin') {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  const teamId = Number(req.params.id);
  const status = req.body?.paymentStatus === 'Verified' ? 'Verified' : 'Pending';
  if (!Number.isInteger(teamId) || teamId <= 0) {
    res.status(400).json({ error: 'Invalid team ID.' });
    return;
  }

  const result = db.prepare('UPDATE teams SET payment_status = ? WHERE id = ?').run(status, teamId);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Team not found.' });
    return;
  }

  res.json({ teamId, paymentStatus: status, stats: getGlobalCounts() });
});

// Admin Remove Team
app.delete('/api/admin/teams/:id', (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== 'admin') {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  const teamId = Number(req.params.id);
  if (!Number.isInteger(teamId) || teamId <= 0) {
    res.status(400).json({ error: 'Invalid team ID.' });
    return;
  }

  try {
    db.exec('BEGIN IMMEDIATE');
    const existing = db
      .prepare('SELECT id FROM teams WHERE id = ?')
      .get(teamId) as { id: number } | undefined;
    if (!existing) {
      db.exec('ROLLBACK');
      res.status(404).json({ error: 'Team not found.' });
      return;
    }

    db.prepare('DELETE FROM sessions WHERE team_id = ?').run(teamId);
    db.prepare('DELETE FROM participants WHERE team_id = ?').run(teamId);
    db.prepare('DELETE FROM teams WHERE id = ?').run(teamId);
    db.exec('COMMIT');

    res.json({ teamId, stats: getGlobalCounts() });
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback errors
    }
    console.error('Failed to remove team:', err);
    res.status(500).json({ error: 'Unable to remove team.' });
  }
});

// Admin Toggle Participant Attendance
app.patch('/api/admin/attendance/:participantId', (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session || session.role !== 'admin') {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  const participantId = Number(req.params.participantId);
  const present = req.body?.present === true ? 1 : 0;
  if (!Number.isInteger(participantId) || participantId <= 0) {
    res.status(400).json({ error: 'Invalid participant ID.' });
    return;
  }

  const result = db
    .prepare('UPDATE participants SET present = ? WHERE id = ?')
    .run(present, participantId);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Participant not found.' });
    return;
  }

  res.json({ participantId, present: Boolean(present) });
});

// Public QR Verification Endpoint (validates bookingId + secret qrToken)
app.get('/api/verify', (req, res) => {
  const bookingId = typeof req.query.bookingId === 'string' ? req.query.bookingId.trim() : '';
  const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';

  if (!bookingId || !token) {
    res.status(400).json({ error: 'Missing booking ID or verification token.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT id, booking_id, team_name, lead_name, lead_college, payment_status, qr_token
       FROM teams WHERE booking_id = ?`
    )
    .get(bookingId) as
    | {
        id: number;
        booking_id: string;
        team_name: string;
        lead_name: string;
        lead_college: string;
        payment_status: string;
        qr_token: string;
      }
    | undefined;

  if (!row || !safeCompareText(token, row.qr_token)) {
    res.status(404).json({ error: 'Invalid or unrecognized ticket QR code.' });
    return;
  }

  const participants = db
    .prepare(
      'SELECT id, role, name, college, present FROM participants WHERE team_id = ? ORDER BY id ASC'
    )
    .all(row.id) as unknown as Array<{
    id: number;
    role: string;
    name: string;
    college: string;
    present: number;
  }>;

  res.json({
    bookingId: row.booking_id,
    teamName: row.team_name,
    leadName: row.lead_name,
    college: row.lead_college,
    paymentStatus: row.payment_status === 'Verified' ? 'Verified' : 'Pending',
    timeline: '5 Feb 9:00 AM Reporting · 10:00 AM Start – 6 Feb 10:00 AM',
    venue: 'Chandrayaan Hall, K.S.R. College of Engineering',
    participants: participants.map((p) => ({
      id: p.id,
      role: p.role,
      name: p.name,
      college: p.college,
      present: Boolean(p.present),
    })),
  });
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  const session = getSessionFromRequest(req);
  if (session) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(session.token);
  }
  res.json({ ok: true });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(
  (
    err: Error & { status?: number; type?: string },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: 'Uploaded payment screenshot is too large (max 5 MB).' });
      return;
    }
    if (err instanceof SyntaxError && err.status === 400) {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
);

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.join(distPath, 'index.html');
    if (fs.existsSync(indexHtml)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(indexHtml);
      });
    } else {
      app.get('/', (_req, res) => {
        res.json({ service: 'Hack the City 2027 API', ok: true });
      });
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hack the City 2027 server listening on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => {
      try {
        db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
        db.close();
      } catch {
        // ignore close errors during shutdown
      }
      process.exit(0);
    });
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer();
