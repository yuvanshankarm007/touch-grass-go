import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { devvit } from '@devvit/start/vite';
import { CROPS } from './src/shared/crops';
import { getDailyPlantIndex, getTodayDateString } from './src/shared/seed';
import { calculateStreak, calculateBadges, getSproutEvolution } from './src/shared/garden';
import { GardenPlant } from './src/shared/types';
import { buildWeatherFromOpenMeteo, getFallbackWeather } from './src/shared/weatherParser';

function devApiPlugin(): Plugin {
  const unlockedIds = new Set<string>();
  const checkinDates = new Set<string>();
  let waterCount = 342;
  let hasWateredToday = false;
  let sproutXp = 150;
  const communitySpottings: any[] = [];
  const communityVoters = new Map<string, Set<string>>();
  const chatMessagesByChannel = new Map<string, any[]>();
  const joinedClubIds = new Set<string>(['club-1']);

  // Initial starter garden plants (pre-seeded so it's not empty!)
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
          photoUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23062817"/><circle cx="200" cy="150" r="80" fill="%2310b981" opacity="0.4"/><path d="M200,60 C130,60 100,140 100,210 C170,240 240,240 300,210 C300,140 270,60 200,60 Z" fill="%2310b981"/></svg>',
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
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            try {
              const { guessId } = JSON.parse(body || '{}');
              if (guessId === targetPlant.id) {
                unlockedIds.add(targetPlant.id);
                sproutXp += 50;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({
                  success: true,
                  message: `Splendid! You caught ${targetPlant.name}!`,
                  plant: targetPlant
                }));
              } else {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({
                  success: false,
                  message: 'Incorrect! Check the leaf silhouette and sunlight hints.'
                }));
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
          res.end(JSON.stringify({
            success: true,
            newWaterCount: waterCount,
            streak,
            message: 'Watered! The subreddit greenhouse grows, and your streak is safe!'
          }));
          return;
        }

        if (req.url === '/api/garden' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ garden }));
          return;
        }

        if (req.url === '/api/garden/add' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { cropId, nickname, sownDate } = JSON.parse(body || '{}');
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
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, plant: newPlant, garden }));
          });
          return;
        }

        if (req.url === '/api/garden/water' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { plantId } = JSON.parse(body || '{}');
            const plant = garden.find(p => p.id === plantId);
            if (plant) {
              plant.lastWateredDate = today;
              checkinDates.add(today);
              sproutXp += 25;
            }
            const streak = calculateStreak(Array.from(checkinDates), today);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, plant, streak }));
          });
          return;
        }

        if (req.url === '/api/garden/advance' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { plantId } = JSON.parse(body || '{}');
            const plant = garden.find(p => p.id === plantId);
            if (plant) {
              const crop = CROPS.find(c => c.id === plant.cropId);
              const maxStages = crop ? crop.stages.length - 1 : 4;
              if (plant.currentStageIndex < maxStages) {
                plant.currentStageIndex += 1;
                sproutXp += 50;
              }
            }
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, plant, garden }));
          });
          return;
        }

        if (req.url === '/api/garden/photo' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { plantId, photoUrl, note } = JSON.parse(body || '{}');
            const plant = garden.find(p => p.id === plantId);
            if (plant) {
              const crop = CROPS.find(c => c.id === plant.cropId);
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
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, plant, streak }));
          });
          return;
        }

        if (req.url === '/api/reddit/post' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { title, body: postBody } = JSON.parse(body || '{}');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              success: true,
              simulated: true,
              message: 'Journey update posted to Reddit!',
              redditMarkdown: postBody
            }));
          });
          return;
        }

        if (req.url === '/api/dex' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            crops: CROPS.map(c => ({
              ...c,
              isUnlocked: unlockedIds.has(c.id)
            }))
          }));
          return;
        }

        if (req.url.startsWith('/api/weather') && req.method === 'GET') {
          const parsedUrl = new URL(req.url, 'http://127.0.0.1');
          const lat = Number(parsedUrl.searchParams.get('lat'));
          const lng = Number(parsedUrl.searchParams.get('lng'));
          res.setHeader('Content-Type', 'application/json');

          if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            res.end(JSON.stringify({ success: true, source: 'fallback', weather: getFallbackWeather() }));
            return;
          }

          fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code`, {
            signal: AbortSignal.timeout(4000)
          })
            .then(r => {
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              return r.json();
            })
            .then(data => {
              res.end(JSON.stringify({ success: true, source: 'open-meteo', weather: buildWeatherFromOpenMeteo(data) }));
            })
            .catch(() => {
              res.end(JSON.stringify({ success: true, source: 'fallback', weather: getFallbackWeather() }));
            });
          return;
        }

        if (req.url === '/api/spottings' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, spottings: communitySpottings }));
          return;
        }

        if (req.url === '/api/spottings/post' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const data = JSON.parse(body || '{}');
            const newSpotting = {
              id: `spot-${Date.now()}`,
              userId: 'dev_trainer_007',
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
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, spotting: newSpotting }));
          });
          return;
        }

        if (req.url === '/api/spottings/vote' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { spottingId } = JSON.parse(body || '{}');
            const target = communitySpottings.find(s => s.id === spottingId);
            const voters = communityVoters.get(spottingId) || new Set<string>();
            const hasVoted = voters.has('dev_trainer_007');
            if (hasVoted) voters.delete('dev_trainer_007');
            else voters.add('dev_trainer_007');
            communityVoters.set(spottingId, voters);
            if (target) {
              target.upvotes = Math.max(0, target.upvotes + (hasVoted ? -1 : 1));
            }
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, spotting: target || null, hasUpvoted: !hasVoted }));
          });
          return;
        }

        if (req.url.startsWith('/api/chat/messages') && req.method === 'GET') {
          const parsedUrl = new URL(req.url, 'http://127.0.0.1');
          const channelId = parsedUrl.searchParams.get('channelId') || 'global';
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, messages: chatMessagesByChannel.get(channelId) || [] }));
          return;
        }

        if (req.url === '/api/chat/send' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { channelId, text } = JSON.parse(body || '{}');
            const ch = channelId || 'global';
            const msg = {
              id: `msg-${Date.now()}`,
              channelId: ch,
              userId: 'dev_trainer_007',
              username: 'NatureLover',
              text: String(text || '').trim(),
              createdAt: new Date().toISOString()
            };
            const list = chatMessagesByChannel.get(ch) || [];
            list.push(msg);
            chatMessagesByChannel.set(ch, list);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, message: msg }));
          });
          return;
        }

        if (req.url === '/api/groups' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, groups: [] }));
          return;
        }

        if (req.url === '/api/groups/join' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => { body += chunk; });
          req.on('end', () => {
            const { clubId } = JSON.parse(body || '{}');
            if (clubId) joinedClubIds.add(clubId);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, clubId, isMember: true }));
          });
          return;
        }

        if (req.url === '/api/competitions' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, activeCompetitionsCount: 3 }));
          return;
        }

        next();
      });
    }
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
      isBuild && devvit({
        client: {
          build: {
            chunkSizeWarningLimit: 2000,
          },
        },
      }),
    ].filter(Boolean),
  };
});
