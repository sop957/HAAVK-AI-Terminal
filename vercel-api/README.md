# HAAVK Vercel API

This folder is a standalone Vercel project that turns GetAPI into a browser-callable endpoint for the GitHub Pages frontend. The API key stays in Vercel Environment Variables; it is never sent to the browser.

## Routes

- `GET /api/health` — health/configuration status.
- `POST /api/chat` — validates an OpenAI-style chat payload, forwards it to GetAPI, returns an OpenAI-style `choices[0].message.content` response.
- `OPTIONS` on both — CORS preflight.

## Deploy

1. In Vercel: **Add New → Project** and import the repository containing this folder, with **Root Directory = `vercel-api`**. (Or run `cd vercel-api && npx vercel --prod`.)
2. Set Environment Variables from `.env.example` (at minimum `GETAPI_KEY`). Set `HAAVK_CLIENT_TOKEN` and `HAAVK_ALLOWED_ORIGINS` for a tighter setup.
3. Deploy and open `https://YOUR-PROJECT.vercel.app/api/health` in a browser. It should report `"ok": true, "ai_configured": true`.
4. Put the proxy URL into the frontend config: `proxyBase: "https://YOUR-PROJECT.vercel.app/api"`, `apiKey: ""`, and the same `proxyToken` (if used).
5. Upload that frontend to GitHub Pages and open it on a phone.

See the repository root README for the full walkthrough, security notes and CORS explanation.
