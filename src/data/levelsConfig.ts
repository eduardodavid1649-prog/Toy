import { CollectibleToy, LevelConfig, ThemePack, ToyKind } from '../types';

export const ALL_TOYS: ToyKind[] = ['block', 'ball', 'duck', 'marble', 'bear', 'rocket'];

export const TOY_META: Record<
  ToyKind,
  { name: string; plural: string; color: string; stroke: string; shapeLabel: string }
> = {
  block: {
    name: 'Bloque',
    plural: 'Bloques',
    color: '#E53E3E',
    stroke: '#8E1B1B',
    shapeLabel: 'Cuadrado',
  },
  ball: {
    name: 'Pelota',
    plural: 'Pelotas',
    color: '#FACC15',
    stroke: '#A16207',
    shapeLabel: 'Círculo',
  },
  duck: {
    name: 'Pato',
    plural: 'Patos',
    color: '#F97316',
    stroke: '#9A3412',
    shapeLabel: 'Triángulo',
  },
  marble: {
    name: 'Canica',
    plural: 'Canicas',
    color: '#2563EB',
    stroke: '#1E3A8A',
    shapeLabel: 'Rombo',
  },
  bear: {
    name: 'Osito',
    plural: 'Ositos',
    color: '#B46934',
    stroke: '#5C3114',
    shapeLabel: 'Corazón',
  },
  rocket: {
    name: 'Cohete',
    plural: 'Cohetes',
    color: '#7C3AED',
    stroke: '#4C1D95',
    shapeLabel: 'Estrella',
  },
};

export const THEME_PACKS: ThemePack[] = [
  {
    id: 'base',
    name: 'Cuarto de Juegos',
    subtitle: '13 niveles clásicos gratuitos',
    accentColor: '#EA580C',
    priceLabel: 'Gratis',
    free: true,
  },
  {
    id: 'retro',
    name: 'Cuarto Retro',
    subtitle: 'Robots de lata, peonzas y bloques vintage',
    image: './src/assets/images/toy_crush_pack_retro_1797811778826.jpg',
    accentColor: '#2563EB',
    priceLabel: '$1.99 USD',
    sku: 'pack_retro',
    unlockStars: 18,
    free: false,
  },
  {
    id: 'fair',
    name: 'Feria de Peluches',
    subtitle: 'Ositos, cintas de premio y cascadas rápidas',
    image: './src/assets/images/toy_crush_pack_fair_1797811779282.jpg',
    accentColor: '#E11D48',
    priceLabel: '$1.99 USD',
    sku: 'pack_fair',
    unlockStars: 24,
    free: false,
  },
  {
    id: 'wood',
    name: 'Taller de Madera',
    subtitle: 'Cajas dobles, candados y trenes por bajar',
    image: './src/assets/images/toy_crush_pack_wood_1797811782142.jpg',
    accentColor: '#92400E',
    priceLabel: '$1.99 USD',
    sku: 'pack_wood',
    unlockStars: 30,
    free: false,
  },
];

export const LEVELS_CONFIG: LevelConfig[] = [
  // ===================== PAQUETE BASE GRATUITO (13 NIVELES) =====================
  {
    id: 1,
    packId: 'base',
    order: 1,
    name: 'Primeros Bloques',
    moves: 18,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'bear'],
    starThresholds: [1200, 2600, 4200],
    objectives: [
      { type: 'score', target: 1200, label: 'Puntos' },
      { type: 'collect', toyKind: 'block', target: 12, label: 'Bloques' },
    ],
  },
  {
    id: 2,
    packId: 'base',
    order: 2,
    name: 'Chapuzón de Patos',
    moves: 20,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'bear'],
    starThresholds: [1800, 3400, 5200],
    objectives: [
      { type: 'collect', toyKind: 'duck', target: 14, label: 'Patos' },
      { type: 'collect', toyKind: 'marble', target: 14, label: 'Canicas' },
    ],
  },
  {
    id: 3,
    packId: 'base',
    order: 3,
    name: 'Tapetes de Colores',
    moves: 22,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'bear'],
    starThresholds: [2200, 4200, 6200],
    objectives: [{ type: 'clear_mat', target: 12, label: 'Tapetes' }],
    presetMats: [
      { r: 2, c: 2, layers: 1 }, { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 }, { r: 2, c: 5, layers: 1 },
      { r: 3, c: 2, layers: 1 }, { r: 3, c: 3, layers: 1 }, { r: 3, c: 4, layers: 1 }, { r: 3, c: 5, layers: 1 },
      { r: 4, c: 2, layers: 1 }, { r: 4, c: 3, layers: 1 }, { r: 4, c: 4, layers: 1 }, { r: 4, c: 5, layers: 1 },
    ],
  },
  {
    id: 4,
    packId: 'base',
    order: 4,
    name: 'Cajas de Cartón',
    moves: 22,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'bear'],
    starThresholds: [2500, 4600, 7000],
    objectives: [
      { type: 'clear_box', target: 8, label: 'Cajas' },
      { type: 'collect', toyKind: 'bear', target: 15, label: 'Ositos' },
    ],
    presetBoxes: [
      { r: 3, c: 1, hp: 1 }, { r: 3, c: 2, hp: 1 }, { r: 3, c: 5, hp: 1 }, { r: 3, c: 6, hp: 1 },
      { r: 4, c: 1, hp: 1 }, { r: 4, c: 2, hp: 1 }, { r: 4, c: 5, hp: 1 }, { r: 4, c: 6, hp: 1 },
    ],
  },
  {
    id: 5,
    packId: 'base',
    order: 5,
    name: 'Caja Misteriosa 1',
    moves: 24,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [3200, 5600, 8200],
    objectives: [
      { type: 'collect', toyKind: 'rocket', target: 16, label: 'Cohetes' },
      { type: 'clear_mat', target: 10, label: 'Tapetes' },
    ],
    presetMats: [
      { r: 1, c: 3, layers: 1 }, { r: 1, c: 4, layers: 1 },
      { r: 2, c: 2, layers: 1 }, { r: 2, c: 5, layers: 1 },
      { r: 3, c: 3, layers: 2 }, { r: 3, c: 4, layers: 2 },
      { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 },
      { r: 5, c: 2, layers: 1 }, { r: 5, c: 5, layers: 1 },
    ],
    mysteryChallenge: {
      id: 'mystery_lvl_5',
      title: 'Caja Misteriosa de Nivel 5',
      description: 'Haz 2 combos en cascada (x2+) en esta partida',
      type: 'combos',
      target: 2,
      reward: { booster: 'hammer', amount: 1 },
    },
  },
  {
    id: 6,
    packId: 'base',
    order: 6,
    name: 'Entrega Especial',
    moves: 24,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'rocket'],
    starThresholds: [3000, 5200, 7800],
    objectives: [
      { type: 'drop_item', target: 2, label: 'Regalos' },
      { type: 'score', target: 2600, label: 'Puntos' },
    ],
    presetDropCols: [2, 5],
    presetBoxes: [
      { r: 5, c: 2, hp: 1 }, { r: 5, c: 5, hp: 1 },
    ],
  },
  {
    id: 7,
    packId: 'base',
    order: 7,
    name: 'Lazadas de Cinta',
    moves: 24,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'bear'],
    starThresholds: [3400, 6000, 8800],
    objectives: [
      { type: 'clear_mat', target: 16, label: 'Tapetes' },
      { type: 'collect', toyKind: 'ball', target: 18, label: 'Pelotas' },
    ],
    presetMats: [
      { r: 2, c: 2, layers: 1 }, { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 }, { r: 2, c: 5, layers: 1 },
      { r: 3, c: 2, layers: 1 }, { r: 3, c: 3, layers: 1 }, { r: 3, c: 4, layers: 1 }, { r: 3, c: 5, layers: 1 },
      { r: 4, c: 2, layers: 1 }, { r: 4, c: 3, layers: 1 }, { r: 4, c: 4, layers: 1 }, { r: 4, c: 5, layers: 1 },
      { r: 5, c: 2, layers: 1 }, { r: 5, c: 3, layers: 1 }, { r: 5, c: 4, layers: 1 }, { r: 5, c: 5, layers: 1 },
    ],
    presetRibbons: [
      { r: 2, c: 2 }, { r: 2, c: 5 }, { r: 5, c: 2 }, { r: 5, c: 5 },
      { r: 3, c: 3 }, { r: 4, c: 4 },
    ],
  },
  {
    id: 8,
    packId: 'base',
    order: 8,
    name: 'Resortes Bloqueados',
    moves: 25,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [3600, 6400, 9400],
    objectives: [
      { type: 'clear_box', target: 8, label: 'Cajas' },
      { type: 'collect', toyKind: 'duck', target: 18, label: 'Patos' },
    ],
    presetLocks: [
      { r: 2, c: 3 }, { r: 2, c: 4 }, { r: 5, c: 3 }, { r: 5, c: 4 },
    ],
    presetBoxes: [
      { r: 3, c: 2, hp: 2 }, { r: 3, c: 5, hp: 2 },
      { r: 4, c: 2, hp: 1 }, { r: 4, c: 5, hp: 1 },
      { r: 3, c: 3, hp: 1 }, { r: 3, c: 4, hp: 1 },
      { r: 4, c: 3, hp: 1 }, { r: 4, c: 4, hp: 1 },
    ],
  },
  {
    id: 9,
    packId: 'base',
    order: 9,
    name: 'Estantería en Cruz',
    moves: 26,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [4000, 7000, 10200],
    objectives: [
      { type: 'clear_mat', target: 14, label: 'Tapetes' },
      { type: 'drop_item', target: 2, label: 'Regalos' },
    ],
    presetHoles: [
      { r: 0, c: 0 }, { r: 0, c: 7 }, { r: 7, c: 0 }, { r: 7, c: 7 },
    ],
    presetDropCols: [1, 6],
    presetMats: [
      { r: 1, c: 3, layers: 1 }, { r: 1, c: 4, layers: 1 },
      { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 },
      { r: 3, c: 1, layers: 1 }, { r: 3, c: 2, layers: 1 }, { r: 3, c: 5, layers: 1 }, { r: 3, c: 6, layers: 1 },
      { r: 4, c: 1, layers: 1 }, { r: 4, c: 2, layers: 1 }, { r: 4, c: 5, layers: 1 }, { r: 4, c: 6, layers: 1 },
      { r: 5, c: 3, layers: 1 }, { r: 5, c: 4, layers: 1 },
    ],
  },
  {
    id: 10,
    packId: 'base',
    order: 10,
    name: 'Caja Misteriosa 2',
    moves: 26,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [4500, 7800, 11500],
    objectives: [
      { type: 'clear_box', target: 10, label: 'Cajas' },
      { type: 'collect', toyKind: 'block', target: 20, label: 'Bloques' },
    ],
    presetBoxes: [
      { r: 2, c: 1, hp: 2 }, { r: 2, c: 2, hp: 1 }, { r: 2, c: 5, hp: 1 }, { r: 2, c: 6, hp: 2 },
      { r: 4, c: 2, hp: 1 }, { r: 4, c: 3, hp: 2 }, { r: 4, c: 4, hp: 2 }, { r: 4, c: 5, hp: 1 },
      { r: 5, c: 3, hp: 1 }, { r: 5, c: 4, hp: 1 },
    ],
    presetRibbons: [
      { r: 3, c: 2 }, { r: 3, c: 5 }, { r: 6, c: 3 }, { r: 6, c: 4 },
    ],
    mysteryChallenge: {
      id: 'mystery_lvl_10',
      title: 'Caja Misteriosa de Nivel 10',
      description: 'Crea o detona 2 piezas especiales',
      type: 'specials',
      target: 2,
      reward: { booster: 'glove', amount: 1 },
    },
  },
  {
    id: 11,
    packId: 'base',
    order: 11,
    name: 'Contrarreloj de Juguete',
    moves: 35,
    timeLimitSec: 90,
    isEvent: true,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'rocket'],
    starThresholds: [4800, 8200, 12000],
    objectives: [
      { type: 'score', target: 4800, label: 'Puntos' },
      { type: 'collect', toyKind: 'marble', target: 22, label: 'Canicas' },
    ],
    presetRibbons: [
      { r: 3, c: 3 }, { r: 3, c: 4 }, { r: 4, c: 3 }, { r: 4, c: 4 },
    ],
  },
  {
    id: 12,
    packId: 'base',
    order: 12,
    name: 'Gran Final del Cuarto',
    moves: 28,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5400, 9200, 13800],
    objectives: [
      { type: 'clear_mat', target: 16, label: 'Tapetes' },
      { type: 'clear_box', target: 8, label: 'Cajas' },
      { type: 'drop_item', target: 2, label: 'Regalos' },
    ],
    presetDropCols: [2, 5],
    presetMats: [
      { r: 2, c: 2, layers: 2 }, { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 }, { r: 2, c: 5, layers: 2 },
      { r: 3, c: 2, layers: 1 }, { r: 3, c: 3, layers: 2 }, { r: 3, c: 4, layers: 2 }, { r: 3, c: 5, layers: 1 },
      { r: 4, c: 2, layers: 1 }, { r: 4, c: 3, layers: 1 }, { r: 4, c: 4, layers: 1 }, { r: 4, c: 5, layers: 1 },
      { r: 5, c: 2, layers: 1 }, { r: 5, c: 3, layers: 2 }, { r: 5, c: 4, layers: 2 }, { r: 5, c: 5, layers: 1 },
    ],
    presetBoxes: [
      { r: 6, c: 1, hp: 1 }, { r: 6, c: 2, hp: 2 }, { r: 6, c: 5, hp: 2 }, { r: 6, c: 6, hp: 1 },
      { r: 1, c: 1, hp: 1 }, { r: 1, c: 6, hp: 1 },
      { r: 4, c: 0, hp: 1 }, { r: 4, c: 7, hp: 1 },
    ],
    presetLocks: [{ r: 3, c: 3 }, { r: 3, c: 4 }],
  },
  {
    id: 13,
    packId: 'base',
    order: 13,
    name: 'Cascada de Estrellas',
    moves: 28,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5600, 9600, 14200],
    objectives: [
      { type: 'score', target: 5600, label: 'Puntos' },
      { type: 'collect', toyKind: 'rocket', target: 22, label: 'Cohetes' },
    ],
    presetMats: [
      { r: 2, c: 1, layers: 1 }, { r: 2, c: 6, layers: 1 },
      { r: 3, c: 2, layers: 2 }, { r: 3, c: 5, layers: 2 },
      { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 },
    ],
    presetRibbons: [
      { r: 1, c: 3 }, { r: 1, c: 4 }, { r: 6, c: 3 }, { r: 6, c: 4 },
    ],
  },

  // ===================== PACK 1: CUARTO RETRO (4 NIVELES) =====================
  {
    id: 101,
    packId: 'retro',
    order: 1,
    name: 'Robots de Lata',
    moves: 24,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [4000, 7200, 10800],
    objectives: [
      { type: 'collect', toyKind: 'rocket', target: 20, label: 'Cohetes' },
      { type: 'clear_box', target: 8, label: 'Cajas' },
    ],
    presetBoxes: [
      { r: 2, c: 2, hp: 2 }, { r: 2, c: 5, hp: 2 },
      { r: 3, c: 3, hp: 1 }, { r: 3, c: 4, hp: 1 },
      { r: 4, c: 3, hp: 1 }, { r: 4, c: 4, hp: 1 },
      { r: 5, c: 2, hp: 2 }, { r: 5, c: 5, hp: 2 },
    ],
  },
  {
    id: 102,
    packId: 'retro',
    order: 2,
    name: 'Peonza Giratoria',
    moves: 25,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [4400, 7800, 11400],
    objectives: [
      { type: 'clear_mat', target: 16, label: 'Tapetes' },
      { type: 'drop_item', target: 2, label: 'Regalos' },
    ],
    presetDropCols: [1, 6],
    presetMats: [
      { r: 2, c: 2, layers: 2 }, { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 }, { r: 2, c: 5, layers: 2 },
      { r: 3, c: 2, layers: 1 }, { r: 3, c: 3, layers: 2 }, { r: 3, c: 4, layers: 2 }, { r: 3, c: 5, layers: 1 },
      { r: 4, c: 2, layers: 1 }, { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 }, { r: 4, c: 5, layers: 1 },
      { r: 5, c: 2, layers: 2 }, { r: 5, c: 3, layers: 1 }, { r: 5, c: 4, layers: 1 }, { r: 5, c: 5, layers: 2 },
    ],
    presetLocks: [{ r: 3, c: 2 }, { r: 3, c: 5 }],
  },
  {
    id: 103,
    packId: 'retro',
    order: 3,
    name: 'Estante Vintage',
    moves: 27,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5000, 8800, 13000],
    objectives: [
      { type: 'score', target: 5000, label: 'Puntos' },
      { type: 'clear_box', target: 10, label: 'Cajas' },
    ],
    presetBoxes: [
      { r: 1, c: 3, hp: 2 }, { r: 1, c: 4, hp: 2 },
      { r: 3, c: 1, hp: 2 }, { r: 3, c: 2, hp: 1 }, { r: 3, c: 5, hp: 1 }, { r: 3, c: 6, hp: 2 },
      { r: 5, c: 2, hp: 2 }, { r: 5, c: 3, hp: 1 }, { r: 5, c: 4, hp: 1 }, { r: 5, c: 5, hp: 2 },
    ],
    mysteryChallenge: {
      id: 'mystery_retro_3',
      title: 'Caja Misteriosa Retro',
      description: 'Haz 3 combos en cascada en esta partida',
      type: 'combos',
      target: 3,
      reward: { booster: 'shuffle', amount: 1 },
    },
  },
  {
    id: 104,
    packId: 'retro',
    order: 4,
    name: 'Circuito de Canicas',
    moves: 28,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5500, 9400, 14000],
    objectives: [
      { type: 'collect', toyKind: 'marble', target: 26, label: 'Canicas' },
      { type: 'clear_mat', target: 14, label: 'Tapetes' },
    ],
    presetMats: [
      { r: 1, c: 2, layers: 1 }, { r: 1, c: 5, layers: 1 },
      { r: 2, c: 2, layers: 2 }, { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 }, { r: 2, c: 5, layers: 2 },
      { r: 3, c: 3, layers: 2 }, { r: 3, c: 4, layers: 2 },
      { r: 4, c: 2, layers: 2 }, { r: 4, c: 3, layers: 1 }, { r: 4, c: 4, layers: 1 }, { r: 4, c: 5, layers: 2 },
      { r: 5, c: 2, layers: 1 }, { r: 5, c: 5, layers: 1 },
    ],
    presetRibbons: [
      { r: 2, c: 3 }, { r: 2, c: 4 }, { r: 4, c: 3 }, { r: 4, c: 4 },
    ],
  },

  // ===================== PACK 2: FERIA DE PELUCHES (4 NIVELES) =====================
  {
    id: 201,
    packId: 'fair',
    order: 1,
    name: 'Premio de Ositos',
    moves: 24,
    gridSize: 8,
    toyKinds: ['block', 'ball', 'duck', 'marble', 'bear'],
    starThresholds: [4200, 7600, 11200],
    objectives: [
      { type: 'collect', toyKind: 'bear', target: 28, label: 'Ositos' },
      { type: 'clear_mat', target: 12, label: 'Tapetes' },
    ],
    presetMats: [
      { r: 2, c: 1, layers: 1 }, { r: 2, c: 2, layers: 1 }, { r: 2, c: 5, layers: 1 }, { r: 2, c: 6, layers: 1 },
      { r: 3, c: 1, layers: 1 }, { r: 3, c: 2, layers: 1 }, { r: 3, c: 5, layers: 1 }, { r: 3, c: 6, layers: 1 },
      { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 }, { r: 5, c: 3, layers: 2 }, { r: 5, c: 4, layers: 2 },
    ],
    presetRibbons: [
      { r: 2, c: 3 }, { r: 2, c: 4 }, { r: 5, c: 2 }, { r: 5, c: 5 },
    ],
  },
  {
    id: 202,
    packId: 'fair',
    order: 2,
    name: 'Cintas de Feria',
    moves: 25,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [4600, 8200, 12000],
    objectives: [
      { type: 'drop_item', target: 3, label: 'Regalos' },
    ],
    presetDropCols: [1, 4, 6],
    presetRibbons: [
      { r: 4, c: 1 }, { r: 4, c: 4 }, { r: 4, c: 6 },
      { r: 5, c: 1 }, { r: 5, c: 4 }, { r: 5, c: 6 },
    ],
    presetLocks: [{ r: 3, c: 3 }, { r: 3, c: 4 }],
  },
  {
    id: 203,
    packId: 'fair',
    order: 3,
    name: 'Tómbola Nocturna',
    moves: 30,
    timeLimitSec: 100,
    isEvent: true,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5400, 9200, 13800],
    objectives: [
      { type: 'score', target: 5400, label: 'Puntos' },
      { type: 'collect', toyKind: 'duck', target: 24, label: 'Patos' },
    ],
    presetMats: [
      { r: 2, c: 2, layers: 1 }, { r: 2, c: 3, layers: 2 }, { r: 2, c: 4, layers: 2 }, { r: 2, c: 5, layers: 1 },
      { r: 5, c: 2, layers: 1 }, { r: 5, c: 3, layers: 2 }, { r: 5, c: 4, layers: 2 }, { r: 5, c: 5, layers: 1 },
    ],
  },
  {
    id: 204,
    packId: 'fair',
    order: 4,
    name: 'Carrusel de Patos',
    moves: 28,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5800, 9800, 14500],
    objectives: [
      { type: 'collect', toyKind: 'duck', target: 26, label: 'Patos' },
      { type: 'clear_box', target: 10, label: 'Cajas' },
    ],
    presetBoxes: [
      { r: 2, c: 2, hp: 2 }, { r: 2, c: 5, hp: 2 },
      { r: 3, c: 1, hp: 1 }, { r: 3, c: 3, hp: 2 }, { r: 3, c: 4, hp: 2 }, { r: 3, c: 6, hp: 1 },
      { r: 5, c: 2, hp: 1 }, { r: 5, c: 3, hp: 2 }, { r: 5, c: 4, hp: 2 }, { r: 5, c: 5, hp: 1 },
    ],
    presetLocks: [{ r: 4, c: 2 }, { r: 4, c: 5 }],
  },

  // ===================== PACK 3: TALLER DE MADERA (4 NIVELES) =====================
  {
    id: 301,
    packId: 'wood',
    order: 1,
    name: 'Banco de Carpintero',
    moves: 26,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [4600, 8200, 12200],
    objectives: [
      { type: 'clear_box', target: 12, label: 'Cajas' },
      { type: 'collect', toyKind: 'block', target: 22, label: 'Bloques' },
    ],
    presetBoxes: [
      { r: 2, c: 1, hp: 2 }, { r: 2, c: 2, hp: 2 }, { r: 2, c: 5, hp: 2 }, { r: 2, c: 6, hp: 2 },
      { r: 3, c: 3, hp: 2 }, { r: 3, c: 4, hp: 2 },
      { r: 4, c: 3, hp: 2 }, { r: 4, c: 4, hp: 2 },
      { r: 5, c: 1, hp: 1 }, { r: 5, c: 2, hp: 2 }, { r: 5, c: 5, hp: 2 }, { r: 5, c: 6, hp: 1 },
    ],
  },
  {
    id: 302,
    packId: 'wood',
    order: 2,
    name: 'Tren de Madera',
    moves: 28,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [5200, 9000, 13400],
    objectives: [
      { type: 'drop_item', target: 3, label: 'Regalos' },
      { type: 'clear_mat', target: 12, label: 'Tapetes' },
    ],
    presetDropCols: [2, 3, 5],
    presetHoles: [
      { r: 0, c: 0 }, { r: 0, c: 7 }, { r: 1, c: 0 }, { r: 1, c: 7 },
    ],
    presetMats: [
      { r: 4, c: 2, layers: 2 }, { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 }, { r: 4, c: 5, layers: 2 },
      { r: 5, c: 2, layers: 1 }, { r: 5, c: 3, layers: 1 }, { r: 5, c: 4, layers: 1 }, { r: 5, c: 5, layers: 1 },
      { r: 6, c: 2, layers: 1 }, { r: 6, c: 3, layers: 1 }, { r: 6, c: 4, layers: 1 }, { r: 6, c: 5, layers: 1 },
    ],
    presetLocks: [{ r: 4, c: 3 }, { r: 4, c: 4 }],
  },
  {
    id: 303,
    packId: 'wood',
    order: 3,
    name: 'Obra Maestra',
    moves: 30,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [6000, 10400, 15500],
    objectives: [
      { type: 'clear_box', target: 12, label: 'Cajas' },
      { type: 'clear_mat', target: 12, label: 'Tapetes' },
      { type: 'drop_item', target: 2, label: 'Regalos' },
    ],
    presetDropCols: [2, 5],
    presetBoxes: [
      { r: 1, c: 2, hp: 1 }, { r: 1, c: 5, hp: 1 },
      { r: 3, c: 1, hp: 2 }, { r: 3, c: 2, hp: 2 }, { r: 3, c: 5, hp: 2 }, { r: 3, c: 6, hp: 2 },
      { r: 5, c: 1, hp: 2 }, { r: 5, c: 2, hp: 1 }, { r: 5, c: 5, hp: 1 }, { r: 5, c: 6, hp: 2 },
      { r: 6, c: 3, hp: 2 }, { r: 6, c: 4, hp: 2 },
    ],
    presetMats: [
      { r: 2, c: 3, layers: 2 }, { r: 2, c: 4, layers: 2 },
      { r: 3, c: 3, layers: 2 }, { r: 3, c: 4, layers: 2 },
      { r: 4, c: 2, layers: 1 }, { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 }, { r: 4, c: 5, layers: 1 },
      { r: 5, c: 3, layers: 2 }, { r: 5, c: 4, layers: 2 },
      { r: 6, c: 2, layers: 1 }, { r: 6, c: 5, layers: 1 },
    ],
    presetLocks: [{ r: 4, c: 3 }, { r: 4, c: 4 }],
  },
  {
    id: 304,
    packId: 'wood',
    order: 4,
    name: 'Gran Fiesta Final',
    moves: 32,
    gridSize: 8,
    toyKinds: ALL_TOYS,
    starThresholds: [6800, 11800, 17500],
    objectives: [
      { type: 'clear_mat', target: 14, label: 'Tapetes' },
      { type: 'clear_box', target: 10, label: 'Cajas' },
      { type: 'drop_item', target: 2, label: 'Regalos' },
    ],
    presetDropCols: [2, 5],
    presetMats: [
      { r: 1, c: 3, layers: 2 }, { r: 1, c: 4, layers: 2 },
      { r: 2, c: 2, layers: 2 }, { r: 2, c: 3, layers: 1 }, { r: 2, c: 4, layers: 1 }, { r: 2, c: 5, layers: 2 },
      { r: 3, c: 2, layers: 1 }, { r: 3, c: 5, layers: 1 },
      { r: 4, c: 2, layers: 1 }, { r: 4, c: 3, layers: 2 }, { r: 4, c: 4, layers: 2 }, { r: 4, c: 5, layers: 1 },
      { r: 5, c: 3, layers: 2 }, { r: 5, c: 4, layers: 2 },
    ],
    presetBoxes: [
      { r: 6, c: 1, hp: 2 }, { r: 6, c: 2, hp: 1 }, { r: 6, c: 5, hp: 1 }, { r: 6, c: 6, hp: 2 },
      { r: 3, c: 0, hp: 1 }, { r: 3, c: 3, hp: 2 }, { r: 3, c: 4, hp: 2 }, { r: 3, c: 7, hp: 1 },
      { r: 5, c: 1, hp: 1 }, { r: 5, c: 6, hp: 1 },
    ],
    presetRibbons: [
      { r: 4, c: 3 }, { r: 4, c: 4 },
    ],
    mysteryChallenge: {
      id: 'mystery_finale_25',
      title: 'Caja Misteriosa Final',
      description: 'Haz 3 combos especiales para celebrar el gran final',
      type: 'specials',
      target: 3,
      reward: { booster: 'extraMoves', amount: 2 },
    },
  },
];

export const COLLECTIBLE_TOYS: CollectibleToy[] = [
  {
    id: 'toy_train',
    name: 'Tren de Madera',
    toyType: 'train',
    description: 'El clásico tren pintado a mano del cuarto de juegos.',
    unlockCondition: 'Completa el Nivel 1',
    checkUnlocked: (save) => Boolean(save.levels[1]?.completed),
  },
  {
    id: 'toy_golden_duck',
    name: 'Pato Dorado',
    toyType: 'golden_duck',
    description: 'Un pato de hule reluciente con corona de espuma.',
    unlockCondition: 'Consigue 3 estrellas en el Nivel 2',
    checkUnlocked: (save) => (save.levels[2]?.stars ?? 0) >= 3,
  },
  {
    id: 'toy_spinning_top',
    name: 'Trompo Arcoíris',
    toyType: 'spinning_top',
    description: 'Gira sin parar y desata cascadas de confeti.',
    unlockCondition: 'Completa la Caja Misteriosa (Nivel 5)',
    checkUnlocked: (save) => Boolean(save.levels[5]?.completed),
  },
  {
    id: 'toy_rocket_gold',
    name: 'Cohete Estelar',
    toyType: 'rocket_gold',
    description: 'Listo para despegar rumbo a combos espaciales.',
    unlockCondition: 'Consigue 3 estrellas en el Nivel 6',
    checkUnlocked: (save) => (save.levels[6]?.stars ?? 0) >= 3,
  },
  {
    id: 'toy_trophy_bear',
    name: 'Osito Campeón',
    toyType: 'trophy_bear',
    description: 'Felpa suave reservada para maestros del puzle.',
    unlockCondition: 'Completa el Cuarto de Juegos (Nivel 12)',
    checkUnlocked: (save) => Boolean(save.levels[12]?.completed),
  },
  {
    id: 'toy_tin_robot',
    name: 'Robot de Lata',
    toyType: 'tin_robot',
    description: 'Reliquia retro de cuerda del pack Cuarto Retro.',
    unlockCondition: 'Completa un nivel del Cuarto Retro',
    checkUnlocked: (save) =>
      Boolean(
        save.levels[101]?.completed ||
          save.levels[102]?.completed ||
          save.levels[103]?.completed ||
          save.levels[104]?.completed
      ),
  },
  {
    id: 'toy_plush_bunny',
    name: 'Conejo de Feria',
    toyType: 'plush_bunny',
    description: 'Premio mayor de la Feria de Peluches.',
    unlockCondition: 'Completa un nivel de Feria de Peluches',
    checkUnlocked: (save) =>
      Boolean(
        save.levels[201]?.completed ||
          save.levels[202]?.completed ||
          save.levels[203]?.completed ||
          save.levels[204]?.completed
      ),
  },
  {
    id: 'toy_wood_castle',
    name: 'Castillo de Madera',
    toyType: 'wood_castle',
    description: 'Pieza de colección esculpida en el Taller de Madera.',
    unlockCondition: 'Completa un nivel del Taller de Madera',
    checkUnlocked: (save) =>
      Boolean(
        save.levels[301]?.completed ||
          save.levels[302]?.completed ||
          save.levels[303]?.completed ||
          save.levels[304]?.completed
      ),
  },
];

export const DAILY_REWARDS = [
  { day: 1, label: '+1 Martillo', booster: 'hammer' as const, amount: 1 },
  { day: 2, label: '+1 Barajar', booster: 'shuffle' as const, amount: 1 },
  { day: 3, label: '+1 Guante', booster: 'glove' as const, amount: 1 },
  { day: 4, label: '+1 (+5 Movs)', booster: 'extraMoves' as const, amount: 1 },
  { day: 5, label: '+2 Martillos', booster: 'hammer' as const, amount: 2 },
  { day: 6, label: '+2 Guantes', booster: 'glove' as const, amount: 2 },
  { day: 7, label: '+2 (+5 Movs)', booster: 'extraMoves' as const, amount: 2 },
];

export function getTotalStars(levels: Record<number, { stars: number }>): number {
  return Object.values(levels).reduce((acc, lvl) => acc + (lvl.stars || 0), 0);
}

export function getGlobalLevelNumber(levelId: number): number {
  const idx = LEVELS_CONFIG.findIndex((l) => l.id === levelId);
  return idx >= 0 ? idx + 1 : 1;
}
