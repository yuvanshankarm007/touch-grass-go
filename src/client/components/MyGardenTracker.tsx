import React, { useState } from 'react';
import { GardenPlant, Flora } from '../../shared/types';
import { CROPS } from '../../shared/crops';
import { Plus, Droplets, Camera, Sparkles, Share2, AlertCircle, Heart, CheckCircle2, Clock, MapPin, Music, FileText } from 'lucide-react';
import { sound } from '../audio/sound';
import { plantWave } from '../audio/plantWave';
import { HerbariumExporter } from './HerbariumExporter';
import confetti from 'canvas-confetti';
import { CameraScanner } from './CameraScanner';
import { RedditPostJourney } from './RedditPostJourney';
import { useI18n } from '../i18n/I18nContext';

interface MyGardenTrackerProps {
  garden: GardenPlant[];
  streak: number;
  onUpdateGarden: (newGarden: GardenPlant[], newStreak?: number) => void;
}

export const MyGardenTracker: React.FC<MyGardenTrackerProps> = ({
  garden,
  streak,
  onUpdateGarden
}) => {
  const { t } = useI18n();
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCropId, setSelectedCropId] = useState('monstera');
  const [nickname, setNickname] = useState('');
  const [sownDate, setSownDate] = useState(new Date().toISOString().split('T')[0]);

  // Active modal targets
  const [activeCameraPlant, setActiveCameraPlant] = useState<GardenPlant | null>(null);
  const [activeSharePlant, setActiveSharePlant] = useState<GardenPlant | null>(null);
  const [herbariumPlant, setHerbariumPlant] = useState<GardenPlant | null>(null);
  const [plantWaveActive, setPlantWaveActive] = useState(false);

  // Calculate plant health & watering status (Tamagotchi / Forest loop)
  const getPlantHealth = (plant: GardenPlant, crop: Flora) => {
    const today = new Date();
    const lastWatered = new Date(plant.lastWateredDate || plant.sownDate);
    const diffTime = Math.abs(today.getTime() - lastWatered.getTime());
    const daysSinceWater = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    const interval = crop.waterEveryDays || 3;
    const daysRemaining = interval - daysSinceWater;

    if (daysRemaining < 0) {
      return {
        status: 'Drooping 🍂',
        color: 'text-amber-400 border-amber-600 bg-amber-950/60',
        badge: 'Water Overdue!',
        subtext: `Overdue by ${Math.abs(daysRemaining)}d • Water to revive!`,
        urgency: 'critical'
      };
    } else if (daysRemaining <= 1) {
      return {
        status: 'Thirsty 💧',
        color: 'text-cyan-300 border-cyan-600 bg-cyan-950/60',
        badge: 'Water Due Soon',
        subtext: `Watering due in ${daysRemaining === 0 ? 'today' : '1 day'}`,
        urgency: 'warning'
      };
    } else {
      return {
        status: 'Thriving 🌿',
        color: 'text-emerald-400 border-emerald-600 bg-emerald-950/60',
        badge: 'Optimal Moisture',
        subtext: `Next water due in ${daysRemaining} days`,
        urgency: 'healthy'
      };
    }
  };

  const handleAddPlant = async () => {
    if (!nickname.trim()) return;
    sound.playClick();

    try {
      const res = await fetch('/api/garden/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropId: selectedCropId,
          nickname: nickname.trim(),
          sownDate
        })
      });
      const data = await res.json();
      if (data.success) {
        sound.playCatchFanfare();
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
        onUpdateGarden(data.garden);
        setShowAddModal(false);
        setNickname('');
      }
    } catch (e) {
      console.error('Failed to add plant:', e);
    }
  };

  const handleWaterPlant = async (plantId: string) => {
    sound.playWaterDrop();
    const today = new Date().toISOString().split('T')[0];

    // Optimistic local update so AR-caught & hybrid specimens work cleanly even offline
    const optimisticallyWatered = garden.map((p) =>
      p.id === plantId ? { ...p, lastWateredDate: today } : p
    );
    onUpdateGarden(optimisticallyWatered);
    confetti({ particleCount: 30, spread: 50, colors: ['#38bdf8', '#06b6d4'] });

    try {
      const res = await fetch('/api/garden/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plantId })
      });
      const data = await res.json();
      if (data?.success && data.plant) {
        const updated = optimisticallyWatered.map((p) => (p.id === plantId ? data.plant : p));
        onUpdateGarden(updated, data.streak);
      } else if (data?.streak !== undefined) {
        onUpdateGarden(optimisticallyWatered, data.streak);
      }
    } catch (e) {
      console.warn('Water plant offline fallback active:', e);
    }
  };

  const handleAdvanceMilestone = async (plantId: string) => {
    sound.playCatchFanfare();
    confetti({ particleCount: 65, spread: 70, origin: { y: 0.5 } });

    const optimisticallyAdvanced = garden.map((p) => {
      if (p.id !== plantId) return p;
      const crop = CROPS.find((c) => c.id === p.cropId);
      const maxStages = crop ? crop.stages.length - 1 : 4;
      return {
        ...p,
        currentStageIndex: Math.min(maxStages, p.currentStageIndex + 1)
      };
    });
    onUpdateGarden(optimisticallyAdvanced);

    try {
      const res = await fetch('/api/garden/advance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plantId })
      });
      const data = await res.json();
      if (data?.success && data.plant) {
        const updated = optimisticallyAdvanced.map((p) => (p.id === plantId ? data.plant : p));
        onUpdateGarden(updated);
      }
    } catch (e) {
      console.warn('Advance milestone offline fallback active:', e);
    }
  };

  const handlePhotoCaptured = async (photoUrl: string) => {
    if (!activeCameraPlant) return;
    sound.playClick();
    const today = new Date().toISOString().split('T')[0];
    const targetId = activeCameraPlant.id;
    const crop = CROPS.find((c) => c.id === activeCameraPlant.cropId);
    const stageName = crop?.stages[activeCameraPlant.currentStageIndex]?.name || 'Growth Update';

    const optimisticallyUpdated = garden.map((p) =>
      p.id === targetId
        ? {
            ...p,
            photoHistory: [
              {
                id: `ph_local_${Date.now()}`,
                date: today,
                photoUrl,
                stageName,
                note: 'Logged with Live AR Camera'
              },
              ...(p.photoHistory || [])
            ]
          }
        : p
    );
    onUpdateGarden(optimisticallyUpdated);
    setActiveCameraPlant(null);
    sound.playCatchFanfare();

    try {
      const res = await fetch('/api/garden/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plantId: targetId,
          photoUrl,
          note: 'Logged with Live AR Camera'
        })
      });
      const data = await res.json();
      if (data?.success && data.plant) {
        const updated = optimisticallyUpdated.map((p) => (p.id === targetId ? data.plant : p));
        onUpdateGarden(updated, data.streak);
      }
    } catch (e) {
      console.warn('Photo capture offline fallback active:', e);
    }
  };

  return (
    <div className="p-3 sm:p-4 space-y-4 max-w-2xl mx-auto select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/90 px-2.5 py-1 rounded-md border border-emerald-700/60 shadow-sm shadow-emerald-950">
            {t('gardenBadge')}
          </span>
          <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
            <span>{t('gardenTitle')}</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
              {garden.length} Specimen{garden.length !== 1 ? 's' : ''}
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.playClick();
              const active = plantWave.toggle(0.85);
              setPlantWaveActive(active);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border transition cursor-pointer ${
              plantWaveActive
                ? 'bg-emerald-950 border-emerald-400 text-emerald-300 animate-pulse shadow-lg'
                : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-white'
            }`}
            title="Procedural Biodata Lo-Fi Ambient Synth"
          >
            <Music className="w-4 h-4" />
            <span>{plantWaveActive ? t('gardenPlantWaveOn') : t('gardenPlantWave')}</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setShowAddModal(true);
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-950 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> {t('gardenAddPlant')}
          </button>
        </div>
      </div>

      {/* Plants List */}
      <div className="space-y-4">
        {garden.map((plant) => {
          const crop = CROPS.find((c) => c.id === plant.cropId) || CROPS[0];
          const totalStages = crop.stages.length;
          const currentStage = crop.stages[plant.currentStageIndex] || { name: 'Growing', at: 0.5 };
          const stagePercent = Math.round(((plant.currentStageIndex + 1) / totalStages) * 100);
          const health = getPlantHealth(plant, crop);

          return (
            <div
              key={plant.id}
              className="rounded-3xl bg-zinc-950 border-2 border-emerald-900/60 p-4 sm:p-5 space-y-4 shadow-xl hover:border-emerald-700 transition"
            >
              {/* Plant Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-950 to-zinc-900 border border-emerald-700 flex items-center justify-center p-2 shadow-inner">
                    <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow">
                      <path
                        d={crop.silhouetteSvgPath}
                        fill={crop.color}
                        stroke="#ffffff"
                        strokeWidth="1.6"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white flex items-center gap-2">
                      <span>{plant.nickname}</span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${health.color}`}>
                        {health.status}
                      </span>
                    </h3>
                    <p className="text-xs text-emerald-400 font-medium italic">
                      {crop.name} ({crop.scientificName})
                    </p>
                    {plant.geotag && (
                      <div className="flex items-center gap-1.5 text-[9px] text-zinc-400 font-mono mt-1 bg-black/50 px-2 py-0.5 rounded-md border border-emerald-900/60 inline-flex">
                        <MapPin className="w-3 h-3 text-emerald-400" />
                        <span>GPS: {plant.geotag.lat.toFixed(4)}°N, {plant.geotag.lng.toFixed(4)}°E</span>
                        {plant.geotag.distanceWalkedMeters !== undefined && (
                          <span className="text-emerald-300 font-bold">• {plant.geotag.distanceWalkedMeters}m traveled</span>
                        )}
                      </div>
                    )}
                    <div className="text-[10px] text-zinc-400 flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Clock className="w-3 h-3" /> {health.subtext}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setHerbariumPlant(plant);
                    }}
                    className="p-2 rounded-xl bg-zinc-900 border border-amber-800/80 hover:border-amber-500 text-amber-300 transition cursor-pointer"
                    title="Export Victorian Herbarium Specimen Folio"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveSharePlant(plant);
                    }}
                    className="p-2 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-emerald-500 text-zinc-300 hover:text-white transition cursor-pointer"
                    title="Share journey to Reddit"
                  >
                    <Share2 className="w-4 h-4 text-orange-400" />
                  </button>
                </div>
              </div>

              {/* Milestone Progress Stepper */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-emerald-300 text-[11px] uppercase tracking-wider">
                    Stage {plant.currentStageIndex + 1}/{totalStages}: {currentStage.name}
                  </span>
                  <span className="text-zinc-400 font-mono text-[11px]">{stagePercent}% Mature</span>
                </div>
                <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-emerald-950 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${stagePercent}%` }}
                  />
                </div>
              </div>

              {/* Photo Timeline Strip with Lifelogging */}
              {plant.photoHistory && plant.photoHistory.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Pikmin-Style Growth Log ({plant.photoHistory.length} checkpoints):
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {plant.photoHistory.map((ph) => (
                      <div
                        key={ph.id}
                        className="w-16 h-16 rounded-xl overflow-hidden border border-emerald-800/80 shrink-0 relative group"
                      >
                        <img src={ph.photoUrl} alt="log" className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[8px] text-center text-zinc-200 font-mono truncate px-0.5">
                          {ph.date.slice(5)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Control Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <button
                  onClick={() => handleWaterPlant(plant.id)}
                  className={`py-2.5 px-2 rounded-xl font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 shadow-md ${
                    health.urgency === 'critical'
                      ? 'bg-amber-600 hover:bg-amber-500 text-white animate-pulse'
                      : 'bg-gradient-to-r from-cyan-900/70 to-cyan-950 border border-cyan-700/60 text-cyan-200 hover:border-cyan-400'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5 text-cyan-300 fill-cyan-300" />
                  <span>{t('gardenWaterPlant')}</span>
                </button>

                <button
                  onClick={() => handleAdvanceMilestone(plant.id)}
                  disabled={plant.currentStageIndex >= totalStages - 1}
                  className="py-2.5 px-2 bg-gradient-to-r from-emerald-900/70 to-emerald-950 border border-emerald-700/60 text-emerald-200 hover:border-emerald-400 rounded-xl font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 disabled:opacity-40"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('gardenNextStage')}</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveCameraPlant(plant);
                  }}
                  className="py-2.5 px-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-700 hover:border-teal-500 text-zinc-200 rounded-xl font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95"
                >
                  <Camera className="w-3.5 h-3.5 text-teal-400" />
                  <span>{t('gardenSnapPhoto')}</span>
                </button>
              </div>
            </div>
          );
        })}

        {garden.length === 0 && (
          <div className="text-center p-8 rounded-3xl bg-zinc-950 border border-zinc-900 space-y-3">
            <span className="text-4xl">🪴</span>
            <h3 className="text-sm font-bold text-white">Your garden is empty</h3>
            <p className="text-xs text-zinc-400 max-w-xs mx-auto">
              Add your first houseplant, vegetable, or succulent to start logging milestones and tracking watering schedules.
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Add First Plant
            </button>
          </div>
        )}
      </div>

      {/* Add Plant Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-emerald-700/80 rounded-3xl max-w-md w-full p-6 relative shadow-2xl">
            <h3 className="text-base font-black text-white">Add Plant to Garden</h3>
            <p className="text-xs text-zinc-400 mt-0.5">Track real milestones, watering due dates, and photo logs</p>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px] block mb-1">
                  Plant Type (From Botanical Catalog):
                </label>
                <select
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(e.target.value)}
                  className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl px-3 py-2 text-sm text-white font-medium focus:outline-none focus:border-emerald-500"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category} • water every {c.waterEveryDays}d)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px] block mb-1">
                  Plant Nickname:
                </label>
                <input
                  type="text"
                  placeholder="e.g. Monty the Monstera, Balcony Tomato..."
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl px-3 py-2 text-sm text-white font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px] block mb-1">
                  Sown / Acquired Date:
                </label>
                <input
                  type="date"
                  value={sownDate}
                  onChange={(e) => setSownDate(e.target.value)}
                  className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl px-3 py-2 text-sm text-white font-medium focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 bg-zinc-900 border border-zinc-700 text-zinc-300 font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleAddPlant}
                disabled={!nickname.trim()}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-950 disabled:opacity-40 cursor-pointer"
              >
                Add Plant (+40 XP)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Scanner Modal for Snapping Progress Photo */}
      {activeCameraPlant && (
        <CameraScanner
          onCapturePlant={(photoUrl) => handlePhotoCaptured(photoUrl)}
          onClose={() => setActiveCameraPlant(null)}
          suggestedFlora={CROPS.find((c) => c.id === activeCameraPlant.cropId)}
        />
      )}

      {/* Reddit Share Journey Modal */}
      {activeSharePlant && (
        <RedditPostJourney
          plant={activeSharePlant}
          crop={CROPS.find((c) => c.id === activeSharePlant.cropId)}
          streak={streak}
          onClose={() => setActiveSharePlant(null)}
        />
      )}

      {/* Victorian Botanist Herbarium Folio Exporter Modal */}
      {herbariumPlant && (
        <HerbariumExporter
          plant={herbariumPlant}
          flora={CROPS.find((c) => c.id === herbariumPlant.cropId) || CROPS[0]}
          username="NatureLover"
          onClose={() => setHerbariumPlant(null)}
        />
      )}
    </div>
  );
};
