# Jitendra Patel — Portfolio

A responsive Next.js portfolio featuring selected projects, professional experience, skills, education, and contact links.

## Run locally

From the `jitendra-patel-portfolio-next` directory:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build` followed by `npm run start`.

## Customize

Edit `lib/data.ts` for project, career, and contact details. Public assets are in `public/`. The homepage styles live in `app/globals.css`.

The contact button opens the visitor’s email client. The copy button copies the contact address to the clipboard.

The npm configuration retains legacy peer dependency resolution for the existing component library.

## Portfolio assistant

The Ask portfolio button and Project Brief Studio use Gemini when configured. Copy `.env.example` to `.env.local` inside `jitendra-patel-portfolio-next`, set `GEMINI_API_KEY`, and restart the development server. You can optionally set `GEMINI_MODEL` to a model available to your API account.

AI requests send the visitor's question and portfolio facts, or the studio's project inputs, to the Gemini API. API usage may incur charges. If Gemini is unavailable, the app falls back to guided responses.
