import { SaveData } from '../types';

const STORAGE_KEY = 'toy_crush_save_v1';
export const LIFE_RECHARGE_MS = 20 * 60 * 1000; // 20 minutos por vida

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultSave(): SaveData {
  return {
    levels: {},
    lives: 5,
    maxLives: 5,
    nextLifeAt: null,
    boosters: {
      hammer: 2,
      glove: 2,
      shuffle: 2,
      extraMoves: 1,
    },
    unlockedPacks: ['base'],
    tempUnlockedLevels: {},
    adFree: false,
    muted: false,
    colorblindMode: false,
    dailyStreak: {
      count: 0,
      lastClaimDate: null,
    },
    mysteryClaimedIds: [],
    activeSnapshot: null,
    lastSavedAt: null,
    devMode: {
      enabled: false,
      simulateAdError: false,
      simulatePurchaseError: false,
      forceWeekendEvent: false,
    },
  };
}

function normalizeSaveData(parsed: Partial<SaveData>): SaveData {
  const defaults = createDefaultSave();
  const merged: SaveData = {
    ...defaults,
    ...parsed,
    levels: { ...defaults.levels, ...(parsed.levels ?? {}) },
    boosters: { ...defaults.boosters, ...(parsed.boosters ?? {}) },
    unlockedPacks: Array.from(new Set(['base', ...(parsed.unlockedPacks ?? [])])),
    tempUnlockedLevels: { ...(parsed.tempUnlockedLevels ?? {}) },
    dailyStreak: { ...defaults.dailyStreak, ...(parsed.dailyStreak ?? {}) },
    mysteryClaimedIds: Array.isArray(parsed.mysteryClaimedIds) ? parsed.mysteryClaimedIds : [],
    activeSnapshot:
      parsed.activeSnapshot &&
      typeof parsed.activeSnapshot.levelId === 'number' &&
      Array.isArray(parsed.activeSnapshot.board)
        ? parsed.activeSnapshot
        : null,
    lastSavedAt: typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : null,
    devMode: { ...defaults.devMode, ...(parsed.devMode ?? {}) },
  };
  return syncLives(merged);
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return normalizeSaveData(parsed);
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: SaveData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function exportSaveJson(save: SaveData): void {
  const payload = {
    app: 'Toy Crush',
    version: 1,
    exportedAt: Date.now(),
    data: { ...save, lastSavedAt: Date.now() },
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `toy-crush-partida-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importSaveJson(rawText: string): SaveData | null {
  try {
    const parsed = JSON.parse(rawText) as { data?: Partial<SaveData> } & Partial<SaveData>;
    const candidate = parsed && typeof parsed === 'object' && parsed.data ? parsed.data : parsed;
    if (!candidate || typeof candidate !== 'object' || !candidate.levels || typeof candidate.levels !== 'object') {
      return null;
    }
    const normalized = normalizeSaveData(candidate);
    return { ...normalized, lastSavedAt: Date.now() };
  } catch {
    return null;
  }
}

export function formatSavedTime(ts: number | null): string {
  if (!ts) return 'Aún sin respaldo manual';
  try {
    const d = new Date(ts);
    return d.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Guardado';
  }
}

export function syncLives(save: SaveData, now = Date.now()): SaveData {
  if (save.lives >= save.maxLives) {
    return save.nextLifeAt === null ? save : { ...save, lives: save.maxLives, nextLifeAt: null };
  }
  if (!save.nextLifeAt) {
    return { ...save, nextLifeAt: now + LIFE_RECHARGE_MS };
  }
  if (now < save.nextLifeAt) {
    return save;
  }
  const elapsed = now - save.nextLifeAt;
  const gained = 1 + Math.floor(elapsed / LIFE_RECHARGE_MS);
  const newLives = Math.min(save.maxLives, save.lives + gained);
  const nextLifeAt =
    newLives >= save.maxLives
      ? null
      : save.nextLifeAt + gained * LIFE_RECHARGE_MS;
  return { ...save, lives: newLives, nextLifeAt };
}

export function isWeekendEventActive(save: SaveData): boolean {
  if (save.devMode.forceWeekendEvent) return true;
  const day = new Date().getDay();
  return day === 0 || day === 6;
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
