import React, { useState, useRef } from 'react';
import { Flora, FloraRarity } from '../../shared/types';
import { Lock, Sparkles } from 'lucide-react';
import { sound } from '../audio/sound';

interface HoloCardProps {
  crop: Flora;
  isUnlocked: boolean;
  onClick: () => void;
}

export const HoloCard: React.FC<HoloCardProps> = ({ crop, isUnlocked, onClick }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotX, setRotX] = useState(0);
  const [rotY, setRotY] = useState(0);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // 3D tilt angles (max 15 deg)
    const rotateY = ((x - centerX) / centerX) * 14;
    const rotateX = -((y - centerY) / centerY) * 14;

    setRotX(rotateX);
    setRotY(rotateY);
    setGlarePos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotX(0);
    setRotY(0);
  };

  const isHolo = crop.rarity === 'Rare' || crop.rarity === 'Legendary';

  return (
    <div
      ref={cardRef}
      onClick={() => {
        sound.playClick();
        onClick();
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(${isHovered ? 1.04 : 1}, ${isHovered ? 1.04 : 1}, 1)`,
        transition: isHovered ? 'transform 0.08s ease-out' : 'transform 0.4s ease-out'
      }}
      className={`relative rounded-2xl p-4 border flex flex-col items-center justify-between text-center overflow-hidden min-h-[190px] cursor-pointer shadow-xl ${
        isUnlocked
          ? isHolo
            ? 'bg-gradient-to-br from-zinc-900 via-emerald-950 to-zinc-950 border-emerald-500/80 shadow-emerald-950/60'
            : 'bg-zinc-900/90 border-emerald-800/60 shadow-black'
          : 'bg-zinc-950/80 border-zinc-900 opacity-60'
      }`}
    >
      {/* Holographic Rainbow Specular Glare (for Rare/Legendary cards) */}
      {isUnlocked && isHolo && isHovered && (
        <div
          className="absolute inset-0 pointer-events-none mix-blend-color-dodge opacity-70 transition-opacity"
          style={{
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.8) 0%, rgba(244, 114, 182, 0.5) 25%, rgba(56, 189, 248, 0.4) 50%, rgba(52, 211, 153, 0.3) 75%, transparent 100%)`
          }}
        />
      )}

      {/* Top Header Tag */}
      <div className="w-full flex items-center justify-between text-[10px] z-10">
        <span
          className={`px-2 py-0.5 rounded-full font-black uppercase tracking-wider border shadow-sm ${
            crop.rarity === 'Legendary'
              ? 'bg-purple-950 text-purple-300 border-purple-500'
              : crop.rarity === 'Rare'
              ? 'bg-amber-950 text-amber-300 border-amber-500'
              : crop.rarity === 'Uncommon'
              ? 'bg-cyan-950 text-cyan-300 border-cyan-600'
              : 'bg-emerald-950 text-emerald-300 border-emerald-700'
          }`}
        >
          {crop.rarity}
        </span>
        <span className="text-zinc-500 font-mono text-[9px] uppercase tracking-widest">
          #{crop.id.slice(0, 3)}
        </span>
      </div>

      {/* Art Silhouette or Full Specimen */}
      <div className="w-20 h-20 my-2 flex items-center justify-center z-10">
        {isUnlocked ? (
          <svg
            viewBox="0 0 100 110"
            className={`w-full h-full transition-transform duration-300 ${isHovered ? 'scale-110 drop-shadow-[0_0_15px_rgba(52,211,153,0.8)]' : 'drop-shadow-md'}`}
          >
            <path
              d={crop.silhouetteSvgPath}
              fill={crop.color}
              stroke="#ecfdf5"
              strokeWidth="1.4"
            />
          </svg>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600">
            <Lock className="w-7 h-7 mb-1 text-zinc-700" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-600">Locked</span>
          </div>
        )}
      </div>

      {/* Title & Classification */}
      <div className="w-full z-10">
        <div className="text-xs font-black text-white truncate tracking-tight">
          {isUnlocked ? crop.name : '???'}
        </div>
        <div className="text-[10px] text-emerald-400/90 italic truncate">
          {isUnlocked ? crop.scientificName : 'Undiscovered Flora'}
        </div>
      </div>
    </div>
  );
};
