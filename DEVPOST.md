# DEVPOST SUBMISSION: Touch Grass GO

## Elevator Pitch
**Touch Grass GO** is a real-world, geolocation-based botanical expedition game built natively inside Reddit Interactive Posts using Devvit Web. It fuses the outdoor exploration and AR capture of *Pokémon GO*, the retro world-building and variant hunting of *DelugeRPG*, the passive walking life-logging of *Pikmin Bloom*, and real agricultural science ported from the creator's open-source project [yuvanshankarm007/touch-grass-garden](https://github.com/yuvanshankarm007/touch-grass-garden).

---

## 🏆 Prize Category Nominations
1. **Best Daily Game ($15,000 Grand Prize)**: Engineered around an unbreakable daily habit loop: 1 daily seeded plant encounter, real-world distance walking to incubate spores, daily Tamagotchi garden care with watering countdowns, an evening Pikmin-style expedition reflection memoir, and communal subreddit tree watering.
2. **Best Ported Daily Game ($6,000)**: A direct, multi-system architectural port of [yuvanshankarm007/touch-grass-garden](https://github.com/yuvanshankarm007/touch-grass-garden) (100% created and owned by Yuvan Shankar). We migrated its agricultural database (`crops.json`), seasonal bounding boxes (`garden.py:139`), consecutive streak validation (`garden.py:193`), and anti-screen outdoor ethos into a full-scale multiplayer Reddit Devvit game.

---

## 💡 Inspiration
The phrase **"Go touch grass!"** is one of the most iconic memes in internet culture, especially on Reddit. When someone spends too much time arguing in comment threads, the verdict is unanimous: *shut down your screen and touch grass.*

We asked ourselves: *What if an interactive Reddit post didn't try to keep you trapped in a sedentary doomscroll, but instead gave you a compelling reason to lace up your shoes, walk outside into your neighborhood, scan real plants with your camera, and team up with your subreddit to re-green the world?*

---

## 🎮 What Touch Grass GO Does

### 1. Real-World Leaflet GPS Map & 50m Radar (`GPSWorldMap.tsx`)
* Uses real device GPS (`navigator.geolocation.watchPosition`) to place your avatar on a sleek, dark-mode OpenStreetMap & tactical canvas street map of your actual neighborhood.
* A live 50-meter radar circle pulses around your character. Wild botanical specimens spawn at realistic 25m–90m distances, requiring you to physically walk within 50 meters to encounter them.
* An intuitive on-screen walking joypad allows simulated testing for desktop and indoor play.

### 2. Spore Incubator (Walk to Germinate)
* Put rare seeds (e.g. Ghost Orchid, Monstera) into the incubator.
* Real-world distance (tracked via the mathematical Haversine formula on your GPS stream) fills the progress bar. Every **500 meters walked in real life** germinates and hatches a brand new plant with celebration fanfare!

### 3. Full-Screen WebRTC AR Camera Catch Stage (`ARCatchStage.tsx`)
* Tapping a wild plant opens your live camera feed as the full-screen AR background.
* The plant hovers with natural wind sway over your desk, floor, or outdoor sidewalk.
* Features a shrinking Pokémon GO capture ring (Nice / Great / Excellent throw accuracy).
* Drag and flick the Seed Capsule with parabolic physics directly on your camera stream. Three tense wobbles... and caught!
* Automatically captures an AR photo stamped with your exact GPS coordinates, distance walked, date, and variant seal.

### 4. DelugeRPG Variant Engine & Retro 8-bit Biome Map (`ExpeditionMap.tsx`)
* Wild plants can roll rare variant classes: **Standard**, **Variegated ✨** (+50% XP), **Metallic Chrome 🛡️** (drought-immune), **Bioluminescent Shadow 🌑** (+75% night growth), and **Spectral Mirage 🔮** (3x water droplets).
* Includes a WonderTrade portal to swap seeds with random Reddit trainers and an alternate 8x8 retro Deluge tile map with tall grass encounters.

### 5. Dynamic Real-World Weather & Moonlight Biome Sync (`weather.ts`)
* Connects to the open Open-Meteo atmospheric API based on your GPS coordinates.
* **Raining in real life 🌧️**: Plants receive automatic free rain watering, and humidity plants receive a 3x spawn boost!
* **Nighttime 🌕**: Shifts to a starlit canopy with glowing fireflies and a 2.5x spawn boost for Shadow & Mirage variants.
* **Sunny & Hot ☀️**: Succulents thrive with +100% growth and 2x Chrome spawns.

### 6. Pikmin Bloom Flower Footstep Trail & Evening Memoir (`ExpeditionMemoir.tsx`)
* Walking paints an emerald glowing polyline of flower petals down real streets behind your avatar.
* Tap **Memoir** in the HUD for an evening retrospective reflection: logs distance walked, steps taken, petals planted, mood (`🌿 Peaceful`, `⚡ Energetic`, `🧘 Mindful`, `🏆 Triumphant`), and formats a Wordle-style summary for Reddit!

### 7. Social Clubs, Live Chat & Community Spottings Feed (`CommunityHub.tsx`)
* **Spottings Feed**: Crowdsourced wild flora sightings with GPS coordinates, photos, and upvotes, publishable to `r/TouchGrassDev`.
* **Live Expedition Chat**: Multi-channel chat (`#global-trail`, `#local-radar (5km)`, `#my-club`) with plant sighting attachments.
* **Open & Invite-Only Clubs**: Join public foraging guilds or enter access codes (e.g., `MIRAGE26`) for private research groups.
* **Season 1 Tournaments**: Compete in the *Weekend 5K Green Stride* for golden trophies and exclusive flairs.

### 8. The Greenhouse Alchemist: Genetic Cross-Breeding (`GreenhouseAlchemist.tsx`)
* Cross-pollinate two discovered plants to breed procedural cultivars with a working **Mendelian Punnett Square** showing dominant and recessive inheritance probabilities!

### 9. Victorian Botanist Herbarium Folio Exporter (`HerbariumExporter.tsx`)
* Formats any discovered plant and AR photo into an authentic **1800s Royal Botanical Herbarium Sheet** with aged parchment, binomial nomenclature, field locality data, and a Red Wax Snoo Seal.

### 10. Co-Op Subreddit Boss Raid: Kudzu (`BlightRaid.tsx`)
* Team up with fellow Redditors to defeat **Kudzu the Overgrower (50,000 HP)**: deal physical damage by walking meters outdoors, or fire neem oil sprays using water droplets!

---

## ⚙️ How We Built It

```
┌────────────────────────────────────────────────────────┐
│ Client (Vite 8 + React 19 + Tailwind v4 + Leaflet)     │
│ • Full-screen WebRTC AR camera & parabolic toss physics│
│ • Dark-mode OpenStreetMap + tactical grid & 50m radar   │
│ • Pikmin Bloom glowing footstep flower trail polyline  │
│ • Procedural Web Audio biodata synthesizer (PlantWave) │
└───────────────────────────┬────────────────────────────┘
                            │ native window.fetch()
┌───────────────────────────▼────────────────────────────┐
│ Server (Hono + @devvit/web/server + Redis)             │
│ • Deterministic Daily Seed Engine (MurmurHash-based)   │
│ • Atomic Subreddit Redis KV State:                     │
│    - user:{userId}:dex (Caught flora IDs set)          │
│    - user:{userId}:garden (Serialized plant state)     │
│    - user:{userId}:checkins (Outdoor streak history)   │
│    - post:{postId}:water:{YYYY-MM-DD} (Atomic counter) │
│ • Open-Meteo real-time atmospheric weather sync        │
└────────────────────────────────────────────────────────┘
```

---

## 🧱 What We Ported from `touch-grass-garden`

| Original Feature in `touch-grass-garden` | Ported Implementation in `touch-grass-go` |
| :--- | :--- |
| `crops.json` agricultural database | Migrated into TypeScript `crops.ts` with growth stages and Plant Doctor diagnostic specs |
| Indian Agricultural Bounding Box (`garden.py:139`) | Ported into `garden.ts` to calculate Kharif, Rabi, and Zaid seasons |
| Consecutive day streak logic (`garden.py:193`) | Ported into Redis-backed daily check-in verification |
| Anti-addiction outdoor check-in ethos | Gamified into real GPS distance tracking, Spore Incubation, and Snoo-Sprout evolution |

---

## 📈 Accomplishments We're Proud Of
* **Complete Pokémon GO Experience Inside Devvit**: Built a full real-world GPS overworld map with 50m radar, spore hatching, and full-screen WebRTC AR camera catching directly inside a Reddit interactive post.
* **Zero Asset Lag & Fast Builds**: Production bundle builds in **~1.7s** with procedural Web Audio synthesis and zero heavy external 3D engine dependencies.
* **Positive Social Impact**: Transforms Reddit from a screen-bound scrolling trap into an active, healthy, and educational outdoor habit.
