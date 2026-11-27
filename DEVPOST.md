# DEVPOST SUBMISSION: Touch Grass GO (PlantDex)

## Elevator Pitch
**Touch Grass GO** is *Pokémon GO for plants* built natively inside Reddit Interactive Posts using Devvit Web. It pairs a daily "Who's that Plant?" silhouette deduction game with a collaborative Subreddit Greenhouse and an evolving Snoo-Sprout companion — ironically and genuinely rewarding Redditors for closing their apps and touching real grass.

---

## 🏆 Prize Category Nominations
1. **Best Ported Daily Game ($6,000)**: A direct, creative gamification and architectural port of [yuvanshankarm007/touch-grass-garden](https://github.com/yuvanshankarm007/touch-grass-garden), an open-source anti-screen garden tracker created and owned 100% by Yuvan Shankar. We ported the botanical database (`crops.json`), agricultural calendar algorithms (`season_for`), and streak rules into a multiplayer Reddit webview experience.
2. **Best Daily Game ($15,000 Grand Prize)**: Designed from the ground up around a daily habit loop: 1 daily seeded plant silhouette to guess, 1 daily watering droplet into the community canopy, and a persistent streak counter that tracks daily outdoor check-ins.

---

## 💡 Inspiration
The phrase **"Go touch grass!"** is one of the most iconic memes in internet history, especially across Reddit. Whenever someone spends too much time arguing in comments, the community verdict is unanimous: *shut down the screen and touch grass.*

We asked ourselves: *What if an interactive Reddit post didn't try to keep you trapped in an endless doomscroll, but instead gave you a delightful 2-minute daily botanical puzzle, let you contribute to a shared subreddit greenhouse, and then celebrated you for going outside?*

By fusing the collect-a-thon joy of Pokémon GO's Pokédex with real-world botanical science from our earlier open-source project `touch-grass-garden`, **Touch Grass GO** was born.

---

## 🎮 What It Does

### 1. Daily Wild Encounter ("Who's that Plant?")
* Every day at midnight UTC, a new wild botanical specimen spawns inside the post.
* Players are presented with an organic SVG leaf silhouette and botanical clues: sunlight needs, watering intervals, temperature tolerance, and a humorous Reddit lore snippet.
* Guessing the plant correctly reveals the full vibrant illustration, triggers celebratory confetti and a retro 8-bit catch fanfare, and registers the specimen permanently into your Reddit **PlantDex**.

### 2. The Reddit PlantDex (10+ Flora Species)
* A filterable, interactive Pokédex for real-world flora (Houseplants, Vegetables, Herbs, Succulents, Carnivorous, and Exotic species).
* Tap any discovered card to flip open real agricultural data ported from `crops.json`:
  * Growth milestone stages (`sown` → `germinated` → `harvest`).
  * Ideal soil, temperature, and watering schedules.
  * **Plant Doctor Diagnostics**: Real-world signs of distress (e.g. blossom end rot, overwatering yellowing, aphid infestations) and how to cure them.

### 3. The Subreddit Communal Greenhouse
* Reddit games shine brightest when communities collaborate. Instead of PvP battles, every visitor can drop 1 **Watering Droplet** into the communal greenhouse each day.
* When the subreddit collectively reaches the daily 500-droplet milestone, the communal tree undergoes a **Community Bloom** into the mythical *Snoo Blossom*, granting celebratory badges and double catch XP to everyone who watered the post that day.

### 4. Evolving Snoo-Sprout Companion
* Every player raises their own botanical mascot wearing Reddit antenna.
* Evolving stages: `Seed` (Lvl 1) → `Sprout` (Lvl 2) → `Seedling` (Lvl 3-5) → `Bud` (Lvl 6-9) → `Subreddit Blossom` (Lvl 10+).
* Advancing your outdoor streak grants bonus XP, leveling up your sprout.

---

## ⚙️ How We Built It

```
┌────────────────────────────────────────────────────────┐
│ Client (Vite + React 19 + Tailwind v4 + Canvas)        │
│ • Zero-asset procedural Web Audio synthesizer          │
│ • Touch Grass GO interactive view controller           │
└───────────────────────────┬────────────────────────────┘
                            │ native window.fetch()
┌───────────────────────────▼────────────────────────────┐
│ Server (Hono + @devvit/web/server + TypeScript)        │
│ • Deterministic Daily Seed Engine (MurmurHash-based)   │
│ • Subreddit Redis KV State Layer                       │
│    - user:{userId}:dex (Set of caught flora IDs)       │
│    - user:{userId}:checkins (Outdoor streak history)   │
│    - post:{postId}:water:{YYYY-MM-DD} (Atomic counter) │
└────────────────────────────────────────────────────────┘
```

1. **Frontend Architecture**: Built using **React 19**, **Vite 8**, **Tailwind CSS v4**, and **Lucide React**. We engineered a custom, zero-dependency **Web Audio Synthesizer** (`sound.ts`) that procedurally generates water droplets, tactile UI clicks, and 8-bit fanfare arpeggios directly in the browser with zero external MP3 latency.
2. **Deterministic Seed Hashing**: Uses a mathematical hash of the calendar date (`YYYY-MM-DD`) so every player across all subreddits gets the exact same daily puzzle without needing database cron jobs.
3. **Devvit Web & Redis Persistence**: Runs on Reddit's new Devvit Web architecture with **Hono**. All state mutations (watering, catching, streak progression) execute atomically against Devvit's subreddit-isolated Redis instance (`incrBy`, `sAdd`, `mGet`) to handle high-concurrency threads.

---

## 🧱 What We Ported from `touch-grass-garden`

| Original Feature in `touch-grass-garden` | Ported Implementation in `touch-grass-go` |
| :--- | :--- |
| `crops.json` agricultural database | Direct migration into TypeScript `crops.ts` with growth stages and diagnostic tips |
| Indian Agricultural Bounding Box (`garden.py:139`) | Ported into `garden.ts` to calculate Kharif, Rabi, and Zaid seasons |
| Consecutive day streak logic (`garden.py:193`) | Ported into Redis-backed daily check-in verification |
| Anti-addiction outdoor check-in ethos | Gamified into the Snoo-Sprout evolution and streak bonuses |

---

## 📈 Accomplishments We're Proud Of
* **Sub-second Build & Zero Asset Lag**: Full client and server bundle compiles in under 1 second (923ms) with zero heavy external media assets.
* **100% Native Reddit Feel**: Embedded directly in the post feed (`inline: true`), perfectly responsive on desktop and mobile webviews.
* **Positive Social Impact**: Gamifies outdoor habit-building while teaching genuine agricultural and gardening knowledge.

---

## 🔮 What's Next
* **AR Camera Scanner**: Using on-device WebGL/TensorFlow.js to verify real leaves photographed by users during their outdoor check-in.
* **Subreddit vs Subreddit Bloom Leagues**: Friendly weekly tournaments between `r/houseplants`, `r/gardening`, and `r/succulents`.
