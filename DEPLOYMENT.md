# GlowSkin Production Deployment Checklist

All code-level security hardening, live auth wiring, cloud media upload support, and LLM integration adapters are in place. Before publishing publicly, set the following environment variables on your host.

## 1. Backend Environment Variables (Required for Production)

For **Node API** (`glowskin/backend-node/server.js`):
```env
NODE_ENV=production
PORT=8000
HOST=0.0.0.0
JWT_SECRET=<generate 32+ random chars: openssl rand -hex 32>
ADMIN_NAME=GlowSkin Admin
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong unique 12+ char password>
ALLOWED_ORIGINS=https://your-glowskin-domain.com
AUTH_RATE_LIMIT=15
```

For **FastAPI + MongoDB** (`glowskin/backend/` — recommended for large scale):
Copy `backend/.env.example` to `backend/.env`, fill in `MONGODB_URL`, `JWT_SECRET`, `ADMIN_PASSWORD`, and `ALLOWED_ORIGINS`, then run:
```bash
python seed.py
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## 2. Optional Cloud Media Storage (Recommended)
To prevent uploaded images from being wiped on ephemeral hosts:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```
If unset, uploads fall back to local `/uploads` (fine for dev or persistent-disk VPS).

## 3. Optional Live LLM API (Recommended)
To power GlowSkin AI with a live LLM (while keeping safety guardrails + KB fallback):
```env
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-2.0-flash
```
or:
```env
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4o-mini
```

## 4. Frontend Build & Hosting (Vercel / Netlify / Cloudflare Pages)
Set:
```env
VITE_API_URL=https://api.your-glowskin-domain.com
```
Build command: `npm run build` (from `glowskin/frontend`), publish directory: `dist`.

## 5. Backups & HTTPS
- Always serve both frontend and API behind HTTPS (handled automatically by Vercel/Render/Railway/Nginx+Certbot).
- For MongoDB Atlas, enable automated daily snapshots. For the Node JSON fallback, back up `backend-node/data/glowskin-db.json` regularly.
