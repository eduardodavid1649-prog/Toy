import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DAILY_REWARDS,
  LEVELS_CONFIG,
  THEME_PACKS,
  TOY_META,
  getGlobalLevelNumber,
  getTotalStars,
} from './data/levelsConfig';
import { AD_CONFIG, STORE_PRODUCTS } from './data/monetizationConfig';
import { adController, ActiveAdSession } from './lib/adController';
import { billingController } from './lib/billingController';
import {
  applyGravityAndRefill,
  areAdjacent,
  canSwapCells,
  cloneBoard,
  findMatches,
  findValidMove,
  isSpecialCombo,
  createInitialBoard,
  shuffleBoard,
} from './lib/match3Engine';
import { soundManager } from './lib/sound';
import {
  createDefaultSave,
  exportSaveJson,
  getTodayKey,
  getYesterdayKey,
  importSaveJson,
  LIFE_RECHARGE_MS,
  loadSave,
  persistSave,
  syncLives,
} from './lib/storage';
import {
  BoosterKind,
  Cell,
  LevelConfig,
  PackId,
  ParticleEvent,
  PlayPhase,
  SaveData,
  SavedGameSnapshot,
  ScreenMode,
  SpecialKind,
  ToyKind,
} from './types';
import { CoverScreen } from './components/CoverScreen';
import { LevelMap } from './components/LevelMap';
import { TrophyShelf } from './components/TrophyShelf';
import { GameBoosterBar, GameHud } from './components/GameHud';
import { GameBoard } from './components/GameBoard';
import { BigMatchShowcase, BigMatchShowcaseData } from './components/BigMatchShowcase';
import { GameCompleteCelebration } from './components/GameCompleteCelebration';
import {
  AdSimulatorModal,
  DailyStreakModal,
  GameOverModal,
  PauseModal,
  SettingsModal,
  ShopModal,
  ToastBanner,
  VictoryModal,
  getBoosterLabel,
} from './components/Overlays';

const delay = (ms: number) => new Promise<void>((res) => window.setTimeout(res, ms));

const MAX_TOTAL_STARS = LEVELS_CONFIG.length * 3;

export default function App() {
  const [save, setSave] = useState<SaveData>(() => {
    const loaded = loadSave();
    soundManager.setMuted(loaded.muted);
    return loaded;
  });

  const [screen, setScreen] = useState<ScreenMode>('TITLE_MENU');
  const [activePack, setActivePack] = useState<PackId | 'all'>('all');
  const [showSettings, setShowSettings] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showDaily, setShowDaily] = useState(false);
  const [showFinale, setShowFinale] = useState(false);
  const [adSession, setAdSession] = useState<ActiveAdSession | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Estado activo del tablero
  const [currentLevel, setCurrentLevel] = useState<LevelConfig | null>(null);
  const [board, setBoard] = useState<Cell[][]>([]);
  const [playPhase, setPlayPhase] = useState<PlayPhase>('IDLE');
  const [movesLeft, setMovesLeft] = useState(0);
  const [timeLeftSec, setTimeLeftSec] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [activeBooster, setActiveBooster] = useState<BoosterKind | null>(null);
  const [hintPair, setHintPair] = useState<[{ r: number; c: number }, { r: number; c: number }] | null>(null);
  const [shaking, setShaking] = useState(false);
  const [rescueUsed, setRescueUsed] = useState(false);
  const [gameOverReason, setGameOverReason] = useState<'moves' | 'time'>('moves');
  const [particleEvents, setParticleEvents] = useState<ParticleEvent[]>([]);
  const [particleVersion, setParticleVersion] = useState(0);
  const [showcase, setShowcase] = useState<BigMatchShowcaseData | null>(null);
  const showcaseTimerRef = useRef<number | null>(null);
  const showcaseIdRef = useRef(0);

  // Contadores de objetivos acumulados durante la partida
  const [collectedToys, setCollectedToys] = useState<Record<ToyKind, number>>({
    block: 0,
    ball: 0,
    duck: 0,
    marble: 0,
    bear: 0,
    rocket: 0,
  });
  const [clearedMats, setClearedMats] = useState(0);
  const [clearedBoxes, setClearedBoxes] = useState(0);
  const [droppedItemsCount, setDroppedItemsCount] = useState(0);
  const [mysteryProgress, setMysteryProgress] = useState(0);
  const [mysteryEarnedNow, setMysteryEarnedNow] = useState(false);

  const runTokenRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const lifeDeductedRef = useRef(false);
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  useEffect(() => {
    const flush = () => {
      persistSave(saveRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      saveRef.current = next;
      persistSave(next);
      return next;
    });
  }, []);

  const emitParticles = useCallback((events: ParticleEvent[]) => {
    if (events.length === 0) return;
    setParticleEvents(events);
    setParticleVersion((v) => v + 1);
  }, []);

  const triggerBigMatchShowcase = useCallback(
    (kind: ToyKind, special: SpecialKind, matchSize: number, isMegaCombo = false) => {
      const meta = TOY_META[kind];
      let title = `¡${meta.name} Gigante!`;
      let subtitle = `${matchSize} piezas unidas`;

      if (isMegaCombo) {
        title = '¡Mega Combo!';
        subtitle = 'Poder especial combinado';
      } else if (special === 'rainbow') {
        title = `¡${meta.name} Arcoíris!`;
        subtitle = `${matchSize} en línea · Trompo mágico`;
      } else if (special === 'bomb') {
        title = `¡${meta.name} Explosivo!`;
        subtitle = `${matchSize} piezas · Bomba de confeti`;
      } else if (special === 'rocket_h' || special === 'rocket_v') {
        title = `¡${meta.name} Cohete!`;
        subtitle = `${matchSize} en línea · Despeje rápido`;
      }

      showcaseIdRef.current += 1;
      setShowcase({
        id: showcaseIdRef.current,
        kind,
        special,
        matchSize,
        title,
        subtitle,
        isMegaCombo,
      });

      setShaking(true);
      window.setTimeout(() => setShaking(false), 320);

      if (showcaseTimerRef.current) window.clearTimeout(showcaseTimerRef.current);
      showcaseTimerRef.current = window.setTimeout(() => {
        setShowcase(null);
      }, 1220);
    },
    []
  );

  // Sincronización de controladores de anuncios y compras
  useEffect(() => {
    adController.configure({
      adFree: save.adFree,
      simulateError: save.devMode.simulateAdError,
    });
    billingController.configure({
      simulateError: save.devMode.simulatePurchaseError,
    });
  }, [save.adFree, save.devMode.simulateAdError, save.devMode.simulatePurchaseError]);

  useEffect(() => {
    adController.bindPresenter((session) => setAdSession(session));
    const unsubAd = adController.subscribe({
      onError: (res) => showToast(res.message || 'No se pudo cargar el anuncio.'),
      onDismissed: (res) => {
        if (res.message) showToast(res.message);
      },
    });
    const unsubBill = billingController.subscribe({
      onError: (res) => showToast(res.message || 'No se pudo completar la compra.'),
    });
    return () => {
      unsubAd();
      unsubBill();
    };
  }, [showToast]);

  // Temporizador para recarga de vidas y pases temporales
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      setSave((prev) => {
        const synced = syncLives(prev, now);
        if (synced !== prev) {
          persistSave(synced);
          return synced;
        }
        return prev;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Cronómetro para niveles contrarreloj
  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      !currentLevel?.timeLimitSec ||
      playPhase !== 'IDLE' ||
      adSession !== null ||
      showSettings ||
      showShop
    ) {
      return;
    }
    if (timeLeftSec === null) return;
    if (timeLeftSec <= 0) {
      handleLevelFailed('time');
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeftSec((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, currentLevel, playPhase, adSession, showSettings, showShop, timeLeftSec]);

  // Pista automática tras inactividad
  useEffect(() => {
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    setHintPair(null);
    if (screen !== 'PLAYING' || playPhase !== 'IDLE' || board.length === 0 || activeBooster) return;
    hintTimerRef.current = window.setTimeout(() => {
      const move = findValidMove(board);
      if (move) setHintPair(move);
    }, 4800);
    return () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, [screen, playPhase, board, activeBooster]);

  const dailyCanClaim = save.dailyStreak.lastClaimDate !== getTodayKey();
  const lifeCountdownMs =
    save.lives < save.maxLives && save.nextLifeAt ? Math.max(0, save.nextLifeAt - nowTick) : 0;

  const computeObjectiveProgress = useCallback(
    (
      level: LevelConfig,
      curScore: number,
      curToys: Record<ToyKind, number>,
      curMats: number,
      curBoxes: number,
      curDrops: number
    ) => {
      return level.objectives.map((obj) => {
        switch (obj.type) {
          case 'score':
            return curScore;
          case 'collect':
            return obj.toyKind ? curToys[obj.toyKind] ?? 0 : 0;
          case 'clear_mat':
            return curMats;
          case 'clear_box':
            return curBoxes;
          case 'drop_item':
            return curDrops;
        }
      });
    },
    []
  );

  const objectiveProgress = currentLevel
    ? computeObjectiveProgress(
        currentLevel,
        score,
        collectedToys,
        clearedMats,
        clearedBoxes,
        droppedItemsCount
      )
    : [];

  const handleToggleMute = () => {
    const nextMuted = !save.muted;
    soundManager.setMuted(nextMuted);
    updateSave((prev) => ({ ...prev, muted: nextMuted }));
  };

  const handleToggleColorblind = () => {
    updateSave((prev) => ({ ...prev, colorblindMode: !prev.colorblindMode }));
  };

  const startLevel = useCallback(
    (level: LevelConfig) => {
      if (save.lives <= 0) {
        showToast('Sin vidas. Mira un anuncio para recargar +1 vida o espera el contador.');
        setScreen('LEVEL_MAP');
        return;
      }
      soundManager.playTap();
      runTokenRef.current += 1;
      lifeDeductedRef.current = false;
      setCurrentLevel(level);
      setBoard(createInitialBoard(level));
      setMovesLeft(level.moves);
      setTimeLeftSec(level.timeLimitSec ?? null);
      setScore(0);
      setSelected(null);
      setActiveBooster(null);
      setHintPair(null);
      setRescueUsed(false);
      setGameOverReason('moves');
      setCollectedToys({ block: 0, ball: 0, duck: 0, marble: 0, bear: 0, rocket: 0 });
      setClearedMats(0);
      setClearedBoxes(0);
      setDroppedItemsCount(0);
      setMysteryProgress(0);
      setMysteryEarnedNow(false);
      setParticleEvents([]);
      setPlayPhase('IDLE');
      setScreen('PLAYING');
    },
    [save.lives, showToast]
  );

  const handleSaveActiveGame = useCallback(() => {
    const now = Date.now();
    if (screen === 'PLAYING' && currentLevel && board.length > 0 && playPhase !== 'VICTORY' && playPhase !== 'GAME_OVER') {
      const globalNum = getGlobalLevelNumber(currentLevel.id);
      const snapshot: SavedGameSnapshot = {
        levelId: currentLevel.id,
        levelName: currentLevel.name,
        levelOrder: globalNum,
        board: cloneBoard(board),
        movesLeft,
        timeLeftSec,
        score,
        collectedToys: { ...collectedToys },
        clearedMats,
        clearedBoxes,
        droppedItemsCount,
        mysteryProgress,
        mysteryEarnedNow,
        rescueUsed,
        savedAt: now,
      };
      updateSave((prev) => ({
        ...prev,
        activeSnapshot: snapshot,
        lastSavedAt: now,
      }));
      soundManager.playTap();
      showToast(`Partida guardada (Nivel ${globalNum})`);
      return;
    }

    updateSave((prev) => ({ ...prev, lastSavedAt: now }));
    soundManager.playTap();
    showToast('Progreso guardado en este dispositivo');
  }, [
    screen,
    currentLevel,
    board,
    playPhase,
    movesLeft,
    timeLeftSec,
    score,
    collectedToys,
    clearedMats,
    clearedBoxes,
    droppedItemsCount,
    mysteryProgress,
    mysteryEarnedNow,
    rescueUsed,
    updateSave,
    showToast,
  ]);

  const handleContinueSavedGame = useCallback(() => {
    const snap = save.activeSnapshot;
    if (!snap) return;
    const level = LEVELS_CONFIG.find((l) => l.id === snap.levelId);
    if (!level) {
      updateSave((prev) => ({ ...prev, activeSnapshot: null }));
      showToast('No se encontró el nivel guardado.');
      return;
    }
    soundManager.playTap();
    runTokenRef.current += 1;
    lifeDeductedRef.current = false;
    setCurrentLevel(level);
    setBoard(cloneBoard(snap.board));
    setMovesLeft(snap.movesLeft);
    setTimeLeftSec(snap.timeLeftSec);
    setScore(snap.score);
    setSelected(null);
    setActiveBooster(null);
    setHintPair(null);
    setRescueUsed(snap.rescueUsed);
    setGameOverReason('moves');
    setCollectedToys({ ...snap.collectedToys });
    setClearedMats(snap.clearedMats);
    setClearedBoxes(snap.clearedBoxes);
    setDroppedItemsCount(snap.droppedItemsCount);
    setMysteryProgress(snap.mysteryProgress);
    setMysteryEarnedNow(snap.mysteryEarnedNow);
    setParticleEvents([]);
    setPlayPhase('IDLE');
    setShowSettings(false);
    setScreen('PLAYING');
    showToast(
      `Retomando Nivel ${getGlobalLevelNumber(level.id)} · ${snap.score.toLocaleString('es-ES')} pts`
    );
  }, [save.activeSnapshot, updateSave, showToast]);

  const handleImportSaveFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const imported = importSaveJson(text);
        if (!imported) {
          showToast('El archivo no es un respaldo válido de Toy Crush.');
          return;
        }
        persistSave(imported);
        setSave(imported);
        soundManager.setMuted(imported.muted);
        soundManager.playVictory();
        showToast('Respaldo cargado correctamente');
      };
      reader.onerror = () => {
        showToast('No se pudo leer el archivo seleccionado.');
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  const handlePlayFromCover = () => {
    const nextUnfinished = LEVELS_CONFIG.find((l) => !save.levels[l.id]?.completed);
    setActivePack('all');
    if (!nextUnfinished) {
      setScreen('LEVEL_MAP');
      return;
    }
    if (save.lives > 0) {
      startLevel(nextUnfinished);
    } else {
      setScreen('LEVEL_MAP');
    }
  };

  const handleLevelFailed = useCallback(
    (reason: 'moves' | 'time') => {
      setGameOverReason(reason);
      setPlayPhase('GAME_OVER');
      soundManager.playGameOver();
      if (!lifeDeductedRef.current) {
        lifeDeductedRef.current = true;
        updateSave((prev) => {
          const nextLives = Math.max(0, prev.lives - 1);
          return {
            ...prev,
            lives: nextLives,
            nextLifeAt:
              nextLives < prev.maxLives && prev.nextLifeAt === null
                ? Date.now() + LIFE_RECHARGE_MS
                : prev.nextLifeAt,
          };
        });
      }
    },
    [updateSave]
  );

  const handleLevelVictory = useCallback(
    (level: LevelConfig, finalScore: number, achievedMystery: boolean) => {
      const [s1, s2, s3] = level.starThresholds;
      const earnedStars = finalScore >= s3 ? 3 : finalScore >= s2 ? 2 : finalScore >= s1 ? 1 : 1;
      const completedCountAfter = LEVELS_CONFIG.filter(
        (l) => l.id === level.id || save.levels[l.id]?.completed
      ).length;
      const finishedGame = level.id === 304 || completedCountAfter >= LEVELS_CONFIG.length;

      updateSave((prev) => {
        const prevLvl = prev.levels[level.id];
        const nextLevels = {
          ...prev.levels,
          [level.id]: {
            completed: true,
            stars: Math.max(prevLvl?.stars ?? 0, earnedStars),
            bestScore: Math.max(prevLvl?.bestScore ?? 0, finalScore),
          },
        };

        let nextBoosters = { ...prev.boosters };
        let nextClaimed = prev.mysteryClaimedIds;
        if (
          achievedMystery &&
          level.mysteryChallenge &&
          !prev.mysteryClaimedIds.includes(level.mysteryChallenge.id)
        ) {
          const rw = level.mysteryChallenge.reward;
          nextBoosters = {
            ...nextBoosters,
            [rw.booster]: (nextBoosters[rw.booster] ?? 0) + rw.amount,
          };
          nextClaimed = [...prev.mysteryClaimedIds, level.mysteryChallenge.id];
        }

        const globalIdx = LEVELS_CONFIG.findIndex((l) => l.id === level.id);
        const nextLevelConfig = globalIdx >= 0 ? LEVELS_CONFIG[globalIdx + 1] : undefined;
        const nextUnlockedPacks =
          nextLevelConfig && !prev.unlockedPacks.includes(nextLevelConfig.packId)
            ? [...prev.unlockedPacks, nextLevelConfig.packId]
            : prev.unlockedPacks;

        return {
          ...prev,
          levels: nextLevels,
          unlockedPacks: nextUnlockedPacks,
          boosters: nextBoosters,
          mysteryClaimedIds: nextClaimed,
          activeSnapshot:
            prev.activeSnapshot?.levelId === level.id ? null : prev.activeSnapshot,
          lastSavedAt: Date.now(),
        };
      });

      if (finishedGame) {
        setPlayPhase('IDLE');
        setShowFinale(true);
      } else {
        setPlayPhase('VICTORY');
        soundManager.playVictory();
      }
    },
    [save.levels, updateSave]
  );

  /**
   * Expande detonaciones de piezas especiales (cohetes, bombas 3x3 y cadenas)
   */
  const expandSpecialBlast = (
    workBoard: Cell[][],
    initialKeys: Set<string>,
    particles: ParticleEvent[]
  ): { allKeys: Set<string>; specialsTriggered: number } => {
    const n = workBoard.length;
    const allKeys = new Set<string>(initialKeys);
    const processedSpecials = new Set<string>();
    let specialsTriggered = 0;

    let added = true;
    while (added) {
      added = false;
      for (const key of Array.from(allKeys)) {
        if (processedSpecials.has(key)) continue;
        const [r, c] = key.split(',').map(Number);
        const cell = workBoard[r]?.[c];
        const tile = cell?.tile;
        if (!tile || tile.special === 'none') continue;

        processedSpecials.add(key);
        specialsTriggered += 1;

        if (tile.special === 'rocket_h') {
          soundManager.playSpecial('rocket');
          particles.push({ type: 'beam_h', row: r, col: c });
          for (let cc = 0; cc < n; cc++) {
            const k = `${r},${cc}`;
            if (!allKeys.has(k) && !workBoard[r][cc].hole) {
              allKeys.add(k);
              added = true;
            }
          }
        } else if (tile.special === 'rocket_v') {
          soundManager.playSpecial('rocket');
          particles.push({ type: 'beam_v', row: r, col: c });
          for (let rr = 0; rr < n; rr++) {
            const k = `${rr},${c}`;
            if (!allKeys.has(k) && !workBoard[rr][c].hole) {
              allKeys.add(k);
              added = true;
            }
          }
        } else if (tile.special === 'bomb') {
          soundManager.playSpecial('bomb');
          particles.push({ type: 'confetti', row: r, col: c });
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const rr = r + dr;
              const cc = c + dc;
              if (rr >= 0 && rr < n && cc >= 0 && cc < n && !workBoard[rr][cc].hole) {
                const k = `${rr},${cc}`;
                if (!allKeys.has(k)) {
                  allKeys.add(k);
                  added = true;
                }
              }
            }
          }
        }
      }
    }

    return { allKeys, specialsTriggered };
  };

  /**
   * Resuelve una o más cascadas consecutivas con animación, partículas, daño a bloqueadores y verificación de objetivos.
   */
  const resolveBoardCascades = async (
    level: LevelConfig,
    startBoard: Cell[][],
    remainingMovesAfterMove: number,
    preferredCoords: Array<{ r: number; c: number }> = [],
    directComboKeys: Set<string> | null = null,
    comboExtraParticles: ParticleEvent[] = [],
    directSpecialCount = 0
  ) => {
    const token = ++runTokenRef.current;
    setPlayPhase('ANIMATING');
    setSelected(null);
    setHintPair(null);

    let work = cloneBoard(startBoard);
    let combo = 0;
    let totalScore = score;
    const toysAcc = { ...collectedToys };
    let matsAcc = clearedMats;
    let boxesAcc = clearedBoxes;
    let dropsAcc = droppedItemsCount;
    let mysteryAcc = mysteryProgress;
    let earnedMystery = mysteryEarnedNow;

    const addMysteryProgress = (type: 'combos' | 'specials' | 'score_burst', delta: number) => {
      if (!level.mysteryChallenge || earnedMystery) return;
      if (save.mysteryClaimedIds.includes(level.mysteryChallenge.id)) return;
      if (level.mysteryChallenge.type === type) {
        mysteryAcc += delta;
        if (mysteryAcc >= level.mysteryChallenge.target) {
          earnedMystery = true;
          showToast('¡Caja Misteriosa lista! Completa el nivel para abrirla.');
        }
      }
    };

    const runStep = async (
      keysToClear: Set<string>,
      spawns: Array<{ r: number; c: number; kind: ToyKind; special: SpecialKind }>,
      stepParticles: ParticleEvent[],
      specialTriggerDelta: number
    ) => {
      combo += 1;
      const n = work.length;
      const particles: ParticleEvent[] = [...stepParticles];
      const { allKeys, specialsTriggered } = expandSpecialBlast(work, keysToClear, particles);

      const spawnMap = new Map<string, { kind: ToyKind; special: SpecialKind }>();
      spawns.forEach((s) => spawnMap.set(`${s.r},${s.c}`, { kind: s.kind, special: s.special }));

      if (specialTriggerDelta + specialsTriggered > 0) {
        addMysteryProgress('specials', specialTriggerDelta + specialsTriggered);
      }
      if (combo >= 2) {
        addMysteryProgress('combos', 1);
      }

      // Mark clearing for pop animation
      let stepPoints = 0;
      let hitBoxSound = false;
      const damagedBoxes = new Set<string>();

      for (const key of allKeys) {
        const [r, c] = key.split(',').map(Number);
        const cell = work[r]?.[c];
        if (!cell || cell.hole) continue;

        if (cell.box > 0) {
          damagedBoxes.add(key);
          continue;
        }

        // Check orthogonal cardboard boxes adjacent to match clears
        const ortho = [
          [r - 1, c],
          [r + 1, c],
          [r, c - 1],
          [r, c + 1],
        ];
        ortho.forEach(([rr, cc]) => {
          if (rr >= 0 && rr < n && cc >= 0 && cc < n && work[rr][cc].box > 0) {
            damagedBoxes.add(`${rr},${cc}`);
          }
        });

        if (cell.tile && !cell.tile.isDropItem) {
          cell.tile.clearing = true;
          const color = TOY_META[cell.tile.kind].color;
          particles.push({ type: 'burst', row: r, col: c, color });
          stepPoints += 50 * combo;
        }
      }

      if (combo > 1) {
        const firstKey = Array.from(allKeys)[0];
        if (firstKey) {
          const [fr, fc] = firstKey.split(',').map(Number);
          particles.push({
            type: 'text',
            row: fr,
            col: fc,
            text: `¡Combo x${combo}!`,
            color: combo >= 3 ? '#FDE047' : '#FFFFFF',
          });
        }
      }

      soundManager.playPop(combo);
      setBoard(cloneBoard(work));
      emitParticles(particles);

      await delay(230);
      if (runTokenRef.current !== token) return false;

      // Apply actual removals, blocker damage, and special spawns
      for (const key of allKeys) {
        const [r, c] = key.split(',').map(Number);
        const cell = work[r]?.[c];
        if (!cell || cell.hole || cell.box > 0) continue;

        if (cell.locked) {
          cell.locked = false;
          if (cell.tile) cell.tile.clearing = false;
          continue;
        }
        if (cell.ribbon) {
          cell.ribbon = false;
          if (cell.tile) cell.tile.clearing = false;
          continue;
        }

        if (cell.mat > 0) {
          cell.mat -= 1;
          if (cell.mat === 0) matsAcc += 1;
        }

        if (cell.tile && !cell.tile.isDropItem) {
          toysAcc[cell.tile.kind] = (toysAcc[cell.tile.kind] ?? 0) + 1;
          const sp = spawnMap.get(key);
          if (sp) {
            cell.tile = {
              id: cell.tile.id + 100000 + Math.floor(Math.random() * 10000),
              kind: sp.kind,
              special: sp.special,
              spawning: true,
            };
          } else {
            cell.tile = null;
          }
        }
      }

      damagedBoxes.forEach((bKey) => {
        const [br, bc] = bKey.split(',').map(Number);
        const boxCell = work[br]?.[bc];
        if (boxCell && boxCell.box > 0) {
          boxCell.box -= 1;
          hitBoxSound = true;
          if (boxCell.box === 0) {
            boxesAcc += 1;
            stepPoints += 120;
            emitParticles([{ type: 'burst', row: br, col: bc, color: '#C88A55' }]);
          }
        }
      });

      if (hitBoxSound) soundManager.playBoxCrack();

      totalScore += stepPoints;
      if (stepPoints >= 600) addMysteryProgress('score_burst', 1);

      const grav = applyGravityAndRefill(work, level.toyKinds);
      work = grav.board;
      if (grav.droppedItems > 0) {
        dropsAcc += grav.droppedItems;
        totalScore += grav.droppedItems * 400;
        soundManager.playSpecial('rainbow');
        emitParticles(
          grav.droppedCoords.map((p) => ({ type: 'confetti' as const, row: p.r, col: p.c }))
        );
      }

      setBoard(cloneBoard(work));
      setScore(totalScore);
      setCollectedToys({ ...toysAcc });
      setClearedMats(matsAcc);
      setClearedBoxes(boxesAcc);
      setDroppedItemsCount(dropsAcc);
      setMysteryProgress(mysteryAcc);
      setMysteryEarnedNow(earnedMystery);

      await delay(175);
      if (runTokenRef.current !== token) return false;
      return true;
    };

    // Primer paso: combo especial directo (si aplica)
    if (directComboKeys && directComboKeys.size > 0) {
      const ok = await runStep(directComboKeys, [], comboExtraParticles, directSpecialCount);
      if (!ok) return;
    }

    // Bucle de cascadas naturales
    let safety = 0;
    while (safety < 20) {
      safety += 1;
      const matches = findMatches(work, safety === 1 ? preferredCoords : []);
      if (matches.length === 0) break;

      const keys = new Set<string>();
      const spawns: Array<{ r: number; c: number; kind: ToyKind; special: SpecialKind }> = [];
      let createdSpecials = 0;
      let bestGroup: { kind: ToyKind; special: SpecialKind; size: number; priority: number } | null = null;

      matches.forEach((group) => {
        group.cells.forEach((p) => keys.add(`${p.r},${p.c}`));
        if (group.spawnSpecial !== 'none') {
          createdSpecials += 1;
          const anchor = group.preferredAnchor ?? group.cells[Math.floor(group.cells.length / 2)];
          spawns.push({
            r: anchor.r,
            c: anchor.c,
            kind: group.kind,
            special: group.spawnSpecial,
          });
          const priority =
            group.spawnSpecial === 'rainbow' ? 3 : group.spawnSpecial === 'bomb' ? 2 : 1;
          if (
            !bestGroup ||
            priority > bestGroup.priority ||
            (priority === bestGroup.priority && group.cells.length > bestGroup.size)
          ) {
            bestGroup = {
              kind: group.kind,
              special: group.spawnSpecial,
              size: group.cells.length,
              priority,
            };
          }
        }
      });

      if (bestGroup) {
        const g = bestGroup as { kind: ToyKind; special: SpecialKind; size: number };
        triggerBigMatchShowcase(g.kind, g.special, g.size, false);
        soundManager.playSpecial(
          g.special === 'rainbow' ? 'rainbow' : g.special === 'bomb' ? 'bomb' : 'rocket'
        );
      }

      const ok = await runStep(keys, spawns, [], createdSpecials);
      if (!ok) return;
    }

    // Check deadlock & reshuffle automatically if needed
    if (!findValidMove(work)) {
      work = shuffleBoard(work, level.toyKinds);
      setBoard(cloneBoard(work));
      showToast('Tablero barajado automáticamente');
      await delay(200);
    }

    // Check objectives
    const prog = computeObjectiveProgress(
      level,
      totalScore,
      toysAcc,
      matsAcc,
      boxesAcc,
      dropsAcc
    );
    const allComplete = level.objectives.every((obj, idx) => (prog[idx] ?? 0) >= obj.target);

    if (allComplete) {
      // Bonus por movimientos sobrantes
      const bonusScore = totalScore + remainingMovesAfterMove * 150;
      setScore(bonusScore);
      handleLevelVictory(level, bonusScore, earnedMystery);
      return;
    }

    if (remainingMovesAfterMove <= 0) {
      handleLevelFailed('moves');
      return;
    }

    setPlayPhase('IDLE');
  };

  /**
   * Intercambio de dos celdas adyacentes (arrastre o toque)
   */
  const attemptSwap = async (r1: number, c1: number, r2: number, c2: number) => {
    if (!currentLevel || playPhase !== 'IDLE') return;
    const n = board.length;
    if (r2 < 0 || r2 >= n || c2 < 0 || c2 >= n) return;
    if (!areAdjacent(r1, c1, r2, c2)) return;

    const a = board[r1][c1];
    const b = board[r2][c2];

    // Uso del Guante (intercambio libre sin gastar movimiento)
    if (activeBooster === 'glove') {
      if (a.hole || b.hole || a.box > 0 || b.box > 0 || !a.tile || !b.tile) {
        soundManager.playInvalid();
        return;
      }
      const next = cloneBoard(board);
      const tmp = next[r1][c1].tile;
      next[r1][c1].tile = next[r2][c2].tile;
      next[r2][c2].tile = tmp;
      setBoard(next);
      setActiveBooster(null);
      setSelected(null);
      updateSave((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, glove: Math.max(0, prev.boosters.glove - 1) },
      }));
      soundManager.playSwap();
      await resolveBoardCascades(currentLevel, next, movesLeft, [
        { r: r1, c: c1 },
        { r: r2, c: c2 },
      ]);
      return;
    }

    if (!canSwapCells(a, b)) {
      soundManager.playInvalid();
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    const tileA = a.tile!;
    const tileB = b.tile!;

    // === COMBINACIONES ENTRE ESPECIALES ===
    if (isSpecialCombo(tileA, tileB)) {
      const next = cloneBoard(board);
      const nextMoves = Math.max(0, movesLeft - 1);
      setMovesLeft(nextMoves);
      const comboKeys = new Set<string>([`${r1},${c1}`, `${r2},${c2}`]);
      const extraParticles: ParticleEvent[] = [];

      const isRainbowA = tileA.special === 'rainbow';
      const isRainbowB = tileB.special === 'rainbow';

      if (isRainbowA && isRainbowB) {
        // Trompo + Trompo = limpia TODO el tablero
        soundManager.playSpecial('rainbow');
        extraParticles.push({ type: 'confetti', row: r2, col: c2 });
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (!next[r][c].hole) comboKeys.add(`${r},${c}`);
          }
        }
      } else if (isRainbowA || isRainbowB) {
        // Trompo + pieza normal o especial
        soundManager.playSpecial('rainbow');
        const other = isRainbowA ? tileB : tileA;
        const rbPos = isRainbowA ? { r: r1, c: c1 } : { r: r2, c: c2 };
        const targetKind = other.kind;
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const cell = next[r][c];
            if (!cell.hole && cell.box === 0 && cell.tile && !cell.tile.isDropItem && cell.tile.kind === targetKind) {
              if (other.special === 'rocket_h' || other.special === 'rocket_v') {
                cell.tile.special = Math.random() > 0.5 ? 'rocket_h' : 'rocket_v';
              } else if (other.special === 'bomb') {
                cell.tile.special = 'bomb';
              }
              comboKeys.add(`${r},${c}`);
              extraParticles.push({
                type: 'rainbow',
                row: rbPos.r,
                col: rbPos.c,
                targetRow: r,
                targetCol: c,
                color: TOY_META[targetKind].color,
              });
            }
          }
        }
      } else if (tileA.special === 'bomb' && tileB.special === 'bomb') {
        // Bomba + Bomba = explosión gigante 5x5
        soundManager.playSpecial('bomb');
        extraParticles.push({ type: 'confetti', row: r2, col: c2 });
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const rr = r2 + dr;
            const cc = c2 + dc;
            if (rr >= 0 && rr < n && cc >= 0 && cc < n && !next[rr][cc].hole) {
              comboKeys.add(`${rr},${cc}`);
            }
          }
        }
      } else if (
        (tileA.special === 'bomb' && (tileB.special === 'rocket_h' || tileB.special === 'rocket_v')) ||
        (tileB.special === 'bomb' && (tileA.special === 'rocket_h' || tileA.special === 'rocket_v'))
      ) {
        // Bomba + Cohete = cruz gigante 3 filas x 3 columnas
        soundManager.playSpecial('bomb');
        soundManager.playSpecial('rocket');
        for (let d = -1; d <= 1; d++) {
          const rr = r2 + d;
          const cc = c2 + d;
          if (rr >= 0 && rr < n) {
            extraParticles.push({ type: 'beam_h', row: rr, col: c2 });
            for (let x = 0; x < n; x++) {
              if (!next[rr][x].hole) comboKeys.add(`${rr},${x}`);
            }
          }
          if (cc >= 0 && cc < n) {
            extraParticles.push({ type: 'beam_v', row: r2, col: cc });
            for (let y = 0; y < n; y++) {
              if (!next[y][cc].hole) comboKeys.add(`${y},${cc}`);
            }
          }
        }
      } else {
        // Cohete + Cohete = cruz fila + columna
        soundManager.playSpecial('rocket');
        extraParticles.push({ type: 'beam_h', row: r2, col: c2 });
        extraParticles.push({ type: 'beam_v', row: r2, col: c2 });
        for (let x = 0; x < n; x++) {
          if (!next[r2][x].hole) comboKeys.add(`${r2},${x}`);
        }
        for (let y = 0; y < n; y++) {
          if (!next[y][c2].hole) comboKeys.add(`${y},${c2}`);
        }
      }

      // Evitar doble disparo redundante del origen si ya expandimos
      next[r1][c1].tile = { ...tileA, special: 'none' };
      next[r2][c2].tile = { ...tileB, special: 'none' };

      const heroKind = tileA.special === 'rainbow' ? tileB.kind : tileA.kind;
      triggerBigMatchShowcase(heroKind, 'rainbow', comboKeys.size, true);

      await resolveBoardCascades(currentLevel, next, nextMoves, [], comboKeys, extraParticles, 2);
      return;
    }

    // Intercambio normal
    const swapped = cloneBoard(board);
    const tmp = swapped[r1][c1].tile;
    swapped[r1][c1].tile = swapped[r2][c2].tile;
    swapped[r2][c2].tile = tmp;

    const matches = findMatches(swapped);
    if (matches.length === 0) {
      soundManager.playInvalid();
      setShaking(true);
      setSelected(null);
      window.setTimeout(() => setShaking(false), 300);
      return;
    }

    soundManager.playSwap();
    const nextMoves = Math.max(0, movesLeft - 1);
    setMovesLeft(nextMoves);
    setBoard(swapped);
    await resolveBoardCascades(currentLevel, swapped, nextMoves, [
      { r: r1, c: c1 },
      { r: r2, c: c2 },
    ]);
  };

  const handleCellClick = (r: number, c: number) => {
    if (!currentLevel || playPhase !== 'IDLE') return;
    const cell = board[r]?.[c];
    if (!cell || cell.hole) return;

    // Booster Martillo: rompe 1 pieza, caja, cinta o candado al instante
    if (activeBooster === 'hammer') {
      if (cell.box === 0 && !cell.tile) return;
      const next = cloneBoard(board);
      const target = next[r][c];
      setActiveBooster(null);
      updateSave((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, hammer: Math.max(0, prev.boosters.hammer - 1) },
      }));
      soundManager.playBoxCrack();
      const blast = new Set<string>([`${r},${c}`]);
      void resolveBoardCascades(currentLevel, next, movesLeft, [], blast, [], 0);
      return;
    }

    if (!selected) {
      soundManager.playTap();
      setSelected({ r, c });
      return;
    }

    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }

    if (areAdjacent(selected.r, selected.c, r, c)) {
      void attemptSwap(selected.r, selected.c, r, c);
    } else {
      soundManager.playTap();
      setSelected({ r, c });
    }
  };

  const handleUseBooster = (kind: BoosterKind) => {
    if (!currentLevel || playPhase !== 'IDLE') return;
    if ((save.boosters[kind] ?? 0) <= 0) return;

    if (kind === 'shuffle') {
      soundManager.playSwap();
      const next = shuffleBoard(board, currentLevel.toyKinds);
      setBoard(next);
      setActiveBooster(null);
      setSelected(null);
      updateSave((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, shuffle: Math.max(0, prev.boosters.shuffle - 1) },
      }));
      showToast('Tablero barajado');
      return;
    }

    if (kind === 'extraMoves') {
      soundManager.playBounce();
      setMovesLeft((m) => m + 5);
      setActiveBooster(null);
      updateSave((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, extraMoves: Math.max(0, prev.boosters.extraMoves - 1) },
      }));
      showToast('+5 movimientos agregados');
      return;
    }

    setActiveBooster((curr) => (curr === kind ? null : kind));
    setSelected(null);
    soundManager.playTap();
  };

  /* ===================== FLUJOS DE ANUNCIOS Y COMPRAS ===================== */
  const handleWatchAdForBooster = async (kind: BoosterKind) => {
    const res = await adController.showRewarded(
      `free_booster_${kind}`,
      `Booster gratis: ${getBoosterLabel(kind)}`,
      'Mira este anuncio corto para recibir +1 unidad al instante.'
    );
    if (res.status === 'rewarded') {
      updateSave((prev) => ({
        ...prev,
        boosters: { ...prev.boosters, [kind]: (prev.boosters[kind] ?? 0) + 1 },
      }));
      soundManager.playBounce();
      showToast(`¡Recibiste +1 ${getBoosterLabel(kind)}!`);
    }
  };

  const handleRescueAd = async () => {
    const res = await adController.showRewarded(
      'game_over_rescue',
      gameOverReason === 'time' ? 'Rescate: +20 segundos' : 'Rescate: +5 movimientos',
      'Sigue justo donde quedaste sin perder tu progreso.'
    );
    if (res.status === 'rewarded') {
      setRescueUsed(true);
      if (lifeDeductedRef.current) {
        lifeDeductedRef.current = false;
        updateSave((prev) => {
          const nextLives = Math.min(prev.maxLives, prev.lives + 1);
          return {
            ...prev,
            lives: nextLives,
            nextLifeAt: nextLives >= prev.maxLives ? null : prev.nextLifeAt,
          };
        });
      }
      if (gameOverReason === 'time') {
        setTimeLeftSec((prev) => (prev ?? 0) + 20);
      } else {
        setMovesLeft((m) => m + 5);
      }
      setPlayPhase('IDLE');
      soundManager.playBounce();
      showToast(gameOverReason === 'time' ? '+20 segundos para seguir' : '+5 movimientos para seguir');
    }
  };

  const handleRefillLifeAd = async () => {
    const res = await adController.showRewarded(
      'refill_life',
      'Recargar 1 vida',
      'Recupera una vida al instante para seguir jugando.'
    );
    if (res.status === 'rewarded') {
      updateSave((prev) => {
        const nextLives = Math.min(prev.maxLives, prev.lives + 1);
        return {
          ...prev,
          lives: nextLives,
          nextLifeAt: nextLives >= prev.maxLives ? null : prev.nextLifeAt,
        };
      });
      soundManager.playBounce();
      showToast('¡+1 vida recargada!');
    }
  };

  const handleTempUnlockLevelAd = async (levelId: number) => {
    const res = await adController.showRewarded(
      `temp_level_pass_${levelId}`,
      'Pase temporal de nivel',
      'Desbloquea este nivel durante 30 minutos.'
    );
    if (res.status === 'rewarded') {
      updateSave((prev) => ({
        ...prev,
        tempUnlockedLevels: {
          ...prev.tempUnlockedLevels,
          [levelId]: Date.now() + AD_CONFIG.tempLevelPassDurationMs,
        },
      }));
      soundManager.playBounce();
      showToast('Nivel desbloqueado por 30 minutos');
    }
  };

  const handlePurchase = async (sku: string) => {
    const res = await billingController.purchase(sku);
    if (res.status !== 'success') return;

    const product = STORE_PRODUCTS.find((p) => p.sku === sku);
    if (!product) return;

    updateSave((prev) => {
      if (product.type === 'ad_free') {
        return { ...prev, adFree: true };
      }
      if (product.type === 'pack' && product.packId) {
        return {
          ...prev,
          unlockedPacks: Array.from(new Set([...prev.unlockedPacks, product.packId])),
        };
      }
      if (product.type === 'booster_bundle') {
        return {
          ...prev,
          boosters: {
            hammer: prev.boosters.hammer + 3,
            glove: prev.boosters.glove + 3,
            shuffle: prev.boosters.shuffle + 3,
            extraMoves: prev.boosters.extraMoves + 2,
          },
        };
      }
      return prev;
    });
    soundManager.playVictory();
    showToast(`¡Compra completada: ${product.title}!`);
  };

  const handleUnlockPackStars = (packId: PackId) => {
    const pack = THEME_PACKS.find((p) => p.id === packId);
    if (!pack || !pack.unlockStars) return;
    if (getTotalStars(save.levels) < pack.unlockStars) return;
    updateSave((prev) => ({
      ...prev,
      unlockedPacks: Array.from(new Set([...prev.unlockedPacks, packId])),
    }));
    soundManager.playVictory();
    showToast(`¡Desbloqueaste ${pack.name} con tus estrellas!`);
  };

  const handleClaimDaily = () => {
    if (!dailyCanClaim) return;
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    const nextStreak = save.dailyStreak.lastClaimDate === yesterday ? save.dailyStreak.count + 1 : 1;
    const reward = DAILY_REWARDS[(nextStreak - 1) % DAILY_REWARDS.length];
    updateSave((prev) => ({
      ...prev,
      boosters: {
        ...prev.boosters,
        [reward.booster]: (prev.boosters[reward.booster] ?? 0) + reward.amount,
      },
      dailyStreak: { count: nextStreak, lastClaimDate: today },
    }));
    soundManager.playVictory();
    showToast(`¡Racha día ${nextStreak}! Ganaste ${reward.label}`);
  };

  const handleExitLevelToMap = async (showInterstitialIfAllowed: boolean) => {
    runTokenRef.current += 1;
    setPlayPhase('IDLE');
    setActiveBooster(null);
    setSelected(null);
    if (showInterstitialIfAllowed) {
      await adController.showInterstitial('post_level_exit');
    }
    setScreen('LEVEL_MAP');
  };

  const handleNextLevel = async () => {
    if (!currentLevel) return;
    const idx = LEVELS_CONFIG.findIndex((l) => l.id === currentLevel.id);
    const next = idx >= 0 ? LEVELS_CONFIG[idx + 1] : undefined;
    await adController.showInterstitial('between_levels');
    if (next) {
      startLevel(next);
    } else {
      setScreen('LEVEL_MAP');
    }
  };

  const handleRetryAfterGameOver = async () => {
    if (!currentLevel) return;
    await adController.showInterstitial('after_game_over');
    startLevel(currentLevel);
  };

  const hasNextLevel = currentLevel
    ? (() => {
        const idx = LEVELS_CONFIG.findIndex((l) => l.id === currentLevel.id);
        return idx >= 0 && idx < LEVELS_CONFIG.length - 1;
      })()
    : false;

  const finalStars = currentLevel
    ? score >= currentLevel.starThresholds[2]
      ? 3
      : score >= currentLevel.starThresholds[1]
      ? 2
      : 1
    : 1;

  return (
    <div className="min-h-screen w-full bg-[#FFF7EC] text-[#3B2518]">
      {screen === 'TITLE_MENU' && (
        <CoverScreen
          totalStars={getTotalStars(save.levels)}
          maxStars={MAX_TOTAL_STARS}
          lives={save.lives}
          maxLives={save.maxLives}
          muted={save.muted}
          savedLevelLabel={
            save.activeSnapshot
              ? `Nivel ${getGlobalLevelNumber(save.activeSnapshot.levelId)}`
              : null
          }
          onPlay={handlePlayFromCover}
          onContinueSaved={handleContinueSavedGame}
          onOpenMap={() => setScreen('LEVEL_MAP')}
          onOpenShelf={() => setScreen('SHELF')}
          onOpenShop={() => setShowShop(true)}
          onOpenSettings={() => setShowSettings(true)}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'LEVEL_MAP' && (
        <LevelMap
          save={save}
          activePack={activePack}
          lifeCountdownMs={lifeCountdownMs}
          dailyCanClaim={dailyCanClaim}
          onSelectPack={setActivePack}
          onStartLevel={startLevel}
          onBackHome={() => setScreen('TITLE_MENU')}
          onOpenShelf={() => setScreen('SHELF')}
          onOpenShop={() => setShowShop(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenDaily={() => setShowDaily(true)}
          onRefillLifeAd={handleRefillLifeAd}
          onBuyPack={handlePurchase}
          onUnlockPackStars={handleUnlockPackStars}
          onTempUnlockLevelAd={handleTempUnlockLevelAd}
        />
      )}

      {screen === 'SHELF' && (
        <TrophyShelf
          save={save}
          onBack={() => setScreen('LEVEL_MAP')}
          onGoHome={() => setScreen('TITLE_MENU')}
        />
      )}

      {screen === 'PLAYING' && currentLevel && (
        <main className="min-h-screen bg-gradient-to-b from-[#FCEBD3] via-[#FFF7EC] to-[#F3E1C8] py-3 sm:py-5 flex flex-col justify-center">
          <GameHud
            level={currentLevel}
            movesLeft={movesLeft}
            timeLeftSec={timeLeftSec}
            score={score}
            objectiveProgress={objectiveProgress}
            mysteryProgress={mysteryProgress}
            mysteryClaimed={
              mysteryEarnedNow ||
              Boolean(
                currentLevel.mysteryChallenge &&
                  save.mysteryClaimedIds.includes(currentLevel.mysteryChallenge.id)
              )
            }
            boosters={save.boosters}
            activeBooster={activeBooster}
            muted={save.muted}
            colorblindMode={save.colorblindMode}
            onPause={() => setPlayPhase('PAUSED')}
            onGoHome={() => {
              runTokenRef.current += 1;
              setPlayPhase('IDLE');
              setActiveBooster(null);
              setSelected(null);
              setShowcase(null);
              setScreen('TITLE_MENU');
            }}
            onSaveGame={handleSaveActiveGame}
            onToggleMute={handleToggleMute}
            onUseBooster={handleUseBooster}
            onWatchAdForBooster={handleWatchAdForBooster}
          />

          <GameBoard
            board={board}
            selected={selected}
            hintPair={hintPair}
            shaking={shaking}
            colorblindMode={save.colorblindMode}
            dropCols={currentLevel.presetDropCols}
            activeBoosterActive={activeBooster !== null}
            particleEvents={particleEvents}
            particleVersion={particleVersion}
            onCellClick={handleCellClick}
            onSwapDirection={(r, c, dr, dc) => void attemptSwap(r, c, r + dr, c + dc)}
          />

          <GameBoosterBar
            boosters={save.boosters}
            activeBooster={activeBooster}
            onUseBooster={handleUseBooster}
            onWatchAdForBooster={handleWatchAdForBooster}
          />
        </main>
      )}

      {/* Modales de juego */}
      {screen === 'PLAYING' && playPhase === 'PAUSED' && (
        <PauseModal
          muted={save.muted}
          colorblindMode={save.colorblindMode}
          onResume={() => setPlayPhase('IDLE')}
          onRestart={() => currentLevel && startLevel(currentLevel)}
          onSaveGame={handleSaveActiveGame}
          onToggleMute={handleToggleMute}
          onToggleColorblind={handleToggleColorblind}
          onExitMap={() => void handleExitLevelToMap(false)}
          onGoHome={() => {
            runTokenRef.current += 1;
            setPlayPhase('IDLE');
            setActiveBooster(null);
            setSelected(null);
            setShowcase(null);
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {screen === 'PLAYING' && playPhase === 'VICTORY' && currentLevel && (
        <VictoryModal
          level={currentLevel}
          score={score}
          stars={finalStars}
          mysteryEarned={mysteryEarnedNow}
          hasNext={hasNextLevel}
          onNext={() => void handleNextLevel()}
          onReplay={() => startLevel(currentLevel)}
          onMap={() => void handleExitLevelToMap(true)}
        />
      )}

      {screen === 'PLAYING' && playPhase === 'GAME_OVER' && currentLevel && (
        <GameOverModal
          level={currentLevel}
          objectiveProgress={objectiveProgress}
          reason={gameOverReason}
          rescueUsed={rescueUsed}
          onRescueAd={() => void handleRescueAd()}
          onRetry={() => void handleRetryAfterGameOver()}
          onMap={() => void handleExitLevelToMap(true)}
        />
      )}

      {/* Modales globales */}
      {showSettings && (
        <SettingsModal
          save={save}
          onClose={() => setShowSettings(false)}
          onToggleMute={handleToggleMute}
          onToggleColorblind={handleToggleColorblind}
          onOpenShop={() => {
            setShowSettings(false);
            setShowShop(true);
          }}
          onSaveProgressNow={handleSaveActiveGame}
          onExportSave={() => {
            exportSaveJson(save);
            updateSave((prev) => ({ ...prev, lastSavedAt: Date.now() }));
            showToast('Respaldo descargado (.json)');
          }}
          onImportSaveFile={handleImportSaveFile}
          onContinueSnapshot={handleContinueSavedGame}
          onClearSnapshot={() => {
            updateSave((prev) => ({ ...prev, activeSnapshot: null }));
            showToast('Partida guardada eliminada');
          }}
          onUpdateDevMode={(patch) =>
            updateSave((prev) => ({ ...prev, devMode: { ...prev.devMode, ...patch } }))
          }
          onGrantBoosters={() => {
            updateSave((prev) => ({
              ...prev,
              boosters: {
                hammer: prev.boosters.hammer + 2,
                glove: prev.boosters.glove + 2,
                shuffle: prev.boosters.shuffle + 2,
                extraMoves: prev.boosters.extraMoves + 2,
              },
            }));
            showToast('+2 de cada booster agregados');
          }}
          onToggleAdFree={() =>
            updateSave((prev) => ({ ...prev, adFree: !prev.adFree }))
          }
          onUnlockAllPacks={() => {
            updateSave((prev) => ({
              ...prev,
              unlockedPacks: ['base', 'retro', 'fair', 'wood'],
            }));
            showToast('Todos los packs temáticos desbloqueados');
          }}
          onResetCooldown={() => {
            adController.resetCooldown();
            showToast('Cooldown de intersticial reiniciado');
          }}
          onResetSave={() => {
            const fresh = createDefaultSave();
            persistSave(fresh);
            setSave(fresh);
            soundManager.setMuted(false);
            setShowSettings(false);
            setScreen('TITLE_MENU');
            showToast('Progreso reiniciado');
          }}
          onPreviewFinale={() => {
            setShowSettings(false);
            setShowFinale(true);
          }}
        />
      )}

      {showShop && (
        <ShopModal
          save={save}
          onClose={() => setShowShop(false)}
          onPurchase={(sku) => void handlePurchase(sku)}
          onRestore={() => {
            const owned = [
              ...(save.adFree ? ['remove_ads'] : []),
              ...save.unlockedPacks.filter((p) => p !== 'base').map((p) => `pack_${p}`),
            ];
            void billingController.restorePurchases(owned).then(() => {
              showToast(
                owned.length > 0
                  ? `${owned.length} compras restauradas correctamente`
                  : 'No se encontraron compras previas en este dispositivo'
              );
            });
          }}
        />
      )}

      {showDaily && (
        <DailyStreakModal
          streakCount={save.dailyStreak.count}
          canClaim={dailyCanClaim}
          onClaim={handleClaimDaily}
          onClose={() => setShowDaily(false)}
        />
      )}

      {adSession && (
        <AdSimulatorModal
          session={adSession}
          onComplete={() => adController.completeActiveAd()}
          onDismiss={() => adController.dismissActiveAd()}
        />
      )}

      {showFinale && (
        <GameCompleteCelebration
          completedCount={
            LEVELS_CONFIG.filter((l) => save.levels[l.id]?.completed).length
          }
          totalLevels={LEVELS_CONFIG.length}
          totalStars={getTotalStars(save.levels)}
          bestCombinedScore={Object.values(save.levels).reduce(
            (sum, lvl) => sum + (lvl.bestScore || 0),
            0
          )}
          colorblindMode={save.colorblindMode}
          onGoHome={() => {
            setShowFinale(false);
            setPlayPhase('IDLE');
            setScreen('TITLE_MENU');
          }}
          onOpenShelf={() => {
            setShowFinale(false);
            setPlayPhase('IDLE');
            setScreen('SHELF');
          }}
          onOpenMap={() => {
            setShowFinale(false);
            setPlayPhase('IDLE');
            setScreen('LEVEL_MAP');
          }}
        />
      )}

      <BigMatchShowcase data={showcase} colorblindMode={save.colorblindMode} />
      <ToastBanner message={toast} />
    </div>
  );
}
