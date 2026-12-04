import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { GPSWorldMap } from './components/GPSWorldMap';
import { ExpeditionMap } from './components/ExpeditionMap';
import { ARCatchStage } from './components/ARCatchStage';
import { EncounterStage } from './components/EncounterStage';
import { MyGardenTracker } from './components/MyGardenTracker';
import { PlantDexGrid } from './components/PlantDexGrid';
import { CommunityGreenhouse } from './components/CommunityGreenhouse';
import { SnooSprout } from './components/SnooSprout';
import { CameraScanner } from './components/CameraScanner';
import { CommunityHub } from './components/CommunityHub';
import { sound } from './audio/sound';
import { Map, Sparkles, Sprout, BookOpen, Users, Heart, Navigation, Grid } from 'lucide-react';
import { Flora, GardenPlant } from '../shared/types';
import { DelugeVariantType } from '../shared/variants';
import { CROPS } from '../shared/crops';
import { useI18n } from './i18n/I18nContext';

type AppTab = 'map' | 'encounter' | 'garden' | 'dex' | 'community' | 'sprout';
const VALID_TABS: readonly AppTab[] = ['map', 'encounter', 'garden', 'dex', 'community', 'sprout'];

export const App: React.FC = () => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('tab') as AppTab | null;
      if (param && VALID_TABS.includes(param)) return param;
    }
    return 'map';
  });
  const [mapMode, setMapMode] = useState<'gps' | 'retro'>('gps'); // GPS Real-World vs Retro 8-bit
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const [gameState, setGameState] = useState<any>(null);
  const [metersWalked, setMetersWalked] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('tg_meters_walked');
      if (saved) {
        const val = parseInt(saved, 10);
        if (!isNaN(val)) return val;
      }
    }
    return 185;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('tg_meters_walked', metersWalked.toString());
      } catch (e) {
        console.warn('Could not save metersWalked to localStorage', e);
      }
    }
  }, [metersWalked]);

  // Active full-screen AR catch target (Pokemon GO mode)
  const [activeARPlant, setActiveARPlant] = useState<{
    flora: Flora;
    variant: DelugeVariantType;
    coords: { lat: number; lng: number };
  } | null>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('ar') === '1') {
      return {
        flora: CROPS[0],
        variant: 'Variegated',
        coords: { lat: 13.0827, lng: 80.2707 }
      };
    }
    return null;
  });

  // Global Camera Scanner modal (Seek/iNaturalist)
  const [showLiveCamera, setShowLiveCamera] = useState(false);
  const [cameraFloraTarget, setCameraFloraTarget] = useState<Flora | undefined>(undefined);

  // Daily puzzle encounter target
  const [activeEncounterTarget, setActiveEncounterTarget] = useState<{ flora: Flora; variant: DelugeVariantType } | null>(null);

  useEffect(() => {
    async function loadGame() {
      try {
        const res = await fetch('/api/init');
        const data = await res.json();

        // Merge offline local storage if present (Field resilience)
        if (typeof window !== 'undefined' && data?.user) {
          try {
            const savedGarden = localStorage.getItem('tg_user_garden');
            if (savedGarden) {
              const parsedGarden = JSON.parse(savedGarden);
              if (Array.isArray(parsedGarden) && parsedGarden.length > 0) {
                const existingIds = new Set((data.user.garden || []).map((p: any) => p.id));
                const uniqueLocal = parsedGarden.filter((p: any) => !existingIds.has(p.id));
                data.user.garden = [...uniqueLocal, ...(data.user.garden || [])];
              }
            }
            const savedUnlocked = localStorage.getItem('tg_unlocked_ids');
            if (savedUnlocked) {
              const parsedUnlocked = JSON.parse(savedUnlocked);
              if (Array.isArray(parsedUnlocked)) {
                data.user.unlockedIds = Array.from(new Set([...(data.user.unlockedIds || []), ...parsedUnlocked]));
                data.user.dexCount = data.user.unlockedIds.length;
              }
            }
          } catch (e) {
            console.warn('LocalStorage hydration error:', e);
          }
        }

        setGameState(data);
      } catch (e) {
        console.error('Failed to load game state:', e);
      } finally {
        setLoading(false);
      }
    }
    loadGame();
  }, []);

  // Save changes to localStorage whenever user state updates
  useEffect(() => {
    if (gameState?.user && typeof window !== 'undefined') {
      try {
        if (gameState.user.garden) {
          localStorage.setItem('tg_user_garden', JSON.stringify(gameState.user.garden));
        }
        if (gameState.user.unlockedIds) {
          localStorage.setItem('tg_unlocked_ids', JSON.stringify(gameState.user.unlockedIds));
        }
      } catch (e) {
        console.warn('Could not persist user state to localStorage', e);
      }
    }
  }, [gameState?.user]);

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

  // Triggered when a wild plant is caught in True AR Camera Mode!
  const handleARPlantCaptured = (
    photoUrl: string,
    flora: Flora,
    variant: DelugeVariantType,
    coords: { lat: number; lng: number }
  ) => {
    if (!gameState) return;
    handleSolved(flora.id);

    const newPlant: GardenPlant = {
      id: `caught-${Date.now()}`,
      cropId: flora.id,
      nickname: `${flora.name} (${variant})`,
      sownDate: new Date().toISOString().split('T')[0],
      currentStageIndex: 1,
      lastWateredDate: new Date().toISOString().split('T')[0],
      photoHistory: photoUrl
        ? [
            {
              id: `snap-${Date.now()}`,
              date: new Date().toISOString().split('T')[0],
              photoUrl,
              stageName: 'Wild AR Capture',
              note: `Found at ${coords.lat.toFixed(4)}°N, ${coords.lng.toFixed(4)}°E after ${metersWalked}m travel`
            }
          ]
        : [],
      variant,
      geotag: {
        lat: coords.lat,
        lng: coords.lng,
        distanceWalkedMeters: metersWalked
      }
    };

    setGameState((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        dexCount: prev.user.dexCount + (prev.user.unlockedIds.includes(flora.id) ? 0 : 1),
        unlockedIds: Array.from(new Set([...prev.user.unlockedIds, flora.id])),
        streak: prev.user.streak + 1,
        garden: [newPlant, ...(prev.user.garden || [])]
      }
    }));

    setActiveARPlant(null);
  };

  const handleStartARCatchFromGPS = (
    flora: Flora,
    variant: DelugeVariantType,
    coords: { lat: number; lng: number }
  ) => {
    sound.playImpact();
    setActiveARPlant({ flora, variant, coords });
  };

  const handleStartCatchFromRetro = (flora: Flora, variant: DelugeVariantType) => {
    setActiveEncounterTarget({ flora, variant });
    setActiveTab('encounter');
    sound.playImpact();
  };

  const handleCameraFromRetro = (flora: Flora) => {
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
        <span className="text-xs font-black tracking-widest uppercase">{t('initGps')}</span>
      </div>
    );
  }

  // Daily puzzle fallback for the Catch tab
  const activeChallenge = activeEncounterTarget
    ? {
        date: 'Wild Encounter',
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
    <div className="min-h-screen bg-[#06130b] text-zinc-100 flex flex-col max-w-2xl mx-auto shadow-2xl relative pb-20 select-none">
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

      {/* Main Screen Content */}
      <main className="flex-1 overflow-y-auto px-2 pt-2">
        {/* Map Tab: Flagship GPS World Map with Retro Biome Switcher */}
        {activeTab === 'map' && (
          <div className="space-y-2">
            {/* Map Mode Switcher Bar */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => {
                    sound.playClick();
                    setMapMode('gps');
                  }}
                  className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 border transition cursor-pointer ${
                    mapMode === 'gps'
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" /> {t('gpsRealWorld')}
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    setMapMode('retro');
                  }}
                  className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 border transition cursor-pointer ${
                    mapMode === 'retro'
                      ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-950'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" /> {t('delugeGrid')}
                </button>
              </div>

              <span className="text-[10px] font-mono text-zinc-400 font-bold">
                🚶 {metersWalked}m {t('walked')}
              </span>
            </div>

            {/* Selected Map Engine */}
            {mapMode === 'gps' ? (
              <GPSWorldMap
                onStartARCatch={handleStartARCatchFromGPS}
                metersWalked={metersWalked}
                onUpdateMeters={(m) => setMetersWalked(m)}
                onUnlockDex={handleSolved}
              />
            ) : (
              <ExpeditionMap
                onStartCatch={handleStartCatchFromRetro}
                onOpenLiveCamera={handleCameraFromRetro}
                onUnlockDex={handleSolved}
              />
            )}
          </div>
        )}

        {/* Catch Tab: Dedicated AR / Puzzle Stage */}
        {activeTab === 'encounter' && (
          <EncounterStage challenge={activeChallenge} onSolved={handleSolved} />
        )}

        {/* Garden Tab: Tamagotchi Care & Geotagged Field History */}
        {activeTab === 'garden' && (
          <MyGardenTracker
            garden={gameState.user.garden || []}
            streak={gameState.user.streak}
            onUpdateGarden={handleUpdateGarden}
          />
        )}

        {/* PlantDex Tab: Discovered Species & Passports */}
        {activeTab === 'dex' && <PlantDexGrid unlockedIds={gameState.user.unlockedIds} />}

        {/* Social, Clubs, Spottings & Community Hub Tab */}
        {activeTab === 'community' && (
          <div className="space-y-4">
            <CommunityHub
              username={gameState.user.username}
              currentCoords={{ lat: 13.0827, lng: 80.2707 }}
              metersWalked={metersWalked}
              unlockedIds={gameState.user.unlockedIds}
              onAddHybridToGarden={(hybridPlant) => {
                setGameState((prev: any) => ({
                  ...prev,
                  user: {
                    ...prev.user,
                    garden: [hybridPlant, ...(prev.user.garden || [])]
                  }
                }));
              }}
            />

            <div className="pt-2 border-t border-emerald-900/60">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 mb-2 px-1">
                Subreddit Communal Canopy
              </h4>
              <CommunityGreenhouse
                waterCurrent={gameState.community.waterCurrent}
                waterGoal={gameState.community.waterGoal}
                hasWateredToday={gameState.community.hasWateredToday}
                onWaterSuccess={handleWaterSuccess}
              />
            </div>
          </div>
        )}

        {/* Sprout Tab: Anti-Addiction Real Outdoor Streak Companion */}
        {activeTab === 'sprout' && (
          <SnooSprout
            sprout={gameState.user.sprout}
            badges={gameState.user.badges}
            streak={gameState.user.streak}
            onCheckinSuccess={handleCheckinSuccess}
          />
        )}
      </main>

      {/* Full-Screen True AR Camera Catch Overlay (Pokemon GO Mode) */}
      {activeARPlant && (
        <ARCatchStage
          flora={activeARPlant.flora}
          variant={activeARPlant.variant}
          coords={activeARPlant.coords}
          metersWalked={metersWalked}
          onCaptured={handleARPlantCaptured}
          onFlee={() => setActiveARPlant(null)}
        />
      )}

      {/* Global Live Camera Scanner Modal (Seek/iNaturalist) */}
      {showLiveCamera && (
        <CameraScanner
          onCapturePlant={(photoUrl, flora) => {
            handleSolved(flora.id);
            setShowLiveCamera(false);
          }}
          onClose={() => setShowLiveCamera(false)}
          suggestedFlora={cameraFloraTarget}
        />
      )}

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
          <span>{t('navExplore')}</span>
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
          <span>{t('navCatch')}</span>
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
          <span>{t('navGarden')}</span>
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
          <span>{t('navDex')}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveTab('community');
          }}
          className={`flex flex-col items-center gap-1 text-[10px] font-black uppercase tracking-wider transition cursor-pointer ${
            activeTab === 'community' ? 'text-emerald-400 scale-105' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{t('navSocial')}</span>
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
          <span>{t('navSprout')}</span>
        </button>
      </nav>
    </div>
  );
};
