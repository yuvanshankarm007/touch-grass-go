import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Sun, Droplets, Thermometer, HelpCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { CROPS } from '../../shared/crops';
import { sound } from '../audio/sound';

interface DailyEncounterProps {
  challenge: {
    date: string;
    targetId?: string;
    targetName: string;
    silhouetteSvgPath: string;
    color: string;
    hints: {
      category: string;
      sunlight: string;
      waterFrequency: string;
      temperatureRange: string;
      funClue: string;
    };
    hasSolvedToday: boolean;
  };
  onSolved: (plantId: string) => void;
}

export const DailyEncounter: React.FC<DailyEncounterProps> = ({ challenge, onSolved }) => {
  const [selectedGuess, setSelectedGuess] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' | null }>({
    message: '',
    type: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGuess = async () => {
    if (!selectedGuess) return;
    setIsSubmitting(true);
    sound.playClick();

    try {
      const res = await fetch('/api/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guessId: selectedGuess })
      });
      const data = await res.json();

      if (data.success) {
        sound.playCatchFanfare();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#34d399', '#f59e0b', '#3b82f6']
        });
        setFeedback({ message: data.message, type: 'success' });
        onSolved(selectedGuess);
      } else {
        sound.playError();
        setFeedback({ message: data.message, type: 'error' });
      }
    } catch (e) {
      setFeedback({ message: 'Error checking guess', type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const solved = challenge.hasSolvedToday;

  return (
    <div className="p-4 space-y-4 max-w-lg mx-auto">
      {/* Title Card */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
            Daily Wild Encounter • {challenge.date}
          </span>
          <h2 className="text-lg font-bold text-white mt-1">
            {solved ? challenge.targetName : "Who's that Plant?"}
          </h2>
        </div>
        {solved && (
          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Caught Today
          </span>
        )}
      </div>

      {/* Silhouette Stage */}
      <div className="relative rounded-2xl bg-gradient-to-b from-emerald-950/60 to-zinc-950/80 border border-emerald-800/40 p-6 flex flex-col items-center justify-center overflow-hidden min-h-[220px]">
        {/* Background ambient ring */}
        <div className="absolute w-48 h-48 rounded-full bg-emerald-500/10 blur-2xl" />

        <div className="relative z-10 w-32 h-32 flex items-center justify-center">
          <svg viewBox="0 0 100 110" className={`w-full h-full transition-all duration-700 ${solved ? 'scale-110 drop-shadow-[0_0_20px_rgba(16,185,129,0.5)]' : 'drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]'}`}>
            <path
              d={challenge.silhouetteSvgPath}
              fill={solved ? challenge.color : '#06130b'}
              stroke={solved ? '#ecfdf5' : '#059669'}
              strokeWidth={solved ? '1.5' : '1.8'}
              className="transition-colors duration-500"
            />
          </svg>
        </div>

        <p className="relative z-10 text-xs text-zinc-400 mt-2 text-center max-w-xs">
          {solved 
            ? "Registered to your Reddit PlantDex! Visit the PlantDex tab to view full care tips."
            : "Observe the leaf contour and botanical clues below to identify and catch this specimen."}
        </p>
      </div>

      {/* Botanical Clues Grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-900/50 flex items-start gap-2">
          <Sun className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Sunlight</div>
            <div className="text-zinc-200 font-medium">{challenge.hints.sunlight}</div>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-900/50 flex items-start gap-2">
          <Droplets className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Water</div>
            <div className="text-zinc-200 font-medium">{challenge.hints.waterFrequency}</div>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-900/50 flex items-start gap-2">
          <Thermometer className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Temperature</div>
            <div className="text-zinc-200 font-medium">{challenge.hints.temperatureRange}</div>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-900/50 flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] text-zinc-400 uppercase font-semibold">Category</div>
            <div className="text-zinc-200 font-medium">{challenge.hints.category}</div>
          </div>
        </div>
      </div>

      {/* Lore Hint Box */}
      <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/30 text-xs text-emerald-200/90 italic flex items-center gap-2">
        <span className="text-base">💬</span>
        <span>"{challenge.hints.funClue}"</span>
      </div>

      {/* Guessing Form */}
      {!solved ? (
        <div className="space-y-2 pt-1">
          <div className="flex gap-2">
            <select
              value={selectedGuess}
              onChange={(e) => setSelectedGuess(e.target.value)}
              className="flex-1 bg-zinc-900 border border-emerald-800/60 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">Select a plant to guess...</option>
              {CROPS.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {crop.name} ({crop.scientificName})
                </option>
              ))}
            </select>

            <button
              onClick={handleGuess}
              disabled={!selectedGuess || isSubmitting}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl flex items-center gap-1 shadow-md shadow-emerald-950 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Catch!</span>
            </button>
          </div>

          {feedback.message && (
            <div
              className={`p-2.5 rounded-xl text-xs font-medium text-center ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-600'
                  : 'bg-rose-950/80 text-rose-300 border border-rose-700'
              }`}
            >
              {feedback.message}
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-emerald-900/20 border border-emerald-600/40 text-center">
          <p className="text-xs text-emerald-300 font-medium">
            🎉 Today's encounter solved! Come back tomorrow at midnight UTC for a new wild plant.
          </p>
        </div>
      )}
    </div>
  );
};
