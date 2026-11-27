import React from 'react';
import { Flame, BookOpen, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { sound } from '../audio/sound';

interface HeaderProps {
  username: string;
  streak: number;
  dexCount: number;
  totalFlora: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onQuickCheckin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  streak,
  dexCount,
  totalFlora,
  soundEnabled,
  onToggleSound,
  onQuickCheckin
}) => {
  return (
    <header className="border-b border-emerald-900/40 bg-emerald-950/40 backdrop-blur px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center shadow-lg shadow-emerald-900/50">
          <span className="text-lg">🌱</span>
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
            TOUCH GRASS <span className="text-emerald-400 font-black text-xs px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800">GO</span>
          </h1>
          <p className="text-[10px] text-emerald-300/70">The Reddit PlantDex</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Streak Badge */}
        <div 
          onClick={onQuickCheckin}
          title="Click to log real outdoor check-in"
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold cursor-pointer hover:border-amber-400 transition"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
          <span>{streak}d Streak</span>
        </div>

        {/* PlantDex Progress */}
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-900/30 border border-emerald-700/40 text-emerald-300 text-xs font-medium">
          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span>{dexCount}/{totalFlora}</span>
        </div>

        {/* Sound Toggle */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleSound();
          }}
          className="p-1.5 rounded-lg bg-emerald-900/30 border border-emerald-800/50 text-emerald-300 hover:text-white transition"
          title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500" />}
        </button>
      </div>
    </header>
  );
};
