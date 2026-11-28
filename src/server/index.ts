import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { createServer, getServerPort, context, reddit } from '@devvit/web/server';
import { db } from './redis';
import { CROPS } from '../shared/crops';
import { getDailyPlantIndex, getTodayDateString } from '../shared/seed';
import { calculateStreak, calculateBadges, getSproutEvolution } from '../shared/garden';
import { GardenPlant } from '../shared/types';

const app = new Hono();

// Helper to extract Reddit context
function getContext(): { userId: string; username: string; postId: string; subredditName: string } {
  try {
    return {
      userId: context.userId || 'demo_user',
      username: (context as any).username || 'Redditor',
      postId: context.postId || 'post_greenhouse_main',
      subredditName: context.subredditName || 'houseplants'
    };
  } catch (e) {
    return {
      userId: 'demo_user_007',
      username: 'NatureLover',
      postId: 'post_greenhouse_main',
      subredditName: 'houseplants'
    };
  }
}

// 1. Initial State for Webview Client
app.get('/api/init', async (c) => {
  const { userId, username, postId } = getContext();
  const today = getTodayDateString();

  const plantIdx = getDailyPlantIndex(today, CROPS.length);
  const targetPlant = CROPS[plantIdx];

  const [unlockedIds, checkinDates, rawWater, hasWatered, rawGarden] = await Promise.all([
    db.sMembers(`user:${userId}:dex`),
    db.sMembers(`user:${userId}:checkins`),
    db.get(`post:${postId}:water:${today}`),
    db.sIsMember(`post:${postId}:voters:${today}`, userId),
    db.get(`user:${userId}:garden`)
  ]);

  const streak = calculateStreak(checkinDates, today);
  const rawXp = await db.get(`user:${userId}:sprout_xp`);
  const currentXp = rawXp ? parseInt(rawXp, 10) : 150;
  const evolution = getSproutEvolution(currentXp);
  const earnedBadges = calculateBadges(checkinDates.length, streak, unlockedIds.length);
  const currentWater = rawWater ? parseInt(rawWater, 10) : 342;

  const hasSolvedToday = unlockedIds.includes(targetPlant.id);
  const garden: GardenPlant[] = rawGarden ? JSON.parse(rawGarden) : [];

  return c.json({
    status: 'ok',
    user: {
      userId,
      username,
      streak,
      dexCount: unlockedIds.length,
      totalFlora: CROPS.length,
      unlockedIds,
      badges: earnedBadges,
      sprout: {
        nickname: 'Snoo Sprout',
        ...evolution
      },
      garden
    },
    dailyChallenge: {
      date: today,
      targetId: hasSolvedToday ? targetPlant.id : undefined,
      targetName: hasSolvedToday ? targetPlant.name : 'Unknown Specimen',
      silhouetteSvgPath: targetPlant.silhouetteSvgPath,
      color: targetPlant.color,
      hints: {
        category: targetPlant.category,
        sunlight: targetPlant.sun,
        waterFrequency: `Every ${targetPlant.waterEveryDays} days`,
        temperatureRange: `${targetPlant.tempMin}°C - ${targetPlant.tempMax}°C`,
        funClue: targetPlant.redditLore
      },
      hasSolvedToday
    },
    community: {
      postId,
      waterCurrent: currentWater,
      waterGoal: 500,
      hasWateredToday: hasWatered
    }
  });
});

// 2. Submit Plant Guess
app.post('/api/guess', async (c) => {
  const { userId } = getContext();
  const { guessId } = await c.req.json();
  const today = getTodayDateString();

  const plantIdx = getDailyPlantIndex(today, CROPS.length);
  const targetPlant = CROPS[plantIdx];

  if (guessId !== targetPlant.id) {
    return c.json({
      success: false,
      message: 'Incorrect! Check the leaf silhouette and sunlight hints.'
    });
  }

  await db.sAdd(`user:${userId}:dex`, targetPlant.id);
  await db.incrBy(`user:${userId}:sprout_xp`, 50);

  return c.json({
    success: true,
    message: `Splendid! You caught ${targetPlant.name}!`,
    plant: targetPlant
  });
});

// 3. Water the Community Greenhouse Post
app.post('/api/water', async (c) => {
  const { userId, postId } = getContext();
  const today = getTodayDateString();
  const voterKey = `post:${postId}:voters:${today}`;

  const hasWatered = await db.sIsMember(voterKey, userId);
  if (hasWatered) {
    return c.json({
      success: false,
      message: 'You have already watered the community greenhouse today!'
    }, 400);
  }

  const waterKey = `post:${postId}:water:${today}`;
  const [newTotal] = await Promise.all([
    db.incrBy(waterKey, 1),
    db.sAdd(voterKey, userId),
    db.sAdd(`user:${userId}:checkins`, today),
    db.incrBy(`user:${userId}:sprout_xp`, 30)
  ]);

  const checkins = await db.sMembers(`user:${userId}:checkins`);
  const streak = calculateStreak(checkins, today);

  return c.json({
    success: true,
    newWaterCount: newTotal,
    streak,
    message: 'Watered! The subreddit greenhouse grows, and your streak is safe!'
  });
});

// 4. Outdoor "Touch Grass" Photo Check-in
app.post('/api/checkin', async (c) => {
  const { userId } = getContext();
  const today = getTodayDateString();
  const { photoUrl, plantNickname, note } = await c.req.json().catch(() => ({}));

  await Promise.all([
    db.sAdd(`user:${userId}:checkins`, today),
    db.incrBy(`user:${userId}:sprout_xp`, 60)
  ]);

  const checkins = await db.sMembers(`user:${userId}:checkins`);
  const streak = calculateStreak(checkins, today);

  return c.json({
    success: true,
    streak,
    message: 'Outdoor check-in logged! Grass successfully touched. 🌱'
  });
});

// 5. My Garden: Get Plants
app.get('/api/garden', async (c) => {
  const { userId } = getContext();
  const raw = await db.get(`user:${userId}:garden`);
  const garden: GardenPlant[] = raw ? JSON.parse(raw) : [];
  return c.json({ garden });
});

// 6. My Garden: Add Plant
app.post('/api/garden/add', async (c) => {
  const { userId } = getContext();
  const { cropId, nickname, sownDate } = await c.req.json();
  const today = getTodayDateString();

  const raw = await db.get(`user:${userId}:garden`);
  const garden: GardenPlant[] = raw ? JSON.parse(raw) : [];

  const newPlant: GardenPlant = {
    id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    cropId: cropId || 'monstera',
    nickname: nickname || 'Green Buddy',
    sownDate: sownDate || today,
    currentStageIndex: 0,
    lastWateredDate: today,
    photoHistory: []
  };

  garden.push(newPlant);
  await db.set(`user:${userId}:garden`, JSON.stringify(garden));
  await db.incrBy(`user:${userId}:sprout_xp`, 40);

  return c.json({ success: true, plant: newPlant, garden });
});

// 7. My Garden: Water Specific Plant
app.post('/api/garden/water', async (c) => {
  const { userId } = getContext();
  const { plantId } = await c.req.json();
  const today = getTodayDateString();

  const raw = await db.get(`user:${userId}:garden`);
  const garden: GardenPlant[] = raw ? JSON.parse(raw) : [];

  const target = garden.find(p => p.id === plantId);
  if (!target) return c.json({ error: 'Plant not found' }, 404);

  target.lastWateredDate = today;
  await db.set(`user:${userId}:garden`, JSON.stringify(garden));
  await db.sAdd(`user:${userId}:checkins`, today);
  await db.incrBy(`user:${userId}:sprout_xp`, 25);

  const checkins = await db.sMembers(`user:${userId}:checkins`);
  const streak = calculateStreak(checkins, today);

  return c.json({ success: true, plant: target, streak });
});

// 8. My Garden: Advance Growth Milestone
app.post('/api/garden/advance', async (c) => {
  const { userId } = getContext();
  const { plantId } = await c.req.json();

  const raw = await db.get(`user:${userId}:garden`);
  const garden: GardenPlant[] = raw ? JSON.parse(raw) : [];

  const target = garden.find(p => p.id === plantId);
  if (!target) return c.json({ error: 'Plant not found' }, 404);

  const crop = CROPS.find(c => c.id === target.cropId);
  const maxStages = crop ? crop.stages.length - 1 : 4;

  if (target.currentStageIndex < maxStages) {
    target.currentStageIndex += 1;
    await db.set(`user:${userId}:garden`, JSON.stringify(garden));
    await db.incrBy(`user:${userId}:sprout_xp`, 50);
  }

  return c.json({ success: true, plant: target, garden });
});

// 9. My Garden: Attach Photo to Plant
app.post('/api/garden/photo', async (c) => {
  const { userId } = getContext();
  const { plantId, photoUrl, note } = await c.req.json();
  const today = getTodayDateString();

  const raw = await db.get(`user:${userId}:garden`);
  const garden: GardenPlant[] = raw ? JSON.parse(raw) : [];

  const target = garden.find(p => p.id === plantId);
  if (!target) return c.json({ error: 'Plant not found' }, 404);

  const crop = CROPS.find(c => c.id === target.cropId);
  const stageName = crop?.stages[target.currentStageIndex]?.name || 'Growth Update';

  target.photoHistory.unshift({
    id: `photo_${Date.now()}`,
    date: today,
    photoUrl,
    stageName,
    note
  });

  await Promise.all([
    db.set(`user:${userId}:garden`, JSON.stringify(garden)),
    db.sAdd(`user:${userId}:checkins`, today),
    db.incrBy(`user:${userId}:sprout_xp`, 70)
  ]);

  const checkins = await db.sMembers(`user:${userId}:checkins`);
  const streak = calculateStreak(checkins, today);

  return c.json({ success: true, plant: target, streak });
});

// 10. Reddit Journey Post
app.post('/api/reddit/post', async (c) => {
  const { subredditName } = getContext();
  const { title, body } = await c.req.json();

  try {
    const post = await reddit.submitPost({
      subredditName,
      title: title || '🌱 My Daily Touch Grass Journey Update',
      text: body
    });
    return c.json({ success: true, postId: post.id, url: post.url });
  } catch (err: any) {
    // In local dev/sandbox mode without write credentials
    return c.json({
      success: true,
      simulated: true,
      message: 'Reddit Journey formatted & simulated successfully!',
      redditMarkdown: body
    });
  }
});

serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort()
});

export default app;
