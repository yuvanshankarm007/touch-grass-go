import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass, Navigation, Footprints, Droplets, Sparkles, MapPin, Target, Eye, RotateCw, Play, Pause, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Gift, CloudRain, Sun, Moon, Volume2, VolumeX, BookOpenCheck, Wind } from 'lucide-react';
import { sound } from '../audio/sound';
import { natureSoundscape } from '../audio/natureSynth';
import { CROPS } from '../../shared/crops';
import { Flora } from '../../shared/types';
import { DELUGE_VARIANTS, DelugeVariantType, rollDelugeVariant } from '../../shared/variants';
import { fetchRealWorldWeather, RealWorldWeather } from '../services/weather';
import { audioGuide } from '../services/audioGuide';
import { ExpeditionMemoir } from './ExpeditionMemoir';
import { useI18n } from '../i18n/I18nContext';
import confetti from 'canvas-confetti';

interface GPSWorldMapProps {
  onStartARCatch: (flora: Flora, variant: DelugeVariantType, coords: { lat: number; lng: number }) => void;
  metersWalked: number;
  onUpdateMeters: (newMeters: number) => void;
  onUnlockDex: (floraId: string) => void;
}

interface WildSpawn {
  id: string;
  flora: Flora;
  variant: DelugeVariantType;
  lat: number;
  lng: number;
  distanceMeters: number;
}

interface BotanicalStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  cooldownUntil: number; // timestamp
}

// Haversine distance in meters
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function getOffsetCoords(lat: number, lon: number, distanceMeters: number, bearingDeg: number) {
  const R = 6371e3;
  const brng = (bearingDeg * Math.PI) / 180;
  const d = distanceMeters / R;
  const lat1 = (lat * Math.PI) / 180;
  const lon1 = (lon * Math.PI) / 180;

  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng));
  const lon2 =
    lon1 +
    Math.atan2(Math.sin(brng) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));

  return {
    lat: (lat2 * 180) / Math.PI,
    lng: (lon2 * 180) / Math.PI
  };
}

export const GPSWorldMap: React.FC<GPSWorldMapProps> = ({
  onStartARCatch,
  metersWalked,
  onUpdateMeters,
  onUnlockDex
}) => {
  const { t } = useI18n();
  // Default starting position (e.g. City Garden or user's real coordinates)
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 13.0827, lng: 80.2707 });
  const [gpsLocked, setGpsLocked] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);

  const [wildSpawns, setWildSpawns] = useState<WildSpawn[]>([]);
  const [botanicalStops, setBotanicalStops] = useState<BotanicalStop[]>([]);
  const [activeStop, setActiveStop] = useState<BotanicalStop | null>(null);
  const [stopSpinning, setStopSpinning] = useState(false);
  const [weather, setWeather] = useState<RealWorldWeather | null>(null);
  const [audioGuideActive, setAudioGuideActive] = useState(false);
  const [natureSoundActive, setNatureSoundActive] = useState(false);

  useEffect(() => {
    fetchRealWorldWeather(coords.lat, coords.lng).then((w) => setWeather(w));
  }, [coords.lat, coords.lng]);

  // Spore Incubator (walk 500m to hatch rare flora)
  const [incubatingSeed, setIncubatingSeed] = useState<{ flora: Flora; targetMeters: number; startMeters: number }>({
    flora: CROPS.find((c) => c.id === 'ghostorchid') || CROPS[3],
    targetMeters: 500,
    startMeters: 0
  });
  const [hatchedModal, setHatchedModal] = useState<Flora | null>(null);

  // Desktop Walk Simulator
  const [walkSpeedMultiplier, setWalkSpeedMultiplier] = useState(1);
  const [isAutoWalking, setIsAutoWalking] = useState(false);

  const [showMemoir, setShowMemoir] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const playerMarkerRef = useRef<L.Marker | null>(null);
  const playerRadarCircleRef = useRef<L.Circle | null>(null);
  const trailPathRef = useRef<[number, number][]>([[coords.lat, coords.lng]]);
  const polylineRef = useRef<L.Polyline | null>(null);
  const spawnMarkersRef = useRef<L.Marker[]>([]);
  const stopMarkersRef = useRef<L.Marker[]>([]);
  const prevCoordsRef = useRef<{ lat: number; lng: number }>(coords);

  // 1. Initialize Real GPS Watcher
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      console.warn('Geolocation not supported on this browser');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setGpsAccuracy(Math.round(accuracy));
        setGpsLocked(true);

        const dist = getDistanceMeters(prevCoordsRef.current.lat, prevCoordsRef.current.lng, latitude, longitude);
        if (dist > 1 && dist < 100) {
          // Real human walking step detected!
          onUpdateMeters(metersWalked + Math.round(dist));
        }

        prevCoordsRef.current = { lat: latitude, lng: longitude };
        setCoords({ lat: latitude, lng: longitude });
      },
      (err) => {
        console.warn('GPS watch error:', err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [metersWalked]);

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Dark tactical grid canvas base (100% offline & Devvit CSP-safe fallback)
    const map = L.map(mapContainerRef.current, {
      center: [coords.lat, coords.lng],
      zoom: 18,
      zoomControl: false,
      attributionControl: false
    });

    const TacticalGridLayer = L.GridLayer.extend({
      createTile: function (tileCoords: L.Coords) {
        const tile = document.createElement('canvas');
        const size = this.getTileSize();
        tile.width = size.x;
        tile.height = size.y;
        const ctx = tile.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#09150f';
          ctx.fillRect(0, 0, size.x, size.y);

          // Fine botanical blueprint grid
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
          ctx.lineWidth = 1;
          for (let i = 0; i <= size.x; i += 32) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, size.y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(size.x, i);
            ctx.stroke();
          }

          // Tile sector border + coordinate watermark
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.16)';
          ctx.strokeRect(0, 0, size.x, size.y);
          ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
          ctx.font = '10px monospace';
          ctx.fillText(`SEC ${tileCoords.x}:${tileCoords.y}`, 8, 16);
        }
        return tile;
      }
    });
    new (TacticalGridLayer as any)().addTo(map);

    // Keyless OpenStreetMap tiles styled dark emerald; transparent fallback prevents broken-tile icons if CSP/offline blocks tiles
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      className: 'dark-botanical-tiles',
      errorTileUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    }).addTo(map);

    // Add Player Avatar Marker
    const playerIcon = L.divIcon({
      className: 'custom-player-icon',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-10 h-10 rounded-full bg-emerald-500/30 border-2 border-emerald-400 animate-ping absolute"></div>
          <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 border-2 border-white shadow-[0_0_15px_rgba(52,211,153,0.9)] flex items-center justify-center text-lg z-10">
            🌱
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });

    const marker = L.marker([coords.lat, coords.lng], { icon: playerIcon }).addTo(map);
    playerMarkerRef.current = marker;

    // 50m Interaction Radius Circle (Pokemon GO interaction ring)
    const circle = L.circle([coords.lat, coords.lng], {
      radius: 50,
      color: '#10b981',
      fillColor: '#10b981',
      fillOpacity: 0.12,
      weight: 1.5,
      dashArray: '4, 4'
    }).addTo(map);
    playerRadarCircleRef.current = circle;

    // Glowing Footstep Flower Trail (Pikmin Bloom mechanic)
    const trailLine = L.polyline([[coords.lat, coords.lng]], {
      color: '#34d399',
      weight: 4,
      opacity: 0.85,
      dashArray: '6, 8'
    }).addTo(map);
    polylineRef.current = trailLine;

    mapRef.current = map;

    // Generate initial spawns
    generateSpawnsAroundCoords(coords.lat, coords.lng);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 3. Update player position on map when coords change
  useEffect(() => {
    if (!mapRef.current) return;

    if (playerMarkerRef.current) {
      playerMarkerRef.current.setLatLng([coords.lat, coords.lng]);
    }
    if (playerRadarCircleRef.current) {
      playerRadarCircleRef.current.setLatLng([coords.lat, coords.lng]);
    }

    mapRef.current.panTo([coords.lat, coords.lng], { animate: true, duration: 0.5 });

    // Update glowing footstep flower trail
    trailPathRef.current.push([coords.lat, coords.lng]);
    if (polylineRef.current) {
      polylineRef.current.setLatLngs(trailPathRef.current);
    }

    // Update distances of existing spawns
    setWildSpawns((prev) =>
      prev.map((s) => ({
        ...s,
        distanceMeters: Math.round(getDistanceMeters(coords.lat, coords.lng, s.lat, s.lng))
      }))
    );
  }, [coords]);

  // 4. Generate Wild Botanical Spawns & Botanical Stops around coordinates
  const generateSpawnsAroundCoords = (centerLat: number, centerLng: number) => {
    // 5 Wild Plants spaced cleanly across 72-degree sectors so marker labels never collide
    const newSpawns: WildSpawn[] = [];
    const spawnSectors = [
      { angle: 12, minDist: 34, maxDist: 44 },
      { angle: 92, minDist: 48, maxDist: 62 },
      { angle: 162, minDist: 36, maxDist: 46 },
      { angle: 245, minDist: 52, maxDist: 68 },
      { angle: 312, minDist: 38, maxDist: 48 }
    ];

    spawnSectors.forEach((sector, idx) => {
      const dist = sector.minDist + Math.random() * (sector.maxDist - sector.minDist);
      const jitterAngle = sector.angle + (Math.random() * 14 - 7);
      const pos = getOffsetCoords(centerLat, centerLng, dist, jitterAngle);
      const randomCrop = CROPS[(idx * 2 + Math.floor(Math.random() * CROPS.length)) % CROPS.length];
      const variant = rollDelugeVariant();

      newSpawns.push({
        id: `spawn-${idx}-${Date.now()}`,
        flora: randomCrop,
        variant,
        lat: pos.lat,
        lng: pos.lng,
        distanceMeters: Math.round(dist)
      });
    });

    setWildSpawns(newSpawns);

    // 2 Botanical Stops (PokéStops) placed in distinct angular gaps away from plant spawns
    const stops: BotanicalStop[] = [
      {
        id: 'stop-1',
        name: 'Community Botanical Fountain',
        lat: getOffsetCoords(centerLat, centerLng, 66, 52).lat,
        lng: getOffsetCoords(centerLat, centerLng, 66, 52).lng,
        cooldownUntil: 0
      },
      {
        id: 'stop-2',
        name: 'Historic Canopy Arbor',
        lat: getOffsetCoords(centerLat, centerLng, 74, 204).lat,
        lng: getOffsetCoords(centerLat, centerLng, 74, 204).lng,
        cooldownUntil: 0
      }
    ];
    setBotanicalStops(stops);
  };

  // 5. Render Wild Plants & Stops on Leaflet Map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old spawn markers
    spawnMarkersRef.current.forEach((m) => m.remove());
    spawnMarkersRef.current = [];

    // Add new wild plant markers
    wildSpawns.forEach((spawn) => {
      const variantInfo = DELUGE_VARIANTS[spawn.variant];
      const isWithinCatchRange = spawn.distanceMeters <= 50;

      const plantIcon = L.divIcon({
        className: 'custom-plant-icon',
        html: `
          <div class="cursor-pointer group flex flex-col items-center">
            <div class="relative flex items-center justify-center animate-bounce duration-1000">
              ${isWithinCatchRange ? '<div class="absolute w-12 h-12 rounded-full border-2 border-emerald-400 animate-ping opacity-75"></div>' : ''}
              <div class="w-10 h-10 rounded-2xl bg-zinc-950/90 border-2 p-1.5 flex items-center justify-center shadow-2xl transition-transform hover:scale-125"
                style="border-color: ${variantInfo.glowColor}; box-shadow: 0 0 15px ${variantInfo.glowColor}80;">
                <svg viewBox="0 0 100 110" class="w-full h-full">
                  <path d="${spawn.flora.silhouetteSvgPath}" fill="${spawn.flora.color}" stroke="#ffffff" stroke-width="1.5" />
                </svg>
              </div>
              <span class="absolute -top-1.5 -right-1.5 text-[9px] px-1 rounded-full font-black text-black" style="background-color: ${variantInfo.glowColor}">
                ${spawn.variant === 'Normal' ? '1x' : '★'}
              </span>
            </div>
            <div class="mt-1 px-1.5 py-0.5 rounded bg-black/80 border border-emerald-900/60 text-[9px] font-bold text-white whitespace-nowrap shadow">
              ${spawn.flora.name} (${spawn.distanceMeters}m)
            </div>
          </div>
        `,
        iconSize: [45, 60],
        iconAnchor: [22, 50]
      });

      const marker = L.marker([spawn.lat, spawn.lng], { icon: plantIcon }).addTo(map);

      marker.on('click', () => {
        sound.playClick();
        if (spawn.distanceMeters <= 50) {
          // Within interaction range -> Launch AR Catch!
          onStartARCatch(spawn.flora, spawn.variant, { lat: spawn.lat, lng: spawn.lng });
        } else {
          sound.playError();
          alert(`🌿 ${spawn.flora.name} is ${spawn.distanceMeters}m away! Walk closer (within 50m) to catch it in AR!`);
        }
      });

      spawnMarkersRef.current.push(marker);
    });

    // Clear old stops
    stopMarkersRef.current.forEach((m) => m.remove());
    stopMarkersRef.current = [];

    // Add Botanical PokéStops
    botanicalStops.forEach((stop) => {
      const dist = Math.round(getDistanceMeters(coords.lat, coords.lng, stop.lat, stop.lng));
      const isReady = Date.now() > stop.cooldownUntil;

      const stopIcon = L.divIcon({
        className: 'custom-stop-icon',
        html: `
          <div class="cursor-pointer group flex flex-col items-center">
            <div class="w-11 h-11 rounded-full border-2 ${isReady ? 'bg-cyan-950/90 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] animate-pulse' : 'bg-zinc-900 border-zinc-700 opacity-60'} flex items-center justify-center text-lg">
              ⛲
            </div>
            <div class="mt-1 px-1.5 py-0.5 rounded bg-cyan-950/90 border border-cyan-800 text-[9px] font-bold text-cyan-300 whitespace-nowrap shadow">
              ${stop.name} (${dist}m)
            </div>
          </div>
        `,
        iconSize: [45, 55],
        iconAnchor: [22, 45]
      });

      const marker = L.marker([stop.lat, stop.lng], { icon: stopIcon }).addTo(map);
      marker.on('click', () => {
        sound.playClick();
        if (dist <= 50) {
          setActiveStop(stop);
        } else {
          sound.playError();
          alert(`⛲ ${stop.name} is ${dist}m away. Walk within 50m to spin!`);
        }
      });

      stopMarkersRef.current.push(marker);
    });
  }, [wildSpawns, botanicalStops, coords]);

  // 6. Walking Joypad Handler (Simulates real-world walking step on desktop)
  const handleSimulatedWalk = (bearingDeg: number) => {
    const stepDistanceMeters = 8 * walkSpeedMultiplier; // 8 meters per step
    const newPos = getOffsetCoords(coords.lat, coords.lng, stepDistanceMeters, bearingDeg);
    sound.playClick();

    const newTotal = metersWalked + stepDistanceMeters;
    onUpdateMeters(newTotal);
    setCoords(newPos);

    // Check Spore Incubator hatching
    if (incubatingSeed && newTotal - incubatingSeed.startMeters >= incubatingSeed.targetMeters) {
      triggerHatch();
    }
  };

  const triggerHatch = () => {
    sound.playCatchFanfare();
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    setHatchedModal(incubatingSeed.flora);
    onUnlockDex(incubatingSeed.flora.id);
    // Reset incubator with next plant
    const nextPlant = CROPS[(CROPS.indexOf(incubatingSeed.flora) + 1) % CROPS.length];
    setIncubatingSeed({
      flora: nextPlant,
      targetMeters: 500,
      startMeters: metersWalked
    });
  };

  const spinBotanicalStop = () => {
    if (!activeStop || stopSpinning) return;
    setStopSpinning(true);
    sound.playWaterDrop();

    setTimeout(() => {
      sound.playCatchFanfare();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      setStopSpinning(false);
      // Put stop on 5 minute cooldown
      setBotanicalStops((prev) =>
        prev.map((s) => (s.id === activeStop.id ? { ...s, cooldownUntil: Date.now() + 300000 } : s))
      );
      setActiveStop(null);
    }, 1200);
  };

  const incubatorProgress = Math.min(
    100,
    Math.round(((metersWalked - incubatingSeed.startMeters) / incubatingSeed.targetMeters) * 100)
  );

  return (
    <div className="relative w-full h-[calc(100vh-140px)] min-h-[520px] max-h-[700px] rounded-3xl overflow-hidden border-2 border-emerald-900/60 shadow-2xl flex flex-col bg-zinc-950">
      {/* Real-World Leaflet Map View */}
      <div ref={mapContainerRef} className="w-full flex-1 z-0" />

      {/* Top Floating HUD: GPS Status, Compass, Distance Walked */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <div className="px-3 py-1.5 rounded-2xl bg-zinc-950/90 border border-emerald-700/60 backdrop-blur-md shadow-xl flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${gpsLocked ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
              {gpsLocked ? `GPS (±${gpsAccuracy}m)` : 'GPS Sim'}
            </div>
          </div>

          {weather && (
            <div
              className="px-2.5 py-1.5 rounded-2xl bg-zinc-950/90 border border-cyan-800/80 backdrop-blur-md shadow-xl flex items-center gap-1.5"
              title={weather.perkDescription}
            >
              <span className="text-xs">{weather.icon}</span>
              <span className="text-[10px] font-black text-cyan-300 font-mono">
                {weather.temperatureC}°C
              </span>
            </div>
          )}

          <button
            onClick={() => {
              sound.playClick();
              const active = audioGuide.toggle();
              setAudioGuideActive(active);
            }}
            className={`p-2 rounded-2xl border backdrop-blur-md shadow-xl cursor-pointer transition ${
              audioGuideActive
                ? 'bg-emerald-950 border-emerald-400 text-emerald-300 animate-pulse'
                : 'bg-zinc-950/90 border-zinc-700 text-zinc-400 hover:text-white'
            }`}
            title="Hands-Free Naturalist Audio Walking Guide"
          >
            {audioGuideActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Procedural Nature Soundscape (Organic Canopy Breeze & Crickets) */}
          <button
            onClick={() => {
              sound.playClick();
              const active = natureSoundscape.toggle(!weather?.isDay);
              setNatureSoundActive(active);
            }}
            className={`p-2 rounded-2xl border backdrop-blur-md shadow-xl cursor-pointer transition ${
              natureSoundActive
                ? 'bg-teal-950 border-teal-400 text-teal-300 animate-pulse'
                : 'bg-zinc-950/90 border-zinc-700 text-zinc-400 hover:text-white'
            }`}
            title="Procedural Ambient Nature Soundscape (Breeze & Fauna)"
          >
            <Wind className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              sound.playClick();
              generateSpawnsAroundCoords(coords.lat, coords.lng);
            }}
            className="p-2 rounded-2xl bg-zinc-950/90 border border-emerald-800 text-emerald-400 hover:text-white shadow-xl cursor-pointer"
            title="Scan Area for Spawns"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Distance Walked Counter & Memoir Trigger */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              sound.playClick();
              setShowMemoir(true);
            }}
            className="p-1.5 px-2.5 rounded-2xl bg-zinc-950/90 border border-emerald-500/80 text-emerald-300 hover:text-white shadow-xl flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider cursor-pointer transition active:scale-95"
            title="Pikmin-style Daily Lookback Memoir"
          >
            <BookOpenCheck className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">{t('mapMemoir')}</span>
          </button>

          <div className="px-3 py-1.5 rounded-2xl bg-zinc-950/90 border border-emerald-700/60 backdrop-blur-md shadow-xl flex items-center gap-2">
            <Footprints className="w-4 h-4 text-emerald-400" />
            <div className="text-right">
              <div className="text-[9px] uppercase tracking-wider text-zinc-400 font-bold">{t('mapTraveled')}</div>
              <div className="text-xs font-black text-white font-mono">{metersWalked}m</div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Spore Incubator Widget (Walk to Hatch) */}
      <div className="absolute top-16 left-3 z-10 pointer-events-auto">
        <div className="p-2.5 rounded-2xl bg-zinc-950/90 border border-purple-500/50 backdrop-blur-md shadow-xl max-w-[210px] flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-950/80 border border-purple-400 flex items-center justify-center text-lg animate-pulse">
            🥚
          </div>
          <div className="flex-1">
            <div className="text-[9px] uppercase font-black text-purple-300 tracking-wider">{t('mapSporeIncubator')}</div>
            <div className="text-[11px] font-bold text-white truncate">{incubatingSeed.flora.name}</div>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-1 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${incubatorProgress}%` }}
              />
            </div>
            <div className="text-[8px] font-mono text-zinc-400 text-right mt-0.5">
              {metersWalked - incubatingSeed.startMeters}/{incubatingSeed.targetMeters}m ({incubatorProgress}%)
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Control Bar: Nearby Spawns Carousel & Joypad */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-2 z-10 pointer-events-none">
        {/* Nearby Wild Flora Radar Pill */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 px-1 pointer-events-auto scrollbar-none">
          <span className="text-[9px] font-black uppercase text-emerald-400 bg-zinc-950/90 px-2 py-1 rounded-lg border border-emerald-900 shrink-0">
            {t('mapRadar')} ({wildSpawns.length})
          </span>
          {wildSpawns.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                sound.playClick();
                if (s.distanceMeters <= 50) {
                  onStartARCatch(s.flora, s.variant, { lat: s.lat, lng: s.lng });
                } else {
                  alert(`🌿 ${s.flora.name} is ${s.distanceMeters}m away! Walk closer to catch in AR!`);
                }
              }}
              className={`px-2.5 py-1.5 rounded-xl border backdrop-blur-md flex items-center gap-1.5 shrink-0 transition-transform active:scale-95 cursor-pointer ${
                s.distanceMeters <= 50
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300 animate-pulse shadow-lg shadow-emerald-950'
                  : 'bg-zinc-950/80 border-zinc-800 text-zinc-400'
              }`}
            >
              <span className="text-xs">🌱</span>
              <span className="text-[10px] font-bold">{s.flora.name}</span>
              <span className="text-[9px] font-mono opacity-80">{s.distanceMeters}m</span>
            </button>
          ))}
        </div>

        {/* Real Walking / Desktop Joystick Bar */}
        <div className="flex items-center justify-between pointer-events-auto">
          {/* Walking Hint */}
          <div className="px-3 py-1.5 rounded-xl bg-zinc-950/90 border border-emerald-900/60 text-[10px] text-zinc-400 flex items-center gap-1.5 shadow-lg">
            <Navigation className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>{t('mapWalkHint')}</span>
          </div>

          {/* Desktop GPS Walking Joypad */}
          <div className="flex items-center gap-1 bg-zinc-950/95 border-2 border-emerald-800/80 rounded-2xl p-1 shadow-2xl">
            <button
              onClick={() => handleSimulatedWalk(270)}
              className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-emerald-900 text-emerald-400 flex items-center justify-center cursor-pointer transition active:scale-90"
              title="Walk West"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => handleSimulatedWalk(0)}
                className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-emerald-900 text-emerald-400 flex items-center justify-center cursor-pointer transition active:scale-90"
                title="Walk North"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleSimulatedWalk(180)}
                className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-emerald-900 text-emerald-400 flex items-center justify-center cursor-pointer transition active:scale-90"
                title="Walk South"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => handleSimulatedWalk(90)}
              className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-emerald-900 text-emerald-400 flex items-center justify-center cursor-pointer transition active:scale-90"
              title="Walk East"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Botanical Stop Modal (PokéStop Spin) */}
      {activeStop && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-4 border-cyan-500 rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95">
            <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 bg-cyan-950 px-3 py-1 rounded-full border border-cyan-800">
              BOTANICAL HYDRATION STOP
            </span>

            <h3 className="text-xl font-black text-white">{activeStop.name}</h3>
            <p className="text-xs text-zinc-400">Spin the photo disc to harvest Seed Capsules and Water Droplets!</p>

            {/* Spinning Disc */}
            <div
              onClick={spinBotanicalStop}
              className={`w-36 h-36 mx-auto rounded-full bg-gradient-to-tr from-cyan-950 via-teal-900 to-emerald-950 border-4 border-cyan-400 flex items-center justify-center text-5xl shadow-[0_0_30px_rgba(34,211,238,0.5)] cursor-pointer select-none transition-transform duration-1000 ${
                stopSpinning ? 'rotate-[720deg] scale-110' : 'hover:scale-105'
              }`}
            >
              ⛲
            </div>

            <button
              onClick={spinBotanicalStop}
              disabled={stopSpinning}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 text-white font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl cursor-pointer"
            >
              {stopSpinning ? t('mapHarvesting') : t('mapSpinStop')}
            </button>

            <button
              onClick={() => setActiveStop(null)}
              className="text-xs text-zinc-500 hover:text-white uppercase font-bold tracking-wider cursor-pointer"
            >
              Leave
            </button>
          </div>
        </div>
      )}

      {/* Spore Hatched Modal */}
      {hatchedModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-4 border-purple-500 rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95">
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-400 bg-purple-950 px-3 py-1 rounded-full border border-purple-800">
              SPORE HATCHED FROM WALKING!
            </span>

            <div className="w-28 h-28 mx-auto rounded-2xl bg-gradient-to-br from-purple-950 to-zinc-950 border-2 border-purple-400 p-3 shadow-2xl flex items-center justify-center">
              <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]">
                <path d={hatchedModal.silhouetteSvgPath} fill={hatchedModal.color} stroke="#ffffff" strokeWidth="1.8" />
              </svg>
            </div>

            <div>
              <h3 className="text-xl font-black text-white">{hatchedModal.name}</h3>
              <p className="text-xs text-purple-300 italic">{hatchedModal.scientificName}</p>
              <p className="text-xs text-zinc-300 mt-2 font-medium">
                You walked 500 meters in the real world to germinate this botanical specimen!
              </p>
            </div>

            <button
              onClick={() => setHatchedModal(null)}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl cursor-pointer"
            >
              Add to PlantDex & Continue Walking
            </button>
          </div>
        </div>
      )}

      {/* Pikmin Bloom Inspired Evening Expedition Memoir Modal */}
      {showMemoir && (
        <ExpeditionMemoir
          metersWalked={metersWalked}
          streak={7}
          dexCount={4}
          plantsCaughtToday={['Monstera Deliciosa', 'Cherry Tomato']}
          username="NatureLover"
          onClose={() => setShowMemoir(false)}
        />
      )}
    </div>
  );
};
