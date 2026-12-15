(() => {
  const ri = (rng, n) => Math.floor(rng() * n);
  const safeRng = (rng) => (typeof rng === 'function' ? rng : () => 0.5);
  const restart = () => [{ id: 'restart', label: '再玩一次' }];
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const shuffle = (arr, rng) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = ri(rng, i + 1);
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  };

  // ---------- 1. 泡泡消除 ----------
  const BUB_COLS = 8, BUB_ROWS = 8;
  const bubEmoji = ['🔴', '🔵', '🟢', '🟡'];
  const bubBg = ['#ffd9d9', '#d9e8ff', '#d9f2d9', '#fff3c4'];
  function bubGroup(s, start) {
    const color = s.board[start];
    if (color < 0) return [];
    const seen = new Set([start]);
    const stack = [start];
    while (stack.length) {
      const i = stack.pop();
      const x = i % BUB_COLS, y = Math.floor(i / BUB_COLS);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= BUB_COLS || ny >= BUB_ROWS) continue;
        const j = ny * BUB_COLS + nx;
        if (!seen.has(j) && s.board[j] === color) { seen.add(j); stack.push(j); }
      }
    }
    return [...seen];
  }
  function bubHasMove(s) {
    for (let i = 0; i < s.board.length; i++) {
      if (s.board[i] >= 0 && bubGroup(s, i).length >= 2) return true;
    }
    return false;
  }

  // ---------- 2. 三消 ----------
  const M3 = 6;
  const m3Emoji = ['🍎', '🍋', '🍇', '🍓', '🫐'];
  const m3Bg = ['#ffe0e0', '#fff6c9', '#eadcff', '#ffd9e8', '#d9e6ff'];
  function m3Gen(rng) {
    const b = new Array(M3 * M3).fill(0);
    for (let y = 0; y < M3; y++) for (let x = 0; x < M3; x++) {
      let v;
      do { v = ri(rng, m3Emoji.length); }
      while ((x >= 2 && b[y * M3 + x - 1] === v && b[y * M3 + x - 2] === v) ||
             (y >= 2 && b[(y - 1) * M3 + x] === v && b[(y - 2) * M3 + x] === v));
      b[y * M3 + x] = v;
    }
    return b;
  }
  function m3Matches(b) {
    const hit = new Set();
    for (let y = 0; y < M3; y++) for (let x = 0; x < M3; x++) {
      const v = b[y * M3 + x];
      if (v < 0) continue;
      if (x + 2 < M3 && b[y * M3 + x + 1] === v && b[y * M3 + x + 2] === v) {
        hit.add(y * M3 + x); hit.add(y * M3 + x + 1); hit.add(y * M3 + x + 2);
      }
      if (y + 2 < M3 && b[(y + 1) * M3 + x] === v && b[(y + 2) * M3 + x] === v) {
        hit.add(y * M3 + x); hit.add((y + 1) * M3 + x); hit.add((y + 2) * M3 + x);
      }
    }
    return hit;
  }
  function m3Resolve(s, rng) {
    let cascade = 1, total = 0;
    for (;;) {
      const hit = m3Matches(s.board);
      if (!hit.size) break;
      const gain = hit.size * 30 * cascade;
      s.score += gain; total += hit.size;
      hit.forEach((i) => { s.board[i] = -1; });
      for (let x = 0; x < M3; x++) {
        const keep = [];
        for (let y = M3 - 1; y >= 0; y--) if (s.board[y * M3 + x] >= 0) keep.push(s.board[y * M3 + x]);
        for (let y = M3 - 1, k = 0; y >= 0; y--, k++) {
          s.board[y * M3 + x] = k < keep.length ? keep[k] : ri(rng, m3Emoji.length);
        }
      }
      cascade++;
    }
    return total;
  }
  function m3HasMove(b) {
    for (let y = 0; y < M3; y++) for (let x = 0; x < M3; x++) {
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= M3 || ny >= M3) continue;
        const i = y * M3 + x, j = ny * M3 + nx;
        const t = b[i]; b[i] = b[j]; b[j] = t;
        const ok = m3Matches(b).size > 0;
        const t2 = b[i]; b[i] = b[j]; b[j] = t2;
        if (ok) return true;
      }
    }
    return false;
  }

  // ---------- 3. 食鬼迷宮 ----------
  const MAZE = [
    '###############',
    '#......#......#',
    '#.####.#.####.#',
    '#.#....#....#.#',
    '#.#.##...##.#.#',
    '#.....   .....#',
    '#.#.##...##.#.#',
    '#.#....#....#.#',
    '#.####.#.####.#',
    '#......#......#',
    '###############',
  ];
  const PAC_W = 15, PAC_H = 11;
  const pacWall = (x, y) => x < 0 || y < 0 || x >= PAC_W || y >= PAC_H || MAZE[y][x] === '#';
  function pacReset(s) {
    s.px = 7; s.py = 8; s.dir = '';
    s.ghosts = [{ x: 6, y: 5 }, { x: 8, y: 5 }];
    s.fright = 0;
  }
  function pacDie(s) {
    s.lives--;
    if (s.lives <= 0) { s.over = true; s.msg = '被鬼捉到，遊戲完！得分 ' + s.score; }
    else { pacReset(s); s.invuln = 10; s.msg = '被鬼捉到！仲有 ' + s.lives + ' 條命'; }
  }
  function pacTouch(s) {
    if (s.over) return;
    for (const g of s.ghosts) {
      if (g.x === s.px && g.y === s.py) {
        if (s.fright > 0) {
          s.score += 200; g.x = 7; g.y = 5;
          s.msg = '食咗隻鬼！+200 分';
        } else if (s.invuln <= 0) { pacDie(s); return; }
      }
    }
  }

  // ---------- 4. 青蛙過河 ----------
  const FR_COLS = 11, FR_ROWS = 9;
  const frLanes = [
    { row: 1, dir: 1, period: 1, emoji: '🚗', starts: [-1, 3, 7] },
    { row: 2, dir: -1, period: 2, emoji: '🚕', starts: [0, 4, 8] },
    { row: 3, dir: 1, period: 2, emoji: '🚙', starts: [1, 5, 9] },
    { row: 5, dir: -1, period: 1, emoji: '🚌', starts: [-1, 3, 7] },
    { row: 6, dir: 1, period: 2, emoji: '🚚', starts: [0, 4, 8] },
    { row: 7, dir: -1, period: 2, emoji: '🚗', starts: [-1, 2, 7] },
  ];
  function frCars() {
    const cars = [];
    for (const lane of frLanes) for (const x of lane.starts) {
      cars.push({ x, row: lane.row, dir: lane.dir, period: lane.period, emoji: lane.emoji, len: 2 });
    }
    return cars;
  }
  function frHit(s) {
    return s.cars.some((c) => c.row === s.fy && s.fx >= c.x && s.fx < c.x + c.len);
  }
  function frDie(s) {
    s.lives--;
    if (s.lives <= 0) { s.over = true; s.msg = '青蛙冇命啦，遊戲完！得分 ' + s.score; }
    else { s.fx = 5; s.fy = 8; s.best = 8; s.msg = '撞車！仲有 ' + s.lives + ' 條命，重新出發'; }
  }

  GAMES.push(
    {
      slug: 'bubble-pop', title: '泡泡消除', cat: '益智', icon: '🫧',
      desc: '撳同色連通嘅泡泡群一齊消除，20 步內清得幾多得幾多。',
      help: '撳一粒泡泡，會消除同佢上下左右連通嘅同色泡泡（最少 2 粒）。消除越多分越高，上面嘅泡泡會跌落嚟，空咗嘅欄會向左靠。20 步用完或者冇得再消就完，清晒全版有額外獎分。',
      init(rng) {
        rng = safeRng(rng);
        const board = Array.from({ length: BUB_COLS * BUB_ROWS }, () => ri(rng, bubEmoji.length));
        const s = { board, moves: 20, cleared: 0, score: 0, over: false, msg: '開始！撳同色連通嘅泡泡消除佢哋' };
        if (!bubHasMove(s)) { s.board[0] = 0; s.board[1] = 0; }
        return s;
      },
      view(s) {
        return {
          type: 'grid', cols: BUB_COLS, rows: BUB_ROWS,
          cells: s.board.map((v, i) => v < 0
            ? { t: '', bg: '#f2f2f2' }
            : { t: bubEmoji[v], bg: bubBg[v], act: 'c:' + i }),
          extra: '剩餘步數：' + s.moves + '　已消除：' + s.cleared + ' 粒',
        };
      },
      actions(s) {
        if (s.over) return restart();
        const acts = [];
        const seen = new Set();
        for (let i = 0; i < s.board.length; i++) {
          if (s.board[i] < 0 || seen.has(i)) continue;
          const g = bubGroup(s, i);
          g.forEach((j) => seen.add(j));
          if (g.length >= 2) acts.push({ id: 'c:' + i, label: '消第' + (Math.floor(i / BUB_COLS) + 1) + '行第' + (i % BUB_COLS + 1) + '格（' + g.length + '粒）' });
        }
        return acts.length ? acts : restart();
      },
      act(s, a, rng) {
        if (s.over || typeof a !== 'string' || !a.startsWith('c:')) return s;
        const i = parseInt(a.slice(2), 10);
        if (!(i >= 0 && i < s.board.length)) return s;
        const g = bubGroup(s, i);
        if (g.length < 2) { s.msg = '呢粒泡泡孤零零，消唔到，揀過第二群啦'; return s; }
        g.forEach((j) => { s.board[j] = -1; });
        s.cleared += g.length;
        s.moves--;
        const gain = g.length * g.length * 10;
        s.score += gain;
        // 重力：每欄跌落
        for (let x = 0; x < BUB_COLS; x++) {
          const keep = [];
          for (let y = BUB_ROWS - 1; y >= 0; y--) if (s.board[y * BUB_COLS + x] >= 0) keep.push(s.board[y * BUB_COLS + x]);
          for (let y = BUB_ROWS - 1, k = 0; y >= 0; y--, k++) {
            s.board[y * BUB_COLS + x] = k < keep.length ? keep[k] : -1;
          }
        }
        // 空欄向左靠
        const cols = [];
        for (let x = 0; x < BUB_COLS; x++) {
          const col = [];
          for (let y = 0; y < BUB_ROWS; y++) col.push(s.board[y * BUB_COLS + x]);
          if (col.some((v) => v >= 0)) cols.push(col);
        }
        while (cols.length < BUB_COLS) cols.push(new Array(BUB_ROWS).fill(-1));
        for (let x = 0; x < BUB_COLS; x++) for (let y = 0; y < BUB_ROWS; y++) s.board[y * BUB_COLS + x] = cols[x][y];
        const left = s.board.filter((v) => v >= 0).length;
        if (left === 0) {
          const bonus = s.moves * 100;
          s.score += bonus; s.over = true;
          s.msg = '清晒全版！獎分 +' + bonus + '，總分 ' + s.score;
        } else if (s.moves <= 0) {
          s.over = true; s.msg = '步數用完，仲剩 ' + left + ' 粒。總分 ' + s.score;
        } else if (!bubHasMove(s)) {
          s.over = true; s.msg = '冇同色泡泡連埋一齊啦，完局。總分 ' + s.score;
        } else {
          s.msg = '消除 ' + g.length + ' 粒，+' + gain + ' 分！仲有 ' + s.moves + ' 步';
        }
        return s;
      },
    },

    {
      slug: 'match-three', title: '三消', cat: '益智', icon: '🍓',
      desc: '交換相鄰生果，湊齊三粒或以上同款就消除，20 步鬥高分。',
      help: '先撳一格生果，再撳隔籬上下左右其中一格交換。交換後有三粒或以上同款連成直線就會消除、跌落補充，連鎖消除分數倍增。交換完冇得消會自動換返，唔扣步數。20 步後完局。',
      init(rng) {
        rng = safeRng(rng);
        let board = m3Gen(rng);
        let guard = 0;
        while (!m3HasMove(board) && guard++ < 50) board = m3Gen(rng);
        return { board, steps: 20, sel: -1, score: 0, over: false, msg: '開始！撳一格，再撳隔籬一格交換' };
      },
      view(s) {
        return {
          type: 'grid', cols: M3, rows: M3,
          cells: s.board.map((v, i) => ({
            t: v >= 0 ? m3Emoji[v] : '', bg: i === s.sel ? '#ffe082' : (v >= 0 ? m3Bg[v] : '#f2f2f2'),
            act: 'c:' + i,
          })),
          extra: '剩餘步數：' + s.steps + (s.sel >= 0 ? '　已選一格，撳隔籬交換' : ''),
        };
      },
      actions(s) {
        if (s.over) return restart();
        return s.board.map((v, i) => ({ id: 'c:' + i, label: '撳第' + (Math.floor(i / M3) + 1) + '行第' + (i % M3 + 1) + '格' }));
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        if (s.over || typeof a !== 'string' || !a.startsWith('c:')) return s;
        const i = parseInt(a.slice(2), 10);
        if (!(i >= 0 && i < s.board.length)) return s;
        if (s.sel < 0) { s.sel = i; s.msg = '揀咗一格，撳隔籬一格交換'; return s; }
        if (s.sel === i) { s.sel = -1; s.msg = '取消選擇'; return s; }
        const sx = s.sel % M3, sy = Math.floor(s.sel / M3);
        const x = i % M3, y = Math.floor(i / M3);
        if (Math.abs(sx - x) + Math.abs(sy - y) !== 1) {
          s.sel = i; s.msg = '要撳隔籬嗰格先交換到，重新揀咗呢格'; return s;
        }
        const t = s.board[s.sel]; s.board[s.sel] = s.board[i]; s.board[i] = t;
        s.sel = -1;
        if (!m3Matches(s.board).size) {
          const t2 = s.board[i]; s.board[i] = s.board[sy * M3 + sx]; s.board[sy * M3 + sx] = t2;
          s.msg = '交換完冇三粒連線，換返轉頭，唔扣步數';
          return s;
        }
        s.steps--;
        const before = s.score;
        const n = m3Resolve(s, rng);
        if (s.steps <= 0) {
          s.over = true; s.msg = '20 步用完！總分 ' + s.score;
        } else {
          if (!m3HasMove(s.board)) {
            let guard = 0;
            do { s.board = m3Gen(rng); } while (!m3HasMove(s.board) && guard++ < 50);
            s.msg = '消除 ' + n + ' 粒，+' + (s.score - before) + ' 分。冇得再行，自動換新版！';
          } else {
            s.msg = '消除 ' + n + ' 粒，+' + (s.score - before) + ' 分！仲有 ' + s.steps + ' 步';
          }
        }
        return s;
      },
    },

    {
      slug: 'pac-maze', title: '食鬼迷宮', cat: '動作', icon: '👻',
      desc: '喺迷宮食晒啲豆，避開兩隻鬼，食力量豆仲可以反食佢哋。',
      help: '用方向鍵揀方向，主角會一路行。食豆 +10 分，食四角嘅力量豆 +50 分，之後一段時間啲鬼會驚到走佬，捉到佢哋 +200 分。畀鬼捉到扣一條命（共 3 條），食晒所有豆就贏。',
      autoTick: 240,
      init(rng) {
        const pellets = new Array(PAC_W * PAC_H).fill(0);
        for (let y = 0; y < PAC_H; y++) for (let x = 0; x < PAC_W; x++) {
          if (MAZE[y][x] === '.') pellets[y * PAC_W + x] = 1;
        }
        pellets[8 * PAC_W + 7] = 0; // 出生位
        for (const [x, y] of [[1, 1], [13, 1], [1, 9], [13, 9]]) pellets[y * PAC_W + x] = 2;
        const s = {
          pellets, px: 7, py: 8, dir: '', ghosts: [{ x: 6, y: 5 }, { x: 8, y: 5 }],
          lives: 3, fright: 0, invuln: 0, tickN: 0, score: 0, over: false,
          msg: '開始！用方向鍵行，食晒啲豆啦',
        };
        s.left = pellets.filter((v) => v > 0).length;
        return s;
      },
      view(s) {
        const cells = [];
        for (let y = 0; y < PAC_H; y++) for (let x = 0; x < PAC_W; x++) {
          if (MAZE[y][x] === '#') { cells.push({ t: '', bg: '#26348a' }); continue; }
          const p = s.pellets[y * PAC_W + x];
          cells.push({
            t: p === 2 ? '●' : p === 1 ? '·' : '', bg: '#111111',
            fg: p === 2 ? '#ffd54f' : '#ffe9b0',
          });
        }
        for (const g of s.ghosts) {
          cells[g.y * PAC_W + g.x] = { t: s.fright > 0 ? '😱' : '👻', bg: s.fright > 0 ? '#1a237e' : '#111111' };
        }
        cells[s.py * PAC_W + s.px] = { t: s.invuln > 0 ? '✨' : '😋', bg: '#111111' };
        return {
          type: 'grid', cols: PAC_W, rows: PAC_H, cells,
          extra: '命：' + '❤️'.repeat(Math.max(0, s.lives)) + '　剩豆：' + s.left +
            (s.fright > 0 ? '　力量時間剩 ' + s.fright : ''),
        };
      },
      actions(s) {
        if (s.over) return restart();
        return [
          { id: 'up', label: '上' }, { id: 'down', label: '下' },
          { id: 'left', label: '左' }, { id: 'right', label: '右' },
          { id: 'tick', label: '推進' },
        ];
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        if (s.over) return s;
        if (dirs[a]) { s.dir = a; return s; }
        if (a !== 'tick') return s;
        s.tickN++;
        if (s.invuln > 0) s.invuln--;
        if (s.fright > 0) s.fright--;
        // 主角移動
        if (s.dir && dirs[s.dir]) {
          const [dx, dy] = dirs[s.dir];
          const nx = s.px + dx, ny = s.py + dy;
          if (!pacWall(nx, ny)) {
            s.px = nx; s.py = ny;
            const i = ny * PAC_W + nx;
            if (s.pellets[i] === 1) { s.pellets[i] = 0; s.left--; s.score += 10; }
            else if (s.pellets[i] === 2) {
              s.pellets[i] = 0; s.left--; s.score += 50; s.fright = 24;
              s.msg = '食咗力量豆！啲鬼驚啦，快啲反食佢哋';
            }
            if (s.left <= 0) {
              s.score += s.lives * 200; s.over = true;
              s.msg = '食晒所有豆，贏啦！總分 ' + s.score;
              return s;
            }
          }
        }
        pacTouch(s);
        if (s.over) return s;
        // 鬼隔一格先行一步
        if (s.tickN % 2 === 0) {
          for (const g of s.ghosts) {
            const opts = Object.values(dirs)
              .map(([dx, dy]) => ({ x: g.x + dx, y: g.y + dy }))
              .filter((p) => !pacWall(p.x, p.y));
            if (!opts.length) continue;
            let pick;
            if (s.fright > 0) {
              opts.sort((p, q) => (Math.abs(q.x - s.px) + Math.abs(q.y - s.py)) - (Math.abs(p.x - s.px) + Math.abs(p.y - s.py)));
              pick = opts[0];
            } else if (rng() < 0.25) {
              pick = opts[ri(rng, opts.length)];
            } else {
              opts.sort((p, q) => (Math.abs(p.x - s.px) + Math.abs(p.y - s.py)) - (Math.abs(q.x - s.px) + Math.abs(q.y - s.py)));
              pick = opts[0];
            }
            g.x = pick.x; g.y = pick.y;
          }
          pacTouch(s);
        }
        return s;
      },
    },

    {
      slug: 'frogger', title: '青蛙過河', cat: '動作', icon: '🐸',
      desc: '指揮青蛙避開車流跳過馬路，去到對岸得分，越過越快。',
      help: '用方向鍵跳格，避開嚟緊嘅車。去到最頂嘅對岸 +500 分並升一級（車會越嚟越快），向前跳到新位置都有分。撞車扣一條命，共 3 條。',
      autoTick: 300,
      init(rng) {
        return {
          fx: 5, fy: 8, best: 8, cars: frCars(), lives: 3, level: 1, tickN: 0,
          score: 0, over: false, msg: '開始！跳過馬路去對岸啦',
        };
      },
      view(s) {
        const cells = [];
        for (let y = 0; y < FR_ROWS; y++) for (let x = 0; x < FR_COLS; x++) {
          let bg = '#3a3a3a', t = '';
          if (y === 0) { bg = '#7ec850'; t = x % 3 === 0 ? '🌿' : ''; }
          else if (y === 4) { bg = '#a5d68a'; }
          else if (y === 8) { bg = '#cfe8b8'; }
          else if (x % 2 === 0) { t = '·'; }
          cells.push({ t, bg, fg: '#888888' });
        }
        for (const c of s.cars) {
          for (let k = 0; k < c.len; k++) {
            const x = c.x + k;
            if (x < 0 || x >= FR_COLS) continue;
            cells[c.row * FR_COLS + x] = { t: k === 0 ? c.emoji : '▬', bg: '#5a3a3a', fg: '#ffb74d' };
          }
        }
        cells[s.fy * FR_COLS + s.fx] = { t: '🐸', bg: s.fy === 0 || s.fy === 4 || s.fy === 8 ? '#7ec850' : '#3a3a3a' };
        return {
          type: 'grid', cols: FR_COLS, rows: FR_ROWS, cells,
          extra: '第 ' + s.level + ' 級　命：' + '❤️'.repeat(Math.max(0, s.lives)),
        };
      },
      actions(s) {
        if (s.over) return restart();
        return [
          { id: 'up', label: '上跳' }, { id: 'down', label: '下跳' },
          { id: 'left', label: '左跳' }, { id: 'right', label: '右跳' },
          { id: 'tick', label: '推進' },
        ];
      },
      act(s, a, rng) {
        if (s.over) return s;
        if (dirs[a]) {
          const [dx, dy] = dirs[a];
          s.fx = Math.max(0, Math.min(FR_COLS - 1, s.fx + dx));
          s.fy = Math.max(0, Math.min(FR_ROWS - 1, s.fy + dy));
          if (s.fy === 0) {
            s.score += 500; s.level++;
            s.fx = 5; s.fy = 8; s.best = 8;
            s.msg = '過到河啦！+500 分，升上第 ' + s.level + ' 級，車會快啲';
            return s;
          }
          if (s.fy < s.best) { s.score += 10; s.best = s.fy; }
          if (frHit(s)) frDie(s);
          return s;
        }
        if (a !== 'tick') return s;
        s.tickN++;
        for (const c of s.cars) {
          const period = s.level >= 3 ? 1 : c.period;
          if (s.tickN % period !== 0) continue;
          c.x += c.dir;
          if (c.dir > 0 && c.x >= FR_COLS) c.x = -c.len;
          if (c.dir < 0 && c.x + c.len <= 0) c.x = FR_COLS;
        }
        if (frHit(s)) frDie(s);
        return s;
      },
    },

    {
      slug: 'bomber', title: '炸彈人', cat: '動作', icon: '💣',
      desc: '放炸彈炸開磚牆搵出口，避開爆風同巡邏嘅怪物。',
      help: '方向鍵移動，撳「放炸彈」（或空白鍵）放低炸彈，約兩秒後十字爆開，炸磚 +50 分、炸怪物 +200 分。出口藏喺其中一塊磚後面，炸出嚟之後行入去就贏。畀爆風或者怪物掂到扣一條命，共 3 條。',
      autoTick: 250,
      init(rng) {
        rng = safeRng(rng);
        const W = 11, H = 9;
        const grid = new Array(W * H).fill(0); // 0空 1牆 2磚
        const safe = new Set(['1,1', '2,1', '1,2', '9,7', '8,7', '9,6', '9,1', '8,1', '9,2']);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          if (x === 0 || y === 0 || x === W - 1 || y === H - 1 || (x % 2 === 0 && y % 2 === 0)) {
            grid[y * W + x] = 1;
          } else if (!safe.has(x + ',' + y) && rng() < 0.45) {
            grid[y * W + x] = 2;
          }
        }
        const bricks = [];
        grid.forEach((v, i) => { if (v === 2) bricks.push(i); });
        let exit;
        if (bricks.length) exit = bricks[ri(rng, bricks.length)];
        else { grid[1 * W + 5] = 2; exit = 1 * W + 5; }
        return {
          grid, exit, exitOpen: false, px: 1, py: 1,
          enemies: [{ x: 9, y: 7 }, { x: 9, y: 1 }],
          bombs: [], flames: [], lives: 3, invuln: 0, tickN: 0,
          score: 0, over: false, msg: '開始！炸開磚牆搵出口啦',
        };
      },
      view(s) {
        const W = 11, H = 9;
        const cells = s.grid.map((v, i) => {
          if (v === 1) return { t: '⬛', bg: '#455a64' };
          if (v === 2) return { t: '🧱', bg: '#8d6e63' };
          if (i === s.exit && s.exitOpen) return { t: '🚪', bg: '#fff9c4' };
          return { t: '', bg: '#c8e6c9' };
        });
        for (const f of s.flames) cells[f.y * W + f.x] = { t: '🔥', bg: '#ffccbc' };
        for (const b of s.bombs) cells[b.y * W + b.x] = { t: '💣', bg: '#c8e6c9' };
        for (const e of s.enemies) cells[e.y * W + e.x] = { t: '👾', bg: '#c8e6c9' };
        cells[s.py * W + s.px] = { t: s.invuln > 0 ? '✨' : '🥷', bg: '#c8e6c9' };
        return {
          type: 'grid', cols: W, rows: H, cells,
          extra: '命：' + '❤️'.repeat(Math.max(0, s.lives)) + '　怪物剩：' + s.enemies.length +
            (s.exitOpen ? '　出口出現咗，快啲行入去！' : '　出口未搵到'),
        };
      },
      actions(s) {
        if (s.over) return restart();
        return [
          { id: 'up', label: '上' }, { id: 'down', label: '下' },
          { id: 'left', label: '左' }, { id: 'right', label: '右' },
          { id: 'fire', label: '放炸彈' }, { id: 'tick', label: '推進' },
        ];
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        const W = 11, H = 9;
        if (s.over) return s;
        const die = () => {
          if (s.invuln > 0 || s.over) return;
          s.lives--;
          if (s.lives <= 0) { s.over = true; s.msg = '冇命啦，遊戲完！得分 ' + s.score; }
          else {
            s.px = 1; s.py = 1; s.bombs = []; s.flames = []; s.invuln = 12;
            s.enemies = [{ x: 9, y: 7 }, { x: 9, y: 1 }].filter((e) => s.grid[e.y * W + e.x] === 0);
            s.msg = '中招！仲有 ' + s.lives + ' 條命，返去起點';
          }
        };
        const checkDanger = () => {
          if (s.flames.some((f) => f.x === s.px && f.y === s.py)) { die(); return; }
          if (s.enemies.some((e) => e.x === s.px && e.y === s.py)) die();
        };
        if (dirs[a]) {
          const [dx, dy] = dirs[a];
          const nx = s.px + dx, ny = s.py + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && s.grid[ny * W + nx] === 0 &&
              !s.bombs.some((b) => b.x === nx && b.y === ny)) {
            s.px = nx; s.py = ny;
            if (s.exitOpen && ny * W + nx === s.exit) {
              s.score += 1000; s.over = true;
              s.msg = '行入出口，贏啦！總分 ' + s.score;
              return s;
            }
            checkDanger();
          }
          return s;
        }
        if (a === 'fire' || a === 'space') {
          if (s.bombs.length < 2 && !s.bombs.some((b) => b.x === s.px && b.y === s.py)) {
            s.bombs.push({ x: s.px, y: s.py, timer: 8 });
            s.msg = '放咗炸彈，快啲走開！';
          }
          return s;
        }
        if (a !== 'tick') return s;
        s.tickN++;
        if (s.invuln > 0) s.invuln--;
        s.flames = s.flames.filter((f) => --f.timer > 0);
        // 炸彈倒數同爆炸（可連鎖）
        for (const b of s.bombs) b.timer--;
        let exploded = true;
        while (exploded) {
          exploded = false;
          const ready = s.bombs.filter((b) => b.timer <= 0);
          if (!ready.length) break;
          exploded = true;
          s.bombs = s.bombs.filter((b) => b.timer > 0);
          for (const b of ready) {
            const blast = [{ x: b.x, y: b.y }];
            for (const [dx, dy] of Object.values(dirs)) {
              for (let step = 1; step <= 2; step++) {
                const x = b.x + dx * step, y = b.y + dy * step;
                if (x < 0 || y < 0 || x >= W || y >= H) break;
                const v = s.grid[y * W + x];
                if (v === 1) break;
                blast.push({ x, y });
                if (v === 2) {
                  s.grid[y * W + x] = 0; s.score += 50;
                  if (y * W + x === s.exit && !s.exitOpen) {
                    s.exitOpen = true; s.msg = '出口炸出嚟啦！快啲行入去';
                  }
                  break;
                }
              }
            }
            for (const p of blast) {
              if (!s.flames.some((f) => f.x === p.x && f.y === p.y)) {
                s.flames.push({ x: p.x, y: p.y, timer: 3 });
              }
              for (const ob of s.bombs) if (ob.x === p.x && ob.y === p.y) ob.timer = 0;
            }
          }
        }
        // 爆風殺怪物
        const beforeE = s.enemies.length;
        s.enemies = s.enemies.filter((e) => !s.flames.some((f) => f.x === e.x && f.y === e.y));
        if (s.enemies.length < beforeE) {
          s.score += 200 * (beforeE - s.enemies.length);
          s.msg = '炸死怪物！+200 分';
        }
        checkDanger();
        if (s.over) return s;
        // 怪物隔一格行一步，傾向行近主角
        if (s.tickN % 2 === 0) {
          for (const e of s.enemies) {
            const opts = Object.values(dirs)
              .map(([dx, dy]) => ({ x: e.x + dx, y: e.y + dy }))
              .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H &&
                s.grid[p.y * W + p.x] === 0 &&
                !s.bombs.some((b) => b.x === p.x && b.y === p.y) &&
                !s.flames.some((f) => f.x === p.x && f.y === p.y));
            if (!opts.length) continue;
            shuffle(opts, rng);
            opts.sort((p, q) => (Math.abs(p.x - s.px) + Math.abs(p.y - s.py)) - (Math.abs(q.x - s.px) + Math.abs(q.y - s.py)));
            const pick = rng() < 0.7 ? opts[0] : opts[ri(rng, opts.length)];
            e.x = pick.x; e.y = pick.y;
          }
          checkDanger();
        }
        return s;
      },
    },

    {
      slug: 'link-match', title: '連連看', cat: '益智', icon: '🍒',
      desc: '撳兩隻相同生果，連線唔超過兩個拐彎就可以消除，清晒就贏。',
      help: '撳兩隻相同嘅生果，如果佢哋之間可以用一條唔超過兩個拐彎嘅線連埋（可以繞出邊框外），就會消除 +100 分。撳錯扣 10 分，撳「提示」扣 30 分幫你搵一對。清晒全版就贏，冇得連嗰陣會自動洗牌。',
      init(rng) {
        rng = safeRng(rng);
        const icons = ['🍎', '🍐', '🍊', '🍋', '🍇', '🍓', '🫐', '🍑', '🥭', '🍍', '🥝', '🍒', '🥥', '🍈', '🍌'];
        let board = shuffle(icons.concat(icons), rng);
        const s = {
          board, sel: -1, hint: [], left: 15, mistakes: 0,
          score: 0, over: false, msg: '開始！搵兩隻相同生果連埋佢哋',
        };
        let guard = 0;
        while (!linkFindPair(s) && guard++ < 100) s.board = shuffle(s.board, rng);
        return s;
      },
      view(s) {
        return {
          type: 'grid', cols: 6, rows: 5,
          cells: s.board.map((v, i) => v
            ? { t: v, bg: i === s.sel ? '#ffe082' : (s.hint.includes(i) ? '#c8e6c9' : '#fff8e1'), act: 'c:' + i }
            : { t: '', bg: '#f2f2f2' }),
          extra: '剩餘：' + s.left + ' 對　撳錯：' + s.mistakes + ' 次',
        };
      },
      actions(s) {
        if (s.over) return restart();
        const acts = [];
        s.board.forEach((v, i) => {
          if (v) acts.push({ id: 'c:' + i, label: '撳第' + (Math.floor(i / 6) + 1) + '行第' + (i % 6 + 1) + '格' + v });
        });
        acts.push({ id: 'hint', label: '提示（-30分）' });
        return acts;
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        if (s.over) return s;
        if (a === 'hint') {
          const p = linkFindPair(s);
          if (p) {
            s.hint = p; s.score = Math.max(0, s.score - 30);
            s.msg = '綠色嗰兩隻可以連埋，扣 30 分';
          } else s.msg = '暫時冇得連，試下其他組合';
          return s;
        }
        if (typeof a !== 'string' || !a.startsWith('c:')) return s;
        const i = parseInt(a.slice(2), 10);
        if (!(i >= 0 && i < s.board.length) || !s.board[i]) return s;
        if (s.sel < 0) { s.sel = i; s.hint = []; s.msg = '揀咗 ' + s.board[i] + '，再撳多隻相同嘅'; return s; }
        if (s.sel === i) { s.sel = -1; s.msg = '取消選擇'; return s; }
        const first = s.sel;
        if (s.board[first] !== s.board[i]) {
          s.mistakes++; s.score = Math.max(0, s.score - 10);
          s.sel = i; s.msg = '兩隻唔同款，扣 10 分。重新揀咗呢隻';
          return s;
        }
        if (!linkPath(s, first, i)) {
          s.mistakes++; s.score = Math.max(0, s.score - 10);
          s.sel = i; s.msg = '連線要拐多過兩個彎，連唔到，扣 10 分';
          return s;
        }
        s.board[first] = ''; s.board[i] = '';
        s.sel = -1; s.hint = []; s.left--; s.score += 100;
        if (s.left <= 0) {
          s.over = true; s.msg = '清晒全版，贏啦！總分 ' + s.score;
        } else if (!linkFindPair(s)) {
          const rest = s.board.filter(Boolean);
          let guard = 0;
          do {
            shuffle(rest, rng);
            let k = 0;
            s.board = s.board.map((v) => (v ? rest[k++] : ''));
          } while (!linkFindPair(s) && guard++ < 100);
          s.msg = '消除一對 +100 分。冇得再連，自動洗牌！';
        } else {
          s.msg = '消除一對 +100 分！仲剩 ' + s.left + ' 對';
        }
        return s;
      },
    },

    {
      slug: 'sliding-puzzle', title: '數字滑動拼圖', cat: '益智', icon: '🔢',
      desc: '將 1 至 15 嘅數字滑入空格，排返順序就贏，步數越少分越高。',
      help: '撳空格隔籬嘅數字，佢就會滑入空格。將數字由左至右、由上至下排成 1 至 15，空格留喺右下角就完成。排啱嘅數字有分，完成時步數越少獎分越多。',
      init(rng) {
        rng = safeRng(rng);
        const board = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
        let blank = 15, prev = -1;
        const slide = () => {
          const x = blank % 4, y = Math.floor(blank / 4);
          const opts = Object.values(dirs)
            .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
            .filter((p) => p.x >= 0 && p.y >= 0 && p.x < 4 && p.y < 4)
            .map((p) => p.y * 4 + p.x)
            .filter((i) => i !== prev);
          const pick = opts[ri(rng, opts.length)];
          board[blank] = board[pick]; board[pick] = 0;
          prev = blank; blank = pick;
        };
        for (let k = 0; k < 90; k++) slide();
        let guard = 0;
        while (board.every((v, i) => v === (i + 1) % 16) && guard++ < 20) slide();
        const correct = board.filter((v, i) => v !== 0 && v === i + 1).length;
        return {
          board, moves: 0, score: correct * 50, over: false,
          msg: '開始！撳空格隔籬嘅數字滑動佢哋',
        };
      },
      view(s) {
        return {
          type: 'grid', cols: 4, rows: 4,
          cells: s.board.map((v, i) => v === 0
            ? { t: '', bg: '#bdbdbd' }
            : { t: String(v), bg: v === i + 1 ? '#c8e6c9' : '#fff8e1', fg: '#333333', act: 'c:' + i }),
          extra: '步數：' + s.moves + '　排啱：' + s.board.filter((v, i) => v !== 0 && v === i + 1).length + ' / 15',
        };
      },
      actions(s) {
        if (s.over) return restart();
        const blank = s.board.indexOf(0);
        const bx = blank % 4, by = Math.floor(blank / 4);
        return Object.values(dirs)
          .map(([dx, dy]) => ({ x: bx + dx, y: by + dy }))
          .filter((p) => p.x >= 0 && p.y >= 0 && p.x < 4 && p.y < 4)
          .map((p) => {
            const i = p.y * 4 + p.x;
            return { id: 'c:' + i, label: '移數字 ' + s.board[i] };
          });
      },
      act(s, a, rng) {
        if (s.over || typeof a !== 'string' || !a.startsWith('c:')) return s;
        const i = parseInt(a.slice(2), 10);
        if (!(i >= 0 && i < 16)) return s;
        const blank = s.board.indexOf(0);
        const dist = Math.abs(i % 4 - blank % 4) + Math.abs(Math.floor(i / 4) - Math.floor(blank / 4));
        if (dist !== 1) { s.msg = '只有空格隔籬嘅數字先滑得郁'; return s; }
        s.board[blank] = s.board[i]; s.board[i] = 0;
        s.moves++;
        const correct = s.board.filter((v, j) => v !== 0 && v === j + 1).length;
        s.score = correct * 50;
        if (s.board.every((v, j) => v === (j + 1) % 16)) {
          const bonus = Math.max(100, 1000 - s.moves * 5);
          s.score += bonus; s.over = true;
          s.msg = '排好晒啦！用咗 ' + s.moves + ' 步，獎分 +' + bonus + '，總分 ' + s.score;
        } else {
          s.msg = '第 ' + s.moves + ' 步，排啱 ' + correct + ' 個數字';
        }
        return s;
      },
    },

    {
      slug: 'typing', title: '打字挑戰', cat: '文字', icon: '⌨️',
      desc: '睇住英文詞逐個字母揀啱下一個，20 個詞鬥準確同連擊。',
      help: '畫面會顯示一個英文詞同已經打好嘅字母，喺四個選項入面撳啱下一個字母。撳啱 +20 分，連續撳啱有連擊加分，完成成個詞再 +50 分；撳錯扣 5 分並斷連擊。打完 20 個詞完局。',
      init(rng) {
        rng = safeRng(rng);
        const queue = shuffle(typingWords.map((w, i) => i), rng).slice(0, 20);
        const s = {
          queue, round: 0, pos: 0, streak: 0, right: 0, wrong: 0, options: [],
          score: 0, over: false, msg: '開始！揀啱下一個字母啦',
        };
        s.options = typingOptions(s, rng);
        return s;
      },
      view(s) {
        if (s.over) {
          return {
            type: 'choices',
            prompt: '打完 20 個詞啦！撳啱 ' + s.right + ' 個字母，撳錯 ' + s.wrong + ' 次，總分 ' + s.score,
            options: [{ label: '再玩一次', act: 'restart' }],
          };
        }
        const [word, zh, emoji] = typingWords[s.queue[s.round]];
        const typed = word.slice(0, s.pos).toUpperCase();
        const blanks = '_'.repeat(word.length - s.pos);
        return {
          type: 'choices',
          prompt: '第 ' + (s.round + 1) + ' / 20 詞　' + emoji + ' ' + zh + '：' +
            word.toUpperCase().split('').join(' ') + '　已打：' + typed + blanks + '　下一個字母係？',
          options: s.options.map((ch) => ({ label: ch.toUpperCase(), act: 'l:' + ch })),
          extra: '連擊：' + s.streak + '　撳啱 ' + s.right + '　撳錯 ' + s.wrong,
        };
      },
      actions(s) {
        if (s.over) return restart();
        return s.options.map((ch) => ({ id: 'l:' + ch, label: '字母 ' + ch.toUpperCase() }));
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        if (s.over || typeof a !== 'string' || !a.startsWith('l:')) return s;
        const ch = a.slice(2);
        const [word, zh] = typingWords[s.queue[s.round]];
        if (ch !== word[s.pos]) {
          s.wrong++; s.streak = 0; s.score = Math.max(0, s.score - 5);
          s.msg = '唔係呢個字母，扣 5 分，再睇清楚個詞啦';
          return s;
        }
        s.right++; s.streak++; s.pos++;
        s.score += 20 + Math.min(20, s.streak * 2);
        if (s.pos < word.length) {
          s.options = typingOptions(s, rng);
          s.msg = '啱啦！連擊 ' + s.streak + '，繼續下一個字母';
          return s;
        }
        s.score += 50;
        s.round++; s.pos = 0;
        if (s.round >= 20) {
          s.over = true; s.options = [];
          s.msg = '打完 20 個詞！撳啱 ' + s.right + ' 個字母，總分 ' + s.score;
        } else {
          s.options = typingOptions(s, rng);
          s.msg = '完成「' + word.toUpperCase() + '」（' + zh + '）+50 分！下一個詞嚟啦';
        }
        return s;
      },
    },

    {
      slug: 'reaction', title: '反應測試', cat: '反應', icon: '⚡',
      desc: '等綠燈一著即刻撳，太早撳會犯規，5 回合計平均反應。',
      help: '紅燈嗰陣忍住唔好撳，綠燈一著就即刻撳空白鍵或者「撳！」掣。太早撳當犯規，嗰回合以 1000 毫秒計。共 5 回合，反應越快分越高，最後會計平均時間。',
      autoTick: 200,
      init(rng) {
        rng = safeRng(rng);
        return {
          phase: 'wait', timer: 5 + ri(rng, 10), elapsed: 0, round: 1,
          times: [], fouls: 0, score: 0, over: false,
          msg: '第 1 回合：紅燈，忍住……等綠燈先撳',
        };
      },
      view(s) {
        const conf = {
          wait: { t: '🔴', c: '#e53935', label: '紅燈，唔好撳住' },
          ready: { t: '🟢', c: '#43a047', label: '綠燈！快撳！' },
          done: { t: '🏁', c: '#fdd835', label: '完成' },
        }[s.phase] || { t: '🔴', c: '#e53935', label: '' };
        const record = s.times.length
          ? '紀錄：' + s.times.map((t) => t + '毫秒').join('、')
          : '未有紀錄';
        return {
          type: 'entities', w: 480, h: 320, bg: '#263238',
          items: [
            { x: 240, y: 140, r: 72, t: conf.t, c: conf.c, shape: 'circle' },
            { x: 240, y: 262, r: 10, t: conf.label, c: '#ffffff', shape: 'circle' },
          ],
          extra: '第 ' + Math.min(s.round, 5) + ' / 5 回合　' + record + '　犯規：' + s.fouls + ' 次',
        };
      },
      actions(s) {
        if (s.over) return restart();
        return [
          { id: 'tick', label: '推進' },
          { id: 'space', label: '撳！' },
        ];
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        if (s.over) return s;
        const nextRound = (note) => {
          if (s.round >= 5) {
            const avg = Math.round(s.times.reduce((x, y) => x + y, 0) / s.times.length);
            s.phase = 'done'; s.over = true;
            s.msg = note + ' 5 回合完成，平均反應 ' + avg + ' 毫秒，總分 ' + s.score;
          } else {
            s.round++;
            s.phase = 'wait'; s.timer = 5 + ri(rng, 10); s.elapsed = 0;
            s.msg = note + ' 第 ' + s.round + ' 回合：紅燈，忍住……';
          }
        };
        if (a === 'tick') {
          if (s.phase === 'wait') {
            s.timer--;
            if (s.timer <= 0) { s.phase = 'ready'; s.elapsed = 0; s.msg = '綠燈！快啲撳！'; }
          } else if (s.phase === 'ready') {
            s.elapsed++;
            if (s.elapsed > 25) {
              s.times.push(1000);
              nextRound('太慢啦，呢回合以 1000 毫秒計。');
            }
          }
          return s;
        }
        if (a === 'space' || a === 'fire') {
          if (s.phase === 'wait') {
            s.fouls++; s.times.push(1000);
            nextRound('太早撳，犯規！呢回合以 1000 毫秒計。');
          } else if (s.phase === 'ready') {
            const ms = Math.max(200, s.elapsed * 200);
            s.times.push(ms);
            s.score += Math.max(0, 1100 - ms);
            nextRound('反應 ' + ms + ' 毫秒！');
          }
          return s;
        }
        return s;
      },
    },

    {
      slug: 'tetris-blocks', title: '方塊疊疊', cat: '益智', icon: '🧱',
      desc: '移動同旋轉跌落嚟嘅方塊，砌滿一行就消除，堆到頂就完。',
      help: '左右鍵移動，上鍵旋轉，下鍵加速跌，空白鍵直落到底。砌滿一行會消除得分，一次消越多行分越高，消行升級。方塊堆到頂出唔到新方塊就完局。',
      autoTick: 350,
      init(rng) {
        rng = safeRng(rng);
        const s = {
          board: new Array(10 * 16).fill(0), cur: null, next: ri(rng, 7),
          lines: 0, level: 1, score: 0, over: false, msg: '開始！砌滿一行就消除',
        };
        tetSpawn(s, rng);
        return s;
      },
      view(s) {
        const cells = s.board.map((v) => v
          ? { t: tetEmoji[v - 1], bg: tetBg[v - 1] }
          : { t: '', bg: '#eceff1' });
        if (s.cur && !s.over) {
          let gy = s.cur.y;
          while (!tetHit(s.board, s.cur.pts, s.cur.x, gy + 1)) gy++;
          for (const [x, y] of s.cur.pts) {
            const cx = s.cur.x + x, cy = gy + y;
            if (cy >= 0 && cy < 16 && cx >= 0 && cx < 10 && !s.board[cy * 10 + cx]) {
              cells[cy * 10 + cx] = { t: '·', bg: '#cfd8dc', fg: '#78909c' };
            }
          }
          for (const [x, y] of s.cur.pts) {
            const cx = s.cur.x + x, cy = s.cur.y + y;
            if (cy >= 0 && cy < 16 && cx >= 0 && cx < 10) {
              cells[cy * 10 + cx] = { t: tetEmoji[s.cur.t], bg: tetBg[s.cur.t] };
            }
          }
        }
        return {
          type: 'grid', cols: 10, rows: 16, cells,
          extra: '第 ' + s.level + ' 級　消行：' + s.lines + '　下一個：' + tetEmoji[s.next],
        };
      },
      actions(s) {
        if (s.over) return restart();
        return [
          { id: 'left', label: '左移' }, { id: 'right', label: '右移' },
          { id: 'up', label: '旋轉' }, { id: 'down', label: '加速跌' },
          { id: 'space', label: '直落' }, { id: 'tick', label: '推進' },
        ];
      },
      act(s, a, rng) {
        rng = safeRng(rng);
        if (s.over || !s.cur) return s;
        const c = s.cur;
        if (a === 'left' && !tetHit(s.board, c.pts, c.x - 1, c.y)) c.x--;
        else if (a === 'right' && !tetHit(s.board, c.pts, c.x + 1, c.y)) c.x++;
        else if (a === 'up') {
          if (c.t !== 1) { // 正方形唔使旋轉
            const rotated = c.t === 0
              ? c.pts.map(([x, y]) => [3 - y, x])
              : c.pts.map(([x, y]) => [2 - y, x]);
            for (const kick of [0, -1, 1, -2, 2]) {
              if (!tetHit(s.board, rotated, c.x + kick, c.y)) {
                c.pts = rotated; c.x += kick; break;
              }
            }
          }
        } else if (a === 'down' || a === 'tick') {
          if (!tetHit(s.board, c.pts, c.x, c.y + 1)) {
            c.y++;
            if (a === 'down') s.score += 1;
          } else tetLock(s, rng);
        } else if (a === 'space' || a === 'fire') {
          let dist = 0;
          while (!tetHit(s.board, c.pts, c.x, c.y + 1)) { c.y++; dist++; }
          s.score += dist * 2;
          tetLock(s, rng);
        }
        return s;
      },
    }
  );

  // ---------- 連連看路徑（最多兩個拐彎，可繞出邊框） ----------
  function linkPath(s, from, to) {
    const W = 6, H = 5;
    const sx = from % W, sy = Math.floor(from / W);
    const tx = to % W, ty = Math.floor(to / W);
    const blocked = (x, y) => {
      if (x < -1 || y < -1 || x > W || y > H) return true;
      if (x === -1 || y === -1 || x === W || y === H) return false;
      if ((x === sx && y === sy) || (x === tx && y === ty)) return false;
      return Boolean(s.board[y * W + x]);
    };
    const seen = new Set();
    const queue = [{ x: sx, y: sy, dir: -1, turns: 0 }];
    while (queue.length) {
      const cur = queue.shift();
      const key = cur.x + ',' + cur.y + ',' + cur.dir + ',' + cur.turns;
      if (seen.has(key)) continue;
      seen.add(key);
      if (cur.x === tx && cur.y === ty && cur.dir !== -1) return true;
      const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let d = 0; d < 4; d++) {
        const turns = (cur.dir === -1 || cur.dir === d) ? cur.turns : cur.turns + 1;
        if (turns > 2) continue;
        const nx = cur.x + steps[d][0], ny = cur.y + steps[d][1];
        if (blocked(nx, ny)) continue;
        queue.push({ x: nx, y: ny, dir: d, turns });
      }
    }
    return false;
  }
  function linkFindPair(s) {
    for (let i = 0; i < s.board.length; i++) {
      if (!s.board[i]) continue;
      for (let j = i + 1; j < s.board.length; j++) {
        if (s.board[j] === s.board[i] && linkPath(s, i, j)) return [i, j];
      }
    }
    return null;
  }

  // ---------- 打字挑戰詞表同選項 ----------
  const typingWords = [
    ['apple', '蘋果', '🍎'], ['banana', '香蕉', '🍌'], ['cat', '貓', '🐱'],
    ['dog', '狗', '🐶'], ['egg', '雞蛋', '🥚'], ['fish', '魚', '🐟'],
    ['goat', '山羊', '🐐'], ['hat', '帽', '🎩'], ['ice', '冰', '🧊'],
    ['juice', '果汁', '🧃'], ['kite', '風箏', '🪁'], ['lion', '獅子', '🦁'],
    ['moon', '月亮', '🌙'], ['nose', '鼻', '👃'], ['orange', '橙', '🍊'],
    ['pig', '豬', '🐷'], ['queen', '皇后', '👑'], ['rabbit', '兔仔', '🐰'],
    ['sun', '太陽', '☀️'], ['tiger', '老虎', '🐯'], ['umbrella', '雨傘', '☂️'],
    ['wolf', '狼', '🐺'], ['box', '盒', '📦'], ['yellow', '黃色', '🟡'],
    ['zebra', '斑馬', '🦓'], ['book', '書', '📖'], ['cake', '蛋糕', '🍰'],
    ['door', '門', '🚪'], ['elephant', '大象', '🐘'], ['frog', '青蛙', '🐸'],
    ['grape', '提子', '🍇'], ['house', '屋', '🏠'], ['jump', '跳', '🤸'],
    ['lemon', '檸檬', '🍋'], ['monkey', '馬騮', '🐵'], ['ocean', '海洋', '🌊'],
    ['piano', '鋼琴', '🎹'], ['river', '河', '🏞️'], ['snake', '蛇', '🐍'],
    ['tree', '樹', '🌳'], ['water', '水', '💧'],
  ];
  function typingOptions(s, rng) {
    const word = typingWords[s.queue[s.round]][0];
    const correct = word[s.pos];
    const pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((ch) => ch !== correct);
    shuffle(pool, rng);
    return shuffle([correct, pool[0], pool[1], pool[2]], rng);
  }

  // ---------- 方塊疊疊形狀 ----------
  const tetShapes = [
    [[0, 1], [1, 1], [2, 1], [3, 1]], // 長條
    [[1, 0], [2, 0], [1, 1], [2, 1]], // 正方形
    [[1, 0], [0, 1], [1, 1], [2, 1]], // 丁字
    [[1, 0], [2, 0], [0, 1], [1, 1]], // 閃電一
    [[0, 0], [1, 0], [1, 1], [2, 1]], // 閃電二
    [[0, 0], [0, 1], [1, 1], [2, 1]], // 鉤一
    [[2, 0], [0, 1], [1, 1], [2, 1]], // 鉤二
  ];
  const tetEmoji = ['🟦', '🟨', '🟪', '🟩', '🟥', '🟧', '⬜'];
  const tetBg = ['#bbdefb', '#fff9c4', '#e1bee7', '#c8e6c9', '#ffcdd2', '#ffe0b2', '#eeeeee'];
  function tetHit(board, pts, ox, oy) {
    return pts.some(([x, y]) => {
      const cx = ox + x, cy = oy + y;
      return cx < 0 || cx >= 10 || cy >= 16 || (cy >= 0 && board[cy * 10 + cx] !== 0);
    });
  }
  function tetSpawn(s, rng) {
    const t = s.next;
    s.next = ri(rng, 7);
    s.cur = { t, x: 3, y: 0, pts: tetShapes[t].map((p) => p.slice()) };
    if (tetHit(s.board, s.cur.pts, s.cur.x, s.cur.y)) {
      s.over = true;
      s.msg = '堆到頂啦，遊戲完！消咗 ' + s.lines + ' 行，總分 ' + s.score;
    }
  }
  function tetLock(s, rng) {
    const c = s.cur;
    for (const [x, y] of c.pts) {
      const cx = c.x + x, cy = c.y + y;
      if (cy >= 0 && cy < 16 && cx >= 0 && cx < 10) s.board[cy * 10 + cx] = c.t + 1;
    }
    let cleared = 0;
    for (let y = 15; y >= 0; y--) {
      let full = true;
      for (let x = 0; x < 10; x++) if (!s.board[y * 10 + x]) { full = false; break; }
      if (full) {
        s.board.splice(y * 10, 10);
        s.board = new Array(10).fill(0).concat(s.board);
        cleared++; y++;
      }
    }
    if (cleared) {
      const gain = [0, 100, 300, 500, 800][cleared] * s.level;
      s.score += gain; s.lines += cleared;
      s.level = 1 + Math.floor(s.lines / 10);
      s.msg = '一次消 ' + cleared + ' 行，+' + gain + ' 分！';
    }
    tetSpawn(s, rng);
  }
})();
