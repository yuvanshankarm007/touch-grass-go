import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ExpeditionMap } from './components/ExpeditionMap';
import { EncounterStage } from './components/EncounterStage';
import { MyGardenTracker } from './components/MyGardenTracker';
import { PlantDexGrid } from './components/PlantDexGrid';
import { CommunityGreenhouse } from './components/CommunityGreenhouse';
import { SnooSprout } from './components/SnooSprout';
import { CameraScanner } from './components/CameraScanner';
import { sound } from './audio/sound';
import { Map, Sparkles, Sprout, BookOpen, Droplets, Heart } from 'lucide-react';
import { Flora, GardenPlant } from '../shared/types';
import { DelugeVariantType } from '../shared/variants';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'map' | 'encounter' | 'garden' | 'dex' | 'greenhouse' | 'sprout'>('map');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const [gameState, setGameState] = useState<any>(null);
  const [showLiveCamera, setShowLiveCamera] = useState(false);
  const [cameraFloraTarget, setCameraFloraTarget] = useState<Flora | undefined>(undefined);

  // Active catch target from map encounter
  const [activeEncounterTarget, setActiveEncounterTarget] = useState<{ flora: Flora; variant: DelugeVariantType } | null>(null);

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

  const handleStartCatchFromMap = (flora: Flora, variant: DelugeVariantType) => {
    setActiveEncounterTarget({ flora, variant });
    setActiveTab('encounter');
    sound.playImpact();
  };

  const handleCameraFromMap = (flora: Flora) => {
    setCameraFloraTarget(flora);
    setShowLiveCamera(true);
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

  // Choose challenge: map target if engaged, otherwise daily challenge
  const activeChallenge = activeEncounterTarget
    ? {
        date: 'Deluge Encounter',
        targetId: activeEncounterTarget.flora.id,
        targetName: `${activeEncounterTarget.flora.name} (${activeEncounterTarget.variant})`,
        silhouetteSvgPath: activeEncounterTarget.flora.silhouetteSvgPath,
        color: activeEncounterTarget.flora.color,
        hints: {
          category: activeEncounterTarget.flora.category,
          sunlight: activeEncounterTarget.flora.sun,
          waterFrequency: `Every ${activeEncounterTarget.flora.waterEveryDays} days`,
          temperatureRange: `${activeEncounterTarget.flora.tempMin}°C - ${activeEncounterTarget.flora.tempMax}°C`,
          funClue: activeEncounterTarget.flora.redditLore
        },
        hasSolvedToday: gameState.user.unlockedIds.includes(activeEncounterTarget.flora.id)
      }
    : gameState.dailyChallenge;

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
        onOpenLiveCamera={() => {
          setCameraFloraTarget(undefined);
          setShowLiveCamera(true);
        }}
        onQuickCheckin={() => {
          setActiveTab('sprout');
          sound.playClick();
        }}
      />

      {/* Main Tab Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'map' && (
          <ExpeditionMap
            onStartCatch={handleStartCatchFromMap}
            onOpenLiveCamera={handleCameraFromMap}
            onUnlockDex={handleSolved}
          />
        )}

        {activeTab === 'encounter' && (
          <EncounterStage
            challenge={activeChallenge}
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

      {/* Bottom Sticky Arcade Tab Navigation (6 Tabs) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto border-t border-emerald-900/60 bg-emerald-950/90 backdrop-blur-xl px-2 py-2 flex justify-around items-center z-40">
        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('map');
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'map' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Map className="w-4 h-4" />
          <span>Explore</span>
        </button>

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
          <span>Catch</span>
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
          suggestedFlora={cameraFloraTarget}
        />
      )}
    </div>
  );
};
