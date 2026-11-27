import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Droplets, Users, Award, Sparkles, CheckCircle2 } from 'lucide-react';
import { sound } from '../audio/sound';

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
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#06b6d4', '#3b82f6', '#10b981']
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
    <div className="p-4 space-y-4 max-w-lg mx-auto">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/60">
          Subreddit Communal Greenhouse
        </span>
        <h2 className="text-lg font-bold text-white mt-1 flex items-center gap-1.5">
          <span>The Snoo Blossom Canopy</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-300 font-normal">
            Co-op Goal
          </span>
        </h2>
        <p className="text-xs text-zinc-400">
          Every Redditor can drop 1 watering token per day. Reach 500 water to trigger the daily community bloom!
        </p>
      </div>

      {/* Greenhouse Visual Stage */}
      <div className="rounded-2xl bg-gradient-to-b from-cyan-950/40 via-emerald-950/30 to-zinc-950/90 border border-cyan-900/40 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute w-40 h-40 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        {/* Big Tree / Greenhouse Mascot */}
        <div className="text-6xl my-2 animate-float">
          {percentage >= 100 ? '🌺' : percentage >= 60 ? '🌳' : '🌱'}
        </div>

        <h3 className="text-sm font-bold text-white mt-2">
          {percentage >= 100 ? 'The Canopy Has Bloomed!' : 'Growing Subreddit Forest'}
        </h3>
        <p className="text-xs text-cyan-300/80 mt-0.5">
          {percentage >= 100 
            ? 'Milestone achieved! All contributors unlocked bonus seeds.'
            : `${waterGoal - currentWater} more water droplets needed today`}
        </p>

        {/* Progress Bar */}
        <div className="w-full mt-4">
          <div className="flex justify-between text-xs text-zinc-400 mb-1.5 font-medium">
            <span className="flex items-center gap-1 text-cyan-300">
              <Droplets className="w-3.5 h-3.5" /> {currentWater} Droplets
            </span>
            <span>{percentage}%</span>
          </div>
          <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-cyan-900/50 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 rounded-full transition-all duration-700 shadow-sm shadow-cyan-400/50"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2">
        {!localWatered ? (
          <button
            onClick={handleWater}
            disabled={isWatering}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/80 transition transform active:scale-98 cursor-pointer"
          >
            <Droplets className="w-5 h-5 text-cyan-200 fill-cyan-200" />
            <span>Water the Community Garden (+1 Streak)</span>
          </button>
        ) : (
          <div className="w-full py-3 rounded-xl bg-cyan-950/50 border border-cyan-700/60 text-cyan-300 font-semibold text-xs flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>You watered this post today! Streak +1 confirmed.</span>
          </div>
        )}
      </div>

      {/* Community Perks Card */}
      <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs space-y-2">
        <div className="font-semibold text-zinc-300 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
          <Award className="w-4 h-4 text-amber-400" /> Subreddit Community Rewards
        </div>
        <ul className="space-y-1 text-zinc-400 text-[11px]">
          <li className="flex items-center gap-1.5">
            <span className="text-emerald-400">✔</span> Unlocks special post flair: "Certified Grass Toucher"
          </li>
          <li className="flex items-center gap-1.5">
            <span className="text-emerald-400">✔</span> Increases wild Shiny plant encounter chances tomorrow by 2x
          </li>
        </ul>
      </div>
    </div>
  );
};
