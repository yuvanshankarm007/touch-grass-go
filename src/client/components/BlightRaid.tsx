import React, { useState } from 'react';
import { Skull, ShieldAlert, Droplets, Footprints, Flame, Sparkles, Trophy } from 'lucide-react';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface BlightRaidProps {
  metersWalked: number;
  username: string;
}

export const BlightRaid: React.FC<BlightRaidProps> = ({ metersWalked, username }) => {
  const [bossHp, setBossHp] = useState(38400);
  const maxHp = 50000;
  const [recentAttacks, setRecentAttacks] = useState<string[]>([
    'u/ChlorophyllQueen dealt 450 damage via a 450m outdoor stride!',
    'u/BotanicalBeast sprayed 2 water droplets for 500 splash damage!',
    'u/SucculentSage dealt 300 damage with root pruning!'
  ]);
  const [defeated, setDefeated] = useState(false);

  const handleWalkAttack = () => {
    sound.playImpact();
    const damage = Math.min(1000, Math.max(150, Math.round(metersWalked * 0.4)));
    applyDamage(damage, `You stomped Kudzu roots with ${metersWalked}m traveled (${damage} DMG)!`);
  };

  const handleSprayAttack = () => {
    sound.playWaterDrop();
    const damage = 250;
    applyDamage(damage, `You sprayed concentrated organic neem oil (${damage} DMG)!`);
  };

  const applyDamage = (amount: number, logMsg: string) => {
    const nextHp = Math.max(0, bossHp - amount);
    setBossHp(nextHp);
    setRecentAttacks([logMsg, ...recentAttacks.slice(0, 3)]);

    if (nextHp === 0 && !defeated) {
      setDefeated(true);
      sound.playCatchFanfare();
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
    }
  };

  const hpPercent = Math.round((bossHp / maxHp) * 100);

  return (
    <div className="p-4 rounded-3xl bg-zinc-950 border-2 border-rose-900/80 shadow-2xl space-y-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[9px] font-black uppercase tracking-widest text-rose-400 bg-rose-950 px-2.5 py-0.5 rounded-full border border-rose-700 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> WEEKLY CO-OP RAID BOSS
          </span>
          <h3 className="text-base font-black text-white mt-1">Kudzu the Overgrower</h3>
          <p className="text-xs text-zinc-400">Invasive vine choking the Subreddit Canopy! Team up to defeat it.</p>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-rose-950/80 border border-rose-500/80 flex items-center justify-center text-2xl animate-pulse shadow-lg shadow-rose-950">
          👾
        </div>
      </div>

      {/* Boss Health Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono font-bold">
          <span className="text-rose-400">BOSS HEALTH: {bossHp.toLocaleString()} / {maxHp.toLocaleString()} HP</span>
          <span className="text-white">{hpPercent}%</span>
        </div>
        <div className="w-full h-3 bg-zinc-900 rounded-full overflow-hidden border border-rose-950 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 rounded-full transition-all duration-300"
            style={{ width: `${hpPercent}%` }}
          />
        </div>
      </div>

      {/* Attack Buttons */}
      {!defeated ? (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleWalkAttack}
            className="p-3 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg flex flex-col items-center gap-1 cursor-pointer transition active:scale-95"
          >
            <div className="flex items-center gap-1">
              <Footprints className="w-4 h-4" />
              <span>Walk Stride Strike</span>
            </div>
            <span className="text-[9px] font-mono opacity-80">Deals ~{Math.round(metersWalked * 0.4)} DMG</span>
          </button>

          <button
            onClick={handleSprayAttack}
            className="p-3 bg-gradient-to-r from-cyan-700 to-blue-700 hover:from-cyan-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg flex flex-col items-center gap-1 cursor-pointer transition active:scale-95"
          >
            <div className="flex items-center gap-1">
              <Droplets className="w-4 h-4" />
              <span>Neem Oil Spray</span>
            </div>
            <span className="text-[9px] font-mono opacity-80">Deals 250 DMG</span>
          </button>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950 to-emerald-950 border-2 border-amber-400 text-center space-y-1.5 shadow-xl animate-in zoom-in-95">
          <Trophy className="w-8 h-8 text-amber-400 mx-auto" />
          <h4 className="text-sm font-black text-white">KUDZU HAS BEEN OVERCOME!</h4>
          <p className="text-xs text-amber-200">
            The Subreddit Canopy has bloomed into the Cosmic Yggdrasil. All explorers receive the "Blight Conqueror" badge!
          </p>
        </div>
      )}

      {/* Live Raid Log Ticker */}
      <div className="space-y-1 border-t border-zinc-800 pt-2">
        <span className="text-[9px] font-black uppercase text-zinc-500 tracking-wider">Live Raid Ticker</span>
        {recentAttacks.map((log, idx) => (
          <div key={idx} className="text-[10px] text-zinc-300 font-mono truncate flex items-center gap-1.5">
            <Flame className="w-3 h-3 text-rose-500 shrink-0" />
            <span>{log}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
