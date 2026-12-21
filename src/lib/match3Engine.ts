import { Cell, LevelConfig, SpecialKind, Tile, ToyKind } from '../types';

let nextTileId = 1;

export function makeTile(
  kind: ToyKind,
  special: SpecialKind = 'none',
  isDropItem = false,
  spawning = false
): Tile {
  return {
    id: nextTileId++,
    kind,
    special,
    isDropItem,
    spawning,
  };
}

export function randomToy(kinds: ToyKind[]): ToyKind {
  return kinds[Math.floor(Math.random() * kinds.length)];
}

export function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((row) =>
    row.map((cell) => ({
      ...cell,
      tile: cell.tile ? { ...cell.tile } : null,
    }))
  );
}

export function areAdjacent(
  r1: number,
  c1: number,
  r2: number,
  c2: number
): boolean {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}

export function isCellPlayableForMatch(cell: Cell | undefined): boolean {
  if (!cell || cell.hole || cell.box > 0 || !cell.tile) return false;
  if (cell.tile.isDropItem || cell.tile.special === 'rainbow') return false;
  return true;
}

export function createInitialBoard(level: LevelConfig): Cell[][] {
  const n = level.gridSize;
  const board: Cell[][] = [];

  for (let r = 0; r < n; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < n; c++) {
      row.push({
        row: r,
        col: c,
        tile: null,
        mat: 0,
        box: 0,
        ribbon: false,
        locked: false,
        hole: false,
      });
    }
    board.push(row);
  }

  level.presetHoles?.forEach(({ r, c }) => {
    if (board[r]?.[c]) board[r][c].hole = true;
  });

  level.presetMats?.forEach(({ r, c, layers }) => {
    if (board[r]?.[c] && !board[r][c].hole) board[r][c].mat = layers;
  });

  level.presetBoxes?.forEach(({ r, c, hp }) => {
    if (board[r]?.[c] && !board[r][c].hole) board[r][c].box = hp;
  });

  // Drop items placed in top playable rows of designated columns
  const dropSet = new Set<string>();
  level.presetDropCols?.forEach((col) => {
    for (let r = 0; r < n; r++) {
      const cell = board[r][col];
      if (cell && !cell.hole && cell.box === 0) {
        cell.tile = makeTile(randomToy(level.toyKinds), 'none', true);
        dropSet.add(`${r},${col}`);
        break;
      }
    }
  });

  // Fill remaining cells without initial 3-in-a-row matches
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = board[r][c];
      if (cell.hole || cell.box > 0 || dropSet.has(`${r},${c}`)) continue;

      const forbidden = new Set<ToyKind>();
      // Left 2
      if (
        c >= 2 &&
        isCellPlayableForMatch(board[r][c - 1]) &&
        isCellPlayableForMatch(board[r][c - 2]) &&
        board[r][c - 1].tile!.kind === board[r][c - 2].tile!.kind
      ) {
        forbidden.add(board[r][c - 1].tile!.kind);
      }
      // Up 2
      if (
        r >= 2 &&
        isCellPlayableForMatch(board[r - 1][c]) &&
        isCellPlayableForMatch(board[r - 2][c]) &&
        board[r - 1][c].tile!.kind === board[r - 2][c].tile!.kind
      ) {
        forbidden.add(board[r - 1][c].tile!.kind);
      }
      // Avoid 2x2 square on initial board
      if (
        r >= 1 &&
        c >= 1 &&
        isCellPlayableForMatch(board[r - 1][c]) &&
        isCellPlayableForMatch(board[r][c - 1]) &&
        isCellPlayableForMatch(board[r - 1][c - 1]) &&
        board[r - 1][c].tile!.kind === board[r][c - 1].tile!.kind &&
        board[r - 1][c].tile!.kind === board[r - 1][c - 1].tile!.kind
      ) {
        forbidden.add(board[r - 1][c].tile!.kind);
      }

      const pool = level.toyKinds.filter((k) => !forbidden.has(k));
      cell.tile = makeTile(randomToy(pool.length > 0 ? pool : level.toyKinds));
    }
  }

  level.presetRibbons?.forEach(({ r, c }) => {
    const cell = board[r]?.[c];
    if (cell && !cell.hole && cell.box === 0 && cell.tile && !cell.tile.isDropItem) {
      cell.ribbon = true;
    }
  });

  level.presetLocks?.forEach(({ r, c }) => {
    const cell = board[r]?.[c];
    if (cell && !cell.hole && cell.box === 0 && cell.tile && !cell.tile.isDropItem) {
      cell.locked = true;
    }
  });

  if (!findValidMove(board)) {
    return shuffleBoard(board, level.toyKinds);
  }

  return board;
}

export interface MatchGroup {
  cells: Array<{ r: number; c: number }>;
  kind: ToyKind;
  spawnSpecial: SpecialKind;
  preferredAnchor?: { r: number; c: number };
}

interface Run {
  cells: Array<{ r: number; c: number }>;
  kind: ToyKind;
  orientation: 'h' | 'v';
}

export function findMatches(
  board: Cell[][],
  preferredCoords: Array<{ r: number; c: number }> = []
): MatchGroup[] {
  const n = board.length;
  const runs: Run[] = [];

  // Horizontal runs
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (!isCellPlayableForMatch(board[r][c])) {
        c++;
        continue;
      }
      const kind = board[r][c].tile!.kind;
      let end = c + 1;
      while (
        end < n &&
        isCellPlayableForMatch(board[r][end]) &&
        board[r][end].tile!.kind === kind
      ) {
        end++;
      }
      if (end - c >= 3) {
        const cells: Array<{ r: number; c: number }> = [];
        for (let k = c; k < end; k++) cells.push({ r, c: k });
        runs.push({ cells, kind, orientation: 'h' });
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < n; c++) {
    let r = 0;
    while (r < n) {
      if (!isCellPlayableForMatch(board[r][c])) {
        r++;
        continue;
      }
      const kind = board[r][c].tile!.kind;
      let end = r + 1;
      while (
        end < n &&
        isCellPlayableForMatch(board[end][c]) &&
        board[end][c].tile!.kind === kind
      ) {
        end++;
      }
      if (end - r >= 3) {
        const cells: Array<{ r: number; c: number }> = [];
        for (let k = r; k < end; k++) cells.push({ r: k, c });
        runs.push({ cells, kind, orientation: 'v' });
      }
      r = end;
    }
  }

  // 2x2 square matches (spawn Bomb / Surprise Box!)
  const squareGroups: MatchGroup[] = [];
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const a = board[r][c];
      const b = board[r][c + 1];
      const d = board[r + 1][c];
      const e = board[r + 1][c + 1];
      if (
        isCellPlayableForMatch(a) &&
        isCellPlayableForMatch(b) &&
        isCellPlayableForMatch(d) &&
        isCellPlayableForMatch(e)
      ) {
        const kind = a.tile!.kind;
        if (
          b.tile!.kind === kind &&
          d.tile!.kind === kind &&
          e.tile!.kind === kind
        ) {
          squareGroups.push({
            cells: [
              { r, c },
              { r, c: c + 1 },
              { r: r + 1, c },
              { r: r + 1, c: c + 1 },
            ],
            kind,
            spawnSpecial: 'bomb',
          });
        }
      }
    }
  }

  // Merge intersecting runs of the same toy kind
  const visited = new Array(runs.length).fill(false);
  const groups: MatchGroup[] = [];

  for (let i = 0; i < runs.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const queue = [runs[i]];
    const mergedRuns: Run[] = [runs[i]];
    const kind = runs[i].kind;
    const coordSet = new Set<string>(runs[i].cells.map((p) => `${p.r},${p.c}`));

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (let j = 0; j < runs.length; j++) {
        if (visited[j] || runs[j].kind !== kind) continue;
        const intersects = runs[j].cells.some((p) => coordSet.has(`${p.r},${p.c}`));
        if (intersects) {
          visited[j] = true;
          mergedRuns.push(runs[j]);
          queue.push(runs[j]);
          runs[j].cells.forEach((p) => coordSet.add(`${p.r},${p.c}`));
        }
      }
    }

    const cells = Array.from(coordSet).map((key) => {
      const [r, c] = key.split(',').map(Number);
      return { r, c };
    });

    const maxRunLen = Math.max(...mergedRuns.map((mr) => mr.cells.length));
    const hasH = mergedRuns.some((mr) => mr.orientation === 'h');
    const hasV = mergedRuns.some((mr) => mr.orientation === 'v');

    let spawnSpecial: SpecialKind = 'none';
    if (maxRunLen >= 5) {
      spawnSpecial = 'rainbow';
    } else if (hasH && hasV) {
      spawnSpecial = 'bomb';
    } else if (maxRunLen === 4) {
      // Orientation matches run direction for intuitive clearing
      spawnSpecial = mergedRuns[0].orientation === 'h' ? 'rocket_h' : 'rocket_v';
    }

    const preferredAnchor = preferredCoords.find((p) => coordSet.has(`${p.r},${p.c}`));
    groups.push({
      cells,
      kind,
      spawnSpecial,
      preferredAnchor,
    });
  }

  // Merge non-overlapping 2x2 squares
  const usedCoords = new Set<string>();
  groups.forEach((g) => g.cells.forEach((p) => usedCoords.add(`${p.r},${p.c}`)));
  squareGroups.forEach((sq) => {
    const overlapsExisting = sq.cells.some((p) => usedCoords.has(`${p.r},${p.c}`));
    if (!overlapsExisting) {
      const preferredAnchor = preferredCoords.find((p) =>
        sq.cells.some((s) => s.r === p.r && s.c === p.c)
      );
      groups.push({ ...sq, preferredAnchor });
      sq.cells.forEach((p) => usedCoords.add(`${p.r},${p.c}`));
    }
  });

  return groups;
}

export function canSwapCells(a: Cell | undefined, b: Cell | undefined): boolean {
  if (!a || !b) return false;
  if (a.hole || b.hole || a.box > 0 || b.box > 0) return false;
  if (a.locked || b.locked) return false;
  if (!a.tile || !b.tile) return false;
  return true;
}

export function isSpecialCombo(a: Tile, b: Tile): boolean {
  if (a.special === 'rainbow' || b.special === 'rainbow') {
    return !a.isDropItem && !b.isDropItem;
  }
  return a.special !== 'none' && b.special !== 'none';
}

export function findValidMove(
  board: Cell[][]
): [{ r: number; c: number }, { r: number; c: number }] | null {
  const n = board.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = board[r][c];
      const neighbors = [
        { r, c: c + 1 },
        { r: r + 1, c },
      ];
      for (const nb of neighbors) {
        if (nb.r >= n || nb.c >= n) continue;
        const other = board[nb.r][nb.c];
        if (!canSwapCells(cell, other)) continue;
        if (isSpecialCombo(cell.tile!, other.tile!)) {
          return [
            { r, c },
            { r: nb.r, c: nb.c },
          ];
        }
        // Try swap
        const test = cloneBoard(board);
        const tmp = test[r][c].tile;
        test[r][c].tile = test[nb.r][nb.c].tile;
        test[nb.r][nb.c].tile = tmp;
        if (findMatches(test).length > 0) {
          return [
            { r, c },
            { r: nb.r, c: nb.c },
          ];
        }
      }
    }
  }
  return null;
}

export function shuffleBoard(board: Cell[][], toyKinds: ToyKind[]): Cell[][] {
  const n = board.length;
  const slots: Array<{ r: number; c: number }> = [];
  const tiles: Tile[] = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = board[r][c];
      if (
        !cell.hole &&
        cell.box === 0 &&
        !cell.locked &&
        cell.tile &&
        !cell.tile.isDropItem &&
        cell.tile.special === 'none'
      ) {
        slots.push({ r, c });
        tiles.push(cell.tile);
      }
    }
  }

  for (let attempt = 0; attempt < 25; attempt++) {
    const next = cloneBoard(board);
    const shuffled = [...tiles];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    slots.forEach((s, idx) => {
      next[s.r][s.c].tile = { ...shuffled[idx], spawning: true };
    });
    if (findMatches(next).length === 0 && findValidMove(next)) {
      return next;
    }
  }

  // Fallback: assign random non-matching kinds if board is super constrained
  const next = cloneBoard(board);
  slots.forEach(({ r, c }) => {
    const forbidden = new Set<ToyKind>();
    if (c >= 2 && isCellPlayableForMatch(next[r][c - 1]) && isCellPlayableForMatch(next[r][c - 2])) {
      if (next[r][c - 1].tile!.kind === next[r][c - 2].tile!.kind) {
        forbidden.add(next[r][c - 1].tile!.kind);
      }
    }
    if (r >= 2 && isCellPlayableForMatch(next[r - 1][c]) && isCellPlayableForMatch(next[r - 2][c])) {
      if (next[r - 1][c].tile!.kind === next[r - 2][c].tile!.kind) {
        forbidden.add(next[r - 1][c].tile!.kind);
      }
    }
    const pool = toyKinds.filter((k) => !forbidden.has(k));
    next[r][c].tile = makeTile(randomToy(pool.length > 0 ? pool : toyKinds), 'none', false, true);
  });
  return next;
}

export interface GravityResult {
  board: Cell[][];
  droppedItems: number;
  droppedCoords: Array<{ r: number; c: number }>;
}

/**
 * Gravedad vertical con rellenado de juguetes desde arriba.
 * Cajas de cartón y huecos bloquean el paso; regalos en la fila más baja jugable se recolectan.
 */
export function applyGravityAndRefill(
  board: Cell[][],
  toyKinds: ToyKind[]
): GravityResult {
  const n = board.length;
  const next = cloneBoard(board);
  let droppedItems = 0;
  const droppedCoords: Array<{ r: number; c: number }> = [];

  for (let c = 0; c < n; c++) {
    // Process segments split by holes or cardboard boxes
    let segmentBottom = n - 1;
    while (segmentBottom >= 0) {
      while (segmentBottom >= 0 && (next[segmentBottom][c].hole || next[segmentBottom][c].box > 0)) {
        segmentBottom--;
      }
      if (segmentBottom < 0) break;

      let segmentTop = segmentBottom;
      while (segmentTop >= 0 && !next[segmentTop][c].hole && next[segmentTop][c].box === 0) {
        segmentTop--;
      }
      const startRow = segmentTop + 1;

      // Collapse tiles downward inside [startRow .. segmentBottom]
      let writeRow = segmentBottom;
      for (let r = segmentBottom; r >= startRow; r--) {
        if (next[r][c].tile) {
          if (r !== writeRow) {
            next[writeRow][c].tile = { ...next[r][c].tile!, clearing: false, spawning: false };
            next[r][c].tile = null;
          } else {
            next[r][c].tile = { ...next[r][c].tile!, clearing: false, spawning: false };
          }
          writeRow--;
        }
      }

      // Refill empty slots at top of segment
      for (let r = writeRow; r >= startRow; r--) {
        next[r][c].tile = makeTile(randomToy(toyKinds), 'none', false, true);
      }

      segmentBottom = segmentTop - 1;
    }
  }

  // Collect drop items that reached the bottom playable row of their column
  for (let c = 0; c < n; c++) {
    let bottomPlayable = -1;
    for (let r = n - 1; r >= 0; r--) {
      if (!next[r][c].hole) {
        bottomPlayable = r;
        break;
      }
    }
    if (bottomPlayable >= 0 && next[bottomPlayable][c].tile?.isDropItem) {
      droppedItems += 1;
      droppedCoords.push({ r: bottomPlayable, c });
      next[bottomPlayable][c].tile = null;
      // Refill column once more after collecting gift
      for (let r = bottomPlayable; r >= 0; r--) {
        if (next[r][c].hole || next[r][c].box > 0) break;
        const above = r - 1;
        if (above >= 0 && !next[above][c].hole && next[above][c].box === 0 && next[above][c].tile) {
          next[r][c].tile = next[above][c].tile;
          next[above][c].tile = null;
        } else {
          next[r][c].tile = makeTile(randomToy(toyKinds), 'none', false, true);
          break;
        }
      }
    }
  }

  return { board: next, droppedItems, droppedCoords };
}
