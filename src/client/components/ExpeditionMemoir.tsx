import React, { useState } from 'react';
import { Footprints, Sparkles, Droplets, Share2, Heart, Award, Check, X, Calendar, MapPin } from 'lucide-react';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface ExpeditionMemoirProps {
  metersWalked: number;
  streak: number;
  dexCount: number;
  plantsCaughtToday: string[];
  username: string;
  onClose: () => void;
}

export const ExpeditionMemoir: React.FC<ExpeditionMemoirProps> = ({
  metersWalked,
  streak,
  dexCount,
  plantsCaughtToday,
  username,
  onClose
}) => {
  const [selectedMood, setSelectedMood] = useState<'peaceful' | 'energetic' | 'mindful' | 'triumphant'>('peaceful');
  const [copied, setCopied] = useState(false);

  const moods = [
    { id: 'peaceful', label: 'Peaceful', icon: '🌿' },
    { id: 'energetic', label: 'Energetic', icon: '⚡' },
    { id: 'mindful', label: 'Mindful', icon: '🧘' },
    { id: 'triumphant', label: 'Triumphant', icon: '🏆' }
  ];

  const estimatedSteps = Math.round(metersWalked * 1.35);
  const estimatedCalories = Math.round(metersWalked * 0.045);
  const petalsPlanted = Math.round(metersWalked * 0.8);

  const handleCopyReddit = () => {
    sound.playClick();
    const moodIcon = moods.find((m) => m.id === selectedMood)?.icon || '🌿';
    const text = `
🌱 **TOUCH GRASS GO • DAILY EXPEDITION LOOKBACK**
* **Distance Traveled**: ${(metersWalked / 1000).toFixed(2)} km (${estimatedSteps.toLocaleString()} steps • ${petalsPlanted} flower petals planted)
* **Outdoor Streak**: 🔥 ${streak} Days
* **Mood**: ${moodIcon} ${selectedMood.toUpperCase()}
* **Expedition Highlights**: Discovered ${plantsCaughtToday.length > 0 ? plantsCaughtToday.join(', ') : 'Wild Flora'}
* **Subreddit Community**: Contributed water to the 500-drop Snoo Blossom (r/TouchGrassDev)
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    sound.playCatchFanfare();
    confetti({ particleCount: 60, spread: 60 });
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 select-none overflow-y-auto">
      <div className="bg-zinc-950 border-2 border-emerald-500 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-700">
              PIKMIN-STYLE MEMOIR
            </span>
            <h3 className="text-base font-black text-white mt-1">Evening Expedition Lookback</h3>
            <p className="text-xs text-zinc-400">Reflect on today's physical journey touching grass</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded-2xl bg-zinc-900 border border-emerald-900 text-center">
            <div className="text-[9px] uppercase font-bold text-zinc-400">Traveled</div>
            <div className="text-sm font-black text-white font-mono mt-0.5">{metersWalked}m</div>
            <div className="text-[8px] text-emerald-400">~{estimatedSteps} steps</div>
          </div>

          <div className="p-2.5 rounded-2xl bg-zinc-900 border border-emerald-900 text-center">
            <div className="text-[9px] uppercase font-bold text-zinc-400">Petals Planted</div>
            <div className="text-sm font-black text-emerald-400 font-mono mt-0.5">🌸 {petalsPlanted}</div>
            <div className="text-[8px] text-zinc-400">Street Trails</div>
          </div>

          <div className="p-2.5 rounded-2xl bg-zinc-900 border border-emerald-900 text-center">
            <div className="text-[9px] uppercase font-bold text-zinc-400">Streak</div>
            <div className="text-sm font-black text-amber-400 font-mono mt-0.5">🔥 {streak}d</div>
            <div className="text-[8px] text-zinc-400">Daily Habit</div>
          </div>
        </div>

        {/* Mood Selector (James Clear Habit Loop Bookend) */}
        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-zinc-400 block px-1">
            How did touching grass feel today?
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {moods.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedMood(m.id as any);
                }}
                className={`p-2 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  selectedMood === m.id
                    ? 'bg-emerald-950 border-emerald-400 text-emerald-300 shadow-lg'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                <span className="text-lg">{m.icon}</span>
                <span className="text-[9px] font-bold">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Botanical Highlights */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/80 to-zinc-900 border border-emerald-800 text-xs text-zinc-300 space-y-1">
          <div className="text-[10px] font-bold uppercase text-emerald-400">Today's Achievements</div>
          <div className="text-[11px] font-medium leading-relaxed">
            • Incubated spores by walking {metersWalked} meters outdoors.
          </div>
          <div className="text-[11px] font-medium leading-relaxed">
            • Watered communal canopy toward the 500-drop Snoo Blossom.
          </div>
          <div className="text-[11px] font-medium leading-relaxed">
            • Painted glowing footstep flower trails across local streets.
          </div>
        </div>

        {/* Action Button: Share to Reddit */}
        <button
          onClick={handleCopyReddit}
          className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
        >
          {copied ? <Check className="w-4 h-4 text-white" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? 'Copied Reddit Lookback!' : 'Share Memoir to Reddit'}</span>
        </button>
      </div>
    </div>
  );
};
