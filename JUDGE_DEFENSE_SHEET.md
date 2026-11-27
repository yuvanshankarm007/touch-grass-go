# JUDGE DEFENSE SHEET: Touch Grass GO

### Technical & Strategic Rubric Defense for Judges

---

### Q1: How does this qualify for the "Best Ported Daily Game" ($6,000) prize?
**Defense**:
* The developer (Yuvan Shankar) created and holds 100% IP ownership of [yuvanshankarm007/touch-grass-garden](https://github.com/yuvanshankarm007/touch-grass-garden), originally built as an open-source plant tracker for Hacktoberfest.
* Rather than a cosmetic wrapper, `touch-grass-go` ports the core algorithms directly:
  1. **Agricultural Data (`crops.json`)**: Migrated the entire milestone hierarchy (`sown` → `germinated` → `harvest`), temperature bounds, and watering intervals into `crops.ts`.
  2. **Subcontinent Agricultural Calendar**: Ported the bounding-box logic from `garden.py:139` to calculate Kharif/Rabi/Zaid growing cycles.
  3. **Consecutive Streak Mathematics**: Ported `outdoor_streak()` from `garden.py:193` into atomic Redis set verifications.
* We transformed a single-player Python tool into a multiplayer Reddit community game running on Devvit Web.

---

### Q2: How does the Daily Loop keep players returning?
**Defense**:
* **Deterministic 24-Hour Reset**: A mathematical seed (`getDailyPlantIndex`) based on the calendar date (`YYYY-MM-DD`) generates a brand new wild silhouette and clue every midnight UTC.
* **Low Time-Commitment UX**: The game takes ~90 seconds to play. It does not demand aggressive screen-time, honoring the anti-doomscroll ethos.
* **Community Accountability**: Contributing to the Subreddit Greenhouse creates a collective goal where redditors encourage each other in comment threads to hit the 500-droplet milestone.

---

### Q3: How do you handle high concurrency when a post goes viral?
**Defense**:
* **Zero Race Conditions**: We do not store mutable state in application memory or files. All mutations use atomic Redis primitives:
  * `redis.incrBy()` for the water droplet counter.
  * `redis.sAdd()` for tracking which user IDs have voted today (ensuring strict $O(1)$ idempotency: exactly 1 droplet per user per day).
  * `redis.sMembers()` for fast set lookups of unlocked PlantDex species.
* **Subreddit Isolation**: Devvit automatically isolates the Redis keyspace per subreddit installation, preventing cross-tenant leakage.

---

### Q4: Why use a procedural Web Audio Synthesizer instead of sound files?
**Defense**:
* Audio files (MP3/OGG/WAV) add latency, require network requests, can fail on strict mobile webviews, and increase bundle size.
* Our `sound.ts` engine creates sound waves directly via the browser's native `AudioContext` (sine/triangle oscillators with exponential gain decay). The result is zero-millisecond latency, zero asset downloads, and a tiny footprint.

---

### Q5: How do you prevent players from cheating the daily silhouette?
**Defense**:
* The backend API (`/api/init`) never sends the true answer or plant name before the user submits a guess.
* The client only receives the SVG path and generalized hints (`sunlight`, `temperatureRange`).
* When the user submits a guess to `/api/guess`, the server validates the hash independently and only reveals the plant details upon confirmation.
