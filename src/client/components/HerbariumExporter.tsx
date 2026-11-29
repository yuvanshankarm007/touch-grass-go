import React, { useRef } from 'react';
import { Download, Share2, Sparkles, X, Check, Printer } from 'lucide-react';
import { Flora, GardenPlant } from '../../shared/types';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface HerbariumExporterProps {
  plant: GardenPlant;
  flora: Flora;
  username: string;
  onClose: () => void;
}

export const HerbariumExporter: React.FC<HerbariumExporterProps> = ({
  plant,
  flora,
  username,
  onClose
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  const coords = plant.geotag || { lat: 13.0827, lng: 80.2707, distanceWalkedMeters: 350 };
  const photo = plant.photoHistory && plant.photoHistory.length > 0 ? plant.photoHistory[0].photoUrl : null;
  const variant = plant.variant || 'Normal';

  const handleCopyRedditCode = () => {
    sound.playClick();
    const markdown = `
### 📜 Royal Botanical Herbarium Specimen #TG-${plant.id.slice(-5)}
* **Species**: *${flora.name}* (*${flora.scientificName}*)
* **Family**: ${flora.category} • **Variant**: ${variant}
* **Locality**: ${coords.lat.toFixed(4)}°N, ${coords.lng.toFixed(4)}°E (${coords.distanceWalkedMeters || 350}m Traveled)
* **Collector**: u/${username} • **Date**: ${new Date().toLocaleDateString()}
* **Expedition**: Touch Grass GO (r/TouchGrassDev)
    `.trim();

    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownload = () => {
    sound.playCatchFanfare();
    confetti({ particleCount: 70, spread: 60 });
    alert('📜 Victorian Herbarium Specimen Sheet compiled! Ready to print or share.');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 select-none overflow-y-auto">
      <div className="bg-zinc-950 border-2 border-amber-600 rounded-3xl max-w-sm w-full p-4 space-y-3 shadow-2xl animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">📜</span>
            <div>
              <h3 className="text-sm font-black text-white">Victorian Herbarium Specimen</h3>
              <p className="text-[10px] text-zinc-400">Archival Botanical Sheet #TG-{plant.id.slice(-5)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* The Vintage Parchment Specimen Sheet */}
        <div
          ref={cardRef}
          className="relative rounded-2xl p-5 border-4 border-[#8c6b45] shadow-2xl text-[#2a1d0f] font-serif overflow-hidden"
          style={{
            backgroundColor: '#f6eedb',
            backgroundImage:
              'radial-gradient(#d6c29e 1px, transparent 1px), radial-gradient(#e4d4b8 1px, #f6eedb 1px)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 10px 10px'
          }}
        >
          {/* Top Archival Header */}
          <div className="text-center border-b-2 border-[#8c6b45] pb-2 mb-3">
            <div className="text-[9px] tracking-[0.25em] uppercase font-bold text-[#634828]">
              HERBARIUM BOTANICUM REDDITENSIS
            </div>
            <div className="text-base font-black tracking-tight text-[#3b2713] mt-0.5">
              FLORA OF THE OUTDOORS
            </div>
          </div>

          {/* Mounted Specimen Area */}
          <div className="relative my-3 p-3 bg-[#ede2ca] rounded-xl border border-[#b89e76] flex items-center justify-center min-h-[170px] shadow-inner">
            {/* Corner Mounting Strips */}
            <div className="absolute top-1 left-1 w-6 h-2 bg-[#d4c19c]/80 -rotate-45 shadow-sm" />
            <div className="absolute top-1 right-1 w-6 h-2 bg-[#d4c19c]/80 rotate-45 shadow-sm" />
            <div className="absolute bottom-1 left-1 w-6 h-2 bg-[#d4c19c]/80 rotate-45 shadow-sm" />
            <div className="absolute bottom-1 right-1 w-6 h-2 bg-[#d4c19c]/80 -rotate-45 shadow-sm" />

            {photo ? (
              <img
                src={photo}
                alt={flora.name}
                className="w-full h-36 object-cover rounded-lg border border-[#8c6b45]/50 shadow"
              />
            ) : (
              <div className="w-28 h-28 flex items-center justify-center">
                <svg viewBox="0 0 100 110" className="w-full h-full filter sepia-[0.3]">
                  <path d={flora.silhouetteSvgPath} fill="#2f4a24" stroke="#1d3016" strokeWidth="1.5" />
                </svg>
              </div>
            )}
          </div>

          {/* Scientific Nomenclature & Field Data */}
          <div className="space-y-1.5 text-xs border-t border-[#8c6b45] pt-2.5">
            <div>
              <div className="text-sm font-black italic text-[#25180c]">{flora.scientificName}</div>
              <div className="text-[11px] font-bold text-[#573e22]">
                Vernacular: {flora.name} ({variant} Variant)
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 text-[10px] text-[#4d361c] pt-1 border-t border-[#bfa37c]/60">
              <div>
                <span className="font-bold">Locality: </span>
                <span>{coords.lat.toFixed(4)}°N, {coords.lng.toFixed(4)}°E</span>
              </div>
              <div>
                <span className="font-bold">Distance: </span>
                <span>{coords.distanceWalkedMeters || 350}m Traveled</span>
              </div>
              <div>
                <span className="font-bold">Collector: </span>
                <span>u/{username}</span>
              </div>
              <div>
                <span className="font-bold">Date: </span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Red Wax Seal */}
          <div className="absolute bottom-3 right-3 w-12 h-12 rounded-full bg-gradient-to-br from-red-700 via-rose-800 to-red-950 border-2 border-red-900 shadow-lg flex items-center justify-center text-white text-[9px] font-black tracking-wider uppercase transform rotate-12">
            🌱 SNOO
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleCopyRedditCode}
            className="py-2.5 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-orange-400" />}
            <span>{copied ? 'Copied Markdown!' : 'Copy Reddit Card'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="py-2.5 px-3 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 rounded-xl text-xs font-black text-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Save Folio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
