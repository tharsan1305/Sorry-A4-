# A Letter From My Heart ✉️

A personal, realistic handwritten apology letter experience built with React, TypeScript, Tailwind CSS, Framer Motion, html2canvas, and jsPDF.

## Features

- Animated pastel-pink cotton envelope opening with a classic wax star seal and floating dust motes
- Subtle synthesized paper-opening and pen-scratch audio (Web Audio API) with mute control
- Realistic A4 cotton writing sheet (`210mm × 297mm` proportions) with a thin pastel pink double border on a sunlit oak desk backdrop
- Real-time grapheme-safe handwriting animation with a live blue ballpoint pen cursor (`Slow`, `Normal`, `Fast`)
- Natural Tanglish letter content with warm, friendly emojis
- Handwritten signature (`Your Friend 🤝😊`) with an animated hand-drawn star sketch
- Full interactive controls outside the paper: Open Letter, Start/Pause/Resume Writing, Replay, Skip, Speed selector, Sound toggle, Fullscreen, Print, and Download as PDF
- Exact A4 multi-page PDF exporter using isolated hex-styled rendering to preserve borders, handwriting fonts, ink color, emojis, and signature

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in Vercel.
3. Vercel automatically detects `vercel.json` (`npm run build` → `dist`).
4. Click **Deploy**.

## Deploy to Netlify

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Choose **Add new site → Import an existing project** in Netlify.
3. Netlify automatically applies `netlify.toml` (`npm run build` → `dist`).
4. Click **Deploy site**.
