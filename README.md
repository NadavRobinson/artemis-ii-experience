# Artemis II Experience

An immersive frontend MVP for following Artemis II through official NASA mission updates, a published phase schedule, trajectory visualization, timeline exploration, and beginner-friendly AI explanations.

## Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Three.js via `@react-three/fiber`
- Framer Motion
- Express for local dev and local production serving
- Vercel Functions for hosted `/api/*` endpoints
- Groq hosted inference for the AI explainer, using `qwen/qwen3-32b` by default

## Environment

Create a `.env` file first:

```bash
cp .env.example .env
```

Then set:

```bash
GROQ_API_KEY=
GROQ_MODEL=qwen/qwen3-32b
AI_TIMEOUT_MS=60000
PORT=8787
```

- `GROQ_API_KEY` is required for the explainer to work.
- `GROQ_MODEL` defaults to `qwen/qwen3-32b`.
- `AI_TIMEOUT_MS` controls how long the backend waits for the hosted model before returning an error.

## Local Run

```bash
npm install
npm run dev
```

`npm run dev` starts both the Express API server and the Vite frontend. The chat panel sends questions to `/api/explain`, and the backend forwards them to Groq.

## Local Production Build

```bash
npm run build
npm run start
```

That serves the built frontend and the same API routes from a single local Node process.

## Vercel Deployment

This repo is now Vercel-compatible:

- the frontend builds to `dist`
- Vercel Functions live in [`api/explain.js`](D:/Users/nadav/Projects/artemis/api/explain.js), [`api/trajectory.js`](D:/Users/nadav/Projects/artemis/api/trajectory.js), and [`api/health.js`](D:/Users/nadav/Projects/artemis/api/health.js)
- Vercel config lives in [`vercel.json`](D:/Users/nadav/Projects/artemis/vercel.json)

Set these environment variables in Vercel:

```bash
GROQ_API_KEY=
GROQ_MODEL=qwen/qwen3-32b
AI_TIMEOUT_MS=60000
```

Then deploy with Vercel as a standard Vite project.

## Docker

Build and run locally with a Groq API key:

```bash
docker compose build
docker compose up -d
```

The container reads:

```bash
GROQ_API_KEY
GROQ_MODEL
AI_TIMEOUT_MS
```

The app will be available on `http://localhost:8787`.

## Quick Tunnel Script

To rebuild the image, recreate the public container on `8788`, start a Cloudflare Quick Tunnel, and print the public URL:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-public.ps1
```

Or run the batch entrypoint:

```bat
.\start-public.bat
```

The script expects `GROQ_API_KEY` to already be set in the current shell. It stores the latest public URL in `last-public-url.txt`.

## Notes

- This project is intentionally unofficial and educational.
- Current mission updates are pulled from NASA's official Artemis blog RSS feed and refreshed automatically.
- The phase schedule is anchored to NASA's published Artemis II mission agenda.
- The 3D trajectory remains an editorial visualization rather than an official navigation display.
- The AI explainer is server-backed so the API key stays off the client.
