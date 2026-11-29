import React, { useState } from 'react';
import { Camera, MapPin, ThumbsUp, Share2, Plus, Sparkles, Filter, CheckCircle2, MessageCircle, ExternalLink, X } from 'lucide-react';
import { PlantSpotting, Flora } from '../../shared/types';
import { CROPS } from '../../shared/crops';
import { DELUGE_VARIANTS, DelugeVariantType } from '../../shared/variants';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface PlantSpottingsFeedProps {
  spottings: PlantSpotting[];
  onAddSpotting: (spotting: Omit<PlantSpotting, 'id' | 'upvotes' | 'createdAt'>) => void;
  onUpvoteSpotting: (spottingId: string) => void;
  onSelectSpottingOnMap?: (coords: { lat: number; lng: number }) => void;
  currentCoords: { lat: number; lng: number };
  username: string;
}

export const PlantSpottingsFeed: React.FC<PlantSpottingsFeedProps> = ({
  spottings,
  onAddSpotting,
  onUpvoteSpotting,
  onSelectSpottingOnMap,
  currentCoords,
  username
}) => {
  const [filter, setFilter] = useState<'recent' | 'top' | 'rare'>('recent');
  const [showPostModal, setShowPostModal] = useState(false);

  // Form state
  const [selectedCropId, setSelectedCropId] = useState(CROPS[0].id);
  const [selectedVariant, setSelectedVariant] = useState<DelugeVariantType>('Normal');
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [shareToReddit, setShareToReddit] = useState(true);
  const [redditPostSuccess, setRedditPostSuccess] = useState<string | null>(null);

  const selectedCrop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;

    sound.playCatchFanfare();
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });

    onAddSpotting({
      userId: 'current_user',
      username,
      floraId: selectedCrop.id,
      floraName: selectedCrop.name,
      variant: selectedVariant,
      photoUrl: photoUrl || undefined,
      notes: notes.trim(),
      coords: {
        lat: currentCoords.lat,
        lng: currentCoords.lng,
        locationName: 'Local Botanical Spotting'
      },
      sharedToReddit: shareToReddit
    });

    if (shareToReddit) {
      setRedditPostSuccess(`Posted to r/TouchGrassDev: "🌿 Wild ${selectedCrop.name} (${selectedVariant}) Spotted!"`);
      setTimeout(() => setRedditPostSuccess(null), 4000);
    }

    setShowPostModal(false);
    setNotes('');
    setPhotoUrl('');
  };

  const filteredSpottings = [...spottings].sort((a, b) => {
    if (filter === 'top') return b.upvotes - a.upvotes;
    if (filter === 'rare') {
      const isRare = (v: string) => (v !== 'Normal' ? 1 : 0);
      return isRare(b.variant) - isRare(a.variant);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-3">
      {/* Header & Post Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <span>Plant Sightings & Reddit Feed</span>
            <span className="text-[10px] font-black uppercase bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-800">
              Live
            </span>
          </h3>
          <p className="text-xs text-zinc-400">Crowdsourced wild flora spottings verified by GPS</p>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            setShowPostModal(true);
          }}
          className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-950 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Log Spotting
        </button>
      </div>

      {/* Reddit Post Toast Alert */}
      {redditPostSuccess && (
        <div className="p-2.5 rounded-xl bg-orange-950/90 border border-orange-500/80 text-orange-200 text-xs font-bold flex items-center gap-2 shadow-lg animate-in slide-in-from-top">
          <Share2 className="w-4 h-4 text-orange-400 shrink-0" />
          <span>{redditPostSuccess}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 text-xs">
        <button
          onClick={() => setFilter('recent')}
          className={`px-3 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer ${
            filter === 'recent'
              ? 'bg-emerald-600 text-white border-emerald-400 shadow'
              : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
          }`}
        >
          Recent Sightings
        </button>
        <button
          onClick={() => setFilter('top')}
          className={`px-3 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer ${
            filter === 'top'
              ? 'bg-emerald-600 text-white border-emerald-400 shadow'
              : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
          }`}
        >
          Top Upvoted
        </button>
        <button
          onClick={() => setFilter('rare')}
          className={`px-3 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition cursor-pointer ${
            filter === 'rare'
              ? 'bg-emerald-600 text-white border-emerald-400 shadow'
              : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
          }`}
        >
          Rare Variants ✨
        </button>
      </div>

      {/* Spottings Feed Cards */}
      <div className="space-y-2.5">
        {filteredSpottings.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs rounded-2xl bg-zinc-950 border border-zinc-800">
            No spottings logged yet. Be the first to spot a wild plant in your neighborhood!
          </div>
        ) : (
          filteredSpottings.map((spot) => {
            const crop = CROPS.find((c) => c.id === spot.floraId) || CROPS[0];
            const variantInfo = DELUGE_VARIANTS[spot.variant as DelugeVariantType] || DELUGE_VARIANTS.Normal;

            return (
              <div
                key={spot.id}
                className="p-3.5 rounded-2xl bg-zinc-900/90 border border-emerald-900/50 hover:border-emerald-700/80 transition shadow-xl space-y-2.5"
              >
                {/* User Info & Reddit Tag */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500 flex items-center justify-center text-[11px]">
                      🌱
                    </div>
                    <div>
                      <span className="font-bold text-white">{spot.username}</span>
                      <span className="text-[10px] text-zinc-400 ml-1.5">
                        {new Date(spot.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {spot.sharedToReddit && (
                    <span className="text-[9px] font-black uppercase text-orange-300 bg-orange-950/80 px-2 py-0.5 rounded-full border border-orange-700 flex items-center gap-1">
                      <Share2 className="w-2.5 h-2.5" /> r/TouchGrassDev
                    </span>
                  )}
                </div>

                {/* Plant Species & Variant Banner */}
                <div className="flex items-center justify-between bg-zinc-950/80 p-2 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-700 p-1 flex items-center justify-center">
                      <svg viewBox="0 0 100 110" className="w-full h-full">
                        <path d={crop.silhouetteSvgPath} fill={crop.color} stroke="#ffffff" strokeWidth="1.5" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-black text-white">{spot.floraName}</div>
                      <div className="text-[10px] text-zinc-400 italic">{crop.scientificName}</div>
                    </div>
                  </div>

                  <span
                    className="text-[10px] font-black px-2 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: variantInfo.glowColor + '20',
                      borderColor: variantInfo.glowColor,
                      color: variantInfo.glowColor
                    }}
                  >
                    {variantInfo.label}
                  </span>
                </div>

                {/* Photo (if attached) */}
                {spot.photoUrl && (
                  <div className="w-full h-44 rounded-xl overflow-hidden border border-emerald-900/60 relative">
                    <img src={spot.photoUrl} alt={spot.floraName} className="w-full h-full object-cover" />
                    <div className="absolute bottom-1 right-2 px-2 py-0.5 rounded bg-black/80 text-[9px] font-mono text-zinc-300 border border-zinc-700">
                      AR Lens Verified
                    </div>
                  </div>
                )}

                {/* Field Notes */}
                <p className="text-xs text-zinc-300 leading-relaxed font-medium">"{spot.notes}"</p>

                {/* Bottom Bar: GPS Location & Upvote */}
                <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80 text-xs">
                  <button
                    onClick={() => {
                      if (onSelectSpottingOnMap) {
                        onSelectSpottingOnMap(spot.coords);
                      }
                    }}
                    className="flex items-center gap-1.5 text-[10px] text-emerald-400 hover:text-emerald-300 font-mono cursor-pointer"
                    title="View coordinates on GPS map"
                  >
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {spot.coords.lat.toFixed(4)}°N, {spot.coords.lng.toFixed(4)}°E
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      onUpvoteSpotting(spot.id);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      spot.hasUpvoted
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${spot.hasUpvoted ? 'text-emerald-400 fill-emerald-400' : ''}`} />
                    <span>{spot.upvotes}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Log Spotting Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-emerald-500 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>Log Wild Plant Spotting</span>
              </h3>
              <button
                onClick={() => setShowPostModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Plant Species Picker */}
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                  Plant Species
                </label>
                <select
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-3 py-2 text-xs font-bold focus:border-emerald-500 outline-none"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Variant Picker */}
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                  Variant Class
                </label>
                <select
                  value={selectedVariant}
                  onChange={(e) => setSelectedVariant(e.target.value as DelugeVariantType)}
                  className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-3 py-2 text-xs font-bold focus:border-emerald-500 outline-none"
                >
                  <option value="Normal">Normal (Standard)</option>
                  <option value="Variegated">Variegated ✨ (Shiny)</option>
                  <option value="Chrome">Chrome 🛡️ (Metallic)</option>
                  <option value="Shadow">Shadow 🌑 (Bioluminescent)</option>
                  <option value="Mirage">Mirage 🔮 (Spectral)</option>
                </select>
              </div>

              {/* Field Notes */}
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                  Expedition Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Discovered growing near the community park stone path! Leaves look healthy."
                  rows={3}
                  className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl p-2.5 text-xs focus:border-emerald-500 outline-none resize-none"
                  required
                />
              </div>

              {/* Auto GPS Location Badge */}
              <div className="p-2 rounded-xl bg-zinc-900/80 border border-emerald-900 flex items-center justify-between text-[11px] font-mono text-zinc-300">
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <MapPin className="w-3.5 h-3.5" /> GPS Geotag:
                </span>
                <span>
                  {currentCoords.lat.toFixed(4)}°N, {currentCoords.lng.toFixed(4)}°E
                </span>
              </div>

              {/* Post to Reddit Toggle */}
              <label className="flex items-center gap-2 p-2 rounded-xl bg-orange-950/40 border border-orange-900/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareToReddit}
                  onChange={(e) => setShareToReddit(e.target.checked)}
                  className="w-4 h-4 accent-orange-500 rounded"
                />
                <span className="text-xs text-orange-200 font-bold flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-orange-400" /> Also post to r/TouchGrassDev
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg cursor-pointer"
              >
                PUBLISH EXPEDITION SPOTTING
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
