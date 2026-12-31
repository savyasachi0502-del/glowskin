import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_PROD = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || (IS_PROD ? '0.0.0.0' : '127.0.0.1');

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@glowskin.app').toLowerCase().trim();
const ADMIN_NAME = process.env.ADMIN_NAME || 'GlowSkin Admin';

// ─── 1. Strict Secrets Validation ─────────────────────────────────────────────
const rawJwtSecret = process.env.JWT_SECRET || '';
const rawAdminPassword = process.env.ADMIN_PASSWORD || '';

if (IS_PROD) {
  if (!rawJwtSecret || rawJwtSecret.length < 32 || rawJwtSecret.includes('change-this')) {
    console.error('FATAL: JWT_SECRET must be set to a strong 32+ char secret in production.');
    process.exit(1);
  }
  if (!rawAdminPassword || rawAdminPassword.length < 10 || rawAdminPassword === 'ChangeMe123!') {
    console.error('FATAL: ADMIN_PASSWORD must be set to a strong 10+ char password in production.');
    process.exit(1);
  }
}

const JWT_SECRET = rawJwtSecret || 'glowskin-local-dev-secret-change-in-production';
const ADMIN_PASSWORD = rawAdminPassword || 'ChangeMe123!';

if (!IS_PROD && (!rawJwtSecret || !rawAdminPassword)) {
  console.warn('[WARN] Running in dev mode with default dev secrets. Set JWT_SECRET and ADMIN_PASSWORD before deploying.');
}

// ─── 2. Strict CORS Allowlist ─────────────────────────────────────────────────
const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean),
);

// ─── 3. Rate Limiter for Auth Routes ──────────────────────────────────────────
const authAttempts = new Map();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_ATTEMPTS = Number(process.env.AUTH_RATE_LIMIT || 15);

function checkRateLimit(req, res, bucket = 'auth') {
  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    authAttempts.set(key, { start: now, count: 1 });
    return true;
  }
  entry.count += 1;
  if (entry.count > RATE_MAX_ATTEMPTS) {
    sendJson(req, res, 429, {
      detail: 'Too many attempts. Please wait 15 minutes and try again.',
    });
    return false;
  }
  return true;
}

const DATA_DIR = path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.resolve(__dirname, '../frontend/dist');
const DB_FILE = path.join(DATA_DIR, 'glowskin-db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ─── Crypto Helpers (scrypt + HS256 JWT) ──────────────────────────────────────
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

function createJwt(payload) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64url(JSON.stringify({ ...payload, iat: now, exp: now + 60 * 60 * 24 }));
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function newId() {
  return crypto.randomBytes(12).toString('hex');
}

function slugify(str) {
  return (
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || newId()
  );
}

// ─── Persistent JSON Database (atomic writes) ─────────────────────────────────
function createInitialDb() {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: newId(),
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password_hash: hashPassword(ADMIN_PASSWORD),
        role: 'admin',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    products: [
      {
        id: 'cleanser-cerave',
        slug: 'hydrating-cleanser',
        name: 'Hydrating Cleanser',
        brand: 'CeraVe',
        type: 'Cleanser',
        price: 14,
        rating: 4.8,
        skin: 'Normal · Dry · Sensitive',
        skinTypes: ['Normal', 'Dry', 'Sensitive', 'Combination'],
        concerns: ['Dryness', 'Sensitivity'],
        ingredients: ['Ceramides', 'Hyaluronic acid', 'Glycerin'],
        note: 'A gentle, barrier-friendly daily wash',
        description: 'A non-foaming daily cleanser designed for a soft, comfortable cleanse without stripping the skin.',
        usage: 'Massage onto wet skin with lukewarm water, then rinse morning and evening.',
        precautions: 'Avoid direct eye contact. External use only.',
        paoMonths: 12,
        buyUrl: 'https://www.cerave.com',
        imageUrl: '',
        icon: '🧴',
        color: '#dcebf0',
        availability: 'in_stock',
        timeOfDay: 'both',
        created_at: now,
        updated_at: now,
      },
      {
        id: 'serum-minimalist',
        slug: 'niacinamide-10',
        name: 'Niacinamide 10%',
        brand: 'Minimalist',
        type: 'Serum',
        price: 12,
        rating: 4.7,
        skin: 'Oily · Combination',
        skinTypes: ['Oily', 'Combination', 'Normal'],
        concerns: ['Oiliness', 'Dark spots', 'Acne'],
        ingredients: ['Niacinamide 10%', 'Zinc PCA'],
        note: 'Helps balance shine and uneven tone',
        description: 'A lightweight vitamin B3 serum that supports the skin barrier and softens excess shine.',
        usage: 'Apply 2–3 drops to clean skin before moisturizer.',
        precautions: 'Patch test before first use.',
        paoMonths: 6,
        buyUrl: 'https://beminimalist.co',
        imageUrl: '',
        icon: '💧',
        color: '#ece7df',
        availability: 'in_stock',
        timeOfDay: 'both',
        created_at: now,
        updated_at: now,
      },
      {
        id: 'moisturizer-ordinary',
        slug: 'daily-moisturizer',
        name: 'Daily Moisturizer',
        brand: 'The Ordinary',
        type: 'Moisturizer',
        price: 18,
        rating: 4.9,
        skin: 'Dry · Sensitive · Normal',
        skinTypes: ['Dry', 'Sensitive', 'Normal', 'Combination'],
        concerns: ['Dryness', 'Sensitivity'],
        ingredients: ['Squalane', 'Glycerin', 'Amino acids'],
        note: 'Lightweight moisture that lasts',
        description: 'Comforting everyday hydration that supports a calm, resilient skin barrier.',
        usage: 'Smooth a pea-sized amount over face and neck after cleansing and serums.',
        precautions: 'Discontinue if persistent irritation occurs.',
        paoMonths: 12,
        buyUrl: 'https://theordinary.com',
        imageUrl: '',
        icon: '🫙',
        color: '#e3ece0',
        availability: 'in_stock',
        timeOfDay: 'both',
        created_at: now,
        updated_at: now,
      },
      {
        id: 'sunscreen-neutrogena',
        slug: 'ultra-sheer-spf-50',
        name: 'Ultra Sheer SPF 50',
        brand: 'Neutrogena',
        type: 'Sunscreen',
        price: 16,
        rating: 4.6,
        skin: 'All skin types',
        skinTypes: ['All', 'Oily', 'Dry', 'Normal', 'Combination', 'Sensitive'],
        concerns: ['Dark spots', 'Dryness'],
        ingredients: ['Broad-spectrum UV filters', 'Vitamin E'],
        note: 'Broad spectrum protection, every day',
        description: 'Fast-absorbing broad-spectrum daily sun protection with a clean, lightweight finish.',
        usage: 'Apply generously as your final morning step. Reapply every 2 hours outdoors.',
        precautions: 'Use protective shade and clothing in peak sun.',
        paoMonths: 12,
        buyUrl: 'https://www.neutrogena.com',
        imageUrl: '',
        icon: '☀️',
        color: '#f5e7d8',
        availability: 'in_stock',
        timeOfDay: 'morning',
        created_at: now,
        updated_at: now,
      },
    ],
    categories: [
      { id: newId(), name: 'Cleanser', kind: 'product', slug: 'product-cleanser', description: 'Gentle daily washes', created_at: now },
      { id: newId(), name: 'Serum', kind: 'product', slug: 'product-serum', description: 'Targeted treatments', created_at: now },
      { id: newId(), name: 'Moisturizer', kind: 'product', slug: 'product-moisturizer', description: 'Barrier hydration', created_at: now },
      { id: newId(), name: 'Sunscreen', kind: 'product', slug: 'product-sunscreen', description: 'Daily UV protection', created_at: now },
      { id: newId(), name: 'Acne', kind: 'concern', slug: 'concern-acne', description: 'Gentle balance', created_at: now },
      { id: newId(), name: 'Dryness', kind: 'concern', slug: 'concern-dryness', description: 'Lasting hydration', created_at: now },
      { id: newId(), name: 'Actives', kind: 'ingredient', slug: 'ingredient-actives', description: 'Targeted ingredients', created_at: now },
      { id: newId(), name: 'Hydrators', kind: 'ingredient', slug: 'ingredient-hydrators', description: 'Moisture magnets', created_at: now },
    ],
    ingredients: [
      {
        id: 'niacinamide',
        slug: 'niacinamide',
        name: 'Niacinamide',
        alsoKnownAs: 'Vitamin B3',
        category: 'Actives',
        icon: '💧',
        color: '#e8eee4',
        summary: 'Supports the moisture barrier, softens shine, and evens the look of skin tone.',
        benefits: ['Helps regulate excess surface oil', 'Supports skin barrier', 'Softens uneven tone'],
        commonUses: 'Lightweight serums (5–10%) applied morning or night.',
        skinTypes: ['Oily', 'Combination', 'Normal', 'Dry', 'Sensitive'],
        pairsWellWith: ['Hyaluronic Acid', 'Ceramides', 'Vitamin C'],
        useCarefullyWith: ['High-strength acids if sensitive'],
        precautions: 'Start gently and patch test first.',
        pregnancySafe: 'Generally considered compatible; consult your doctor.',
        sourceUrl: 'https://dermnetnz.org/',
        created_at: now,
      },
      {
        id: 'hyaluronic-acid',
        slug: 'hyaluronic-acid',
        name: 'Hyaluronic Acid',
        alsoKnownAs: 'Sodium Hyaluronate',
        category: 'Hydrators',
        icon: '🌊',
        color: '#dcebf0',
        summary: 'A humectant magnet that pulls water into the top layers of skin.',
        benefits: ['Boosts hydration', 'Leaves skin feeling supple', 'Layers easily'],
        commonUses: 'Apply on slightly damp skin and seal with moisturizer.',
        skinTypes: ['Dry', 'Normal', 'Combination', 'Sensitive', 'Oily'],
        pairsWellWith: ['Niacinamide', 'Ceramides', 'Vitamin C'],
        useCarefullyWith: ['Applying without moisturizer in dry air'],
        precautions: 'Seal in with a moisturizer.',
        pregnancySafe: 'Generally considered compatible; consult your doctor.',
        sourceUrl: 'https://my.clevelandclinic.org/',
        created_at: now,
      },
    ],
    articles: [
      {
        id: 'routine-basics',
        slug: 'simple-routine',
        title: 'A simple routine your skin can stick with',
        tag: 'Skin basics',
        time: '5 min read',
        image: 'photo-1608248543803-ba4f8c70ae0b',
        imageUrl: '',
        imageAlt: 'Minimalist skincare bottles on a warm neutral surface',
        summary: 'Build a consistent routine around a few gentle essentials.',
        body: [
          'A great routine does not need ten steps. Starting with a gentle cleanser, a comfortable moisturizer, and daily broad-spectrum sunscreen builds a dependable foundation.',
          'Once those habits feel effortless, introduce targeted treatments slowly—one new product at a time.',
        ],
        status: 'published',
        created_at: now,
      },
      {
        id: 'niacinamide-guide',
        slug: 'niacinamide-guide',
        title: 'What niacinamide does for your skin',
        tag: 'Ingredients',
        time: '4 min read',
        image: 'photo-1556229010-6c3f2c9ca5f8',
        imageUrl: '',
        imageAlt: 'Clear glass serum bottle with botanical shadows',
        summary: 'A practical introduction to this familiar skincare ingredient.',
        body: [
          'Niacinamide is a form of vitamin B3 loved across skin types. It helps support the moisture barrier, softens shine, and gradually improves uneven tone.',
        ],
        status: 'published',
        created_at: now,
      },
    ],
    reviews: [
      {
        id: newId(),
        product_id: 'cleanser-cerave',
        product_name: 'Hydrating Cleanser',
        author: 'Ananya',
        rating: 5,
        text: 'Leaves my skin calm and never tight after washing.',
        approved: true,
        created_at: now,
      },
    ],
    knowledge: [
      {
        id: newId(),
        title: 'Morning & Night Routine Basics',
        category: 'Routines',
        keywords: ['routine', 'morning', 'night', 'layer'],
        answer:
          'Morning: gentle cleanser, serum if needed, moisturizer, broad-spectrum SPF 30+. Night: remove sunscreen/makeup, gentle cleanser, treatment if needed, moisturizer.',
        sourceName: 'American Academy of Dermatology',
        sourceUrl: 'https://www.aad.org/',
        status: 'approved',
        lastReviewed: now.slice(0, 10),
        updated_at: now,
      },
    ],
    settings: {
      key: 'site',
      brandName: 'GlowSkin',
      tagline: 'LEARN · DISCOVER · GLOW',
      logoUrl: '',
      contactEmail: 'hello@glowskin.app',
      showBanner: true,
      bannerText: 'Explore our Ingredients Encyclopedia, Product Compare, and Hydration Tracker.',
      instagramUrl: '',
      youtubeUrl: '',
      twitterUrl: '',
      seoTitle: 'GlowSkin — Learn · Discover · Glow',
      seoDescription: 'Your everyday skincare companion.',
      privacyPolicy: '',
      termsText: '',
      updated_at: now,
    },
  };
}

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    saveDb(initial);
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function saveDb(data) {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

let db = loadDb();

// ─── Cloud Upload Adapter (Cloudinary optional, local disk fallback) ──────────
async function uploadToCloudinaryIfConfigured(fileBuffer, mime, ext) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) return null;

  const dataUri = `data:${mime};base64,${fileBuffer.toString('base64')}`;
  const form = new URLSearchParams();
  form.set('file', dataUri);
  form.set('upload_preset', uploadPreset);
  form.set('folder', 'glowskin');

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Cloudinary upload failed (${response.status})`);
  }
  const result = await response.json();
  return {
    filename: result.public_id || `cloud${ext}`,
    url: result.secure_url,
    provider: 'cloudinary',
    size: fileBuffer.length,
  };
}

// ─── Live LLM Adapter (Gemini / OpenAI optional, KB fallback) ─────────────────
const EMERGENCY_TERMS = ['difficulty breathing', "can't breathe", 'throat swelling', 'face swelling', 'facial swelling', 'anaphylaxis'];
const PREGNANCY_TERMS = ['pregnant', 'pregnancy', 'breastfeeding'];
const RETINOID_TERMS = ['retinol', 'retinoid', 'adapalene', 'tretinoin'];
const MEDICAL_TERMS = ['rosacea', 'eczema', 'psoriasis', 'contact dermatitis', 'seborrheic dermatitis', 'fungal', 'infection', 'changing mole'];

const SYSTEM_PROMPT =
  'You are GlowSkin AI, a friendly, educational skincare assistant. Use simple English and clear steps. Never diagnose diseases, never prescribe medicines, never recommend topical retinoids during pregnancy, and recommend dermatological care for severe or persistent conditions.';

async function generateAssistantAnswer(question, skinProfile) {
  const text = question.toLowerCase();

  // Hard safety guardrails always run first
  if (EMERGENCY_TERMS.some((term) => text.includes(term))) {
    return {
      answer: 'Difficulty breathing or facial/throat swelling requires immediate emergency medical care.',
      sourceName: 'NHS',
      sourceUrl: 'https://www.nhs.uk/',
      category: 'Emergency Safety',
      provider: 'guardrail',
    };
  }
  if (PREGNANCY_TERMS.some((t) => text.includes(t)) && RETINOID_TERMS.some((r) => text.includes(r))) {
    return {
      answer: 'Avoid topical retinoids (retinol, adapalene) during pregnancy. Please consult your doctor or dermatologist for pregnancy-safe options.',
      sourceName: 'American Academy of Dermatology',
      sourceUrl: 'https://www.aad.org/',
      category: 'Pregnancy Safety',
      provider: 'guardrail',
    };
  }
  if (MEDICAL_TERMS.some((term) => text.includes(term))) {
    return {
      answer: 'I can share educational skincare information, but I cannot diagnose or treat medical conditions. Please consult a qualified dermatologist for an accurate assessment.',
      sourceName: 'IADVL',
      sourceUrl: 'https://iadvl.org/',
      category: 'Medical Safety',
      provider: 'guardrail',
    };
  }

  // Build approved knowledge context from DB
  const approvedKb = (db.knowledge || []).filter((k) => k.status === 'approved');
  const kbContext = approvedKb
    .slice(0, 8)
    .map((k) => `- ${k.title}: ${k.answer}`)
    .join('\n');
  const profileContext = skinProfile
    ? `User skin profile: ${skinProfile.shortLabel || ''} (Focus: ${skinProfile.focus || 'general'}, Sensitivity: ${skinProfile.sensitivity || 'unknown'}).`
    : '';

  // Optional Gemini API
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\n${profileContext}\nKnowledge:\n${kbContext}` }] },
            contents: [{ role: 'user', parts: [{ text: question }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 400 },
          }),
        },
      );
      if (resp.ok) {
        const data = await resp.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return {
            answer: reply,
            sourceName: 'GlowSkin AI (Gemini)',
            sourceUrl: 'https://www.aad.org/',
            category: 'AI Guidance',
            provider: 'gemini',
          };
        }
      }
    } catch (err) {
      console.warn('Gemini request failed, falling back to KB:', err.message);
    }
  }

  // Optional OpenAI API
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.4,
          max_tokens: 400,
          messages: [
            { role: 'system', content: `${SYSTEM_PROMPT}\n${profileContext}\nKnowledge:\n${kbContext}` },
            { role: 'user', content: question },
          ],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return {
            answer: reply,
            sourceName: 'GlowSkin AI (OpenAI)',
            sourceUrl: 'https://www.aad.org/',
            category: 'AI Guidance',
            provider: 'openai',
          };
        }
      }
    } catch (err) {
      console.warn('OpenAI request failed, falling back to KB:', err.message);
    }
  }

  // Fallback to approved DB knowledge retrieval
  let best = null;
  let bestScore = 0;
  for (const entry of approvedKb) {
    let score = 0;
    for (const kw of entry.keywords || []) {
      if (text.includes(String(kw).toLowerCase())) score += 2;
    }
    if (text.includes(String(entry.title || '').toLowerCase())) score += 4;
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (best && bestScore > 0) {
    return {
      answer: best.answer,
      sourceName: best.sourceName || 'GlowSkin Knowledge Base',
      sourceUrl: best.sourceUrl || 'https://www.aad.org/',
      category: best.category || 'Guidance',
      provider: 'knowledge-base',
    };
  }

  return null;
}

// ─── HTTP Helpers & Security Headers ──────────────────────────────────────────
function corsHeaders(req) {
  const origin = (req.headers.origin || '').replace(/\/$/, '');
  const allowOrigin = origin && ALLOWED_ORIGINS.has(origin) ? origin : '';
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    Vary: 'Origin',
  };
  if (allowOrigin) {
    headers['Access-Control-Allow-Origin'] = allowOrigin;
    headers['Access-Control-Allow-Credentials'] = 'true';
  }
  return headers;
}

function sendJson(req, res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...corsHeaders(req),
  });
  res.end(JSON.stringify(data));
}

function readBodyBuffer(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJson(req) {
  const buf = await readBodyBuffer(req, 1024 * 1024);
  if (!buf.length) return {};
  return JSON.parse(buf.toString('utf8'));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash: _pw, ...safe } = user;
  return safe;
}

function getAuthUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const payload = verifyJwt(auth.slice(7));
  if (!payload?.sub) return null;
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user || user.is_active === false) return null;
  return user;
}

function requireAdmin(req, res) {
  const user = getAuthUser(req);
  if (!user) {
    sendJson(req, res, 401, { detail: 'Authentication required.' });
    return null;
  }
  if (user.role !== 'admin') {
    sendJson(req, res, 403, { detail: 'Administrator access required.' });
    return null;
  }
  return user;
}

function parseMultipartFile(buffer, contentType) {
  const match = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!match) return null;
  const boundary = `--${match[1] || match[2]}`;
  const raw = buffer.toString('latin1');
  const parts = raw.split(boundary);
  for (const part of parts) {
    if (!part.includes('Content-Disposition') || !part.includes('filename=')) continue;
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;
    const headers = part.slice(0, headerEnd);
    const bodyLatin = part.slice(headerEnd + 4, part.endsWith('\r\n') ? -2 : undefined);
    const mimeMatch = headers.match(/Content-Type:\s*([^\r\n]+)/i);
    const mime = mimeMatch ? mimeMatch[1].trim().toLowerCase() : 'application/octet-stream';
    return { mime, data: Buffer.from(bodyLatin, 'latin1') };
  }
  return null;
}

// ─── Server Router ────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = parsedUrl.pathname;
  const q = (parsedUrl.searchParams.get('q') || '').trim().toLowerCase();

  try {
    // Serve uploaded images
    if (pathname.startsWith('/uploads/') && req.method === 'GET') {
      const safeName = path.basename(pathname);
      const filePath = path.join(UPLOAD_DIR, safeName);
      if (!fs.existsSync(filePath)) return sendJson(req, res, 404, { detail: 'Image not found.' });
      const ext = path.extname(safeName).toLowerCase();
      const mimeMap = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };
      res.writeHead(200, {
        'Content-Type': mimeMap[ext] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=86400',
      });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    // Health
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(req, res, 200, {
        status: 'ok',
        service: 'GlowSkin API (Node)',
        database_connected: true,
        storage_provider: process.env.CLOUDINARY_CLOUD_NAME ? 'cloudinary' : 'local',
        llm_provider: process.env.GEMINI_API_KEY
          ? 'gemini'
          : process.env.OPENAI_API_KEY
            ? 'openai'
            : 'knowledge-base',
      });
    }

    // Auth (rate limited)
    if (pathname === '/api/auth/admin/login' && req.method === 'POST') {
      if (!checkRateLimit(req, res, 'admin-login')) return;
      const { email, password } = await readJson(req);
      const user = db.users.find((u) => u.email === String(email || '').toLowerCase().trim());
      if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
        return sendJson(req, res, 401, { detail: 'Invalid administrator credentials.' });
      }
      if (user.is_active === false) {
        return sendJson(req, res, 403, { detail: 'This account has been deactivated.' });
      }
      if (user.role !== 'admin') {
        return sendJson(req, res, 403, { detail: 'Access denied. Administrator role required.' });
      }
      const token = createJwt({ sub: user.id, email: user.email, role: user.role });
      return sendJson(req, res, 200, { access_token: token, token_type: 'bearer', user: sanitizeUser(user) });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      if (!checkRateLimit(req, res, 'user-login')) return;
      const { email, password } = await readJson(req);
      const user = db.users.find((u) => u.email === String(email || '').toLowerCase().trim());
      if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
        return sendJson(req, res, 401, { detail: 'Invalid email or password.' });
      }
      if (user.is_active === false) {
        return sendJson(req, res, 403, { detail: 'This account has been deactivated.' });
      }
      const token = createJwt({ sub: user.id, email: user.email, role: user.role });
      return sendJson(req, res, 200, { access_token: token, token_type: 'bearer', user: sanitizeUser(user) });
    }

    if (pathname === '/api/auth/register' && req.method === 'POST') {
      if (!checkRateLimit(req, res, 'register')) return;
      const { name, email, password } = await readJson(req);
      const cleanEmail = String(email || '').toLowerCase().trim();
      if (!cleanEmail.includes('@') || String(password || '').length < 6) {
        return sendJson(req, res, 400, { detail: 'Valid email and password (min 6 characters) are required.' });
      }
      if (db.users.some((u) => u.email === cleanEmail)) {
        return sendJson(req, res, 409, { detail: 'An account with this email already exists.' });
      }
      const now = new Date().toISOString();
      const user = {
        id: newId(),
        name: String(name || 'User').trim(),
        email: cleanEmail,
        password_hash: hashPassword(String(password)),
        role: 'user',
        is_active: true,
        created_at: now,
        updated_at: now,
      };
      db.users.push(user);
      saveDb(db);
      const token = createJwt({ sub: user.id, email: user.email, role: user.role });
      return sendJson(req, res, 201, { access_token: token, token_type: 'bearer', user: sanitizeUser(user) });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(req, res, 401, { detail: 'Authentication required.' });
      return sendJson(req, res, 200, sanitizeUser(user));
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      return sendJson(req, res, 200, { status: 'ok' });
    }

    // AI Assistant Chat (Live LLM + KB + Guardrails)
    if (pathname === '/api/assistant/chat' && req.method === 'POST') {
      const body = await readJson(req);
      const question = String(body.question || '').trim();
      if (!question) return sendJson(req, res, 400, { detail: 'Question is required.' });
      const result = await generateAssistantAnswer(question, body.skinProfile);
      if (result) return sendJson(req, res, 200, result);
      return sendJson(req, res, 200, {
        answer: null,
        provider: 'client-kb-fallback',
      });
    }

    // Upload image (admin — Cloudinary if configured, else local disk)
    if (pathname === '/api/uploads/image' && req.method === 'POST') {
      if (!requireAdmin(req, res)) return;
      const buf = await readBodyBuffer(req, 6 * 1024 * 1024);
      const parsed = parseMultipartFile(buf, req.headers['content-type'] || '');
      if (!parsed) return sendJson(req, res, 400, { detail: 'No image file found in upload.' });
      const extMap = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
      const ext = extMap[parsed.mime];
      if (!ext) return sendJson(req, res, 400, { detail: 'Unsupported image type. Use JPG, PNG, WebP, or GIF.' });
      if (parsed.data.length > 5 * 1024 * 1024) return sendJson(req, res, 400, { detail: 'Image must be under 5 MB.' });

      const cloudResult = await uploadToCloudinaryIfConfigured(parsed.data, parsed.mime, ext);
      if (cloudResult) return sendJson(req, res, 200, cloudResult);

      const filename = `${crypto.randomBytes(12).toString('hex')}${ext}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, filename), parsed.data);
      return sendJson(req, res, 200, { filename, url: `/uploads/${filename}`, provider: 'local', size: parsed.data.length });
    }

    // Public APIs
    if (pathname === '/api/products' && req.method === 'GET') {
      const rows = db.products.map((p) => ({
        ...p,
        reviews: db.reviews.filter((r) => r.product_id === p.id && r.approved),
      }));
      return sendJson(req, res, 200, rows);
    }

    const reviewPostMatch = pathname.match(/^\/api\/products\/([^/]+)\/reviews$/);
    if (reviewPostMatch && req.method === 'POST') {
      const product = db.products.find((p) => p.id === reviewPostMatch[1]);
      if (!product) return sendJson(req, res, 404, { detail: 'Product not found.' });
      const body = await readJson(req);
      const review = {
        id: newId(),
        product_id: product.id,
        product_name: product.name,
        author: String(body.author || 'Guest').trim(),
        rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
        text: String(body.text || '').trim(),
        approved: false,
        created_at: new Date().toISOString(),
      };
      db.reviews.unshift(review);
      saveDb(db);
      return sendJson(req, res, 201, { message: 'Review submitted for approval.', review });
    }

    if (pathname === '/api/articles' && req.method === 'GET') {
      return sendJson(req, res, 200, db.articles.filter((a) => a.status === 'published'));
    }
    if (pathname === '/api/categories' && req.method === 'GET') {
      return sendJson(req, res, 200, db.categories);
    }
    if (pathname === '/api/ingredients' && req.method === 'GET') {
      return sendJson(req, res, 200, db.ingredients);
    }
    if (pathname === '/api/knowledge' && req.method === 'GET') {
      return sendJson(req, res, 200, db.knowledge.filter((k) => k.status === 'approved'));
    }
    if (pathname === '/api/settings' && req.method === 'GET') {
      return sendJson(req, res, 200, db.settings);
    }

    // Admin Routes (protected)
    if (pathname.startsWith('/api/admin/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      if (pathname === '/api/admin/analytics' && req.method === 'GET') {
        const countsMap = {};
        for (const p of db.products) {
          countsMap[p.type || 'Other'] = (countsMap[p.type || 'Other'] || 0) + 1;
        }
        return sendJson(req, res, 200, {
          counts: {
            users: db.users.length,
            activeUsers: db.users.filter((u) => u.is_active !== false).length,
            products: db.products.length,
            categories: db.categories.length,
            ingredients: db.ingredients.length,
            articles: db.articles.length,
            publishedArticles: db.articles.filter((a) => a.status === 'published').length,
            reviews: db.reviews.length,
            pendingReviews: db.reviews.filter((r) => !r.approved).length,
            knowledge: db.knowledge.length,
            approvedKnowledge: db.knowledge.filter((k) => k.status === 'approved').length,
          },
          recentUsers: db.users.slice(-5).reverse().map(sanitizeUser),
          recentReviews: db.reviews.slice(0, 5),
          categoryBreakdown: Object.entries(countsMap).map(([category, count]) => ({ category, count })),
        });
      }

      const crudCollections = {
        products: { key: 'products', searchFields: ['name', 'brand', 'type'] },
        categories: { key: 'categories', searchFields: ['name', 'kind'] },
        ingredients: { key: 'ingredients', searchFields: ['name', 'alsoKnownAs', 'category'] },
        articles: { key: 'articles', searchFields: ['title', 'tag', 'summary'] },
        knowledge: { key: 'knowledge', searchFields: ['title', 'category', 'answer'] },
      };

      const colMatch = pathname.match(/^\/api\/admin\/(products|categories|ingredients|articles|knowledge)(?:\/([^/]+))?$/);
      if (colMatch) {
        const [, name, itemId] = colMatch;
        const cfg = crudCollections[name];
        const list = db[cfg.key];

        if (!itemId && req.method === 'GET') {
          const rows = q
            ? list.filter((row) => cfg.searchFields.some((f) => String(row[f] || '').toLowerCase().includes(q)))
            : list;
          return sendJson(req, res, 200, rows);
        }
        if (!itemId && req.method === 'POST') {
          const body = await readJson(req);
          const now = new Date().toISOString();
          const doc = { ...body, id: newId(), slug: slugify(body.name || body.title || name), created_at: now, updated_at: now };
          list.unshift(doc);
          saveDb(db);
          return sendJson(req, res, 201, doc);
        }
        if (itemId && req.method === 'PUT') {
          const idx = list.findIndex((r) => r.id === itemId);
          if (idx === -1) return sendJson(req, res, 404, { detail: 'Item not found.' });
          const body = await readJson(req);
          list[idx] = { ...list[idx], ...body, id: itemId, updated_at: new Date().toISOString() };
          saveDb(db);
          return sendJson(req, res, 200, list[idx]);
        }
        if (itemId && req.method === 'DELETE') {
          const idx = list.findIndex((r) => r.id === itemId);
          if (idx === -1) return sendJson(req, res, 404, { detail: 'Item not found.' });
          list.splice(idx, 1);
          if (name === 'products') db.reviews = db.reviews.filter((r) => r.product_id !== itemId);
          saveDb(db);
          return sendJson(req, res, 200, { deleted: true, id: itemId });
        }
      }

      if (pathname === '/api/admin/users' && req.method === 'GET') {
        const rows = q
          ? db.users.filter((u) => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(q))
          : db.users;
        return sendJson(req, res, 200, rows.map(sanitizeUser));
      }

      const userMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
      if (userMatch && req.method === 'PUT') {
        const target = db.users.find((u) => u.id === userMatch[1]);
        if (!target) return sendJson(req, res, 404, { detail: 'User not found.' });
        const body = await readJson(req);
        if (target.id === admin.id && body.is_active === false) {
          return sendJson(req, res, 400, { detail: 'You cannot deactivate your own admin account.' });
        }
        if (body.role) target.role = body.role;
        if (typeof body.is_active === 'boolean') target.is_active = body.is_active;
        target.updated_at = new Date().toISOString();
        saveDb(db);
        return sendJson(req, res, 200, sanitizeUser(target));
      }

      if (pathname === '/api/admin/reviews' && req.method === 'GET') {
        return sendJson(req, res, 200, db.reviews);
      }

      const reviewMatch = pathname.match(/^\/api\/admin\/reviews\/([^/]+)$/);
      if (reviewMatch && req.method === 'PUT') {
        const target = db.reviews.find((r) => r.id === reviewMatch[1]);
        if (!target) return sendJson(req, res, 404, { detail: 'Review not found.' });
        const body = await readJson(req);
        target.approved = Boolean(body.approved);
        saveDb(db);
        return sendJson(req, res, 200, target);
      }
      if (reviewMatch && req.method === 'DELETE') {
        db.reviews = db.reviews.filter((r) => r.id !== reviewMatch[1]);
        saveDb(db);
        return sendJson(req, res, 200, { deleted: true });
      }

      if (pathname === '/api/admin/settings' && req.method === 'GET') {
        return sendJson(req, res, 200, db.settings);
      }
      if (pathname === '/api/admin/settings' && req.method === 'PUT') {
        const body = await readJson(req);
        db.settings = { ...db.settings, ...body, key: 'site', updated_at: new Date().toISOString() };
        saveDb(db);
        return sendJson(req, res, 200, db.settings);
      }
    }

    // Serve built frontend (single-platform deployment)
    if (!pathname.startsWith('/api/') && !pathname.startsWith('/uploads/') && req.method === 'GET' && fs.existsSync(DIST_DIR)) {
      const staticMime = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.webp': 'image/webp',
        '.ico': 'image/x-icon',
        '.json': 'application/json',
        '.woff2': 'font/woff2',
      };
      const requested = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
      const candidate = path.join(DIST_DIR, requested === '/' ? 'index.html' : requested);
      const targetFile =
        fs.existsSync(candidate) && fs.statSync(candidate).isFile()
          ? candidate
          : path.join(DIST_DIR, 'index.html');
      if (fs.existsSync(targetFile)) {
        const ext = path.extname(targetFile).toLowerCase();
        res.writeHead(200, {
          'Content-Type': staticMime[ext] || 'application/octet-stream',
          'X-Content-Type-Options': 'nosniff',
        });
        fs.createReadStream(targetFile).pipe(res);
        return;
      }
    }

    return sendJson(req, res, 404, { detail: `Route not found: ${pathname}` });
  } catch (err) {
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(req, res, 413, { detail: 'Request payload too large.' });
    }
    console.error(err);
    return sendJson(req, res, 500, { detail: 'Internal server error.' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`GlowSkin API running at http://${HOST}:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  console.log(`Database file: ${DB_FILE}`);
  console.log(`Allowed CORS origins: ${[...ALLOWED_ORIGINS].join(', ')}`);
  console.log(`Admin login: ${ADMIN_EMAIL}`);
});
