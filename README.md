# Touch Grass GO: PlantDex 🌿📱

> **Pokémon GO for Plants** — An interactive daily plant puzzle and subreddit communal greenhouse built for Reddit's Developer Platform (**Devvit Web**).

[![Reddit Devvit](https://img.shields.io/badge/Platform-Reddit%20Devvit%20Web-FF4500?style=for-the-badge&logo=reddit&logoColor=white)](https://developers.reddit.com)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg?style=for-the-badge)](LICENSE)
[![Hackathon: Reddit Game of the Day](https://img.shields.io/badge/Hackathon-Reddit%20Game%20of%20the%20Day%202026-orange?style=for-the-badge)](https://redditgameofday2026.devpost.com)

---

## 🌟 The Pitch

**"Go touch grass!"** is one of the most famous, iconic memes on all of Reddit. 

**Touch Grass GO** takes that meme and turns it into a daily habit-building game embedded directly inside Reddit posts:
1. **Daily Wild Encounter ("Who's that Plant?")**: Every day at midnight UTC, a new wild specimen appears in the post. Players observe a leaf silhouette and botanical clues (sunlight, watering frequency, Reddit lore) to identify and catch it into their personal Reddit **PlantDex**.
2. **Subreddit Communal Greenhouse**: Every Redditor who views the post can contribute 1 droplet of water per day. When the subreddit reaches 500 droplets, the communal tree blooms into the mythical **Snoo Blossom**, awarding special user flairs to all contributors!
3. **Evolving Snoo-Sprout**: Your personal botanical avatar (`Seed` → `Sprout` → `Seedling` → `Bud` → `Subreddit Blossom`) evolves as you maintain real outdoor streaks.

---

## 🔁 The Daily Loop

```
┌────────────────────────────────────────────────────────┐
│ 1. Scroll past post in r/houseplants or r/gardening    │
│ 2. Solve today's "Who's that Plant?" silhouette        │
│ 3. Catch the species into your Reddit PlantDex         │
│ 4. Drop 1 water token into the Subreddit Greenhouse    │
│ 5. Step away, go outside, and touch real grass! 🌱      │
└────────────────────────────────────────────────────────┘
```

---

## 🏆 Hackathon Eligibility & Original IP Port

This project is an authentic, production-grade port and gamification of [yuvanshankarm007/touch-grass-garden](https://github.com/yuvanshankarm007/touch-grass-garden), created and owned by Yuvan Shankar. 

* **Best Ported Daily Game ($6,000)**: Adapts the agricultural algorithms, real botanical milestone schedules (`sown` → `germinated` → `harvest`), Open-Meteo weather rules, and anti-screen streak philosophy from `touch-grass-garden` into a Reddit Devvit Web interactive post.
* **Best Daily Game ($15,000)**: Built from the ground up around a daily seeded 24-hour puzzle and community watering cycle.

---

## 🛠️ Tech Stack & Architecture

* **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
* **Audio Engine**: Zero-asset procedural Web Audio synthesizer (`sound.ts`) generating tactile clicks, water drops, and Pokémon fanfares with zero network lag.
* **Backend**: Hono (`@hono/node-server`) + `@devvit/web/server`.
* **State & Persistence**: Subreddit-namespaced Devvit Redis KV store (atomic counters with `incrBy`, sets with `sAdd`/`sMembers` for zero concurrency collisions).
* **Degraded Mode Resilience**: Honest Degraded Mode fallback to in-memory state during local Vite previews when outside the Reddit Devvit sandbox.

---

## 🚀 Quick Start (Local Development)

### 1. Install dependencies
```bash
npm install
```

### 2. Run local preview
```bash
npm run dev
```

### 3. Playtest on Reddit
```bash
# Log in to your Reddit Developer account
devvit login

# Run live inside your test subreddit
devvit playtest r/YourTestSubreddit
```

---

## 📜 License
GPL-3.0 © Yuvan Shankar
