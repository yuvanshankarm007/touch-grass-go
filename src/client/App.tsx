import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { EncounterStage } from './components/EncounterStage';
import { MyGardenTracker } from './components/MyGardenTracker';
import { PlantDexGrid } from './components/PlantDexGrid';
import { CommunityGreenhouse } from './components/CommunityGreenhouse';
import { SnooSprout } from './components/SnooSprout';
import { CameraScanner } from './components/CameraScanner';
import { sound } from './audio/sound';
import { Sparkles, Sprout, BookOpen, Droplets, Heart } from 'lucide-react';
import { Flora, GardenPlant } from '../shared/types';
import { CROPS } from '../shared/crops';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'encounter' | 'garden' | 'dex' | 'greenhouse' | 'sprout'>('encounter');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const [gameState, setGameState] = useState<any>(null);
  const [showLiveCamera, setShowLiveCamera] = useState(false);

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

  const handleCaptureFromCamera = (photoUrl: string, flora: Flora) => {
    if (!gameState) return;
    handleSolved(flora.id);

    // Also auto-add to garden if user wants or just register in Dex
    setGameState((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        dexCount: prev.user.dexCount + (prev.user.unlockedIds.includes(flora.id) ? 0 : 1),
        unlockedIds: Array.from(new Set([...prev.user.unlockedIds, flora.id])),
        streak: prev.user.streak + 1
      }
    }));
    setShowLiveCamera(false);
  };

  const handleUpdateGarden = (newGarden: GardenPlant[], newStreak?: number) => {
    if (!gameState) return;
    setGameState((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        garden: newGarden,
        streak: newStreak !== undefined ? newStreak : prev.user.streak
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
        onOpenLiveCamera={() => setShowLiveCamera(true)}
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

        {activeTab === 'garden' && (
          <MyGardenTracker
            garden={gameState.user.garden || []}
            streak={gameState.user.streak}
            onUpdateGarden={handleUpdateGarden}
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

      {/* Bottom Sticky Arcade Tab Navigation (5 Tabs) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto border-t border-emerald-900/60 bg-emerald-950/90 backdrop-blur-xl px-2 py-2 flex justify-around items-center z-40">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('encounter');
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'encounter' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Wild</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('garden');
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'garden' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Sprout className="w-4 h-4" />
          <span>Garden</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('dex');
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'dex' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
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
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'greenhouse' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Droplets className="w-4 h-4" />
          <span>Biomes</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('sprout');
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'sprout' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Sprout</span>
        </button>
      </nav>

      {/* Global Live Camera Scanner Modal */}
      {showLiveCamera && (
        <CameraScanner
          onCapturePlant={handleCaptureFromCamera}
          onClose={() => setShowLiveCamera(false)}
        />
      )}
    </div>
  );
};
