import React, { createContext, useContext, useState, useEffect } from 'react';
import { audioGuide } from '../services/audioGuide';

export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'hi';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  bcp47: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', bcp47: 'en-US' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', bcp47: 'es-ES' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', bcp47: 'fr-FR' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', bcp47: 'de-DE' },
  { code: 'ja', shortLabel: 'JA', nativeName: '日本語', bcp47: 'ja-JP' },
  { code: 'hi', shortLabel: 'HI', nativeName: 'हिन्दी', bcp47: 'hi-IN' }
];

const TRANSLATIONS = {
  en: {
    subtitle: 'AR Reddit PlantDex',
    arScan: 'AR Scan',
    gpsRealWorld: 'GPS Real World',
    delugeGrid: 'Deluge 8-Bit Grid',
    walked: 'Walked',
    initGps: 'Initializing Satellite GPS...',
    navExplore: 'Explore',
    navCatch: 'Catch',
    navGarden: 'Garden',
    navDex: 'PlantDex',
    navSocial: 'Social',
    navSprout: 'Sprout',
    mapMemoir: 'Memoir',
    mapTraveled: 'Traveled',
    mapSporeIncubator: 'Spore Incubator',
    mapRadar: 'RADAR',
    mapWalkHint: 'Walk outside in real life or use joypad to travel',
    mapSpinStop: 'SPIN BOTANICAL STOP!',
    mapHarvesting: 'Harvesting Seeds...',
    arRunAway: 'Run Away',
    arLocked: 'LOCKED IN RETICLE!',
    arPanLeft: 'PAN LEFT',
    arPanRight: 'PAN RIGHT',
    arPanLens: 'Pan Lens:',
    arFlickHint: 'Flick Capsule Upward onto Real Plant!',
    arCaughtBadge: 'CAUGHT IN REAL AR!',
    arSaveGarden: 'SAVE TO GARDEN & JOURNAL',
    gardenBadge: 'NURTURE LOOP • MY GARDEN',
    gardenTitle: 'Garden Vitality',
    gardenAddPlant: 'Add Plant',
    gardenPlantWave: 'PlantWave',
    gardenPlantWaveOn: 'PlantWave ON',
    gardenWaterPlant: 'Water Plant',
    gardenNextStage: 'Next Stage',
    gardenSnapPhoto: 'Snap Photo',
    socialFeed: 'Feed',
    socialChat: 'Chat',
    socialClubs: 'Clubs',
    socialTourneys: 'Tourneys',
    socialGenetics: 'Genetics',
    socialRaid: 'Raid'
  },
  es: {
    subtitle: 'PlantDex AR de Reddit',
    arScan: 'Escáner AR',
    gpsRealWorld: 'Mapa GPS Real',
    delugeGrid: 'Cuadrícula 8-Bit',
    walked: 'Caminados',
    initGps: 'Iniciando GPS satelital...',
    navExplore: 'Explorar',
    navCatch: 'Capturar',
    navGarden: 'Jardín',
    navDex: 'PlantDex',
    navSocial: 'Social',
    navSprout: 'Brote',
    mapMemoir: 'Diario',
    mapTraveled: 'Recorrido',
    mapSporeIncubator: 'Incubadora Espora',
    mapRadar: 'RADAR',
    mapWalkHint: 'Camina al aire libre o usa el pad para explorar',
    mapSpinStop: '¡GIRAR PARADA BOTÁNICA!',
    mapHarvesting: 'Cosechando semillas...',
    arRunAway: 'Huir',
    arLocked: '¡EN LA MIRA!',
    arPanLeft: 'IZQUIERDA',
    arPanRight: 'DERECHA',
    arPanLens: 'Mover Lente:',
    arFlickHint: '¡Lanza la cápsula hacia la planta!',
    arCaughtBadge: '¡CAPTURADO EN AR!',
    arSaveGarden: 'GUARDAR EN JARDÍN Y DIARIO',
    gardenBadge: 'CUIDADO DIARIO • MI JARDÍN',
    gardenTitle: 'Vitalidad del Jardín',
    gardenAddPlant: 'Añadir Planta',
    gardenPlantWave: 'PlantWave',
    gardenPlantWaveOn: 'PlantWave ACTIVO',
    gardenWaterPlant: 'Regar Planta',
    gardenNextStage: 'Siguiente Fase',
    gardenSnapPhoto: 'Tomar Foto',
    socialFeed: 'Muro',
    socialChat: 'Chat',
    socialClubs: 'Clubes',
    socialTourneys: 'Torneos',
    socialGenetics: 'Genética',
    socialRaid: 'Incursión'
  },
  fr: {
    subtitle: 'PlantDex RA Reddit',
    arScan: 'Scan RA',
    gpsRealWorld: 'GPS Monde Réel',
    delugeGrid: 'Grille 8-Bit',
    walked: 'Parcourus',
    initGps: 'Initialisation du GPS...',
    navExplore: 'Explorer',
    navCatch: 'Capturer',
    navGarden: 'Jardin',
    navDex: 'PlantDex',
    navSocial: 'Social',
    navSprout: 'Pousse',
    mapMemoir: 'Mémoire',
    mapTraveled: 'Distance',
    mapSporeIncubator: 'Incubateur Spore',
    mapRadar: 'RADAR',
    mapWalkHint: 'Marchez dehors ou utilisez le pad directionnel',
    mapSpinStop: 'TOURNER LE POINT BOTANIQUE !',
    mapHarvesting: 'Récolte des graines...',
    arRunAway: 'Fuir',
    arLocked: 'VERROUILLÉ !',
    arPanLeft: 'VERS LA GAUCHE',
    arPanRight: 'VERS LA DROITE',
    arPanLens: 'Pivoter :',
    arFlickHint: 'Lancez la capsule vers la plante !',
    arCaughtBadge: 'CAPTURÉ EN RA !',
    arSaveGarden: 'ENREGISTRER AU JARDIN',
    gardenBadge: 'BOUCLE DE SOIN • MON JARDIN',
    gardenTitle: 'Vitalité du Jardin',
    gardenAddPlant: 'Ajouter',
    gardenPlantWave: 'PlantWave',
    gardenPlantWaveOn: 'PlantWave ON',
    gardenWaterPlant: 'Arroser',
    gardenNextStage: 'Stade Suivant',
    gardenSnapPhoto: 'Photo',
    socialFeed: 'Fil',
    socialChat: 'Chat',
    socialClubs: 'Clubs',
    socialTourneys: 'Tournois',
    socialGenetics: 'Génétique',
    socialRaid: 'Raid'
  },
  de: {
    subtitle: 'AR Reddit PlantDex',
    arScan: 'AR-Scan',
    gpsRealWorld: 'Echtzeit-GPS',
    delugeGrid: '8-Bit Raster',
    walked: 'Gelaufen',
    initGps: 'Satelliten-GPS wird gestartet...',
    navExplore: 'Erkunden',
    navCatch: 'Fangen',
    navGarden: 'Garten',
    navDex: 'PlantDex',
    navSocial: 'Sozial',
    navSprout: 'Spross',
    mapMemoir: 'Tagebuch',
    mapTraveled: 'Strecke',
    mapSporeIncubator: 'Sporen-Brüter',
    mapRadar: 'RADAR',
    mapWalkHint: 'Draußen gehen oder Steuerkreuz nutzen',
    mapSpinStop: 'BOTANIK-STOPP DREHEN!',
    mapHarvesting: 'Samen werden geerntet...',
    arRunAway: 'Fliehen',
    arLocked: 'ZIEL ERFASST!',
    arPanLeft: 'NACH LINKS',
    arPanRight: 'NACH RECHTS',
    arPanLens: 'Schwenken:',
    arFlickHint: 'Kapsel nach oben zur Pflanze schnippen!',
    arCaughtBadge: 'IN ECHTER AR GEFANGEN!',
    arSaveGarden: 'IM GARTEN SPEICHERN',
    gardenBadge: 'PFLEGESCHLEIFE • MEIN GARTEN',
    gardenTitle: 'Garten-Vitalität',
    gardenAddPlant: 'Hinzufügen',
    gardenPlantWave: 'PlantWave',
    gardenPlantWaveOn: 'PlantWave AN',
    gardenWaterPlant: 'Gießen',
    gardenNextStage: 'Nächste Stufe',
    gardenSnapPhoto: 'Foto',
    socialFeed: 'Feed',
    socialChat: 'Chat',
    socialClubs: 'Clubs',
    socialTourneys: 'Turniere',
    socialGenetics: 'Genetik',
    socialRaid: 'Raid'
  },
  ja: {
    subtitle: 'Reddit AR 植物図鑑',
    arScan: 'ARスキャン',
    gpsRealWorld: '現実GPSマップ',
    delugeGrid: '8bitマップ',
    walked: '歩行距離',
    initGps: 'GPS衛星を接続中...',
    navExplore: '探索',
    navCatch: '捕獲',
    navGarden: '庭園',
    navDex: '植物図鑑',
    navSocial: '交流',
    navSprout: '新芽',
    mapMemoir: '記録',
    mapTraveled: '移動距離',
    mapSporeIncubator: '胞子インキュベーター',
    mapRadar: 'レーダー',
    mapWalkHint: '外を歩くか十字キーで移動しよう',
    mapSpinStop: 'ボタニカルストップを回す！',
    mapHarvesting: '種を収穫中...',
    arRunAway: '逃げる',
    arLocked: 'ターゲット捕捉！',
    arPanLeft: '左へ',
    arPanRight: '右へ',
    arPanLens: 'カメラ角度:',
    arFlickHint: 'カプセルを植物へ向かってスワイプ！',
    arCaughtBadge: 'ARで捕獲成功！',
    arSaveGarden: '庭園と日誌に保存',
    gardenBadge: '育成ループ • マイガーデン',
    gardenTitle: 'ガーデンの活力',
    gardenAddPlant: '植物を追加',
    gardenPlantWave: 'PlantWave',
    gardenPlantWaveOn: 'PlantWave 再生中',
    gardenWaterPlant: '水やり',
    gardenNextStage: '次の成長',
    gardenSnapPhoto: '写真撮影',
    socialFeed: '投稿',
    socialChat: 'チャット',
    socialClubs: 'クラブ',
    socialTourneys: '大会',
    socialGenetics: '交配ラボ',
    socialRaid: 'レイド'
  },
  hi: {
    subtitle: 'AR रेडिट प्लांटडेक्स',
    arScan: 'AR स्कैन',
    gpsRealWorld: 'GPS असली मैप',
    delugeGrid: '8-बिट ग्रिड',
    walked: 'पैदल दूरी',
    initGps: 'सैटेलाइट GPS शुरू हो रहा है...',
    navExplore: 'खोजें',
    navCatch: 'पकड़ें',
    navGarden: 'बगीचा',
    navDex: 'प्लांटडेक्स',
    navSocial: 'समुदाय',
    navSprout: 'अंकुर',
    mapMemoir: 'डायरी',
    mapTraveled: 'दूरी',
    mapSporeIncubator: 'स्पोर इनक्यूबेटर',
    mapRadar: 'रडार',
    mapWalkHint: 'बाहर टहलें या जॉयपैड से आगे बढ़ें',
    mapSpinStop: 'बॉटैनिकल स्टॉप घुमाएं!',
    mapHarvesting: 'बीज इकट्ठा हो रहे हैं...',
    arRunAway: 'भागें',
    arLocked: 'निशाना लॉक!',
    arPanLeft: 'बाएं घुमाएं',
    arPanRight: 'दाएं घुमाएं',
    arPanLens: 'लेंस:',
    arFlickHint: 'पौधे पर कैप्सूल ऊपर स्वाइप करें!',
    arCaughtBadge: 'AR में पकड़ा गया!',
    arSaveGarden: 'बगीचे और जर्नल में सेव करें',
    gardenBadge: 'देखभाल लूप • मेरा बगीचा',
    gardenTitle: 'बगीचे की सेहत',
    gardenAddPlant: 'पौधा जोड़ें',
    gardenPlantWave: 'प्लांटवेव',
    gardenPlantWaveOn: 'प्लांटवेव चालू',
    gardenWaterPlant: 'पानी दें',
    gardenNextStage: 'अगला चरण',
    gardenSnapPhoto: 'फोटो लें',
    socialFeed: 'फ़ीड',
    socialChat: 'चैट',
    socialClubs: 'क्लब',
    socialTourneys: 'टूर्नामेंट',
    socialGenetics: 'जेनेटिक्स',
    socialRaid: 'रेड बॉस'
  }
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

interface I18nContextValue {
  lang: LanguageCode;
  setLang: (code: LanguageCode) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  const urlLang = new URLSearchParams(window.location.search).get('lang') as LanguageCode | null;
  if (urlLang && urlLang in TRANSLATIONS) return urlLang;

  try {
    const saved = localStorage.getItem('tg_lang') as LanguageCode | null;
    if (saved && saved in TRANSLATIONS) return saved;
  } catch {
    // Safe fallback if localStorage restricted
  }

  const navPrefix = (navigator.language || 'en').slice(0, 2).toLowerCase() as LanguageCode;
  if (navPrefix in TRANSLATIONS) return navPrefix;
  return 'en';
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LanguageCode>(detectInitialLanguage);

  const setLang = (code: LanguageCode) => {
    setLangState(code);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('tg_lang', code);
      } catch {
        // Ignore storage write errors
      }
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    const meta = SUPPORTED_LANGUAGES.find((l) => l.code === lang);
    if (meta) {
      audioGuide.setLocale(meta.bcp47);
    }
  }, [lang]);

  const t = (key: TranslationKey): string => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key];
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
