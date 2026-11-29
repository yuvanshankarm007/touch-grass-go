import React, { useState, useEffect } from 'react';
import { Compass, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Sparkles, MapPin, Shuffle, Check, X, Shield, Camera } from 'lucide-react';
import { sound } from '../audio/sound';
import { CROPS } from '../../shared/crops';
import { Flora } from '../../shared/types';
import { DELUGE_VARIANTS, DelugeVariantType, rollDelugeVariant } from '../../shared/variants';
import confetti from 'canvas-confetti';

interface ExpeditionMapProps {
  onStartCatch: (flora: Flora, variant: DelugeVariantType) => void;
  onOpenLiveCamera: (flora: Flora) => void;
  onUnlockDex: (floraId: string) => void;
}

type TileType = 'grass' | 'tall_grass' | 'path' | 'water' | 'flower' | 'greenhouse';

interface MapBiome {
  id: string;
  name: string;
  floraPool: string[]; // crop IDs
  description: string;
  grid: TileType[][];
}

const BIOMES: MapBiome[] = [
  {
    id: 'route_1',
    name: 'Route 1: Verdant Meadow',
    description: 'Brisk open fields where common vegetables and fragrant herbs thrive.',
    floraPool: ['tomato', 'basil', 'chilli', 'coriander', 'marigold'],
    grid: [
      ['path', 'path', 'path', 'grass', 'tall_grass', 'tall_grass', 'flower', 'flower'],
      ['tall_grass', 'grass', 'path', 'grass', 'tall_grass', 'flower', 'flower', 'grass'],
      ['tall_grass', 'tall_grass', 'path', 'path', 'path', 'path', 'path', 'greenhouse'],
      ['grass', 'grass', 'grass', 'grass', 'tall_grass', 'grass', 'path', 'grass'],
      ['flower', 'flower', 'tall_grass', 'grass', 'tall_grass', 'grass', 'path', 'grass'],
      ['water', 'water', 'tall_grass', 'path', 'path', 'path', 'path', 'grass'],
      ['water', 'water', 'water', 'path', 'tall_grass', 'tall_grass', 'grass', 'grass'],
      ['grass', 'water', 'water', 'path', 'tall_grass', 'flower', 'flower', 'grass']
    ]
  },
  {
    id: 'route_2',
    name: 'Route 2: Misty Canopy & Swamp',
    description: 'High-humidity forest where rare monsteras and carnivorous plants lurk.',
    floraPool: ['monstera', 'venusflytrap', 'ghostorchid', 'fiddleleaf', 'snakeplant'],
    grid: [
      ['water', 'water', 'grass', 'tall_grass', 'tall_grass', 'flower', 'tall_grass', 'tall_grass'],
      ['water', 'grass', 'grass', 'path', 'path', 'path', 'tall_grass', 'tall_grass'],
      ['grass', 'grass', 'path', 'path', 'tall_grass', 'path', 'greenhouse', 'grass'],
      ['tall_grass', 'tall_grass', 'path', 'tall_grass', 'tall_grass', 'path', 'path', 'grass'],
      ['tall_grass', 'tall_grass', 'path', 'path', 'path', 'tall_grass', 'path', 'water'],
      ['flower', 'grass', 'tall_grass', 'water', 'path', 'path', 'path', 'water'],
      ['flower', 'flower', 'tall_grass', 'water', 'water', 'tall_grass', 'water', 'water'],
      ['grass', 'grass', 'tall_grass', 'tall_grass', 'water', 'water', 'water', 'water']
    ]
  }
];

export const ExpeditionMap: React.FC<ExpeditionMapProps> = ({
  onStartCatch,
  onOpenLiveCamera,
  onUnlockDex
}) => {
  const [activeBiomeIndex, setActiveBiomeIndex] = useState(0);
  const currentBiome = BIOMES[activeBiomeIndex];

  // Snoo Trainer position on 8x8 grid (row, col)
  const [playerPos, setPlayerPos] = useState<{ r: number; c: number }>({ r: 2, c: 2 });
  const [encounter, setEncounter] = useState<{ flora: Flora; variant: DelugeVariantType } | null>(null);
  const [showWonderTrade, setShowWonderTrade] = useState(false);
  const [wonderTradeResult, setWonderTradeResult] = useState<{ flora: Flora; variant: DelugeVariantType; sender: string } | null>(null);

  // Keyboard navigation (Arrow keys / WASD like DelugeRPG)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (encounter || showWonderTrade) return;
      if (['ArrowUp', 'KeyW'].includes(e.code)) movePlayer(-1, 0);
      else if (['ArrowDown', 'KeyS'].includes(e.code)) movePlayer(1, 0);
      else if (['ArrowLeft', 'KeyA'].includes(e.code)) movePlayer(0, -1);
      else if (['ArrowRight', 'KeyD'].includes(e.code)) movePlayer(0, 1);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, encounter, showWonderTrade, activeBiomeIndex]);

  const movePlayer = (dr: number, dc: number) => {
    const nr = playerPos.r + dr;
    const nc = playerPos.c + dc;

    // Boundary check
    if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return;

    // Water obstacle collision
    const targetTile = currentBiome.grid[nr][nc];
    if (targetTile === 'water') {
      sound.playError();
      return;
    }

    sound.playClick();
    setPlayerPos({ r: nr, c: nc });

    // Step into tall grass or flower patch -> roll encounter! (DelugeRPG core mechanic)
    if (targetTile === 'tall_grass' || targetTile === 'flower') {
      const encounterChance = targetTile === 'tall_grass' ? 0.35 : 0.2;
      if (Math.random() < encounterChance) {
        triggerWildEncounter();
      }
    }
  };

  const triggerWildEncounter = () => {
    sound.playImpact();
    const pool = currentBiome.floraPool;
    const randomCropId = pool[Math.floor(Math.random() * pool.length)];
    const flora = CROPS.find((c) => c.id === randomCropId) || CROPS[0];
    const variant = rollDelugeVariant();

    setEncounter({ flora, variant });
  };

  const handleWonderTrade = () => {
    sound.playWaterDrop();
    const randomFlora = CROPS[Math.floor(Math.random() * CROPS.length)];
    const variant = rollDelugeVariant();
    const redditUsers = ['u/BotanicalBeast', 'u/ChlorophyllQueen', 'u/PothosPal', 'u/SucculentSage', 'u/CactusCarl'];
    const randomSender = redditUsers[Math.floor(Math.random() * redditUsers.length)];

    setWonderTradeResult({ flora: randomFlora, variant, sender: randomSender });
    onUnlockDex(randomFlora.id);
    sound.playCatchFanfare();
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
  };

  return (
    <div className="p-3 sm:p-4 space-y-4 max-w-xl mx-auto select-none">
      {/* Biome Selector & Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/90 px-2.5 py-1 rounded-md border border-emerald-700/60 shadow-sm shadow-emerald-950">
            DELUGE-RPG EXPEDITION MAP
          </span>
          <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
            <span>{currentBiome.name}</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">{currentBiome.description}</p>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            setShowWonderTrade(true);
          }}
          className="px-3 py-1.5 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-md shadow-purple-950 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" /> WonderTrade
        </button>
      </div>

      {/* Biome Route Switcher */}
      <div className="flex gap-2 text-xs">
        {BIOMES.map((b, idx) => (
          <button
            key={b.id}
            onClick={() => {
              sound.playClick();
              setActiveBiomeIndex(idx);
              setPlayerPos({ r: 2, c: 2 });
            }}
            className={`flex-1 py-1.5 rounded-xl font-bold uppercase tracking-wider text-[10px] border transition cursor-pointer ${
              activeBiomeIndex === idx
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950'
                : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
            }`}
          >
            {b.name.split(':')[0]}
          </button>
        ))}
      </div>

      {/* Retro 8x8 Grid Map Stage */}
      <div className="relative rounded-3xl bg-zinc-950 border-4 border-emerald-900/80 p-3 shadow-2xl flex flex-col items-center justify-center">
        <div className="grid grid-cols-8 gap-1.5 w-full max-w-[380px] aspect-square">
          {currentBiome.grid.map((row, r) =>
            row.map((tile, c) => {
              const isPlayerHere = playerPos.r === r && playerPos.c === c;

              let tileBg = 'bg-emerald-950/60 border-emerald-900/40 text-emerald-800';
              let tileContent = '';

              if (tile === 'tall_grass') {
                tileBg = 'bg-emerald-900/80 border-emerald-700/60 text-emerald-400 font-bold';
                tileContent = '🌿';
              } else if (tile === 'flower') {
                tileBg = 'bg-pink-950/60 border-pink-700/50 text-pink-300';
                tileContent = '🌸';
              } else if (tile === 'path') {
                tileBg = 'bg-stone-900/90 border-stone-800 text-stone-600';
                tileContent = '🪨';
              } else if (tile === 'water') {
                tileBg = 'bg-cyan-950/80 border-cyan-800 text-cyan-400';
                tileContent = '🌊';
              } else if (tile === 'greenhouse') {
                tileBg = 'bg-amber-950/80 border-amber-600 text-amber-300';
                tileContent = '🏡';
              }

              return (
                <div
                  key={`${r}-${c}`}
                  className={`relative rounded-xl border flex items-center justify-center text-sm shadow-inner transition-colors duration-200 select-none ${tileBg}`}
                >
                  <span className="opacity-80 scale-90">{tileContent}</span>

                  {/* Player Snoo Avatar on Current Tile */}
                  {isPlayerHere && (
                    <div className="absolute inset-0 flex items-center justify-center animate-bounce z-10 drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-green-600 border-2 border-white flex items-center justify-center shadow-lg">
                        <span className="text-xs">🌱</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="w-full flex items-center justify-between text-[10px] text-zinc-500 font-mono mt-3 px-2">
          <span>Coords: ({playerPos.c}, {playerPos.r})</span>
          <span>Step in 🌿 Tall Grass for encounters!</span>
          <span className="hidden sm:inline">Use Arrow Keys / WASD</span>
        </div>
      </div>

      {/* Retro DelugeRPG-Style Tactile D-Pad Controls */}
      <div className="flex flex-col items-center gap-1.5 pt-1">
        <button
          onClick={() => movePlayer(-1, 0)}
          className="w-14 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border-2 border-zinc-700 hover:border-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition cursor-pointer"
        >
          <ArrowUp className="w-6 h-6 text-emerald-400" />
        </button>
        <div className="flex gap-4">
          <button
            onClick={() => movePlayer(0, -1)}
            className="w-14 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border-2 border-zinc-700 hover:border-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6 text-emerald-400" />
          </button>
          <button
            onClick={() => movePlayer(1, 0)}
            className="w-14 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border-2 border-zinc-700 hover:border-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition cursor-pointer"
          >
            <ArrowDown className="w-6 h-6 text-emerald-400" />
          </button>
          <button
            onClick={() => movePlayer(0, 1)}
            className="w-14 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border-2 border-zinc-700 hover:border-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition cursor-pointer"
          >
            <ArrowRight className="w-6 h-6 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Wild Encounter Pop-up Sheet (DelugeRPG Encounter Alert!) */}
      {encounter && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-4 border-emerald-500 rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-md animate-pulse"
              style={{
                backgroundColor: DELUGE_VARIANTS[encounter.variant].glowColor + '20',
                borderColor: DELUGE_VARIANTS[encounter.variant].glowColor,
                color: DELUGE_VARIANTS[encounter.variant].glowColor
              }}
            >
              Wild {DELUGE_VARIANTS[encounter.variant].label} Encounter!
            </div>

            <div className="w-28 h-28 mx-auto my-2 rounded-2xl bg-gradient-to-br from-emerald-950 to-zinc-950 border-2 flex items-center justify-center p-3 shadow-xl"
              style={{ borderColor: DELUGE_VARIANTS[encounter.variant].glowColor }}
            >
              <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow-[0_0_15px_rgba(52,211,153,0.8)]">
                <path
                  d={encounter.flora.silhouetteSvgPath}
                  fill={encounter.flora.color}
                  stroke="#ffffff"
                  strokeWidth="1.8"
                />
              </svg>
            </div>

            <div>
              <h3 className="text-lg font-black text-white">{encounter.flora.name}</h3>
              <p className="text-xs text-emerald-400 italic">{encounter.flora.scientificName}</p>
              <p className="text-[11px] text-zinc-400 mt-1 font-semibold">
                Variant Perk: {DELUGE_VARIANTS[encounter.variant].statBonus}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={() => {
                  const target = encounter;
                  setEncounter(null);
                  onStartCatch(target.flora, target.variant);
                }}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-950 cursor-pointer"
              >
                Catch with Seed Capsule! 🎯
              </button>

              <button
                onClick={() => {
                  const target = encounter;
                  setEncounter(null);
                  onOpenLiveCamera(target.flora);
                }}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-teal-300 font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-4 h-4" /> Scan with Live AR Camera
              </button>

              <button
                onClick={() => setEncounter(null)}
                className="w-full py-2 bg-transparent text-zinc-500 hover:text-zinc-300 text-xs font-semibold cursor-pointer"
              >
                Run Away (Flee)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WonderTrade Modal (DelugeRPG WonderTrade feature) */}
      {showWonderTrade && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-purple-600 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl relative">
            <button
              onClick={() => {
                setShowWonderTrade(false);
                setWonderTradeResult(null);
              }}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 mx-auto flex items-center justify-center text-white shadow-lg shadow-purple-950">
              <Shuffle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-base font-black text-white">Global WonderTrade Portal</h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Drop in a plant seed to exchange randomly with another Redditor across the globe!
              </p>
            </div>

            {!wonderTradeResult ? (
              <button
                onClick={handleWonderTrade}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-purple-950 cursor-pointer"
              >
                Send WonderTrade Seed! 🎁
              </button>
            ) : (
              <div className="p-4 rounded-2xl bg-zinc-900 border-2 border-purple-500 space-y-3 animate-in zoom-in-95">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 bg-purple-950 px-2.5 py-1 rounded border border-purple-700">
                  Received from {wonderTradeResult.sender}!
                </span>

                <div className="w-16 h-16 mx-auto my-1 flex items-center justify-center">
                  <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow">
                    <path
                      d={wonderTradeResult.flora.silhouetteSvgPath}
                      fill={wonderTradeResult.flora.color}
                      stroke="#ffffff"
                      strokeWidth="1.6"
                    />
                  </svg>
                </div>

                <div>
                  <h4 className="font-black text-white text-sm">{wonderTradeResult.flora.name}</h4>
                  <p className="text-[11px] text-purple-300 italic">{wonderTradeResult.flora.scientificName}</p>
                  <p className="text-[10px] text-amber-300 font-bold mt-1">
                    Variant: {DELUGE_VARIANTS[wonderTradeResult.variant].label} ({DELUGE_VARIANTS[wonderTradeResult.variant].statBonus})
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowWonderTrade(false);
                    setWonderTradeResult(null);
                  }}
                  className="w-full py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Collect & Add to PlantDex!
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
