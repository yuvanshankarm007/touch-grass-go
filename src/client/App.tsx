import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { EncounterStage } from './components/EncounterStage';
import { PlantDexGrid } from './components/PlantDexGrid';
import { CommunityGreenhouse } from './components/CommunityGreenhouse';
import { SnooSprout } from './components/SnooSprout';
import { sound } from './audio/sound';
import { Sparkles, BookOpen, Droplets, Heart } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'encounter' | 'dex' | 'greenhouse' | 'sprout'>('encounter');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const [gameState, setGameState] = useState<any>(null);

  useEffect(() => {
    async function loadGame() {
      try {
        const res = await fetch('/api/init');
        const data = await res.json();
        setGameState(data);
      } catch (e) {
        console.error('Failed to load game state:', e);
      } finally {
        setLoading(false);
      }
    }
    loadGame();
  }, []);

  const handleToggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const handleSolved = (plantId: string) => {
    if (!gameState) return;
    setGameState((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        dexCount: prev.user.dexCount + (prev.user.unlockedIds.includes(plantId) ? 0 : 1),
        unlockedIds: Array.from(new Set([...prev.user.unlockedIds, plantId]))
      },
      dailyChallenge: {
        ...prev.dailyChallenge,
        hasSolvedToday: true
      }
    }));
  };

  const handleWaterSuccess = (newTotal: number) => {
    if (!gameState) return;
    setGameState((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        streak: prev.user.streak + 1
      },
      community: {
        ...prev.community,
        waterCurrent: newTotal,
        hasWateredToday: true
      }
    }));
  };

  const handleCheckinSuccess = (newStreak: number) => {
    if (!gameState) return;
    setGameState((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        streak: newStreak
      }
    }));
  };

  if (loading || !gameState) {
    return (
      <div className="min-h-screen bg-[#06130b] flex flex-col items-center justify-center text-emerald-400 gap-3">
        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
        <span className="text-xs font-black tracking-widest uppercase">Sprouting World...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06130b] text-zinc-100 flex flex-col max-w-2xl mx-auto shadow-2xl relative pb-20">
      {/* Top Header */}
      <Header
        username={gameState.user.username}
        streak={gameState.user.streak}
        dexCount={gameState.user.dexCount}
        totalFlora={gameState.user.totalFlora}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onQuickCheckin={() => {
          setActiveTab('sprout');
          sound.playClick();
        }}
      />

      {/* Main Tab Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'encounter' && (
          <EncounterStage
            challenge={gameState.dailyChallenge}
            onSolved={handleSolved}
          />
        )}

        {activeTab === 'dex' && (
          <PlantDexGrid
            unlockedIds={gameState.user.unlockedIds}
          />
        )}

        {activeTab === 'greenhouse' && (
          <CommunityGreenhouse
            waterCurrent={gameState.community.waterCurrent}
            waterGoal={gameState.community.waterGoal}
            hasWateredToday={gameState.community.hasWateredToday}
            onWaterSuccess={handleWaterSuccess}
          />
        )}

        {activeTab === 'sprout' && (
          <SnooSprout
            sprout={gameState.user.sprout}
            badges={gameState.user.badges}
            streak={gameState.user.streak}
            onCheckinSuccess={handleCheckinSuccess}
          />
        )}
      </main>

      {/* Bottom Sticky Arcade Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto border-t border-emerald-900/60 bg-emerald-950/90 backdrop-blur-xl px-4 py-2.5 flex justify-around items-center z-40">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('encounter');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'encounter' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span>Encounter</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('dex');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'dex' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>PlantDex</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('greenhouse');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'greenhouse' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Droplets className="w-5 h-5" />
          <span>Greenhouse</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('sprout');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'sprout' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Sprout</span>
        </button>
      </nav>
    </div>
  );
};
