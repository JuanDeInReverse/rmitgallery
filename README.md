# RMIT Gallery — Multiplayer 3D Art Gallery on VIVERSE

An infinite, explorable 3D art gallery built with React Three Fiber and published
to [VIVERSE](https://www.viverse.com/). Visitors walk through procedurally tiled
rooms, hang their own artworks with technical sheets, leave realtime post-its,
**see each other's avatars in real time, and chat** — all backed by a
self-hosted PocketBase instance.

> Built on top of Wawa Sensei's *R3F + VIVERSE Photo Booth World* tutorial and
> extended into a curated, multiplayer gallery experience.

## Features

- **Infinite gallery** — a grid of identical rooms, each with 8 framed artworks.
- **Upload artworks** — visitors hang an image from their computer and fill in a
  technical sheet (title, artist, technique, year, dimensions).
- **Technical sheets & post-its** — walk up to a frame to read its details and the
  messages other visitors left; leave your own. Persistent and realtime.
- **Realtime multiplayer** — other visitors appear as their real VIVERSE VRM
  avatars, with synced position, facing and walk/idle animation.
- **In-world chat** — a chat panel plus floating chat bubbles above avatars.
- **Identity** — logged-in users show their VIVERSE name; anonymous visitors are
  "Guest-…".

## Tech stack

- **React Three Fiber** + **three.js** + **@react-three/drei**
- **@react-three/viverse** — avatars, character controller, VIVERSE auth
- **VIVERSE Play SDK** — matchmaking + networking (multiplayer presence & chat)
- **Zustand** — state (`src/hooks/useWorld.js`, `src/hooks/useMultiplayer.js`)
- **Tailwind CSS v4** + **Vite**
- **PocketBase** — backend for artworks / post-its (self-hosted)

## Project structure

```
.
└── r3f-wawa-photo-booth-world-viverse/   # the app (Vite project)
    ├── src/
    │   ├── components/        # 3D scene + UI (RemotePlayers, ChatPanel, …)
    │   ├── hooks/             # useWorld (gallery), useMultiplayer (presence/chat)
    │   └── …
    ├── public/                # models, animations, audio, images
    └── .env                   # public build vars (see below)
```

## Running locally

```bash
cd r3f-wawa-photo-booth-world-viverse
npm install
npm run dev
```

Open the printed `localhost` URL. Note: the VIVERSE **login, real avatars and
leaderboard only work inside the VIVERSE iframe** (production). On localhost the
app runs anonymously ("Guest-…") — multiplayer/chat still work for testing.

### Environment variables (`r3f-wawa-photo-booth-world-viverse/.env`)

```
VITE_POCKETBASE_URL=https://srv1570616.hstgr.cloud/pb   # gallery backend
VITE_VIVERSE_APP_ID=...                                   # VIVERSE app / core id
```

Both are public client-side build variables (baked into the bundle).

## Building & publishing to VIVERSE

```bash
cd r3f-wawa-photo-booth-world-viverse
npm run build      # outputs dist/
```

Zip the **contents** of `dist/` (so `index.html` sits at the zip root) and upload
it in VIVERSE Studio → *Content Versions* → *Submit for Review*.

## Backend (PocketBase)

A self-hosted PocketBase instance powers the dynamic content:

- `artworks` — `cellX, cellY, frame, image, title, artist, technique, year, dimensions, ownerName`
- `postits` — `cellX, cellY, frame, message, author, color`
- `ViversePhotos` — photo-booth selfies (optional standalone mode)

Public read + create; admin-only update/delete. Realtime via PocketBase
subscriptions.

## Credits

Based on the [R3F + VIVERSE Photo Booth World](https://wawasensei.dev/) tutorial
by **Wawa Sensei**, extended with the gallery, multiplayer and chat systems.
