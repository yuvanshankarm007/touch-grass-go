import { Flora } from './types';

/**
 * Ported and extended from yuvanshankarm007/touch-grass-garden (crops.json).
 * Contains real botanical growing requirements, watering schedules, stages,
 * and Reddit-culture lore for the PlantDex.
 */
export const CROPS: Flora[] = [
  {
    id: 'monstera',
    name: 'Swiss Cheese Plant',
    scientificName: 'Monstera deliciosa',
    category: 'Houseplant',
    rarity: 'Rare',
    template: 'foliage',
    daysToHarvest: 120,
    sun: 'Bright indirect sunlight',
    water: 'Allow top 2 inches of soil to dry between waterings',
    soil: 'Peat-based potting mix with perlite and orchid bark',
    method: 'Climbing moss pole indoors; wipe broad leaves to maximize photosynthesis',
    tempMin: 18,
    tempMax: 30,
    waterEveryDays: 7,
    redditLore: 'The undisputed monarch of r/houseplants. Redditors will trade a kidney for a single variegated leaf cutting.',
    icon: 'Leaf',
    silhouetteSvgPath: 'M50,15 C20,15 10,40 10,70 C10,90 30,105 50,105 C70,105 90,90 90,70 C90,40 80,15 50,15 Z M35,45 C40,45 42,55 35,60 C28,55 30,45 35,45 Z M65,45 C72,45 70,55 65,60 C58,55 60,45 65,45 Z M50,68 C58,68 56,82 50,85 C44,82 42,68 50,68 Z',
    color: '#10b981',
    stages: [
      { name: 'Node Cutting', at: 0.1 },
      { name: 'First Aerial Root', at: 0.35 },
      { name: 'Fenestrated Leaf', at: 0.7 },
      { name: 'Jungle Giant', at: 1.0 }
    ],
    problems: [
      { sign: 'No holes in new leaves', action: 'Give it significantly more indirect sunlight.' },
      { sign: 'Brown crispy tips', action: 'Low humidity. Group plants together or run a pebble tray.' }
    ]
  },
  {
    id: 'tomato',
    name: 'Cherry Tomato',
    scientificName: 'Solanum lycopersicum',
    category: 'Vegetable',
    rarity: 'Common',
    template: 'fruiting',
    daysToHarvest: 85,
    sun: '6-8 h full sun',
    water: 'Even moisture, water at the base',
    soil: 'Rich, well-drained loam',
    method: 'Containers or raised beds with a stake or cage; mulch to hold moisture',
    tempMin: 12,
    tempMax: 35,
    waterEveryDays: 2,
    redditLore: 'The universal starter crop on r/gardening. Smelling the green foliage transports any human straight to their grandparents backyard.',
    icon: 'Sparkles',
    silhouetteSvgPath: 'M50,20 C30,20 20,40 20,65 C20,85 35,95 50,95 C65,95 80,85 80,65 C80,40 70,20 50,20 Z M46,8 L54,8 L52,20 L48,20 Z',
    color: '#ef4444',
    stages: [
      { name: 'Sown', at: 0.0 },
      { name: 'Germinated', at: 0.1 },
      { name: 'True Leaves', at: 0.25 },
      { name: 'First Flowers', at: 0.55 },
      { name: 'Green Fruit', at: 0.75 },
      { name: 'Harvest', at: 1.0 }
    ],
    problems: [
      { sign: 'Lower leaves turning yellow', action: 'Check watering balance and avoid splashing soil on leaves.' },
      { sign: 'Black bottom on tomatoes', action: 'Blossom end rot caused by calcium deficiency from irregular watering.' }
    ]
  },
  {
    id: 'snakeplant',
    name: 'Snake Plant',
    scientificName: 'Dracaena trifasciata',
    category: 'Succulent',
    rarity: 'Common',
    template: 'foliage',
    daysToHarvest: 60,
    sun: 'Low light to full indirect sun',
    water: 'Water thoroughly once a month; drought champion',
    soil: 'Gritty cactus & succulent soil',
    method: 'Terracotta pot with drainage; completely ignore it to thrive',
    tempMin: 10,
    tempMax: 38,
    waterEveryDays: 21,
    redditLore: 'Legendary survivability. You could drop a Snake Plant down an elevator shaft in complete darkness and it would still put out a new pup.',
    icon: 'Shield',
    silhouetteSvgPath: 'M40,95 C30,70 35,30 45,10 C48,25 45,65 42,95 Z M50,95 C45,60 52,20 55,5 C60,25 55,70 52,95 Z M60,95 C55,65 62,35 68,15 C70,35 65,75 62,95 Z',
    color: '#059669',
    stages: [
      { name: 'Rhizome Division', at: 0.1 },
      { name: 'Spear Emergence', at: 0.4 },
      { name: 'Variegated Banding', at: 0.75 },
      { name: 'Pot-Buster Cluster', at: 1.0 }
    ],
    problems: [
      { sign: 'Mushy yellow base', action: 'Severe root rot from overwatering. Let it dry out completely for 3 weeks.' }
    ]
  },
  {
    id: 'chilli',
    name: 'Bird’s Eye Chilli',
    scientificName: 'Capsicum annuum',
    category: 'Vegetable',
    rarity: 'Common',
    template: 'fruiting',
    daysToHarvest: 90,
    sun: '6+ h direct sun',
    water: 'Moderate, allow top inch to dry between waterings',
    soil: 'Well-draining, slightly acidic soil',
    method: 'Small pots or garden beds; pinch early tips for bushy growth',
    tempMin: 15,
    tempMax: 36,
    waterEveryDays: 3,
    redditLore: 'r/HotPeppers members measure life in Scoville Heat Units. Beware rubbing your eyes after harvesting.',
    icon: 'Flame',
    silhouetteSvgPath: 'M45,15 C45,10 55,10 55,15 C58,35 68,60 55,90 C50,95 48,95 45,90 C35,65 42,35 45,15 Z',
    color: '#dc2626',
    stages: [
      { name: 'Seed Sown', at: 0.0 },
      { name: 'Sprout', at: 0.12 },
      { name: 'Forking Branches', at: 0.35 },
      { name: 'White Blossoms', at: 0.55 },
      { name: 'Spicy Harvest', at: 1.0 }
    ],
    problems: [
      { sign: 'Flowers dropping without fruit', action: 'High heat stress or lack of pollination. Gently shake branches.' }
    ]
  },
  {
    id: 'venusflytrap',
    name: 'Venus Flytrap',
    scientificName: 'Dionaea muscipula',
    category: 'Carnivorous',
    rarity: 'Rare',
    template: 'foliage',
    daysToHarvest: 100,
    sun: 'Full blazing sun (outside)',
    water: 'Distilled water or rainwater ONLY in a bottom tray',
    soil: 'Pure peat moss + perlite; zero fertilizer',
    method: 'Bog pot; NEVER trigger traps without prey or give tap water',
    tempMin: 5,
    tempMax: 35,
    waterEveryDays: 2,
    redditLore: 'The only plant that legitimately eats animal meat. Feeding it hamburger is a banned crime on r/SavageGarden.',
    icon: 'Zap',
    silhouetteSvgPath: 'M35,60 C20,40 25,20 40,25 C45,40 40,55 35,60 Z M65,60 C80,40 75,20 60,25 C55,40 60,55 65,60 Z M42,95 L48,55 L52,55 L58,95 Z',
    color: '#84cc16',
    stages: [
      { name: 'Winter Rosette', at: 0.1 },
      { name: 'Trigger Hair Trap', at: 0.4 },
      { name: 'Red-Mouthed Snapper', at: 0.8 },
      { name: 'Bog King', at: 1.0 }
    ],
    problems: [
      { sign: 'Traps turning black', action: 'Traps die naturally after 3-5 snaps. Snip black traps at base.' }
    ]
  },
  {
    id: 'basil',
    name: 'Sweet Genovese Basil',
    scientificName: 'Ocimum basilicum',
    category: 'Herb',
    rarity: 'Common',
    template: 'leafy',
    daysToHarvest: 45,
    sun: '6-8 h full sun or bright windowsill',
    water: 'Keep consistently moist, never soggy',
    soil: 'Rich, moist potting mix',
    method: 'Pinch top leaf nodes every week to prevent flowering and spur bushiness',
    tempMin: 14,
    tempMax: 32,
    waterEveryDays: 2,
    redditLore: 'Pinch the flowers immediately or face the wrath of Italian grandmothers across Reddit.',
    icon: 'CookingPot',
    silhouetteSvgPath: 'M50,95 L50,45 C35,45 30,30 45,25 C55,20 60,35 52,45 C65,40 70,55 55,60 L50,95 Z',
    color: '#22c55e',
    stages: [
      { name: 'Tiny Seedling', at: 0.1 },
      { name: 'Fragrant Leaves', at: 0.4 },
      { name: 'Pestopocalypse Bush', at: 0.8 },
      { name: 'Pruned Perfection', at: 1.0 }
    ],
    problems: [
      { sign: 'Tall and leggy stem', action: 'Not enough sunlight. Move directly onto your sunniest sill.' }
    ]
  },
  {
    id: 'fiddleleaf',
    name: 'Fiddle Leaf Fig',
    scientificName: 'Ficus lyrata',
    category: 'Houseplant',
    rarity: 'Uncommon',
    template: 'foliage',
    daysToHarvest: 90,
    sun: 'Intense filtered sunlight',
    water: 'Water deeply when top 3 inches dry out',
    soil: 'Chunky, fast-draining tropical mix',
    method: 'Keep in one single spot forever; moving it 2 inches induces an existential tantrum',
    tempMin: 16,
    tempMax: 29,
    waterEveryDays: 7,
    redditLore: 'The undisputed drama queen of the plant world. It drops 4 leaves if you look at it in a slightly skeptical tone of voice.',
    icon: 'Trees',
    silhouetteSvgPath: 'M48,95 L48,50 C30,45 20,25 35,15 C45,10 55,10 65,15 C80,25 70,45 52,50 L52,95 Z',
    color: '#15803d',
    stages: [
      { name: 'Nursery Sapling', at: 0.15 },
      { name: 'Violin Leaf Unfurl', at: 0.5 },
      { name: 'Architectural Tree', at: 1.0 }
    ],
    problems: [
      { sign: 'Red speckles on new leaves', action: 'Edema from irregular watering cell bursting. Maintain strict schedule.' }
    ]
  },
  {
    id: 'ghostorchid',
    name: 'Ghost Orchid',
    scientificName: 'Dendrophylax lindenii',
    category: 'Exotic',
    rarity: 'Legendary',
    template: 'flower',
    daysToHarvest: 180,
    sun: 'Deep swamp dappled canopy shade',
    water: 'Perpetual high swamp humidity (90%+)',
    soil: 'None (Epiphyte clinging to Cypress bark)',
    method: 'Mounted on tree trunks in Florida swamps; pollinated solely by the Giant Sphinx Moth',
    tempMin: 18,
    tempMax: 35,
    waterEveryDays: 1,
    redditLore: 'The Holy Grail of botany. A leafless ghost flower that floats in the cypress swamps like an apparition.',
    icon: 'Crown',
    silhouetteSvgPath: 'M50,15 C40,25 35,35 45,45 C35,45 20,40 25,55 C35,55 45,50 50,60 C55,50 65,55 75,55 C80,40 65,45 55,45 C65,35 60,25 50,15 Z M48,60 C42,75 30,85 20,95 C35,88 45,78 49,65 Z M52,60 C58,75 70,85 80,95 C65,88 55,78 51,65 Z',
    color: '#a855f7',
    stages: [
      { name: 'Clinging Root Cord', at: 0.2 },
      { name: 'Ghost Spur', at: 0.6 },
      { name: 'Swamp Phantom Bloom', at: 1.0 }
    ],
    problems: [
      { sign: 'Roots desiccating', action: 'Requires continuous 85%+ swamp mist and clean cypress bark.' }
    ]
  },
  {
    id: 'coriander',
    name: 'Cilantro / Coriander',
    scientificName: 'Coriandrum sativum',
    category: 'Herb',
    rarity: 'Common',
    template: 'leafy',
    daysToHarvest: 45,
    sun: 'Morning sun or partial shade',
    water: 'Even moisture, well-drained',
    soil: 'Loose, light, well-aerated potting mix',
    method: 'Succession sow seeds every 2 weeks; bolts easily in extreme heat',
    tempMin: 10,
    tempMax: 28,
    waterEveryDays: 2,
    redditLore: 'Divides humanity by genetics: 85% love the fresh herbal salsa kick; 15% possess the olfactory gene that makes it taste like dial soap.',
    icon: 'Feather',
    silhouetteSvgPath: 'M50,95 L50,60 C35,55 30,40 40,30 C45,35 48,45 50,55 C52,45 55,35 60,30 C70,40 65,55 50,60 Z',
    color: '#16a34a',
    stages: [
      { name: 'Sown Split Seeds', at: 0.1 },
      { name: 'Lacy First Leaves', at: 0.35 },
      { name: 'Garnish Harvest', at: 0.75 },
      { name: 'Coriander Seed Head', at: 1.0 }
    ],
    problems: [
      { sign: 'Bolting with white flowers', action: 'Heat trigger. Harvest leaves quickly and save the round seeds.' }
    ]
  },
  {
    id: 'marigold',
    name: 'French Marigold',
    scientificName: 'Tagetes erecta',
    category: 'Vegetable',
    rarity: 'Common',
    template: 'flower',
    daysToHarvest: 60,
    sun: 'Full blazing sun',
    water: 'Water when topsoil is dry; drought tolerant',
    soil: 'Average well-drained soil',
    method: 'Companion plant alongside tomatoes to naturally repel root nematodes and pests',
    tempMin: 12,
    tempMax: 38,
    waterEveryDays: 3,
    redditLore: 'The bodyguard of vegetable plots everywhere. Beautiful fiery golden blooms that protect your precious tomatoes from pests.',
    icon: 'Sun',
    silhouetteSvgPath: 'M50,95 L50,50 M50,45 C35,45 35,25 50,15 C65,25 65,45 50,45 Z M35,30 C20,35 25,50 35,45 Z M65,30 C80,35 75,50 65,45 Z',
    color: '#f59e0b',
    stages: [
      { name: 'Seed Sown', at: 0.1 },
      { name: 'Feathery Foliage', at: 0.35 },
      { name: 'Swollen Bud', at: 0.65 },
      { name: 'Golden Sunburst Bloom', at: 1.0 }
    ],
    problems: [
      { sign: 'Powdery mildew on leaves', action: 'Water soil directly at base and ensure high airflow.' }
    ]
  }
];

export const TOTAL_FLORA_COUNT = CROPS.length;
