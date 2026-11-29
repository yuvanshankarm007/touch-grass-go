import React, { useState } from 'react';
import { Sparkles, Dna, ArrowRight, CheckCircle2, RotateCcw, AlertCircle, Info } from 'lucide-react';
import { CROPS } from '../../shared/crops';
import { Flora, GardenPlant } from '../../shared/types';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface GreenhouseAlchemistProps {
  unlockedIds: string[];
  onAddHybridToGarden: (plant: GardenPlant) => void;
}

interface HybridCultivar {
  name: string;
  scientificName: string;
  parentAName: string;
  parentBName: string;
  color: string;
  traits: string[];
  rarity: 'Rare' | 'Legendary';
  perk: string;
}

export const GreenhouseAlchemist: React.FC<GreenhouseAlchemistProps> = ({
  unlockedIds,
  onAddHybridToGarden
}) => {
  const availableFlora = CROPS.filter((c) => unlockedIds.includes(c.id));
  const fallbackList = availableFlora.length >= 2 ? availableFlora : CROPS.slice(0, 4);

  const [parentAId, setParentAId] = useState(fallbackList[0].id);
  const [parentBId, setParentBId] = useState(fallbackList[1].id);
  const [isBreeding, setIsBreeding] = useState(false);
  const [hybridResult, setHybridResult] = useState<HybridCultivar | null>(null);

  const parentA = CROPS.find((c) => c.id === parentAId) || CROPS[0];
  const parentB = CROPS.find((c) => c.id === parentBId) || CROPS[1];

  const handleCrossPollinate = () => {
    setIsBreeding(true);
    sound.playThrow();

    setTimeout(() => {
      sound.playCatchFanfare();
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });

      // Generate hybrid name & blended traits
      const hybridName = `${parentA.name.split(' ')[0]} ${parentB.name.split(' ').slice(-1)[0]} Hybrid`;
      const scientificName = `${parentA.scientificName.split(' ')[0]} × ${parentB.scientificName.split(' ')[1] || 'hybridus'}`;

      const hybrid: HybridCultivar = {
        name: hybridName,
        scientificName,
        parentAName: parentA.name,
        parentBName: parentB.name,
        color: Math.random() > 0.5 ? parentA.color : parentB.color,
        traits: [
          `Dominant Trait: ${parentA.category} Photoperiod Resistance`,
          `Recessive Trait: ${parentB.sun} Tolerance`,
          'Blended Cell Wall Pigmentation'
        ],
        rarity: 'Legendary',
        perk: '+100% Growth Speed & Immune to Drought'
      };

      setHybridResult(hybrid);
      setIsBreeding(false);

      // Add to garden
      const newPlant: GardenPlant = {
        id: `hybrid-${Date.now()}`,
        cropId: parentA.id,
        nickname: `✨ ${hybridName}`,
        sownDate: new Date().toISOString().split('T')[0],
        currentStageIndex: 1,
        lastWateredDate: new Date().toISOString().split('T')[0],
        photoHistory: [],
        variant: 'Variegated'
      };
      onAddHybridToGarden(newPlant);
    }, 1500);
  };

  return (
    <div className="p-4 rounded-3xl bg-zinc-950 border-2 border-emerald-900/60 shadow-2xl space-y-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-700">
            BOTANICAL GENETICS LAB
          </span>
          <h3 className="text-lg font-black text-white mt-1 flex items-center gap-2">
            <span>The Greenhouse Alchemist</span>
          </h3>
          <p className="text-xs text-zinc-400">Cross-pollinate discovered flora to breed mythical hybrid cultivars</p>
        </div>
        <Dna className="w-6 h-6 text-emerald-400 animate-pulse" />
      </div>

      {/* Parent Selectors */}
      <div className="grid grid-cols-2 gap-3">
        {/* Parent A */}
        <div className="p-3 rounded-2xl bg-zinc-900 border border-emerald-900/80 space-y-2">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
            Pollen Donor (Parent A)
          </label>
          <select
            value={parentAId}
            onChange={(e) => setParentAId(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white text-xs font-bold rounded-xl p-2 focus:border-emerald-500 outline-none"
          >
            {fallbackList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.category})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2 pt-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-700 p-1 flex items-center justify-center">
              <svg viewBox="0 0 100 110" className="w-full h-full">
                <path d={parentA.silhouetteSvgPath} fill={parentA.color} stroke="#ffffff" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="text-[10px] text-zinc-300 font-medium truncate">
              {parentA.sun} • Water {parentA.waterEveryDays}d
            </div>
          </div>
        </div>

        {/* Parent B */}
        <div className="p-3 rounded-2xl bg-zinc-900 border border-emerald-900/80 space-y-2">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
            Seed Receptor (Parent B)
          </label>
          <select
            value={parentBId}
            onChange={(e) => setParentBId(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white text-xs font-bold rounded-xl p-2 focus:border-emerald-500 outline-none"
          >
            {fallbackList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.category})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2 pt-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-700 p-1 flex items-center justify-center">
              <svg viewBox="0 0 100 110" className="w-full h-full">
                <path d={parentB.silhouetteSvgPath} fill={parentB.color} stroke="#ffffff" strokeWidth="1.5" />
              </svg>
            </div>
            <div className="text-[10px] text-zinc-300 font-medium truncate">
              {parentB.sun} • Water {parentB.waterEveryDays}d
            </div>
          </div>
        </div>
      </div>

      {/* Mendelian Punnett Square Visualization */}
      <div className="p-3 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[10px] uppercase font-bold text-zinc-400">Punnett Square Probabilities</span>
          <span className="text-[10px] font-mono text-emerald-400 font-bold">Mendel Genotype: Aa × Bb</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
          <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-200">
            <div className="font-bold">AB (56.25%)</div>
            <div className="text-[9px] opacity-80 truncate">Dominant Variegation + Drought Immune</div>
          </div>
          <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300">
            <div className="font-bold">Ab (18.75%)</div>
            <div className="text-[9px] opacity-80 truncate">Split-Leaf Morphology Only</div>
          </div>
          <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300">
            <div className="font-bold">aB (18.75%)</div>
            <div className="text-[9px] opacity-80 truncate">Succulent Tissue Retention</div>
          </div>
          <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-700/60 text-purple-200">
            <div className="font-bold">ab (6.25%)</div>
            <div className="text-[9px] opacity-80 truncate">Bioluminescent Shadow Glow!</div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handleCrossPollinate}
        disabled={isBreeding}
        className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
      >
        <Sparkles className="w-4 h-4" />
        <span>{isBreeding ? 'Synthesizing Genetic Pollen...' : 'CROSS-POLLINATE & INCUBATE HYBRID'}</span>
      </button>

      {/* Result Modal */}
      {hybridResult && (
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950 to-zinc-900 border-2 border-emerald-400 shadow-2xl space-y-2 animate-in zoom-in-95">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-amber-300 bg-amber-950 px-2 py-0.5 rounded-full border border-amber-600">
              NEW CULTIVAR BRED!
            </span>
            <span className="text-xs font-mono text-zinc-400">{hybridResult.rarity}</span>
          </div>

          <h4 className="text-base font-black text-white">{hybridResult.name}</h4>
          <p className="text-xs text-emerald-300 italic">{hybridResult.scientificName}</p>

          <div className="space-y-1 text-xs text-zinc-300 pt-1">
            {hybridResult.traits.map((t, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t}</span>
              </div>
            ))}
          </div>

          <div className="p-2 rounded-xl bg-black/60 border border-emerald-800 text-[10px] font-mono text-emerald-300 mt-2">
            Perk: {hybridResult.perk}
          </div>
        </div>
      )}
    </div>
  );
};
