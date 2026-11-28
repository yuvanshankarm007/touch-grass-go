import React, { useState } from 'react';
import { CROPS } from '../../shared/crops';
import { Flora } from '../../shared/types';
import { HoloCard } from './HoloCard';
import { Sun, Droplets, Thermometer, ShieldAlert, X, Sparkles, Sprout } from 'lucide-react';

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

  return (
    <div className="p-3 sm:p-4 space-y-4 max-w-2xl mx-auto select-none">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/90 px-2.5 py-1 rounded-md border border-emerald-700/60 shadow-sm shadow-emerald-950">
            BOTANICAL POKÉDEX
          </span>
          <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
            <span>PlantDex Collection</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
              {unlockedIds.length} / {CROPS.length} Discovered
            </span>
          </h2>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider text-[10px] whitespace-nowrap transition cursor-pointer ${
              categoryFilter === cat
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-900 border border-emerald-400'
                : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of 3D Tilt Holographic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filteredCrops.map((crop) => (
          <HoloCard
            key={crop.id}
            crop={crop}
            isUnlocked={unlockedIds.includes(crop.id)}
            onClick={() => setSelectedCrop(crop)}
          />
        ))}
      </div>

      {/* Modal Details View */}
      {selectedCrop && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-emerald-700/80 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedCrop(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header info */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-950 to-zinc-950 border border-emerald-600 flex items-center justify-center p-3 shadow-lg shadow-emerald-950/60">
                <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow-md">
                  <path
                    d={selectedCrop.silhouetteSvgPath}
                    fill={unlockedIds.includes(selectedCrop.id) ? selectedCrop.color : '#04170d'}
                    stroke={unlockedIds.includes(selectedCrop.id) ? '#ecfdf5' : '#10b981'}
                    strokeWidth="1.6"
                  />
                </svg>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300">
                  {selectedCrop.rarity} • {selectedCrop.category}
                </span>
                <h3 className="text-lg font-black text-white mt-1">{selectedCrop.name}</h3>
                <p className="text-xs text-emerald-400 italic">{selectedCrop.scientificName}</p>
              </div>
            </div>

            {/* Lore */}
            <div className="mt-4 p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 text-xs text-emerald-200">
              <p className="italic leading-relaxed">"{selectedCrop.redditLore}"</p>
            </div>

            {/* Botanical requirements */}
            <div className="mt-4 space-y-2 text-xs">
              <h4 className="font-black text-zinc-400 uppercase tracking-widest text-[10px]">
                Care Specifications (crops.json)
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-center gap-2.5">
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-zinc-500 font-semibold uppercase">Sunlight</div>
                    <div className="font-bold text-white text-[11px]">{selectedCrop.sun}</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-center gap-2.5">
                  <Droplets className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-zinc-500 font-semibold uppercase">Watering</div>
                    <div className="font-bold text-white text-[11px]">Every {selectedCrop.waterEveryDays} days</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-center gap-2.5">
                  <Thermometer className="w-4 h-4 text-rose-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-zinc-500 font-semibold uppercase">Optimal Temp</div>
                    <div className="font-bold text-white text-[11px]">{selectedCrop.tempMin}°C - {selectedCrop.tempMax}°C</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-zinc-500 font-semibold uppercase">Days to Harvest</div>
                    <div className="font-bold text-white text-[11px]">{selectedCrop.daysToHarvest} days</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Growth Stages */}
            {selectedCrop.stages && selectedCrop.stages.length > 0 && (
              <div className="mt-4 text-xs">
                <h4 className="font-black text-zinc-400 uppercase tracking-widest text-[10px] mb-2">
                  Growth Milestones
                </h4>
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {selectedCrop.stages.map((stg, i) => (
                    <div key={i} className="px-3 py-2 rounded-xl bg-emerald-950/60 border border-emerald-800/80 whitespace-nowrap text-center">
                      <div className="text-[10px] text-emerald-400 font-black">{Math.round(stg.at * 100)}%</div>
                      <div className="text-zinc-200 font-semibold text-[11px]">{stg.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Plant Doctor Diagnostics */}
            {selectedCrop.problems && selectedCrop.problems.length > 0 && (
              <div className="mt-4 text-xs">
                <h4 className="font-black text-zinc-400 uppercase tracking-widest text-[10px] mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-400" /> Plant Doctor Diagnostics
                </h4>
                <div className="space-y-2">
                  {selectedCrop.problems.map((prob, i) => (
                    <div key={i} className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px]">
                      <div className="text-amber-300 font-bold">⚠️ {prob.sign}</div>
                      <div className="text-zinc-300 mt-1 leading-relaxed">{prob.action}</div>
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
