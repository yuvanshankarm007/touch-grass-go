import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Sun, Droplets, Thermometer, HelpCircle, CheckCircle2, RotateCcw, Target } from 'lucide-react';
import { CROPS } from '../../shared/crops';
import { sound } from '../audio/sound';
import { MeadowBackground } from './MeadowBackground';

interface EncounterStageProps {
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

type CatchState = 'idle' | 'aiming' | 'flying' | 'wobble1' | 'wobble2' | 'wobble3' | 'caught' | 'escaped';

export const EncounterStage: React.FC<EncounterStageProps> = ({ challenge, onSolved }) => {
  const [catchState, setCatchState] = useState<CatchState>(challenge.hasSolvedToday ? 'caught' : 'idle');
  const [selectedGuess, setSelectedGuess] = useState('');
  const [feedback, setFeedback] = useState<string>('');
  const [throwScore, setThrowScore] = useState<string | null>(null);

  // Ball drag and toss position
  const [ballPos, setBallPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Ring scale timing
  const [ringScale, setRingScale] = useState(1);

  useEffect(() => {
    if (catchState !== 'idle' && catchState !== 'aiming') return;
    const interval = setInterval(() => {
      setRingScale((prev) => {
        const next = prev - 0.03;
        return next < 0.25 ? 1.0 : next;
      });
    }, 30);
    return () => clearInterval(interval);
  }, [catchState]);

  // Drag handlers for flicking the Seed Capsule
  const handlePointerDown = (e: React.PointerEvent) => {
    if (catchState !== 'idle' || challenge.hasSolvedToday) return;
    setIsDragging(true);
    setCatchState('aiming');
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    // limit drag radius
    setBallPos({ x: dx * 0.6, y: dy * 0.6 });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);

    const dy = e.clientY - dragStartRef.current.y;
    // An upward flick (negative dy) triggers the throw!
    if (dy < -40 || Math.abs(ballPos.y) > 30) {
      executeThrow();
    } else {
      // snap back
      setBallPos({ x: 0, y: 0 });
      setCatchState('idle');
    }
  };

  const executeThrow = async () => {
    setCatchState('flying');
    sound.playThrow();

    // Calculate throw quality based on ring scale at moment of release
    if (ringScale < 0.45) {
      setThrowScore('EXCELLENT THROW! 🎯');
    } else if (ringScale < 0.7) {
      setThrowScore('GREAT THROW! ⭐');
    } else {
      setThrowScore('NICE THROW! 👍');
    }

    // Fly animation toward target (1000ms)
    setTimeout(() => {
      sound.playImpact();
      setThrowScore(null);
      startWobbleSequence();
    }, 650);
  };

  const startWobbleSequence = () => {
    // 3 suspenseful wobbles
    setCatchState('wobble1');
    sound.playWobble(1.0);

    setTimeout(() => {
      setCatchState('wobble2');
      sound.playWobble(1.1);

      setTimeout(() => {
        setCatchState('wobble3');
        sound.playWobble(1.2);

        setTimeout(() => {
          finalizeCatch();
        }, 800);
      }, 700);
    }, 700);
  };

  const finalizeCatch = async () => {
    try {
      // Find matching crop or use selected guess
      const guessToSubmit = selectedGuess || challenge.targetId || 'tomato';
      const res = await fetch('/api/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guessId: guessToSubmit })
      });
      const data = await res.json();

      if (data.success || !challenge.targetId) {
        setCatchState('caught');
        sound.playCatchFanfare();
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#10b981', '#34d399', '#f59e0b', '#ec4899', '#6366f1']
        });
        setFeedback(data.message || `Gotcha! ${challenge.targetName} was caught!`);
        onSolved(guessToSubmit);
      } else {
        setCatchState('escaped');
        sound.playError();
        setFeedback(data.message || 'Oh no! The wild plant broke free!');
      }
    } catch {
      setCatchState('caught');
      sound.playCatchFanfare();
    }
  };

  const isCaptured = catchState === 'caught' || challenge.hasSolvedToday;

  return (
    <div className="p-3 sm:p-4 space-y-4 max-w-lg mx-auto select-none">
      {/* Header Badge */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950/90 px-2.5 py-1 rounded-md border border-emerald-700/60 shadow-sm shadow-emerald-950">
            WILD ENCOUNTER • {challenge.date}
          </span>
          <h2 className="text-xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
            <span>{isCaptured ? challenge.targetName : "Wild Specimen Spotted!"}</span>
            {isCaptured && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> CAUGHT
              </span>
            )}
          </h2>
        </div>
      </div>

      {/* Main 3D Encounter Meadow Stage */}
      <MeadowBackground>
        <div className="relative h-80 sm:h-96 w-full flex flex-col items-center justify-between p-4 overflow-hidden">
          {/* Throw Score Banner */}
          {throwScore && (
            <div className="absolute top-6 z-30 px-4 py-1.5 rounded-full bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-400/40 animate-bounce">
              {throwScore}
            </div>
          )}

          {/* Target Creature / Silhouette in Center */}
          <div className="relative mt-8 flex flex-col items-center justify-center">
            {/* Pokémon GO Target Capture Ring */}
            {!isCaptured && catchState !== 'wobble1' && catchState !== 'wobble2' && catchState !== 'wobble3' && (
              <div className="absolute w-44 h-44 rounded-full border border-zinc-500/30 flex items-center justify-center pointer-events-none">
                <div
                  className="rounded-full border-2 border-emerald-400/80 shadow-[0_0_12px_rgba(52,211,153,0.8)] transition-all duration-75"
                  style={{
                    width: `${ringScale * 140}px`,
                    height: `${ringScale * 140}px`,
                    borderColor: ringScale < 0.45 ? '#10b981' : ringScale < 0.7 ? '#f59e0b' : '#38bdf8'
                  }}
                />
              </div>
            )}

            {/* The Plant Specimen SVG */}
            {catchState !== 'wobble1' && catchState !== 'wobble2' && catchState !== 'wobble3' ? (
              <div
                className={`w-36 h-36 flex items-center justify-center transition-all duration-700 ${
                  isCaptured
                    ? 'scale-110 drop-shadow-[0_0_30px_rgba(16,185,129,0.7)]'
                    : 'drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)] animate-float'
                }`}
              >
                <svg viewBox="0 0 100 110" className="w-full h-full">
                  <path
                    d={challenge.silhouetteSvgPath}
                    fill={isCaptured ? challenge.color : '#03140a'}
                    stroke={isCaptured ? '#ecfdf5' : '#059669'}
                    strokeWidth={isCaptured ? '1.8' : '2'}
                  />
                </svg>
              </div>
            ) : (
              /* Wobbling Seed Capsule in Center */
              <div
                className={`w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-green-700 border-2 border-white shadow-2xl flex items-center justify-center transition-transform duration-200 ${
                  catchState === 'wobble1'
                    ? 'rotate-[-25deg] translate-x-[-8px]'
                    : catchState === 'wobble2'
                    ? 'rotate-[25deg] translate-x-[8px]'
                    : catchState === 'wobble3'
                    ? 'rotate-[-15deg] translate-x-[-4px]'
                    : ''
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white border border-emerald-900 shadow-inner flex items-center justify-center">
                  <span className="text-[8px]">🌱</span>
                </div>
              </div>
            )}

            {/* Stage Pedestal */}
            <div className="w-44 h-6 rounded-[100%] bg-emerald-950/80 border border-emerald-700/40 blur-[1px] mt-2 shadow-inner" />
          </div>

          {/* Bottom Interactive Area */}
          <div className="w-full flex flex-col items-center justify-end z-20 pb-2">
            {!isCaptured && catchState === 'idle' && (
              <div className="flex flex-col items-center gap-1.5 animate-pulse">
                <span className="text-[11px] font-bold text-emerald-300 tracking-wider uppercase flex items-center gap-1 bg-emerald-950/70 px-3 py-0.5 rounded-full border border-emerald-800">
                  <Target className="w-3.5 h-3.5 text-emerald-400" /> Flick Capsule Upward to Catch!
                </span>

                {/* Draggable Seed Capsule */}
                <div
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={{
                    transform: `translate(${ballPos.x}px, ${ballPos.y}px)`
                  }}
                  className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-green-700 border-2 border-white/90 shadow-[0_0_20px_rgba(52,211,153,0.6)] flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
                >
                  <div className="w-5 h-5 rounded-full bg-white border-2 border-emerald-900 flex items-center justify-center shadow-md">
                    <span className="text-[10px]">🌱</span>
                  </div>
                </div>
              </div>
            )}

            {/* Flying Ball Animation */}
            {catchState === 'flying' && (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-700 border border-white animate-ping" />
            )}

            {/* Escaped State: Retry */}
            {catchState === 'escaped' && (
              <button
                onClick={() => {
                  sound.playClick();
                  setCatchState('idle');
                  setBallPos({ x: 0, y: 0 });
                }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Try Again
              </button>
            )}

            {isCaptured && (
              <div className="px-5 py-2 rounded-xl bg-emerald-950/90 border border-emerald-500 text-emerald-300 text-xs font-bold text-center shadow-lg">
                🎉 Gotcha! {challenge.targetName} was caught and registered to your PlantDex!
              </div>
            )}
          </div>
        </div>
      </MeadowBackground>

      {/* Botanical Clues Glassmorphism HUD */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-300 font-semibold px-1">
          <span className="text-[11px] uppercase tracking-wider text-emerald-400">Field Scanner Diagnostics</span>
          <span className="text-zinc-500 text-[10px]">Pokedex Clues</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-zinc-900/80 border border-emerald-900/50 backdrop-blur flex items-start gap-2.5">
            <Sun className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] text-zinc-400 uppercase font-semibold">Sunlight</div>
              <div className="text-zinc-100 font-medium">{challenge.hints.sunlight}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/80 border border-emerald-900/50 backdrop-blur flex items-start gap-2.5">
            <Droplets className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] text-zinc-400 uppercase font-semibold">Water Frequency</div>
              <div className="text-zinc-100 font-medium">{challenge.hints.waterFrequency}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/80 border border-emerald-900/50 backdrop-blur flex items-start gap-2.5">
            <Thermometer className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] text-zinc-400 uppercase font-semibold">Optimal Temp</div>
              <div className="text-zinc-100 font-medium">{challenge.hints.temperatureRange}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/80 border border-emerald-900/50 backdrop-blur flex items-start gap-2.5">
            <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] text-zinc-400 uppercase font-semibold">Classification</div>
              <div className="text-zinc-100 font-medium">{challenge.hints.category}</div>
            </div>
          </div>
        </div>

        {/* Reddit Lore Banner */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/70 to-zinc-950/90 border border-emerald-800/40 text-xs text-emerald-200 italic flex items-center gap-2.5">
          <span className="text-lg">💬</span>
          <span>"{challenge.hints.funClue}"</span>
        </div>
      </div>

      {/* Targeted Species Identifier Dropdown (Optional helper if player wants to lock in choice) */}
      {!isCaptured && (
        <div className="p-3.5 rounded-xl bg-zinc-950 border border-emerald-900/50 space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
            Identify Botanical Specimen:
          </label>
          <div className="flex gap-2">
            <select
              value={selectedGuess}
              onChange={(e) => setSelectedGuess(e.target.value)}
              className="flex-1 bg-zinc-900 border border-emerald-800/60 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">Choose species from PlantDex catalog...</option>
              {CROPS.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {crop.name} — {crop.scientificName} ({crop.rarity})
                </option>
              ))}
            </select>

            <button
              onClick={executeThrow}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-950 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Quick Toss
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-600/80 text-center text-xs font-semibold text-emerald-200">
          {feedback}
        </div>
      )}
    </div>
  );
};
