import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DailyEncounter } from './components/DailyEncounter';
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
      <div className="min-h-screen bg-[#09130e] flex flex-col items-center justify-center text-emerald-400 gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-400 rounded-full animate-spin" />
        <span className="text-xs font-semibold tracking-wider uppercase">Entering the Greenhouse...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09130e] text-zinc-100 flex flex-col max-w-2xl mx-auto shadow-2xl relative pb-16">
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
          <DailyEncounter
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

      {/* Bottom Sticky Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto border-t border-emerald-900/60 bg-emerald-950/80 backdrop-blur-md px-3 py-2 flex justify-around items-center z-40">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('encounter');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition cursor-pointer ${
            activeTab === 'encounter' ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Encounter</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('dex');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition cursor-pointer ${
            activeTab === 'dex' ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>PlantDex</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('greenhouse');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition cursor-pointer ${
            activeTab === 'greenhouse' ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Droplets className="w-4 h-4" />
          <span>Greenhouse</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('sprout');
          }}
          className={`flex flex-col items-center gap-1 text-[11px] font-semibold transition cursor-pointer ${
            activeTab === 'sprout' ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Sprout</span>
        </button>
      </nav>
    </div>
  );
};
