import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { createServer, getServerPort, context, reddit } from '@devvit/web/server';
import { db } from './redis';
import { CROPS } from '../shared/crops';
import { getDailyPlantIndex, getTodayDateString } from '../shared/seed';
import { calculateStreak, calculateBadges, getSproutEvolution } from '../shared/garden';

const app = new Hono();

// Helper to extract Reddit context
function getContext(): { userId: string; username: string; postId: string } {
  try {
    return {
      userId: context.userId || 'demo_user',
      username: (context as any).username || 'Redditor',
      postId: context.postId || 'post_greenhouse_main'
    };
  } catch (e) {
    return {
      userId: 'demo_user_007',
      username: 'NatureLover',
      postId: 'post_greenhouse_main'
    };
  }
}

// 1. Initial State for Webview Client
app.get('/api/init', async (c) => {
  const { userId, username, postId } = getContext();
  const today = getTodayDateString();

  const plantIdx = getDailyPlantIndex(today, CROPS.length);
  const targetPlant = CROPS[plantIdx];

  const [unlockedIds, checkinDates, rawWater, hasWatered] = await Promise.all([
    db.sMembers(`user:${userId}:dex`),
    db.sMembers(`user:${userId}:checkins`),
    db.get(`post:${postId}:water:${today}`),
    db.sIsMember(`post:${postId}:voters:${today}`, userId)
  ]);

  const streak = calculateStreak(checkinDates, today);
  const rawXp = await db.get(`user:${userId}:sprout_xp`);
  const currentXp = rawXp ? parseInt(rawXp, 10) : 150; // starts with a friendly sprout
  const evolution = getSproutEvolution(currentXp);
  const earnedBadges = calculateBadges(checkinDates.length, streak, unlockedIds.length);
  const currentWater = rawWater ? parseInt(rawWater, 10) : 342; // lively initial demo seed

  const hasSolvedToday = unlockedIds.includes(targetPlant.id);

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
      }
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

  // Register catch in Redis Dex
  await db.sAdd(`user:${userId}:dex`, targetPlant.id);
  // Award XP to sprout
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

// 4. Manual Outdoor "Touch Grass" Check-in
app.post('/api/checkin', async (c) => {
  const { userId } = getContext();
  const today = getTodayDateString();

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

// 5. Full PlantDex Catalog List
app.get('/api/dex', async (c) => {
  const { userId } = getContext();
  const unlockedIds = await db.sMembers(`user:${userId}:dex`);

  return c.json({
    crops: CROPS.map(c => ({
      ...c,
      isUnlocked: unlockedIds.includes(c.id)
    }))
  });
});

// 6. Moderator Menu Action: Spawn an Interactive Post
app.post('/internal/menu/post-create', async (c) => {
  const { subredditName } = context;
  if (!subredditName) {
    return c.json({ error: 'Subreddit name missing' }, 400);
  }

  const post = await reddit.submitCustomPost({
    subredditName,
    title: '🌿 Touch Grass GO: Daily PlantDex & Community Greenhouse',
    entry: 'default'
  });

  return c.json({ success: true, postId: post.id });
});

// Serve Hono on Devvit server environment
serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort()
});

export default app;
