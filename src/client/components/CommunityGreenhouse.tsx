import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Droplets, Users, Award, Sparkles, CheckCircle2 } from 'lucide-react';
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
          particleCount: 80,
          spread: 70,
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
          SUBREDDIT LIVING BIOME
        </span>
        <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
          <span>The Snoo Blossom Canopy</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 border border-cyan-700 text-cyan-300 font-bold">
            CO-OP GYM
          </span>
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Every Redditor can contribute 1 droplet daily. Watch the simulated living terrarium canopy grow!
        </p>
      </div>

      {/* Living Interactive Terrarium Canvas */}
      <div className="relative">
        <LivingTerrarium
          waterCurrent={currentWater}
          waterGoal={waterGoal}
          isWatering={isWatering}
        />

        {/* Live Overlay Metrics */}
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-cyan-800/60 flex items-center gap-1.5 text-xs text-cyan-300 font-bold">
          <Droplets className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
          <span>{currentWater} / {waterGoal} Droplets</span>
        </div>

        <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-cyan-800/60 text-xs text-cyan-300 font-black">
          {percentage}%
        </div>
      </div>

      {/* Action Button */}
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

      {/* Milestone Rewards */}
      <div className="p-4 rounded-2xl bg-zinc-950 border border-emerald-900/40 text-xs space-y-2.5 shadow-lg">
        <div className="font-black text-zinc-300 flex items-center gap-2 text-[11px] uppercase tracking-wider">
          <Award className="w-4 h-4 text-amber-400" /> Subreddit Milestone Rewards
        </div>
        <ul className="space-y-1.5 text-zinc-400 text-[11px]">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>At <strong>500 Droplets</strong>: The tree flowers into the legendary Pink Snoo Blossom!</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Unlocks exclusive subreddit flair: <strong>"Certified Grass Toucher"</strong></span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Double Shiny encounter chances in tomorrow's wild encounter!</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
