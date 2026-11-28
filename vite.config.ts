import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { devvit } from '@devvit/start/vite';
import { CROPS } from './src/shared/crops';
import { getDailyPlantIndex, getTodayDateString } from './src/shared/seed';
import { calculateStreak, calculateBadges, getSproutEvolution } from './src/shared/garden';

function devApiPlugin(): Plugin {
  const unlockedIds = new Set<string>();
  const checkinDates = new Set<string>();
  let waterCount = 342;
  let hasWateredToday = false;
  let sproutXp = 150;

  return {
    name: 'dev-api-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();

        const today = getTodayDateString();
        const plantIdx = getDailyPlantIndex(today, CROPS.length);
        const targetPlant = CROPS[plantIdx];

        if (req.url === '/api/init' && req.method === 'GET') {
          const streak = calculateStreak(Array.from(checkinDates), today);
          const evolution = getSproutEvolution(sproutXp);
          const badges = calculateBadges(checkinDates.size, streak, unlockedIds.size);
          const hasSolved = unlockedIds.has(targetPlant.id);

          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              status: 'ok',
              user: {
                userId: 'dev_trainer_007',
                username: 'NatureLover',
                streak,
                dexCount: unlockedIds.size,
                totalFlora: CROPS.length,
                unlockedIds: Array.from(unlockedIds),
                badges,
                sprout: {
                  nickname: 'Snoo Sprout',
                  ...evolution,
                },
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
                  funClue: targetPlant.redditLore,
                },
                hasSolvedToday: hasSolved,
              },
              community: {
                postId: 'local_dev_post',
                waterCurrent: waterCount,
                waterGoal: 500,
                hasWateredToday,
              },
            })
          );
          return;
        }

        if (req.url === '/api/guess' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const { guessId } = JSON.parse(body || '{}');
              if (guessId === targetPlant.id) {
                unlockedIds.add(targetPlant.id);
                sproutXp += 50;
                res.setHeader('Content-Type', 'application/json');
                res.end(
                  JSON.stringify({
                    success: true,
                    message: `Splendid! You caught ${targetPlant.name}!`,
                    plant: targetPlant,
                  })
                );
              } else {
                res.setHeader('Content-Type', 'application/json');
                res.end(
                  JSON.stringify({
                    success: false,
                    message: 'Incorrect! Check the leaf silhouette and sunlight hints.',
                  })
                );
              }
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Invalid body' }));
            }
          });
          return;
        }

        if (req.url === '/api/water' && req.method === 'POST') {
          waterCount += 1;
          hasWateredToday = true;
          checkinDates.add(today);
          sproutXp += 30;
          const streak = calculateStreak(Array.from(checkinDates), today);

          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              success: true,
              newWaterCount: waterCount,
              streak,
              message: 'Watered! The subreddit greenhouse grows, and your streak is safe!',
            })
          );
          return;
        }

        if (req.url === '/api/checkin' && req.method === 'POST') {
          checkinDates.add(today);
          sproutXp += 60;
          const streak = calculateStreak(Array.from(checkinDates), today);

          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              success: true,
              streak,
              message: 'Outdoor check-in logged! Grass successfully touched. 🌱',
            })
          );
          return;
        }

        if (req.url === '/api/dex' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              crops: CROPS.map((c) => ({
                ...c,
                isUnlocked: unlockedIds.has(c.id),
              })),
            })
          );
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';

  return {
    root: isBuild ? undefined : 'src/client',
    plugins: [
      devApiPlugin(),
      tailwindcss(),
      react(),
      isBuild &&
        devvit({
          client: {
            build: {
              chunkSizeWarningLimit: 2000,
            },
          },
        }),
    ].filter(Boolean),
  };
});
