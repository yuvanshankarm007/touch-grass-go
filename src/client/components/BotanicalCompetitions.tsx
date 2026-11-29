import React, { useState } from 'react';
import { Trophy, Clock, Award, Flame, Footprints, Droplets, Sparkles, ChevronRight, ShieldCheck } from 'lucide-react';
import { BotanicalCompetition } from '../../shared/types';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface BotanicalCompetitionsProps {
  competitions: BotanicalCompetition[];
  username: string;
}

export const BotanicalCompetitions: React.FC<BotanicalCompetitionsProps> = ({
  competitions,
  username
}) => {
  const [activeCompId, setActiveCompId] = useState(competitions[0]?.id || 'comp-1');
  const activeComp = competitions.find((c) => c.id === activeCompId) || competitions[0];

  const handleClaimReward = (compTitle: string) => {
    sound.playCatchFanfare();
    confetti({ particleCount: 80, spread: 80, origin: { y: 0.5 } });
    alert(`🏆 Congratulations! You claimed the "${activeComp.rewardBadge}" and +${activeComp.rewardXp} Sprout XP!`);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-base font-black text-white flex items-center gap-2">
          <span>Expedition Tournaments & Raids</span>
          <span className="text-[10px] font-black uppercase bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full border border-amber-600 flex items-center gap-1">
            <Trophy className="w-3 h-3 text-amber-400" /> Season 1
          </span>
        </h3>
        <p className="text-xs text-zinc-400">Compete with Redditors for exclusive subreddit flairs & trophies</p>
      </div>

      {/* Competition Selector Tabs */}
      <div className="grid grid-cols-3 gap-2">
        {competitions.map((comp) => {
          const isSelected = comp.id === activeCompId;

          let categoryIcon = <Footprints className="w-4 h-4 text-emerald-400" />;
          if (comp.category === 'variant_hunt') categoryIcon = <Sparkles className="w-4 h-4 text-purple-400" />;
          if (comp.category === 'watering') categoryIcon = <Droplets className="w-4 h-4 text-cyan-400" />;

          return (
            <button
              key={comp.id}
              onClick={() => {
                sound.playClick();
                setActiveCompId(comp.id);
              }}
              className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-950/70 border-amber-400 shadow-lg shadow-amber-950/60'
                  : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700 text-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                {categoryIcon}
                <span className="text-[9px] font-mono text-zinc-400">{comp.endsInHours}h left</span>
              </div>
              <div className="text-[11px] font-black text-white truncate leading-tight">{comp.title}</div>
            </button>
          );
        })}
      </div>

      {/* Active Tournament Detail Card */}
      {activeComp && (
        <div className="p-4 rounded-3xl bg-zinc-900/90 border-2 border-amber-500/60 shadow-2xl space-y-4">
          {/* Tournament Overview */}
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[9px] font-black uppercase tracking-widest text-amber-400 bg-amber-950 px-2 py-0.5 rounded-full border border-amber-700">
                ACTIVE TOURNAMENT
              </span>
              <h4 className="text-base font-black text-white mt-1">{activeComp.title}</h4>
              <p className="text-xs text-zinc-300 mt-0.5 font-medium">{activeComp.description}</p>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] uppercase font-bold text-zinc-400 flex items-center gap-1 justify-end">
                <Clock className="w-3 h-3 text-amber-400" /> Ends in:
              </div>
              <div className="text-xs font-mono font-black text-amber-300">{activeComp.endsInHours} hours</div>
            </div>
          </div>

          {/* Reward Flair Banner */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-950/90 via-zinc-950 to-amber-950/90 border border-amber-500/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-900/80 border border-amber-400 flex items-center justify-center text-xl shadow">
                🏆
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-amber-300">Top 3 Rank Reward</div>
                <div className="text-xs font-black text-white">{activeComp.rewardBadge}</div>
                <div className="text-[10px] text-zinc-400">+{activeComp.rewardXp} Sprout XP bonus</div>
              </div>
            </div>

            <button
              onClick={() => handleClaimReward(activeComp.title)}
              className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow cursor-pointer transition active:scale-95"
            >
              Claim Flair
            </button>
          </div>

          {/* Live Leaderboard */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-zinc-400 px-1">
              <span>EXPLORER STANDINGS</span>
              <span>{activeComp.targetMetric.toUpperCase()}</span>
            </div>

            <div className="space-y-1.5">
              {activeComp.leaderboard.map((entry) => {
                const isMe = entry.username === username || entry.isCurrentUser;

                let rankBadge = `${entry.rank}`;
                let rankColor = 'text-zinc-400 bg-zinc-900 border-zinc-700';
                if (entry.rank === 1) {
                  rankBadge = '🥇';
                  rankColor = 'text-amber-300 bg-amber-950/80 border-amber-500 shadow-md shadow-amber-950';
                } else if (entry.rank === 2) {
                  rankBadge = '🥈';
                  rankColor = 'text-zinc-200 bg-zinc-800 border-zinc-500';
                } else if (entry.rank === 3) {
                  rankBadge = '🥉';
                  rankColor = 'text-orange-300 bg-orange-950/80 border-orange-600';
                }

                return (
                  <div
                    key={entry.rank}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between transition ${
                      isMe
                        ? 'bg-emerald-950/80 border-emerald-400 shadow-lg shadow-emerald-950'
                        : 'bg-zinc-950/70 border-zinc-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-xl border flex items-center justify-center font-bold text-xs ${rankColor}`}
                      >
                        {rankBadge}
                      </div>
                      <div>
                        <span className={`text-xs font-black ${isMe ? 'text-emerald-300' : 'text-white'}`}>
                          {entry.username} {isMe ? '(You)' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="font-mono text-xs font-black text-white">
                      {entry.score} <span className="text-[10px] text-zinc-400 font-normal">{entry.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
