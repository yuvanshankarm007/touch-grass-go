import React, { useState } from 'react';
import { GardenPlant } from '../../shared/types';
import { CROPS } from '../../shared/crops';
import { Plus, Droplets, Camera, Sparkles, Share2, Calendar, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';
import { CameraScanner } from './CameraScanner';
import { RedditPostJourney } from './RedditPostJourney';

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
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCropId, setSelectedCropId] = useState('monstera');
  const [nickname, setNickname] = useState('');
  const [sownDate, setSownDate] = useState(new Date().toISOString().split('T')[0]);

  // Camera & Share modals state
  const [activeCameraPlant, setActiveCameraPlant] = useState<GardenPlant | null>(null);
  const [activeSharePlant, setActiveSharePlant] = useState<GardenPlant | null>(null);

  // Add Plant to DB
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

  // Water specific plant
  const handleWaterPlant = async (plantId: string) => {
    sound.playWaterDrop();
    try {
      const res = await fetch('/api/garden/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plantId })
      });
      const data = await res.json();
      if (data.success) {
        const updated = garden.map((p) => (p.id === plantId ? data.plant : p));
        onUpdateGarden(updated, data.streak);
      }
    } catch (e) {
      console.error('Failed to water plant:', e);
    }
  };

  // Advance milestone
  const handleAdvanceMilestone = async (plantId: string) => {
    sound.playCatchFanfare();
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.5 } });

    try {
      const res = await fetch('/api/garden/advance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plantId })
      });
      const data = await res.json();
      if (data.success) {
        onUpdateGarden(data.garden);
      }
    } catch (e) {
      console.error('Failed to advance milestone:', e);
    }
  };

  // Attach camera photo to plant timeline
  const handlePhotoCaptured = async (photoUrl: string) => {
    if (!activeCameraPlant) return;
    sound.playClick();

    try {
      const res = await fetch('/api/garden/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plantId: activeCameraPlant.id,
          photoUrl,
          note: 'Logged with Touch Grass GO Live Camera'
        })
      });
      const data = await res.json();
      if (data.success) {
        const updated = garden.map((p) => (p.id === activeCameraPlant.id ? data.plant : p));
        onUpdateGarden(updated, data.streak);
        setActiveCameraPlant(null);
        sound.playCatchFanfare();
      }
    } catch (e) {
      console.error('Failed to save photo:', e);
    }
  };

  return (
    <div className="p-3 sm:p-4 space-y-4 max-w-2xl mx-auto select-none">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/90 px-2.5 py-1 rounded-md border border-emerald-700/60 shadow-sm shadow-emerald-950">
            MY REAL-WORLD GARDEN
          </span>
          <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
            <span>Garden Tracker</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
              {garden.length} Active Plants
            </span>
          </h2>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            setShowAddModal(true);
          }}
          className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-950 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Plant
        </button>
      </div>

      {/* Plants List */}
      <div className="space-y-4">
        {garden.map((plant) => {
          const crop = CROPS.find((c) => c.id === plant.cropId) || CROPS[0];
          const totalStages = crop.stages.length;
          const currentStage = crop.stages[plant.currentStageIndex] || { name: 'Growing', at: 0.5 };
          const stagePercent = Math.round(((plant.currentStageIndex + 1) / totalStages) * 100);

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
                    <h3 className="text-base font-black text-white">{plant.nickname}</h3>
                    <p className="text-xs text-emerald-400 font-medium italic">
                      {crop.name} • {crop.scientificName}
                    </p>
                    <div className="text-[10px] text-zinc-500 flex items-center gap-2 mt-0.5">
                      <span>Sown: {plant.sownDate}</span>
                      <span>•</span>
                      <span>Water: every {crop.waterEveryDays}d</span>
                    </div>
                  </div>
                </div>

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

              {/* Milestone Progress Stepper */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-emerald-300 text-[11px] uppercase tracking-wider">
                    Stage {plant.currentStageIndex + 1}/{totalStages}: {currentStage.name}
                  </span>
                  <span className="text-zinc-400 font-mono text-[11px]">{stagePercent}%</span>
                </div>
                <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-emerald-950 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${stagePercent}%` }}
                  />
                </div>
              </div>

              {/* Photo Timeline Strip */}
              {plant.photoHistory && plant.photoHistory.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    Photo Timeline ({plant.photoHistory.length} logs):
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {plant.photoHistory.map((ph) => (
                      <div
                        key={ph.id}
                        className="w-16 h-16 rounded-xl overflow-hidden border border-emerald-800/80 shrink-0 relative group"
                      >
                        <img src={ph.photoUrl} alt="log" className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[8px] text-center text-zinc-300 font-mono truncate px-0.5">
                          {ph.date.slice(5)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Control Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                {/* Water Button */}
                <button
                  onClick={() => handleWaterPlant(plant.id)}
                  className="py-2.5 px-2 bg-gradient-to-r from-cyan-900/60 to-cyan-950/80 hover:from-cyan-800/80 hover:to-cyan-900 border border-cyan-700/60 text-cyan-200 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 shadow-sm"
                >
                  <Droplets className="w-4 h-4 text-cyan-400" />
                  <span>Water Plant</span>
                </button>

                {/* Advance Milestone Button */}
                <button
                  onClick={() => handleAdvanceMilestone(plant.id)}
                  disabled={plant.currentStageIndex >= totalStages - 1}
                  className="py-2.5 px-2 bg-gradient-to-r from-emerald-900/60 to-emerald-950/80 hover:from-emerald-800/80 hover:to-emerald-900 border border-emerald-700/60 text-emerald-200 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95 disabled:opacity-40"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Next Stage</span>
                </button>

                {/* Snap Camera Photo Button */}
                <button
                  onClick={() => {
                    sound.playClick();
                    setActiveCameraPlant(plant);
                  }}
                  className="py-2.5 px-2 bg-gradient-to-r from-zinc-900 to-zinc-950 hover:from-zinc-800 border border-zinc-700 text-zinc-200 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-95"
                >
                  <Camera className="w-4 h-4 text-teal-400" />
                  <span>Snap Photo</span>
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl"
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
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
            >
              <X className="w-4 h-4" />
            </button>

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
                  placeholder="e.g. Basil Buddy, Balcony Tomato..."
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

            <button
              onClick={handleAddPlant}
              disabled={!nickname.trim()}
              className="w-full mt-5 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-950 disabled:opacity-40 cursor-pointer"
            >
              Add to My Garden (+40 XP)
            </button>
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
    </div>
  );
};
