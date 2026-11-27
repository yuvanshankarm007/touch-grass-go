import React, { useState } from 'react';
import { CROPS } from '../../shared/crops';
import { Flora, FloraRarity } from '../../shared/types';
import { Lock, Sun, Droplets, Thermometer, ShieldAlert, X, Sparkles } from 'lucide-react';
import { sound } from '../audio/sound';

interface PlantDexGridProps {
  unlockedIds: string[];
}

export const PlantDexGrid: React.FC<PlantDexGridProps> = ({ unlockedIds }) => {
  const [selectedCrop, setSelectedCrop] = useState<Flora | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = ['All', 'Houseplant', 'Vegetable', 'Herb', 'Succulent', 'Carnivorous', 'Exotic'];

  const filteredCrops = CROPS.filter((c) => {
    if (categoryFilter === 'All') return true;
    return c.category === categoryFilter;
  });

  const getRarityBadge = (rarity: FloraRarity) => {
    switch (rarity) {
      case 'Legendary':
        return 'bg-purple-950/80 text-purple-300 border-purple-600';
      case 'Rare':
        return 'bg-amber-950/80 text-amber-300 border-amber-600';
      case 'Uncommon':
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-700';
      default:
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-800';
    }
  };

  return (
    <div className="p-4 space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
            <span>PlantDex Collection</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 font-normal">
              {unlockedIds.length} / {CROPS.length} Discovered
            </span>
          </h2>
          <p className="text-xs text-zinc-400">Identify daily wild plants or log outdoor check-ins to unlock entries.</p>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              sound.playClick();
              setCategoryFilter(cat);
            }}
            className={`px-3 py-1 rounded-full whitespace-nowrap transition cursor-pointer ${
              categoryFilter === cat
                ? 'bg-emerald-600 text-white font-semibold shadow-sm shadow-emerald-900'
                : 'bg-emerald-950/40 text-emerald-300/80 hover:bg-emerald-900/40 border border-emerald-900/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filteredCrops.map((crop) => {
          const isCaught = unlockedIds.includes(crop.id);
          return (
            <div
              key={crop.id}
              onClick={() => {
                sound.playClick();
                setSelectedCrop(crop);
              }}
              className={`relative rounded-2xl p-3.5 border transition cursor-pointer flex flex-col items-center justify-between text-center overflow-hidden min-h-[160px] ${
                isCaught
                  ? 'bg-gradient-to-b from-emerald-950/60 to-zinc-950/80 border-emerald-800/60 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-950/50'
                  : 'bg-zinc-950/60 border-zinc-900 opacity-60 hover:opacity-80'
              }`}
            >
              {/* Rarity Tag */}
              <div className="w-full flex items-center justify-between text-[10px]">
                <span className={`px-1.5 py-0.5 rounded border font-semibold ${getRarityBadge(crop.rarity)}`}>
                  {crop.rarity}
                </span>
                <span className="text-zinc-500 font-mono">#{crop.id.slice(0, 3).toUpperCase()}</span>
              </div>

              {/* Silhouette / Plant Art */}
              <div className="w-16 h-16 my-2 flex items-center justify-center">
                {isCaught ? (
                  <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow-md">
                    <path
                      d={crop.silhouetteSvgPath}
                      fill={crop.color}
                      stroke="#ecfdf5"
                      strokeWidth="1.2"
                    />
                  </svg>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600">
                    <Lock className="w-6 h-6 mb-1" />
                    <span className="text-[10px]">Locked</span>
                  </div>
                )}
              </div>

              {/* Name & Classification */}
              <div className="w-full">
                <div className="text-xs font-bold text-white truncate">
                  {isCaught ? crop.name : '???'}
                </div>
                <div className="text-[10px] text-zinc-400 italic truncate">
                  {isCaught ? crop.scientificName : 'Undiscovered'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Details View */}
      {selectedCrop && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-emerald-800/80 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 relative shadow-2xl">
            <button
              onClick={() => setSelectedCrop(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header info */}
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-emerald-950/80 border border-emerald-800 flex items-center justify-center p-2">
                <svg viewBox="0 0 100 110" className="w-full h-full">
                  <path
                    d={selectedCrop.silhouetteSvgPath}
                    fill={unlockedIds.includes(selectedCrop.id) ? selectedCrop.color : '#04170d'}
                    stroke={unlockedIds.includes(selectedCrop.id) ? '#ecfdf5' : '#10b981'}
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
              <div>
                <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${getRarityBadge(selectedCrop.rarity)}`}>
                  {selectedCrop.rarity} • {selectedCrop.category}
                </span>
                <h3 className="text-base font-bold text-white mt-1">{selectedCrop.name}</h3>
                <p className="text-xs text-emerald-400 italic">{selectedCrop.scientificName}</p>
              </div>
            </div>

            {/* Lore */}
            <div className="mt-4 p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/60 text-xs text-emerald-200">
              <p className="italic">"{selectedCrop.redditLore}"</p>
            </div>

            {/* Growing requirements from crops.json */}
            <div className="mt-4 space-y-2 text-xs">
              <h4 className="font-bold text-zinc-300 uppercase tracking-wider text-[10px]">Botanical Requirements (crops.json)</h4>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-400" />
                  <div>
                    <div className="text-[10px] text-zinc-400">Sunlight</div>
                    <div className="font-medium text-white">{selectedCrop.sun}</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-cyan-400" />
                  <div>
                    <div className="text-[10px] text-zinc-400">Watering</div>
                    <div className="font-medium text-white">Every {selectedCrop.waterEveryDays} days</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-rose-400" />
                  <div>
                    <div className="text-[10px] text-zinc-400">Optimal Temp</div>
                    <div className="font-medium text-white">{selectedCrop.tempMin}°C - {selectedCrop.tempMax}°C</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="text-[10px] text-zinc-400">Harvest / Mature</div>
                    <div className="font-medium text-white">{selectedCrop.daysToHarvest} days</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Growth Stages */}
            {selectedCrop.stages && selectedCrop.stages.length > 0 && (
              <div className="mt-4 text-xs">
                <h4 className="font-bold text-zinc-300 uppercase tracking-wider text-[10px] mb-2">Milestone Stages</h4>
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {selectedCrop.stages.map((stg, i) => (
                    <div key={i} className="px-2.5 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-900/60 whitespace-nowrap text-center">
                      <div className="text-[10px] text-emerald-400 font-semibold">{Math.round(stg.at * 100)}%</div>
                      <div className="text-zinc-200 font-medium text-[11px]">{stg.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Common Problems & Fixes */}
            {selectedCrop.problems && selectedCrop.problems.length > 0 && (
              <div className="mt-4 text-xs">
                <h4 className="font-bold text-zinc-300 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Plant Doctor Diagnostic
                </h4>
                <div className="space-y-1.5">
                  {selectedCrop.problems.map((prob, i) => (
                    <div key={i} className="p-2 rounded-lg bg-zinc-900/90 border border-zinc-800 text-[11px]">
                      <div className="text-amber-300 font-semibold">⚠️ {prob.sign}</div>
                      <div className="text-zinc-300 mt-0.5">{prob.action}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
