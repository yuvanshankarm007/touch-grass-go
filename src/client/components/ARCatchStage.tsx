import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Camera, RefreshCw, X, Target, Sparkles, Navigation, CheckCircle2, RotateCcw, Footprints, Shield, Compass, ArrowLeft, ArrowRight } from 'lucide-react';
import { Flora } from '../../shared/types';
import { DELUGE_VARIANTS, DelugeVariantType } from '../../shared/variants';
import { sound } from '../audio/sound';
import { useI18n } from '../i18n/I18nContext';

interface ARCatchStageProps {
  flora: Flora;
  variant: DelugeVariantType;
  coords: { lat: number; lng: number };
  metersWalked: number;
  onCaptured: (photoUrl: string, flora: Flora, variant: DelugeVariantType, coords: { lat: number; lng: number }) => void;
  onFlee: () => void;
}

type CatchState = 'aiming' | 'flying' | 'wobble1' | 'wobble2' | 'wobble3' | 'caught' | 'escaped';

export const ARCatchStage: React.FC<ARCatchStageProps> = ({
  flora,
  variant,
  coords,
  metersWalked,
  onCaptured,
  onFlee
}) => {
  const { t } = useI18n();
  const [catchState, setCatchState] = useState<CatchState>('aiming');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  // AR Spatial Compass & Gyro Tracking
  const [bearingOffset, setBearingOffset] = useState<number>(0);
  const [hasGyro, setHasGyro] = useState<boolean>(false);

  useEffect(() => {
    function handleOrientation(e: DeviceOrientationEvent) {
      if (e.gamma !== null && e.gamma !== undefined) {
        setHasGyro(true);
        const clamped = Math.max(-40, Math.min(40, e.gamma));
        setBearingOffset(clamped);
      }
    }

    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', handleOrientation);
    }
    return () => {
      if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
        window.removeEventListener('deviceorientation', handleOrientation);
      }
    };
  }, []);

  // Ball drag and toss position
  const [ballPos, setBallPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [throwRating, setThrowRating] = useState<string | null>(null);

  // Shrinking Pokemon GO target ring scale
  const [ringScale, setRingScale] = useState(1);

  // Captured snapshot photo
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const variantInfo = DELUGE_VARIANTS[variant];

  // 1. Initialize Real Camera Feed
  useEffect(() => {
    let active = true;

    async function initCamera() {
      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }

        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: cameraFacing,
              width: { ideal: 1280 },
              height: { ideal: 720 }
            },
            audio: false
          });
        } catch {
          // Fallback to any camera (e.g. desktop webcam)
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        if (!active) return;
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            setCameraActive(true);
          };
        }
      } catch (err: any) {
        console.warn('Camera access failed:', err);
        setCameraError('Camera access required for AR Mode. Showing simulated environment.');
      }
    }

    initCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [cameraFacing]);

  // 2. Shrinking Target Ring Timer
  useEffect(() => {
    if (catchState !== 'aiming') return;
    const interval = setInterval(() => {
      setRingScale((prev) => (prev <= 0.25 ? 1.0 : prev - 0.035));
    }, 35);
    return () => clearInterval(interval);
  }, [catchState]);

  // 3. Flick Seed Capsule Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (catchState !== 'aiming') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback on browsers without pointer capture
    }
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setBallPos({ x: dx * 0.6, y: dy * 0.6 });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Safe fallback
    }
    setIsDragging(false);

    const dy = e.clientY - dragStartRef.current.y;
    // Upward flick triggers throw!
    if (dy < -45 || Math.abs(ballPos.y) > 35) {
      launchToss();
    } else {
      setBallPos({ x: 0, y: 0 });
    }
  };

  const launchToss = () => {
    setCatchState('flying');
    sound.playThrow();

    if (ringScale < 0.45) {
      setThrowRating('EXCELLENT THROW! 🎯');
    } else if (ringScale < 0.7) {
      setThrowRating('GREAT THROW! ⭐');
    } else {
      setThrowRating('NICE THROW! 👍');
    }

    // Flight takes 850ms to hit plant in AR
    setTimeout(() => {
      sound.playImpact();
      // Snap frame from camera to create real geotagged photo
      takeARSnapshot();

      // Start 3 Wobbles
      setCatchState('wobble1');
      sound.playWobble();

      setTimeout(() => {
        setCatchState('wobble2');
        sound.playWobble();

        setTimeout(() => {
          setCatchState('wobble3');
          sound.playWobble();

          setTimeout(() => {
            // CAUGHT!
            setCatchState('caught');
            sound.playCatchFanfare();
            confetti({
              particleCount: 120,
              spread: 90,
              origin: { y: 0.5 }
            });
          }, 650);
        }, 650);
      }, 650);
    }, 850);
  };

  // 4. Capture Real-World Frame with Geotag Watermark
  const takeARSnapshot = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 720;
    canvas.height = 960;

    // Draw camera background (or simulated gradient if camera denied)
    if (video && cameraActive) {
      ctx.drawImage(video, 0, 0, 720, 960);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, 960);
      grad.addColorStop(0, '#06130b');
      grad.addColorStop(1, '#0e2b1b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 960);
    }

    // Semi-transparent bottom HUD banner
    ctx.fillStyle = 'rgba(6, 19, 11, 0.85)';
    ctx.fillRect(20, 780, 680, 150);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 780, 680, 150);

    // Text details
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${flora.name} (${variantInfo.label})`, 45, 825);

    ctx.fillStyle = '#34d399';
    ctx.font = 'italic 18px sans-serif';
    ctx.fillText(flora.scientificName, 45, 855);

    ctx.fillStyle = '#9ca3af';
    ctx.font = '16px monospace';
    ctx.fillText(
      `GPS: ${coords.lat.toFixed(4)}°N, ${coords.lng.toFixed(4)}°E • Traveled: ${metersWalked}m`,
      45,
      890
    );

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`TOUCH GRASS GO • BOTANICAL EXPEDITION • ${new Date().toLocaleDateString()}`, 45, 915);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setSnapshotUrl(dataUrl);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-between overflow-hidden select-none">
      {/* 1. Full-Screen Live Video Feed (AR Background) */}
      <video
        ref={videoRef}
        playsInline
        autoPlay
        muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
          cameraActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Simulated Garden Environment Fallback (if camera permission denied) */}
      {!cameraActive && (
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950 via-zinc-950 to-emerald-950/90 flex flex-col items-center justify-center text-center p-6">
          <div className="w-32 h-32 rounded-full bg-emerald-900/30 border border-emerald-500/40 animate-ping absolute" />
          <Camera className="w-12 h-12 text-emerald-400 mb-3 opacity-60" />
          <p className="text-xs text-zinc-400 max-w-xs">{cameraError || 'Activating AR Lens...'}</p>
        </div>
      )}

      {/* Canvas for generating snapshot */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 2. Top AR Header HUD */}
      <div className="relative z-20 w-full max-w-md p-4 flex items-center justify-between">
        <button
          onClick={() => {
            sound.playClick();
            onFlee();
          }}
          className="p-2.5 rounded-2xl bg-black/70 border border-emerald-900/80 text-zinc-300 hover:text-white backdrop-blur-md shadow-xl flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          <X className="w-4 h-4 text-rose-400" /> {t('arRunAway')}
        </button>

        {/* Plant Species & Variant Badge */}
        <div
          className="px-3.5 py-1.5 rounded-2xl border backdrop-blur-md shadow-2xl flex items-center gap-2"
          style={{
            backgroundColor: variantInfo.glowColor + '25',
            borderColor: variantInfo.glowColor
          }}
        >
          <Sparkles className="w-4 h-4 animate-spin duration-3000" style={{ color: variantInfo.glowColor }} />
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-white flex items-center gap-1">
              <span>{flora.name}</span>
              <span className="text-[9px] px-1 rounded font-bold text-black" style={{ backgroundColor: variantInfo.glowColor }}>
                {variantInfo.label}
              </span>
            </div>
            <div className="text-[9px] text-zinc-300 font-mono">
              {coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E
            </div>
          </div>
        </div>

        {/* Camera Flip Button */}
        <button
          onClick={() => {
            sound.playClick();
            setCameraFacing((prev) => (prev === 'environment' ? 'user' : 'environment'));
          }}
          className="p-2.5 rounded-2xl bg-black/70 border border-emerald-900/80 text-emerald-400 hover:text-white backdrop-blur-md shadow-xl cursor-pointer"
          title="Flip Camera"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* 3. Center AR Target Area (The Wild Plant in Real Space) */}
      <div className="relative z-10 flex-1 w-full max-w-md flex flex-col items-center justify-center">
        {/* Spatial Compass HUD Guidance */}
        {catchState === 'aiming' && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-2 z-30">
            {Math.abs(bearingOffset) > 12 ? (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/80 text-amber-300 text-xs font-black tracking-wider uppercase animate-pulse shadow-lg backdrop-blur-md">
                {bearingOffset > 12 ? (
                  <>
                    <span>{t('arPanRight')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span className="font-mono text-[10px]">+{Math.round(bearingOffset)}°</span>
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t('arPanLeft')}</span>
                    <span className="font-mono text-[10px]">{Math.round(bearingOffset)}°</span>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-400 text-emerald-300 text-xs font-black tracking-wider uppercase backdrop-blur-md shadow-[0_0_15px_rgba(52,211,153,0.6)]">
                <Target className="w-3.5 h-3.5 animate-spin duration-3000" />
                <span>{t('arLocked')}</span>
              </div>
            )}
          </div>
        )}

        {/* Desktop / Non-Gyro Manual Camera Pan Slider */}
        {!hasGyro && catchState === 'aiming' && (
          <div className="absolute top-11 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 rounded-xl bg-black/60 border border-zinc-700/60 backdrop-blur-sm z-30">
            <Compass className="w-3 h-3 text-zinc-400" />
            <span className="text-[10px] text-zinc-400 font-bold uppercase">{t('arPanLens')}</span>
            <input
              type="range"
              min="-35"
              max="35"
              value={bearingOffset}
              onChange={(e) => setBearingOffset(parseFloat(e.target.value))}
              className="w-24 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
            />
          </div>
        )}

        {/* Plant Model (disappears into capsule when caught or wobbling) */}
        {catchState === 'aiming' && (
          <div
            className="relative flex flex-col items-center justify-center animate-bounce duration-1000 transition-transform duration-100"
            style={{
              transform: `translateX(${bearingOffset * -4.5}px)`
            }}
          >
            {/* Shrinking Pokémon GO Capture Target Ring */}
            <div
              style={{
                transform: `scale(${ringScale})`,
                borderColor: variantInfo.glowColor
              }}
              className="absolute w-44 h-44 rounded-full border-2 border-dashed transition-transform duration-75 pointer-events-none"
            />

            {/* Static Reticle Frame */}
            <div className="absolute w-52 h-52 rounded-full border border-white/30 pointer-events-none" />

            {/* Floating Wild Botanical Model */}
            <div
              className="w-36 h-36 rounded-3xl bg-black/40 border-2 backdrop-blur-sm p-4 flex items-center justify-center shadow-2xl"
              style={{
                borderColor: variantInfo.glowColor,
                boxShadow: `0 0 35px ${variantInfo.glowColor}90`
              }}
            >
              <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow-[0_0_20px_rgba(52,211,153,0.9)]">
                <path d={flora.silhouetteSvgPath} fill={flora.color} stroke="#ffffff" strokeWidth="1.8" />
              </svg>
            </div>

            {/* Shadow beneath plant in AR */}
            <div className="w-32 h-4 rounded-full bg-black/60 blur-[3px] mt-3" />
          </div>
        )}

        {/* Wobbling / Capturing Seed Capsule in Center */}
        {['flying', 'wobble1', 'wobble2', 'wobble3'].includes(catchState) && (
          <div className="flex flex-col items-center justify-center">
            <div
              className={`w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-green-700 border-4 border-white shadow-[0_0_35px_rgba(52,211,153,0.9)] flex items-center justify-center ${
                catchState === 'wobble1' ? '-rotate-12 translate-x-2' : ''
              } ${catchState === 'wobble2' ? 'rotate-12 -translate-x-2' : ''} ${
                catchState === 'wobble3' ? '-rotate-6' : ''
              } transition-transform duration-200`}
            >
              <div className="w-6 h-6 rounded-full bg-white border-2 border-emerald-900 flex items-center justify-center animate-ping">
                🌱
              </div>
            </div>
            <div className="mt-4 px-4 py-1.5 rounded-full bg-black/80 border border-emerald-500 text-xs font-black uppercase tracking-widest text-emerald-300 animate-pulse">
              {throwRating || 'Seed Capsule Absorbing...'}
            </div>
          </div>
        )}

        {/* Caught Celebration Modal */}
        {catchState === 'caught' && (
          <div className="bg-zinc-950/95 border-4 border-emerald-400 rounded-3xl p-6 text-center space-y-4 max-w-xs shadow-2xl backdrop-blur-xl animate-in zoom-in-95">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-700">
              {t('arCaughtBadge')}
            </span>

            {snapshotUrl ? (
              <img
                src={snapshotUrl}
                alt="AR Capture"
                className="w-48 h-48 mx-auto object-cover rounded-2xl border-2 border-emerald-400 shadow-xl"
              />
            ) : (
              <div className="w-24 h-24 mx-auto rounded-2xl bg-emerald-950 border-2 border-emerald-400 p-2 flex items-center justify-center">
                <svg viewBox="0 0 100 110" className="w-full h-full">
                  <path d={flora.silhouetteSvgPath} fill={flora.color} stroke="#ffffff" strokeWidth="1.8" />
                </svg>
              </div>
            )}

            <div>
              <h3 className="text-xl font-black text-white">{flora.name}</h3>
              <p className="text-xs text-emerald-400 font-bold">{variantInfo.label}</p>
              <p className="text-[10px] text-zinc-400 font-mono mt-1">
                Geotag: {coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E
              </p>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                onCaptured(snapshotUrl || '', flora, variant, coords);
              }}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl cursor-pointer"
            >
              {t('arSaveGarden')}
            </button>
          </div>
        )}
      </div>

      {/* 4. Bottom Flick-to-Toss Interaction Area */}
      {catchState === 'aiming' && (
        <div className="relative z-20 w-full max-w-md pb-6 flex flex-col items-center">
          <div className="mb-2 px-3.5 py-1 rounded-full bg-black/80 border border-emerald-700/60 backdrop-blur-md text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5 animate-pulse shadow-lg">
            <Target className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('arFlickHint')}</span>
          </div>

          {/* Draggable Seed Capsule */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{
              transform: `translate(${ballPos.x}px, ${ballPos.y}px)`
            }}
            className="w-18 h-18 rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-green-700 border-4 border-white/95 shadow-[0_0_30px_rgba(52,211,153,0.9)] flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-105 transition-transform touch-none"
          >
            <div className="w-7 h-7 rounded-full bg-white border-2 border-emerald-950 flex items-center justify-center shadow-inner">
              <span className="text-xs">🌱</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
