import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Droplets, Trophy, Award, Flame, CheckCircle2, Crown, Sparkles } from 'lucide-react';
import { sound } from '../audio/sound';
import { LivingTerrarium } from './LivingTerrarium';

interface CommunityGreenhouseProps {
  waterCurrent: number;
  waterGoal: number;
  hasWateredToday: boolean;
  onWaterSuccess: (newTotal: number) => void;
}

export const CommunityGreenhouse: React.FC<CommunityGreenhouseProps> = ({
  waterCurrent,
  waterGoal,
  hasWateredToday,
  onWaterSuccess
}) => {
  const [isWatering, setIsWatering] = useState(false);
  const [localWatered, setLocalWatered] = useState(hasWateredToday);
  const [currentWater, setCurrentWater] = useState(waterCurrent);

  const percentage = Math.min(100, Math.round((currentWater / waterGoal) * 100));

  // Subreddit Top Grass Touchers (Redis sorted set simulation / live state)
  const leaderboard = [
    { rank: 1, user: 'u/FernLover42', streak: 48, title: 'Grandmaster Botanist', badge: '🥇' },
    { rank: 2, user: 'u/PlantWhisperer', streak: 36, title: 'Greenhouse Champion', badge: '🥈' },
    { rank: 3, user: 'u/CactusKing', streak: 29, title: 'Desert Ranger', badge: '🥉' },
    { rank: 4, user: 'u/SnooFlora', streak: 21, title: 'Outdoor Ranger', badge: '🌿' },
    { rank: 5, user: 'u/NatureLover (You)', streak: 7, title: 'Certified Grass Toucher', badge: '⭐' }
  ];

  const handleWater = async () => {
    if (localWatered || isWatering) return;
    setIsWatering(true);
    sound.playWaterDrop();

    try {
      const res = await fetch('/api/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      if (data.success) {
        confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#3b82f6', '#10b981', '#ec4899']
        });
        setCurrentWater(data.newWaterCount);
        setLocalWatered(true);
        onWaterSuccess(data.newWaterCount);
      }
    } catch (e) {
      console.error('Error watering greenhouse:', e);
    } finally {
      setIsWatering(false);
    }
  };

  return (
    <div className="p-3 sm:p-4 space-y-4 max-w-lg mx-auto select-none">
      <div>
        <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 bg-cyan-950/90 px-2.5 py-1 rounded-md border border-cyan-700/60 shadow-sm shadow-cyan-950">
          CO-OP GYM • LIVING BIOME
        </span>
        <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
          <span>The Snoo Blossom Canopy</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-700 text-cyan-300 font-bold">
            r/houseplants
          </span>
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Contribute 1 daily droplet. When the subreddit hits 500, the tree enters full bloom!
        </p>
      </div>

      {/* Living Terrarium Simulation Canvas */}
      <div className="relative">
        <LivingTerrarium
          waterCurrent={currentWater}
          waterGoal={waterGoal}
          isWatering={isWatering}
        />

        {/* Live Overlay Metrics */}
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-cyan-800/60 flex items-center gap-1.5 text-xs text-cyan-300 font-bold">
          <Droplets className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
          <span>{currentWater} / {waterGoal} Droplets</span>
        </div>

        <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-cyan-800/60 text-xs text-cyan-300 font-black">
          {percentage}% Bloom
        </div>
      </div>

      {/* Water Action Button */}
      <div className="pt-1">
        {!localWatered ? (
          <button
            onClick={handleWater}
            disabled={isWatering}
            className="w-full py-4 bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-black text-sm uppercase tracking-wider rounded-2xl flex items-center justify-center gap-2.5 shadow-xl shadow-cyan-950/90 transition transform active:scale-98 cursor-pointer"
          >
            <Droplets className="w-5 h-5 text-cyan-200 fill-cyan-200 animate-bounce" />
            <span>Water Community Canopy (+1 Streak)</span>
          </button>
        ) : (
          <div className="w-full py-3.5 rounded-2xl bg-cyan-950/60 border border-cyan-600/70 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>You showered the canopy today! Streak safely logged.</span>
          </div>
        )}
      </div>

      {/* Subreddit Streak Leaderboard (Redis Sorted Set Pattern) */}
      <div className="p-4 rounded-3xl bg-zinc-950 border-2 border-emerald-900/50 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-white text-xs uppercase tracking-wider flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" /> Top Subreddit Grass Touchers
          </h3>
          <span className="text-[10px] text-zinc-500 font-mono uppercase">Streak Ranks</span>
        </div>

        <div className="space-y-1.5">
          {leaderboard.map((item) => (
            <div
              key={item.rank}
              className={`p-2.5 rounded-2xl flex items-center justify-between text-xs border ${
                item.rank === 1
                  ? 'bg-amber-950/30 border-amber-600/60 text-amber-200 font-bold'
                  : item.rank === 5
                  ? 'bg-emerald-950/40 border-emerald-600/60 text-emerald-300 font-bold'
                  : 'bg-zinc-900/70 border-zinc-800 text-zinc-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-sm">{item.badge}</span>
                <div>
                  <div className="text-white text-xs font-bold leading-tight">{item.user}</div>
                  <div className="text-[10px] text-zinc-400">{item.title}</div>
                </div>
              </div>

              <div className="flex items-center gap-1 font-mono font-bold text-amber-400">
                <Flame className="w-3.5 h-3.5 fill-amber-400" />
                <span>{item.streak}d</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
