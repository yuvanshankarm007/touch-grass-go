import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Footprints, ShieldCheck, Award, Heart } from 'lucide-react';
import { sound } from '../audio/sound';

interface SnooSproutProps {
  sprout: {
    nickname: string;
    level: number;
    form: string;
    nextLevelXp: number;
    progressPercent: number;
  };
  badges: string[];
  streak: number;
  onCheckinSuccess: (newStreak: number) => void;
}

export const SnooSprout: React.FC<SnooSproutProps> = ({
  sprout,
  badges,
  streak,
  onCheckinSuccess
}) => {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getSproutEmoji = (form: string) => {
    switch (form) {
      case 'Subreddit Blossom':
        return '🌸';
      case 'Bud':
        return '🌷';
      case 'Seedling':
        return '🌿';
      case 'Sprout':
        return '🌱';
      default:
        return '🌰';
    }
  };

  const handleOutdoorCheckin = async () => {
    if (isSubmitting || isCheckedIn) return;
    setIsSubmitting(true);
    sound.playCatchFanfare();

    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();

      if (data.success) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#10b981', '#f59e0b']
        });
        setIsCheckedIn(true);
        onCheckinSuccess(data.streak);
      }
    } catch (e) {
      console.error('Error logging checkin:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-4 max-w-lg mx-auto">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
          Your Botanical Companion
        </span>
        <h2 className="text-lg font-bold text-white mt-1 flex items-center gap-1.5">
          <span>{sprout.nickname}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-300 font-normal">
            Lvl {sprout.level}
          </span>
        </h2>
        <p className="text-xs text-zinc-400">
          Evolves as you identify wild plants and physically log real outdoor check-ins.
        </p>
      </div>

      {/* Companion Card */}
      <div className="rounded-2xl bg-gradient-to-b from-emerald-950/50 via-zinc-950 to-zinc-950 border border-emerald-800/40 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute w-36 h-36 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

        {/* Animated Sprout Avatar */}
        <div className="relative text-7xl my-3 animate-float glow-sprout">
          {getSproutEmoji(sprout.form)}
        </div>

        <div className="text-sm font-bold text-white mt-1">{sprout.form} Stage</div>
        <p className="text-xs text-emerald-400/80">Evolving companion wearing Reddit antenna</p>

        {/* Level XP Bar */}
        <div className="w-full mt-4 max-w-xs">
          <div className="flex justify-between text-xs text-zinc-400 mb-1">
            <span className="text-[11px] font-medium text-emerald-300">Level {sprout.level}</span>
            <span className="text-[11px]">{sprout.nextLevelXp} XP to Level {sprout.level + 1}</span>
          </div>
          <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-emerald-900/40 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
              style={{ width: `${sprout.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Real World Action: Touch Grass Button */}
      <div className="pt-1">
        {!isCheckedIn ? (
          <button
            onClick={handleOutdoorCheckin}
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 transition cursor-pointer"
          >
            <Footprints className="w-5 h-5 text-emerald-200" />
            <span>I Went Outside & Touched Grass Today!</span>
          </button>
        ) : (
          <div className="w-full py-3 rounded-xl bg-emerald-950/60 border border-emerald-600/60 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Outdoor check-in confirmed! Sprout gained +60 XP.</span>
          </div>
        )}
      </div>

      {/* Earned Badges */}
      <div className="space-y-2 pt-2">
        <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-amber-400" /> Earned Badges
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {badges.map((badge, idx) => (
            <span
              key={idx}
              className="text-xs px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 font-medium flex items-center gap-1"
            >
              <span>{badge}</span>
            </span>
          ))}
          {badges.length === 0 && (
            <p className="text-xs text-zinc-500 italic">No badges earned yet. Go touch grass!</p>
          )}
        </div>
      </div>
    </div>
  );
};
