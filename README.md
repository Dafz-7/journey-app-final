# Journey App (Next.js + Tailwind + Gemini + PWA)

## Setup
1. Install Node.js LTS (https://nodejs.org).
2. `npm install`
3. Copy `.env.local.example` → `.env.local` and set `GEMINI_API_KEY` (from Google AI Studio). The key stays server-side (`app/api/chat/route.ts`).
4. `npm run dev` → open http://localhost:3000 (desktop shows the iPhone frame; phones show edge-to-edge).

## Test on your phone / QR code
- Phone and PC on the same Wi-Fi: open `http://<PC-LAN-IP>:3000` (dev server binds 0.0.0.0).
- For the real thing, deploy to Vercel (set `GEMINI_API_KEY` in project env vars) — HTTPS is required for PWA install — then generate a QR code for that URL.
- iOS: Share → Add to Home Screen. Android: Install app. Both launch full-screen (`display: standalone`).
