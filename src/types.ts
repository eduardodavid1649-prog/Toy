export type ToyKind =
  | 'block'   // Bloque de madera (rojo)
  | 'ball'    // Pelota de playa (amarillo)
  | 'duck'    // Pato de hule (naranja)
  | 'marble'  // Canica / gema (azul)
  | 'bear'    // Osito de peluche (marrón/caramelo)
  | 'rocket'; // Cohete / estrella de plástico (morado)

export type SpecialKind =
  | 'none'
  | 'rocket_h'  // 4 en línea horizontal
  | 'rocket_v'  // 4 en línea vertical
  | 'bomb'      // 2x2 o L/T: Caja sorpresa / Bomba de confeti (3x3)
  | 'rainbow';  // 5 en línea: Trompo mágico / Dado arcoíris

export type BoosterKind = 'hammer' | 'glove' | 'shuffle' | 'extraMoves';

export type ScreenMode =
  | 'TITLE_MENU'
  | 'LEVEL_MAP'
  | 'PLAYING'
  | 'SHELF'
  | 'SHOP'
  | 'SETTINGS';

export type PlayPhase = 'IDLE' | 'ANIMATING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export interface Tile {
  id: number;
  kind: ToyKind;
  special: SpecialKind;
  isDropItem?: boolean; // Pieza objetivo que debe caer al fondo (tren/regalo)
  clearing?: boolean;
  spawning?: boolean;
}

export interface Cell {
  row: number;
  col: number;
  tile: Tile | null;
  mat: number;       // Tapete / gelatina (0..2 capas)
  box: number;       // Caja de cartón (0..2 golpes)
  ribbon: boolean;   // Cinta / burbuja alrededor de la pieza
  locked: boolean;   // Candado / resorte bloqueado (inmoviliza hasta hacer match con ella)
  hole?: boolean;    // Hueco vacío en tableros especiales
}

export type ObjectiveType =
  | 'score'
  | 'collect'
  | 'clear_mat'
  | 'clear_box'
  | 'drop_item';

export interface LevelObjective {
  type: ObjectiveType;
  target: number;
  toyKind?: ToyKind;
  label: string;
}

export interface MysteryChallenge {
  id: string;
  title: string;
  description: string;
  type: 'combos' | 'specials' | 'score_burst';
  target: number;
  reward: {
    booster: BoosterKind;
    amount: number;
  };
}

export type PackId = 'base' | 'retro' | 'fair' | 'wood';

export interface LevelConfig {
  id: number;
  packId: PackId;
  order: number;
  name: string;
  moves: number;
  timeLimitSec?: number; // Opcional para niveles de evento con cronómetro
  gridSize: number;
  toyKinds: ToyKind[];
  starThresholds: [number, number, number];
  objectives: LevelObjective[];
  presetMats?: Array<{ r: number; c: number; layers: number }>;
  presetBoxes?: Array<{ r: number; c: number; hp: number }>;
  presetRibbons?: Array<{ r: number; c: number }>;
  presetLocks?: Array<{ r: number; c: number }>;
  presetDropCols?: number[]; // Columnas iniciales donde aparecen los regalos/trenes
  presetHoles?: Array<{ r: number; c: number }>;
  mysteryChallenge?: MysteryChallenge;
  isEvent?: boolean;
}

export interface ThemePack {
  id: PackId;
  name: string;
  subtitle: string;
  image?: string;
  accentColor: string;
  priceLabel: string;
  sku?: string;
  unlockStars?: number;
  free: boolean;
}

export interface CollectibleToy {
  id: string;
  name: string;
  toyType: 'train' | 'tin_robot' | 'golden_duck' | 'plush_bunny' | 'wood_castle' | 'rocket_gold' | 'spinning_top' | 'trophy_bear';
  description: string;
  unlockCondition: string;
  checkUnlocked: (save: SaveData) => boolean;
}

export interface LevelProgress {
  stars: number;
  bestScore: number;
  completed: boolean;
}

export interface SavedGameSnapshot {
  levelId: number;
  levelName: string;
  levelOrder: number;
  board: Cell[][];
  movesLeft: number;
  timeLeftSec: number | null;
  score: number;
  collectedToys: Record<ToyKind, number>;
  clearedMats: number;
  clearedBoxes: number;
  droppedItemsCount: number;
  mysteryProgress: number;
  mysteryEarnedNow: boolean;
  rescueUsed: boolean;
  savedAt: number;
}

export interface SaveData {
  levels: Record<number, LevelProgress>;
  lives: number;
  maxLives: number;
  nextLifeAt: number | null; // timestamp ms
  boosters: Record<BoosterKind, number>;
  unlockedPacks: PackId[];
  tempUnlockedLevels: Record<number, number>; // levelId -> expiry timestamp
  adFree: boolean;
  muted: boolean;
  colorblindMode: boolean;
  dailyStreak: {
    count: number;
    lastClaimDate: string | null; // YYYY-MM-DD
  };
  mysteryClaimedIds: string[];
  activeSnapshot: SavedGameSnapshot | null;
  lastSavedAt: number | null;
  devMode: {
    enabled: boolean;
    simulateAdError: boolean;
    simulatePurchaseError: boolean;
    forceWeekendEvent: boolean;
  };
}

export interface AdResult {
  placement: string;
  status: 'rewarded' | 'dismissed' | 'error';
  message?: string;
}

export interface PurchaseResult {
  sku: string;
  status: 'success' | 'dismissed' | 'error';
  message?: string;
}

export interface ParticleEvent {
  type: 'burst' | 'beam_h' | 'beam_v' | 'rainbow' | 'confetti' | 'text';
  row: number;
  col: number;
  color?: string;
  text?: string;
  targetRow?: number;
  targetCol?: number;
}
