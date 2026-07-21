# TravelGlobe

Frontend-only React + Vite travel planning demo. The app lets a user search a destination, focuses the globe on that destination, and shows recommended travel services by category.

## Prerequisites

- Node.js 20 or newer
- npm

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://127.0.0.1:5173/
```

## Compile For Production

```bash
npm run build
```

The compiled output is written to `dist/`.

## Preview The Production Build

```bash
npm run preview
```

Vite will print the preview URL in the terminal.

## Notes

- This is a static frontend prototype. It does not require a backend, database, or API keys.
- The recommendation data is curated in `src/data.ts`.
- The globe is rendered with Three.js in `src/GlobeScene.tsx`.
