import React from 'react';
import { Flame, BookOpen, Volume2, VolumeX, Camera, Globe } from 'lucide-react';
import { sound } from '../audio/sound';
import { LanguageCode, SUPPORTED_LANGUAGES, useI18n } from '../i18n/I18nContext';

interface HeaderProps {
  username: string;
  streak: number;
  dexCount: number;
  totalFlora: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenLiveCamera: () => void;
  onQuickCheckin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  streak,
  dexCount,
  totalFlora,
  soundEnabled,
  onToggleSound,
  onOpenLiveCamera,
  onQuickCheckin
}) => {
  const { lang, setLang, t } = useI18n();

  return (
    <header className="border-b border-emerald-900/50 bg-emerald-950/70 backdrop-blur-xl px-3.5 py-3 flex items-center justify-between z-30 sticky top-0">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-green-700 flex items-center justify-center shadow-lg shadow-emerald-950">
          <span className="text-base">🌱</span>
        </div>
        <div>
          <h1 className="font-black text-sm tracking-tight text-white flex items-center gap-1.5">
            TOUCH GRASS <span className="text-emerald-400 font-black text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-700">GO</span>
          </h1>
          <p className="text-[10px] text-emerald-400/80 font-medium">{t('subtitle')}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Live AR Camera Scanner Button */}
        <button
          onClick={() => {
            sound.playImpact();
            onOpenLiveCamera();
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-md shadow-emerald-950 hover:from-emerald-500 hover:to-teal-500 transition cursor-pointer"
          title="Open live camera to scan plants"
        >
          <Camera className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('arScan')}</span>
        </button>

        {/* Streak Badge */}
        <div 
          onClick={onQuickCheckin}
          title="Click to view outdoor streak"
          className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold cursor-pointer hover:border-amber-400 transition"
        >
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-pulse" />
          <span>{streak}d</span>
        </div>

        {/* PlantDex Progress */}
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-emerald-900/40 border border-emerald-700/50 text-emerald-300 text-xs font-bold">
          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span>{dexCount}/{totalFlora}</span>
        </div>

        {/* Language Switcher */}
        <label
          className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-zinc-900 border border-emerald-800/70 text-emerald-300 text-[11px] font-black cursor-pointer hover:border-emerald-500 transition"
          title="Switch language"
        >
          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => {
              sound.playClick();
              setLang(e.target.value as LanguageCode);
            }}
            className="bg-transparent text-emerald-200 font-black text-[11px] uppercase outline-none cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-zinc-950 text-white">
                {l.shortLabel} • {l.nativeName}
              </option>
            ))}
          </select>
        </label>

        {/* Sound Toggle */}
        <button
          onClick={() => {
            sound.playClick();
            onToggleSound();
          }}
          className="p-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white transition cursor-pointer"
          title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500" />}
        </button>
      </div>
    </header>
  );
};
