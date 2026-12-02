import { Hono } from 'hono';
import { CROPS } from '../src/shared/crops.js';
import { getDailyPlantIndex, getTodayDateString } from '../src/shared/seed.js';
import { calculateStreak, calculateBadges, getSproutEvolution } from '../src/shared/garden.js';
import { buildWeatherFromOpenMeteo, getFallbackWeather } from '../src/shared/weatherParser.js';
import { GardenPlant } from '../src/shared/types.js';

const app = new Hono().basePath('/api');

// Ephemeral serverless store for standalone Vercel web preview
// (Client localStorage keeps user catches, meters, and unlocked dex synced across reloads)
const unlockedIds = new Set<string>();
const checkinDates = new Set<string>();
let waterCount = 342;
let hasWateredToday = false;
let sproutXp = 150;
const communitySpottings: any[] = [];
const communityVoters = new Map<string, Set<string>>();
const chatMessagesByChannel = new Map<string, any[]>();
const joinedClubIds = new Set<string>(['club-1']);

const garden: GardenPlant[] = [
  {
    id: 'plant_starter_monstera',
    cropId: 'monstera',
    nickname: 'Monty the Monstera',
    sownDate: '2026-11-10',
    currentStageIndex: 2,
    lastWateredDate: '2026-11-26',
    photoHistory: [
      {
        id: 'ph_1',
        date: '2026-11-20',
        photoUrl:
          'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23062817"/><circle cx="200" cy="150" r="80" fill="%2310b981" opacity="0.4"/><path d="M200,60 C130,60 100,140 100,210 C170,240 240,240 300,210 C300,140 270,60 200,60 Z" fill="%2310b981"/></svg>',
        stageName: 'Fenestrated Leaf',
        note: 'First split leaf appeared today!'
      }
    ]
  },
  {
    id: 'plant_starter_tomato',
    cropId: 'tomato',
    nickname: 'Ruby Cherry Tomato',
    sownDate: '2026-11-05',
    currentStageIndex: 3,
    lastWateredDate: '2026-11-27',
    photoHistory: []
  }
];

app.get('/init', (c) => {
  const today = getTodayDateString();
  const plantIdx = getDailyPlantIndex(today, CROPS.length);
  const targetPlant = CROPS[plantIdx];
  const streak = calculateStreak(Array.from(checkinDates), today);
  const evolution = getSproutEvolution(sproutXp);
  const badges = calculateBadges(checkinDates.size, streak, unlockedIds.size);
  const hasSolved = unlockedIds.has(targetPlant.id);

  return c.json({
    status: 'ok',
    user: {
      userId: 'vercel_trainer_007',
      username: 'NatureLover',
      streak,
      dexCount: unlockedIds.size,
      totalFlora: CROPS.length,
      unlockedIds: Array.from(unlockedIds),
      badges,
      sprout: {
        nickname: 'Snoo Sprout',
        ...evolution
      },
      garden
    },
    dailyChallenge: {
      date: today,
      targetId: hasSolved ? targetPlant.id : undefined,
      targetName: hasSolved ? targetPlant.name : 'Unknown Specimen',
      silhouetteSvgPath: targetPlant.silhouetteSvgPath,
      color: targetPlant.color,
      hints: {
        category: targetPlant.category,
        sunlight: targetPlant.sun,
        waterFrequency: `Every ${targetPlant.waterEveryDays} days`,
        temperatureRange: `${targetPlant.tempMin}°C - ${targetPlant.tempMax}°C`,
        funClue: targetPlant.redditLore
      },
      hasSolvedToday: hasSolved
    },
    community: {
      postId: 'vercel_preview_post',
      waterCurrent: waterCount,
      waterGoal: 500,
      hasWateredToday
    }
  });
});

app.post('/guess', async (c) => {
  const today = getTodayDateString();
  const targetPlant = CROPS[getDailyPlantIndex(today, CROPS.length)];
  const { guessId } = await c.req.json().catch(() => ({}));

  if (guessId === targetPlant.id) {
    unlockedIds.add(targetPlant.id);
    sproutXp += 50;
    return c.json({
      success: true,
      message: `Splendid! You caught ${targetPlant.name}!`,
      plant: targetPlant
    });
  }
  return c.json({
    success: false,
    message: 'Incorrect! Check the leaf silhouette and sunlight hints.'
  });
});

app.post('/water', (c) => {
  const today = getTodayDateString();
  waterCount += 1;
  hasWateredToday = true;
  checkinDates.add(today);
  sproutXp += 30;
  const streak = calculateStreak(Array.from(checkinDates), today);
  return c.json({
    success: true,
    newWaterCount: waterCount,
    streak,
    message: 'Watered! The subreddit greenhouse grows, and your streak is safe!'
  });
});

app.get('/garden', (c) => c.json({ garden }));

app.post('/garden/add', async (c) => {
  const today = getTodayDateString();
  const { cropId, nickname, sownDate } = await c.req.json().catch(() => ({}));
  const newPlant: GardenPlant = {
    id: `plant_${Date.now()}`,
    cropId: cropId || 'monstera',
    nickname: nickname || 'New Plant',
    sownDate: sownDate || today,
    currentStageIndex: 0,
    lastWateredDate: today,
    photoHistory: []
  };
  garden.push(newPlant);
  sproutXp += 40;
  return c.json({ success: true, plant: newPlant, garden });
});

app.post('/garden/water', async (c) => {
  const today = getTodayDateString();
  const { plantId } = await c.req.json().catch(() => ({}));
  const plant = garden.find((p) => p.id === plantId);
  if (plant) {
    plant.lastWateredDate = today;
    checkinDates.add(today);
    sproutXp += 25;
  }
  const streak = calculateStreak(Array.from(checkinDates), today);
  return c.json({ success: true, plant, streak });
});

app.post('/garden/advance', async (c) => {
  const { plantId } = await c.req.json().catch(() => ({}));
  const plant = garden.find((p) => p.id === plantId);
  if (plant) {
    const crop = CROPS.find((cr) => cr.id === plant.cropId);
    const maxStages = crop ? crop.stages.length - 1 : 4;
    if (plant.currentStageIndex < maxStages) {
      plant.currentStageIndex += 1;
      sproutXp += 50;
    }
  }
  return c.json({ success: true, plant, garden });
});

app.post('/garden/photo', async (c) => {
  const today = getTodayDateString();
  const { plantId, photoUrl, note } = await c.req.json().catch(() => ({}));
  const plant = garden.find((p) => p.id === plantId);
  if (plant) {
    const crop = CROPS.find((cr) => cr.id === plant.cropId);
    const stageName = crop?.stages[plant.currentStageIndex]?.name || 'Growth Update';
    plant.photoHistory.unshift({
      id: `ph_${Date.now()}`,
      date: today,
      photoUrl,
      stageName,
      note
    });
    checkinDates.add(today);
    sproutXp += 70;
  }
  const streak = calculateStreak(Array.from(checkinDates), today);
  return c.json({ success: true, plant, streak });
});

app.post('/reddit/post', async (c) => {
  const { body } = await c.req.json().catch(() => ({}));
  return c.json({
    success: true,
    simulated: true,
    message: 'Journey update formatted & simulated in Vercel web preview!',
    redditMarkdown: body
  });
});

app.get('/dex', (c) =>
  c.json({
    crops: CROPS.map((cr) => ({
      ...cr,
      isUnlocked: unlockedIds.has(cr.id)
    }))
  })
);

app.get('/weather', async (c) => {
  const lat = Number(c.req.query('lat'));
  const lng = Number(c.req.query('lng'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return c.json({ success: true, source: 'fallback', weather: getFallbackWeather() });
  }
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();
    return c.json({ success: true, source: 'open-meteo', weather: buildWeatherFromOpenMeteo(data) });
  } catch {
    return c.json({ success: true, source: 'fallback', weather: getFallbackWeather() });
  }
});

app.get('/spottings', (c) => c.json({ success: true, spottings: communitySpottings }));

app.post('/spottings/post', async (c) => {
  const data = await c.req.json().catch(() => ({}));
  const newSpotting = {
    id: `spot-${Date.now()}`,
    userId: 'vercel_trainer_007',
    username: 'NatureLover',
    floraId: data.floraId,
    floraName: data.floraName,
    variant: data.variant || 'Normal',
    photoUrl: data.photoUrl,
    notes: data.notes,
    coords: data.coords,
    upvotes: 1,
    hasUpvoted: true,
    createdAt: new Date().toISOString(),
    sharedToReddit: data.sharedToReddit ?? true
  };
  communitySpottings.unshift(newSpotting);
  sproutXp += 50;
  return c.json({ success: true, spotting: newSpotting });
});

app.post('/spottings/vote', async (c) => {
  const { spottingId } = await c.req.json().catch(() => ({}));
  const target = communitySpottings.find((s) => s.id === spottingId);
  const voters = communityVoters.get(spottingId) || new Set<string>();
  const hasVoted = voters.has('vercel_trainer_007');
  if (hasVoted) voters.delete('vercel_trainer_007');
  else voters.add('vercel_trainer_007');
  communityVoters.set(spottingId, voters);
  if (target) {
    target.upvotes = Math.max(0, target.upvotes + (hasVoted ? -1 : 1));
  }
  return c.json({ success: true, spotting: target || null, hasUpvoted: !hasVoted });
});

app.get('/chat/messages', (c) => {
  const channelId = c.req.query('channelId') || 'global';
  return c.json({ success: true, messages: chatMessagesByChannel.get(channelId) || [] });
});

app.post('/chat/send', async (c) => {
  const { channelId, text } = await c.req.json().catch(() => ({}));
  const ch = channelId || 'global';
  const msg = {
    id: `msg-${Date.now()}`,
    channelId: ch,
    userId: 'vercel_trainer_007',
    username: 'NatureLover',
    text: String(text || '').trim(),
    createdAt: new Date().toISOString()
  };
  const list = chatMessagesByChannel.get(ch) || [];
  list.push(msg);
  chatMessagesByChannel.set(ch, list);
  return c.json({ success: true, message: msg });
});

app.get('/groups', (c) => c.json({ success: true, groups: [] }));

app.post('/groups/join', async (c) => {
  const { clubId } = await c.req.json().catch(() => ({}));
  if (clubId) joinedClubIds.add(clubId);
  return c.json({ success: true, clubId, isMember: true });
});

app.get('/competitions', (c) => c.json({ success: true, activeCompetitionsCount: 3 }));

export const GET = (req: Request) => app.fetch(req);
export const POST = (req: Request) => app.fetch(req);
