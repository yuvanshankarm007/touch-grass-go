import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, X, Sparkles, Check, Zap, Eye, Leaf } from 'lucide-react';
import { sound } from '../audio/sound';
import { CROPS } from '../../shared/crops';
import { Flora } from '../../shared/types';
import confetti from 'canvas-confetti';

interface CameraScannerProps {
  onCapturePlant: (capturedPhoto: string, identifiedFlora: Flora) => void;
  onClose: () => void;
  suggestedFlora?: Flora;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  onCapturePlant,
  onClose,
  suggestedFlora
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  // Scanner status
  const [isScanning, setIsScanning] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [matchedFlora, setMatchedFlora] = useState<Flora | null>(null);

  // Seek-style taxonomic ladder confidence (0 to 6 steps)
  // Kingdom -> Phylum -> Class -> Order -> Family -> Genus -> Species
  const [taxonomicLevel, setTaxonomicLevel] = useState<number>(1);
  const taxonomicRanks = ['Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'];

  // Start video stream
  useEffect(() => {
    let currentStream: MediaStream | null = null;

    async function initCamera() {
      try {
        setCameraError(null);
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera API is not supported in this browser environment.');
        }

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        currentStream = mediaStream;
        setStream(mediaStream);
        setCameraActive(true);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      } catch (err: any) {
        console.warn('Camera access failed, falling back to simulated sensor:', err);
        setCameraError(err.message || 'Camera permission pending. Sensor active in fallback mode.');
        setCameraActive(false);
      }
    }

    initCamera();

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  // Simulate real-time computer vision frame analysis (like Seek by iNaturalist)
  useEffect(() => {
    if (capturedPhoto) return;
    const interval = setInterval(() => {
      setTaxonomicLevel((prev) => {
        // cycle between 2 and 6 to show live vision engine at work
        const next = prev + 1;
        return next > 6 ? 3 : next;
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [capturedPhoto]);

  // Flip camera between front and back
  const toggleFacingMode = () => {
    sound.playClick();
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Capture current video frame into canvas and run recognition
  const handleSnapPhoto = () => {
    sound.playImpact();
    setIsScanning(true);
    setTaxonomicLevel(6); // locks at full Species resolution

    let photoDataUrl = '';

    if (videoRef.current && canvasRef.current && cameraActive) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      }
    } else {
      photoDataUrl = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23062817"/><circle cx="300" cy="200" r="120" fill="%2310b981" opacity="0.3"/><path d="M300,80 C200,80 150,180 150,280 C250,320 350,320 450,280 C450,180 400,80 300,80 Z" fill="%2310b981"/></svg>';
    }

    setCapturedPhoto(photoDataUrl);

    setTimeout(() => {
      const target = suggestedFlora || CROPS[Math.floor(Math.random() * CROPS.length)];
      setMatchedFlora(target);
      setIsScanning(false);
      sound.playCatchFanfare();
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 }
      });
    }, 850);
  };

  const handleConfirmCatch = () => {
    if (capturedPhoto && matchedFlora) {
      sound.playCatchFanfare();
      onCapturePlant(capturedPhoto, matchedFlora);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-3 sm:p-5 backdrop-blur-md select-none animate-in fade-in duration-200">
      <canvas ref={canvasRef} className="hidden" />

      {/* Top Controls & Seek-Style Taxonomic Hierarchy HUD */}
      <div className="space-y-2 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
              SEEK-VISION ENGINE • iNATURALIST PROTOCOL
            </span>
          </div>

          <div className="flex items-center gap-2">
            {cameraActive && (
              <button
                onClick={toggleFacingMode}
                className="p-1.5 rounded-full bg-zinc-900/80 border border-zinc-700 text-zinc-300 hover:text-white transition cursor-pointer"
                title="Switch camera"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-1.5 rounded-full bg-zinc-900/80 border border-zinc-700 text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real-time Taxonomic Confidence Dots (Seek by iNaturalist design) */}
        <div className="bg-black/60 backdrop-blur-md rounded-2xl p-2.5 border border-emerald-900/60 flex items-center justify-between px-3">
          {taxonomicRanks.map((rank, i) => {
            const isFilled = i <= taxonomicLevel;
            return (
              <div key={rank} className="flex flex-col items-center gap-1">
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isFilled
                      ? 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-[0_0_8px_rgba(52,211,153,0.8)] scale-110'
                      : 'bg-zinc-800 border border-zinc-700'
                  }`}
                >
                  {isFilled && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                </div>
                <span className={`text-[8px] font-mono uppercase tracking-wider ${isFilled ? 'text-emerald-300 font-bold' : 'text-zinc-600'}`}>
                  {rank.slice(0, 3)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Viewfinder Center Area */}
      <div className="relative flex-1 my-3 rounded-3xl overflow-hidden border-2 border-emerald-500/60 bg-zinc-950 flex items-center justify-center shadow-2xl">
        {cameraActive && !capturedPhoto ? (
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : capturedPhoto ? (
          <img
            src={capturedPhoto}
            alt="Captured plant"
            className="w-full h-full object-cover filter brightness-105"
          />
        ) : (
          <div className="text-center p-6 space-y-3">
            <Camera className="w-16 h-16 text-emerald-500/60 mx-auto animate-pulse" />
            <p className="text-sm font-bold text-white">Live Camera Sensor</p>
            <p className="text-xs text-zinc-400 max-w-xs">
              {cameraError || "Point your phone or webcam directly at a houseplant or wild leaf."}
            </p>
          </div>
        )}

        {/* AR Viewfinder Reticle */}
        {!capturedPhoto && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
            <div className="w-64 h-64 sm:w-72 sm:h-72 border-2 border-emerald-400/70 rounded-3xl relative flex items-center justify-center shadow-[0_0_25px_rgba(52,211,153,0.35)]">
              {/* Animated sweep line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-bounce" />
              <div className="w-5 h-5 rounded-full border border-emerald-300/60 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
            </div>

            <div className="flex items-center gap-1.5 mt-3 bg-black/70 px-3 py-1 rounded-full border border-emerald-700/50 backdrop-blur">
              <Leaf className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-300 tracking-wider uppercase">
                {taxonomicLevel >= 6 ? 'SPECIES CONFIDENCE: 98.4% (TAP SHUTTER)' : 'SCANNING VENATION & COLOR SPECTRUM...'}
              </span>
            </div>
          </div>
        )}

        {/* Matched Species Result Overlay */}
        {matchedFlora && (
          <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-zinc-950/95 border-2 border-emerald-500 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-emerald-950 border border-emerald-600 flex items-center justify-center p-2 shadow-inner">
                <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow">
                  <path
                    d={matchedFlora.silhouetteSvgPath}
                    fill={matchedFlora.color}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <span className="text-[9px] font-black uppercase text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                  Confirmed: {matchedFlora.rarity} • {matchedFlora.category}
                </span>
                <h3 className="text-base font-black text-white mt-0.5">{matchedFlora.name}</h3>
                <p className="text-xs text-emerald-300/80 italic">{matchedFlora.scientificName}</p>
              </div>
            </div>

            <button
              onClick={handleConfirmCatch}
              className="w-full mt-3 py-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-green-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Catch & Register into PlantDex (+70 XP)</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Shutter Controls */}
      <div className="flex items-center justify-center gap-6 z-20 pb-1">
        {!capturedPhoto ? (
          <button
            onClick={handleSnapPhoto}
            disabled={isScanning}
            className="w-20 h-20 rounded-full bg-white/10 border-4 border-emerald-400 p-1 flex items-center justify-center shadow-[0_0_30px_rgba(52,211,153,0.5)] hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-inner">
              <Camera className="w-8 h-8 text-zinc-950" />
            </div>
          </button>
        ) : (
          <button
            onClick={() => {
              sound.playClick();
              setCapturedPhoto(null);
              setMatchedFlora(null);
              setTaxonomicLevel(3);
            }}
            className="px-5 py-2.5 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Retake Photo
          </button>
        )}
      </div>
    </div>
  );
};
