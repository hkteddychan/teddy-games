// Teddy 小遊戲合集 Worker：50 款單機 + Bot API
const GAMES=[];
GAMES.push(
{
  slug: 'snake', title: '貪食蛇', cat: '經典', icon: '🐍',
  desc: '食蘋果變長，唔好撞牆或者咬到自己。',
  help: '方向鍵或按鈕轉向，蛇會自動前進；食到蘋果得 10 分。',
  autoTick: 220,
  init(rng) {
    const s = { w: 14, h: 14, snake: [{x:7,y:7},{x:6,y:7},{x:5,y:7}], dir: {x:1,y:0}, food: {x:10,y:7}, score: 0, over: false, msg: '開始！食蘋果啦。' };
    let ok = false;
    while (!ok) {
      s.food = { x: Math.floor(rng() * s.w), y: Math.floor(rng() * s.h) };
      ok = !s.snake.some(p => p.x === s.food.x && p.y === s.food.y);
    }
    return s;
  },
  view(s) {
    const cells = [];
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      let t = '', bg = (x + y) % 2 ? '#1e3a2f' : '#234636';
      if (x === s.food.x && y === s.food.y) t = '🍎';
      const i = s.snake.findIndex(p => p.x === x && p.y === y);
      if (i === 0) { t = '🐍'; bg = '#3f9e4d'; }
      else if (i > 0) { t = '●'; bg = '#57c465'; }
      cells.push({ t: t, bg: bg, fg: '#14532d' });
    }
    return { type: 'grid', cols: s.w, rows: s.h, cells: cells, extra: '長度：' + s.snake.length + '　分數：' + s.score };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{id:'up',label:'上'},{id:'down',label:'下'},{id:'left',label:'左'},{id:'right',label:'右'},{id:'tick',label:'推進'}];
  },
  act(s, a, rng) {
    if (s.over) return s;
    const dirs = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
    if (dirs[a]) {
      const d = dirs[a];
      if (!(d.x === -s.dir.x && d.y === -s.dir.y)) s.dir = d;
      return s;
    }
    if (a !== 'tick') return s;
    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };
    const eating = head.x === s.food.x && head.y === s.food.y;
    const body = eating ? s.snake : s.snake.slice(0, -1);
    if (head.x < 0 || head.y < 0 || head.x >= s.w || head.y >= s.h || body.some(p => p.x === head.x && p.y === head.y)) {
      s.over = true; s.msg = '撞到啦！遊戲結束，得分 ' + s.score + '。';
      return s;
    }
    s.snake.unshift(head);
    if (eating) {
      s.score += 10; s.msg = '食到蘋果！+10 分';
      if (s.snake.length >= s.w * s.h) { s.over = true; s.msg = '填滿成個場，你贏晒！'; return s; }
      let ok = false;
      while (!ok) {
        s.food = { x: Math.floor(rng() * s.w), y: Math.floor(rng() * s.h) };
        ok = !s.snake.some(p => p.x === s.food.x && p.y === s.food.y);
      }
    } else {
      s.snake.pop();
    }
    return s;
  }
},
{
  slug: 'breakout', title: '打磚塊', cat: '經典', icon: '🧱',
  desc: '用擋板彈波打爛所有磚塊，唔好漏波。',
  help: '左右鍵移動擋板，波會自動彈；打爛磚塊得 10 分，有 3 條命。',
  autoTick: 120,
  init(rng) {
    const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71'];
    const bricks = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      bricks.push({ x: 24 + c * 74, y: 36 + r * 26, w: 66, h: 18, alive: true, c: colors[r] });
    }
    return { paddle: 200, ball: { x: 240, y: 250, vx: rng() < 0.5 ? -4 : 4, vy: -5 },
      bricks: bricks, lives: 3, score: 0, over: false, msg: '開始！打爛所有磚塊。' };
  },
  view(s) {
    const items = [];
    s.bricks.forEach(b => { if (b.alive) items.push({ x: b.x, y: b.y, w: b.w, h: b.h, shape: 'rect', anchor: 'tl', c: b.c }); });
    items.push({ x: s.paddle, y: 296, w: 80, h: 12, shape: 'rect', anchor: 'tl', c: '#ecf0f1' });
    items.push({ x: s.ball.x, y: s.ball.y, r: 8, shape: 'circle', c: '#ffffff' });
    return { type: 'entities', w: 480, h: 320, bg: '#17202a', items: items,
      extra: '命：' + '❤️'.repeat(Math.max(0, s.lives)) + '　剩低磚塊：' + s.bricks.filter(b => b.alive).length };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{id:'left',label:'左移'},{id:'right',label:'右移'},{id:'tick',label:'推進'}];
  },
  act(s, a, rng) {
    if (s.over) return s;
    if (a === 'left') { s.paddle = Math.max(0, s.paddle - 40); return s; }
    if (a === 'right') { s.paddle = Math.min(400, s.paddle + 40); return s; }
    if (a !== 'tick') return s;
    const b = s.ball;
    b.x += b.vx; b.y += b.vy;
    if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); }
    if (b.x > 472) { b.x = 472; b.vx = -Math.abs(b.vx); }
    if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }
    if (b.vy > 0 && b.y + 8 >= 296 && b.y < 312 && b.x >= s.paddle - 6 && b.x <= s.paddle + 86) {
      const off = (b.x - (s.paddle + 40)) / 40;
      b.vx = Math.max(-6, Math.min(6, off * 6));
      if (Math.abs(b.vx) < 1.5) b.vx = b.vx < 0 ? -1.5 : 1.5;
      b.vy = -Math.abs(b.vy);
      b.y = 287;
    }
    for (const br of s.bricks) {
      if (!br.alive) continue;
      if (b.x + 8 > br.x && b.x - 8 < br.x + br.w && b.y + 8 > br.y && b.y - 8 < br.y + br.h) {
        br.alive = false; s.score += 10; s.msg = '打爛一塊磚！+10 分';
        b.vy = -b.vy;
        break;
      }
    }
    if (s.bricks.every(br => !br.alive)) {
      s.over = true; s.score += s.lives * 50;
      s.msg = '全部磚塊打爛晒，你贏啦！得分 ' + s.score + '。';
      return s;
    }
    if (b.y > 328) {
      s.lives -= 1;
      if (s.lives <= 0) { s.over = true; s.msg = '漏波！遊戲結束，得分 ' + s.score + '。'; }
      else {
        s.msg = '漏波！剩低 ' + s.lives + ' 條命。';
        s.paddle = 200;
        s.ball = { x: 240, y: 250, vx: rng() < 0.5 ? -4 : 4, vy: -5 };
      }
    }
    return s;
  }
},
{
  slug: 'pong', title: '乒乓對戰', cat: '對戰', icon: '🏓',
  desc: '同電腦對打乒乓，先到 5 分勝出。',
  help: '上下鍵移動左邊擋板，波會自動飛；先攞到 5 分就贏。',
  autoTick: 100,
  init(rng) {
    return { py: 130, cy: 130, ball: { x: 240, y: 160, vx: rng() < 0.5 ? -5 : 5, vy: 3 },
      ps: 0, cs: 0, score: 0, over: false, msg: '開始！先到 5 分勝。' };
  },
  view(s) {
    return { type: 'entities', w: 480, h: 320, bg: '#123524', items: [
      { x: 238, y: 0, w: 4, h: 320, shape: 'rect', anchor: 'tl', c: '#ffffff55' },
      { x: 16, y: s.py, w: 12, h: 70, shape: 'rect', anchor: 'tl', c: '#f9e79f' },
      { x: 452, y: s.cy, w: 12, h: 70, shape: 'rect', anchor: 'tl', c: '#f1948a' },
      { x: s.ball.x, y: s.ball.y, r: 8, shape: 'circle', c: '#ffffff' }
    ], extra: '你 ' + s.ps + ' ： ' + s.cs + ' 電腦（先到 5 分）' };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{id:'up',label:'上移'},{id:'down',label:'下移'},{id:'tick',label:'推進'}];
  },
  act(s, a, rng) {
    if (s.over) return s;
    if (a === 'up') { s.py = Math.max(0, s.py - 34); return s; }
    if (a === 'down') { s.py = Math.min(250, s.py + 34); return s; }
    if (a !== 'tick') return s;
    const b = s.ball;
    const target = b.y - 35;
    if (s.cy < target) s.cy = Math.min(250, s.cy + 3.4);
    else if (s.cy > target) s.cy = Math.max(0, s.cy - 3.4);
    b.x += b.vx; b.y += b.vy;
    if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }
    if (b.y > 312) { b.y = 312; b.vy = -Math.abs(b.vy); }
    if (b.vx < 0 && b.x - 8 <= 28 && b.x > 10 && b.y >= s.py - 6 && b.y <= s.py + 76) {
      b.x = 36; b.vx = Math.abs(b.vx) + 0.15;
      b.vy = Math.max(-6, Math.min(6, (b.y - (s.py + 35)) / 7));
      if (Math.abs(b.vy) < 1) b.vy = b.vy < 0 ? -1 : 1;
    }
    if (b.vx > 0 && b.x + 8 >= 452 && b.x < 470 && b.y >= s.cy - 6 && b.y <= s.cy + 76) {
      b.x = 444; b.vx = -(Math.abs(b.vx) + 0.15);
      b.vy = Math.max(-6, Math.min(6, (b.y - (s.cy + 35)) / 7));
      if (Math.abs(b.vy) < 1) b.vy = b.vy < 0 ? -1 : 1;
    }
    if (b.x < -10 || b.x > 490) {
      if (b.x < -10) { s.cs += 1; s.msg = '電腦得分！'; }
      else { s.ps += 1; s.score = s.ps * 100; s.msg = '你得分！'; }
      if (s.ps >= 5 || s.cs >= 5) {
        s.over = true;
        s.msg = s.ps >= 5 ? '你贏啦！比數 ' + s.ps + '：' + s.cs : '電腦贏咗，比數 ' + s.ps + '：' + s.cs;
        return s;
      }
      s.ball = { x: 240, y: 160, vx: b.x < 0 ? 5 : -5, vy: rng() < 0.5 ? -3 : 3 };
    }
    return s;
  }
},
{
  slug: 'flappy', title: '飛鳥過柱', cat: '反應', icon: '🐤',
  desc: '拍翼飛過一支支柱，唔好撞到。',
  help: '撳空白鍵拍翼上升，唔撳就會跌；穿過一支柱得 1 分。',
  autoTick: 140,
  init(rng) {
    const pipes = [];
    for (let i = 0; i < 3; i++) pipes.push({ x: 340 + i * 190, gapY: 90 + Math.floor(rng() * 140), passed: false });
    return { y: 160, vy: 0, pipes: pipes, score: 0, over: false, msg: '開始！撳空白鍵拍翼。' };
  },
  view(s) {
    const items = [];
    s.pipes.forEach(p => {
      items.push({ x: p.x, y: 0, w: 56, h: Math.max(0, p.gapY - 52), shape: 'rect', anchor: 'tl', c: '#27ae60' });
      items.push({ x: p.x, y: p.gapY + 52, w: 56, h: Math.max(0, 320 - (p.gapY + 52)), shape: 'rect', anchor: 'tl', c: '#27ae60' });
    });
    items.push({ x: 80, y: s.y, r: 15, t: '🐤', shape: 'circle', c: '#f7dc6f' });
    return { type: 'entities', w: 480, h: 320, bg: '#aed6f1', items: items, extra: '穿柱分數：' + s.score };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{id:'space',label:'拍翼'},{id:'tick',label:'推進'}];
  },
  act(s, a, rng) {
    if (s.over) return s;
    if (a === 'space' || a === 'fire') { s.vy = -7.5; return s; }
    if (a !== 'tick') return s;
    s.vy = Math.min(9, s.vy + 1.6);
    s.y += s.vy;
    s.pipes.forEach(p => { p.x -= 5; });
    s.pipes.forEach(p => {
      if (!p.passed && p.x + 56 < 65) { p.passed = true; s.score += 1; s.msg = '穿過一支柱！分數 ' + s.score; }
    });
    if (s.pipes.length && s.pipes[0].x < -70) {
      s.pipes.shift();
      const lastX = s.pipes.length ? s.pipes[s.pipes.length - 1].x : 480;
      s.pipes.push({ x: lastX + 190, gapY: 90 + Math.floor(rng() * 140), passed: false });
    }
    let hit = s.y < 14 || s.y > 306;
    s.pipes.forEach(p => {
      if (80 + 13 > p.x && 80 - 13 < p.x + 56 && (s.y - 13 < p.gapY - 52 || s.y + 13 > p.gapY + 52)) hit = true;
    });
    if (hit) { s.over = true; s.msg = '撞到啦！穿過 ' + s.score + ' 支柱。'; }
    return s;
  }
},
{
  slug: 'minesweeper', title: '掃雷', cat: '益智', icon: '💣',
  desc: '用數字提示推斷地雷位置，揭開所有安全格。',
  help: '撳格揭開，數字係周圍地雷數目；切換旗模式可以插旗標記地雷。踩中地雷就輸。',
  init(rng) {
    const cells = [];
    for (let i = 0; i < 81; i++) cells.push({ mine: false, rev: false, flag: false, n: 0 });
    const idx = cells.map((c, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    idx.slice(0, 10).forEach(i => { cells[i].mine = true; });
    cells.forEach((c, i) => {
      const x = i % 9, y = Math.floor(i / 9);
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && nx < 9 && ny >= 0 && ny < 9 && cells[ny * 9 + nx].mine) n++;
      }
      c.n = n;
    });
    return { cells: cells, flagMode: false, revealed: 0, score: 0, over: false, msg: '開始！9×9 棋盤有 10 個地雷。' };
  },
  view(s) {
    const numColors = ['', '#2471a3', '#229954', '#c0392b', '#6c3483', '#b7950b', '#148f77', '#2c3e50', '#7d6608'];
    const cells = s.cells.map((c, i) => {
      if (c.rev && c.mine) return { t: '💣', bg: '#e74c3c', act: 'c' + i };
      if (c.rev) return { t: c.n ? String(c.n) : '', bg: '#e8e2d4', fg: numColors[c.n], act: 'c' + i };
      if (c.flag) return { t: '🚩', bg: '#95a5a6', act: 'c' + i };
      return { t: '', bg: '#7f8c8d', act: 'c' + i };
    });
    return { type: 'grid', cols: 9, rows: 9, cells: cells,
      extra: (s.flagMode ? '🚩 旗模式：撳格插旗／拔旗' : '⛏️ 挖掘模式：撳格揭開') + '　已揭開 ' + s.revealed + '／71' };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{ id: 'flag', label: s.flagMode ? '切換去挖掘模式' : '切換去旗模式' }];
  },
  act(s, a, rng) {
    if (s.over) return s;
    if (a === 'flag') {
      s.flagMode = !s.flagMode;
      s.msg = s.flagMode ? '旗模式：撳格插旗。' : '挖掘模式：撳格揭開。';
      return s;
    }
    const m = /^c(\d+)$/.exec(a || '');
    if (!m) return s;
    const start = Number(m[1]);
    if (start < 0 || start >= 81) return s;
    const cell = s.cells[start];
    if (s.flagMode) {
      if (!cell.rev) { cell.flag = !cell.flag; s.msg = cell.flag ? '插咗旗。' : '拔咗旗。'; }
      return s;
    }
    if (cell.rev || cell.flag) return s;
    if (cell.mine) {
      cell.rev = true;
      s.cells.forEach(c => { if (c.mine) c.rev = true; });
      s.over = true; s.msg = '踩中地雷！遊戲結束，得分 ' + s.score + '。';
      return s;
    }
    const stack = [start];
    while (stack.length) {
      const i = stack.pop();
      const c = s.cells[i];
      if (c.rev || c.flag || c.mine) continue;
      c.rev = true; s.revealed += 1;
      if (c.n === 0) {
        const x = i % 9, y = Math.floor(i / 9);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < 9 && ny >= 0 && ny < 9) stack.push(ny * 9 + nx);
        }
      }
    }
    s.score = s.revealed * 10;
    if (s.revealed >= 71) {
      s.over = true; s.score += 200;
      s.msg = '掃雷成功！所有安全格揭晒，得分 ' + s.score + '。';
    } else {
      s.msg = '安全！已揭開 ' + s.revealed + ' 格。';
    }
    return s;
  }
},
{
  slug: 'memory-match', title: '記憶配對', cat: '益智', icon: '🃏',
  desc: '翻牌記住位置，配對晒八對圖案。',
  help: '撳牌翻開，一次翻兩張；一樣就配對成功，步數越少分越高。',
  init(rng) {
    const faces = ['🍎','🍌','🍇','🍓','🐶','🐱','🚗','⚽'];
    const deck = faces.concat(faces);
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
    return { cards: deck.map(v => ({ v: v, up: false, done: false })),
      first: -1, pending: [], steps: 0, matched: 0, score: 0, over: false, msg: '開始！翻兩張牌試下。' };
  },
  view(s) {
    const cells = s.cards.map((c, i) => {
      if (c.done) return { t: c.v, bg: '#abebc6', act: 'c' + i };
      if (c.up) return { t: c.v, bg: '#fdebd0', act: 'c' + i };
      return { t: '❓', bg: '#5d6d7e', act: 'c' + i };
    });
    return { type: 'grid', cols: 4, rows: 4, cells: cells,
      extra: '步數：' + s.steps + '　已配對：' + s.matched + '／8' };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{ id: 'flip', label: '隨機翻一張' }];
  },
  act(s, a, rng) {
    if (s.over) return s;
    let i = -1;
    if (a === 'flip') {
      const hidden = s.cards.map((c, k) => (!c.up && !c.done) ? k : -1).filter(k => k >= 0);
      if (!hidden.length) return s;
      i = hidden[Math.floor(rng() * hidden.length)];
    } else {
      const m = /^c(\d+)$/.exec(a || '');
      if (!m) return s;
      i = Number(m[1]);
    }
    if (i < 0 || i >= 16) return s;
    if (s.pending.length === 2) {
      s.pending.forEach(k => { s.cards[k].up = false; });
      s.pending = [];
    }
    const card = s.cards[i];
    if (card.up || card.done) return s;
    card.up = true;
    if (s.first === -1) { s.first = i; s.msg = '再翻多一張。'; return s; }
    const first = s.first;
    s.first = -1; s.steps += 1;
    if (s.cards[first].v === card.v) {
      s.cards[first].done = true; card.done = true;
      s.matched += 1; s.score += 100;
      s.msg = '配對成功！已配對 ' + s.matched + ' 對。';
      if (s.matched >= 8) {
        s.over = true;
        s.score += Math.max(0, 400 - s.steps * 20);
        s.msg = '全部配對晒！用咗 ' + s.steps + ' 步，得分 ' + s.score + '。';
      }
    } else {
      s.pending = [first, i];
      s.score = Math.max(0, s.score - 5);
      s.msg = '唔一樣，記住位置再試。';
    }
    return s;
  }
},
{
  slug: 'game-2048', title: '2048', cat: '益智', icon: '🔢',
  desc: '滑動合併相同數字，砌出 2048。',
  help: '方向鍵滑動所有方塊，相同數字相撞會合併加分；砌到 2048 就贏，無路可走就完。',
  init(rng) {
    const s = { board: new Array(16).fill(0), score: 0, over: false, msg: '開始！合併數字啦。' };
    for (let n = 0; n < 2; n++) {
      const empty = s.board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
      s.board[empty[Math.floor(rng() * empty.length)]] = rng() < 0.9 ? 2 : 4;
    }
    return s;
  },
  view(s) {
    const colors = { 0:'#cdc1b4', 2:'#eee4da', 4:'#ede0c8', 8:'#f2b179', 16:'#f59563', 32:'#f67c5f',
      64:'#f65e3b', 128:'#edcf72', 256:'#edcc61', 512:'#edc850', 1024:'#edc53f', 2048:'#edc22e' };
    const cells = s.board.map(v => ({
      t: v ? String(v) : '', bg: colors[v] || '#3c3a32', fg: v <= 4 ? '#776e65' : '#ffffff'
    }));
    return { type: 'grid', cols: 4, rows: 4, cells: cells, extra: '分數：' + s.score };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    return [{id:'up',label:'上'},{id:'down',label:'下'},{id:'left',label:'左'},{id:'right',label:'右'}];
  },
  act(s, a, rng) {
    if (s.over) return s;
    const lines = [];
    if (a === 'left' || a === 'right') {
      for (let r = 0; r < 4; r++) {
        const line = [r*4, r*4+1, r*4+2, r*4+3];
        lines.push(a === 'left' ? line : line.reverse());
      }
    } else if (a === 'up' || a === 'down') {
      for (let c = 0; c < 4; c++) {
        const line = [c, c+4, c+8, c+12];
        lines.push(a === 'up' ? line : line.reverse());
      }
    } else return s;
    const before = s.board.join(',');
    lines.forEach(line => {
      const vals = line.map(i => s.board[i]).filter(v => v !== 0);
      const out = [];
      for (let i = 0; i < vals.length; i++) {
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
          out.push(vals[i] * 2); s.score += vals[i] * 2; i++;
        } else out.push(vals[i]);
      }
      while (out.length < 4) out.push(0);
      line.forEach((idx, k) => { s.board[idx] = out[k]; });
    });
    if (s.board.join(',') === before) { s.msg = '呢個方向郁唔到，試下其他方向。'; return s; }
    if (s.board.some(v => v >= 2048)) {
      s.over = true; s.msg = '砌到 2048，你贏啦！得分 ' + s.score + '。';
      return s;
    }
    const empty = s.board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
    if (empty.length) s.board[empty[Math.floor(rng() * empty.length)]] = rng() < 0.9 ? 2 : 4;
    let canMove = s.board.some(v => v === 0);
    for (let r = 0; r < 4 && !canMove; r++) for (let c = 0; c < 4; c++) {
      const v = s.board[r * 4 + c];
      if ((c < 3 && s.board[r * 4 + c + 1] === v) || (r < 3 && s.board[(r + 1) * 4 + c] === v)) canMove = true;
    }
    if (!canMove) { s.over = true; s.msg = '無路可走，遊戲結束，得分 ' + s.score + '。'; }
    else s.msg = '繼續合併！';
    return s;
  }
},
{
  slug: 'sudoku', title: '數獨', cat: '益智', icon: '🧩',
  desc: '喺 9×9 格填數字，每行每列每宮都唔重複。',
  help: '先撳一個空格選格，再撳數字填入；填啱加 10 分，填錯扣 20 分，填晒就贏。',
  init(rng) {
    const solution = [
      5,3,4,6,7,8,9,1,2, 6,7,2,1,9,5,3,4,8, 1,9,8,3,4,2,5,6,7,
      8,5,9,7,6,1,4,2,3, 4,2,6,8,5,3,7,9,1, 7,1,3,9,2,4,8,5,6,
      9,6,1,5,3,7,2,8,4, 2,8,7,4,1,9,6,3,5, 3,4,5,2,8,6,1,7,9
    ];
    const idx = solution.map((v, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    const blank = {};
    idx.slice(0, 36).forEach(i => { blank[i] = true; });
    const board = solution.map((v, i) => blank[i] ? 0 : v);
    const given = solution.map((v, i) => !blank[i]);
    return { board: board, given: given, solution: solution, sel: -1, mistakes: 0,
      score: 100, over: false, msg: '開始！先撳一個空格。' };
  },
  view(s) {
    const cells = s.board.map((v, i) => {
      let bg = '#ffffff';
      if (s.given[i]) bg = '#dfe6e9';
      else if (v) bg = '#d5f5e3';
      if (i === s.sel) bg = '#f9e79f';
      return { t: v ? String(v) : '', bg: bg, fg: s.given[i] ? '#2d3436' : '#1e8449', act: 'c' + i };
    });
    const left = s.board.filter(v => v === 0).length;
    return { type: 'grid', cols: 9, rows: 9, cells: cells,
      extra: '剩低空格：' + left + '　填錯次數：' + s.mistakes + (s.sel >= 0 ? '　已選格，請撳數字' : '　請先撳空格選格') };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    const acts = [];
    for (let d = 1; d <= 9; d++) acts.push({ id: 'd' + d, label: '填 ' + d });
    return acts;
  },
  act(s, a, rng) {
    if (s.over) return s;
    const cm = /^c(\d+)$/.exec(a || '');
    if (cm) {
      const i = Number(cm[1]);
      if (i < 0 || i >= 81) return s;
      if (s.given[i] || s.board[i]) { s.msg = '呢格已經有數字，揀空格啦。'; s.sel = -1; }
      else { s.sel = i; s.msg = '已選格，撳數字填入。'; }
      return s;
    }
    const dm = /^d([1-9])$/.exec(a || '');
    if (!dm) return s;
    if (s.sel < 0 || s.board[s.sel]) { s.msg = '請先撳一個空格選格。'; return s; }
    const d = Number(dm[1]);
    if (d === s.solution[s.sel]) {
      s.board[s.sel] = d; s.sel = -1; s.score += 10;
      if (s.board.every(v => v !== 0)) {
        s.over = true; s.score += 200;
        s.msg = '數獨完成，你贏啦！填錯 ' + s.mistakes + ' 次，得分 ' + s.score + '。';
      } else s.msg = '填啱！+10 分，繼續。';
    } else {
      s.mistakes += 1; s.score = Math.max(0, s.score - 20);
      s.msg = '填錯咗，扣 20 分，再諗下。';
    }
    return s;
  }
},
{
  slug: 'hangman', title: '吊死鬼猜字', cat: '文字', icon: '🔤',
  desc: '逐個字母估英文生字，錯六次就輸。',
  help: '撳字母估字，估啱會顯示出嚟；估錯六次遊戲結束。',
  init(rng) {
    const words = ['APPLE','BANANA','ORANGE','SCHOOL','FRIEND','GARDEN','WINDOW','BRIDGE','CASTLE','DRAGON',
      'ELEPHANT','FLOWER','GUITAR','HARBOR','ISLAND','JUNGLE','KITCHEN','LANTERN','MOUNTAIN','NOTEBOOK',
      'OCEAN','PENGUIN','RAINBOW','SUNSHINE','TREASURE','UMBRELLA','VILLAGE','WATERFALL','YELLOW','ZEBRA'];
    const word = words[Math.floor(rng() * words.length)];
    return { word: word, guessed: [], wrong: 0, score: 0, over: false, msg: '開始！估下係咩英文生字。' };
  },
  view(s) {
    const shown = s.word.split('').map(ch => s.guessed.indexOf(ch) >= 0 ? ch : '_').join(' ');
    const stages = ['🙂','😐','😟','😨','😱','🥴','💀'];
    const options = [];
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i);
      if (s.guessed.indexOf(ch) < 0) options.push({ label: ch, act: 'L_' + ch });
    }
    return { type: 'choices',
      prompt: stages[Math.min(6, s.wrong)] + '　' + shown + '　（錯 ' + s.wrong + '／6 次）',
      options: s.over ? [] : options,
      extra: '已估字母：' + (s.guessed.join(' ') || '未有') };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    const acts = [];
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i);
      if (s.guessed.indexOf(ch) < 0) acts.push({ id: 'L_' + ch, label: ch });
    }
    return acts.length ? acts : [{ id: 'restart', label: '再玩一次' }];
  },
  act(s, a, rng) {
    if (s.over) return s;
    const m = /^L_([A-Z])$/.exec(a || '');
    if (!m) return s;
    const ch = m[1];
    if (s.guessed.indexOf(ch) >= 0) return s;
    s.guessed.push(ch);
    if (s.word.indexOf(ch) >= 0) {
      const count = s.word.split('').filter(c => c === ch).length;
      s.score += count * 10;
      s.msg = '估啱字母 ' + ch + '！';
      if (s.word.split('').every(c => s.guessed.indexOf(c) >= 0)) {
        s.over = true; s.score += (6 - s.wrong) * 20;
        s.msg = '估中晒！生字係 ' + s.word + '，得分 ' + s.score + '。';
      }
    } else {
      s.wrong += 1;
      s.msg = '無字母 ' + ch + '，錯咗 ' + s.wrong + ' 次。';
      if (s.wrong >= 6) {
        s.over = true;
        s.msg = '錯足六次，遊戲結束。生字係 ' + s.word + '。';
      }
    }
    return s;
  }
},
{
  slug: 'mastermind', title: '猜密碼', cat: '益智', icon: '🎨',
  desc: '十次之內估中四位顏色密碼。',
  help: '逐個撳顏色湊夠四位就會提交；⚫ 代表顏色位置都啱，⚪ 代表顏色啱但位置錯。',
  init(rng) {
    const code = [];
    for (let i = 0; i < 4; i++) code.push(Math.floor(rng() * 6));
    return { code: code, current: [], history: [], score: 0, over: false,
      msg: '開始！撳四種顏色估密碼（可以重複）。' };
  },
  view(s) {
    const dots = ['🔴','🟠','🟡','🟢','🔵','🟣'];
    const lines = s.history.map((h, i) =>
      '第 ' + (i + 1) + ' 次：' + h.guess.map(c => dots[c]).join('') +
      '　' + '⚫'.repeat(h.black) + '⚪'.repeat(h.white) + (h.black + h.white === 0 ? '全錯' : ''));
    const cur = [0,1,2,3].map(i => i < s.current.length ? dots[s.current[i]] : '⬜').join('');
    const options = dots.map((d, i) => ({ label: d, act: 'col' + i }));
    if (s.current.length) options.push({ label: '⌫ 刪走一個', act: 'back' });
    return { type: 'choices',
      prompt: (lines.length ? lines.join('\n') + '\n' : '') + '而家揀緊：' + cur + '　（第 ' + (s.history.length + 1) + '／10 次）',
      options: s.over ? [] : options,
      extra: '⚫ 顏色位置都啱　⚪ 顏色啱位置錯' };
  },
  actions(s) {
    if (s.over) return [{ id: 'restart', label: '再玩一次' }];
    const dots = ['🔴','🟠','🟡','🟢','🔵','🟣'];
    const acts = dots.map((d, i) => ({ id: 'col' + i, label: d }));
    if (s.current.length) acts.push({ id: 'back', label: '刪走一個' });
    return acts;
  },
  act(s, a, rng) {
    if (s.over) return s;
    if (a === 'back') { s.current.pop(); s.msg = '刪走咗一個。'; return s; }
    const m = /^col([0-5])$/.exec(a || '');
    if (!m) return s;
    s.current.push(Number(m[1]));
    if (s.current.length < 4) { s.msg = '揀咗 ' + s.current.length + '／4 位。'; return s; }
    const guess = s.current.slice();
    s.current = [];
    let black = 0;
    const codeCount = [0,0,0,0,0,0], guessCount = [0,0,0,0,0,0];
    for (let i = 0; i < 4; i++) {
      if (guess[i] === s.code[i]) black++;
      codeCount[s.code[i]]++; guessCount[guess[i]]++;
    }
    let matched = 0;
    for (let c = 0; c < 6; c++) matched += Math.min(codeCount[c], guessCount[c]);
    const white = matched - black;
    s.history.push({ guess: guess, black: black, white: white });
    s.score += black * 10 + white * 5;
    const dots = ['🔴','🟠','🟡','🟢','🔵','🟣'];
    if (black === 4) {
      s.over = true;
      s.score += (11 - s.history.length) * 50;
      s.msg = '估中密碼 ' + s.code.map(c => dots[c]).join('') + '！用咗 ' + s.history.length + ' 次，得分 ' + s.score + '。';
    } else if (s.history.length >= 10) {
      s.over = true;
      s.msg = '十次都估唔中，密碼係 ' + s.code.map(c => dots[c]).join('') + '。';
    } else {
      s.msg = '⚫ ' + black + ' 個全啱，⚪ ' + white + ' 個顏色啱位置錯。剩低 ' + (10 - s.history.length) + ' 次。';
    }
    return s;
  }
}
);

// batch2：反應、記憶、解謎、棋類與即時小遊戲
function b2Clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function b2Pick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

// ---- 推箱子關卡 ----
var B2_SOKOBAN = [
  [
    '########',
    '#      #',
    '# @ $ .#',
    '#      #',
    '########'
  ],
  [
    '#########',
    '#       #',
    '# $   . #',
    '#  @    #',
    '# $   . #',
    '#       #',
    '#########'
  ]
];
function b2SokobanLoad(s, level) {
  var rows = B2_SOKOBAN[level];
  s.level = level;
  s.cols = rows[0].length;
  s.rows = rows.length;
  s.walls = [];
  s.goals = [];
  s.boxes = [];
  s.player = { x: 1, y: 1 };
  for (var y = 0; y < rows.length; y++) {
    for (var x = 0; x < rows[y].length; x++) {
      var ch = rows[y][x];
      if (ch === '#') s.walls.push(y * s.cols + x);
      if (ch === '.' || ch === '*') s.goals.push(y * s.cols + x);
      if (ch === '$' || ch === '*') s.boxes.push({ x: x, y: y });
      if (ch === '@' || ch === '+') s.player = { x: x, y: y };
    }
  }
}

// ---- 四子棋勝負判斷 ----
function b2ConnectWin(board, cols, rows, who) {
  var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
    if (board[y * cols + x] !== who) continue;
    for (var d = 0; d < dirs.length; d++) {
      var n = 0;
      for (var k = 0; k < 4; k++) {
        var nx = x + dirs[d][0] * k, ny = y + dirs[d][1] * k;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) break;
        if (board[ny * cols + nx] === who) n++; else break;
      }
      if (n === 4) return true;
    }
  }
  return false;
}
function b2ConnectDrop(board, cols, rows, col, who) {
  for (var y = rows - 1; y >= 0; y--) {
    if (!board[y * cols + col]) { board[y * cols + col] = who; return y; }
  }
  return -1;
}

// ---- 井字過三關勝負判斷 ----
function b2TttWinner(b) {
  var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (var i = 0; i < lines.length; i++) {
    var L = lines[i];
    if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) return b[L[0]];
  }
  return b.every(function (v) { return v; }) ? 3 : 0;
}
function b2TttBest(b, who, rng) {
  var empty = [];
  for (var i = 0; i < 9; i++) if (!b[i]) empty.push(i);
  var foe = who === 1 ? 2 : 1, j, c;
  for (j = 0; j < empty.length; j++) { c = b.slice(); c[empty[j]] = who; if (b2TttWinner(c) === who) return empty[j]; }
  for (j = 0; j < empty.length; j++) { c = b.slice(); c[empty[j]] = foe; if (b2TttWinner(c) === foe) return empty[j]; }
  if (!b[4]) return 4;
  var corners = empty.filter(function (i) { return i === 0 || i === 2 || i === 6 || i === 8; });
  return b2Pick(rng, corners.length ? corners : empty);
}

// ---- 五子棋判斷 ----
function b2GomokuWin(board, size, x, y, who) {
  var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (var d = 0; d < dirs.length; d++) {
    var n = 1, k, nx, ny;
    for (k = 1; k < 5; k++) {
      nx = x + dirs[d][0] * k; ny = y + dirs[d][1] * k;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size || board[ny * size + nx] !== who) break;
      n++;
    }
    for (k = 1; k < 5; k++) {
      nx = x - dirs[d][0] * k; ny = y - dirs[d][1] * k;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size || board[ny * size + nx] !== who) break;
      n++;
    }
    if (n >= 5) return true;
  }
  return false;
}
function b2GomokuScore(board, size, x, y, who) {
  // 落子後最長連線與開放端評分，防守時用同一函數評估對手
  var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]], best = 0;
  board[y * size + x] = who;
  for (var d = 0; d < dirs.length; d++) {
    var n = 1, open = 0, k, nx, ny;
    for (k = 1; k < 5; k++) {
      nx = x + dirs[d][0] * k; ny = y + dirs[d][1] * k;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) break;
      if (board[ny * size + nx] === who) n++;
      else { if (!board[ny * size + nx]) open++; break; }
    }
    for (k = 1; k < 5; k++) {
      nx = x - dirs[d][0] * k; ny = y - dirs[d][1] * k;
      if (nx < 0 || ny < 0 || nx >= size || ny >= size) break;
      if (board[ny * size + nx] === who) n++;
      else { if (!board[ny * size + nx]) open++; break; }
    }
    var val = n >= 5 ? 100000 : Math.pow(10, n) * (open + 1);
    if (val > best) best = val;
  }
  board[y * size + x] = 0;
  return best;
}

// ---- 黑白棋合法落子 ----
function b2ReversiFlips(board, size, x, y, who) {
  if (board[y * size + x]) return [];
  var foe = who === 1 ? 2 : 1, all = [];
  for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    var line = [], nx = x + dx, ny = y + dy;
    while (nx >= 0 && ny >= 0 && nx < size && ny < size && board[ny * size + nx] === foe) {
      line.push(ny * size + nx); nx += dx; ny += dy;
    }
    if (line.length && nx >= 0 && ny >= 0 && nx < size && ny < size && board[ny * size + nx] === who) {
      all = all.concat(line);
    }
  }
  return all;
}
function b2ReversiMoves(board, size, who) {
  var moves = [];
  for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
    var flips = b2ReversiFlips(board, size, x, y, who);
    if (flips.length) moves.push({ x: x, y: y, flips: flips });
  }
  return moves;
}
function b2ReversiApply(s, move, who) {
  s.board[move.y * 8 + move.x] = who;
  move.flips.forEach(function (i) { s.board[i] = who; });
}
function b2ReversiFinish(s) {
  var black = s.board.filter(function (v) { return v === 1; }).length;
  var white = s.board.filter(function (v) { return v === 2; }).length;
  s.black = black; s.white = white;
  s.over = true;
  s.score = black * 10 + (black > white ? 100 : black === white ? 30 : 0);
  s.msg = '終局：黑 ' + black + ' 子、白 ' + white + ' 子，' +
    (black > white ? '你贏了！' : black === white ? '打和！' : '電腦贏了。');
}

GAMES.push(
  {
    slug: 'whack-a-mole', title: '打地鼠', cat: '反應', icon: '🐹',
    desc: '地鼠隨機探頭，限時內撳中越多分越高。',
    help: '地鼠出現時撳佢得分，撳錯扣分；共 30 回合自動推進。',
    autoTick: 700,
    init: function (rng) {
      return { score: 0, over: false, msg: '開始！快啲撳地鼠！', mole: Math.floor(rng() * 9), ticks: 0, hits: 0 };
    },
    view: function (s) {
      var cells = [];
      for (var i = 0; i < 9; i++) {
        cells.push({
          t: i === s.mole ? '🐹' : '🕳️',
          bg: i === s.mole ? '#ffe08a' : '#8a6d3b',
          act: 'hit' + i
        });
      }
      return { type: 'grid', cols: 3, rows: 3, cells: cells, extra: '回合 ' + s.ticks + '/30・打中 ' + s.hits + ' 隻' };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      var list = [{ id: 'tick', label: '推進' }];
      if (s.mole >= 0) list.push({ id: 'hit' + s.mole, label: '打地鼠' });
      return list;
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      if (a === 'tick') {
        s.ticks++;
        if (s.ticks >= 30) {
          s.over = true; s.mole = -1;
          s.msg = '時間到！打中 ' + s.hits + ' 隻，共 ' + s.score + ' 分。';
        } else {
          var next = Math.floor(rng() * 9);
          if (next === s.mole) next = (next + 1 + Math.floor(rng() * 8)) % 9;
          s.mole = next;
          s.msg = '地鼠出嚟啦，快撳！';
        }
      } else if (typeof a === 'string' && a.indexOf('hit') === 0) {
        var idx = parseInt(a.slice(3), 10);
        if (idx === s.mole) {
          s.score += 10; s.hits++; s.mole = -1;
          s.msg = '打中！+10 分';
        } else if (idx >= 0 && idx < 9) {
          s.score = Math.max(0, s.score - 2);
          s.msg = '撳錯窿，扣 2 分！';
        }
      }
      return s;
    }
  },
  {
    slug: 'simon', title: '記憶燈號', cat: '記憶', icon: '🚥',
    desc: '記住燈號序列，再按相同次序撳返出嚟。',
    help: '先睇燈號逐個亮起，播放完跟次序撳四色燈；每回合序列加長，撳錯即完。',
    autoTick: 650,
    init: function (rng) {
      var seq = [];
      for (var i = 0; i < 3; i++) seq.push(Math.floor(rng() * 4));
      return { score: 0, over: false, msg: '睇住燈號序列…', seq: seq, round: 1, phase: 'show', showIdx: 0, inputIdx: 0 };
    },
    view: function (s) {
      var names = ['紅', '藍', '綠', '黃'];
      var emojis = ['🔴', '🔵', '🟢', '🟡'];
      var bgs = ['#e74c3c', '#3498db', '#27ae60', '#f1c40f'];
      var lit = s.phase === 'show' && s.showIdx < s.seq.length ? s.seq[s.showIdx] : -1;
      var cards = [];
      for (var i = 0; i < 4; i++) {
        cards.push({
          t: emojis[i] + ' ' + names[i],
          bg: bgs[i],
          act: 'c' + i,
          dim: s.phase === 'show' && i !== lit
        });
      }
      return {
        type: 'cards', cards: cards,
        extra: s.phase === 'show'
          ? '第 ' + s.round + ' 回合：播放中（' + Math.min(s.showIdx + 1, s.seq.length) + '/' + s.seq.length + '）'
          : '第 ' + s.round + ' 回合：跟次序撳（已撳 ' + s.inputIdx + '/' + s.seq.length + '）'
      };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      if (s.phase === 'show') return [{ id: 'tick', label: '推進播放' }];
      return [
        { id: 'c0', label: '紅燈' }, { id: 'c1', label: '藍燈' },
        { id: 'c2', label: '綠燈' }, { id: 'c3', label: '黃燈' }
      ];
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      if (a === 'tick') {
        if (s.phase === 'show') {
          s.showIdx++;
          if (s.showIdx >= s.seq.length) {
            s.phase = 'input'; s.inputIdx = 0;
            s.msg = '到你啦，跟次序撳燈！';
          }
        }
        return s;
      }
      if (s.phase !== 'input' || typeof a !== 'string' || a.charAt(0) !== 'c') return s;
      var pick = parseInt(a.slice(1), 10);
      if (pick < 0 || pick > 3) return s;
      if (pick !== s.seq[s.inputIdx]) {
        s.over = true;
        s.msg = '撳錯啦！你去到第 ' + s.round + ' 回合，共 ' + s.score + ' 分。';
        return s;
      }
      s.inputIdx++;
      if (s.inputIdx >= s.seq.length) {
        s.score += s.round * 10;
        s.round++;
        s.seq.push(Math.floor(rng() * 4));
        s.phase = 'show'; s.showIdx = 0; s.inputIdx = 0;
        s.msg = '全對！第 ' + s.round + ' 回合，序列加長，睇住…';
      } else {
        s.msg = '啱！繼續…';
      }
      return s;
    }
  },
  {
    slug: 'sokoban', title: '推箱子', cat: '解謎', icon: '📦',
    desc: '將所有箱子推入目標位置，共兩關。',
    help: '用方向鍵移動，行埋箱邊推佢；箱子推到牆角會卡住，步數越少分越高。',
    init: function (rng) {
      var s = { score: 0, over: false, msg: '第 1 關：將箱子推去目標！', steps: 0, levelSteps: 0 };
      b2SokobanLoad(s, 0);
      return s;
    },
    view: function (s) {
      var cells = [];
      for (var y = 0; y < s.rows; y++) for (var x = 0; x < s.cols; x++) {
        var idx = y * s.cols + x;
        var isWall = s.walls.indexOf(idx) >= 0;
        var isGoal = s.goals.indexOf(idx) >= 0;
        var hasBox = s.boxes.some(function (b) { return b.x === x && b.y === y; });
        var t = '', bg = '#f5eeda';
        if (isWall) { t = '🧱'; bg = '#9b8b7a'; }
        else if (s.player.x === x && s.player.y === y) { t = '🙂'; bg = '#ffe08a'; }
        else if (hasBox && isGoal) { t = '✅'; bg = '#b8e6b8'; }
        else if (hasBox) { t = '📦'; bg = '#e8c39e'; }
        else if (isGoal) { t = '🎯'; bg = '#fde2e2'; }
        cells.push({ t: t, bg: bg });
      }
      return { type: 'grid', cols: s.cols, rows: s.rows, cells: cells, extra: '第 ' + (s.level + 1) + '/2 關・本關步數 ' + s.levelSteps + '・總步數 ' + s.steps };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'up', label: '上' }, { id: 'down', label: '下' },
        { id: 'left', label: '左' }, { id: 'right', label: '右' }
      ];
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      var d = dirs[a];
      if (!d) return s;
      var nx = s.player.x + d[0], ny = s.player.y + d[1];
      if (nx < 0 || ny < 0 || nx >= s.cols || ny >= s.rows) return s;
      if (s.walls.indexOf(ny * s.cols + nx) >= 0) { s.msg = '前面係牆，行唔到。'; return s; }
      var box = null;
      s.boxes.forEach(function (b) { if (b.x === nx && b.y === ny) box = b; });
      if (box) {
        var bx = nx + d[0], by = ny + d[1];
        var blocked = bx < 0 || by < 0 || bx >= s.cols || by >= s.rows ||
          s.walls.indexOf(by * s.cols + bx) >= 0 ||
          s.boxes.some(function (b) { return b.x === bx && b.y === by; });
        if (blocked) { s.msg = '箱子推唔郁，後面有嘢擋住。'; return s; }
        box.x = bx; box.y = by;
      }
      s.player = { x: nx, y: ny };
      s.steps++; s.levelSteps++;
      var done = s.boxes.every(function (b) { return s.goals.indexOf(b.y * s.cols + b.x) >= 0; });
      if (done) {
        s.score += Math.max(100, 500 - s.levelSteps * 10);
        if (s.level === 0) {
          var keepScore = s.score, keepSteps = s.steps;
          b2SokobanLoad(s, 1);
          s.score = keepScore; s.steps = keepSteps; s.levelSteps = 0;
          s.msg = '第 1 關完成！入第 2 關，兩個箱子都要推入目標。';
        } else {
          s.over = true;
          s.msg = '兩關全清！總步數 ' + s.steps + '，共 ' + s.score + ' 分。';
        }
      } else {
        s.msg = box ? '推咗一格，繼續！' : '行咗一步。';
      }
      return s;
    }
  },
  {
    slug: 'maze', title: '迷宮', cat: '解謎', icon: '🧭',
    desc: '隨機生成迷宮，搵路去到終點旗仔。',
    help: '用方向鍵移動，唔好撞牆；步數越少分越高。',
    init: function (rng) {
      var size = 11;
      var walls = [];
      for (var i = 0; i < size * size; i++) walls.push(1);
      // 深度優先挖迷宮（奇數格為通道節點）
      var stack = [[1, 1]];
      walls[1 * size + 1] = 0;
      while (stack.length) {
        var cur = stack[stack.length - 1];
        var opts = [];
        [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (d) {
          var nx = cur[0] + d[0], ny = cur[1] + d[1];
          if (nx > 0 && ny > 0 && nx < size - 1 && ny < size - 1 && walls[ny * size + nx]) {
            opts.push([nx, ny, cur[0] + d[0] / 2, cur[1] + d[1] / 2]);
          }
        });
        if (!opts.length) { stack.pop(); continue; }
        var pick = b2Pick(rng, opts);
        walls[pick[3] * size + pick[2]] = 0;
        walls[pick[1] * size + pick[0]] = 0;
        stack.push([pick[0], pick[1]]);
      }
      return {
        score: 500, over: false, msg: '開始！搵路去右下角嘅旗仔。',
        size: size, walls: walls, player: { x: 1, y: 1 },
        goal: { x: size - 2, y: size - 2 }, steps: 0
      };
    },
    view: function (s) {
      var cells = [];
      for (var y = 0; y < s.size; y++) for (var x = 0; x < s.size; x++) {
        var t = '', bg = '#fdf6e3';
        if (s.walls[y * s.size + x]) { t = '🧱'; bg = '#6c7a89'; }
        else if (s.player.x === x && s.player.y === y) { t = '🙂'; bg = '#ffe08a'; }
        else if (s.goal.x === x && s.goal.y === y) { t = '🏁'; bg = '#b8e6b8'; }
        cells.push({ t: t, bg: bg });
      }
      return { type: 'grid', cols: s.size, rows: s.size, cells: cells, extra: '步數 ' + s.steps };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'up', label: '上' }, { id: 'down', label: '下' },
        { id: 'left', label: '左' }, { id: 'right', label: '右' }
      ];
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      var d = dirs[a];
      if (!d) return s;
      var nx = s.player.x + d[0], ny = s.player.y + d[1];
      if (nx < 0 || ny < 0 || nx >= s.size || ny >= s.size || s.walls[ny * s.size + nx]) {
        s.msg = '撞牆啦，換個方向。';
        return s;
      }
      s.player = { x: nx, y: ny };
      s.steps++;
      s.score = Math.max(50, 500 - s.steps * 5);
      if (nx === s.goal.x && ny === s.goal.y) {
        s.over = true;
        s.msg = '到終點！用咗 ' + s.steps + ' 步，共 ' + s.score + ' 分。';
      } else {
        s.msg = '行咗 ' + s.steps + ' 步，繼續搵路。';
      }
      return s;
    }
  },
  {
    slug: 'connect-four', title: '四子棋', cat: '棋類', icon: '🔴',
    desc: '撳欄落子，先連成四隻同色就贏。',
    help: '撳任何一欄落紅子，電腦落黃子；橫、直、斜連成四隻即勝。',
    init: function (rng) {
      var board = [];
      for (var i = 0; i < 42; i++) board.push(0);
      return { score: 0, over: false, msg: '開始！撳一欄落紅子。', board: board, moves: 0 };
    },
    view: function (s) {
      var cells = [];
      for (var y = 0; y < 6; y++) for (var x = 0; x < 7; x++) {
        var v = s.board[y * 7 + x];
        cells.push({
          t: v === 1 ? '🔴' : v === 2 ? '🟡' : '·',
          bg: v === 1 ? '#fde2e2' : v === 2 ? '#fff3c4' : '#2e5f8a',
          fg: '#ffffff',
          act: 'col' + x
        });
      }
      return { type: 'grid', cols: 7, rows: 6, cells: cells, extra: '你係紅子，電腦係黃子' };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      var list = [];
      for (var x = 0; x < 7; x++) if (!s.board[x]) list.push({ id: 'col' + x, label: '第' + (x + 1) + '欄' });
      return list.length ? list : [{ id: 'restart', label: '再玩一次' }];
    },
    act: function (s, a, rng) {
      if (s.over || typeof a !== 'string' || a.indexOf('col') !== 0) return s;
      var col = parseInt(a.slice(3), 10);
      if (col < 0 || col > 6 || s.board[col]) { s.msg = '呢欄滿咗，揀過第二欄。'; return s; }
      b2ConnectDrop(s.board, 7, 6, col, 1);
      s.moves++;
      if (b2ConnectWin(s.board, 7, 6, 1)) {
        s.over = true; s.score = 100;
        s.msg = '連成四隻，你贏咗！';
        return s;
      }
      if (s.board.every(function (v) { return v; })) {
        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';
        return s;
      }
      // 電腦：先贏、再擋、再揀近中間
      var open = [];
      for (var x = 0; x < 7; x++) if (!s.board[x]) open.push(x);
      var choice = -1, i, test;
      for (i = 0; i < open.length && choice < 0; i++) {
        test = s.board.slice(); b2ConnectDrop(test, 7, 6, open[i], 2);
        if (b2ConnectWin(test, 7, 6, 2)) choice = open[i];
      }
      for (i = 0; i < open.length && choice < 0; i++) {
        test = s.board.slice(); b2ConnectDrop(test, 7, 6, open[i], 1);
        if (b2ConnectWin(test, 7, 6, 1)) choice = open[i];
      }
      if (choice < 0) {
        var order = [3, 2, 4, 1, 5, 0, 6].filter(function (c) { return open.indexOf(c) >= 0; });
        choice = order[Math.floor(rng() * Math.min(3, order.length)) % order.length];
      }
      b2ConnectDrop(s.board, 7, 6, choice, 2);
      s.moves++;
      if (b2ConnectWin(s.board, 7, 6, 2)) {
        s.over = true; s.msg = '電腦連成四隻，今局輸咗。';
      } else if (s.board.every(function (v) { return v; })) {
        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';
      } else {
        s.msg = '電腦落咗第 ' + (choice + 1) + ' 欄，到你。';
      }
      return s;
    }
  },
  {
    slug: 'tic-tac-toe', title: '井字過三關', cat: '棋類', icon: '❌',
    desc: '同電腦連續鬥五局，勝局計分。',
    help: '撳空格落交叉，連成三隻贏一局；五局後結算總分。',
    init: function (rng) {
      return {
        score: 0, over: false, msg: '第 1/5 局開始！你係交叉。',
        board: [0, 0, 0, 0, 0, 0, 0, 0, 0], round: 1,
        wins: 0, losses: 0, draws: 0, roundOver: false
      };
    },
    view: function (s) {
      var cells = s.board.map(function (v, i) {
        return {
          t: v === 1 ? '❌' : v === 2 ? '⭕' : '',
          bg: v === 1 ? '#fde2e2' : v === 2 ? '#e2ecfd' : '#fdf6e3',
          act: 'c' + i
        };
      });
      return { type: 'grid', cols: 3, rows: 3, cells: cells, extra: '第 ' + s.round + '/5 局・勝 ' + s.wins + ' 負 ' + s.losses + ' 和 ' + s.draws };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      if (s.roundOver) return [{ id: 'next', label: '下一局' }];
      var list = [];
      s.board.forEach(function (v, i) { if (!v) list.push({ id: 'c' + i, label: '落第' + (i + 1) + '格' }); });
      return list;
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      if (a === 'next' && s.roundOver) {
        s.board = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        s.round++; s.roundOver = false;
        s.msg = '第 ' + s.round + '/5 局開始！';
        return s;
      }
      if (s.roundOver || typeof a !== 'string' || a.charAt(0) !== 'c') return s;
      var idx = parseInt(a.slice(1), 10);
      if (idx < 0 || idx > 8 || s.board[idx]) return s;
      s.board[idx] = 1;
      var w = b2TttWinner(s.board);
      if (!w) {
        s.board[b2TttBest(s.board, 2, rng)] = 2;
        w = b2TttWinner(s.board);
      }
      if (w) {
        if (w === 1) { s.wins++; s.score += 30; s.msg = '呢局你贏！+30 分'; }
        else if (w === 2) { s.losses++; s.msg = '呢局電腦贏。'; }
        else { s.draws++; s.score += 10; s.msg = '呢局打和，+10 分'; }
        if (s.round >= 5) {
          s.over = true;
          s.msg += ' 五局打完：勝 ' + s.wins + ' 負 ' + s.losses + ' 和 ' + s.draws + '，共 ' + s.score + ' 分。';
        } else {
          s.roundOver = true;
          s.msg += ' 撳「下一局」繼續。';
        }
      } else {
        s.msg = '電腦落咗，到你。';
      }
      return s;
    }
  },
  {
    slug: 'gomoku', title: '五子棋', cat: '棋類', icon: '⚫',
    desc: '九路棋盤同電腦對弈，先連成五子就贏。',
    help: '撳空格落黑子，電腦落白子並會防守；橫、直、斜連成五子即勝。',
    init: function (rng) {
      var board = [];
      for (var i = 0; i < 81; i++) board.push(0);
      return { score: 0, over: false, msg: '開始！你係黑子，先落。', board: board, moves: 0, last: -1 };
    },
    view: function (s) {
      var cells = s.board.map(function (v, i) {
        return {
          t: v === 1 ? '⚫' : v === 2 ? '⚪' : '·',
          bg: i === s.last ? '#f2c879' : '#deb887',
          fg: '#8a6d3b',
          act: 'p' + i
        };
      });
      return { type: 'grid', cols: 9, rows: 9, cells: cells, extra: '已落 ' + s.moves + ' 子' };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      var list = [];
      s.board.forEach(function (v, i) { if (!v) list.push({ id: 'p' + i, label: '落子' + (i + 1) }); });
      return list.length ? list : [{ id: 'restart', label: '再玩一次' }];
    },
    act: function (s, a, rng) {
      if (s.over || typeof a !== 'string' || a.charAt(0) !== 'p') return s;
      var idx = parseInt(a.slice(1), 10);
      if (idx < 0 || idx > 80 || s.board[idx]) return s;
      var x = idx % 9, y = Math.floor(idx / 9);
      s.board[idx] = 1; s.last = idx; s.moves++;
      if (b2GomokuWin(s.board, 9, x, y, 1)) {
        s.over = true; s.score = 100; s.msg = '五子連珠，你贏咗！';
        return s;
      }
      if (s.board.every(function (v) { return v; })) {
        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';
        return s;
      }
      // 電腦：進攻同防守一齊評分，防守權重略高
      var best = -1, bestVal = -1;
      for (var i = 0; i < 81; i++) {
        if (s.board[i]) continue;
        var cx = i % 9, cy = Math.floor(i / 9);
        var near = false;
        for (var dy = -2; dy <= 2 && !near; dy++) for (var dx = -2; dx <= 2; dx++) {
          var nx = cx + dx, ny = cy + dy;
          if (nx >= 0 && ny >= 0 && nx < 9 && ny < 9 && s.board[ny * 9 + nx]) { near = true; break; }
        }
        if (!near) continue;
        var val = b2GomokuScore(s.board, 9, cx, cy, 2) +
          b2GomokuScore(s.board, 9, cx, cy, 1) * 1.1 +
          (8 - Math.abs(cx - 4) - Math.abs(cy - 4)) + rng() * 5;
        if (val > bestVal) { bestVal = val; best = i; }
      }
      if (best < 0) best = s.board.indexOf(0);
      s.board[best] = 2; s.last = best; s.moves++;
      if (b2GomokuWin(s.board, 9, best % 9, Math.floor(best / 9), 2)) {
        s.over = true; s.msg = '電腦連成五子，今局輸咗。';
      } else if (s.board.every(function (v) { return v; })) {
        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';
      } else {
        s.msg = '電腦落咗子，到你。';
      }
      return s;
    }
  },
  {
    slug: 'reversi', title: '黑白棋', cat: '棋類', icon: '♟️',
    desc: '夾住對手棋子將佢哋翻轉，終局子多者勝。',
    help: '撳有提示嘅空格落黑子，夾住嘅白子會翻黑；電腦貪心揀翻得最多嘅位。',
    init: function (rng) {
      var board = [];
      for (var i = 0; i < 64; i++) board.push(0);
      board[3 * 8 + 3] = 2; board[3 * 8 + 4] = 1;
      board[4 * 8 + 3] = 1; board[4 * 8 + 4] = 2;
      return { score: 20, over: false, msg: '開始！你係黑子，撳提示格落子。', board: board, black: 2, white: 2 };
    },
    view: function (s) {
      var legal = {};
      if (!s.over) b2ReversiMoves(s.board, 8, 1).forEach(function (m) { legal[m.y * 8 + m.x] = true; });
      var cells = s.board.map(function (v, i) {
        return {
          t: v === 1 ? '⚫' : v === 2 ? '⚪' : legal[i] ? '·' : '',
          bg: legal[i] ? '#3d9970' : '#2e7d4f',
          fg: '#ffffff',
          act: 'p' + i
        };
      });
      return { type: 'grid', cols: 8, rows: 8, cells: cells, extra: '黑 ' + s.black + ' 子・白 ' + s.white + ' 子' };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      var list = b2ReversiMoves(s.board, 8, 1).map(function (m) {
        return { id: 'p' + (m.y * 8 + m.x), label: '落子' + (m.y * 8 + m.x + 1) };
      });
      return list.length ? list : [{ id: 'restart', label: '再玩一次' }];
    },
    act: function (s, a, rng) {
      if (s.over || typeof a !== 'string' || a.charAt(0) !== 'p') return s;
      var idx = parseInt(a.slice(1), 10);
      if (idx < 0 || idx > 63) return s;
      var flips = b2ReversiFlips(s.board, 8, idx % 8, Math.floor(idx / 8), 1);
      if (!flips.length) { s.msg = '嗰格唔合法，要夾住白子先落得。'; return s; }
      b2ReversiApply(s, { x: idx % 8, y: Math.floor(idx / 8), flips: flips }, 1);
      var passed = false;
      // 電腦回合；玩家無合法步時電腦連續落，玩家要跳過
      while (true) {
        var cpuMoves = b2ReversiMoves(s.board, 8, 2);
        if (!cpuMoves.length) break;
        var best = null, bestVal = -1;
        cpuMoves.forEach(function (m) {
          var corner = (m.x === 0 || m.x === 7) && (m.y === 0 || m.y === 7) ? 25 : 0;
          var val = m.flips.length + corner + rng() * 0.5;
          if (val > bestVal) { bestVal = val; best = m; }
        });
        b2ReversiApply(s, best, 2);
        if (b2ReversiMoves(s.board, 8, 1).length) break;
        if (!b2ReversiMoves(s.board, 8, 2).length) break;
        passed = true;
      }
      s.black = s.board.filter(function (v) { return v === 1; }).length;
      s.white = s.board.filter(function (v) { return v === 2; }).length;
      s.score = s.black * 10;
      if (!b2ReversiMoves(s.board, 8, 1).length && !b2ReversiMoves(s.board, 8, 2).length) {
        b2ReversiFinish(s);
      } else {
        s.msg = passed ? '你無合法步，要跳過一回合，電腦再落。' : '電腦落咗，到你。';
      }
      return s;
    }
  },
  {
    slug: 'racing-dodge', title: '賽車閃避', cat: '反應', icon: '🏎️',
    desc: '三線公路高速閃避來車，捱得越耐分越高。',
    help: '左右鍵換線閃開來車，成功閃過一架加分；撞車即完。',
    autoTick: 200,
    init: function (rng) {
      return { score: 0, over: false, msg: '開始！左右換線閃車！', lane: 1, cars: [], ticks: 0, dodged: 0 };
    },
    view: function (s) {
      var laneX = [110, 240, 370];
      var items = [];
      for (var i = 0; i < 3; i++) {
        items.push({ x: laneX[i], y: 160, shape: 'rect', w: 110, h: 320, c: '#444444', t: '' });
      }
      s.cars.forEach(function (car) {
        items.push({ x: laneX[car.lane], y: car.y, r: 26, t: car.t, c: '#e74c3c' });
      });
      items.push({ x: laneX[s.lane], y: 272, r: 28, t: '🏎️', c: '#3498db' });
      return { type: 'entities', w: 480, h: 320, bg: '#2b2b2b', items: items, extra: '已閃過 ' + s.dodged + ' 架車' };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'left', label: '左移' }, { id: 'right', label: '右移' },
        { id: 'tick', label: '推進' }
      ];
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      if (a === 'left') { s.lane = b2Clamp(s.lane - 1, 0, 2); return s; }
      if (a === 'right') { s.lane = b2Clamp(s.lane + 1, 0, 2); return s; }
      if (a !== 'tick') return s;
      s.ticks++;
      var speed = 34 + Math.min(26, Math.floor(s.ticks / 25) * 4);
      var kept = [];
      for (var i = 0; i < s.cars.length; i++) {
        var car = s.cars[i];
        car.y += speed;
        if (car.lane === s.lane && car.y > 228 && car.y < 316) {
          s.over = true;
          s.msg = '撞車啦！閃過 ' + s.dodged + ' 架，共 ' + s.score + ' 分。';
          s.cars = kept.concat(s.cars.slice(i));
          return s;
        }
        if (car.y > 340) { s.dodged++; s.score += 10; }
        else kept.push(car);
      }
      s.cars = kept;
      s.score += 1;
      // 隨機出車；同一高度只出一架，保證有路閃
      var topBusy = s.cars.some(function (c) { return c.y < 40; });
      if (!topBusy && rng() < 0.62) {
        s.cars.push({ lane: Math.floor(rng() * 3), y: -30, t: b2Pick(rng, ['🚙', '🚕', '🚗', '🚌']) });
      }
      s.msg = '小心來車！已閃過 ' + s.dodged + ' 架。';
      return s;
    }
  },
  {
    slug: 'space-shooter', title: '太空射擊', cat: '射擊', icon: '🚀',
    desc: '駕駛戰機射擊下落敵機，守住三條命。',
    help: '左右鍵移動，空白鍵或「射擊」開火；敵機漏過或撞中扣一命，三命用完即完。',
    autoTick: 160,
    init: function (rng) {
      return {
        score: 0, over: false, msg: '開始！射擊下落嘅敵機！',
        x: 240, bullets: [], enemies: [], lives: 3, ticks: 0, shot: 0
      };
    },
    view: function (s) {
      var items = [];
      s.enemies.forEach(function (e) { items.push({ x: e.x, y: e.y, r: 22, t: '👾', c: '#9b59b6' }); });
      s.bullets.forEach(function (b) { items.push({ x: b.x, y: b.y, shape: 'rect', w: 6, h: 16, c: '#f1c40f', t: '' }); });
      items.push({ x: s.x, y: 282, r: 26, t: '🚀', c: '#3498db' });
      return { type: 'entities', w: 480, h: 320, bg: '#10142e', items: items, extra: '生命 ' + s.lives + '・擊落 ' + s.shot + ' 架敵機' };
    },
    actions: function (s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'left', label: '左移' }, { id: 'right', label: '右移' },
        { id: 'fire', label: '射擊' }, { id: 'tick', label: '推進' }
      ];
    },
    act: function (s, a, rng) {
      if (s.over) return s;
      if (a === 'left') { s.x = b2Clamp(s.x - 40, 30, 450); return s; }
      if (a === 'right') { s.x = b2Clamp(s.x + 40, 30, 450); return s; }
      if (a === 'fire' || a === 'space') {
        if (s.bullets.length < 6) s.bullets.push({ x: s.x, y: 252 });
        return s;
      }
      if (a !== 'tick') return s;
      s.ticks++;
      s.bullets.forEach(function (b) { b.y -= 26; });
      s.bullets = s.bullets.filter(function (b) { return b.y > -20; });
      var fall = 15 + Math.min(12, Math.floor(s.ticks / 60) * 3);
      s.enemies.forEach(function (e) { e.y += fall; });
      // 子彈命中
      var deadEnemies = {}, deadBullets = {};
      s.bullets.forEach(function (b, bi) {
        s.enemies.forEach(function (e, ei) {
          if (deadEnemies[ei] || deadBullets[bi]) return;
          if (Math.abs(b.x - e.x) < 26 && Math.abs(b.y - e.y) < 30) {
            deadEnemies[ei] = true; deadBullets[bi] = true;
            s.score += 20; s.shot++;
          }
        });
      });
      s.bullets = s.bullets.filter(function (b, i) { return !deadBullets[i]; });
      s.enemies = s.enemies.filter(function (e, i) { return !deadEnemies[i]; });
      // 漏過或撞中扣命
      var kept = [];
      for (var i = 0; i < s.enemies.length; i++) {
        var e = s.enemies[i];
        if (e.y > 330) {
          s.lives--;
          s.msg = '漏咗一架敵機！剩 ' + Math.max(0, s.lives) + ' 條命。';
        } else if (Math.abs(e.x - s.x) < 38 && Math.abs(e.y - 282) < 40) {
          s.lives--;
          s.msg = '撞中敵機！剩 ' + Math.max(0, s.lives) + ' 條命。';
        } else {
          kept.push(e);
        }
      }
      s.enemies = kept;
      if (s.lives <= 0) {
        s.lives = 0; s.over = true;
        s.msg = '戰機被擊毀！擊落 ' + s.shot + ' 架，共 ' + s.score + ' 分。';
        return s;
      }
      if (s.ticks % 4 === 0) {
        s.enemies.push({ x: 40 + Math.floor(rng() * 11) * 40, y: -24 });
      }
      if (s.msg.indexOf('漏咗') !== 0 && s.msg.indexOf('撞中') !== 0) {
        s.msg = '敵機嚟緊，開火！剩 ' + s.lives + ' 條命。';
      }
      return s;
    }
  }
);

// 第三批小遊戲模組
function b3ri(rng, n) { return Math.floor(rng() * n); }
function b3clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function b3shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = b3ri(rng, i + 1);
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

const B3_QUIZ = [
  { q: '香港最高嘅山峰係邊座？', opts: ['大帽山', '鳳凰山', '太平山', '獅子山'] },
  { q: '天星小輪主要來往邊兩個地方？', opts: ['尖沙咀同中環', '長洲同梅窩', '西貢同橋咀洲', '赤柱同淺水灣'] },
  { q: '青馬大橋連接邊兩個地方？', opts: ['青衣同馬灣', '九龍同新界', '大嶼山同澳門', '香港島同九龍'] },
  { q: '香港區旗上面嘅花係咩花？', opts: ['紫荊花', '牡丹花', '蘭花', '桃花'] },
  { q: '長洲太平清醮最出名嘅活動係？', opts: ['搶包山', '舞火龍', '賽龍舟', '放天燈'] },
  { q: '大澳最具特色嘅建築係？', opts: ['棚屋', '圍村', '唐樓', '石屋'] },
  { q: '香港大學係邊年創校？', opts: ['1911年', '1887年', '1949年', '1963年'] },
  { q: '昂坪360纜車位於邊度？', opts: ['大嶼山', '香港島', '西貢', '沙田'] },
  { q: '香港有幾多間發鈔銀行？', opts: ['三間', '一間', '兩間', '五間'] },
  { q: '維多利亞港位於邊兩個地區之間？', opts: ['香港島同九龍', '新界同大嶼山', '西貢同將軍澳', '屯門同元朗'] },
  { q: '港鐵首條路線喺邊年通車？', opts: ['1979年', '1969年', '1989年', '1999年'] },
  { q: '香港嘅法定語文係？', opts: ['中文同英文', '只有中文', '只有英文', '中文同法文'] },
  { q: '邊個地方有「香港後花園」之稱？', opts: ['西貢', '旺角', '中環', '尖沙咀'] },
  { q: '大坑舞火龍係邊個節日嘅傳統活動？', opts: ['中秋節', '端午節', '農曆新年', '重陽節'] }
];

function b3MathQ(rng) {
  const ops = ['+', '-', '×', '÷'];
  const op = ops[b3ri(rng, 4)];
  let a, b, ans;
  if (op === '+') { a = 3 + b3ri(rng, 48); b = 3 + b3ri(rng, 48); ans = a + b; }
  else if (op === '-') { a = 10 + b3ri(rng, 60); b = 2 + b3ri(rng, a - 2); ans = a - b; }
  else if (op === '×') { a = 2 + b3ri(rng, 11); b = 2 + b3ri(rng, 11); ans = a * b; }
  else { b = 2 + b3ri(rng, 11); ans = 2 + b3ri(rng, 11); a = b * ans; }
  const set = [ans];
  while (set.length < 4) {
    const d = ans + (b3ri(rng, 21) - 10);
    if (d >= 0 && set.indexOf(d) < 0) set.push(d);
  }
  return { text: a + ' ' + op + ' ' + b + ' = ?', ans: ans, options: b3shuffle(rng, set) };
}

const B3_COLORS = [
  { name: '紅', hex: '#e53935', block: '🟥' },
  { name: '藍', hex: '#1e88e5', block: '🟦' },
  { name: '綠', hex: '#43a047', block: '🟩' },
  { name: '黃', hex: '#fdd835', block: '🟨' },
  { name: '紫', hex: '#8e24aa', block: '🟪' },
  { name: '橙', hex: '#fb8c00', block: '🟧' }
];
function b3StroopQ(rng) {
  const word = b3ri(rng, 6);
  let ink = b3ri(rng, 6);
  if (ink === word) ink = (ink + 1 + b3ri(rng, 5)) % 6;
  const pool = [ink];
  while (pool.length < 4) {
    const c = b3ri(rng, 6);
    if (pool.indexOf(c) < 0) pool.push(c);
  }
  return { word: word, ink: ink, options: b3shuffle(rng, pool) };
}

GAMES.push(
  {
    slug: 'platformer', title: '平台跳躍', cat: '動作', icon: '🏃',
    desc: '跳上平台收集金幣，衝去終點旗幟。',
    help: '左右移動，上／空白跳躍；跌落坑會扣命，收集金幣加分，到達右邊旗幟過關。',
    autoTick: 130,
    init(rng) {
      return {
        score: 0, over: false, msg: '開始！收集金幣去終點！',
        x: 30, y: 268, vx: 0, vy: 0, onGround: true, lives: 3, ticks: 0,
        platforms: [
          { x: 0, y: 290, w: 170, h: 30 }, { x: 215, y: 290, w: 265, h: 30 },
          { x: 80, y: 225, w: 90, h: 12 }, { x: 205, y: 180, w: 90, h: 12 },
          { x: 330, y: 225, w: 90, h: 12 }, { x: 405, y: 265, w: 60, h: 12 }
        ],
        coins: [
          { x: 120, y: 200, taken: false }, { x: 250, y: 155, taken: false },
          { x: 375, y: 200, taken: false }, { x: 190, y: 260, taken: false },
          { x: 320, y: 260, taken: false }
        ]
      };
    },
    view(s) {
      const items = [];
      s.platforms.forEach(function (p) {
        items.push({ x: p.x, y: p.y, shape: 'rect', anchor: 'tl', w: p.w, h: p.h, c: '#6d4c41', t: '' });
      });
      s.coins.forEach(function (c) {
        if (!c.taken) items.push({ x: c.x, y: c.y, r: 10, shape: 'circle', c: '#fdd835', t: '🪙' });
      });
      items.push({ x: 452, y: 238, r: 14, shape: 'circle', c: '#ffffff', t: '🚩' });
      items.push({ x: s.x, y: s.y, r: 13, shape: 'circle', c: '#42a5f5', t: '🏃' });
      return { type: 'entities', w: 480, h: 320, bg: '#b3e5fc', items: items, extra: '命：' + s.lives + '　金幣：' + s.coins.filter(function (c) { return c.taken; }).length + '/5' };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'left', label: '◀ 左' }, { id: 'right', label: '右 ▶' },
        { id: 'up', label: '跳躍' }, { id: 'tick', label: '推進' }
      ];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'left') { s.vx = -5; s.x = b3clamp(s.x - 6, 14, 466); }
      else if (a === 'right') { s.vx = 5; s.x = b3clamp(s.x + 6, 14, 466); }
      else if (a === 'up' || a === 'space' || a === 'fire') {
        if (s.onGround) { s.vy = -12; s.onGround = false; s.y -= 2; }
      } else if (a === 'tick') {
        s.ticks++;
        s.vy = Math.min(s.vy + 1.3, 14);
        s.x = b3clamp(s.x + s.vx, 14, 466);
        s.vx *= 0.75;
        const prevFeet = s.y + 13;
        s.y += s.vy;
        s.onGround = false;
        for (let i = 0; i < s.platforms.length; i++) {
          const p = s.platforms[i];
          if (s.vy >= 0 && s.x > p.x - 8 && s.x < p.x + p.w + 8 && prevFeet <= p.y + 4 && s.y + 13 >= p.y) {
            s.y = p.y - 13; s.vy = 0; s.onGround = true;
          }
        }
        s.coins.forEach(function (c) {
          if (!c.taken && Math.abs(c.x - s.x) < 22 && Math.abs(c.y - s.y) < 26) {
            c.taken = true; s.score += 100; s.msg = '食到金幣！+100';
          }
        });
        if (s.y > 345) {
          s.lives--;
          if (s.lives <= 0) { s.over = true; s.msg = '跌晒啲命，遊戲結束！得分 ' + s.score; }
          else { s.x = 30; s.y = 268; s.vx = 0; s.vy = 0; s.msg = '跌落坑！剩 ' + s.lives + ' 條命'; }
        } else if (s.x >= 440 && s.y > 200) {
          s.score += 300 + s.lives * 50;
          s.over = true;
          s.msg = '到達終點，過關！總分 ' + s.score;
        }
      }
      return s;
    }
  },
  {
    slug: 'lights-out', title: '熄燈', cat: '益智', icon: '💡',
    desc: '撳一格會連鄰格一齊翻轉，將全部燈熄晒。',
    help: '撳格仔翻轉該格同上下左右鄰格；全部熄晒就贏，步數越少分越高。',
    init(rng) {
      const cells = [];
      for (let i = 0; i < 25; i++) cells.push(false);
      const flip = function (idx) {
        const x = idx % 5, y = Math.floor(idx / 5);
        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          const nx = x + d[0], ny = y + d[1];
          if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) cells[ny * 5 + nx] = !cells[ny * 5 + nx];
        });
      };
      for (let k = 0; k < 9; k++) flip(b3ri(rng, 25));
      if (cells.every(function (c) { return !c; })) flip(12);
      return { score: 0, over: false, msg: '開始！熄晒全部燈！', cells: cells, moves: 0 };
    },
    view(s) {
      return {
        type: 'grid', cols: 5, rows: 5,
        cells: s.cells.map(function (on, i) {
          return { t: on ? '💡' : '⬛', bg: on ? '#ffee58' : '#263238', fg: '#000000', act: 'c' + i };
        }),
        extra: '步數：' + s.moves + '　亮燈：' + s.cells.filter(Boolean).length + ' 盞'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      const list = [];
      for (let i = 0; i < 25; i++) list.push({ id: 'c' + i, label: '格' + (i + 1) });
      return list;
    },
    act(s, a, rng) {
      if (s.over || !/^c\d+$/.test(a)) return s;
      const idx = parseInt(a.slice(1), 10);
      if (idx < 0 || idx >= 25) return s;
      const x = idx % 5, y = Math.floor(idx / 5);
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        const nx = x + d[0], ny = y + d[1];
        if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) s.cells[ny * 5 + nx] = !s.cells[ny * 5 + nx];
      });
      s.moves++;
      const lit = s.cells.filter(Boolean).length;
      if (lit === 0) {
        s.score = Math.max(100, 1000 - s.moves * 25);
        s.over = true;
        s.msg = '全部熄晒！用咗 ' + s.moves + ' 步，得分 ' + s.score;
      } else {
        s.msg = '仲有 ' + lit + ' 盞燈亮住（第 ' + s.moves + ' 步）';
      }
      return s;
    }
  },
  {
    slug: 'quiz', title: '問答挑戰', cat: '知識', icon: '❓',
    desc: '十條香港常識題，答啱越多分越高。',
    help: '揀正確答案，每題 100 分，共 10 題。',
    init(rng) {
      const order = b3shuffle(rng, B3_QUIZ.map(function (_, i) { return i; })).slice(0, 10);
      return {
        score: 0, over: false, msg: '開始！香港常識問答！',
        order: order, idx: 0, correct: 0,
        optOrder: b3shuffle(rng, [0, 1, 2, 3])
      };
    },
    view(s) {
      if (s.over) return { type: 'choices', prompt: '問答完結！答啱 ' + s.correct + '/10 題', options: [{ label: '再玩一次', act: 'restart' }] };
      const item = B3_QUIZ[s.order[s.idx]];
      return {
        type: 'choices',
        prompt: '第 ' + (s.idx + 1) + '/10 題：' + item.q,
        options: s.optOrder.map(function (oi, i) { return { label: item.opts[oi], act: 'a' + i }; }),
        extra: '已答啱 ' + s.correct + ' 題'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      const item = B3_QUIZ[s.order[s.idx]];
      return s.optOrder.map(function (oi, i) { return { id: 'a' + i, label: item.opts[oi] }; });
    },
    act(s, a, rng) {
      if (s.over || !/^a[0-3]$/.test(a)) return s;
      const pick = parseInt(a.slice(1), 10);
      const item = B3_QUIZ[s.order[s.idx]];
      if (s.optOrder[pick] === 0) {
        s.correct++; s.score += 100;
        s.msg = '答啱！+100';
      } else {
        s.msg = '答錯，正確答案係「' + item.opts[0] + '」';
      }
      s.idx++;
      if (s.idx >= 10) {
        s.over = true;
        s.msg += '｜問答完結：答啱 ' + s.correct + '/10，總分 ' + s.score;
      } else {
        s.optOrder = b3shuffle(rng, [0, 1, 2, 3]);
      }
      return s;
    }
  },
  {
    slug: 'math-sprint', title: '數學速算', cat: '知識', icon: '🧮',
    desc: '20 條四則運算，連續答啱有連擊加分。',
    help: '揀正確答案；連擊越長，每題得分越高，答錯連擊歸零。',
    init(rng) {
      return { score: 0, over: false, msg: '開始！快啲計！', idx: 0, correct: 0, streak: 0, best: 0, q: b3MathQ(rng) };
    },
    view(s) {
      if (s.over) return { type: 'choices', prompt: '速算完結！答啱 ' + s.correct + '/20 題', options: [{ label: '再玩一次', act: 'restart' }] };
      return {
        type: 'choices',
        prompt: '第 ' + (s.idx + 1) + '/20 題：' + s.q.text,
        options: s.q.options.map(function (v, i) { return { label: String(v), act: 'a' + i }; }),
        extra: '連擊：' + s.streak + '　最高連擊：' + s.best
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return s.q.options.map(function (v, i) { return { id: 'a' + i, label: String(v) }; });
    },
    act(s, a, rng) {
      if (s.over || !/^a[0-3]$/.test(a)) return s;
      const pick = s.q.options[parseInt(a.slice(1), 10)];
      if (pick === s.q.ans) {
        s.correct++; s.streak++;
        s.best = Math.max(s.best, s.streak);
        const gain = 10 + (s.streak - 1) * 5;
        s.score += gain;
        s.msg = '答啱！連擊 ' + s.streak + '，+' + gain;
      } else {
        s.streak = 0;
        s.msg = '答錯，答案係 ' + s.q.ans + '，連擊歸零';
      }
      s.idx++;
      if (s.idx >= 20) {
        s.over = true;
        s.msg += '｜速算完結：答啱 ' + s.correct + '/20，總分 ' + s.score;
      } else {
        s.q = b3MathQ(rng);
      }
      return s;
    }
  },
  {
    slug: 'stroop', title: '顏色干擾', cat: '反應', icon: '🎨',
    desc: '字義同顏色唔同，唔好俾個字呃到。',
    help: '揀「墨色」（色塊顏色），唔係個字本身嘅意思；共 20 題。',
    init(rng) {
      return { score: 0, over: false, msg: '開始！揀墨色，唔好理字義！', idx: 0, correct: 0, streak: 0, q: b3StroopQ(rng) };
    },
    view(s) {
      if (s.over) return { type: 'choices', prompt: '挑戰完結！答啱 ' + s.correct + '/20 題', options: [{ label: '再玩一次', act: 'restart' }] };
      const word = B3_COLORS[s.q.word], ink = B3_COLORS[s.q.ink];
      return {
        type: 'choices',
        prompt: '第 ' + (s.idx + 1) + '/20 題　字：「' + word.name + '」　墨色：' + ink.block + '　墨色係邊隻色？',
        options: s.q.options.map(function (ci, i) { return { label: B3_COLORS[ci].name + '色', act: 'a' + i }; }),
        extra: '連擊：' + s.streak
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return s.q.options.map(function (ci, i) { return { id: 'a' + i, label: B3_COLORS[ci].name + '色' }; });
    },
    act(s, a, rng) {
      if (s.over || !/^a[0-3]$/.test(a)) return s;
      const pick = s.q.options[parseInt(a.slice(1), 10)];
      if (pick === s.q.ink) {
        s.correct++; s.streak++;
        const gain = 10 + Math.min(s.streak - 1, 5) * 2;
        s.score += gain;
        s.msg = '啱！墨色係' + B3_COLORS[s.q.ink].name + '色，+' + gain;
      } else {
        s.streak = 0;
        s.msg = '錯！墨色係' + B3_COLORS[s.q.ink].name + '色，唔係字義';
      }
      s.idx++;
      if (s.idx >= 20) {
        s.over = true;
        s.msg += '｜挑戰完結：答啱 ' + s.correct + '/20，總分 ' + s.score;
      } else {
        s.q = b3StroopQ(rng);
      }
      return s;
    }
  },
  {
    slug: 'rhythm', title: '節奏敲擊', cat: '反應', icon: '🎵',
    desc: '音符喺四條軌落下，喺判定線撳中佢。',
    help: '音符落到最底綠色判定行時，撳對應軌道得分；漏咗會斷連擊，漏 10 個完局。',
    autoTick: 350,
    init(rng) {
      return { score: 0, over: false, msg: '開始！跟住節奏撳！', notes: [], spawned: 0, total: 36, hits: 0, misses: 0, combo: 0 };
    },
    view(s) {
      const cards = [];
      for (let row = 0; row < 5; row++) {
        for (let lane = 0; lane < 4; lane++) {
          const has = s.notes.some(function (n) { return n.lane === lane && n.row === row; });
          cards.push({
            t: has ? '🎵' : (row === 4 ? '🟩' : '·'),
            bg: has ? '#7e57c2' : (row === 4 ? '#c8e6c9' : '#eceff1'),
            act: 'lane' + lane,
            dim: !has && row < 4
          });
        }
      }
      return { type: 'cards', cards: cards, extra: '命中：' + s.hits + '　漏咗：' + s.misses + '/10　連擊：' + s.combo + '　音符：' + s.spawned + '/' + s.total };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'lane0', label: '軌一' }, { id: 'lane1', label: '軌二' },
        { id: 'lane2', label: '軌三' }, { id: 'lane3', label: '軌四' },
        { id: 'tick', label: '推進' }
      ];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (/^lane[0-3]$/.test(a)) {
        const lane = parseInt(a.slice(4), 10);
        let best = -1;
        s.notes.forEach(function (n, i) {
          if (n.lane === lane && n.row >= 3 && (best < 0 || n.row > s.notes[best].row)) best = i;
        });
        if (best >= 0) {
          const perfect = s.notes[best].row === 4;
          s.notes.splice(best, 1);
          s.hits++; s.combo++;
          const gain = (perfect ? 100 : 50) + Math.min(s.combo, 10) * 5;
          s.score += gain;
          s.msg = (perfect ? '完美！' : '命中！') + '連擊 ' + s.combo + '，+' + gain;
        } else {
          s.combo = 0;
          s.msg = '撳空咗，連擊斷咗';
        }
      } else if (a === 'tick') {
        const kept = [];
        s.notes.forEach(function (n) {
          n.row++;
          if (n.row > 4) {
            s.misses++; s.combo = 0;
            s.msg = '漏咗一個音符！（' + s.misses + '/10）';
          } else kept.push(n);
        });
        s.notes = kept;
        if (s.spawned < s.total && rng() < 0.7) {
          const lane = b3ri(rng, 4);
          if (!s.notes.some(function (n) { return n.lane === lane && n.row === 0; })) {
            s.notes.push({ lane: lane, row: 0 });
            s.spawned++;
          }
        }
        if (s.misses >= 10) {
          s.over = true;
          s.msg = '漏咗 10 個音符，完局！得分 ' + s.score;
        } else if (s.spawned >= s.total && s.notes.length === 0) {
          s.over = true;
          s.msg = '演奏完畢！命中 ' + s.hits + ' 個，總分 ' + s.score;
        }
      }
      return s;
    }
  },
  {
    slug: 'fishing', title: '釣魚時機', cat: '反應', icon: '🎣',
    desc: '力度條來回擺動，停喺綠區就釣到魚。',
    help: '力度條自動擺動，撳空白／收竿停低；停喺綠區範圍釣到魚，越近中心魚越大，共 10 次機會。',
    autoTick: 120,
    init(rng) {
      const center = 0.35 + rng() * 0.4;
      return {
        score: 0, over: false, msg: '開始！睇準綠區收竿！',
        power: 0, dir: 1, zoneLo: center - 0.09, zoneHi: center + 0.09,
        tries: 0, caught: 0
      };
    },
    view(s) {
      const inZone = s.power >= s.zoneLo && s.power <= s.zoneHi;
      return {
        type: 'bars',
        prompt: '綠區：' + Math.round(s.zoneLo * 100) + '% – ' + Math.round(s.zoneHi * 100) + '%，停喺入面就釣到魚！',
        bars: [
          { label: '力度', value: s.power, c: inZone ? '#43a047' : '#fb8c00' },
          { label: '綠區下限', value: s.zoneLo, c: '#a5d6a7' },
          { label: '綠區上限', value: s.zoneHi, c: '#2e7d32' }
        ],
        extra: '機會：' + s.tries + '/10　釣到：' + s.caught + ' 條'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [{ id: 'space', label: '🎣 收竿' }, { id: 'tick', label: '推進' }];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'tick') {
        s.power += s.dir * 0.045;
        if (s.power >= 1) { s.power = 1; s.dir = -1; }
        if (s.power <= 0) { s.power = 0; s.dir = 1; }
      } else if (a === 'space' || a === 'fire') {
        s.tries++;
        const center = (s.zoneLo + s.zoneHi) / 2;
        const diff = Math.abs(s.power - center);
        if (s.power >= s.zoneLo && s.power <= s.zoneHi) {
          s.caught++;
          let fish, gain;
          if (diff < 0.03) { fish = '🐋 大魚'; gain = 300; }
          else if (diff < 0.06) { fish = '🐟 中魚'; gain = 150; }
          else { fish = '🐠 細魚'; gain = 80; }
          s.score += gain;
          s.msg = '釣到' + fish + '！+' + gain + '（第 ' + s.tries + '/10 次）';
        } else {
          s.msg = '走咗條魚…力度 ' + Math.round(s.power * 100) + '% 唔喺綠區（第 ' + s.tries + '/10 次）';
        }
        if (s.tries >= 10) {
          s.over = true;
          s.msg += '｜釣魚完結：釣到 ' + s.caught + ' 條，總分 ' + s.score;
        } else {
          const c = 0.3 + rng() * 0.45;
          s.zoneLo = c - 0.09; s.zoneHi = c + 0.09;
          s.power = 0; s.dir = 1;
        }
      }
      return s;
    }
  },
  {
    slug: 'tower-defense', title: '塔防', cat: '策略', icon: '🗼',
    desc: '喺路徑旁建塔，擋住三波敵人進攻。',
    help: '撳草地格花 30 金建塔，塔會自動攻擊射程內敵人；敵人行到右邊出口扣命，守住 3 波勝利。',
    autoTick: 400,
    init(rng) {
      return {
        score: 0, over: false, msg: '開始！撳草地建塔守住出口！',
        cols: 8, rows: 6, money: 90, lives: 10, wave: 1,
        path: [[0, 2], [1, 2], [2, 2], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4]],
        towers: [], enemies: [], spawned: 0, total: 8, ticks: 0, kills: 0
      };
    },
    view(s) {
      const cells = [];
      for (let y = 0; y < s.rows; y++) {
        for (let x = 0; x < s.cols; x++) {
          const onPath = s.path.some(function (p) { return p[0] === x && p[1] === y; });
          const tower = s.towers.some(function (t) { return t.x === x && t.y === y; });
          const enemy = s.enemies.some(function (e) {
            const p = s.path[b3clamp(Math.round(e.pos), 0, s.path.length - 1)];
            return p[0] === x && p[1] === y;
          });
          let t = '🌿', bg = '#a5d6a7';
          if (onPath) { t = '🟫'; bg = '#d7ccc8'; }
          if (x === 7 && y === 4) { t = '🏰'; bg = '#ffe082'; }
          if (tower) { t = '🗼'; bg = '#90caf9'; }
          if (enemy) { t = '👾'; bg = '#ef9a9a'; }
          cells.push({ t: t, bg: bg, fg: '#000000', act: 'c' + (y * s.cols + x) });
        }
      }
      return {
        type: 'grid', cols: s.cols, rows: s.rows, cells: cells,
        extra: '金錢：' + s.money + '　命：' + s.lives + '　波次：' + s.wave + '/3　敵人：' + s.spawned + '/' + s.total + '　擊殺：' + s.kills
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      const list = [{ id: 'tick', label: '推進' }];
      if (s.money >= 30) {
        for (let y = 0; y < s.rows; y++) {
          for (let x = 0; x < s.cols; x++) {
            const onPath = s.path.some(function (p) { return p[0] === x && p[1] === y; });
            const has = s.towers.some(function (t) { return t.x === x && t.y === y; });
            if (!onPath && !has) list.push({ id: 'c' + (y * s.cols + x), label: '建塔(' + (x + 1) + ',' + (y + 1) + ')' });
          }
        }
      }
      return list;
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (/^c\d+$/.test(a)) {
        const idx = parseInt(a.slice(1), 10);
        const x = idx % s.cols, y = Math.floor(idx / s.cols);
        const onPath = s.path.some(function (p) { return p[0] === x && p[1] === y; });
        const has = s.towers.some(function (t) { return t.x === x && t.y === y; });
        if (onPath) s.msg = '路徑上面唔可以建塔';
        else if (has) s.msg = '呢格已經有塔';
        else if (s.money < 30) s.msg = '金錢不足，建塔要 30 金';
        else {
          s.money -= 30;
          s.towers.push({ x: x, y: y });
          s.msg = '建咗一座塔！剩 ' + s.money + ' 金';
        }
        return s;
      }
      if (a !== 'tick') return s;
      s.ticks++;
      if (s.spawned < s.total && s.ticks % 3 === 1) {
        s.enemies.push({ pos: 0, hp: 4 + s.wave * 2 });
        s.spawned++;
      }
      s.towers.forEach(function (t) {
        let target = null, bestDist = 2.3;
        s.enemies.forEach(function (e) {
          const p = s.path[b3clamp(Math.round(e.pos), 0, s.path.length - 1)];
          const d = Math.sqrt((p[0] - t.x) * (p[0] - t.x) + (p[1] - t.y) * (p[1] - t.y));
          if (d <= bestDist) { bestDist = d; target = e; }
        });
        if (target) target.hp -= 1;
      });
      const kept = [];
      s.enemies.forEach(function (e) {
        if (e.hp <= 0) {
          s.kills++; s.money += 7; s.score += 50;
          s.msg = '擊殺敵人！+50 分、+7 金';
          return;
        }
        e.pos += 0.45;
        if (e.pos >= s.path.length - 1) {
          s.lives--;
          s.msg = '敵人衝入城堡！剩 ' + s.lives + ' 條命';
        } else kept.push(e);
      });
      s.enemies = kept;
      if (s.lives <= 0) {
        s.over = true;
        s.msg = '城堡失守！擊殺 ' + s.kills + ' 個敵人，得分 ' + s.score;
      } else if (s.spawned >= s.total && s.enemies.length === 0) {
        if (s.wave >= 3) {
          s.score += s.lives * 50;
          s.over = true;
          s.msg = '守住三波，勝利！總分 ' + s.score;
        } else {
          s.wave++;
          s.spawned = 0;
          s.total = 8 + (s.wave - 1) * 4;
          s.money += 30;
          s.msg = '第 ' + s.wave + ' 波嚟緊！獎勵 30 金，快啲補塔';
        }
      }
      return s;
    }
  },
  {
    slug: 'stack-tower', title: '疊塔', cat: '反應', icon: '🧱',
    desc: '方塊左右移動，撳掣放低疊高座塔。',
    help: '方塊自動左右移動，撳空白放低；只有重疊部分保留，完全偏晒就完，疊到 12 層勝利。',
    autoTick: 120,
    init(rng) {
      return {
        score: 0, over: false, msg: '開始！睇準時機放低方塊！',
        blocks: [{ x: 190, w: 100 }],
        moving: { x: 185, w: 100, dir: rng() < 0.5 ? -1 : 1 }
      };
    },
    view(s) {
      const offset = Math.max(0, (s.blocks.length - 9) * 24);
      const items = [];
      s.blocks.forEach(function (b, i) {
        items.push({
          x: b.x, y: 360 - i * 24 + offset, shape: 'rect', anchor: 'tl', w: b.w, h: 22,
          c: ['#ef5350', '#ab47bc', '#5c6bc0', '#26a69a', '#9ccc65', '#ffca28'][i % 6], t: ''
        });
      });
      if (!s.over) {
        items.push({
          x: s.moving.x, y: 360 - s.blocks.length * 24 + offset, shape: 'rect', anchor: 'tl',
          w: s.moving.w, h: 22, c: '#78909c', t: ''
        });
      }
      return { type: 'entities', w: 480, h: 400, bg: '#e3f2fd', items: items, extra: '層數：' + s.blocks.length + '/12　闊度：' + Math.round(s.moving.w) };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [{ id: 'space', label: '放低方塊' }, { id: 'tick', label: '推進' }];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'tick') {
        const speed = 4 + s.blocks.length * 0.45;
        s.moving.x += s.moving.dir * speed;
        if (s.moving.x <= 0) { s.moving.x = 0; s.moving.dir = 1; }
        if (s.moving.x + s.moving.w >= 480) { s.moving.x = 480 - s.moving.w; s.moving.dir = -1; }
      } else if (a === 'space' || a === 'fire') {
        const top = s.blocks[s.blocks.length - 1];
        const lo = Math.max(s.moving.x, top.x);
        const hi = Math.min(s.moving.x + s.moving.w, top.x + top.w);
        const overlap = hi - lo;
        if (overlap <= 2) {
          s.over = true;
          s.msg = '完全偏晒，座塔冧咗！疊到 ' + s.blocks.length + ' 層，得分 ' + s.score;
          return s;
        }
        s.blocks.push({ x: lo, w: overlap });
        const gain = 50 + Math.round(overlap);
        s.score += gain;
        if (s.blocks.length >= 12) {
          s.over = true;
          s.msg = '疊到 12 層，勝利！總分 ' + s.score;
        } else {
          s.msg = '疊到第 ' + s.blocks.length + ' 層！+' + gain;
          s.moving = {
            x: rng() < 0.5 ? 0 : 480 - overlap,
            w: overlap,
            dir: rng() < 0.5 ? -1 : 1
          };
          if (s.moving.x === 0) s.moving.dir = 1;
          if (s.moving.x + s.moving.w >= 480) s.moving.dir = -1;
        }
      }
      return s;
    }
  },
  {
    slug: 'pool-shot', title: '桌球瞄準', cat: '技巧', icon: '🎱',
    desc: '調角度同力度，將六個波打入袋。',
    help: '左右調角度、上下調力度，撳空白／開波擊球；12 桿內打入 6 個波得分，白波入袋扣分。',
    init(rng) {
      const spots = [[300, 160], [352, 108], [352, 212], [404, 78], [404, 160], [404, 242]];
      const colors = ['#fdd835', '#1e88e5', '#e53935', '#8e24aa', '#fb8c00', '#43a047'];
      return {
        score: 0, over: false, msg: '開始！調好角度力度就開波！',
        angle: 0, power: 3, shots: 0, pocketed: 0,
        balls: [{ x: 110, y: 160, vx: 0, vy: 0, c: '#ffffff', cue: true, gone: false }].concat(
          spots.map(function (p, i) {
            return { x: p[0], y: p[1], vx: 0, vy: 0, c: colors[i], cue: false, gone: false };
          })
        )
      };
    },
    view(s) {
      const items = [];
      [[24, 24], [240, 20], [456, 24], [24, 296], [240, 300], [456, 296]].forEach(function (p) {
        items.push({ x: p[0], y: p[1], r: 15, shape: 'circle', c: '#212121', t: '' });
      });
      const cue = s.balls[0];
      if (!s.over && !cue.gone) {
        const rad = s.angle * Math.PI / 180;
        for (let i = 1; i <= 5; i++) {
          items.push({
            x: cue.x + Math.cos(rad) * i * 22, y: cue.y + Math.sin(rad) * i * 22,
            r: 3, shape: 'circle', c: '#ffffff', t: ''
          });
        }
      }
      s.balls.forEach(function (b) {
        if (!b.gone) items.push({ x: b.x, y: b.y, r: 11, shape: 'circle', c: b.c, t: b.cue ? '⚪' : '🎱' });
      });
      return {
        type: 'entities', w: 480, h: 320, bg: '#2e7d32', items: items,
        extra: '角度：' + s.angle + '°　力度：' + s.power + '/5　桿數：' + s.shots + '/12　入袋：' + s.pocketed + '/6'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'left', label: '角度 -5°' }, { id: 'right', label: '角度 +5°' },
        { id: 'up', label: '力度 +' }, { id: 'down', label: '力度 -' },
        { id: 'fire', label: '🎱 開波' }
      ];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'left') { s.angle -= 5; if (s.angle < -180) s.angle += 360; s.msg = '角度 ' + s.angle + '°'; return s; }
      if (a === 'right') { s.angle += 5; if (s.angle > 180) s.angle -= 360; s.msg = '角度 ' + s.angle + '°'; return s; }
      if (a === 'up') { s.power = b3clamp(s.power + 1, 1, 5); s.msg = '力度 ' + s.power + '/5'; return s; }
      if (a === 'down') { s.power = b3clamp(s.power - 1, 1, 5); s.msg = '力度 ' + s.power + '/5'; return s; }
      if (a !== 'fire' && a !== 'space') return s;
      const cue = s.balls[0];
      const rad = s.angle * Math.PI / 180;
      const speed = 3 + s.power * 2.2;
      cue.vx = Math.cos(rad) * speed;
      cue.vy = Math.sin(rad) * speed;
      s.shots++;
      const pockets = [[24, 24], [240, 20], [456, 24], [24, 296], [240, 300], [456, 296]];
      let gained = 0, scratch = false;
      for (let step = 0; step < 700; step++) {
        let moving = false;
        s.balls.forEach(function (b) {
          if (b.gone) return;
          if (Math.abs(b.vx) > 0.04 || Math.abs(b.vy) > 0.04) moving = true;
          b.x += b.vx; b.y += b.vy;
          b.vx *= 0.986; b.vy *= 0.986;
          pockets.forEach(function (p) {
            const dx = b.x - p[0], dy = b.y - p[1];
            if (!b.gone && dx * dx + dy * dy < 18 * 18) {
              b.gone = true; b.vx = 0; b.vy = 0;
              if (b.cue) scratch = true;
              else { s.pocketed++; gained += 100; }
            }
          });
          if (b.gone) return;
          if (b.x < 31) { b.x = 31; b.vx = Math.abs(b.vx); }
          if (b.x > 449) { b.x = 449; b.vx = -Math.abs(b.vx); }
          if (b.y < 31) { b.y = 31; b.vy = Math.abs(b.vy); }
          if (b.y > 289) { b.y = 289; b.vy = -Math.abs(b.vy); }
        });
        for (let i = 0; i < s.balls.length; i++) {
          for (let j = i + 1; j < s.balls.length; j++) {
            const b1 = s.balls[i], b2 = s.balls[j];
            if (b1.gone || b2.gone) continue;
            const dx = b2.x - b1.x, dy = b2.y - b1.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > 0 && d2 < 22 * 22) {
              const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
              const push = (22 - d) / 2;
              b1.x -= nx * push; b1.y -= ny * push;
              b2.x += nx * push; b2.y += ny * push;
              const rel = (b1.vx - b2.vx) * nx + (b1.vy - b2.vy) * ny;
              if (rel > 0) {
                b1.vx -= rel * nx; b1.vy -= rel * ny;
                b2.vx += rel * nx; b2.vy += rel * ny;
              }
            }
          }
        }
        if (!moving) break;
      }
      s.balls.forEach(function (b) { b.vx = 0; b.vy = 0; });
      s.score += gained;
      if (scratch) {
        s.score = Math.max(0, s.score - 50);
        cue.gone = false; cue.x = 110; cue.y = 160;
        s.msg = '白波入袋，扣 50 分！';
      } else if (gained > 0) {
        s.msg = '入袋！+' + gained + '（共入 ' + s.pocketed + '/6）';
      } else {
        s.msg = '未入袋，調下角度再試（第 ' + s.shots + '/12 桿）';
      }
      if (s.pocketed >= 6) {
        s.score += (12 - s.shots) * 20;
        s.over = true;
        s.msg = '六個波全部入袋！用咗 ' + s.shots + ' 桿，總分 ' + s.score;
      } else if (s.shots >= 12) {
        s.over = true;
        s.msg += '｜12 桿用完：入咗 ' + s.pocketed + '/6，總分 ' + s.score;
      }
      return s;
    }
  }
);

{
  const b4clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const b4ri = (rng, n) => Math.floor(rng() * n);
  const b4gauge = (v) => {
    const n = Math.round(b4clamp(v, 0, 1) * 10);
    return '█'.repeat(n) + '░'.repeat(10 - n);
  };

  // ---------- 1. 高爾夫推桿 ----------
  const b4golfSetup = (s, rng) => {
    s.ball = { x: 55, y: 90 + rng() * 140 };
    s.cup = { x: 370 + rng() * 60, y: 60 + rng() * 200 };
    const base = Math.atan2(s.cup.y - s.ball.y, s.cup.x - s.ball.x) * 180 / Math.PI;
    s.deg = Math.round(base + (rng() - 0.5) * 24);
    s.pow = 0.55;
    s.holeStrokes = 0;
  };
  const golfPutt = {
    slug: 'golf-putt', title: '高爾夫推桿', cat: '運動', icon: '⛳',
    desc: '調校方向同力度，9 洞推桿入洞計分。',
    help: '左右鍵調方向，上下鍵調力度，空白鍵推桿。太力會衝過洞口，入洞先計分。',
    init(rng) {
      const s = { score: 0, over: false, msg: '第 1 洞，瞄準旗杆推桿！', hole: 1, strokes: 0 };
      b4golfSetup(s, rng);
      return s;
    },
    view(s) {
      const rad = s.deg * Math.PI / 180;
      const items = [
        { x: 120, y: 60, r: 34, t: '', c: '#e8d28a', shape: 'circle' },
        { x: 300, y: 270, r: 40, t: '', c: '#57a75a', shape: 'circle' },
        { x: s.cup.x, y: s.cup.y, r: 11, t: '', c: '#1c1c1c', shape: 'circle' },
        { x: s.cup.x, y: s.cup.y - 22, r: 12, t: '🚩', shape: 'circle' }
      ];
      for (let i = 1; i <= 8; i++) {
        items.push({
          x: s.ball.x + Math.cos(rad) * s.pow * 320 * i / 8,
          y: s.ball.y + Math.sin(rad) * s.pow * 320 * i / 8,
          r: 3, t: '', c: '#ffffff', shape: 'circle'
        });
      }
      items.push({ x: s.ball.x, y: s.ball.y, r: 8, t: '', c: '#ffffff', shape: 'circle' });
      return {
        type: 'entities', w: 480, h: 320, bg: '#3e8e4f', items,
        extra: '第 ' + s.hole + '/9 洞｜本洞 ' + s.holeStrokes + ' 桿｜總桿 ' + s.strokes +
          '｜方向 ' + s.deg + '°｜力度 ' + Math.round(s.pow * 100) + '% ' + b4gauge(s.pow)
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'left', label: '◀ 轉方向' }, { id: 'right', label: '轉方向 ▶' },
        { id: 'up', label: '▲ 加力度' }, { id: 'down', label: '▼ 減力度' },
        { id: 'fire', label: '推桿！' }
      ];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'left') { s.deg -= 4; s.msg = '方向 ' + s.deg + '°'; }
      else if (a === 'right') { s.deg += 4; s.msg = '方向 ' + s.deg + '°'; }
      else if (a === 'up') { s.pow = b4clamp(Math.round((s.pow + 0.05) * 100) / 100, 0.1, 1); s.msg = '力度 ' + Math.round(s.pow * 100) + '%'; }
      else if (a === 'down') { s.pow = b4clamp(Math.round((s.pow - 0.05) * 100) / 100, 0.1, 1); s.msg = '力度 ' + Math.round(s.pow * 100) + '%'; }
      else if (a === 'fire') {
        const rad = s.deg * Math.PI / 180;
        let x = s.ball.x, y = s.ball.y;
        let vx = Math.cos(rad) * s.pow * 14, vy = Math.sin(rad) * s.pow * 14;
        let sunk = false;
        for (let i = 0; i < 400; i++) {
          x += vx; y += vy;
          if (x < 12) { x = 12; vx = -vx * 0.7; }
          if (x > 468) { x = 468; vx = -vx * 0.7; }
          if (y < 12) { y = 12; vy = -vy * 0.7; }
          if (y > 308) { y = 308; vy = -vy * 0.7; }
          vx *= 0.96; vy *= 0.96;
          const sp = Math.hypot(vx, vy);
          if (Math.hypot(x - s.cup.x, y - s.cup.y) < 15 && sp < 6.5) { sunk = true; break; }
          if (sp < 0.15) break;
        }
        s.holeStrokes++; s.strokes++;
        if (sunk) {
          const pts = Math.max(10, 110 - (s.holeStrokes - 1) * 25);
          s.score += pts;
          if (s.hole >= 9) {
            s.over = true;
            s.msg = '入洞！+' + pts + ' 分。9 洞打完，總桿 ' + s.strokes + '，總分 ' + s.score + '！';
          } else {
            s.hole++;
            b4golfSetup(s, rng);
            s.msg = '入洞！+' + pts + ' 分。去第 ' + s.hole + ' 洞。';
          }
        } else {
          s.ball = { x: Math.round(x), y: Math.round(y) };
          const d = Math.round(Math.hypot(x - s.cup.x, y - s.cup.y));
          s.msg = '未入，離洞口約 ' + d + ' 步，再推！';
        }
      }
      return s;
    }
  };

  // ---------- 2. 保齡球 ----------
  const b4pins = [];
  [[0], [-1, 1], [-2, 0, 2], [-3, -1, 1, 3]].forEach((row, r) => {
    row.forEach((off) => b4pins.push({ x: 240 + off * 26, y: 150 - r * 34 }));
  });
  const bowling = {
    slug: 'bowling', title: '保齡球', cat: '運動', icon: '🎳',
    desc: '定方向再定力度，10 格撞瓶計分。',
    help: '瞄準會左右擺動，按空白定方向；力度條擺動時再按空白擲出。全中加獎分，補中都有獎。',
    autoTick: 250,
    init() {
      return {
        score: 0, over: false, msg: '第 1 格：等瞄準擺到啱位，按空白定方向！',
        frame: 1, roll: 1, framePins: 0, standing: Array(10).fill(true),
        phase: 'dir', dir: -1, dirStep: 0.2, pow: 0, powStep: 0.1, last: -1
      };
    },
    view(s) {
      const items = [
        { x: 240, y: 160, w: 240, h: 320, t: '', c: '#d9b380', shape: 'rect' },
        { x: 240, y: 160, w: 8, h: 320, t: '', c: '#c49a5e', shape: 'rect' }
      ];
      b4pins.forEach((p, i) => {
        if (s.standing[i]) items.push({ x: p.x, y: p.y, r: 15, t: '🎳', shape: 'circle' });
      });
      items.push({ x: 240 + s.dir * 95, y: 288, r: 17, t: '🔵', shape: 'circle' });
      const dirGauge = b4gauge((s.dir + 1) / 2);
      return {
        type: 'entities', w: 480, h: 320, bg: '#4a3b2a', items,
        extra: '第 ' + s.frame + '/10 格 第 ' + s.roll + ' 擲｜方向 ' + dirGauge +
          '｜力度 ' + b4gauge(s.phase === 'power' ? s.pow : 0) +
          (s.last >= 0 ? '｜上一擲撞倒 ' + s.last + ' 瓶' : '')
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'space', label: s.phase === 'dir' ? '定方向' : '擲出！' },
        { id: 'tick', label: '擺動' }
      ];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'tick') {
        if (s.phase === 'dir') {
          s.dir = Math.round((s.dir + s.dirStep) * 100) / 100;
          if (s.dir >= 1) { s.dir = 1; s.dirStep = -0.2; }
          if (s.dir <= -1) { s.dir = -1; s.dirStep = 0.2; }
        } else {
          s.pow = Math.round((s.pow + s.powStep) * 100) / 100;
          if (s.pow >= 1) { s.pow = 1; s.powStep = -0.1; }
          if (s.pow <= 0) { s.pow = 0; s.powStep = 0.1; }
        }
      } else if (a === 'space') {
        if (s.phase === 'dir') {
          s.phase = 'power'; s.pow = 0; s.powStep = 0.1;
          s.msg = '方向定好！等力度去到約八成，按空白擲出。';
        } else {
          let ballX = 240 + s.dir * 95;
          if (s.pow > 0.95) ballX += (rng() - 0.5) * 70; // 太大力會飄
          const reach = 18 + s.pow * 78;
          let knocked = 0;
          b4pins.forEach((p, i) => {
            if (!s.standing[i]) return;
            const dist = Math.abs(p.x - ballX);
            const chance = b4clamp(1.15 - dist / reach, 0, 0.97);
            if (rng() < chance) { s.standing[i] = false; knocked++; }
          });
          s.last = knocked;
          s.score += knocked;
          s.framePins += knocked;
          const strike = s.roll === 1 && knocked === 10;
          const spare = s.roll === 2 && s.framePins === 10;
          if (strike) s.score += 10;
          if (spare) s.score += 5;
          if (s.roll === 1 && !strike) {
            s.roll = 2; s.phase = 'dir'; s.dir = -1; s.dirStep = 0.2;
            s.msg = '撞倒 ' + knocked + ' 瓶，仲有 ' + (10 - knocked) + ' 瓶，第二擲補中佢！';
          } else {
            const tag = strike ? '全中！獎 10 分。' : spare ? '補中！獎 5 分。' : '呢格共 ' + s.framePins + ' 瓶。';
            if (s.frame >= 10) {
              s.over = true;
              s.msg = tag + '10 格打完，總分 ' + s.score + '！';
            } else {
              s.frame++; s.roll = 1; s.framePins = 0;
              s.standing = Array(10).fill(true);
              s.phase = 'dir'; s.dir = -1; s.dirStep = 0.2;
              s.msg = tag + '去第 ' + s.frame + ' 格。';
            }
          }
        }
      }
      return s;
    }
  };

  // ---------- 3. 飛鏢 ----------
  const darts = {
    slug: 'darts', title: '飛鏢', cat: '運動', icon: '🎯',
    desc: '準星不停移動，捉緊時機投 10 鏢計環分。',
    help: '準星會自己郁，按空白投鏢。越近紅心分越高，紅心 50 分。',
    autoTick: 200,
    init(rng) {
      return {
        score: 0, over: false, msg: '準星移動中，睇準紅心按空白！',
        cx: 150 + rng() * 180, cy: 90 + rng() * 140,
        vx: rng() < 0.5 ? -7 : 7, vy: rng() < 0.5 ? -5 : 5,
        thrown: 0, marks: [], last: -1
      };
    },
    view(s) {
      const items = [
        { x: 240, y: 160, r: 128, t: '', c: '#222222', shape: 'circle' },
        { x: 240, y: 160, r: 96, t: '', c: '#f2e3c6', shape: 'circle' },
        { x: 240, y: 160, r: 66, t: '', c: '#c0392b', shape: 'circle' },
        { x: 240, y: 160, r: 40, t: '', c: '#f2e3c6', shape: 'circle' },
        { x: 240, y: 160, r: 16, t: '', c: '#c0392b', shape: 'circle' }
      ];
      s.marks.forEach((m) => items.push({ x: m.x, y: m.y, r: 9, t: '✖', c: '#1c1c1c', shape: 'circle' }));
      if (!s.over) items.push({ x: s.cx, y: s.cy, r: 16, t: '⊕', c: '#1463d8', shape: 'circle' });
      return {
        type: 'entities', w: 480, h: 320, bg: '#5b4636', items,
        extra: '已投 ' + s.thrown + '/10 鏢' + (s.last >= 0 ? '｜上一鏢 ' + s.last + ' 分' : '') +
          '｜環分：紅心50・內環30・中環20・外環10・邊緣5'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [{ id: 'space', label: '投鏢！' }, { id: 'tick', label: '準星移動' }];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'tick') {
        s.cx += s.vx; s.cy += s.vy;
        if (s.cx < 90 || s.cx > 390) { s.vx = -s.vx; s.cx = b4clamp(s.cx, 90, 390); }
        if (s.cy < 25 || s.cy > 295) { s.vy = -s.vy; s.cy = b4clamp(s.cy, 25, 295); }
        s.vx = b4clamp(s.vx + (rng() - 0.5) * 1.6, -11, 11);
        s.vy = b4clamp(s.vy + (rng() - 0.5) * 1.6, -9, 9);
        if (Math.abs(s.vx) < 3) s.vx = s.vx < 0 ? -3 : 3;
        if (Math.abs(s.vy) < 2) s.vy = s.vy < 0 ? -2 : 2;
      } else if (a === 'space') {
        const x = Math.round(s.cx + (rng() - 0.5) * 12);
        const y = Math.round(s.cy + (rng() - 0.5) * 12);
        const d = Math.hypot(x - 240, y - 160);
        const pts = d <= 16 ? 50 : d <= 40 ? 30 : d <= 66 ? 20 : d <= 96 ? 10 : d <= 128 ? 5 : 0;
        s.marks.push({ x, y });
        s.thrown++; s.last = pts; s.score += pts;
        if (s.thrown >= 10) {
          s.over = true;
          s.msg = '最後一鏢 ' + pts + ' 分。10 鏢投完，總分 ' + s.score + '！';
        } else {
          s.vx *= 1.06; s.vy *= 1.06;
          s.msg = pts === 50 ? '正中紅心！50 分！' : '呢鏢 ' + pts + ' 分，繼續！';
        }
      }
      return s;
    }
  };

  // ---------- 4. 射箭 ----------
  const archery = {
    slug: 'archery', title: '射箭', cat: '運動', icon: '🏹',
    desc: '睇風向調瞄準，10 箭射靶計環分。',
    help: '方向鍵移動瞄準點，空白放箭。風會吹偏箭，記得預留偏差逆風瞄。',
    init(rng) {
      return {
        score: 0, over: false, msg: '睇住風向，調好瞄準先放箭！',
        tx: 240 + Math.round((rng() - 0.5) * 70), ty: 160 + Math.round((rng() - 0.5) * 70),
        wind: b4ri(rng, 9) - 4, arrows: 0, marks: [], last: -1
      };
    },
    view(s) {
      const items = [
        { x: 240, y: 160, r: 126, t: '', c: '#f5f5f5', shape: 'circle' },
        { x: 240, y: 160, r: 102, t: '', c: '#2b2b2b', shape: 'circle' },
        { x: 240, y: 160, r: 80, t: '', c: '#2e7fd9', shape: 'circle' },
        { x: 240, y: 160, r: 58, t: '', c: '#d93b2e', shape: 'circle' },
        { x: 240, y: 160, r: 36, t: '', c: '#f7c948', shape: 'circle' },
        { x: 240, y: 160, r: 14, t: '', c: '#f7c948', shape: 'circle' }
      ];
      s.marks.forEach((m) => items.push({ x: m.x, y: m.y, r: 8, t: '➤', c: '#333333', shape: 'circle' }));
      if (!s.over) items.push({ x: s.tx, y: s.ty, r: 15, t: '⊕', c: '#1463d8', shape: 'circle' });
      const windTxt = s.wind === 0 ? '無風' : (s.wind > 0 ? '東風 ➡ ' : '西風 ⬅ ') + Math.abs(s.wind) + ' 級';
      return {
        type: 'entities', w: 480, h: 320, bg: '#a8d8f0', items,
        extra: '第 ' + Math.min(s.arrows + 1, 10) + '/10 箭｜' + windTxt +
          (s.last >= 0 ? '｜上一箭 ' + s.last + ' 分' : '') + '｜靶心 10 分，向外遞減'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'up', label: '▲ 瞄上' }, { id: 'down', label: '▼ 瞄下' },
        { id: 'left', label: '◀ 瞄左' }, { id: 'right', label: '瞄右 ▶' },
        { id: 'fire', label: '放箭！' }
      ];
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a === 'up') s.ty = b4clamp(s.ty - 9, 20, 300);
      else if (a === 'down') s.ty = b4clamp(s.ty + 9, 20, 300);
      else if (a === 'left') s.tx = b4clamp(s.tx - 9, 60, 420);
      else if (a === 'right') s.tx = b4clamp(s.tx + 9, 60, 420);
      else if (a === 'fire') {
        const x = Math.round(s.tx + s.wind * 11 + (rng() - 0.5) * 14);
        const y = Math.round(s.ty + (rng() - 0.5) * 14);
        const d = Math.hypot(x - 240, y - 160);
        const rings = [[14, 10], [36, 9], [58, 7], [80, 5], [102, 3], [126, 1]];
        let pts = 0;
        for (const [r, p] of rings) { if (d <= r) { pts = p; break; } }
        s.marks.push({ x, y });
        s.arrows++; s.last = pts; s.score += pts;
        if (s.arrows >= 10) {
          s.over = true;
          s.msg = '最後一箭 ' + pts + ' 分。10 箭射完，總分 ' + s.score + ' / 100！';
        } else {
          s.wind = b4ri(rng, 9) - 4;
          s.tx = 240 + Math.round((rng() - 0.5) * 70);
          s.ty = 160 + Math.round((rng() - 0.5) * 70);
          s.msg = pts >= 9 ? '靚箭！' + pts + ' 分！' : pts === 0 ? '脫靶！留意風向。' : '呢箭 ' + pts + ' 分。';
        }
      }
      return s;
    }
  };

  // ---------- 5. 十二碼 ----------
  const b4zones = ['左上', '中上', '右上', '左下', '中下', '右下'];
  const penalty = {
    slug: 'penalty', title: '十二碼', cat: '運動', icon: '⚽',
    desc: '揀射門位置鬥守門員，5 輪定勝負。',
    help: '揀一個射門位置。守門員會撲向一邊，射角位有機會中柱，射中間就唔會中柱。',
    init() {
      return { score: 0, over: false, msg: '第一輪，揀位置射！', round: 1, goals: 0, last: '' };
    },
    view(s) {
      return {
        type: 'choices',
        prompt: s.over
          ? '全場完：入咗 ' + s.goals + ' / 5 球'
          : '第 ' + s.round + '/5 輪｜已入 ' + s.goals + ' 球｜揀射門位置：',
        options: b4zones.map((z, i) => ({ label: '🥅 ' + z, act: 'shoot-' + i })),
        extra: s.last || '守門員企喺龍門前虎視眈眈……'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return b4zones.map((z, i) => ({ id: 'shoot-' + i, label: '射' + z }));
    },
    act(s, a, rng) {
      if (s.over || !a.startsWith('shoot-')) return s;
      const i = Number(a.slice(6));
      if (!(i >= 0 && i < 6)) return s;
      const keeper = b4ri(rng, 6);
      const corner = i === 0 || i === 2 || i === 3 || i === 5;
      let result;
      if (corner && rng() < 0.12) result = '中柱彈出！射' + b4zones[i] + '太刁鑽喇。';
      else if (keeper === i) result = '俾守門員撲出！佢正正撲向' + b4zones[keeper] + '。';
      else {
        s.goals++; s.score = s.goals;
        result = '入球！射' + b4zones[i] + '，守門員撲咗去' + b4zones[keeper] + '。';
      }
      s.last = result;
      if (s.round >= 5) {
        s.over = true;
        s.msg = result + ' 5 輪完，入咗 ' + s.goals + ' 球' +
          (s.goals >= 4 ? '，神射手！' : s.goals >= 3 ? '，贏波！' : '，下次再努力。');
      } else {
        s.round++;
        s.msg = result + ' 第 ' + s.round + ' 輪。';
      }
      return s;
    }
  };

  // ---------- 6. 跳舞箭嘴 ----------
  const b4dirs = [
    { id: 'up', t: '⬆️' }, { id: 'down', t: '⬇️' },
    { id: 'left', t: '⬅️' }, { id: 'right', t: '➡️' }
  ];
  const b4dirIcon = (id) => b4dirs.find((d) => d.id === id).t;
  const danceArrows = {
    slug: 'dance-arrows', title: '跳舞箭嘴', cat: '反應', icon: '💃',
    desc: '箭嘴逐個落嚟，撳啱方向跟住節拍跳。',
    help: '金色箭嘴係而家要撳嘅方向，用方向鍵跟住撳。遲過三拍會錯過，連擊有加分。',
    autoTick: 400,
    init(rng) {
      const seq = [];
      for (let i = 0; i < 30; i++) seq.push(b4dirs[b4ri(rng, 4)].id);
      return {
        score: 0, over: false, msg: '音樂起！撳金色箭嘴嘅方向！',
        seq, idx: 0, combo: 0, maxCombo: 0, beat: 0, hits: 0, misses: 0
      };
    },
    view(s) {
      const cards = [];
      if (s.over) cards.push({ t: '🏁', bg: '#f7c948' });
      for (let i = s.idx; i < Math.min(s.idx + 8, s.seq.length); i++) {
        cards.push({
          t: b4dirIcon(s.seq[i]),
          bg: i === s.idx ? '#f7c948' : '#eef2f7',
          dim: i > s.idx + 3
        });
      }
      return {
        type: 'cards', cards,
        extra: '進度 ' + s.idx + '/30｜連擊 x' + s.combo + '（最高 x' + s.maxCombo + '）｜命中 ' +
          s.hits + '｜錯過 ' + s.misses + '｜節拍 ' + '●'.repeat(s.beat) + '○'.repeat(Math.max(0, 3 - s.beat))
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      return [
        { id: 'up', label: '⬆️ 上' }, { id: 'down', label: '⬇️ 下' },
        { id: 'left', label: '⬅️ 左' }, { id: 'right', label: '➡️ 右' },
        { id: 'tick', label: '節拍' }
      ];
    },
    act(s, a) {
      if (s.over) return s;
      const finish = () => {
        if (s.idx >= s.seq.length) {
          s.over = true;
          s.msg = '跳完！命中 ' + s.hits + '/30，最高連擊 x' + s.maxCombo + '，總分 ' + s.score + '！';
          return true;
        }
        return false;
      };
      if (a === 'tick') {
        s.beat++;
        if (s.beat >= 3) {
          s.misses++; s.combo = 0; s.idx++; s.beat = 0;
          if (!finish()) s.msg = '錯過咗一個箭嘴，跟返節拍！';
        }
      } else if (b4dirs.some((d) => d.id === a)) {
        if (a === s.seq[s.idx]) {
          s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);
          s.hits++; s.idx++; s.beat = 0;
          s.score += 10 + Math.min(s.combo, 10) * 2;
          if (!finish()) s.msg = s.combo >= 5 ? '連擊 x' + s.combo + '，好勁！' : '啱！繼續！';
        } else {
          s.combo = 0; s.misses++;
          s.score = Math.max(0, s.score - 5);
          s.msg = '撳錯方向，連擊斷咗！';
        }
      }
      return s;
    }
  };

  // ---------- 7. 找不同 ----------
  const b4pool = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍋', '🥝', '🍑', '🍒', '🥭'];
  const b4spotSetup = (s, rng) => {
    s.left = [];
    for (let i = 0; i < 16; i++) s.left.push(b4pool[b4ri(rng, b4pool.length)]);
    s.right = s.left.slice();
    s.diffs = [];
    while (s.diffs.length < 3) {
      const i = b4ri(rng, 16);
      if (!s.diffs.includes(i)) s.diffs.push(i);
    }
    s.diffs.forEach((i) => {
      let e = b4pool[b4ri(rng, b4pool.length)];
      while (e === s.left[i]) e = b4pool[b4ri(rng, b4pool.length)];
      s.right[i] = e;
    });
    s.found = [];
  };
  const spotDifference = {
    slug: 'spot-difference', title: '找不同', cat: '益智', icon: '🔍',
    desc: '左右兩幅水果圖，搵出唔同嘅格仔過 5 關。',
    help: '撳右邊圖入面同左邊唔同嘅格，每關有 3 處不同。撳錯扣分。',
    init(rng) {
      const s = { score: 0, over: false, msg: '第 1 關：右邊有 3 格同左邊唔同！', level: 1, mistakes: 0 };
      b4spotSetup(s, rng);
      return s;
    },
    view(s) {
      const cells = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) cells.push({ t: s.left[r * 4 + c], bg: '#fff8e6' });
        cells.push({ t: '│', bg: '#8a8a8a', fg: '#ffffff' });
        for (let c = 0; c < 4; c++) {
          const i = r * 4 + c;
          cells.push({
            t: s.right[i],
            bg: s.found.includes(i) ? '#9be15d' : '#e6f4ff',
            act: 'cell-' + i
          });
        }
      }
      return {
        type: 'grid', cols: 9, rows: 4, cells,
        extra: '第 ' + s.level + '/5 關｜已搵到 ' + s.found.length + '/3｜撳錯 ' + s.mistakes + ' 次'
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      const out = [];
      for (let i = 0; i < 16; i++) {
        if (!s.found.includes(i)) out.push({ id: 'cell-' + i, label: '右圖第' + (i + 1) + '格' });
      }
      return out;
    },
    act(s, a, rng) {
      if (s.over || !a.startsWith('cell-')) return s;
      const i = Number(a.slice(5));
      if (!(i >= 0 && i < 16) || s.found.includes(i)) return s;
      if (s.diffs.includes(i)) {
        s.found.push(i);
        s.score += 100;
        if (s.found.length >= 3) {
          if (s.level >= 5) {
            s.over = true;
            s.msg = '搵齊晒！5 關全過，總分 ' + s.score + '，眼力一流！';
          } else {
            s.level++;
            b4spotSetup(s, rng);
            s.msg = '過關！第 ' + s.level + ' 關，又有 3 處不同。';
          }
        } else {
          s.msg = '搵到一處！仲有 ' + (3 - s.found.length) + ' 處。';
        }
      } else {
        s.mistakes++;
        s.score = Math.max(0, s.score - 20);
        s.msg = '呢格一樣㗎，扣 20 分，再睇清楚啲。';
      }
      return s;
    }
  };

  // ---------- 8. 黑傑克 ----------
  const b4deck = (rng) => {
    const suits = ['♠', '♥', '♦', '♣'];
    const ranks = [['A', 11], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7],
      ['8', 8], ['9', 9], ['10', 10], ['J', 10], ['Q', 10], ['K', 10]];
    const d = [];
    suits.forEach((su) => ranks.forEach(([r, v]) => d.push({ t: su + r, v })));
    for (let i = d.length - 1; i > 0; i--) {
      const j = b4ri(rng, i + 1);
      const tmp = d[i]; d[i] = d[j]; d[j] = tmp;
    }
    return d;
  };
  const b4hand = (cards) => {
    let total = 0, aces = 0;
    cards.forEach((c) => { total += c.v; if (c.v === 11) aces++; });
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
  };
  const b4draw = (s, rng) => {
    if (s.deck.length < 15) s.deck = b4deck(rng);
    return s.deck.pop();
  };
  const b4settle = (s, text) => {
    s.phase = 'done';
    s.score = s.chips;
    if (s.chips < 50) {
      s.over = true;
      s.msg = text + ' 籌碼唔夠再落注，遊戲結束，剩 ' + s.chips + ' 籌碼。';
    } else {
      s.msg = text + ' 而家有 ' + s.chips + ' 籌碼。';
    }
  };
  const blackjack = {
    slug: 'blackjack', title: '黑傑克', cat: '棋牌', icon: '🃏',
    desc: '要牌定停牌鬥莊家，贏籌碼睇你膽識。',
    help: '先落注派牌。要牌加一張，停牌同莊家比大細，雙倍落注只加一張。爆牌即輸，黑傑克賠倍半。',
    init(rng) {
      return {
        score: 1000, over: false, msg: '有 1000 籌碼，揀落注金額開始！',
        chips: 1000, bet: 0, round: 1, phase: 'bet',
        player: [], dealer: [], deck: b4deck(rng)
      };
    },
    view(s) {
      const cards = [{ t: '莊家', bg: '#334155', fg: '#ffffff' }];
      if (s.dealer.length === 0) cards.push({ t: '🂠', dim: true });
      s.dealer.forEach((c, i) => {
        if (i === 1 && s.phase === 'play') cards.push({ t: '🂠', dim: true });
        else cards.push({ t: c.t, bg: '#ffffff' });
      });
      cards.push({ t: '你', bg: '#166534', fg: '#ffffff' });
      if (s.player.length === 0) cards.push({ t: '🂠', dim: true });
      s.player.forEach((c) => cards.push({ t: c.t, bg: '#ffffff' }));
      const dealerTxt = s.dealer.length === 0 ? '—'
        : s.phase === 'play' ? s.dealer[0].t + ' + 暗牌'
        : String(b4hand(s.dealer));
      return {
        type: 'cards', cards,
        extra: '第 ' + s.round + ' 局｜籌碼 ' + s.chips + '｜注額 ' + s.bet +
          '｜你嘅點數 ' + (s.player.length ? b4hand(s.player) : '—') + '｜莊家 ' + dealerTxt
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      if (s.phase === 'bet') {
        return [50, 100, 200].filter((b) => s.chips >= b)
          .map((b) => ({ id: 'bet-' + b, label: '落注 ' + b }));
      }
      if (s.phase === 'play') {
        const out = [{ id: 'hit', label: '要牌' }, { id: 'stand', label: '停牌' }];
        if (s.player.length === 2 && s.chips >= s.bet) out.push({ id: 'double', label: '雙倍' });
        return out;
      }
      return [{ id: 'next', label: '下一局' }];
    },
    act(s, a, rng) {
      if (s.over) return s;
      const dealerPlay = () => {
        while (b4hand(s.dealer) < 17) s.dealer.push(b4draw(s, rng));
        const p = b4hand(s.player), d = b4hand(s.dealer);
        if (d > 21) { s.chips += s.bet * 2; b4settle(s, '莊家爆牌（' + d + '），你贏 ' + s.bet + '！'); }
        else if (p > d) { s.chips += s.bet * 2; b4settle(s, '你 ' + p + ' 對莊家 ' + d + '，贏 ' + s.bet + '！'); }
        else if (p === d) { s.chips += s.bet; b4settle(s, '同點 ' + p + '，打和退注。'); }
        else b4settle(s, '你 ' + p + ' 對莊家 ' + d + '，輸咗 ' + s.bet + '。');
      };
      if (a.startsWith('bet-') && s.phase === 'bet') {
        const b = Number(a.slice(4));
        if (!(b > 0) || s.chips < b) return s;
        s.chips -= b; s.bet = b;
        s.player = [b4draw(s, rng), b4draw(s, rng)];
        s.dealer = [b4draw(s, rng), b4draw(s, rng)];
        s.phase = 'play';
        s.score = s.chips;
        if (b4hand(s.player) === 21) {
          if (b4hand(s.dealer) === 21) { s.chips += s.bet; b4settle(s, '雙方黑傑克，打和退注。'); }
          else {
            const win = Math.floor(s.bet * 2.5);
            s.chips += win;
            b4settle(s, '黑傑克！贏 ' + (win - s.bet) + ' 籌碼！');
          }
        } else {
          s.msg = '你有 ' + b4hand(s.player) + ' 點，要牌定停牌？';
        }
      } else if (a === 'hit' && s.phase === 'play') {
        s.player.push(b4draw(s, rng));
        const p = b4hand(s.player);
        if (p > 21) b4settle(s, '爆牌（' + p + '），輸咗 ' + s.bet + '。');
        else if (p === 21) dealerPlay();
        else s.msg = '而家 ' + p + ' 點，再要定停？';
      } else if (a === 'stand' && s.phase === 'play') {
        dealerPlay();
      } else if (a === 'double' && s.phase === 'play' && s.player.length === 2 && s.chips >= s.bet) {
        s.chips -= s.bet; s.bet *= 2;
        s.player.push(b4draw(s, rng));
        const p = b4hand(s.player);
        if (p > 21) b4settle(s, '雙倍後爆牌（' + p + '），輸咗 ' + s.bet + '。');
        else dealerPlay();
      } else if (a === 'next' && s.phase === 'done') {
        s.round++; s.phase = 'bet'; s.bet = 0; s.player = []; s.dealer = [];
        s.msg = '第 ' + s.round + ' 局，揀落注金額。';
      }
      s.score = s.chips;
      return s;
    }
  };

  // ---------- 9. 骰子對決 ----------
  const b4diceCats = ['一對', '兩對', '三條', '順子', '葫蘆', '五同'];
  const b4diceScore = (cat, dice) => {
    const count = [0, 0, 0, 0, 0, 0, 0];
    dice.forEach((d) => count[d]++);
    const groups = count.slice(1).filter((c) => c > 0).sort((x, y) => y - x);
    const sum = dice.reduce((x, y) => x + y, 0);
    if (cat === 0) { // 一對：最高一對嘅點數
      for (let v = 6; v >= 1; v--) if (count[v] >= 2) return v * 2;
      return 0;
    }
    if (cat === 1) { // 兩對
      const pairs = [];
      for (let v = 6; v >= 1; v--) if (count[v] >= 2) pairs.push(v);
      return pairs.length >= 2 ? (pairs[0] + pairs[1]) * 2 : 0;
    }
    if (cat === 2) return groups[0] >= 3 ? sum : 0; // 三條
    if (cat === 3) { // 順子
      const set = new Set(dice);
      const low = [1, 2, 3, 4, 5].every((v) => set.has(v));
      const high = [2, 3, 4, 5, 6].every((v) => set.has(v));
      return low || high ? 40 : 0;
    }
    if (cat === 4) return groups[0] === 3 && groups[1] === 2 ? 25 : 0; // 葫蘆
    return groups[0] === 5 ? 50 : 0; // 五同
  };
  const b4rollDice = (rng) => Array.from({ length: 5 }, () => b4ri(rng, 6) + 1);
  const diceDuel = {
    slug: 'dice-duel', title: '骰子對決', cat: '棋牌', icon: '🎲',
    desc: '保留骰子重擲湊組合，6 回合計分。',
    help: '每回合可重擲兩次：撳骰子保留唔擲，之後揀一個組合類別計分，每類只可用一次。',
    init(rng) {
      return {
        score: 0, over: false, msg: '第一回合：撳骰保留，再重擲湊組合！',
        round: 1, dice: b4rollDice(rng), kept: [false, false, false, false, false],
        rolls: 2, used: [false, false, false, false, false, false],
        catScores: [0, 0, 0, 0, 0, 0]
      };
    },
    view(s) {
      const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      const cards = s.dice.map((d, i) => ({
        t: faces[d - 1] + (s.kept[i] ? '🔒' : ''),
        bg: s.kept[i] ? '#9be15d' : '#ffffff',
        act: 'toggle-' + i
      }));
      const catTxt = b4diceCats.map((name, i) =>
        name + (s.used[i] ? '=' + s.catScores[i] : '(可得' + b4diceScore(i, s.dice) + ')')
      ).join('｜');
      return {
        type: 'cards', cards,
        extra: '第 ' + s.round + '/6 回合｜仲可重擲 ' + s.rolls + ' 次｜' + catTxt
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      const out = s.dice.map((d, i) => ({
        id: 'toggle-' + i, label: (s.kept[i] ? '放開' : '保留') + '第' + (i + 1) + '粒(' + d + ')'
      }));
      if (s.rolls > 0) out.push({ id: 'roll', label: '重擲未保留' });
      b4diceCats.forEach((name, i) => {
        if (!s.used[i]) out.push({ id: 'score-' + i, label: '計分：' + name });
      });
      return out;
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a.startsWith('toggle-')) {
        const i = Number(a.slice(7));
        if (i >= 0 && i < 5) {
          s.kept[i] = !s.kept[i];
          s.msg = s.kept[i] ? '保留第 ' + (i + 1) + ' 粒（' + s.dice[i] + '）。' : '放開第 ' + (i + 1) + ' 粒。';
        }
      } else if (a === 'roll') {
        if (s.rolls <= 0) { s.msg = '重擲次數用完，揀組合計分啦。'; return s; }
        if (s.kept.every(Boolean)) { s.msg = '全部保留晒，放開啲先重擲到。'; return s; }
        s.dice = s.dice.map((d, i) => (s.kept[i] ? d : b4ri(rng, 6) + 1));
        s.rolls--;
        s.msg = '重擲完，仲有 ' + s.rolls + ' 次機會。';
      } else if (a.startsWith('score-')) {
        const i = Number(a.slice(6));
        if (!(i >= 0 && i < 6) || s.used[i]) return s;
        const pts = b4diceScore(i, s.dice);
        s.used[i] = true; s.catScores[i] = pts; s.score += pts;
        if (s.round >= 6) {
          s.over = true;
          s.msg = '「' + b4diceCats[i] + '」得 ' + pts + ' 分。6 回合完，總分 ' + s.score + '！';
        } else {
          s.round++;
          s.dice = b4rollDice(rng);
          s.kept = [false, false, false, false, false];
          s.rolls = 2;
          s.msg = '「' + b4diceCats[i] + '」得 ' + pts + ' 分。第 ' + s.round + ' 回合，重新擲骰！';
        }
      }
      return s;
    }
  };

  // ---------- 10. 農場收割 ----------
  const b4crops = [
    { t: '🥕', name: '紅蘿蔔', sell: 32 }, { t: '🌽', name: '粟米', sell: 42 },
    { t: '🍅', name: '番茄', sell: 52 }, { t: '🎃', name: '南瓜', sell: 65 }
  ];
  const b4tools = [
    { id: 'plant', label: '🌰 播種($10)' }, { id: 'water', label: '💧 澆水' },
    { id: 'harvest', label: '🧺 收割' }
  ];
  const farmHarvest = {
    slug: 'farm-harvest', title: '農場收割', cat: '經營', icon: '🚜',
    desc: '播種澆水等生長，收割賣錢儲到目標金額。',
    help: '揀工具再撳田格：播種要 $10，澆咗水過一日先會生長，成熟就收割賣錢。40 日內儲夠 $300 勝出，唔澆水有機會枯死。',
    init() {
      return {
        score: 60, over: false, msg: '有 $60，揀播種工具撳田格開始種嘢！',
        money: 60, day: 1, tool: 'plant', target: 300, maxDay: 40,
        plots: Array.from({ length: 16 }, () => ({ stage: -1, crop: 0, wet: false }))
      };
    },
    view(s) {
      const stageIcon = ['🫘', '🌱', '🌿'];
      const cells = s.plots.map((p, i) => ({
        t: p.stage < 0 ? '🟫' : p.stage >= 3 ? b4crops[p.crop].t : stageIcon[p.stage],
        bg: p.stage >= 3 ? '#b7e4a8' : p.wet ? '#7fb3d5' : '#a9744f',
        act: 'cell-' + i
      }));
      const toolName = b4tools.find((t) => t.id === s.tool).label;
      return {
        type: 'grid', cols: 4, rows: 4, cells,
        extra: '第 ' + s.day + '/' + s.maxDay + ' 日｜金錢 $' + s.money + ' / 目標 $' + s.target +
          '｜工具：' + toolName + '｜售價：' +
          b4crops.map((c) => c.t + c.name + '$' + c.sell).join(' ')
      };
    },
    actions(s) {
      if (s.over) return [{ id: 'restart', label: '再玩一次' }];
      const out = b4tools.map((t) => ({ id: 'tool-' + t.id, label: t.label }));
      out.push({ id: 'tick', label: '🌅 過一日' });
      for (let i = 0; i < 16; i++) out.push({ id: 'cell-' + i, label: '田格' + (i + 1) });
      return out;
    },
    act(s, a, rng) {
      if (s.over) return s;
      if (a.startsWith('tool-')) {
        const t = a.slice(5);
        if (b4tools.some((x) => x.id === t)) {
          s.tool = t;
          s.msg = '揀咗' + b4tools.find((x) => x.id === t).label + '，撳田格使用。';
        }
      } else if (a.startsWith('cell-')) {
        const i = Number(a.slice(5));
        if (!(i >= 0 && i < 16)) return s;
        const p = s.plots[i];
        if (s.tool === 'plant') {
          if (p.stage >= 0) s.msg = '呢格已經種咗嘢。';
          else if (s.money < 10) s.msg = '唔夠錢買種子（要 $10）！';
          else {
            s.money -= 10;
            p.stage = 0; p.crop = b4ri(rng, b4crops.length); p.wet = false;
            s.msg = '種咗' + b4crops[p.crop].t + b4crops[p.crop].name + '，記得澆水！';
          }
        } else if (s.tool === 'water') {
          if (p.stage < 0) s.msg = '呢格係空地，唔使澆水。';
          else if (p.stage >= 3) s.msg = '已經成熟，快啲收割啦！';
          else { p.wet = true; s.msg = '澆咗水，過一日就會生長。'; }
        } else if (s.tool === 'harvest') {
          if (p.stage >= 3) {
            const gain = b4crops[p.crop].sell;
            s.money += gain;
            s.msg = '收割' + b4crops[p.crop].t + b4crops[p.crop].name + '，賣得 $' + gain + '！';
            p.stage = -1; p.wet = false;
            if (s.money >= s.target) {
              s.over = true;
              s.msg += ' 儲夠 $' + s.target + '，農場大豐收，你贏咗！';
            }
          } else if (p.stage >= 0) s.msg = '未成熟，澆水等佢大啲先。';
          else s.msg = '呢格無嘢收割。';
        }
      } else if (a === 'tick') {
        s.day++;
        let wilted = 0;
        s.plots.forEach((p) => {
          if (p.stage >= 0 && p.stage < 3) {
            if (p.wet) { p.stage++; p.wet = false; }
            else if (rng() < 0.15) { p.stage = -1; wilted++; }
          }
        });
        const mature = s.plots.filter((p) => p.stage >= 3).length;
        if (s.day > s.maxDay) {
          s.over = true;
          s.msg = s.money >= s.target
            ? '夠期喇，儲夠 $' + s.target + '，你贏咗！'
            : '40 日夠期，只儲到 $' + s.money + '，未達 $' + s.target + ' 目標，下季再努力！';
        } else {
          s.msg = '第 ' + s.day + ' 日。' +
            (wilted ? '有 ' + wilted + ' 棵無水枯死咗。' : '') +
            (mature ? '有 ' + mature + ' 格成熟等收割！' : '記得澆水先會生長。');
        }
      }
      s.score = s.money;
      return s;
    }
  };

  GAMES.push(golfPutt, bowling, darts, archery, penalty, danceArrows,
    spotDifference, blackjack, diceDuel, farmHarvest);
}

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

const BY_SLUG={}; for(const g of GAMES) BY_SLUG[g.slug]=g;
// GAMES_JS / CLIENT_JS 以 JSON string 嵌入（build.mjs 生成）：原文 escape（\n、\d 等）
// 完整保留。切勿將 games code 直接塞入 template literal，否則 \n 變真換行造成
// SyntaxError、\d 變 d 令 regex 失效（50 款全壞嘅根源）。
const GAMES_JS = "GAMES.push(\n{\n  slug: 'snake', title: '貪食蛇', cat: '經典', icon: '🐍',\n  desc: '食蘋果變長，唔好撞牆或者咬到自己。',\n  help: '方向鍵或按鈕轉向，蛇會自動前進；食到蘋果得 10 分。',\n  autoTick: 220,\n  init(rng) {\n    const s = { w: 14, h: 14, snake: [{x:7,y:7},{x:6,y:7},{x:5,y:7}], dir: {x:1,y:0}, food: {x:10,y:7}, score: 0, over: false, msg: '開始！食蘋果啦。' };\n    let ok = false;\n    while (!ok) {\n      s.food = { x: Math.floor(rng() * s.w), y: Math.floor(rng() * s.h) };\n      ok = !s.snake.some(p => p.x === s.food.x && p.y === s.food.y);\n    }\n    return s;\n  },\n  view(s) {\n    const cells = [];\n    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {\n      let t = '', bg = (x + y) % 2 ? '#1e3a2f' : '#234636';\n      if (x === s.food.x && y === s.food.y) t = '🍎';\n      const i = s.snake.findIndex(p => p.x === x && p.y === y);\n      if (i === 0) { t = '🐍'; bg = '#3f9e4d'; }\n      else if (i > 0) { t = '●'; bg = '#57c465'; }\n      cells.push({ t: t, bg: bg, fg: '#14532d' });\n    }\n    return { type: 'grid', cols: s.w, rows: s.h, cells: cells, extra: '長度：' + s.snake.length + '　分數：' + s.score };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{id:'up',label:'上'},{id:'down',label:'下'},{id:'left',label:'左'},{id:'right',label:'右'},{id:'tick',label:'推進'}];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    const dirs = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };\n    if (dirs[a]) {\n      const d = dirs[a];\n      if (!(d.x === -s.dir.x && d.y === -s.dir.y)) s.dir = d;\n      return s;\n    }\n    if (a !== 'tick') return s;\n    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };\n    const eating = head.x === s.food.x && head.y === s.food.y;\n    const body = eating ? s.snake : s.snake.slice(0, -1);\n    if (head.x < 0 || head.y < 0 || head.x >= s.w || head.y >= s.h || body.some(p => p.x === head.x && p.y === head.y)) {\n      s.over = true; s.msg = '撞到啦！遊戲結束，得分 ' + s.score + '。';\n      return s;\n    }\n    s.snake.unshift(head);\n    if (eating) {\n      s.score += 10; s.msg = '食到蘋果！+10 分';\n      if (s.snake.length >= s.w * s.h) { s.over = true; s.msg = '填滿成個場，你贏晒！'; return s; }\n      let ok = false;\n      while (!ok) {\n        s.food = { x: Math.floor(rng() * s.w), y: Math.floor(rng() * s.h) };\n        ok = !s.snake.some(p => p.x === s.food.x && p.y === s.food.y);\n      }\n    } else {\n      s.snake.pop();\n    }\n    return s;\n  }\n},\n{\n  slug: 'breakout', title: '打磚塊', cat: '經典', icon: '🧱',\n  desc: '用擋板彈波打爛所有磚塊，唔好漏波。',\n  help: '左右鍵移動擋板，波會自動彈；打爛磚塊得 10 分，有 3 條命。',\n  autoTick: 120,\n  init(rng) {\n    const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71'];\n    const bricks = [];\n    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {\n      bricks.push({ x: 24 + c * 74, y: 36 + r * 26, w: 66, h: 18, alive: true, c: colors[r] });\n    }\n    return { paddle: 200, ball: { x: 240, y: 250, vx: rng() < 0.5 ? -4 : 4, vy: -5 },\n      bricks: bricks, lives: 3, score: 0, over: false, msg: '開始！打爛所有磚塊。' };\n  },\n  view(s) {\n    const items = [];\n    s.bricks.forEach(b => { if (b.alive) items.push({ x: b.x, y: b.y, w: b.w, h: b.h, shape: 'rect', anchor: 'tl', c: b.c }); });\n    items.push({ x: s.paddle, y: 296, w: 80, h: 12, shape: 'rect', anchor: 'tl', c: '#ecf0f1' });\n    items.push({ x: s.ball.x, y: s.ball.y, r: 8, shape: 'circle', c: '#ffffff' });\n    return { type: 'entities', w: 480, h: 320, bg: '#17202a', items: items,\n      extra: '命：' + '❤️'.repeat(Math.max(0, s.lives)) + '　剩低磚塊：' + s.bricks.filter(b => b.alive).length };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{id:'left',label:'左移'},{id:'right',label:'右移'},{id:'tick',label:'推進'}];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    if (a === 'left') { s.paddle = Math.max(0, s.paddle - 40); return s; }\n    if (a === 'right') { s.paddle = Math.min(400, s.paddle + 40); return s; }\n    if (a !== 'tick') return s;\n    const b = s.ball;\n    b.x += b.vx; b.y += b.vy;\n    if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); }\n    if (b.x > 472) { b.x = 472; b.vx = -Math.abs(b.vx); }\n    if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }\n    if (b.vy > 0 && b.y + 8 >= 296 && b.y < 312 && b.x >= s.paddle - 6 && b.x <= s.paddle + 86) {\n      const off = (b.x - (s.paddle + 40)) / 40;\n      b.vx = Math.max(-6, Math.min(6, off * 6));\n      if (Math.abs(b.vx) < 1.5) b.vx = b.vx < 0 ? -1.5 : 1.5;\n      b.vy = -Math.abs(b.vy);\n      b.y = 287;\n    }\n    for (const br of s.bricks) {\n      if (!br.alive) continue;\n      if (b.x + 8 > br.x && b.x - 8 < br.x + br.w && b.y + 8 > br.y && b.y - 8 < br.y + br.h) {\n        br.alive = false; s.score += 10; s.msg = '打爛一塊磚！+10 分';\n        b.vy = -b.vy;\n        break;\n      }\n    }\n    if (s.bricks.every(br => !br.alive)) {\n      s.over = true; s.score += s.lives * 50;\n      s.msg = '全部磚塊打爛晒，你贏啦！得分 ' + s.score + '。';\n      return s;\n    }\n    if (b.y > 328) {\n      s.lives -= 1;\n      if (s.lives <= 0) { s.over = true; s.msg = '漏波！遊戲結束，得分 ' + s.score + '。'; }\n      else {\n        s.msg = '漏波！剩低 ' + s.lives + ' 條命。';\n        s.paddle = 200;\n        s.ball = { x: 240, y: 250, vx: rng() < 0.5 ? -4 : 4, vy: -5 };\n      }\n    }\n    return s;\n  }\n},\n{\n  slug: 'pong', title: '乒乓對戰', cat: '對戰', icon: '🏓',\n  desc: '同電腦對打乒乓，先到 5 分勝出。',\n  help: '上下鍵移動左邊擋板，波會自動飛；先攞到 5 分就贏。',\n  autoTick: 100,\n  init(rng) {\n    return { py: 130, cy: 130, ball: { x: 240, y: 160, vx: rng() < 0.5 ? -5 : 5, vy: 3 },\n      ps: 0, cs: 0, score: 0, over: false, msg: '開始！先到 5 分勝。' };\n  },\n  view(s) {\n    return { type: 'entities', w: 480, h: 320, bg: '#123524', items: [\n      { x: 238, y: 0, w: 4, h: 320, shape: 'rect', anchor: 'tl', c: '#ffffff55' },\n      { x: 16, y: s.py, w: 12, h: 70, shape: 'rect', anchor: 'tl', c: '#f9e79f' },\n      { x: 452, y: s.cy, w: 12, h: 70, shape: 'rect', anchor: 'tl', c: '#f1948a' },\n      { x: s.ball.x, y: s.ball.y, r: 8, shape: 'circle', c: '#ffffff' }\n    ], extra: '你 ' + s.ps + ' ： ' + s.cs + ' 電腦（先到 5 分）' };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{id:'up',label:'上移'},{id:'down',label:'下移'},{id:'tick',label:'推進'}];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    if (a === 'up') { s.py = Math.max(0, s.py - 34); return s; }\n    if (a === 'down') { s.py = Math.min(250, s.py + 34); return s; }\n    if (a !== 'tick') return s;\n    const b = s.ball;\n    const target = b.y - 35;\n    if (s.cy < target) s.cy = Math.min(250, s.cy + 3.4);\n    else if (s.cy > target) s.cy = Math.max(0, s.cy - 3.4);\n    b.x += b.vx; b.y += b.vy;\n    if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }\n    if (b.y > 312) { b.y = 312; b.vy = -Math.abs(b.vy); }\n    if (b.vx < 0 && b.x - 8 <= 28 && b.x > 10 && b.y >= s.py - 6 && b.y <= s.py + 76) {\n      b.x = 36; b.vx = Math.abs(b.vx) + 0.15;\n      b.vy = Math.max(-6, Math.min(6, (b.y - (s.py + 35)) / 7));\n      if (Math.abs(b.vy) < 1) b.vy = b.vy < 0 ? -1 : 1;\n    }\n    if (b.vx > 0 && b.x + 8 >= 452 && b.x < 470 && b.y >= s.cy - 6 && b.y <= s.cy + 76) {\n      b.x = 444; b.vx = -(Math.abs(b.vx) + 0.15);\n      b.vy = Math.max(-6, Math.min(6, (b.y - (s.cy + 35)) / 7));\n      if (Math.abs(b.vy) < 1) b.vy = b.vy < 0 ? -1 : 1;\n    }\n    if (b.x < -10 || b.x > 490) {\n      if (b.x < -10) { s.cs += 1; s.msg = '電腦得分！'; }\n      else { s.ps += 1; s.score = s.ps * 100; s.msg = '你得分！'; }\n      if (s.ps >= 5 || s.cs >= 5) {\n        s.over = true;\n        s.msg = s.ps >= 5 ? '你贏啦！比數 ' + s.ps + '：' + s.cs : '電腦贏咗，比數 ' + s.ps + '：' + s.cs;\n        return s;\n      }\n      s.ball = { x: 240, y: 160, vx: b.x < 0 ? 5 : -5, vy: rng() < 0.5 ? -3 : 3 };\n    }\n    return s;\n  }\n},\n{\n  slug: 'flappy', title: '飛鳥過柱', cat: '反應', icon: '🐤',\n  desc: '拍翼飛過一支支柱，唔好撞到。',\n  help: '撳空白鍵拍翼上升，唔撳就會跌；穿過一支柱得 1 分。',\n  autoTick: 140,\n  init(rng) {\n    const pipes = [];\n    for (let i = 0; i < 3; i++) pipes.push({ x: 340 + i * 190, gapY: 90 + Math.floor(rng() * 140), passed: false });\n    return { y: 160, vy: 0, pipes: pipes, score: 0, over: false, msg: '開始！撳空白鍵拍翼。' };\n  },\n  view(s) {\n    const items = [];\n    s.pipes.forEach(p => {\n      items.push({ x: p.x, y: 0, w: 56, h: Math.max(0, p.gapY - 52), shape: 'rect', anchor: 'tl', c: '#27ae60' });\n      items.push({ x: p.x, y: p.gapY + 52, w: 56, h: Math.max(0, 320 - (p.gapY + 52)), shape: 'rect', anchor: 'tl', c: '#27ae60' });\n    });\n    items.push({ x: 80, y: s.y, r: 15, t: '🐤', shape: 'circle', c: '#f7dc6f' });\n    return { type: 'entities', w: 480, h: 320, bg: '#aed6f1', items: items, extra: '穿柱分數：' + s.score };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{id:'space',label:'拍翼'},{id:'tick',label:'推進'}];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    if (a === 'space' || a === 'fire') { s.vy = -7.5; return s; }\n    if (a !== 'tick') return s;\n    s.vy = Math.min(9, s.vy + 1.6);\n    s.y += s.vy;\n    s.pipes.forEach(p => { p.x -= 5; });\n    s.pipes.forEach(p => {\n      if (!p.passed && p.x + 56 < 65) { p.passed = true; s.score += 1; s.msg = '穿過一支柱！分數 ' + s.score; }\n    });\n    if (s.pipes.length && s.pipes[0].x < -70) {\n      s.pipes.shift();\n      const lastX = s.pipes.length ? s.pipes[s.pipes.length - 1].x : 480;\n      s.pipes.push({ x: lastX + 190, gapY: 90 + Math.floor(rng() * 140), passed: false });\n    }\n    let hit = s.y < 14 || s.y > 306;\n    s.pipes.forEach(p => {\n      if (80 + 13 > p.x && 80 - 13 < p.x + 56 && (s.y - 13 < p.gapY - 52 || s.y + 13 > p.gapY + 52)) hit = true;\n    });\n    if (hit) { s.over = true; s.msg = '撞到啦！穿過 ' + s.score + ' 支柱。'; }\n    return s;\n  }\n},\n{\n  slug: 'minesweeper', title: '掃雷', cat: '益智', icon: '💣',\n  desc: '用數字提示推斷地雷位置，揭開所有安全格。',\n  help: '撳格揭開，數字係周圍地雷數目；切換旗模式可以插旗標記地雷。踩中地雷就輸。',\n  init(rng) {\n    const cells = [];\n    for (let i = 0; i < 81; i++) cells.push({ mine: false, rev: false, flag: false, n: 0 });\n    const idx = cells.map((c, i) => i);\n    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }\n    idx.slice(0, 10).forEach(i => { cells[i].mine = true; });\n    cells.forEach((c, i) => {\n      const x = i % 9, y = Math.floor(i / 9);\n      let n = 0;\n      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {\n        const nx = x + dx, ny = y + dy;\n        if (nx >= 0 && nx < 9 && ny >= 0 && ny < 9 && cells[ny * 9 + nx].mine) n++;\n      }\n      c.n = n;\n    });\n    return { cells: cells, flagMode: false, revealed: 0, score: 0, over: false, msg: '開始！9×9 棋盤有 10 個地雷。' };\n  },\n  view(s) {\n    const numColors = ['', '#2471a3', '#229954', '#c0392b', '#6c3483', '#b7950b', '#148f77', '#2c3e50', '#7d6608'];\n    const cells = s.cells.map((c, i) => {\n      if (c.rev && c.mine) return { t: '💣', bg: '#e74c3c', act: 'c' + i };\n      if (c.rev) return { t: c.n ? String(c.n) : '', bg: '#e8e2d4', fg: numColors[c.n], act: 'c' + i };\n      if (c.flag) return { t: '🚩', bg: '#95a5a6', act: 'c' + i };\n      return { t: '', bg: '#7f8c8d', act: 'c' + i };\n    });\n    return { type: 'grid', cols: 9, rows: 9, cells: cells,\n      extra: (s.flagMode ? '🚩 旗模式：撳格插旗／拔旗' : '⛏️ 挖掘模式：撳格揭開') + '　已揭開 ' + s.revealed + '／71' };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{ id: 'flag', label: s.flagMode ? '切換去挖掘模式' : '切換去旗模式' }];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    if (a === 'flag') {\n      s.flagMode = !s.flagMode;\n      s.msg = s.flagMode ? '旗模式：撳格插旗。' : '挖掘模式：撳格揭開。';\n      return s;\n    }\n    const m = /^c(\\d+)$/.exec(a || '');\n    if (!m) return s;\n    const start = Number(m[1]);\n    if (start < 0 || start >= 81) return s;\n    const cell = s.cells[start];\n    if (s.flagMode) {\n      if (!cell.rev) { cell.flag = !cell.flag; s.msg = cell.flag ? '插咗旗。' : '拔咗旗。'; }\n      return s;\n    }\n    if (cell.rev || cell.flag) return s;\n    if (cell.mine) {\n      cell.rev = true;\n      s.cells.forEach(c => { if (c.mine) c.rev = true; });\n      s.over = true; s.msg = '踩中地雷！遊戲結束，得分 ' + s.score + '。';\n      return s;\n    }\n    const stack = [start];\n    while (stack.length) {\n      const i = stack.pop();\n      const c = s.cells[i];\n      if (c.rev || c.flag || c.mine) continue;\n      c.rev = true; s.revealed += 1;\n      if (c.n === 0) {\n        const x = i % 9, y = Math.floor(i / 9);\n        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {\n          const nx = x + dx, ny = y + dy;\n          if (nx >= 0 && nx < 9 && ny >= 0 && ny < 9) stack.push(ny * 9 + nx);\n        }\n      }\n    }\n    s.score = s.revealed * 10;\n    if (s.revealed >= 71) {\n      s.over = true; s.score += 200;\n      s.msg = '掃雷成功！所有安全格揭晒，得分 ' + s.score + '。';\n    } else {\n      s.msg = '安全！已揭開 ' + s.revealed + ' 格。';\n    }\n    return s;\n  }\n},\n{\n  slug: 'memory-match', title: '記憶配對', cat: '益智', icon: '🃏',\n  desc: '翻牌記住位置，配對晒八對圖案。',\n  help: '撳牌翻開，一次翻兩張；一樣就配對成功，步數越少分越高。',\n  init(rng) {\n    const faces = ['🍎','🍌','🍇','🍓','🐶','🐱','🚗','⚽'];\n    const deck = faces.concat(faces);\n    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = deck[i]; deck[i] = deck[j]; deck[j] = t; }\n    return { cards: deck.map(v => ({ v: v, up: false, done: false })),\n      first: -1, pending: [], steps: 0, matched: 0, score: 0, over: false, msg: '開始！翻兩張牌試下。' };\n  },\n  view(s) {\n    const cells = s.cards.map((c, i) => {\n      if (c.done) return { t: c.v, bg: '#abebc6', act: 'c' + i };\n      if (c.up) return { t: c.v, bg: '#fdebd0', act: 'c' + i };\n      return { t: '❓', bg: '#5d6d7e', act: 'c' + i };\n    });\n    return { type: 'grid', cols: 4, rows: 4, cells: cells,\n      extra: '步數：' + s.steps + '　已配對：' + s.matched + '／8' };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{ id: 'flip', label: '隨機翻一張' }];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    let i = -1;\n    if (a === 'flip') {\n      const hidden = s.cards.map((c, k) => (!c.up && !c.done) ? k : -1).filter(k => k >= 0);\n      if (!hidden.length) return s;\n      i = hidden[Math.floor(rng() * hidden.length)];\n    } else {\n      const m = /^c(\\d+)$/.exec(a || '');\n      if (!m) return s;\n      i = Number(m[1]);\n    }\n    if (i < 0 || i >= 16) return s;\n    if (s.pending.length === 2) {\n      s.pending.forEach(k => { s.cards[k].up = false; });\n      s.pending = [];\n    }\n    const card = s.cards[i];\n    if (card.up || card.done) return s;\n    card.up = true;\n    if (s.first === -1) { s.first = i; s.msg = '再翻多一張。'; return s; }\n    const first = s.first;\n    s.first = -1; s.steps += 1;\n    if (s.cards[first].v === card.v) {\n      s.cards[first].done = true; card.done = true;\n      s.matched += 1; s.score += 100;\n      s.msg = '配對成功！已配對 ' + s.matched + ' 對。';\n      if (s.matched >= 8) {\n        s.over = true;\n        s.score += Math.max(0, 400 - s.steps * 20);\n        s.msg = '全部配對晒！用咗 ' + s.steps + ' 步，得分 ' + s.score + '。';\n      }\n    } else {\n      s.pending = [first, i];\n      s.score = Math.max(0, s.score - 5);\n      s.msg = '唔一樣，記住位置再試。';\n    }\n    return s;\n  }\n},\n{\n  slug: 'game-2048', title: '2048', cat: '益智', icon: '🔢',\n  desc: '滑動合併相同數字，砌出 2048。',\n  help: '方向鍵滑動所有方塊，相同數字相撞會合併加分；砌到 2048 就贏，無路可走就完。',\n  init(rng) {\n    const s = { board: new Array(16).fill(0), score: 0, over: false, msg: '開始！合併數字啦。' };\n    for (let n = 0; n < 2; n++) {\n      const empty = s.board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);\n      s.board[empty[Math.floor(rng() * empty.length)]] = rng() < 0.9 ? 2 : 4;\n    }\n    return s;\n  },\n  view(s) {\n    const colors = { 0:'#cdc1b4', 2:'#eee4da', 4:'#ede0c8', 8:'#f2b179', 16:'#f59563', 32:'#f67c5f',\n      64:'#f65e3b', 128:'#edcf72', 256:'#edcc61', 512:'#edc850', 1024:'#edc53f', 2048:'#edc22e' };\n    const cells = s.board.map(v => ({\n      t: v ? String(v) : '', bg: colors[v] || '#3c3a32', fg: v <= 4 ? '#776e65' : '#ffffff'\n    }));\n    return { type: 'grid', cols: 4, rows: 4, cells: cells, extra: '分數：' + s.score };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    return [{id:'up',label:'上'},{id:'down',label:'下'},{id:'left',label:'左'},{id:'right',label:'右'}];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    const lines = [];\n    if (a === 'left' || a === 'right') {\n      for (let r = 0; r < 4; r++) {\n        const line = [r*4, r*4+1, r*4+2, r*4+3];\n        lines.push(a === 'left' ? line : line.reverse());\n      }\n    } else if (a === 'up' || a === 'down') {\n      for (let c = 0; c < 4; c++) {\n        const line = [c, c+4, c+8, c+12];\n        lines.push(a === 'up' ? line : line.reverse());\n      }\n    } else return s;\n    const before = s.board.join(',');\n    lines.forEach(line => {\n      const vals = line.map(i => s.board[i]).filter(v => v !== 0);\n      const out = [];\n      for (let i = 0; i < vals.length; i++) {\n        if (i + 1 < vals.length && vals[i] === vals[i + 1]) {\n          out.push(vals[i] * 2); s.score += vals[i] * 2; i++;\n        } else out.push(vals[i]);\n      }\n      while (out.length < 4) out.push(0);\n      line.forEach((idx, k) => { s.board[idx] = out[k]; });\n    });\n    if (s.board.join(',') === before) { s.msg = '呢個方向郁唔到，試下其他方向。'; return s; }\n    if (s.board.some(v => v >= 2048)) {\n      s.over = true; s.msg = '砌到 2048，你贏啦！得分 ' + s.score + '。';\n      return s;\n    }\n    const empty = s.board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);\n    if (empty.length) s.board[empty[Math.floor(rng() * empty.length)]] = rng() < 0.9 ? 2 : 4;\n    let canMove = s.board.some(v => v === 0);\n    for (let r = 0; r < 4 && !canMove; r++) for (let c = 0; c < 4; c++) {\n      const v = s.board[r * 4 + c];\n      if ((c < 3 && s.board[r * 4 + c + 1] === v) || (r < 3 && s.board[(r + 1) * 4 + c] === v)) canMove = true;\n    }\n    if (!canMove) { s.over = true; s.msg = '無路可走，遊戲結束，得分 ' + s.score + '。'; }\n    else s.msg = '繼續合併！';\n    return s;\n  }\n},\n{\n  slug: 'sudoku', title: '數獨', cat: '益智', icon: '🧩',\n  desc: '喺 9×9 格填數字，每行每列每宮都唔重複。',\n  help: '先撳一個空格選格，再撳數字填入；填啱加 10 分，填錯扣 20 分，填晒就贏。',\n  init(rng) {\n    const solution = [\n      5,3,4,6,7,8,9,1,2, 6,7,2,1,9,5,3,4,8, 1,9,8,3,4,2,5,6,7,\n      8,5,9,7,6,1,4,2,3, 4,2,6,8,5,3,7,9,1, 7,1,3,9,2,4,8,5,6,\n      9,6,1,5,3,7,2,8,4, 2,8,7,4,1,9,6,3,5, 3,4,5,2,8,6,1,7,9\n    ];\n    const idx = solution.map((v, i) => i);\n    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }\n    const blank = {};\n    idx.slice(0, 36).forEach(i => { blank[i] = true; });\n    const board = solution.map((v, i) => blank[i] ? 0 : v);\n    const given = solution.map((v, i) => !blank[i]);\n    return { board: board, given: given, solution: solution, sel: -1, mistakes: 0,\n      score: 100, over: false, msg: '開始！先撳一個空格。' };\n  },\n  view(s) {\n    const cells = s.board.map((v, i) => {\n      let bg = '#ffffff';\n      if (s.given[i]) bg = '#dfe6e9';\n      else if (v) bg = '#d5f5e3';\n      if (i === s.sel) bg = '#f9e79f';\n      return { t: v ? String(v) : '', bg: bg, fg: s.given[i] ? '#2d3436' : '#1e8449', act: 'c' + i };\n    });\n    const left = s.board.filter(v => v === 0).length;\n    return { type: 'grid', cols: 9, rows: 9, cells: cells,\n      extra: '剩低空格：' + left + '　填錯次數：' + s.mistakes + (s.sel >= 0 ? '　已選格，請撳數字' : '　請先撳空格選格') };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    const acts = [];\n    for (let d = 1; d <= 9; d++) acts.push({ id: 'd' + d, label: '填 ' + d });\n    return acts;\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    const cm = /^c(\\d+)$/.exec(a || '');\n    if (cm) {\n      const i = Number(cm[1]);\n      if (i < 0 || i >= 81) return s;\n      if (s.given[i] || s.board[i]) { s.msg = '呢格已經有數字，揀空格啦。'; s.sel = -1; }\n      else { s.sel = i; s.msg = '已選格，撳數字填入。'; }\n      return s;\n    }\n    const dm = /^d([1-9])$/.exec(a || '');\n    if (!dm) return s;\n    if (s.sel < 0 || s.board[s.sel]) { s.msg = '請先撳一個空格選格。'; return s; }\n    const d = Number(dm[1]);\n    if (d === s.solution[s.sel]) {\n      s.board[s.sel] = d; s.sel = -1; s.score += 10;\n      if (s.board.every(v => v !== 0)) {\n        s.over = true; s.score += 200;\n        s.msg = '數獨完成，你贏啦！填錯 ' + s.mistakes + ' 次，得分 ' + s.score + '。';\n      } else s.msg = '填啱！+10 分，繼續。';\n    } else {\n      s.mistakes += 1; s.score = Math.max(0, s.score - 20);\n      s.msg = '填錯咗，扣 20 分，再諗下。';\n    }\n    return s;\n  }\n},\n{\n  slug: 'hangman', title: '吊死鬼猜字', cat: '文字', icon: '🔤',\n  desc: '逐個字母估英文生字，錯六次就輸。',\n  help: '撳字母估字，估啱會顯示出嚟；估錯六次遊戲結束。',\n  init(rng) {\n    const words = ['APPLE','BANANA','ORANGE','SCHOOL','FRIEND','GARDEN','WINDOW','BRIDGE','CASTLE','DRAGON',\n      'ELEPHANT','FLOWER','GUITAR','HARBOR','ISLAND','JUNGLE','KITCHEN','LANTERN','MOUNTAIN','NOTEBOOK',\n      'OCEAN','PENGUIN','RAINBOW','SUNSHINE','TREASURE','UMBRELLA','VILLAGE','WATERFALL','YELLOW','ZEBRA'];\n    const word = words[Math.floor(rng() * words.length)];\n    return { word: word, guessed: [], wrong: 0, score: 0, over: false, msg: '開始！估下係咩英文生字。' };\n  },\n  view(s) {\n    const shown = s.word.split('').map(ch => s.guessed.indexOf(ch) >= 0 ? ch : '_').join(' ');\n    const stages = ['🙂','😐','😟','😨','😱','🥴','💀'];\n    const options = [];\n    for (let i = 0; i < 26; i++) {\n      const ch = String.fromCharCode(65 + i);\n      if (s.guessed.indexOf(ch) < 0) options.push({ label: ch, act: 'L_' + ch });\n    }\n    return { type: 'choices',\n      prompt: stages[Math.min(6, s.wrong)] + '　' + shown + '　（錯 ' + s.wrong + '／6 次）',\n      options: s.over ? [] : options,\n      extra: '已估字母：' + (s.guessed.join(' ') || '未有') };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    const acts = [];\n    for (let i = 0; i < 26; i++) {\n      const ch = String.fromCharCode(65 + i);\n      if (s.guessed.indexOf(ch) < 0) acts.push({ id: 'L_' + ch, label: ch });\n    }\n    return acts.length ? acts : [{ id: 'restart', label: '再玩一次' }];\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    const m = /^L_([A-Z])$/.exec(a || '');\n    if (!m) return s;\n    const ch = m[1];\n    if (s.guessed.indexOf(ch) >= 0) return s;\n    s.guessed.push(ch);\n    if (s.word.indexOf(ch) >= 0) {\n      const count = s.word.split('').filter(c => c === ch).length;\n      s.score += count * 10;\n      s.msg = '估啱字母 ' + ch + '！';\n      if (s.word.split('').every(c => s.guessed.indexOf(c) >= 0)) {\n        s.over = true; s.score += (6 - s.wrong) * 20;\n        s.msg = '估中晒！生字係 ' + s.word + '，得分 ' + s.score + '。';\n      }\n    } else {\n      s.wrong += 1;\n      s.msg = '無字母 ' + ch + '，錯咗 ' + s.wrong + ' 次。';\n      if (s.wrong >= 6) {\n        s.over = true;\n        s.msg = '錯足六次，遊戲結束。生字係 ' + s.word + '。';\n      }\n    }\n    return s;\n  }\n},\n{\n  slug: 'mastermind', title: '猜密碼', cat: '益智', icon: '🎨',\n  desc: '十次之內估中四位顏色密碼。',\n  help: '逐個撳顏色湊夠四位就會提交；⚫ 代表顏色位置都啱，⚪ 代表顏色啱但位置錯。',\n  init(rng) {\n    const code = [];\n    for (let i = 0; i < 4; i++) code.push(Math.floor(rng() * 6));\n    return { code: code, current: [], history: [], score: 0, over: false,\n      msg: '開始！撳四種顏色估密碼（可以重複）。' };\n  },\n  view(s) {\n    const dots = ['🔴','🟠','🟡','🟢','🔵','🟣'];\n    const lines = s.history.map((h, i) =>\n      '第 ' + (i + 1) + ' 次：' + h.guess.map(c => dots[c]).join('') +\n      '　' + '⚫'.repeat(h.black) + '⚪'.repeat(h.white) + (h.black + h.white === 0 ? '全錯' : ''));\n    const cur = [0,1,2,3].map(i => i < s.current.length ? dots[s.current[i]] : '⬜').join('');\n    const options = dots.map((d, i) => ({ label: d, act: 'col' + i }));\n    if (s.current.length) options.push({ label: '⌫ 刪走一個', act: 'back' });\n    return { type: 'choices',\n      prompt: (lines.length ? lines.join('\\n') + '\\n' : '') + '而家揀緊：' + cur + '　（第 ' + (s.history.length + 1) + '／10 次）',\n      options: s.over ? [] : options,\n      extra: '⚫ 顏色位置都啱　⚪ 顏色啱位置錯' };\n  },\n  actions(s) {\n    if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n    const dots = ['🔴','🟠','🟡','🟢','🔵','🟣'];\n    const acts = dots.map((d, i) => ({ id: 'col' + i, label: d }));\n    if (s.current.length) acts.push({ id: 'back', label: '刪走一個' });\n    return acts;\n  },\n  act(s, a, rng) {\n    if (s.over) return s;\n    if (a === 'back') { s.current.pop(); s.msg = '刪走咗一個。'; return s; }\n    const m = /^col([0-5])$/.exec(a || '');\n    if (!m) return s;\n    s.current.push(Number(m[1]));\n    if (s.current.length < 4) { s.msg = '揀咗 ' + s.current.length + '／4 位。'; return s; }\n    const guess = s.current.slice();\n    s.current = [];\n    let black = 0;\n    const codeCount = [0,0,0,0,0,0], guessCount = [0,0,0,0,0,0];\n    for (let i = 0; i < 4; i++) {\n      if (guess[i] === s.code[i]) black++;\n      codeCount[s.code[i]]++; guessCount[guess[i]]++;\n    }\n    let matched = 0;\n    for (let c = 0; c < 6; c++) matched += Math.min(codeCount[c], guessCount[c]);\n    const white = matched - black;\n    s.history.push({ guess: guess, black: black, white: white });\n    s.score += black * 10 + white * 5;\n    const dots = ['🔴','🟠','🟡','🟢','🔵','🟣'];\n    if (black === 4) {\n      s.over = true;\n      s.score += (11 - s.history.length) * 50;\n      s.msg = '估中密碼 ' + s.code.map(c => dots[c]).join('') + '！用咗 ' + s.history.length + ' 次，得分 ' + s.score + '。';\n    } else if (s.history.length >= 10) {\n      s.over = true;\n      s.msg = '十次都估唔中，密碼係 ' + s.code.map(c => dots[c]).join('') + '。';\n    } else {\n      s.msg = '⚫ ' + black + ' 個全啱，⚪ ' + white + ' 個顏色啱位置錯。剩低 ' + (10 - s.history.length) + ' 次。';\n    }\n    return s;\n  }\n}\n);\n\n// batch2：反應、記憶、解謎、棋類與即時小遊戲\nfunction b2Clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }\nfunction b2Pick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }\n\n// ---- 推箱子關卡 ----\nvar B2_SOKOBAN = [\n  [\n    '########',\n    '#      #',\n    '# @ $ .#',\n    '#      #',\n    '########'\n  ],\n  [\n    '#########',\n    '#       #',\n    '# $   . #',\n    '#  @    #',\n    '# $   . #',\n    '#       #',\n    '#########'\n  ]\n];\nfunction b2SokobanLoad(s, level) {\n  var rows = B2_SOKOBAN[level];\n  s.level = level;\n  s.cols = rows[0].length;\n  s.rows = rows.length;\n  s.walls = [];\n  s.goals = [];\n  s.boxes = [];\n  s.player = { x: 1, y: 1 };\n  for (var y = 0; y < rows.length; y++) {\n    for (var x = 0; x < rows[y].length; x++) {\n      var ch = rows[y][x];\n      if (ch === '#') s.walls.push(y * s.cols + x);\n      if (ch === '.' || ch === '*') s.goals.push(y * s.cols + x);\n      if (ch === '$' || ch === '*') s.boxes.push({ x: x, y: y });\n      if (ch === '@' || ch === '+') s.player = { x: x, y: y };\n    }\n  }\n}\n\n// ---- 四子棋勝負判斷 ----\nfunction b2ConnectWin(board, cols, rows, who) {\n  var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];\n  for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {\n    if (board[y * cols + x] !== who) continue;\n    for (var d = 0; d < dirs.length; d++) {\n      var n = 0;\n      for (var k = 0; k < 4; k++) {\n        var nx = x + dirs[d][0] * k, ny = y + dirs[d][1] * k;\n        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) break;\n        if (board[ny * cols + nx] === who) n++; else break;\n      }\n      if (n === 4) return true;\n    }\n  }\n  return false;\n}\nfunction b2ConnectDrop(board, cols, rows, col, who) {\n  for (var y = rows - 1; y >= 0; y--) {\n    if (!board[y * cols + col]) { board[y * cols + col] = who; return y; }\n  }\n  return -1;\n}\n\n// ---- 井字過三關勝負判斷 ----\nfunction b2TttWinner(b) {\n  var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];\n  for (var i = 0; i < lines.length; i++) {\n    var L = lines[i];\n    if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) return b[L[0]];\n  }\n  return b.every(function (v) { return v; }) ? 3 : 0;\n}\nfunction b2TttBest(b, who, rng) {\n  var empty = [];\n  for (var i = 0; i < 9; i++) if (!b[i]) empty.push(i);\n  var foe = who === 1 ? 2 : 1, j, c;\n  for (j = 0; j < empty.length; j++) { c = b.slice(); c[empty[j]] = who; if (b2TttWinner(c) === who) return empty[j]; }\n  for (j = 0; j < empty.length; j++) { c = b.slice(); c[empty[j]] = foe; if (b2TttWinner(c) === foe) return empty[j]; }\n  if (!b[4]) return 4;\n  var corners = empty.filter(function (i) { return i === 0 || i === 2 || i === 6 || i === 8; });\n  return b2Pick(rng, corners.length ? corners : empty);\n}\n\n// ---- 五子棋判斷 ----\nfunction b2GomokuWin(board, size, x, y, who) {\n  var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];\n  for (var d = 0; d < dirs.length; d++) {\n    var n = 1, k, nx, ny;\n    for (k = 1; k < 5; k++) {\n      nx = x + dirs[d][0] * k; ny = y + dirs[d][1] * k;\n      if (nx < 0 || ny < 0 || nx >= size || ny >= size || board[ny * size + nx] !== who) break;\n      n++;\n    }\n    for (k = 1; k < 5; k++) {\n      nx = x - dirs[d][0] * k; ny = y - dirs[d][1] * k;\n      if (nx < 0 || ny < 0 || nx >= size || ny >= size || board[ny * size + nx] !== who) break;\n      n++;\n    }\n    if (n >= 5) return true;\n  }\n  return false;\n}\nfunction b2GomokuScore(board, size, x, y, who) {\n  // 落子後最長連線與開放端評分，防守時用同一函數評估對手\n  var dirs = [[1, 0], [0, 1], [1, 1], [1, -1]], best = 0;\n  board[y * size + x] = who;\n  for (var d = 0; d < dirs.length; d++) {\n    var n = 1, open = 0, k, nx, ny;\n    for (k = 1; k < 5; k++) {\n      nx = x + dirs[d][0] * k; ny = y + dirs[d][1] * k;\n      if (nx < 0 || ny < 0 || nx >= size || ny >= size) break;\n      if (board[ny * size + nx] === who) n++;\n      else { if (!board[ny * size + nx]) open++; break; }\n    }\n    for (k = 1; k < 5; k++) {\n      nx = x - dirs[d][0] * k; ny = y - dirs[d][1] * k;\n      if (nx < 0 || ny < 0 || nx >= size || ny >= size) break;\n      if (board[ny * size + nx] === who) n++;\n      else { if (!board[ny * size + nx]) open++; break; }\n    }\n    var val = n >= 5 ? 100000 : Math.pow(10, n) * (open + 1);\n    if (val > best) best = val;\n  }\n  board[y * size + x] = 0;\n  return best;\n}\n\n// ---- 黑白棋合法落子 ----\nfunction b2ReversiFlips(board, size, x, y, who) {\n  if (board[y * size + x]) return [];\n  var foe = who === 1 ? 2 : 1, all = [];\n  for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {\n    if (!dx && !dy) continue;\n    var line = [], nx = x + dx, ny = y + dy;\n    while (nx >= 0 && ny >= 0 && nx < size && ny < size && board[ny * size + nx] === foe) {\n      line.push(ny * size + nx); nx += dx; ny += dy;\n    }\n    if (line.length && nx >= 0 && ny >= 0 && nx < size && ny < size && board[ny * size + nx] === who) {\n      all = all.concat(line);\n    }\n  }\n  return all;\n}\nfunction b2ReversiMoves(board, size, who) {\n  var moves = [];\n  for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {\n    var flips = b2ReversiFlips(board, size, x, y, who);\n    if (flips.length) moves.push({ x: x, y: y, flips: flips });\n  }\n  return moves;\n}\nfunction b2ReversiApply(s, move, who) {\n  s.board[move.y * 8 + move.x] = who;\n  move.flips.forEach(function (i) { s.board[i] = who; });\n}\nfunction b2ReversiFinish(s) {\n  var black = s.board.filter(function (v) { return v === 1; }).length;\n  var white = s.board.filter(function (v) { return v === 2; }).length;\n  s.black = black; s.white = white;\n  s.over = true;\n  s.score = black * 10 + (black > white ? 100 : black === white ? 30 : 0);\n  s.msg = '終局：黑 ' + black + ' 子、白 ' + white + ' 子，' +\n    (black > white ? '你贏了！' : black === white ? '打和！' : '電腦贏了。');\n}\n\nGAMES.push(\n  {\n    slug: 'whack-a-mole', title: '打地鼠', cat: '反應', icon: '🐹',\n    desc: '地鼠隨機探頭，限時內撳中越多分越高。',\n    help: '地鼠出現時撳佢得分，撳錯扣分；共 30 回合自動推進。',\n    autoTick: 700,\n    init: function (rng) {\n      return { score: 0, over: false, msg: '開始！快啲撳地鼠！', mole: Math.floor(rng() * 9), ticks: 0, hits: 0 };\n    },\n    view: function (s) {\n      var cells = [];\n      for (var i = 0; i < 9; i++) {\n        cells.push({\n          t: i === s.mole ? '🐹' : '🕳️',\n          bg: i === s.mole ? '#ffe08a' : '#8a6d3b',\n          act: 'hit' + i\n        });\n      }\n      return { type: 'grid', cols: 3, rows: 3, cells: cells, extra: '回合 ' + s.ticks + '/30・打中 ' + s.hits + ' 隻' };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      var list = [{ id: 'tick', label: '推進' }];\n      if (s.mole >= 0) list.push({ id: 'hit' + s.mole, label: '打地鼠' });\n      return list;\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      if (a === 'tick') {\n        s.ticks++;\n        if (s.ticks >= 30) {\n          s.over = true; s.mole = -1;\n          s.msg = '時間到！打中 ' + s.hits + ' 隻，共 ' + s.score + ' 分。';\n        } else {\n          var next = Math.floor(rng() * 9);\n          if (next === s.mole) next = (next + 1 + Math.floor(rng() * 8)) % 9;\n          s.mole = next;\n          s.msg = '地鼠出嚟啦，快撳！';\n        }\n      } else if (typeof a === 'string' && a.indexOf('hit') === 0) {\n        var idx = parseInt(a.slice(3), 10);\n        if (idx === s.mole) {\n          s.score += 10; s.hits++; s.mole = -1;\n          s.msg = '打中！+10 分';\n        } else if (idx >= 0 && idx < 9) {\n          s.score = Math.max(0, s.score - 2);\n          s.msg = '撳錯窿，扣 2 分！';\n        }\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'simon', title: '記憶燈號', cat: '記憶', icon: '🚥',\n    desc: '記住燈號序列，再按相同次序撳返出嚟。',\n    help: '先睇燈號逐個亮起，播放完跟次序撳四色燈；每回合序列加長，撳錯即完。',\n    autoTick: 650,\n    init: function (rng) {\n      var seq = [];\n      for (var i = 0; i < 3; i++) seq.push(Math.floor(rng() * 4));\n      return { score: 0, over: false, msg: '睇住燈號序列…', seq: seq, round: 1, phase: 'show', showIdx: 0, inputIdx: 0 };\n    },\n    view: function (s) {\n      var names = ['紅', '藍', '綠', '黃'];\n      var emojis = ['🔴', '🔵', '🟢', '🟡'];\n      var bgs = ['#e74c3c', '#3498db', '#27ae60', '#f1c40f'];\n      var lit = s.phase === 'show' && s.showIdx < s.seq.length ? s.seq[s.showIdx] : -1;\n      var cards = [];\n      for (var i = 0; i < 4; i++) {\n        cards.push({\n          t: emojis[i] + ' ' + names[i],\n          bg: bgs[i],\n          act: 'c' + i,\n          dim: s.phase === 'show' && i !== lit\n        });\n      }\n      return {\n        type: 'cards', cards: cards,\n        extra: s.phase === 'show'\n          ? '第 ' + s.round + ' 回合：播放中（' + Math.min(s.showIdx + 1, s.seq.length) + '/' + s.seq.length + '）'\n          : '第 ' + s.round + ' 回合：跟次序撳（已撳 ' + s.inputIdx + '/' + s.seq.length + '）'\n      };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      if (s.phase === 'show') return [{ id: 'tick', label: '推進播放' }];\n      return [\n        { id: 'c0', label: '紅燈' }, { id: 'c1', label: '藍燈' },\n        { id: 'c2', label: '綠燈' }, { id: 'c3', label: '黃燈' }\n      ];\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      if (a === 'tick') {\n        if (s.phase === 'show') {\n          s.showIdx++;\n          if (s.showIdx >= s.seq.length) {\n            s.phase = 'input'; s.inputIdx = 0;\n            s.msg = '到你啦，跟次序撳燈！';\n          }\n        }\n        return s;\n      }\n      if (s.phase !== 'input' || typeof a !== 'string' || a.charAt(0) !== 'c') return s;\n      var pick = parseInt(a.slice(1), 10);\n      if (pick < 0 || pick > 3) return s;\n      if (pick !== s.seq[s.inputIdx]) {\n        s.over = true;\n        s.msg = '撳錯啦！你去到第 ' + s.round + ' 回合，共 ' + s.score + ' 分。';\n        return s;\n      }\n      s.inputIdx++;\n      if (s.inputIdx >= s.seq.length) {\n        s.score += s.round * 10;\n        s.round++;\n        s.seq.push(Math.floor(rng() * 4));\n        s.phase = 'show'; s.showIdx = 0; s.inputIdx = 0;\n        s.msg = '全對！第 ' + s.round + ' 回合，序列加長，睇住…';\n      } else {\n        s.msg = '啱！繼續…';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'sokoban', title: '推箱子', cat: '解謎', icon: '📦',\n    desc: '將所有箱子推入目標位置，共兩關。',\n    help: '用方向鍵移動，行埋箱邊推佢；箱子推到牆角會卡住，步數越少分越高。',\n    init: function (rng) {\n      var s = { score: 0, over: false, msg: '第 1 關：將箱子推去目標！', steps: 0, levelSteps: 0 };\n      b2SokobanLoad(s, 0);\n      return s;\n    },\n    view: function (s) {\n      var cells = [];\n      for (var y = 0; y < s.rows; y++) for (var x = 0; x < s.cols; x++) {\n        var idx = y * s.cols + x;\n        var isWall = s.walls.indexOf(idx) >= 0;\n        var isGoal = s.goals.indexOf(idx) >= 0;\n        var hasBox = s.boxes.some(function (b) { return b.x === x && b.y === y; });\n        var t = '', bg = '#f5eeda';\n        if (isWall) { t = '🧱'; bg = '#9b8b7a'; }\n        else if (s.player.x === x && s.player.y === y) { t = '🙂'; bg = '#ffe08a'; }\n        else if (hasBox && isGoal) { t = '✅'; bg = '#b8e6b8'; }\n        else if (hasBox) { t = '📦'; bg = '#e8c39e'; }\n        else if (isGoal) { t = '🎯'; bg = '#fde2e2'; }\n        cells.push({ t: t, bg: bg });\n      }\n      return { type: 'grid', cols: s.cols, rows: s.rows, cells: cells, extra: '第 ' + (s.level + 1) + '/2 關・本關步數 ' + s.levelSteps + '・總步數 ' + s.steps };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'up', label: '上' }, { id: 'down', label: '下' },\n        { id: 'left', label: '左' }, { id: 'right', label: '右' }\n      ];\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };\n      var d = dirs[a];\n      if (!d) return s;\n      var nx = s.player.x + d[0], ny = s.player.y + d[1];\n      if (nx < 0 || ny < 0 || nx >= s.cols || ny >= s.rows) return s;\n      if (s.walls.indexOf(ny * s.cols + nx) >= 0) { s.msg = '前面係牆，行唔到。'; return s; }\n      var box = null;\n      s.boxes.forEach(function (b) { if (b.x === nx && b.y === ny) box = b; });\n      if (box) {\n        var bx = nx + d[0], by = ny + d[1];\n        var blocked = bx < 0 || by < 0 || bx >= s.cols || by >= s.rows ||\n          s.walls.indexOf(by * s.cols + bx) >= 0 ||\n          s.boxes.some(function (b) { return b.x === bx && b.y === by; });\n        if (blocked) { s.msg = '箱子推唔郁，後面有嘢擋住。'; return s; }\n        box.x = bx; box.y = by;\n      }\n      s.player = { x: nx, y: ny };\n      s.steps++; s.levelSteps++;\n      var done = s.boxes.every(function (b) { return s.goals.indexOf(b.y * s.cols + b.x) >= 0; });\n      if (done) {\n        s.score += Math.max(100, 500 - s.levelSteps * 10);\n        if (s.level === 0) {\n          var keepScore = s.score, keepSteps = s.steps;\n          b2SokobanLoad(s, 1);\n          s.score = keepScore; s.steps = keepSteps; s.levelSteps = 0;\n          s.msg = '第 1 關完成！入第 2 關，兩個箱子都要推入目標。';\n        } else {\n          s.over = true;\n          s.msg = '兩關全清！總步數 ' + s.steps + '，共 ' + s.score + ' 分。';\n        }\n      } else {\n        s.msg = box ? '推咗一格，繼續！' : '行咗一步。';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'maze', title: '迷宮', cat: '解謎', icon: '🧭',\n    desc: '隨機生成迷宮，搵路去到終點旗仔。',\n    help: '用方向鍵移動，唔好撞牆；步數越少分越高。',\n    init: function (rng) {\n      var size = 11;\n      var walls = [];\n      for (var i = 0; i < size * size; i++) walls.push(1);\n      // 深度優先挖迷宮（奇數格為通道節點）\n      var stack = [[1, 1]];\n      walls[1 * size + 1] = 0;\n      while (stack.length) {\n        var cur = stack[stack.length - 1];\n        var opts = [];\n        [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (d) {\n          var nx = cur[0] + d[0], ny = cur[1] + d[1];\n          if (nx > 0 && ny > 0 && nx < size - 1 && ny < size - 1 && walls[ny * size + nx]) {\n            opts.push([nx, ny, cur[0] + d[0] / 2, cur[1] + d[1] / 2]);\n          }\n        });\n        if (!opts.length) { stack.pop(); continue; }\n        var pick = b2Pick(rng, opts);\n        walls[pick[3] * size + pick[2]] = 0;\n        walls[pick[1] * size + pick[0]] = 0;\n        stack.push([pick[0], pick[1]]);\n      }\n      return {\n        score: 500, over: false, msg: '開始！搵路去右下角嘅旗仔。',\n        size: size, walls: walls, player: { x: 1, y: 1 },\n        goal: { x: size - 2, y: size - 2 }, steps: 0\n      };\n    },\n    view: function (s) {\n      var cells = [];\n      for (var y = 0; y < s.size; y++) for (var x = 0; x < s.size; x++) {\n        var t = '', bg = '#fdf6e3';\n        if (s.walls[y * s.size + x]) { t = '🧱'; bg = '#6c7a89'; }\n        else if (s.player.x === x && s.player.y === y) { t = '🙂'; bg = '#ffe08a'; }\n        else if (s.goal.x === x && s.goal.y === y) { t = '🏁'; bg = '#b8e6b8'; }\n        cells.push({ t: t, bg: bg });\n      }\n      return { type: 'grid', cols: s.size, rows: s.size, cells: cells, extra: '步數 ' + s.steps };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'up', label: '上' }, { id: 'down', label: '下' },\n        { id: 'left', label: '左' }, { id: 'right', label: '右' }\n      ];\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      var dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };\n      var d = dirs[a];\n      if (!d) return s;\n      var nx = s.player.x + d[0], ny = s.player.y + d[1];\n      if (nx < 0 || ny < 0 || nx >= s.size || ny >= s.size || s.walls[ny * s.size + nx]) {\n        s.msg = '撞牆啦，換個方向。';\n        return s;\n      }\n      s.player = { x: nx, y: ny };\n      s.steps++;\n      s.score = Math.max(50, 500 - s.steps * 5);\n      if (nx === s.goal.x && ny === s.goal.y) {\n        s.over = true;\n        s.msg = '到終點！用咗 ' + s.steps + ' 步，共 ' + s.score + ' 分。';\n      } else {\n        s.msg = '行咗 ' + s.steps + ' 步，繼續搵路。';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'connect-four', title: '四子棋', cat: '棋類', icon: '🔴',\n    desc: '撳欄落子，先連成四隻同色就贏。',\n    help: '撳任何一欄落紅子，電腦落黃子；橫、直、斜連成四隻即勝。',\n    init: function (rng) {\n      var board = [];\n      for (var i = 0; i < 42; i++) board.push(0);\n      return { score: 0, over: false, msg: '開始！撳一欄落紅子。', board: board, moves: 0 };\n    },\n    view: function (s) {\n      var cells = [];\n      for (var y = 0; y < 6; y++) for (var x = 0; x < 7; x++) {\n        var v = s.board[y * 7 + x];\n        cells.push({\n          t: v === 1 ? '🔴' : v === 2 ? '🟡' : '·',\n          bg: v === 1 ? '#fde2e2' : v === 2 ? '#fff3c4' : '#2e5f8a',\n          fg: '#ffffff',\n          act: 'col' + x\n        });\n      }\n      return { type: 'grid', cols: 7, rows: 6, cells: cells, extra: '你係紅子，電腦係黃子' };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      var list = [];\n      for (var x = 0; x < 7; x++) if (!s.board[x]) list.push({ id: 'col' + x, label: '第' + (x + 1) + '欄' });\n      return list.length ? list : [{ id: 'restart', label: '再玩一次' }];\n    },\n    act: function (s, a, rng) {\n      if (s.over || typeof a !== 'string' || a.indexOf('col') !== 0) return s;\n      var col = parseInt(a.slice(3), 10);\n      if (col < 0 || col > 6 || s.board[col]) { s.msg = '呢欄滿咗，揀過第二欄。'; return s; }\n      b2ConnectDrop(s.board, 7, 6, col, 1);\n      s.moves++;\n      if (b2ConnectWin(s.board, 7, 6, 1)) {\n        s.over = true; s.score = 100;\n        s.msg = '連成四隻，你贏咗！';\n        return s;\n      }\n      if (s.board.every(function (v) { return v; })) {\n        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';\n        return s;\n      }\n      // 電腦：先贏、再擋、再揀近中間\n      var open = [];\n      for (var x = 0; x < 7; x++) if (!s.board[x]) open.push(x);\n      var choice = -1, i, test;\n      for (i = 0; i < open.length && choice < 0; i++) {\n        test = s.board.slice(); b2ConnectDrop(test, 7, 6, open[i], 2);\n        if (b2ConnectWin(test, 7, 6, 2)) choice = open[i];\n      }\n      for (i = 0; i < open.length && choice < 0; i++) {\n        test = s.board.slice(); b2ConnectDrop(test, 7, 6, open[i], 1);\n        if (b2ConnectWin(test, 7, 6, 1)) choice = open[i];\n      }\n      if (choice < 0) {\n        var order = [3, 2, 4, 1, 5, 0, 6].filter(function (c) { return open.indexOf(c) >= 0; });\n        choice = order[Math.floor(rng() * Math.min(3, order.length)) % order.length];\n      }\n      b2ConnectDrop(s.board, 7, 6, choice, 2);\n      s.moves++;\n      if (b2ConnectWin(s.board, 7, 6, 2)) {\n        s.over = true; s.msg = '電腦連成四隻，今局輸咗。';\n      } else if (s.board.every(function (v) { return v; })) {\n        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';\n      } else {\n        s.msg = '電腦落咗第 ' + (choice + 1) + ' 欄，到你。';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'tic-tac-toe', title: '井字過三關', cat: '棋類', icon: '❌',\n    desc: '同電腦連續鬥五局，勝局計分。',\n    help: '撳空格落交叉，連成三隻贏一局；五局後結算總分。',\n    init: function (rng) {\n      return {\n        score: 0, over: false, msg: '第 1/5 局開始！你係交叉。',\n        board: [0, 0, 0, 0, 0, 0, 0, 0, 0], round: 1,\n        wins: 0, losses: 0, draws: 0, roundOver: false\n      };\n    },\n    view: function (s) {\n      var cells = s.board.map(function (v, i) {\n        return {\n          t: v === 1 ? '❌' : v === 2 ? '⭕' : '',\n          bg: v === 1 ? '#fde2e2' : v === 2 ? '#e2ecfd' : '#fdf6e3',\n          act: 'c' + i\n        };\n      });\n      return { type: 'grid', cols: 3, rows: 3, cells: cells, extra: '第 ' + s.round + '/5 局・勝 ' + s.wins + ' 負 ' + s.losses + ' 和 ' + s.draws };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      if (s.roundOver) return [{ id: 'next', label: '下一局' }];\n      var list = [];\n      s.board.forEach(function (v, i) { if (!v) list.push({ id: 'c' + i, label: '落第' + (i + 1) + '格' }); });\n      return list;\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      if (a === 'next' && s.roundOver) {\n        s.board = [0, 0, 0, 0, 0, 0, 0, 0, 0];\n        s.round++; s.roundOver = false;\n        s.msg = '第 ' + s.round + '/5 局開始！';\n        return s;\n      }\n      if (s.roundOver || typeof a !== 'string' || a.charAt(0) !== 'c') return s;\n      var idx = parseInt(a.slice(1), 10);\n      if (idx < 0 || idx > 8 || s.board[idx]) return s;\n      s.board[idx] = 1;\n      var w = b2TttWinner(s.board);\n      if (!w) {\n        s.board[b2TttBest(s.board, 2, rng)] = 2;\n        w = b2TttWinner(s.board);\n      }\n      if (w) {\n        if (w === 1) { s.wins++; s.score += 30; s.msg = '呢局你贏！+30 分'; }\n        else if (w === 2) { s.losses++; s.msg = '呢局電腦贏。'; }\n        else { s.draws++; s.score += 10; s.msg = '呢局打和，+10 分'; }\n        if (s.round >= 5) {\n          s.over = true;\n          s.msg += ' 五局打完：勝 ' + s.wins + ' 負 ' + s.losses + ' 和 ' + s.draws + '，共 ' + s.score + ' 分。';\n        } else {\n          s.roundOver = true;\n          s.msg += ' 撳「下一局」繼續。';\n        }\n      } else {\n        s.msg = '電腦落咗，到你。';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'gomoku', title: '五子棋', cat: '棋類', icon: '⚫',\n    desc: '九路棋盤同電腦對弈，先連成五子就贏。',\n    help: '撳空格落黑子，電腦落白子並會防守；橫、直、斜連成五子即勝。',\n    init: function (rng) {\n      var board = [];\n      for (var i = 0; i < 81; i++) board.push(0);\n      return { score: 0, over: false, msg: '開始！你係黑子，先落。', board: board, moves: 0, last: -1 };\n    },\n    view: function (s) {\n      var cells = s.board.map(function (v, i) {\n        return {\n          t: v === 1 ? '⚫' : v === 2 ? '⚪' : '·',\n          bg: i === s.last ? '#f2c879' : '#deb887',\n          fg: '#8a6d3b',\n          act: 'p' + i\n        };\n      });\n      return { type: 'grid', cols: 9, rows: 9, cells: cells, extra: '已落 ' + s.moves + ' 子' };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      var list = [];\n      s.board.forEach(function (v, i) { if (!v) list.push({ id: 'p' + i, label: '落子' + (i + 1) }); });\n      return list.length ? list : [{ id: 'restart', label: '再玩一次' }];\n    },\n    act: function (s, a, rng) {\n      if (s.over || typeof a !== 'string' || a.charAt(0) !== 'p') return s;\n      var idx = parseInt(a.slice(1), 10);\n      if (idx < 0 || idx > 80 || s.board[idx]) return s;\n      var x = idx % 9, y = Math.floor(idx / 9);\n      s.board[idx] = 1; s.last = idx; s.moves++;\n      if (b2GomokuWin(s.board, 9, x, y, 1)) {\n        s.over = true; s.score = 100; s.msg = '五子連珠，你贏咗！';\n        return s;\n      }\n      if (s.board.every(function (v) { return v; })) {\n        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';\n        return s;\n      }\n      // 電腦：進攻同防守一齊評分，防守權重略高\n      var best = -1, bestVal = -1;\n      for (var i = 0; i < 81; i++) {\n        if (s.board[i]) continue;\n        var cx = i % 9, cy = Math.floor(i / 9);\n        var near = false;\n        for (var dy = -2; dy <= 2 && !near; dy++) for (var dx = -2; dx <= 2; dx++) {\n          var nx = cx + dx, ny = cy + dy;\n          if (nx >= 0 && ny >= 0 && nx < 9 && ny < 9 && s.board[ny * 9 + nx]) { near = true; break; }\n        }\n        if (!near) continue;\n        var val = b2GomokuScore(s.board, 9, cx, cy, 2) +\n          b2GomokuScore(s.board, 9, cx, cy, 1) * 1.1 +\n          (8 - Math.abs(cx - 4) - Math.abs(cy - 4)) + rng() * 5;\n        if (val > bestVal) { bestVal = val; best = i; }\n      }\n      if (best < 0) best = s.board.indexOf(0);\n      s.board[best] = 2; s.last = best; s.moves++;\n      if (b2GomokuWin(s.board, 9, best % 9, Math.floor(best / 9), 2)) {\n        s.over = true; s.msg = '電腦連成五子，今局輸咗。';\n      } else if (s.board.every(function (v) { return v; })) {\n        s.over = true; s.score = 30; s.msg = '棋盤滿咗，打和！';\n      } else {\n        s.msg = '電腦落咗子，到你。';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'reversi', title: '黑白棋', cat: '棋類', icon: '♟️',\n    desc: '夾住對手棋子將佢哋翻轉，終局子多者勝。',\n    help: '撳有提示嘅空格落黑子，夾住嘅白子會翻黑；電腦貪心揀翻得最多嘅位。',\n    init: function (rng) {\n      var board = [];\n      for (var i = 0; i < 64; i++) board.push(0);\n      board[3 * 8 + 3] = 2; board[3 * 8 + 4] = 1;\n      board[4 * 8 + 3] = 1; board[4 * 8 + 4] = 2;\n      return { score: 20, over: false, msg: '開始！你係黑子，撳提示格落子。', board: board, black: 2, white: 2 };\n    },\n    view: function (s) {\n      var legal = {};\n      if (!s.over) b2ReversiMoves(s.board, 8, 1).forEach(function (m) { legal[m.y * 8 + m.x] = true; });\n      var cells = s.board.map(function (v, i) {\n        return {\n          t: v === 1 ? '⚫' : v === 2 ? '⚪' : legal[i] ? '·' : '',\n          bg: legal[i] ? '#3d9970' : '#2e7d4f',\n          fg: '#ffffff',\n          act: 'p' + i\n        };\n      });\n      return { type: 'grid', cols: 8, rows: 8, cells: cells, extra: '黑 ' + s.black + ' 子・白 ' + s.white + ' 子' };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      var list = b2ReversiMoves(s.board, 8, 1).map(function (m) {\n        return { id: 'p' + (m.y * 8 + m.x), label: '落子' + (m.y * 8 + m.x + 1) };\n      });\n      return list.length ? list : [{ id: 'restart', label: '再玩一次' }];\n    },\n    act: function (s, a, rng) {\n      if (s.over || typeof a !== 'string' || a.charAt(0) !== 'p') return s;\n      var idx = parseInt(a.slice(1), 10);\n      if (idx < 0 || idx > 63) return s;\n      var flips = b2ReversiFlips(s.board, 8, idx % 8, Math.floor(idx / 8), 1);\n      if (!flips.length) { s.msg = '嗰格唔合法，要夾住白子先落得。'; return s; }\n      b2ReversiApply(s, { x: idx % 8, y: Math.floor(idx / 8), flips: flips }, 1);\n      var passed = false;\n      // 電腦回合；玩家無合法步時電腦連續落，玩家要跳過\n      while (true) {\n        var cpuMoves = b2ReversiMoves(s.board, 8, 2);\n        if (!cpuMoves.length) break;\n        var best = null, bestVal = -1;\n        cpuMoves.forEach(function (m) {\n          var corner = (m.x === 0 || m.x === 7) && (m.y === 0 || m.y === 7) ? 25 : 0;\n          var val = m.flips.length + corner + rng() * 0.5;\n          if (val > bestVal) { bestVal = val; best = m; }\n        });\n        b2ReversiApply(s, best, 2);\n        if (b2ReversiMoves(s.board, 8, 1).length) break;\n        if (!b2ReversiMoves(s.board, 8, 2).length) break;\n        passed = true;\n      }\n      s.black = s.board.filter(function (v) { return v === 1; }).length;\n      s.white = s.board.filter(function (v) { return v === 2; }).length;\n      s.score = s.black * 10;\n      if (!b2ReversiMoves(s.board, 8, 1).length && !b2ReversiMoves(s.board, 8, 2).length) {\n        b2ReversiFinish(s);\n      } else {\n        s.msg = passed ? '你無合法步，要跳過一回合，電腦再落。' : '電腦落咗，到你。';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'racing-dodge', title: '賽車閃避', cat: '反應', icon: '🏎️',\n    desc: '三線公路高速閃避來車，捱得越耐分越高。',\n    help: '左右鍵換線閃開來車，成功閃過一架加分；撞車即完。',\n    autoTick: 200,\n    init: function (rng) {\n      return { score: 0, over: false, msg: '開始！左右換線閃車！', lane: 1, cars: [], ticks: 0, dodged: 0 };\n    },\n    view: function (s) {\n      var laneX = [110, 240, 370];\n      var items = [];\n      for (var i = 0; i < 3; i++) {\n        items.push({ x: laneX[i], y: 160, shape: 'rect', w: 110, h: 320, c: '#444444', t: '' });\n      }\n      s.cars.forEach(function (car) {\n        items.push({ x: laneX[car.lane], y: car.y, r: 26, t: car.t, c: '#e74c3c' });\n      });\n      items.push({ x: laneX[s.lane], y: 272, r: 28, t: '🏎️', c: '#3498db' });\n      return { type: 'entities', w: 480, h: 320, bg: '#2b2b2b', items: items, extra: '已閃過 ' + s.dodged + ' 架車' };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'left', label: '左移' }, { id: 'right', label: '右移' },\n        { id: 'tick', label: '推進' }\n      ];\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      if (a === 'left') { s.lane = b2Clamp(s.lane - 1, 0, 2); return s; }\n      if (a === 'right') { s.lane = b2Clamp(s.lane + 1, 0, 2); return s; }\n      if (a !== 'tick') return s;\n      s.ticks++;\n      var speed = 34 + Math.min(26, Math.floor(s.ticks / 25) * 4);\n      var kept = [];\n      for (var i = 0; i < s.cars.length; i++) {\n        var car = s.cars[i];\n        car.y += speed;\n        if (car.lane === s.lane && car.y > 228 && car.y < 316) {\n          s.over = true;\n          s.msg = '撞車啦！閃過 ' + s.dodged + ' 架，共 ' + s.score + ' 分。';\n          s.cars = kept.concat(s.cars.slice(i));\n          return s;\n        }\n        if (car.y > 340) { s.dodged++; s.score += 10; }\n        else kept.push(car);\n      }\n      s.cars = kept;\n      s.score += 1;\n      // 隨機出車；同一高度只出一架，保證有路閃\n      var topBusy = s.cars.some(function (c) { return c.y < 40; });\n      if (!topBusy && rng() < 0.62) {\n        s.cars.push({ lane: Math.floor(rng() * 3), y: -30, t: b2Pick(rng, ['🚙', '🚕', '🚗', '🚌']) });\n      }\n      s.msg = '小心來車！已閃過 ' + s.dodged + ' 架。';\n      return s;\n    }\n  },\n  {\n    slug: 'space-shooter', title: '太空射擊', cat: '射擊', icon: '🚀',\n    desc: '駕駛戰機射擊下落敵機，守住三條命。',\n    help: '左右鍵移動，空白鍵或「射擊」開火；敵機漏過或撞中扣一命，三命用完即完。',\n    autoTick: 160,\n    init: function (rng) {\n      return {\n        score: 0, over: false, msg: '開始！射擊下落嘅敵機！',\n        x: 240, bullets: [], enemies: [], lives: 3, ticks: 0, shot: 0\n      };\n    },\n    view: function (s) {\n      var items = [];\n      s.enemies.forEach(function (e) { items.push({ x: e.x, y: e.y, r: 22, t: '👾', c: '#9b59b6' }); });\n      s.bullets.forEach(function (b) { items.push({ x: b.x, y: b.y, shape: 'rect', w: 6, h: 16, c: '#f1c40f', t: '' }); });\n      items.push({ x: s.x, y: 282, r: 26, t: '🚀', c: '#3498db' });\n      return { type: 'entities', w: 480, h: 320, bg: '#10142e', items: items, extra: '生命 ' + s.lives + '・擊落 ' + s.shot + ' 架敵機' };\n    },\n    actions: function (s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'left', label: '左移' }, { id: 'right', label: '右移' },\n        { id: 'fire', label: '射擊' }, { id: 'tick', label: '推進' }\n      ];\n    },\n    act: function (s, a, rng) {\n      if (s.over) return s;\n      if (a === 'left') { s.x = b2Clamp(s.x - 40, 30, 450); return s; }\n      if (a === 'right') { s.x = b2Clamp(s.x + 40, 30, 450); return s; }\n      if (a === 'fire' || a === 'space') {\n        if (s.bullets.length < 6) s.bullets.push({ x: s.x, y: 252 });\n        return s;\n      }\n      if (a !== 'tick') return s;\n      s.ticks++;\n      s.bullets.forEach(function (b) { b.y -= 26; });\n      s.bullets = s.bullets.filter(function (b) { return b.y > -20; });\n      var fall = 15 + Math.min(12, Math.floor(s.ticks / 60) * 3);\n      s.enemies.forEach(function (e) { e.y += fall; });\n      // 子彈命中\n      var deadEnemies = {}, deadBullets = {};\n      s.bullets.forEach(function (b, bi) {\n        s.enemies.forEach(function (e, ei) {\n          if (deadEnemies[ei] || deadBullets[bi]) return;\n          if (Math.abs(b.x - e.x) < 26 && Math.abs(b.y - e.y) < 30) {\n            deadEnemies[ei] = true; deadBullets[bi] = true;\n            s.score += 20; s.shot++;\n          }\n        });\n      });\n      s.bullets = s.bullets.filter(function (b, i) { return !deadBullets[i]; });\n      s.enemies = s.enemies.filter(function (e, i) { return !deadEnemies[i]; });\n      // 漏過或撞中扣命\n      var kept = [];\n      for (var i = 0; i < s.enemies.length; i++) {\n        var e = s.enemies[i];\n        if (e.y > 330) {\n          s.lives--;\n          s.msg = '漏咗一架敵機！剩 ' + Math.max(0, s.lives) + ' 條命。';\n        } else if (Math.abs(e.x - s.x) < 38 && Math.abs(e.y - 282) < 40) {\n          s.lives--;\n          s.msg = '撞中敵機！剩 ' + Math.max(0, s.lives) + ' 條命。';\n        } else {\n          kept.push(e);\n        }\n      }\n      s.enemies = kept;\n      if (s.lives <= 0) {\n        s.lives = 0; s.over = true;\n        s.msg = '戰機被擊毀！擊落 ' + s.shot + ' 架，共 ' + s.score + ' 分。';\n        return s;\n      }\n      if (s.ticks % 4 === 0) {\n        s.enemies.push({ x: 40 + Math.floor(rng() * 11) * 40, y: -24 });\n      }\n      if (s.msg.indexOf('漏咗') !== 0 && s.msg.indexOf('撞中') !== 0) {\n        s.msg = '敵機嚟緊，開火！剩 ' + s.lives + ' 條命。';\n      }\n      return s;\n    }\n  }\n);\n\n// 第三批小遊戲模組\nfunction b3ri(rng, n) { return Math.floor(rng() * n); }\nfunction b3clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }\nfunction b3shuffle(rng, arr) {\n  const a = arr.slice();\n  for (let i = a.length - 1; i > 0; i--) {\n    const j = b3ri(rng, i + 1);\n    const t = a[i]; a[i] = a[j]; a[j] = t;\n  }\n  return a;\n}\n\nconst B3_QUIZ = [\n  { q: '香港最高嘅山峰係邊座？', opts: ['大帽山', '鳳凰山', '太平山', '獅子山'] },\n  { q: '天星小輪主要來往邊兩個地方？', opts: ['尖沙咀同中環', '長洲同梅窩', '西貢同橋咀洲', '赤柱同淺水灣'] },\n  { q: '青馬大橋連接邊兩個地方？', opts: ['青衣同馬灣', '九龍同新界', '大嶼山同澳門', '香港島同九龍'] },\n  { q: '香港區旗上面嘅花係咩花？', opts: ['紫荊花', '牡丹花', '蘭花', '桃花'] },\n  { q: '長洲太平清醮最出名嘅活動係？', opts: ['搶包山', '舞火龍', '賽龍舟', '放天燈'] },\n  { q: '大澳最具特色嘅建築係？', opts: ['棚屋', '圍村', '唐樓', '石屋'] },\n  { q: '香港大學係邊年創校？', opts: ['1911年', '1887年', '1949年', '1963年'] },\n  { q: '昂坪360纜車位於邊度？', opts: ['大嶼山', '香港島', '西貢', '沙田'] },\n  { q: '香港有幾多間發鈔銀行？', opts: ['三間', '一間', '兩間', '五間'] },\n  { q: '維多利亞港位於邊兩個地區之間？', opts: ['香港島同九龍', '新界同大嶼山', '西貢同將軍澳', '屯門同元朗'] },\n  { q: '港鐵首條路線喺邊年通車？', opts: ['1979年', '1969年', '1989年', '1999年'] },\n  { q: '香港嘅法定語文係？', opts: ['中文同英文', '只有中文', '只有英文', '中文同法文'] },\n  { q: '邊個地方有「香港後花園」之稱？', opts: ['西貢', '旺角', '中環', '尖沙咀'] },\n  { q: '大坑舞火龍係邊個節日嘅傳統活動？', opts: ['中秋節', '端午節', '農曆新年', '重陽節'] }\n];\n\nfunction b3MathQ(rng) {\n  const ops = ['+', '-', '×', '÷'];\n  const op = ops[b3ri(rng, 4)];\n  let a, b, ans;\n  if (op === '+') { a = 3 + b3ri(rng, 48); b = 3 + b3ri(rng, 48); ans = a + b; }\n  else if (op === '-') { a = 10 + b3ri(rng, 60); b = 2 + b3ri(rng, a - 2); ans = a - b; }\n  else if (op === '×') { a = 2 + b3ri(rng, 11); b = 2 + b3ri(rng, 11); ans = a * b; }\n  else { b = 2 + b3ri(rng, 11); ans = 2 + b3ri(rng, 11); a = b * ans; }\n  const set = [ans];\n  while (set.length < 4) {\n    const d = ans + (b3ri(rng, 21) - 10);\n    if (d >= 0 && set.indexOf(d) < 0) set.push(d);\n  }\n  return { text: a + ' ' + op + ' ' + b + ' = ?', ans: ans, options: b3shuffle(rng, set) };\n}\n\nconst B3_COLORS = [\n  { name: '紅', hex: '#e53935', block: '🟥' },\n  { name: '藍', hex: '#1e88e5', block: '🟦' },\n  { name: '綠', hex: '#43a047', block: '🟩' },\n  { name: '黃', hex: '#fdd835', block: '🟨' },\n  { name: '紫', hex: '#8e24aa', block: '🟪' },\n  { name: '橙', hex: '#fb8c00', block: '🟧' }\n];\nfunction b3StroopQ(rng) {\n  const word = b3ri(rng, 6);\n  let ink = b3ri(rng, 6);\n  if (ink === word) ink = (ink + 1 + b3ri(rng, 5)) % 6;\n  const pool = [ink];\n  while (pool.length < 4) {\n    const c = b3ri(rng, 6);\n    if (pool.indexOf(c) < 0) pool.push(c);\n  }\n  return { word: word, ink: ink, options: b3shuffle(rng, pool) };\n}\n\nGAMES.push(\n  {\n    slug: 'platformer', title: '平台跳躍', cat: '動作', icon: '🏃',\n    desc: '跳上平台收集金幣，衝去終點旗幟。',\n    help: '左右移動，上／空白跳躍；跌落坑會扣命，收集金幣加分，到達右邊旗幟過關。',\n    autoTick: 130,\n    init(rng) {\n      return {\n        score: 0, over: false, msg: '開始！收集金幣去終點！',\n        x: 30, y: 268, vx: 0, vy: 0, onGround: true, lives: 3, ticks: 0,\n        platforms: [\n          { x: 0, y: 290, w: 170, h: 30 }, { x: 215, y: 290, w: 265, h: 30 },\n          { x: 80, y: 225, w: 90, h: 12 }, { x: 205, y: 180, w: 90, h: 12 },\n          { x: 330, y: 225, w: 90, h: 12 }, { x: 405, y: 265, w: 60, h: 12 }\n        ],\n        coins: [\n          { x: 120, y: 200, taken: false }, { x: 250, y: 155, taken: false },\n          { x: 375, y: 200, taken: false }, { x: 190, y: 260, taken: false },\n          { x: 320, y: 260, taken: false }\n        ]\n      };\n    },\n    view(s) {\n      const items = [];\n      s.platforms.forEach(function (p) {\n        items.push({ x: p.x, y: p.y, shape: 'rect', anchor: 'tl', w: p.w, h: p.h, c: '#6d4c41', t: '' });\n      });\n      s.coins.forEach(function (c) {\n        if (!c.taken) items.push({ x: c.x, y: c.y, r: 10, shape: 'circle', c: '#fdd835', t: '🪙' });\n      });\n      items.push({ x: 452, y: 238, r: 14, shape: 'circle', c: '#ffffff', t: '🚩' });\n      items.push({ x: s.x, y: s.y, r: 13, shape: 'circle', c: '#42a5f5', t: '🏃' });\n      return { type: 'entities', w: 480, h: 320, bg: '#b3e5fc', items: items, extra: '命：' + s.lives + '　金幣：' + s.coins.filter(function (c) { return c.taken; }).length + '/5' };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'left', label: '◀ 左' }, { id: 'right', label: '右 ▶' },\n        { id: 'up', label: '跳躍' }, { id: 'tick', label: '推進' }\n      ];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'left') { s.vx = -5; s.x = b3clamp(s.x - 6, 14, 466); }\n      else if (a === 'right') { s.vx = 5; s.x = b3clamp(s.x + 6, 14, 466); }\n      else if (a === 'up' || a === 'space' || a === 'fire') {\n        if (s.onGround) { s.vy = -12; s.onGround = false; s.y -= 2; }\n      } else if (a === 'tick') {\n        s.ticks++;\n        s.vy = Math.min(s.vy + 1.3, 14);\n        s.x = b3clamp(s.x + s.vx, 14, 466);\n        s.vx *= 0.75;\n        const prevFeet = s.y + 13;\n        s.y += s.vy;\n        s.onGround = false;\n        for (let i = 0; i < s.platforms.length; i++) {\n          const p = s.platforms[i];\n          if (s.vy >= 0 && s.x > p.x - 8 && s.x < p.x + p.w + 8 && prevFeet <= p.y + 4 && s.y + 13 >= p.y) {\n            s.y = p.y - 13; s.vy = 0; s.onGround = true;\n          }\n        }\n        s.coins.forEach(function (c) {\n          if (!c.taken && Math.abs(c.x - s.x) < 22 && Math.abs(c.y - s.y) < 26) {\n            c.taken = true; s.score += 100; s.msg = '食到金幣！+100';\n          }\n        });\n        if (s.y > 345) {\n          s.lives--;\n          if (s.lives <= 0) { s.over = true; s.msg = '跌晒啲命，遊戲結束！得分 ' + s.score; }\n          else { s.x = 30; s.y = 268; s.vx = 0; s.vy = 0; s.msg = '跌落坑！剩 ' + s.lives + ' 條命'; }\n        } else if (s.x >= 440 && s.y > 200) {\n          s.score += 300 + s.lives * 50;\n          s.over = true;\n          s.msg = '到達終點，過關！總分 ' + s.score;\n        }\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'lights-out', title: '熄燈', cat: '益智', icon: '💡',\n    desc: '撳一格會連鄰格一齊翻轉，將全部燈熄晒。',\n    help: '撳格仔翻轉該格同上下左右鄰格；全部熄晒就贏，步數越少分越高。',\n    init(rng) {\n      const cells = [];\n      for (let i = 0; i < 25; i++) cells.push(false);\n      const flip = function (idx) {\n        const x = idx % 5, y = Math.floor(idx / 5);\n        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {\n          const nx = x + d[0], ny = y + d[1];\n          if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) cells[ny * 5 + nx] = !cells[ny * 5 + nx];\n        });\n      };\n      for (let k = 0; k < 9; k++) flip(b3ri(rng, 25));\n      if (cells.every(function (c) { return !c; })) flip(12);\n      return { score: 0, over: false, msg: '開始！熄晒全部燈！', cells: cells, moves: 0 };\n    },\n    view(s) {\n      return {\n        type: 'grid', cols: 5, rows: 5,\n        cells: s.cells.map(function (on, i) {\n          return { t: on ? '💡' : '⬛', bg: on ? '#ffee58' : '#263238', fg: '#000000', act: 'c' + i };\n        }),\n        extra: '步數：' + s.moves + '　亮燈：' + s.cells.filter(Boolean).length + ' 盞'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      const list = [];\n      for (let i = 0; i < 25; i++) list.push({ id: 'c' + i, label: '格' + (i + 1) });\n      return list;\n    },\n    act(s, a, rng) {\n      if (s.over || !/^c\\d+$/.test(a)) return s;\n      const idx = parseInt(a.slice(1), 10);\n      if (idx < 0 || idx >= 25) return s;\n      const x = idx % 5, y = Math.floor(idx / 5);\n      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {\n        const nx = x + d[0], ny = y + d[1];\n        if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) s.cells[ny * 5 + nx] = !s.cells[ny * 5 + nx];\n      });\n      s.moves++;\n      const lit = s.cells.filter(Boolean).length;\n      if (lit === 0) {\n        s.score = Math.max(100, 1000 - s.moves * 25);\n        s.over = true;\n        s.msg = '全部熄晒！用咗 ' + s.moves + ' 步，得分 ' + s.score;\n      } else {\n        s.msg = '仲有 ' + lit + ' 盞燈亮住（第 ' + s.moves + ' 步）';\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'quiz', title: '問答挑戰', cat: '知識', icon: '❓',\n    desc: '十條香港常識題，答啱越多分越高。',\n    help: '揀正確答案，每題 100 分，共 10 題。',\n    init(rng) {\n      const order = b3shuffle(rng, B3_QUIZ.map(function (_, i) { return i; })).slice(0, 10);\n      return {\n        score: 0, over: false, msg: '開始！香港常識問答！',\n        order: order, idx: 0, correct: 0,\n        optOrder: b3shuffle(rng, [0, 1, 2, 3])\n      };\n    },\n    view(s) {\n      if (s.over) return { type: 'choices', prompt: '問答完結！答啱 ' + s.correct + '/10 題', options: [{ label: '再玩一次', act: 'restart' }] };\n      const item = B3_QUIZ[s.order[s.idx]];\n      return {\n        type: 'choices',\n        prompt: '第 ' + (s.idx + 1) + '/10 題：' + item.q,\n        options: s.optOrder.map(function (oi, i) { return { label: item.opts[oi], act: 'a' + i }; }),\n        extra: '已答啱 ' + s.correct + ' 題'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      const item = B3_QUIZ[s.order[s.idx]];\n      return s.optOrder.map(function (oi, i) { return { id: 'a' + i, label: item.opts[oi] }; });\n    },\n    act(s, a, rng) {\n      if (s.over || !/^a[0-3]$/.test(a)) return s;\n      const pick = parseInt(a.slice(1), 10);\n      const item = B3_QUIZ[s.order[s.idx]];\n      if (s.optOrder[pick] === 0) {\n        s.correct++; s.score += 100;\n        s.msg = '答啱！+100';\n      } else {\n        s.msg = '答錯，正確答案係「' + item.opts[0] + '」';\n      }\n      s.idx++;\n      if (s.idx >= 10) {\n        s.over = true;\n        s.msg += '｜問答完結：答啱 ' + s.correct + '/10，總分 ' + s.score;\n      } else {\n        s.optOrder = b3shuffle(rng, [0, 1, 2, 3]);\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'math-sprint', title: '數學速算', cat: '知識', icon: '🧮',\n    desc: '20 條四則運算，連續答啱有連擊加分。',\n    help: '揀正確答案；連擊越長，每題得分越高，答錯連擊歸零。',\n    init(rng) {\n      return { score: 0, over: false, msg: '開始！快啲計！', idx: 0, correct: 0, streak: 0, best: 0, q: b3MathQ(rng) };\n    },\n    view(s) {\n      if (s.over) return { type: 'choices', prompt: '速算完結！答啱 ' + s.correct + '/20 題', options: [{ label: '再玩一次', act: 'restart' }] };\n      return {\n        type: 'choices',\n        prompt: '第 ' + (s.idx + 1) + '/20 題：' + s.q.text,\n        options: s.q.options.map(function (v, i) { return { label: String(v), act: 'a' + i }; }),\n        extra: '連擊：' + s.streak + '　最高連擊：' + s.best\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return s.q.options.map(function (v, i) { return { id: 'a' + i, label: String(v) }; });\n    },\n    act(s, a, rng) {\n      if (s.over || !/^a[0-3]$/.test(a)) return s;\n      const pick = s.q.options[parseInt(a.slice(1), 10)];\n      if (pick === s.q.ans) {\n        s.correct++; s.streak++;\n        s.best = Math.max(s.best, s.streak);\n        const gain = 10 + (s.streak - 1) * 5;\n        s.score += gain;\n        s.msg = '答啱！連擊 ' + s.streak + '，+' + gain;\n      } else {\n        s.streak = 0;\n        s.msg = '答錯，答案係 ' + s.q.ans + '，連擊歸零';\n      }\n      s.idx++;\n      if (s.idx >= 20) {\n        s.over = true;\n        s.msg += '｜速算完結：答啱 ' + s.correct + '/20，總分 ' + s.score;\n      } else {\n        s.q = b3MathQ(rng);\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'stroop', title: '顏色干擾', cat: '反應', icon: '🎨',\n    desc: '字義同顏色唔同，唔好俾個字呃到。',\n    help: '揀「墨色」（色塊顏色），唔係個字本身嘅意思；共 20 題。',\n    init(rng) {\n      return { score: 0, over: false, msg: '開始！揀墨色，唔好理字義！', idx: 0, correct: 0, streak: 0, q: b3StroopQ(rng) };\n    },\n    view(s) {\n      if (s.over) return { type: 'choices', prompt: '挑戰完結！答啱 ' + s.correct + '/20 題', options: [{ label: '再玩一次', act: 'restart' }] };\n      const word = B3_COLORS[s.q.word], ink = B3_COLORS[s.q.ink];\n      return {\n        type: 'choices',\n        prompt: '第 ' + (s.idx + 1) + '/20 題　字：「' + word.name + '」　墨色：' + ink.block + '　墨色係邊隻色？',\n        options: s.q.options.map(function (ci, i) { return { label: B3_COLORS[ci].name + '色', act: 'a' + i }; }),\n        extra: '連擊：' + s.streak\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return s.q.options.map(function (ci, i) { return { id: 'a' + i, label: B3_COLORS[ci].name + '色' }; });\n    },\n    act(s, a, rng) {\n      if (s.over || !/^a[0-3]$/.test(a)) return s;\n      const pick = s.q.options[parseInt(a.slice(1), 10)];\n      if (pick === s.q.ink) {\n        s.correct++; s.streak++;\n        const gain = 10 + Math.min(s.streak - 1, 5) * 2;\n        s.score += gain;\n        s.msg = '啱！墨色係' + B3_COLORS[s.q.ink].name + '色，+' + gain;\n      } else {\n        s.streak = 0;\n        s.msg = '錯！墨色係' + B3_COLORS[s.q.ink].name + '色，唔係字義';\n      }\n      s.idx++;\n      if (s.idx >= 20) {\n        s.over = true;\n        s.msg += '｜挑戰完結：答啱 ' + s.correct + '/20，總分 ' + s.score;\n      } else {\n        s.q = b3StroopQ(rng);\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'rhythm', title: '節奏敲擊', cat: '反應', icon: '🎵',\n    desc: '音符喺四條軌落下，喺判定線撳中佢。',\n    help: '音符落到最底綠色判定行時，撳對應軌道得分；漏咗會斷連擊，漏 10 個完局。',\n    autoTick: 350,\n    init(rng) {\n      return { score: 0, over: false, msg: '開始！跟住節奏撳！', notes: [], spawned: 0, total: 36, hits: 0, misses: 0, combo: 0 };\n    },\n    view(s) {\n      const cards = [];\n      for (let row = 0; row < 5; row++) {\n        for (let lane = 0; lane < 4; lane++) {\n          const has = s.notes.some(function (n) { return n.lane === lane && n.row === row; });\n          cards.push({\n            t: has ? '🎵' : (row === 4 ? '🟩' : '·'),\n            bg: has ? '#7e57c2' : (row === 4 ? '#c8e6c9' : '#eceff1'),\n            act: 'lane' + lane,\n            dim: !has && row < 4\n          });\n        }\n      }\n      return { type: 'cards', cards: cards, extra: '命中：' + s.hits + '　漏咗：' + s.misses + '/10　連擊：' + s.combo + '　音符：' + s.spawned + '/' + s.total };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'lane0', label: '軌一' }, { id: 'lane1', label: '軌二' },\n        { id: 'lane2', label: '軌三' }, { id: 'lane3', label: '軌四' },\n        { id: 'tick', label: '推進' }\n      ];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (/^lane[0-3]$/.test(a)) {\n        const lane = parseInt(a.slice(4), 10);\n        let best = -1;\n        s.notes.forEach(function (n, i) {\n          if (n.lane === lane && n.row >= 3 && (best < 0 || n.row > s.notes[best].row)) best = i;\n        });\n        if (best >= 0) {\n          const perfect = s.notes[best].row === 4;\n          s.notes.splice(best, 1);\n          s.hits++; s.combo++;\n          const gain = (perfect ? 100 : 50) + Math.min(s.combo, 10) * 5;\n          s.score += gain;\n          s.msg = (perfect ? '完美！' : '命中！') + '連擊 ' + s.combo + '，+' + gain;\n        } else {\n          s.combo = 0;\n          s.msg = '撳空咗，連擊斷咗';\n        }\n      } else if (a === 'tick') {\n        const kept = [];\n        s.notes.forEach(function (n) {\n          n.row++;\n          if (n.row > 4) {\n            s.misses++; s.combo = 0;\n            s.msg = '漏咗一個音符！（' + s.misses + '/10）';\n          } else kept.push(n);\n        });\n        s.notes = kept;\n        if (s.spawned < s.total && rng() < 0.7) {\n          const lane = b3ri(rng, 4);\n          if (!s.notes.some(function (n) { return n.lane === lane && n.row === 0; })) {\n            s.notes.push({ lane: lane, row: 0 });\n            s.spawned++;\n          }\n        }\n        if (s.misses >= 10) {\n          s.over = true;\n          s.msg = '漏咗 10 個音符，完局！得分 ' + s.score;\n        } else if (s.spawned >= s.total && s.notes.length === 0) {\n          s.over = true;\n          s.msg = '演奏完畢！命中 ' + s.hits + ' 個，總分 ' + s.score;\n        }\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'fishing', title: '釣魚時機', cat: '反應', icon: '🎣',\n    desc: '力度條來回擺動，停喺綠區就釣到魚。',\n    help: '力度條自動擺動，撳空白／收竿停低；停喺綠區範圍釣到魚，越近中心魚越大，共 10 次機會。',\n    autoTick: 120,\n    init(rng) {\n      const center = 0.35 + rng() * 0.4;\n      return {\n        score: 0, over: false, msg: '開始！睇準綠區收竿！',\n        power: 0, dir: 1, zoneLo: center - 0.09, zoneHi: center + 0.09,\n        tries: 0, caught: 0\n      };\n    },\n    view(s) {\n      const inZone = s.power >= s.zoneLo && s.power <= s.zoneHi;\n      return {\n        type: 'bars',\n        prompt: '綠區：' + Math.round(s.zoneLo * 100) + '% – ' + Math.round(s.zoneHi * 100) + '%，停喺入面就釣到魚！',\n        bars: [\n          { label: '力度', value: s.power, c: inZone ? '#43a047' : '#fb8c00' },\n          { label: '綠區下限', value: s.zoneLo, c: '#a5d6a7' },\n          { label: '綠區上限', value: s.zoneHi, c: '#2e7d32' }\n        ],\n        extra: '機會：' + s.tries + '/10　釣到：' + s.caught + ' 條'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [{ id: 'space', label: '🎣 收竿' }, { id: 'tick', label: '推進' }];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'tick') {\n        s.power += s.dir * 0.045;\n        if (s.power >= 1) { s.power = 1; s.dir = -1; }\n        if (s.power <= 0) { s.power = 0; s.dir = 1; }\n      } else if (a === 'space' || a === 'fire') {\n        s.tries++;\n        const center = (s.zoneLo + s.zoneHi) / 2;\n        const diff = Math.abs(s.power - center);\n        if (s.power >= s.zoneLo && s.power <= s.zoneHi) {\n          s.caught++;\n          let fish, gain;\n          if (diff < 0.03) { fish = '🐋 大魚'; gain = 300; }\n          else if (diff < 0.06) { fish = '🐟 中魚'; gain = 150; }\n          else { fish = '🐠 細魚'; gain = 80; }\n          s.score += gain;\n          s.msg = '釣到' + fish + '！+' + gain + '（第 ' + s.tries + '/10 次）';\n        } else {\n          s.msg = '走咗條魚…力度 ' + Math.round(s.power * 100) + '% 唔喺綠區（第 ' + s.tries + '/10 次）';\n        }\n        if (s.tries >= 10) {\n          s.over = true;\n          s.msg += '｜釣魚完結：釣到 ' + s.caught + ' 條，總分 ' + s.score;\n        } else {\n          const c = 0.3 + rng() * 0.45;\n          s.zoneLo = c - 0.09; s.zoneHi = c + 0.09;\n          s.power = 0; s.dir = 1;\n        }\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'tower-defense', title: '塔防', cat: '策略', icon: '🗼',\n    desc: '喺路徑旁建塔，擋住三波敵人進攻。',\n    help: '撳草地格花 30 金建塔，塔會自動攻擊射程內敵人；敵人行到右邊出口扣命，守住 3 波勝利。',\n    autoTick: 400,\n    init(rng) {\n      return {\n        score: 0, over: false, msg: '開始！撳草地建塔守住出口！',\n        cols: 8, rows: 6, money: 90, lives: 10, wave: 1,\n        path: [[0, 2], [1, 2], [2, 2], [3, 2], [3, 3], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4]],\n        towers: [], enemies: [], spawned: 0, total: 8, ticks: 0, kills: 0\n      };\n    },\n    view(s) {\n      const cells = [];\n      for (let y = 0; y < s.rows; y++) {\n        for (let x = 0; x < s.cols; x++) {\n          const onPath = s.path.some(function (p) { return p[0] === x && p[1] === y; });\n          const tower = s.towers.some(function (t) { return t.x === x && t.y === y; });\n          const enemy = s.enemies.some(function (e) {\n            const p = s.path[b3clamp(Math.round(e.pos), 0, s.path.length - 1)];\n            return p[0] === x && p[1] === y;\n          });\n          let t = '🌿', bg = '#a5d6a7';\n          if (onPath) { t = '🟫'; bg = '#d7ccc8'; }\n          if (x === 7 && y === 4) { t = '🏰'; bg = '#ffe082'; }\n          if (tower) { t = '🗼'; bg = '#90caf9'; }\n          if (enemy) { t = '👾'; bg = '#ef9a9a'; }\n          cells.push({ t: t, bg: bg, fg: '#000000', act: 'c' + (y * s.cols + x) });\n        }\n      }\n      return {\n        type: 'grid', cols: s.cols, rows: s.rows, cells: cells,\n        extra: '金錢：' + s.money + '　命：' + s.lives + '　波次：' + s.wave + '/3　敵人：' + s.spawned + '/' + s.total + '　擊殺：' + s.kills\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      const list = [{ id: 'tick', label: '推進' }];\n      if (s.money >= 30) {\n        for (let y = 0; y < s.rows; y++) {\n          for (let x = 0; x < s.cols; x++) {\n            const onPath = s.path.some(function (p) { return p[0] === x && p[1] === y; });\n            const has = s.towers.some(function (t) { return t.x === x && t.y === y; });\n            if (!onPath && !has) list.push({ id: 'c' + (y * s.cols + x), label: '建塔(' + (x + 1) + ',' + (y + 1) + ')' });\n          }\n        }\n      }\n      return list;\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (/^c\\d+$/.test(a)) {\n        const idx = parseInt(a.slice(1), 10);\n        const x = idx % s.cols, y = Math.floor(idx / s.cols);\n        const onPath = s.path.some(function (p) { return p[0] === x && p[1] === y; });\n        const has = s.towers.some(function (t) { return t.x === x && t.y === y; });\n        if (onPath) s.msg = '路徑上面唔可以建塔';\n        else if (has) s.msg = '呢格已經有塔';\n        else if (s.money < 30) s.msg = '金錢不足，建塔要 30 金';\n        else {\n          s.money -= 30;\n          s.towers.push({ x: x, y: y });\n          s.msg = '建咗一座塔！剩 ' + s.money + ' 金';\n        }\n        return s;\n      }\n      if (a !== 'tick') return s;\n      s.ticks++;\n      if (s.spawned < s.total && s.ticks % 3 === 1) {\n        s.enemies.push({ pos: 0, hp: 4 + s.wave * 2 });\n        s.spawned++;\n      }\n      s.towers.forEach(function (t) {\n        let target = null, bestDist = 2.3;\n        s.enemies.forEach(function (e) {\n          const p = s.path[b3clamp(Math.round(e.pos), 0, s.path.length - 1)];\n          const d = Math.sqrt((p[0] - t.x) * (p[0] - t.x) + (p[1] - t.y) * (p[1] - t.y));\n          if (d <= bestDist) { bestDist = d; target = e; }\n        });\n        if (target) target.hp -= 1;\n      });\n      const kept = [];\n      s.enemies.forEach(function (e) {\n        if (e.hp <= 0) {\n          s.kills++; s.money += 7; s.score += 50;\n          s.msg = '擊殺敵人！+50 分、+7 金';\n          return;\n        }\n        e.pos += 0.45;\n        if (e.pos >= s.path.length - 1) {\n          s.lives--;\n          s.msg = '敵人衝入城堡！剩 ' + s.lives + ' 條命';\n        } else kept.push(e);\n      });\n      s.enemies = kept;\n      if (s.lives <= 0) {\n        s.over = true;\n        s.msg = '城堡失守！擊殺 ' + s.kills + ' 個敵人，得分 ' + s.score;\n      } else if (s.spawned >= s.total && s.enemies.length === 0) {\n        if (s.wave >= 3) {\n          s.score += s.lives * 50;\n          s.over = true;\n          s.msg = '守住三波，勝利！總分 ' + s.score;\n        } else {\n          s.wave++;\n          s.spawned = 0;\n          s.total = 8 + (s.wave - 1) * 4;\n          s.money += 30;\n          s.msg = '第 ' + s.wave + ' 波嚟緊！獎勵 30 金，快啲補塔';\n        }\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'stack-tower', title: '疊塔', cat: '反應', icon: '🧱',\n    desc: '方塊左右移動，撳掣放低疊高座塔。',\n    help: '方塊自動左右移動，撳空白放低；只有重疊部分保留，完全偏晒就完，疊到 12 層勝利。',\n    autoTick: 120,\n    init(rng) {\n      return {\n        score: 0, over: false, msg: '開始！睇準時機放低方塊！',\n        blocks: [{ x: 190, w: 100 }],\n        moving: { x: 185, w: 100, dir: rng() < 0.5 ? -1 : 1 }\n      };\n    },\n    view(s) {\n      const offset = Math.max(0, (s.blocks.length - 9) * 24);\n      const items = [];\n      s.blocks.forEach(function (b, i) {\n        items.push({\n          x: b.x, y: 360 - i * 24 + offset, shape: 'rect', anchor: 'tl', w: b.w, h: 22,\n          c: ['#ef5350', '#ab47bc', '#5c6bc0', '#26a69a', '#9ccc65', '#ffca28'][i % 6], t: ''\n        });\n      });\n      if (!s.over) {\n        items.push({\n          x: s.moving.x, y: 360 - s.blocks.length * 24 + offset, shape: 'rect', anchor: 'tl',\n          w: s.moving.w, h: 22, c: '#78909c', t: ''\n        });\n      }\n      return { type: 'entities', w: 480, h: 400, bg: '#e3f2fd', items: items, extra: '層數：' + s.blocks.length + '/12　闊度：' + Math.round(s.moving.w) };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [{ id: 'space', label: '放低方塊' }, { id: 'tick', label: '推進' }];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'tick') {\n        const speed = 4 + s.blocks.length * 0.45;\n        s.moving.x += s.moving.dir * speed;\n        if (s.moving.x <= 0) { s.moving.x = 0; s.moving.dir = 1; }\n        if (s.moving.x + s.moving.w >= 480) { s.moving.x = 480 - s.moving.w; s.moving.dir = -1; }\n      } else if (a === 'space' || a === 'fire') {\n        const top = s.blocks[s.blocks.length - 1];\n        const lo = Math.max(s.moving.x, top.x);\n        const hi = Math.min(s.moving.x + s.moving.w, top.x + top.w);\n        const overlap = hi - lo;\n        if (overlap <= 2) {\n          s.over = true;\n          s.msg = '完全偏晒，座塔冧咗！疊到 ' + s.blocks.length + ' 層，得分 ' + s.score;\n          return s;\n        }\n        s.blocks.push({ x: lo, w: overlap });\n        const gain = 50 + Math.round(overlap);\n        s.score += gain;\n        if (s.blocks.length >= 12) {\n          s.over = true;\n          s.msg = '疊到 12 層，勝利！總分 ' + s.score;\n        } else {\n          s.msg = '疊到第 ' + s.blocks.length + ' 層！+' + gain;\n          s.moving = {\n            x: rng() < 0.5 ? 0 : 480 - overlap,\n            w: overlap,\n            dir: rng() < 0.5 ? -1 : 1\n          };\n          if (s.moving.x === 0) s.moving.dir = 1;\n          if (s.moving.x + s.moving.w >= 480) s.moving.dir = -1;\n        }\n      }\n      return s;\n    }\n  },\n  {\n    slug: 'pool-shot', title: '桌球瞄準', cat: '技巧', icon: '🎱',\n    desc: '調角度同力度，將六個波打入袋。',\n    help: '左右調角度、上下調力度，撳空白／開波擊球；12 桿內打入 6 個波得分，白波入袋扣分。',\n    init(rng) {\n      const spots = [[300, 160], [352, 108], [352, 212], [404, 78], [404, 160], [404, 242]];\n      const colors = ['#fdd835', '#1e88e5', '#e53935', '#8e24aa', '#fb8c00', '#43a047'];\n      return {\n        score: 0, over: false, msg: '開始！調好角度力度就開波！',\n        angle: 0, power: 3, shots: 0, pocketed: 0,\n        balls: [{ x: 110, y: 160, vx: 0, vy: 0, c: '#ffffff', cue: true, gone: false }].concat(\n          spots.map(function (p, i) {\n            return { x: p[0], y: p[1], vx: 0, vy: 0, c: colors[i], cue: false, gone: false };\n          })\n        )\n      };\n    },\n    view(s) {\n      const items = [];\n      [[24, 24], [240, 20], [456, 24], [24, 296], [240, 300], [456, 296]].forEach(function (p) {\n        items.push({ x: p[0], y: p[1], r: 15, shape: 'circle', c: '#212121', t: '' });\n      });\n      const cue = s.balls[0];\n      if (!s.over && !cue.gone) {\n        const rad = s.angle * Math.PI / 180;\n        for (let i = 1; i <= 5; i++) {\n          items.push({\n            x: cue.x + Math.cos(rad) * i * 22, y: cue.y + Math.sin(rad) * i * 22,\n            r: 3, shape: 'circle', c: '#ffffff', t: ''\n          });\n        }\n      }\n      s.balls.forEach(function (b) {\n        if (!b.gone) items.push({ x: b.x, y: b.y, r: 11, shape: 'circle', c: b.c, t: b.cue ? '⚪' : '🎱' });\n      });\n      return {\n        type: 'entities', w: 480, h: 320, bg: '#2e7d32', items: items,\n        extra: '角度：' + s.angle + '°　力度：' + s.power + '/5　桿數：' + s.shots + '/12　入袋：' + s.pocketed + '/6'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'left', label: '角度 -5°' }, { id: 'right', label: '角度 +5°' },\n        { id: 'up', label: '力度 +' }, { id: 'down', label: '力度 -' },\n        { id: 'fire', label: '🎱 開波' }\n      ];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'left') { s.angle -= 5; if (s.angle < -180) s.angle += 360; s.msg = '角度 ' + s.angle + '°'; return s; }\n      if (a === 'right') { s.angle += 5; if (s.angle > 180) s.angle -= 360; s.msg = '角度 ' + s.angle + '°'; return s; }\n      if (a === 'up') { s.power = b3clamp(s.power + 1, 1, 5); s.msg = '力度 ' + s.power + '/5'; return s; }\n      if (a === 'down') { s.power = b3clamp(s.power - 1, 1, 5); s.msg = '力度 ' + s.power + '/5'; return s; }\n      if (a !== 'fire' && a !== 'space') return s;\n      const cue = s.balls[0];\n      const rad = s.angle * Math.PI / 180;\n      const speed = 3 + s.power * 2.2;\n      cue.vx = Math.cos(rad) * speed;\n      cue.vy = Math.sin(rad) * speed;\n      s.shots++;\n      const pockets = [[24, 24], [240, 20], [456, 24], [24, 296], [240, 300], [456, 296]];\n      let gained = 0, scratch = false;\n      for (let step = 0; step < 700; step++) {\n        let moving = false;\n        s.balls.forEach(function (b) {\n          if (b.gone) return;\n          if (Math.abs(b.vx) > 0.04 || Math.abs(b.vy) > 0.04) moving = true;\n          b.x += b.vx; b.y += b.vy;\n          b.vx *= 0.986; b.vy *= 0.986;\n          pockets.forEach(function (p) {\n            const dx = b.x - p[0], dy = b.y - p[1];\n            if (!b.gone && dx * dx + dy * dy < 18 * 18) {\n              b.gone = true; b.vx = 0; b.vy = 0;\n              if (b.cue) scratch = true;\n              else { s.pocketed++; gained += 100; }\n            }\n          });\n          if (b.gone) return;\n          if (b.x < 31) { b.x = 31; b.vx = Math.abs(b.vx); }\n          if (b.x > 449) { b.x = 449; b.vx = -Math.abs(b.vx); }\n          if (b.y < 31) { b.y = 31; b.vy = Math.abs(b.vy); }\n          if (b.y > 289) { b.y = 289; b.vy = -Math.abs(b.vy); }\n        });\n        for (let i = 0; i < s.balls.length; i++) {\n          for (let j = i + 1; j < s.balls.length; j++) {\n            const b1 = s.balls[i], b2 = s.balls[j];\n            if (b1.gone || b2.gone) continue;\n            const dx = b2.x - b1.x, dy = b2.y - b1.y;\n            const d2 = dx * dx + dy * dy;\n            if (d2 > 0 && d2 < 22 * 22) {\n              const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;\n              const push = (22 - d) / 2;\n              b1.x -= nx * push; b1.y -= ny * push;\n              b2.x += nx * push; b2.y += ny * push;\n              const rel = (b1.vx - b2.vx) * nx + (b1.vy - b2.vy) * ny;\n              if (rel > 0) {\n                b1.vx -= rel * nx; b1.vy -= rel * ny;\n                b2.vx += rel * nx; b2.vy += rel * ny;\n              }\n            }\n          }\n        }\n        if (!moving) break;\n      }\n      s.balls.forEach(function (b) { b.vx = 0; b.vy = 0; });\n      s.score += gained;\n      if (scratch) {\n        s.score = Math.max(0, s.score - 50);\n        cue.gone = false; cue.x = 110; cue.y = 160;\n        s.msg = '白波入袋，扣 50 分！';\n      } else if (gained > 0) {\n        s.msg = '入袋！+' + gained + '（共入 ' + s.pocketed + '/6）';\n      } else {\n        s.msg = '未入袋，調下角度再試（第 ' + s.shots + '/12 桿）';\n      }\n      if (s.pocketed >= 6) {\n        s.score += (12 - s.shots) * 20;\n        s.over = true;\n        s.msg = '六個波全部入袋！用咗 ' + s.shots + ' 桿，總分 ' + s.score;\n      } else if (s.shots >= 12) {\n        s.over = true;\n        s.msg += '｜12 桿用完：入咗 ' + s.pocketed + '/6，總分 ' + s.score;\n      }\n      return s;\n    }\n  }\n);\n\n{\n  const b4clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));\n  const b4ri = (rng, n) => Math.floor(rng() * n);\n  const b4gauge = (v) => {\n    const n = Math.round(b4clamp(v, 0, 1) * 10);\n    return '█'.repeat(n) + '░'.repeat(10 - n);\n  };\n\n  // ---------- 1. 高爾夫推桿 ----------\n  const b4golfSetup = (s, rng) => {\n    s.ball = { x: 55, y: 90 + rng() * 140 };\n    s.cup = { x: 370 + rng() * 60, y: 60 + rng() * 200 };\n    const base = Math.atan2(s.cup.y - s.ball.y, s.cup.x - s.ball.x) * 180 / Math.PI;\n    s.deg = Math.round(base + (rng() - 0.5) * 24);\n    s.pow = 0.55;\n    s.holeStrokes = 0;\n  };\n  const golfPutt = {\n    slug: 'golf-putt', title: '高爾夫推桿', cat: '運動', icon: '⛳',\n    desc: '調校方向同力度，9 洞推桿入洞計分。',\n    help: '左右鍵調方向，上下鍵調力度，空白鍵推桿。太力會衝過洞口，入洞先計分。',\n    init(rng) {\n      const s = { score: 0, over: false, msg: '第 1 洞，瞄準旗杆推桿！', hole: 1, strokes: 0 };\n      b4golfSetup(s, rng);\n      return s;\n    },\n    view(s) {\n      const rad = s.deg * Math.PI / 180;\n      const items = [\n        { x: 120, y: 60, r: 34, t: '', c: '#e8d28a', shape: 'circle' },\n        { x: 300, y: 270, r: 40, t: '', c: '#57a75a', shape: 'circle' },\n        { x: s.cup.x, y: s.cup.y, r: 11, t: '', c: '#1c1c1c', shape: 'circle' },\n        { x: s.cup.x, y: s.cup.y - 22, r: 12, t: '🚩', shape: 'circle' }\n      ];\n      for (let i = 1; i <= 8; i++) {\n        items.push({\n          x: s.ball.x + Math.cos(rad) * s.pow * 320 * i / 8,\n          y: s.ball.y + Math.sin(rad) * s.pow * 320 * i / 8,\n          r: 3, t: '', c: '#ffffff', shape: 'circle'\n        });\n      }\n      items.push({ x: s.ball.x, y: s.ball.y, r: 8, t: '', c: '#ffffff', shape: 'circle' });\n      return {\n        type: 'entities', w: 480, h: 320, bg: '#3e8e4f', items,\n        extra: '第 ' + s.hole + '/9 洞｜本洞 ' + s.holeStrokes + ' 桿｜總桿 ' + s.strokes +\n          '｜方向 ' + s.deg + '°｜力度 ' + Math.round(s.pow * 100) + '% ' + b4gauge(s.pow)\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'left', label: '◀ 轉方向' }, { id: 'right', label: '轉方向 ▶' },\n        { id: 'up', label: '▲ 加力度' }, { id: 'down', label: '▼ 減力度' },\n        { id: 'fire', label: '推桿！' }\n      ];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'left') { s.deg -= 4; s.msg = '方向 ' + s.deg + '°'; }\n      else if (a === 'right') { s.deg += 4; s.msg = '方向 ' + s.deg + '°'; }\n      else if (a === 'up') { s.pow = b4clamp(Math.round((s.pow + 0.05) * 100) / 100, 0.1, 1); s.msg = '力度 ' + Math.round(s.pow * 100) + '%'; }\n      else if (a === 'down') { s.pow = b4clamp(Math.round((s.pow - 0.05) * 100) / 100, 0.1, 1); s.msg = '力度 ' + Math.round(s.pow * 100) + '%'; }\n      else if (a === 'fire') {\n        const rad = s.deg * Math.PI / 180;\n        let x = s.ball.x, y = s.ball.y;\n        let vx = Math.cos(rad) * s.pow * 14, vy = Math.sin(rad) * s.pow * 14;\n        let sunk = false;\n        for (let i = 0; i < 400; i++) {\n          x += vx; y += vy;\n          if (x < 12) { x = 12; vx = -vx * 0.7; }\n          if (x > 468) { x = 468; vx = -vx * 0.7; }\n          if (y < 12) { y = 12; vy = -vy * 0.7; }\n          if (y > 308) { y = 308; vy = -vy * 0.7; }\n          vx *= 0.96; vy *= 0.96;\n          const sp = Math.hypot(vx, vy);\n          if (Math.hypot(x - s.cup.x, y - s.cup.y) < 15 && sp < 6.5) { sunk = true; break; }\n          if (sp < 0.15) break;\n        }\n        s.holeStrokes++; s.strokes++;\n        if (sunk) {\n          const pts = Math.max(10, 110 - (s.holeStrokes - 1) * 25);\n          s.score += pts;\n          if (s.hole >= 9) {\n            s.over = true;\n            s.msg = '入洞！+' + pts + ' 分。9 洞打完，總桿 ' + s.strokes + '，總分 ' + s.score + '！';\n          } else {\n            s.hole++;\n            b4golfSetup(s, rng);\n            s.msg = '入洞！+' + pts + ' 分。去第 ' + s.hole + ' 洞。';\n          }\n        } else {\n          s.ball = { x: Math.round(x), y: Math.round(y) };\n          const d = Math.round(Math.hypot(x - s.cup.x, y - s.cup.y));\n          s.msg = '未入，離洞口約 ' + d + ' 步，再推！';\n        }\n      }\n      return s;\n    }\n  };\n\n  // ---------- 2. 保齡球 ----------\n  const b4pins = [];\n  [[0], [-1, 1], [-2, 0, 2], [-3, -1, 1, 3]].forEach((row, r) => {\n    row.forEach((off) => b4pins.push({ x: 240 + off * 26, y: 150 - r * 34 }));\n  });\n  const bowling = {\n    slug: 'bowling', title: '保齡球', cat: '運動', icon: '🎳',\n    desc: '定方向再定力度，10 格撞瓶計分。',\n    help: '瞄準會左右擺動，按空白定方向；力度條擺動時再按空白擲出。全中加獎分，補中都有獎。',\n    autoTick: 250,\n    init() {\n      return {\n        score: 0, over: false, msg: '第 1 格：等瞄準擺到啱位，按空白定方向！',\n        frame: 1, roll: 1, framePins: 0, standing: Array(10).fill(true),\n        phase: 'dir', dir: -1, dirStep: 0.2, pow: 0, powStep: 0.1, last: -1\n      };\n    },\n    view(s) {\n      const items = [\n        { x: 240, y: 160, w: 240, h: 320, t: '', c: '#d9b380', shape: 'rect' },\n        { x: 240, y: 160, w: 8, h: 320, t: '', c: '#c49a5e', shape: 'rect' }\n      ];\n      b4pins.forEach((p, i) => {\n        if (s.standing[i]) items.push({ x: p.x, y: p.y, r: 15, t: '🎳', shape: 'circle' });\n      });\n      items.push({ x: 240 + s.dir * 95, y: 288, r: 17, t: '🔵', shape: 'circle' });\n      const dirGauge = b4gauge((s.dir + 1) / 2);\n      return {\n        type: 'entities', w: 480, h: 320, bg: '#4a3b2a', items,\n        extra: '第 ' + s.frame + '/10 格 第 ' + s.roll + ' 擲｜方向 ' + dirGauge +\n          '｜力度 ' + b4gauge(s.phase === 'power' ? s.pow : 0) +\n          (s.last >= 0 ? '｜上一擲撞倒 ' + s.last + ' 瓶' : '')\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'space', label: s.phase === 'dir' ? '定方向' : '擲出！' },\n        { id: 'tick', label: '擺動' }\n      ];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'tick') {\n        if (s.phase === 'dir') {\n          s.dir = Math.round((s.dir + s.dirStep) * 100) / 100;\n          if (s.dir >= 1) { s.dir = 1; s.dirStep = -0.2; }\n          if (s.dir <= -1) { s.dir = -1; s.dirStep = 0.2; }\n        } else {\n          s.pow = Math.round((s.pow + s.powStep) * 100) / 100;\n          if (s.pow >= 1) { s.pow = 1; s.powStep = -0.1; }\n          if (s.pow <= 0) { s.pow = 0; s.powStep = 0.1; }\n        }\n      } else if (a === 'space') {\n        if (s.phase === 'dir') {\n          s.phase = 'power'; s.pow = 0; s.powStep = 0.1;\n          s.msg = '方向定好！等力度去到約八成，按空白擲出。';\n        } else {\n          let ballX = 240 + s.dir * 95;\n          if (s.pow > 0.95) ballX += (rng() - 0.5) * 70; // 太大力會飄\n          const reach = 18 + s.pow * 78;\n          let knocked = 0;\n          b4pins.forEach((p, i) => {\n            if (!s.standing[i]) return;\n            const dist = Math.abs(p.x - ballX);\n            const chance = b4clamp(1.15 - dist / reach, 0, 0.97);\n            if (rng() < chance) { s.standing[i] = false; knocked++; }\n          });\n          s.last = knocked;\n          s.score += knocked;\n          s.framePins += knocked;\n          const strike = s.roll === 1 && knocked === 10;\n          const spare = s.roll === 2 && s.framePins === 10;\n          if (strike) s.score += 10;\n          if (spare) s.score += 5;\n          if (s.roll === 1 && !strike) {\n            s.roll = 2; s.phase = 'dir'; s.dir = -1; s.dirStep = 0.2;\n            s.msg = '撞倒 ' + knocked + ' 瓶，仲有 ' + (10 - knocked) + ' 瓶，第二擲補中佢！';\n          } else {\n            const tag = strike ? '全中！獎 10 分。' : spare ? '補中！獎 5 分。' : '呢格共 ' + s.framePins + ' 瓶。';\n            if (s.frame >= 10) {\n              s.over = true;\n              s.msg = tag + '10 格打完，總分 ' + s.score + '！';\n            } else {\n              s.frame++; s.roll = 1; s.framePins = 0;\n              s.standing = Array(10).fill(true);\n              s.phase = 'dir'; s.dir = -1; s.dirStep = 0.2;\n              s.msg = tag + '去第 ' + s.frame + ' 格。';\n            }\n          }\n        }\n      }\n      return s;\n    }\n  };\n\n  // ---------- 3. 飛鏢 ----------\n  const darts = {\n    slug: 'darts', title: '飛鏢', cat: '運動', icon: '🎯',\n    desc: '準星不停移動，捉緊時機投 10 鏢計環分。',\n    help: '準星會自己郁，按空白投鏢。越近紅心分越高，紅心 50 分。',\n    autoTick: 200,\n    init(rng) {\n      return {\n        score: 0, over: false, msg: '準星移動中，睇準紅心按空白！',\n        cx: 150 + rng() * 180, cy: 90 + rng() * 140,\n        vx: rng() < 0.5 ? -7 : 7, vy: rng() < 0.5 ? -5 : 5,\n        thrown: 0, marks: [], last: -1\n      };\n    },\n    view(s) {\n      const items = [\n        { x: 240, y: 160, r: 128, t: '', c: '#222222', shape: 'circle' },\n        { x: 240, y: 160, r: 96, t: '', c: '#f2e3c6', shape: 'circle' },\n        { x: 240, y: 160, r: 66, t: '', c: '#c0392b', shape: 'circle' },\n        { x: 240, y: 160, r: 40, t: '', c: '#f2e3c6', shape: 'circle' },\n        { x: 240, y: 160, r: 16, t: '', c: '#c0392b', shape: 'circle' }\n      ];\n      s.marks.forEach((m) => items.push({ x: m.x, y: m.y, r: 9, t: '✖', c: '#1c1c1c', shape: 'circle' }));\n      if (!s.over) items.push({ x: s.cx, y: s.cy, r: 16, t: '⊕', c: '#1463d8', shape: 'circle' });\n      return {\n        type: 'entities', w: 480, h: 320, bg: '#5b4636', items,\n        extra: '已投 ' + s.thrown + '/10 鏢' + (s.last >= 0 ? '｜上一鏢 ' + s.last + ' 分' : '') +\n          '｜環分：紅心50・內環30・中環20・外環10・邊緣5'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [{ id: 'space', label: '投鏢！' }, { id: 'tick', label: '準星移動' }];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'tick') {\n        s.cx += s.vx; s.cy += s.vy;\n        if (s.cx < 90 || s.cx > 390) { s.vx = -s.vx; s.cx = b4clamp(s.cx, 90, 390); }\n        if (s.cy < 25 || s.cy > 295) { s.vy = -s.vy; s.cy = b4clamp(s.cy, 25, 295); }\n        s.vx = b4clamp(s.vx + (rng() - 0.5) * 1.6, -11, 11);\n        s.vy = b4clamp(s.vy + (rng() - 0.5) * 1.6, -9, 9);\n        if (Math.abs(s.vx) < 3) s.vx = s.vx < 0 ? -3 : 3;\n        if (Math.abs(s.vy) < 2) s.vy = s.vy < 0 ? -2 : 2;\n      } else if (a === 'space') {\n        const x = Math.round(s.cx + (rng() - 0.5) * 12);\n        const y = Math.round(s.cy + (rng() - 0.5) * 12);\n        const d = Math.hypot(x - 240, y - 160);\n        const pts = d <= 16 ? 50 : d <= 40 ? 30 : d <= 66 ? 20 : d <= 96 ? 10 : d <= 128 ? 5 : 0;\n        s.marks.push({ x, y });\n        s.thrown++; s.last = pts; s.score += pts;\n        if (s.thrown >= 10) {\n          s.over = true;\n          s.msg = '最後一鏢 ' + pts + ' 分。10 鏢投完，總分 ' + s.score + '！';\n        } else {\n          s.vx *= 1.06; s.vy *= 1.06;\n          s.msg = pts === 50 ? '正中紅心！50 分！' : '呢鏢 ' + pts + ' 分，繼續！';\n        }\n      }\n      return s;\n    }\n  };\n\n  // ---------- 4. 射箭 ----------\n  const archery = {\n    slug: 'archery', title: '射箭', cat: '運動', icon: '🏹',\n    desc: '睇風向調瞄準，10 箭射靶計環分。',\n    help: '方向鍵移動瞄準點，空白放箭。風會吹偏箭，記得預留偏差逆風瞄。',\n    init(rng) {\n      return {\n        score: 0, over: false, msg: '睇住風向，調好瞄準先放箭！',\n        tx: 240 + Math.round((rng() - 0.5) * 70), ty: 160 + Math.round((rng() - 0.5) * 70),\n        wind: b4ri(rng, 9) - 4, arrows: 0, marks: [], last: -1\n      };\n    },\n    view(s) {\n      const items = [\n        { x: 240, y: 160, r: 126, t: '', c: '#f5f5f5', shape: 'circle' },\n        { x: 240, y: 160, r: 102, t: '', c: '#2b2b2b', shape: 'circle' },\n        { x: 240, y: 160, r: 80, t: '', c: '#2e7fd9', shape: 'circle' },\n        { x: 240, y: 160, r: 58, t: '', c: '#d93b2e', shape: 'circle' },\n        { x: 240, y: 160, r: 36, t: '', c: '#f7c948', shape: 'circle' },\n        { x: 240, y: 160, r: 14, t: '', c: '#f7c948', shape: 'circle' }\n      ];\n      s.marks.forEach((m) => items.push({ x: m.x, y: m.y, r: 8, t: '➤', c: '#333333', shape: 'circle' }));\n      if (!s.over) items.push({ x: s.tx, y: s.ty, r: 15, t: '⊕', c: '#1463d8', shape: 'circle' });\n      const windTxt = s.wind === 0 ? '無風' : (s.wind > 0 ? '東風 ➡ ' : '西風 ⬅ ') + Math.abs(s.wind) + ' 級';\n      return {\n        type: 'entities', w: 480, h: 320, bg: '#a8d8f0', items,\n        extra: '第 ' + Math.min(s.arrows + 1, 10) + '/10 箭｜' + windTxt +\n          (s.last >= 0 ? '｜上一箭 ' + s.last + ' 分' : '') + '｜靶心 10 分，向外遞減'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'up', label: '▲ 瞄上' }, { id: 'down', label: '▼ 瞄下' },\n        { id: 'left', label: '◀ 瞄左' }, { id: 'right', label: '瞄右 ▶' },\n        { id: 'fire', label: '放箭！' }\n      ];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a === 'up') s.ty = b4clamp(s.ty - 9, 20, 300);\n      else if (a === 'down') s.ty = b4clamp(s.ty + 9, 20, 300);\n      else if (a === 'left') s.tx = b4clamp(s.tx - 9, 60, 420);\n      else if (a === 'right') s.tx = b4clamp(s.tx + 9, 60, 420);\n      else if (a === 'fire') {\n        const x = Math.round(s.tx + s.wind * 11 + (rng() - 0.5) * 14);\n        const y = Math.round(s.ty + (rng() - 0.5) * 14);\n        const d = Math.hypot(x - 240, y - 160);\n        const rings = [[14, 10], [36, 9], [58, 7], [80, 5], [102, 3], [126, 1]];\n        let pts = 0;\n        for (const [r, p] of rings) { if (d <= r) { pts = p; break; } }\n        s.marks.push({ x, y });\n        s.arrows++; s.last = pts; s.score += pts;\n        if (s.arrows >= 10) {\n          s.over = true;\n          s.msg = '最後一箭 ' + pts + ' 分。10 箭射完，總分 ' + s.score + ' / 100！';\n        } else {\n          s.wind = b4ri(rng, 9) - 4;\n          s.tx = 240 + Math.round((rng() - 0.5) * 70);\n          s.ty = 160 + Math.round((rng() - 0.5) * 70);\n          s.msg = pts >= 9 ? '靚箭！' + pts + ' 分！' : pts === 0 ? '脫靶！留意風向。' : '呢箭 ' + pts + ' 分。';\n        }\n      }\n      return s;\n    }\n  };\n\n  // ---------- 5. 十二碼 ----------\n  const b4zones = ['左上', '中上', '右上', '左下', '中下', '右下'];\n  const penalty = {\n    slug: 'penalty', title: '十二碼', cat: '運動', icon: '⚽',\n    desc: '揀射門位置鬥守門員，5 輪定勝負。',\n    help: '揀一個射門位置。守門員會撲向一邊，射角位有機會中柱，射中間就唔會中柱。',\n    init() {\n      return { score: 0, over: false, msg: '第一輪，揀位置射！', round: 1, goals: 0, last: '' };\n    },\n    view(s) {\n      return {\n        type: 'choices',\n        prompt: s.over\n          ? '全場完：入咗 ' + s.goals + ' / 5 球'\n          : '第 ' + s.round + '/5 輪｜已入 ' + s.goals + ' 球｜揀射門位置：',\n        options: b4zones.map((z, i) => ({ label: '🥅 ' + z, act: 'shoot-' + i })),\n        extra: s.last || '守門員企喺龍門前虎視眈眈……'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return b4zones.map((z, i) => ({ id: 'shoot-' + i, label: '射' + z }));\n    },\n    act(s, a, rng) {\n      if (s.over || !a.startsWith('shoot-')) return s;\n      const i = Number(a.slice(6));\n      if (!(i >= 0 && i < 6)) return s;\n      const keeper = b4ri(rng, 6);\n      const corner = i === 0 || i === 2 || i === 3 || i === 5;\n      let result;\n      if (corner && rng() < 0.12) result = '中柱彈出！射' + b4zones[i] + '太刁鑽喇。';\n      else if (keeper === i) result = '俾守門員撲出！佢正正撲向' + b4zones[keeper] + '。';\n      else {\n        s.goals++; s.score = s.goals;\n        result = '入球！射' + b4zones[i] + '，守門員撲咗去' + b4zones[keeper] + '。';\n      }\n      s.last = result;\n      if (s.round >= 5) {\n        s.over = true;\n        s.msg = result + ' 5 輪完，入咗 ' + s.goals + ' 球' +\n          (s.goals >= 4 ? '，神射手！' : s.goals >= 3 ? '，贏波！' : '，下次再努力。');\n      } else {\n        s.round++;\n        s.msg = result + ' 第 ' + s.round + ' 輪。';\n      }\n      return s;\n    }\n  };\n\n  // ---------- 6. 跳舞箭嘴 ----------\n  const b4dirs = [\n    { id: 'up', t: '⬆️' }, { id: 'down', t: '⬇️' },\n    { id: 'left', t: '⬅️' }, { id: 'right', t: '➡️' }\n  ];\n  const b4dirIcon = (id) => b4dirs.find((d) => d.id === id).t;\n  const danceArrows = {\n    slug: 'dance-arrows', title: '跳舞箭嘴', cat: '反應', icon: '💃',\n    desc: '箭嘴逐個落嚟，撳啱方向跟住節拍跳。',\n    help: '金色箭嘴係而家要撳嘅方向，用方向鍵跟住撳。遲過三拍會錯過，連擊有加分。',\n    autoTick: 400,\n    init(rng) {\n      const seq = [];\n      for (let i = 0; i < 30; i++) seq.push(b4dirs[b4ri(rng, 4)].id);\n      return {\n        score: 0, over: false, msg: '音樂起！撳金色箭嘴嘅方向！',\n        seq, idx: 0, combo: 0, maxCombo: 0, beat: 0, hits: 0, misses: 0\n      };\n    },\n    view(s) {\n      const cards = [];\n      if (s.over) cards.push({ t: '🏁', bg: '#f7c948' });\n      for (let i = s.idx; i < Math.min(s.idx + 8, s.seq.length); i++) {\n        cards.push({\n          t: b4dirIcon(s.seq[i]),\n          bg: i === s.idx ? '#f7c948' : '#eef2f7',\n          dim: i > s.idx + 3\n        });\n      }\n      return {\n        type: 'cards', cards,\n        extra: '進度 ' + s.idx + '/30｜連擊 x' + s.combo + '（最高 x' + s.maxCombo + '）｜命中 ' +\n          s.hits + '｜錯過 ' + s.misses + '｜節拍 ' + '●'.repeat(s.beat) + '○'.repeat(Math.max(0, 3 - s.beat))\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      return [\n        { id: 'up', label: '⬆️ 上' }, { id: 'down', label: '⬇️ 下' },\n        { id: 'left', label: '⬅️ 左' }, { id: 'right', label: '➡️ 右' },\n        { id: 'tick', label: '節拍' }\n      ];\n    },\n    act(s, a) {\n      if (s.over) return s;\n      const finish = () => {\n        if (s.idx >= s.seq.length) {\n          s.over = true;\n          s.msg = '跳完！命中 ' + s.hits + '/30，最高連擊 x' + s.maxCombo + '，總分 ' + s.score + '！';\n          return true;\n        }\n        return false;\n      };\n      if (a === 'tick') {\n        s.beat++;\n        if (s.beat >= 3) {\n          s.misses++; s.combo = 0; s.idx++; s.beat = 0;\n          if (!finish()) s.msg = '錯過咗一個箭嘴，跟返節拍！';\n        }\n      } else if (b4dirs.some((d) => d.id === a)) {\n        if (a === s.seq[s.idx]) {\n          s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);\n          s.hits++; s.idx++; s.beat = 0;\n          s.score += 10 + Math.min(s.combo, 10) * 2;\n          if (!finish()) s.msg = s.combo >= 5 ? '連擊 x' + s.combo + '，好勁！' : '啱！繼續！';\n        } else {\n          s.combo = 0; s.misses++;\n          s.score = Math.max(0, s.score - 5);\n          s.msg = '撳錯方向，連擊斷咗！';\n        }\n      }\n      return s;\n    }\n  };\n\n  // ---------- 7. 找不同 ----------\n  const b4pool = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍋', '🥝', '🍑', '🍒', '🥭'];\n  const b4spotSetup = (s, rng) => {\n    s.left = [];\n    for (let i = 0; i < 16; i++) s.left.push(b4pool[b4ri(rng, b4pool.length)]);\n    s.right = s.left.slice();\n    s.diffs = [];\n    while (s.diffs.length < 3) {\n      const i = b4ri(rng, 16);\n      if (!s.diffs.includes(i)) s.diffs.push(i);\n    }\n    s.diffs.forEach((i) => {\n      let e = b4pool[b4ri(rng, b4pool.length)];\n      while (e === s.left[i]) e = b4pool[b4ri(rng, b4pool.length)];\n      s.right[i] = e;\n    });\n    s.found = [];\n  };\n  const spotDifference = {\n    slug: 'spot-difference', title: '找不同', cat: '益智', icon: '🔍',\n    desc: '左右兩幅水果圖，搵出唔同嘅格仔過 5 關。',\n    help: '撳右邊圖入面同左邊唔同嘅格，每關有 3 處不同。撳錯扣分。',\n    init(rng) {\n      const s = { score: 0, over: false, msg: '第 1 關：右邊有 3 格同左邊唔同！', level: 1, mistakes: 0 };\n      b4spotSetup(s, rng);\n      return s;\n    },\n    view(s) {\n      const cells = [];\n      for (let r = 0; r < 4; r++) {\n        for (let c = 0; c < 4; c++) cells.push({ t: s.left[r * 4 + c], bg: '#fff8e6' });\n        cells.push({ t: '│', bg: '#8a8a8a', fg: '#ffffff' });\n        for (let c = 0; c < 4; c++) {\n          const i = r * 4 + c;\n          cells.push({\n            t: s.right[i],\n            bg: s.found.includes(i) ? '#9be15d' : '#e6f4ff',\n            act: 'cell-' + i\n          });\n        }\n      }\n      return {\n        type: 'grid', cols: 9, rows: 4, cells,\n        extra: '第 ' + s.level + '/5 關｜已搵到 ' + s.found.length + '/3｜撳錯 ' + s.mistakes + ' 次'\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      const out = [];\n      for (let i = 0; i < 16; i++) {\n        if (!s.found.includes(i)) out.push({ id: 'cell-' + i, label: '右圖第' + (i + 1) + '格' });\n      }\n      return out;\n    },\n    act(s, a, rng) {\n      if (s.over || !a.startsWith('cell-')) return s;\n      const i = Number(a.slice(5));\n      if (!(i >= 0 && i < 16) || s.found.includes(i)) return s;\n      if (s.diffs.includes(i)) {\n        s.found.push(i);\n        s.score += 100;\n        if (s.found.length >= 3) {\n          if (s.level >= 5) {\n            s.over = true;\n            s.msg = '搵齊晒！5 關全過，總分 ' + s.score + '，眼力一流！';\n          } else {\n            s.level++;\n            b4spotSetup(s, rng);\n            s.msg = '過關！第 ' + s.level + ' 關，又有 3 處不同。';\n          }\n        } else {\n          s.msg = '搵到一處！仲有 ' + (3 - s.found.length) + ' 處。';\n        }\n      } else {\n        s.mistakes++;\n        s.score = Math.max(0, s.score - 20);\n        s.msg = '呢格一樣㗎，扣 20 分，再睇清楚啲。';\n      }\n      return s;\n    }\n  };\n\n  // ---------- 8. 黑傑克 ----------\n  const b4deck = (rng) => {\n    const suits = ['♠', '♥', '♦', '♣'];\n    const ranks = [['A', 11], ['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7],\n      ['8', 8], ['9', 9], ['10', 10], ['J', 10], ['Q', 10], ['K', 10]];\n    const d = [];\n    suits.forEach((su) => ranks.forEach(([r, v]) => d.push({ t: su + r, v })));\n    for (let i = d.length - 1; i > 0; i--) {\n      const j = b4ri(rng, i + 1);\n      const tmp = d[i]; d[i] = d[j]; d[j] = tmp;\n    }\n    return d;\n  };\n  const b4hand = (cards) => {\n    let total = 0, aces = 0;\n    cards.forEach((c) => { total += c.v; if (c.v === 11) aces++; });\n    while (total > 21 && aces > 0) { total -= 10; aces--; }\n    return total;\n  };\n  const b4draw = (s, rng) => {\n    if (s.deck.length < 15) s.deck = b4deck(rng);\n    return s.deck.pop();\n  };\n  const b4settle = (s, text) => {\n    s.phase = 'done';\n    s.score = s.chips;\n    if (s.chips < 50) {\n      s.over = true;\n      s.msg = text + ' 籌碼唔夠再落注，遊戲結束，剩 ' + s.chips + ' 籌碼。';\n    } else {\n      s.msg = text + ' 而家有 ' + s.chips + ' 籌碼。';\n    }\n  };\n  const blackjack = {\n    slug: 'blackjack', title: '黑傑克', cat: '棋牌', icon: '🃏',\n    desc: '要牌定停牌鬥莊家，贏籌碼睇你膽識。',\n    help: '先落注派牌。要牌加一張，停牌同莊家比大細，雙倍落注只加一張。爆牌即輸，黑傑克賠倍半。',\n    init(rng) {\n      return {\n        score: 1000, over: false, msg: '有 1000 籌碼，揀落注金額開始！',\n        chips: 1000, bet: 0, round: 1, phase: 'bet',\n        player: [], dealer: [], deck: b4deck(rng)\n      };\n    },\n    view(s) {\n      const cards = [{ t: '莊家', bg: '#334155', fg: '#ffffff' }];\n      if (s.dealer.length === 0) cards.push({ t: '🂠', dim: true });\n      s.dealer.forEach((c, i) => {\n        if (i === 1 && s.phase === 'play') cards.push({ t: '🂠', dim: true });\n        else cards.push({ t: c.t, bg: '#ffffff' });\n      });\n      cards.push({ t: '你', bg: '#166534', fg: '#ffffff' });\n      if (s.player.length === 0) cards.push({ t: '🂠', dim: true });\n      s.player.forEach((c) => cards.push({ t: c.t, bg: '#ffffff' }));\n      const dealerTxt = s.dealer.length === 0 ? '—'\n        : s.phase === 'play' ? s.dealer[0].t + ' + 暗牌'\n        : String(b4hand(s.dealer));\n      return {\n        type: 'cards', cards,\n        extra: '第 ' + s.round + ' 局｜籌碼 ' + s.chips + '｜注額 ' + s.bet +\n          '｜你嘅點數 ' + (s.player.length ? b4hand(s.player) : '—') + '｜莊家 ' + dealerTxt\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      if (s.phase === 'bet') {\n        return [50, 100, 200].filter((b) => s.chips >= b)\n          .map((b) => ({ id: 'bet-' + b, label: '落注 ' + b }));\n      }\n      if (s.phase === 'play') {\n        const out = [{ id: 'hit', label: '要牌' }, { id: 'stand', label: '停牌' }];\n        if (s.player.length === 2 && s.chips >= s.bet) out.push({ id: 'double', label: '雙倍' });\n        return out;\n      }\n      return [{ id: 'next', label: '下一局' }];\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      const dealerPlay = () => {\n        while (b4hand(s.dealer) < 17) s.dealer.push(b4draw(s, rng));\n        const p = b4hand(s.player), d = b4hand(s.dealer);\n        if (d > 21) { s.chips += s.bet * 2; b4settle(s, '莊家爆牌（' + d + '），你贏 ' + s.bet + '！'); }\n        else if (p > d) { s.chips += s.bet * 2; b4settle(s, '你 ' + p + ' 對莊家 ' + d + '，贏 ' + s.bet + '！'); }\n        else if (p === d) { s.chips += s.bet; b4settle(s, '同點 ' + p + '，打和退注。'); }\n        else b4settle(s, '你 ' + p + ' 對莊家 ' + d + '，輸咗 ' + s.bet + '。');\n      };\n      if (a.startsWith('bet-') && s.phase === 'bet') {\n        const b = Number(a.slice(4));\n        if (!(b > 0) || s.chips < b) return s;\n        s.chips -= b; s.bet = b;\n        s.player = [b4draw(s, rng), b4draw(s, rng)];\n        s.dealer = [b4draw(s, rng), b4draw(s, rng)];\n        s.phase = 'play';\n        s.score = s.chips;\n        if (b4hand(s.player) === 21) {\n          if (b4hand(s.dealer) === 21) { s.chips += s.bet; b4settle(s, '雙方黑傑克，打和退注。'); }\n          else {\n            const win = Math.floor(s.bet * 2.5);\n            s.chips += win;\n            b4settle(s, '黑傑克！贏 ' + (win - s.bet) + ' 籌碼！');\n          }\n        } else {\n          s.msg = '你有 ' + b4hand(s.player) + ' 點，要牌定停牌？';\n        }\n      } else if (a === 'hit' && s.phase === 'play') {\n        s.player.push(b4draw(s, rng));\n        const p = b4hand(s.player);\n        if (p > 21) b4settle(s, '爆牌（' + p + '），輸咗 ' + s.bet + '。');\n        else if (p === 21) dealerPlay();\n        else s.msg = '而家 ' + p + ' 點，再要定停？';\n      } else if (a === 'stand' && s.phase === 'play') {\n        dealerPlay();\n      } else if (a === 'double' && s.phase === 'play' && s.player.length === 2 && s.chips >= s.bet) {\n        s.chips -= s.bet; s.bet *= 2;\n        s.player.push(b4draw(s, rng));\n        const p = b4hand(s.player);\n        if (p > 21) b4settle(s, '雙倍後爆牌（' + p + '），輸咗 ' + s.bet + '。');\n        else dealerPlay();\n      } else if (a === 'next' && s.phase === 'done') {\n        s.round++; s.phase = 'bet'; s.bet = 0; s.player = []; s.dealer = [];\n        s.msg = '第 ' + s.round + ' 局，揀落注金額。';\n      }\n      s.score = s.chips;\n      return s;\n    }\n  };\n\n  // ---------- 9. 骰子對決 ----------\n  const b4diceCats = ['一對', '兩對', '三條', '順子', '葫蘆', '五同'];\n  const b4diceScore = (cat, dice) => {\n    const count = [0, 0, 0, 0, 0, 0, 0];\n    dice.forEach((d) => count[d]++);\n    const groups = count.slice(1).filter((c) => c > 0).sort((x, y) => y - x);\n    const sum = dice.reduce((x, y) => x + y, 0);\n    if (cat === 0) { // 一對：最高一對嘅點數\n      for (let v = 6; v >= 1; v--) if (count[v] >= 2) return v * 2;\n      return 0;\n    }\n    if (cat === 1) { // 兩對\n      const pairs = [];\n      for (let v = 6; v >= 1; v--) if (count[v] >= 2) pairs.push(v);\n      return pairs.length >= 2 ? (pairs[0] + pairs[1]) * 2 : 0;\n    }\n    if (cat === 2) return groups[0] >= 3 ? sum : 0; // 三條\n    if (cat === 3) { // 順子\n      const set = new Set(dice);\n      const low = [1, 2, 3, 4, 5].every((v) => set.has(v));\n      const high = [2, 3, 4, 5, 6].every((v) => set.has(v));\n      return low || high ? 40 : 0;\n    }\n    if (cat === 4) return groups[0] === 3 && groups[1] === 2 ? 25 : 0; // 葫蘆\n    return groups[0] === 5 ? 50 : 0; // 五同\n  };\n  const b4rollDice = (rng) => Array.from({ length: 5 }, () => b4ri(rng, 6) + 1);\n  const diceDuel = {\n    slug: 'dice-duel', title: '骰子對決', cat: '棋牌', icon: '🎲',\n    desc: '保留骰子重擲湊組合，6 回合計分。',\n    help: '每回合可重擲兩次：撳骰子保留唔擲，之後揀一個組合類別計分，每類只可用一次。',\n    init(rng) {\n      return {\n        score: 0, over: false, msg: '第一回合：撳骰保留，再重擲湊組合！',\n        round: 1, dice: b4rollDice(rng), kept: [false, false, false, false, false],\n        rolls: 2, used: [false, false, false, false, false, false],\n        catScores: [0, 0, 0, 0, 0, 0]\n      };\n    },\n    view(s) {\n      const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];\n      const cards = s.dice.map((d, i) => ({\n        t: faces[d - 1] + (s.kept[i] ? '🔒' : ''),\n        bg: s.kept[i] ? '#9be15d' : '#ffffff',\n        act: 'toggle-' + i\n      }));\n      const catTxt = b4diceCats.map((name, i) =>\n        name + (s.used[i] ? '=' + s.catScores[i] : '(可得' + b4diceScore(i, s.dice) + ')')\n      ).join('｜');\n      return {\n        type: 'cards', cards,\n        extra: '第 ' + s.round + '/6 回合｜仲可重擲 ' + s.rolls + ' 次｜' + catTxt\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      const out = s.dice.map((d, i) => ({\n        id: 'toggle-' + i, label: (s.kept[i] ? '放開' : '保留') + '第' + (i + 1) + '粒(' + d + ')'\n      }));\n      if (s.rolls > 0) out.push({ id: 'roll', label: '重擲未保留' });\n      b4diceCats.forEach((name, i) => {\n        if (!s.used[i]) out.push({ id: 'score-' + i, label: '計分：' + name });\n      });\n      return out;\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a.startsWith('toggle-')) {\n        const i = Number(a.slice(7));\n        if (i >= 0 && i < 5) {\n          s.kept[i] = !s.kept[i];\n          s.msg = s.kept[i] ? '保留第 ' + (i + 1) + ' 粒（' + s.dice[i] + '）。' : '放開第 ' + (i + 1) + ' 粒。';\n        }\n      } else if (a === 'roll') {\n        if (s.rolls <= 0) { s.msg = '重擲次數用完，揀組合計分啦。'; return s; }\n        if (s.kept.every(Boolean)) { s.msg = '全部保留晒，放開啲先重擲到。'; return s; }\n        s.dice = s.dice.map((d, i) => (s.kept[i] ? d : b4ri(rng, 6) + 1));\n        s.rolls--;\n        s.msg = '重擲完，仲有 ' + s.rolls + ' 次機會。';\n      } else if (a.startsWith('score-')) {\n        const i = Number(a.slice(6));\n        if (!(i >= 0 && i < 6) || s.used[i]) return s;\n        const pts = b4diceScore(i, s.dice);\n        s.used[i] = true; s.catScores[i] = pts; s.score += pts;\n        if (s.round >= 6) {\n          s.over = true;\n          s.msg = '「' + b4diceCats[i] + '」得 ' + pts + ' 分。6 回合完，總分 ' + s.score + '！';\n        } else {\n          s.round++;\n          s.dice = b4rollDice(rng);\n          s.kept = [false, false, false, false, false];\n          s.rolls = 2;\n          s.msg = '「' + b4diceCats[i] + '」得 ' + pts + ' 分。第 ' + s.round + ' 回合，重新擲骰！';\n        }\n      }\n      return s;\n    }\n  };\n\n  // ---------- 10. 農場收割 ----------\n  const b4crops = [\n    { t: '🥕', name: '紅蘿蔔', sell: 32 }, { t: '🌽', name: '粟米', sell: 42 },\n    { t: '🍅', name: '番茄', sell: 52 }, { t: '🎃', name: '南瓜', sell: 65 }\n  ];\n  const b4tools = [\n    { id: 'plant', label: '🌰 播種($10)' }, { id: 'water', label: '💧 澆水' },\n    { id: 'harvest', label: '🧺 收割' }\n  ];\n  const farmHarvest = {\n    slug: 'farm-harvest', title: '農場收割', cat: '經營', icon: '🚜',\n    desc: '播種澆水等生長，收割賣錢儲到目標金額。',\n    help: '揀工具再撳田格：播種要 $10，澆咗水過一日先會生長，成熟就收割賣錢。40 日內儲夠 $300 勝出，唔澆水有機會枯死。',\n    init() {\n      return {\n        score: 60, over: false, msg: '有 $60，揀播種工具撳田格開始種嘢！',\n        money: 60, day: 1, tool: 'plant', target: 300, maxDay: 40,\n        plots: Array.from({ length: 16 }, () => ({ stage: -1, crop: 0, wet: false }))\n      };\n    },\n    view(s) {\n      const stageIcon = ['🫘', '🌱', '🌿'];\n      const cells = s.plots.map((p, i) => ({\n        t: p.stage < 0 ? '🟫' : p.stage >= 3 ? b4crops[p.crop].t : stageIcon[p.stage],\n        bg: p.stage >= 3 ? '#b7e4a8' : p.wet ? '#7fb3d5' : '#a9744f',\n        act: 'cell-' + i\n      }));\n      const toolName = b4tools.find((t) => t.id === s.tool).label;\n      return {\n        type: 'grid', cols: 4, rows: 4, cells,\n        extra: '第 ' + s.day + '/' + s.maxDay + ' 日｜金錢 $' + s.money + ' / 目標 $' + s.target +\n          '｜工具：' + toolName + '｜售價：' +\n          b4crops.map((c) => c.t + c.name + '$' + c.sell).join(' ')\n      };\n    },\n    actions(s) {\n      if (s.over) return [{ id: 'restart', label: '再玩一次' }];\n      const out = b4tools.map((t) => ({ id: 'tool-' + t.id, label: t.label }));\n      out.push({ id: 'tick', label: '🌅 過一日' });\n      for (let i = 0; i < 16; i++) out.push({ id: 'cell-' + i, label: '田格' + (i + 1) });\n      return out;\n    },\n    act(s, a, rng) {\n      if (s.over) return s;\n      if (a.startsWith('tool-')) {\n        const t = a.slice(5);\n        if (b4tools.some((x) => x.id === t)) {\n          s.tool = t;\n          s.msg = '揀咗' + b4tools.find((x) => x.id === t).label + '，撳田格使用。';\n        }\n      } else if (a.startsWith('cell-')) {\n        const i = Number(a.slice(5));\n        if (!(i >= 0 && i < 16)) return s;\n        const p = s.plots[i];\n        if (s.tool === 'plant') {\n          if (p.stage >= 0) s.msg = '呢格已經種咗嘢。';\n          else if (s.money < 10) s.msg = '唔夠錢買種子（要 $10）！';\n          else {\n            s.money -= 10;\n            p.stage = 0; p.crop = b4ri(rng, b4crops.length); p.wet = false;\n            s.msg = '種咗' + b4crops[p.crop].t + b4crops[p.crop].name + '，記得澆水！';\n          }\n        } else if (s.tool === 'water') {\n          if (p.stage < 0) s.msg = '呢格係空地，唔使澆水。';\n          else if (p.stage >= 3) s.msg = '已經成熟，快啲收割啦！';\n          else { p.wet = true; s.msg = '澆咗水，過一日就會生長。'; }\n        } else if (s.tool === 'harvest') {\n          if (p.stage >= 3) {\n            const gain = b4crops[p.crop].sell;\n            s.money += gain;\n            s.msg = '收割' + b4crops[p.crop].t + b4crops[p.crop].name + '，賣得 $' + gain + '！';\n            p.stage = -1; p.wet = false;\n            if (s.money >= s.target) {\n              s.over = true;\n              s.msg += ' 儲夠 $' + s.target + '，農場大豐收，你贏咗！';\n            }\n          } else if (p.stage >= 0) s.msg = '未成熟，澆水等佢大啲先。';\n          else s.msg = '呢格無嘢收割。';\n        }\n      } else if (a === 'tick') {\n        s.day++;\n        let wilted = 0;\n        s.plots.forEach((p) => {\n          if (p.stage >= 0 && p.stage < 3) {\n            if (p.wet) { p.stage++; p.wet = false; }\n            else if (rng() < 0.15) { p.stage = -1; wilted++; }\n          }\n        });\n        const mature = s.plots.filter((p) => p.stage >= 3).length;\n        if (s.day > s.maxDay) {\n          s.over = true;\n          s.msg = s.money >= s.target\n            ? '夠期喇，儲夠 $' + s.target + '，你贏咗！'\n            : '40 日夠期，只儲到 $' + s.money + '，未達 $' + s.target + ' 目標，下季再努力！';\n        } else {\n          s.msg = '第 ' + s.day + ' 日。' +\n            (wilted ? '有 ' + wilted + ' 棵無水枯死咗。' : '') +\n            (mature ? '有 ' + mature + ' 格成熟等收割！' : '記得澆水先會生長。');\n        }\n      }\n      s.score = s.money;\n      return s;\n    }\n  };\n\n  GAMES.push(golfPutt, bowling, darts, archery, penalty, danceArrows,\n    spotDifference, blackjack, diceDuel, farmHarvest);\n}\n\n(() => {\n  const ri = (rng, n) => Math.floor(rng() * n);\n  const safeRng = (rng) => (typeof rng === 'function' ? rng : () => 0.5);\n  const restart = () => [{ id: 'restart', label: '再玩一次' }];\n  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };\n  const shuffle = (arr, rng) => {\n    for (let i = arr.length - 1; i > 0; i--) {\n      const j = ri(rng, i + 1);\n      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;\n    }\n    return arr;\n  };\n\n  // ---------- 1. 泡泡消除 ----------\n  const BUB_COLS = 8, BUB_ROWS = 8;\n  const bubEmoji = ['🔴', '🔵', '🟢', '🟡'];\n  const bubBg = ['#ffd9d9', '#d9e8ff', '#d9f2d9', '#fff3c4'];\n  function bubGroup(s, start) {\n    const color = s.board[start];\n    if (color < 0) return [];\n    const seen = new Set([start]);\n    const stack = [start];\n    while (stack.length) {\n      const i = stack.pop();\n      const x = i % BUB_COLS, y = Math.floor(i / BUB_COLS);\n      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {\n        const nx = x + dx, ny = y + dy;\n        if (nx < 0 || ny < 0 || nx >= BUB_COLS || ny >= BUB_ROWS) continue;\n        const j = ny * BUB_COLS + nx;\n        if (!seen.has(j) && s.board[j] === color) { seen.add(j); stack.push(j); }\n      }\n    }\n    return [...seen];\n  }\n  function bubHasMove(s) {\n    for (let i = 0; i < s.board.length; i++) {\n      if (s.board[i] >= 0 && bubGroup(s, i).length >= 2) return true;\n    }\n    return false;\n  }\n\n  // ---------- 2. 三消 ----------\n  const M3 = 6;\n  const m3Emoji = ['🍎', '🍋', '🍇', '🍓', '🫐'];\n  const m3Bg = ['#ffe0e0', '#fff6c9', '#eadcff', '#ffd9e8', '#d9e6ff'];\n  function m3Gen(rng) {\n    const b = new Array(M3 * M3).fill(0);\n    for (let y = 0; y < M3; y++) for (let x = 0; x < M3; x++) {\n      let v;\n      do { v = ri(rng, m3Emoji.length); }\n      while ((x >= 2 && b[y * M3 + x - 1] === v && b[y * M3 + x - 2] === v) ||\n             (y >= 2 && b[(y - 1) * M3 + x] === v && b[(y - 2) * M3 + x] === v));\n      b[y * M3 + x] = v;\n    }\n    return b;\n  }\n  function m3Matches(b) {\n    const hit = new Set();\n    for (let y = 0; y < M3; y++) for (let x = 0; x < M3; x++) {\n      const v = b[y * M3 + x];\n      if (v < 0) continue;\n      if (x + 2 < M3 && b[y * M3 + x + 1] === v && b[y * M3 + x + 2] === v) {\n        hit.add(y * M3 + x); hit.add(y * M3 + x + 1); hit.add(y * M3 + x + 2);\n      }\n      if (y + 2 < M3 && b[(y + 1) * M3 + x] === v && b[(y + 2) * M3 + x] === v) {\n        hit.add(y * M3 + x); hit.add((y + 1) * M3 + x); hit.add((y + 2) * M3 + x);\n      }\n    }\n    return hit;\n  }\n  function m3Resolve(s, rng) {\n    let cascade = 1, total = 0;\n    for (;;) {\n      const hit = m3Matches(s.board);\n      if (!hit.size) break;\n      const gain = hit.size * 30 * cascade;\n      s.score += gain; total += hit.size;\n      hit.forEach((i) => { s.board[i] = -1; });\n      for (let x = 0; x < M3; x++) {\n        const keep = [];\n        for (let y = M3 - 1; y >= 0; y--) if (s.board[y * M3 + x] >= 0) keep.push(s.board[y * M3 + x]);\n        for (let y = M3 - 1, k = 0; y >= 0; y--, k++) {\n          s.board[y * M3 + x] = k < keep.length ? keep[k] : ri(rng, m3Emoji.length);\n        }\n      }\n      cascade++;\n    }\n    return total;\n  }\n  function m3HasMove(b) {\n    for (let y = 0; y < M3; y++) for (let x = 0; x < M3; x++) {\n      for (const [dx, dy] of [[1, 0], [0, 1]]) {\n        const nx = x + dx, ny = y + dy;\n        if (nx >= M3 || ny >= M3) continue;\n        const i = y * M3 + x, j = ny * M3 + nx;\n        const t = b[i]; b[i] = b[j]; b[j] = t;\n        const ok = m3Matches(b).size > 0;\n        const t2 = b[i]; b[i] = b[j]; b[j] = t2;\n        if (ok) return true;\n      }\n    }\n    return false;\n  }\n\n  // ---------- 3. 食鬼迷宮 ----------\n  const MAZE = [\n    '###############',\n    '#......#......#',\n    '#.####.#.####.#',\n    '#.#....#....#.#',\n    '#.#.##...##.#.#',\n    '#.....   .....#',\n    '#.#.##...##.#.#',\n    '#.#....#....#.#',\n    '#.####.#.####.#',\n    '#......#......#',\n    '###############',\n  ];\n  const PAC_W = 15, PAC_H = 11;\n  const pacWall = (x, y) => x < 0 || y < 0 || x >= PAC_W || y >= PAC_H || MAZE[y][x] === '#';\n  function pacReset(s) {\n    s.px = 7; s.py = 8; s.dir = '';\n    s.ghosts = [{ x: 6, y: 5 }, { x: 8, y: 5 }];\n    s.fright = 0;\n  }\n  function pacDie(s) {\n    s.lives--;\n    if (s.lives <= 0) { s.over = true; s.msg = '被鬼捉到，遊戲完！得分 ' + s.score; }\n    else { pacReset(s); s.invuln = 10; s.msg = '被鬼捉到！仲有 ' + s.lives + ' 條命'; }\n  }\n  function pacTouch(s) {\n    if (s.over) return;\n    for (const g of s.ghosts) {\n      if (g.x === s.px && g.y === s.py) {\n        if (s.fright > 0) {\n          s.score += 200; g.x = 7; g.y = 5;\n          s.msg = '食咗隻鬼！+200 分';\n        } else if (s.invuln <= 0) { pacDie(s); return; }\n      }\n    }\n  }\n\n  // ---------- 4. 青蛙過河 ----------\n  const FR_COLS = 11, FR_ROWS = 9;\n  const frLanes = [\n    { row: 1, dir: 1, period: 1, emoji: '🚗', starts: [-1, 3, 7] },\n    { row: 2, dir: -1, period: 2, emoji: '🚕', starts: [0, 4, 8] },\n    { row: 3, dir: 1, period: 2, emoji: '🚙', starts: [1, 5, 9] },\n    { row: 5, dir: -1, period: 1, emoji: '🚌', starts: [-1, 3, 7] },\n    { row: 6, dir: 1, period: 2, emoji: '🚚', starts: [0, 4, 8] },\n    { row: 7, dir: -1, period: 2, emoji: '🚗', starts: [-1, 2, 7] },\n  ];\n  function frCars() {\n    const cars = [];\n    for (const lane of frLanes) for (const x of lane.starts) {\n      cars.push({ x, row: lane.row, dir: lane.dir, period: lane.period, emoji: lane.emoji, len: 2 });\n    }\n    return cars;\n  }\n  function frHit(s) {\n    return s.cars.some((c) => c.row === s.fy && s.fx >= c.x && s.fx < c.x + c.len);\n  }\n  function frDie(s) {\n    s.lives--;\n    if (s.lives <= 0) { s.over = true; s.msg = '青蛙冇命啦，遊戲完！得分 ' + s.score; }\n    else { s.fx = 5; s.fy = 8; s.best = 8; s.msg = '撞車！仲有 ' + s.lives + ' 條命，重新出發'; }\n  }\n\n  GAMES.push(\n    {\n      slug: 'bubble-pop', title: '泡泡消除', cat: '益智', icon: '🫧',\n      desc: '撳同色連通嘅泡泡群一齊消除，20 步內清得幾多得幾多。',\n      help: '撳一粒泡泡，會消除同佢上下左右連通嘅同色泡泡（最少 2 粒）。消除越多分越高，上面嘅泡泡會跌落嚟，空咗嘅欄會向左靠。20 步用完或者冇得再消就完，清晒全版有額外獎分。',\n      init(rng) {\n        rng = safeRng(rng);\n        const board = Array.from({ length: BUB_COLS * BUB_ROWS }, () => ri(rng, bubEmoji.length));\n        const s = { board, moves: 20, cleared: 0, score: 0, over: false, msg: '開始！撳同色連通嘅泡泡消除佢哋' };\n        if (!bubHasMove(s)) { s.board[0] = 0; s.board[1] = 0; }\n        return s;\n      },\n      view(s) {\n        return {\n          type: 'grid', cols: BUB_COLS, rows: BUB_ROWS,\n          cells: s.board.map((v, i) => v < 0\n            ? { t: '', bg: '#f2f2f2' }\n            : { t: bubEmoji[v], bg: bubBg[v], act: 'c:' + i }),\n          extra: '剩餘步數：' + s.moves + '　已消除：' + s.cleared + ' 粒',\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        const acts = [];\n        const seen = new Set();\n        for (let i = 0; i < s.board.length; i++) {\n          if (s.board[i] < 0 || seen.has(i)) continue;\n          const g = bubGroup(s, i);\n          g.forEach((j) => seen.add(j));\n          if (g.length >= 2) acts.push({ id: 'c:' + i, label: '消第' + (Math.floor(i / BUB_COLS) + 1) + '行第' + (i % BUB_COLS + 1) + '格（' + g.length + '粒）' });\n        }\n        return acts.length ? acts : restart();\n      },\n      act(s, a, rng) {\n        if (s.over || typeof a !== 'string' || !a.startsWith('c:')) return s;\n        const i = parseInt(a.slice(2), 10);\n        if (!(i >= 0 && i < s.board.length)) return s;\n        const g = bubGroup(s, i);\n        if (g.length < 2) { s.msg = '呢粒泡泡孤零零，消唔到，揀過第二群啦'; return s; }\n        g.forEach((j) => { s.board[j] = -1; });\n        s.cleared += g.length;\n        s.moves--;\n        const gain = g.length * g.length * 10;\n        s.score += gain;\n        // 重力：每欄跌落\n        for (let x = 0; x < BUB_COLS; x++) {\n          const keep = [];\n          for (let y = BUB_ROWS - 1; y >= 0; y--) if (s.board[y * BUB_COLS + x] >= 0) keep.push(s.board[y * BUB_COLS + x]);\n          for (let y = BUB_ROWS - 1, k = 0; y >= 0; y--, k++) {\n            s.board[y * BUB_COLS + x] = k < keep.length ? keep[k] : -1;\n          }\n        }\n        // 空欄向左靠\n        const cols = [];\n        for (let x = 0; x < BUB_COLS; x++) {\n          const col = [];\n          for (let y = 0; y < BUB_ROWS; y++) col.push(s.board[y * BUB_COLS + x]);\n          if (col.some((v) => v >= 0)) cols.push(col);\n        }\n        while (cols.length < BUB_COLS) cols.push(new Array(BUB_ROWS).fill(-1));\n        for (let x = 0; x < BUB_COLS; x++) for (let y = 0; y < BUB_ROWS; y++) s.board[y * BUB_COLS + x] = cols[x][y];\n        const left = s.board.filter((v) => v >= 0).length;\n        if (left === 0) {\n          const bonus = s.moves * 100;\n          s.score += bonus; s.over = true;\n          s.msg = '清晒全版！獎分 +' + bonus + '，總分 ' + s.score;\n        } else if (s.moves <= 0) {\n          s.over = true; s.msg = '步數用完，仲剩 ' + left + ' 粒。總分 ' + s.score;\n        } else if (!bubHasMove(s)) {\n          s.over = true; s.msg = '冇同色泡泡連埋一齊啦，完局。總分 ' + s.score;\n        } else {\n          s.msg = '消除 ' + g.length + ' 粒，+' + gain + ' 分！仲有 ' + s.moves + ' 步';\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'match-three', title: '三消', cat: '益智', icon: '🍓',\n      desc: '交換相鄰生果，湊齊三粒或以上同款就消除，20 步鬥高分。',\n      help: '先撳一格生果，再撳隔籬上下左右其中一格交換。交換後有三粒或以上同款連成直線就會消除、跌落補充，連鎖消除分數倍增。交換完冇得消會自動換返，唔扣步數。20 步後完局。',\n      init(rng) {\n        rng = safeRng(rng);\n        let board = m3Gen(rng);\n        let guard = 0;\n        while (!m3HasMove(board) && guard++ < 50) board = m3Gen(rng);\n        return { board, steps: 20, sel: -1, score: 0, over: false, msg: '開始！撳一格，再撳隔籬一格交換' };\n      },\n      view(s) {\n        return {\n          type: 'grid', cols: M3, rows: M3,\n          cells: s.board.map((v, i) => ({\n            t: v >= 0 ? m3Emoji[v] : '', bg: i === s.sel ? '#ffe082' : (v >= 0 ? m3Bg[v] : '#f2f2f2'),\n            act: 'c:' + i,\n          })),\n          extra: '剩餘步數：' + s.steps + (s.sel >= 0 ? '　已選一格，撳隔籬交換' : ''),\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return s.board.map((v, i) => ({ id: 'c:' + i, label: '撳第' + (Math.floor(i / M3) + 1) + '行第' + (i % M3 + 1) + '格' }));\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        if (s.over || typeof a !== 'string' || !a.startsWith('c:')) return s;\n        const i = parseInt(a.slice(2), 10);\n        if (!(i >= 0 && i < s.board.length)) return s;\n        if (s.sel < 0) { s.sel = i; s.msg = '揀咗一格，撳隔籬一格交換'; return s; }\n        if (s.sel === i) { s.sel = -1; s.msg = '取消選擇'; return s; }\n        const sx = s.sel % M3, sy = Math.floor(s.sel / M3);\n        const x = i % M3, y = Math.floor(i / M3);\n        if (Math.abs(sx - x) + Math.abs(sy - y) !== 1) {\n          s.sel = i; s.msg = '要撳隔籬嗰格先交換到，重新揀咗呢格'; return s;\n        }\n        const t = s.board[s.sel]; s.board[s.sel] = s.board[i]; s.board[i] = t;\n        s.sel = -1;\n        if (!m3Matches(s.board).size) {\n          const t2 = s.board[i]; s.board[i] = s.board[sy * M3 + sx]; s.board[sy * M3 + sx] = t2;\n          s.msg = '交換完冇三粒連線，換返轉頭，唔扣步數';\n          return s;\n        }\n        s.steps--;\n        const before = s.score;\n        const n = m3Resolve(s, rng);\n        if (s.steps <= 0) {\n          s.over = true; s.msg = '20 步用完！總分 ' + s.score;\n        } else {\n          if (!m3HasMove(s.board)) {\n            let guard = 0;\n            do { s.board = m3Gen(rng); } while (!m3HasMove(s.board) && guard++ < 50);\n            s.msg = '消除 ' + n + ' 粒，+' + (s.score - before) + ' 分。冇得再行，自動換新版！';\n          } else {\n            s.msg = '消除 ' + n + ' 粒，+' + (s.score - before) + ' 分！仲有 ' + s.steps + ' 步';\n          }\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'pac-maze', title: '食鬼迷宮', cat: '動作', icon: '👻',\n      desc: '喺迷宮食晒啲豆，避開兩隻鬼，食力量豆仲可以反食佢哋。',\n      help: '用方向鍵揀方向，主角會一路行。食豆 +10 分，食四角嘅力量豆 +50 分，之後一段時間啲鬼會驚到走佬，捉到佢哋 +200 分。畀鬼捉到扣一條命（共 3 條），食晒所有豆就贏。',\n      autoTick: 240,\n      init(rng) {\n        const pellets = new Array(PAC_W * PAC_H).fill(0);\n        for (let y = 0; y < PAC_H; y++) for (let x = 0; x < PAC_W; x++) {\n          if (MAZE[y][x] === '.') pellets[y * PAC_W + x] = 1;\n        }\n        pellets[8 * PAC_W + 7] = 0; // 出生位\n        for (const [x, y] of [[1, 1], [13, 1], [1, 9], [13, 9]]) pellets[y * PAC_W + x] = 2;\n        const s = {\n          pellets, px: 7, py: 8, dir: '', ghosts: [{ x: 6, y: 5 }, { x: 8, y: 5 }],\n          lives: 3, fright: 0, invuln: 0, tickN: 0, score: 0, over: false,\n          msg: '開始！用方向鍵行，食晒啲豆啦',\n        };\n        s.left = pellets.filter((v) => v > 0).length;\n        return s;\n      },\n      view(s) {\n        const cells = [];\n        for (let y = 0; y < PAC_H; y++) for (let x = 0; x < PAC_W; x++) {\n          if (MAZE[y][x] === '#') { cells.push({ t: '', bg: '#26348a' }); continue; }\n          const p = s.pellets[y * PAC_W + x];\n          cells.push({\n            t: p === 2 ? '●' : p === 1 ? '·' : '', bg: '#111111',\n            fg: p === 2 ? '#ffd54f' : '#ffe9b0',\n          });\n        }\n        for (const g of s.ghosts) {\n          cells[g.y * PAC_W + g.x] = { t: s.fright > 0 ? '😱' : '👻', bg: s.fright > 0 ? '#1a237e' : '#111111' };\n        }\n        cells[s.py * PAC_W + s.px] = { t: s.invuln > 0 ? '✨' : '😋', bg: '#111111' };\n        return {\n          type: 'grid', cols: PAC_W, rows: PAC_H, cells,\n          extra: '命：' + '❤️'.repeat(Math.max(0, s.lives)) + '　剩豆：' + s.left +\n            (s.fright > 0 ? '　力量時間剩 ' + s.fright : ''),\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return [\n          { id: 'up', label: '上' }, { id: 'down', label: '下' },\n          { id: 'left', label: '左' }, { id: 'right', label: '右' },\n          { id: 'tick', label: '推進' },\n        ];\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        if (s.over) return s;\n        if (dirs[a]) { s.dir = a; return s; }\n        if (a !== 'tick') return s;\n        s.tickN++;\n        if (s.invuln > 0) s.invuln--;\n        if (s.fright > 0) s.fright--;\n        // 主角移動\n        if (s.dir && dirs[s.dir]) {\n          const [dx, dy] = dirs[s.dir];\n          const nx = s.px + dx, ny = s.py + dy;\n          if (!pacWall(nx, ny)) {\n            s.px = nx; s.py = ny;\n            const i = ny * PAC_W + nx;\n            if (s.pellets[i] === 1) { s.pellets[i] = 0; s.left--; s.score += 10; }\n            else if (s.pellets[i] === 2) {\n              s.pellets[i] = 0; s.left--; s.score += 50; s.fright = 24;\n              s.msg = '食咗力量豆！啲鬼驚啦，快啲反食佢哋';\n            }\n            if (s.left <= 0) {\n              s.score += s.lives * 200; s.over = true;\n              s.msg = '食晒所有豆，贏啦！總分 ' + s.score;\n              return s;\n            }\n          }\n        }\n        pacTouch(s);\n        if (s.over) return s;\n        // 鬼隔一格先行一步\n        if (s.tickN % 2 === 0) {\n          for (const g of s.ghosts) {\n            const opts = Object.values(dirs)\n              .map(([dx, dy]) => ({ x: g.x + dx, y: g.y + dy }))\n              .filter((p) => !pacWall(p.x, p.y));\n            if (!opts.length) continue;\n            let pick;\n            if (s.fright > 0) {\n              opts.sort((p, q) => (Math.abs(q.x - s.px) + Math.abs(q.y - s.py)) - (Math.abs(p.x - s.px) + Math.abs(p.y - s.py)));\n              pick = opts[0];\n            } else if (rng() < 0.25) {\n              pick = opts[ri(rng, opts.length)];\n            } else {\n              opts.sort((p, q) => (Math.abs(p.x - s.px) + Math.abs(p.y - s.py)) - (Math.abs(q.x - s.px) + Math.abs(q.y - s.py)));\n              pick = opts[0];\n            }\n            g.x = pick.x; g.y = pick.y;\n          }\n          pacTouch(s);\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'frogger', title: '青蛙過河', cat: '動作', icon: '🐸',\n      desc: '指揮青蛙避開車流跳過馬路，去到對岸得分，越過越快。',\n      help: '用方向鍵跳格，避開嚟緊嘅車。去到最頂嘅對岸 +500 分並升一級（車會越嚟越快），向前跳到新位置都有分。撞車扣一條命，共 3 條。',\n      autoTick: 300,\n      init(rng) {\n        return {\n          fx: 5, fy: 8, best: 8, cars: frCars(), lives: 3, level: 1, tickN: 0,\n          score: 0, over: false, msg: '開始！跳過馬路去對岸啦',\n        };\n      },\n      view(s) {\n        const cells = [];\n        for (let y = 0; y < FR_ROWS; y++) for (let x = 0; x < FR_COLS; x++) {\n          let bg = '#3a3a3a', t = '';\n          if (y === 0) { bg = '#7ec850'; t = x % 3 === 0 ? '🌿' : ''; }\n          else if (y === 4) { bg = '#a5d68a'; }\n          else if (y === 8) { bg = '#cfe8b8'; }\n          else if (x % 2 === 0) { t = '·'; }\n          cells.push({ t, bg, fg: '#888888' });\n        }\n        for (const c of s.cars) {\n          for (let k = 0; k < c.len; k++) {\n            const x = c.x + k;\n            if (x < 0 || x >= FR_COLS) continue;\n            cells[c.row * FR_COLS + x] = { t: k === 0 ? c.emoji : '▬', bg: '#5a3a3a', fg: '#ffb74d' };\n          }\n        }\n        cells[s.fy * FR_COLS + s.fx] = { t: '🐸', bg: s.fy === 0 || s.fy === 4 || s.fy === 8 ? '#7ec850' : '#3a3a3a' };\n        return {\n          type: 'grid', cols: FR_COLS, rows: FR_ROWS, cells,\n          extra: '第 ' + s.level + ' 級　命：' + '❤️'.repeat(Math.max(0, s.lives)),\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return [\n          { id: 'up', label: '上跳' }, { id: 'down', label: '下跳' },\n          { id: 'left', label: '左跳' }, { id: 'right', label: '右跳' },\n          { id: 'tick', label: '推進' },\n        ];\n      },\n      act(s, a, rng) {\n        if (s.over) return s;\n        if (dirs[a]) {\n          const [dx, dy] = dirs[a];\n          s.fx = Math.max(0, Math.min(FR_COLS - 1, s.fx + dx));\n          s.fy = Math.max(0, Math.min(FR_ROWS - 1, s.fy + dy));\n          if (s.fy === 0) {\n            s.score += 500; s.level++;\n            s.fx = 5; s.fy = 8; s.best = 8;\n            s.msg = '過到河啦！+500 分，升上第 ' + s.level + ' 級，車會快啲';\n            return s;\n          }\n          if (s.fy < s.best) { s.score += 10; s.best = s.fy; }\n          if (frHit(s)) frDie(s);\n          return s;\n        }\n        if (a !== 'tick') return s;\n        s.tickN++;\n        for (const c of s.cars) {\n          const period = s.level >= 3 ? 1 : c.period;\n          if (s.tickN % period !== 0) continue;\n          c.x += c.dir;\n          if (c.dir > 0 && c.x >= FR_COLS) c.x = -c.len;\n          if (c.dir < 0 && c.x + c.len <= 0) c.x = FR_COLS;\n        }\n        if (frHit(s)) frDie(s);\n        return s;\n      },\n    },\n\n    {\n      slug: 'bomber', title: '炸彈人', cat: '動作', icon: '💣',\n      desc: '放炸彈炸開磚牆搵出口，避開爆風同巡邏嘅怪物。',\n      help: '方向鍵移動，撳「放炸彈」（或空白鍵）放低炸彈，約兩秒後十字爆開，炸磚 +50 分、炸怪物 +200 分。出口藏喺其中一塊磚後面，炸出嚟之後行入去就贏。畀爆風或者怪物掂到扣一條命，共 3 條。',\n      autoTick: 250,\n      init(rng) {\n        rng = safeRng(rng);\n        const W = 11, H = 9;\n        const grid = new Array(W * H).fill(0); // 0空 1牆 2磚\n        const safe = new Set(['1,1', '2,1', '1,2', '9,7', '8,7', '9,6', '9,1', '8,1', '9,2']);\n        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {\n          if (x === 0 || y === 0 || x === W - 1 || y === H - 1 || (x % 2 === 0 && y % 2 === 0)) {\n            grid[y * W + x] = 1;\n          } else if (!safe.has(x + ',' + y) && rng() < 0.45) {\n            grid[y * W + x] = 2;\n          }\n        }\n        const bricks = [];\n        grid.forEach((v, i) => { if (v === 2) bricks.push(i); });\n        let exit;\n        if (bricks.length) exit = bricks[ri(rng, bricks.length)];\n        else { grid[1 * W + 5] = 2; exit = 1 * W + 5; }\n        return {\n          grid, exit, exitOpen: false, px: 1, py: 1,\n          enemies: [{ x: 9, y: 7 }, { x: 9, y: 1 }],\n          bombs: [], flames: [], lives: 3, invuln: 0, tickN: 0,\n          score: 0, over: false, msg: '開始！炸開磚牆搵出口啦',\n        };\n      },\n      view(s) {\n        const W = 11, H = 9;\n        const cells = s.grid.map((v, i) => {\n          if (v === 1) return { t: '⬛', bg: '#455a64' };\n          if (v === 2) return { t: '🧱', bg: '#8d6e63' };\n          if (i === s.exit && s.exitOpen) return { t: '🚪', bg: '#fff9c4' };\n          return { t: '', bg: '#c8e6c9' };\n        });\n        for (const f of s.flames) cells[f.y * W + f.x] = { t: '🔥', bg: '#ffccbc' };\n        for (const b of s.bombs) cells[b.y * W + b.x] = { t: '💣', bg: '#c8e6c9' };\n        for (const e of s.enemies) cells[e.y * W + e.x] = { t: '👾', bg: '#c8e6c9' };\n        cells[s.py * W + s.px] = { t: s.invuln > 0 ? '✨' : '🥷', bg: '#c8e6c9' };\n        return {\n          type: 'grid', cols: W, rows: H, cells,\n          extra: '命：' + '❤️'.repeat(Math.max(0, s.lives)) + '　怪物剩：' + s.enemies.length +\n            (s.exitOpen ? '　出口出現咗，快啲行入去！' : '　出口未搵到'),\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return [\n          { id: 'up', label: '上' }, { id: 'down', label: '下' },\n          { id: 'left', label: '左' }, { id: 'right', label: '右' },\n          { id: 'fire', label: '放炸彈' }, { id: 'tick', label: '推進' },\n        ];\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        const W = 11, H = 9;\n        if (s.over) return s;\n        const die = () => {\n          if (s.invuln > 0 || s.over) return;\n          s.lives--;\n          if (s.lives <= 0) { s.over = true; s.msg = '冇命啦，遊戲完！得分 ' + s.score; }\n          else {\n            s.px = 1; s.py = 1; s.bombs = []; s.flames = []; s.invuln = 12;\n            s.enemies = [{ x: 9, y: 7 }, { x: 9, y: 1 }].filter((e) => s.grid[e.y * W + e.x] === 0);\n            s.msg = '中招！仲有 ' + s.lives + ' 條命，返去起點';\n          }\n        };\n        const checkDanger = () => {\n          if (s.flames.some((f) => f.x === s.px && f.y === s.py)) { die(); return; }\n          if (s.enemies.some((e) => e.x === s.px && e.y === s.py)) die();\n        };\n        if (dirs[a]) {\n          const [dx, dy] = dirs[a];\n          const nx = s.px + dx, ny = s.py + dy;\n          if (nx >= 0 && ny >= 0 && nx < W && ny < H && s.grid[ny * W + nx] === 0 &&\n              !s.bombs.some((b) => b.x === nx && b.y === ny)) {\n            s.px = nx; s.py = ny;\n            if (s.exitOpen && ny * W + nx === s.exit) {\n              s.score += 1000; s.over = true;\n              s.msg = '行入出口，贏啦！總分 ' + s.score;\n              return s;\n            }\n            checkDanger();\n          }\n          return s;\n        }\n        if (a === 'fire' || a === 'space') {\n          if (s.bombs.length < 2 && !s.bombs.some((b) => b.x === s.px && b.y === s.py)) {\n            s.bombs.push({ x: s.px, y: s.py, timer: 8 });\n            s.msg = '放咗炸彈，快啲走開！';\n          }\n          return s;\n        }\n        if (a !== 'tick') return s;\n        s.tickN++;\n        if (s.invuln > 0) s.invuln--;\n        s.flames = s.flames.filter((f) => --f.timer > 0);\n        // 炸彈倒數同爆炸（可連鎖）\n        for (const b of s.bombs) b.timer--;\n        let exploded = true;\n        while (exploded) {\n          exploded = false;\n          const ready = s.bombs.filter((b) => b.timer <= 0);\n          if (!ready.length) break;\n          exploded = true;\n          s.bombs = s.bombs.filter((b) => b.timer > 0);\n          for (const b of ready) {\n            const blast = [{ x: b.x, y: b.y }];\n            for (const [dx, dy] of Object.values(dirs)) {\n              for (let step = 1; step <= 2; step++) {\n                const x = b.x + dx * step, y = b.y + dy * step;\n                if (x < 0 || y < 0 || x >= W || y >= H) break;\n                const v = s.grid[y * W + x];\n                if (v === 1) break;\n                blast.push({ x, y });\n                if (v === 2) {\n                  s.grid[y * W + x] = 0; s.score += 50;\n                  if (y * W + x === s.exit && !s.exitOpen) {\n                    s.exitOpen = true; s.msg = '出口炸出嚟啦！快啲行入去';\n                  }\n                  break;\n                }\n              }\n            }\n            for (const p of blast) {\n              if (!s.flames.some((f) => f.x === p.x && f.y === p.y)) {\n                s.flames.push({ x: p.x, y: p.y, timer: 3 });\n              }\n              for (const ob of s.bombs) if (ob.x === p.x && ob.y === p.y) ob.timer = 0;\n            }\n          }\n        }\n        // 爆風殺怪物\n        const beforeE = s.enemies.length;\n        s.enemies = s.enemies.filter((e) => !s.flames.some((f) => f.x === e.x && f.y === e.y));\n        if (s.enemies.length < beforeE) {\n          s.score += 200 * (beforeE - s.enemies.length);\n          s.msg = '炸死怪物！+200 分';\n        }\n        checkDanger();\n        if (s.over) return s;\n        // 怪物隔一格行一步，傾向行近主角\n        if (s.tickN % 2 === 0) {\n          for (const e of s.enemies) {\n            const opts = Object.values(dirs)\n              .map(([dx, dy]) => ({ x: e.x + dx, y: e.y + dy }))\n              .filter((p) => p.x >= 0 && p.y >= 0 && p.x < W && p.y < H &&\n                s.grid[p.y * W + p.x] === 0 &&\n                !s.bombs.some((b) => b.x === p.x && b.y === p.y) &&\n                !s.flames.some((f) => f.x === p.x && f.y === p.y));\n            if (!opts.length) continue;\n            shuffle(opts, rng);\n            opts.sort((p, q) => (Math.abs(p.x - s.px) + Math.abs(p.y - s.py)) - (Math.abs(q.x - s.px) + Math.abs(q.y - s.py)));\n            const pick = rng() < 0.7 ? opts[0] : opts[ri(rng, opts.length)];\n            e.x = pick.x; e.y = pick.y;\n          }\n          checkDanger();\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'link-match', title: '連連看', cat: '益智', icon: '🍒',\n      desc: '撳兩隻相同生果，連線唔超過兩個拐彎就可以消除，清晒就贏。',\n      help: '撳兩隻相同嘅生果，如果佢哋之間可以用一條唔超過兩個拐彎嘅線連埋（可以繞出邊框外），就會消除 +100 分。撳錯扣 10 分，撳「提示」扣 30 分幫你搵一對。清晒全版就贏，冇得連嗰陣會自動洗牌。',\n      init(rng) {\n        rng = safeRng(rng);\n        const icons = ['🍎', '🍐', '🍊', '🍋', '🍇', '🍓', '🫐', '🍑', '🥭', '🍍', '🥝', '🍒', '🥥', '🍈', '🍌'];\n        let board = shuffle(icons.concat(icons), rng);\n        const s = {\n          board, sel: -1, hint: [], left: 15, mistakes: 0,\n          score: 0, over: false, msg: '開始！搵兩隻相同生果連埋佢哋',\n        };\n        let guard = 0;\n        while (!linkFindPair(s) && guard++ < 100) s.board = shuffle(s.board, rng);\n        return s;\n      },\n      view(s) {\n        return {\n          type: 'grid', cols: 6, rows: 5,\n          cells: s.board.map((v, i) => v\n            ? { t: v, bg: i === s.sel ? '#ffe082' : (s.hint.includes(i) ? '#c8e6c9' : '#fff8e1'), act: 'c:' + i }\n            : { t: '', bg: '#f2f2f2' }),\n          extra: '剩餘：' + s.left + ' 對　撳錯：' + s.mistakes + ' 次',\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        const acts = [];\n        s.board.forEach((v, i) => {\n          if (v) acts.push({ id: 'c:' + i, label: '撳第' + (Math.floor(i / 6) + 1) + '行第' + (i % 6 + 1) + '格' + v });\n        });\n        acts.push({ id: 'hint', label: '提示（-30分）' });\n        return acts;\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        if (s.over) return s;\n        if (a === 'hint') {\n          const p = linkFindPair(s);\n          if (p) {\n            s.hint = p; s.score = Math.max(0, s.score - 30);\n            s.msg = '綠色嗰兩隻可以連埋，扣 30 分';\n          } else s.msg = '暫時冇得連，試下其他組合';\n          return s;\n        }\n        if (typeof a !== 'string' || !a.startsWith('c:')) return s;\n        const i = parseInt(a.slice(2), 10);\n        if (!(i >= 0 && i < s.board.length) || !s.board[i]) return s;\n        if (s.sel < 0) { s.sel = i; s.hint = []; s.msg = '揀咗 ' + s.board[i] + '，再撳多隻相同嘅'; return s; }\n        if (s.sel === i) { s.sel = -1; s.msg = '取消選擇'; return s; }\n        const first = s.sel;\n        if (s.board[first] !== s.board[i]) {\n          s.mistakes++; s.score = Math.max(0, s.score - 10);\n          s.sel = i; s.msg = '兩隻唔同款，扣 10 分。重新揀咗呢隻';\n          return s;\n        }\n        if (!linkPath(s, first, i)) {\n          s.mistakes++; s.score = Math.max(0, s.score - 10);\n          s.sel = i; s.msg = '連線要拐多過兩個彎，連唔到，扣 10 分';\n          return s;\n        }\n        s.board[first] = ''; s.board[i] = '';\n        s.sel = -1; s.hint = []; s.left--; s.score += 100;\n        if (s.left <= 0) {\n          s.over = true; s.msg = '清晒全版，贏啦！總分 ' + s.score;\n        } else if (!linkFindPair(s)) {\n          const rest = s.board.filter(Boolean);\n          let guard = 0;\n          do {\n            shuffle(rest, rng);\n            let k = 0;\n            s.board = s.board.map((v) => (v ? rest[k++] : ''));\n          } while (!linkFindPair(s) && guard++ < 100);\n          s.msg = '消除一對 +100 分。冇得再連，自動洗牌！';\n        } else {\n          s.msg = '消除一對 +100 分！仲剩 ' + s.left + ' 對';\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'sliding-puzzle', title: '數字滑動拼圖', cat: '益智', icon: '🔢',\n      desc: '將 1 至 15 嘅數字滑入空格，排返順序就贏，步數越少分越高。',\n      help: '撳空格隔籬嘅數字，佢就會滑入空格。將數字由左至右、由上至下排成 1 至 15，空格留喺右下角就完成。排啱嘅數字有分，完成時步數越少獎分越多。',\n      init(rng) {\n        rng = safeRng(rng);\n        const board = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];\n        let blank = 15, prev = -1;\n        const slide = () => {\n          const x = blank % 4, y = Math.floor(blank / 4);\n          const opts = Object.values(dirs)\n            .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))\n            .filter((p) => p.x >= 0 && p.y >= 0 && p.x < 4 && p.y < 4)\n            .map((p) => p.y * 4 + p.x)\n            .filter((i) => i !== prev);\n          const pick = opts[ri(rng, opts.length)];\n          board[blank] = board[pick]; board[pick] = 0;\n          prev = blank; blank = pick;\n        };\n        for (let k = 0; k < 90; k++) slide();\n        let guard = 0;\n        while (board.every((v, i) => v === (i + 1) % 16) && guard++ < 20) slide();\n        const correct = board.filter((v, i) => v !== 0 && v === i + 1).length;\n        return {\n          board, moves: 0, score: correct * 50, over: false,\n          msg: '開始！撳空格隔籬嘅數字滑動佢哋',\n        };\n      },\n      view(s) {\n        return {\n          type: 'grid', cols: 4, rows: 4,\n          cells: s.board.map((v, i) => v === 0\n            ? { t: '', bg: '#bdbdbd' }\n            : { t: String(v), bg: v === i + 1 ? '#c8e6c9' : '#fff8e1', fg: '#333333', act: 'c:' + i }),\n          extra: '步數：' + s.moves + '　排啱：' + s.board.filter((v, i) => v !== 0 && v === i + 1).length + ' / 15',\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        const blank = s.board.indexOf(0);\n        const bx = blank % 4, by = Math.floor(blank / 4);\n        return Object.values(dirs)\n          .map(([dx, dy]) => ({ x: bx + dx, y: by + dy }))\n          .filter((p) => p.x >= 0 && p.y >= 0 && p.x < 4 && p.y < 4)\n          .map((p) => {\n            const i = p.y * 4 + p.x;\n            return { id: 'c:' + i, label: '移數字 ' + s.board[i] };\n          });\n      },\n      act(s, a, rng) {\n        if (s.over || typeof a !== 'string' || !a.startsWith('c:')) return s;\n        const i = parseInt(a.slice(2), 10);\n        if (!(i >= 0 && i < 16)) return s;\n        const blank = s.board.indexOf(0);\n        const dist = Math.abs(i % 4 - blank % 4) + Math.abs(Math.floor(i / 4) - Math.floor(blank / 4));\n        if (dist !== 1) { s.msg = '只有空格隔籬嘅數字先滑得郁'; return s; }\n        s.board[blank] = s.board[i]; s.board[i] = 0;\n        s.moves++;\n        const correct = s.board.filter((v, j) => v !== 0 && v === j + 1).length;\n        s.score = correct * 50;\n        if (s.board.every((v, j) => v === (j + 1) % 16)) {\n          const bonus = Math.max(100, 1000 - s.moves * 5);\n          s.score += bonus; s.over = true;\n          s.msg = '排好晒啦！用咗 ' + s.moves + ' 步，獎分 +' + bonus + '，總分 ' + s.score;\n        } else {\n          s.msg = '第 ' + s.moves + ' 步，排啱 ' + correct + ' 個數字';\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'typing', title: '打字挑戰', cat: '文字', icon: '⌨️',\n      desc: '睇住英文詞逐個字母揀啱下一個，20 個詞鬥準確同連擊。',\n      help: '畫面會顯示一個英文詞同已經打好嘅字母，喺四個選項入面撳啱下一個字母。撳啱 +20 分，連續撳啱有連擊加分，完成成個詞再 +50 分；撳錯扣 5 分並斷連擊。打完 20 個詞完局。',\n      init(rng) {\n        rng = safeRng(rng);\n        const queue = shuffle(typingWords.map((w, i) => i), rng).slice(0, 20);\n        const s = {\n          queue, round: 0, pos: 0, streak: 0, right: 0, wrong: 0, options: [],\n          score: 0, over: false, msg: '開始！揀啱下一個字母啦',\n        };\n        s.options = typingOptions(s, rng);\n        return s;\n      },\n      view(s) {\n        if (s.over) {\n          return {\n            type: 'choices',\n            prompt: '打完 20 個詞啦！撳啱 ' + s.right + ' 個字母，撳錯 ' + s.wrong + ' 次，總分 ' + s.score,\n            options: [{ label: '再玩一次', act: 'restart' }],\n          };\n        }\n        const [word, zh, emoji] = typingWords[s.queue[s.round]];\n        const typed = word.slice(0, s.pos).toUpperCase();\n        const blanks = '_'.repeat(word.length - s.pos);\n        return {\n          type: 'choices',\n          prompt: '第 ' + (s.round + 1) + ' / 20 詞　' + emoji + ' ' + zh + '：' +\n            word.toUpperCase().split('').join(' ') + '　已打：' + typed + blanks + '　下一個字母係？',\n          options: s.options.map((ch) => ({ label: ch.toUpperCase(), act: 'l:' + ch })),\n          extra: '連擊：' + s.streak + '　撳啱 ' + s.right + '　撳錯 ' + s.wrong,\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return s.options.map((ch) => ({ id: 'l:' + ch, label: '字母 ' + ch.toUpperCase() }));\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        if (s.over || typeof a !== 'string' || !a.startsWith('l:')) return s;\n        const ch = a.slice(2);\n        const [word, zh] = typingWords[s.queue[s.round]];\n        if (ch !== word[s.pos]) {\n          s.wrong++; s.streak = 0; s.score = Math.max(0, s.score - 5);\n          s.msg = '唔係呢個字母，扣 5 分，再睇清楚個詞啦';\n          return s;\n        }\n        s.right++; s.streak++; s.pos++;\n        s.score += 20 + Math.min(20, s.streak * 2);\n        if (s.pos < word.length) {\n          s.options = typingOptions(s, rng);\n          s.msg = '啱啦！連擊 ' + s.streak + '，繼續下一個字母';\n          return s;\n        }\n        s.score += 50;\n        s.round++; s.pos = 0;\n        if (s.round >= 20) {\n          s.over = true; s.options = [];\n          s.msg = '打完 20 個詞！撳啱 ' + s.right + ' 個字母，總分 ' + s.score;\n        } else {\n          s.options = typingOptions(s, rng);\n          s.msg = '完成「' + word.toUpperCase() + '」（' + zh + '）+50 分！下一個詞嚟啦';\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'reaction', title: '反應測試', cat: '反應', icon: '⚡',\n      desc: '等綠燈一著即刻撳，太早撳會犯規，5 回合計平均反應。',\n      help: '紅燈嗰陣忍住唔好撳，綠燈一著就即刻撳空白鍵或者「撳！」掣。太早撳當犯規，嗰回合以 1000 毫秒計。共 5 回合，反應越快分越高，最後會計平均時間。',\n      autoTick: 200,\n      init(rng) {\n        rng = safeRng(rng);\n        return {\n          phase: 'wait', timer: 5 + ri(rng, 10), elapsed: 0, round: 1,\n          times: [], fouls: 0, score: 0, over: false,\n          msg: '第 1 回合：紅燈，忍住……等綠燈先撳',\n        };\n      },\n      view(s) {\n        const conf = {\n          wait: { t: '🔴', c: '#e53935', label: '紅燈，唔好撳住' },\n          ready: { t: '🟢', c: '#43a047', label: '綠燈！快撳！' },\n          done: { t: '🏁', c: '#fdd835', label: '完成' },\n        }[s.phase] || { t: '🔴', c: '#e53935', label: '' };\n        const record = s.times.length\n          ? '紀錄：' + s.times.map((t) => t + '毫秒').join('、')\n          : '未有紀錄';\n        return {\n          type: 'entities', w: 480, h: 320, bg: '#263238',\n          items: [\n            { x: 240, y: 140, r: 72, t: conf.t, c: conf.c, shape: 'circle' },\n            { x: 240, y: 262, r: 10, t: conf.label, c: '#ffffff', shape: 'circle' },\n          ],\n          extra: '第 ' + Math.min(s.round, 5) + ' / 5 回合　' + record + '　犯規：' + s.fouls + ' 次',\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return [\n          { id: 'tick', label: '推進' },\n          { id: 'space', label: '撳！' },\n        ];\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        if (s.over) return s;\n        const nextRound = (note) => {\n          if (s.round >= 5) {\n            const avg = Math.round(s.times.reduce((x, y) => x + y, 0) / s.times.length);\n            s.phase = 'done'; s.over = true;\n            s.msg = note + ' 5 回合完成，平均反應 ' + avg + ' 毫秒，總分 ' + s.score;\n          } else {\n            s.round++;\n            s.phase = 'wait'; s.timer = 5 + ri(rng, 10); s.elapsed = 0;\n            s.msg = note + ' 第 ' + s.round + ' 回合：紅燈，忍住……';\n          }\n        };\n        if (a === 'tick') {\n          if (s.phase === 'wait') {\n            s.timer--;\n            if (s.timer <= 0) { s.phase = 'ready'; s.elapsed = 0; s.msg = '綠燈！快啲撳！'; }\n          } else if (s.phase === 'ready') {\n            s.elapsed++;\n            if (s.elapsed > 25) {\n              s.times.push(1000);\n              nextRound('太慢啦，呢回合以 1000 毫秒計。');\n            }\n          }\n          return s;\n        }\n        if (a === 'space' || a === 'fire') {\n          if (s.phase === 'wait') {\n            s.fouls++; s.times.push(1000);\n            nextRound('太早撳，犯規！呢回合以 1000 毫秒計。');\n          } else if (s.phase === 'ready') {\n            const ms = Math.max(200, s.elapsed * 200);\n            s.times.push(ms);\n            s.score += Math.max(0, 1100 - ms);\n            nextRound('反應 ' + ms + ' 毫秒！');\n          }\n          return s;\n        }\n        return s;\n      },\n    },\n\n    {\n      slug: 'tetris-blocks', title: '方塊疊疊', cat: '益智', icon: '🧱',\n      desc: '移動同旋轉跌落嚟嘅方塊，砌滿一行就消除，堆到頂就完。',\n      help: '左右鍵移動，上鍵旋轉，下鍵加速跌，空白鍵直落到底。砌滿一行會消除得分，一次消越多行分越高，消行升級。方塊堆到頂出唔到新方塊就完局。',\n      autoTick: 350,\n      init(rng) {\n        rng = safeRng(rng);\n        const s = {\n          board: new Array(10 * 16).fill(0), cur: null, next: ri(rng, 7),\n          lines: 0, level: 1, score: 0, over: false, msg: '開始！砌滿一行就消除',\n        };\n        tetSpawn(s, rng);\n        return s;\n      },\n      view(s) {\n        const cells = s.board.map((v) => v\n          ? { t: tetEmoji[v - 1], bg: tetBg[v - 1] }\n          : { t: '', bg: '#eceff1' });\n        if (s.cur && !s.over) {\n          let gy = s.cur.y;\n          while (!tetHit(s.board, s.cur.pts, s.cur.x, gy + 1)) gy++;\n          for (const [x, y] of s.cur.pts) {\n            const cx = s.cur.x + x, cy = gy + y;\n            if (cy >= 0 && cy < 16 && cx >= 0 && cx < 10 && !s.board[cy * 10 + cx]) {\n              cells[cy * 10 + cx] = { t: '·', bg: '#cfd8dc', fg: '#78909c' };\n            }\n          }\n          for (const [x, y] of s.cur.pts) {\n            const cx = s.cur.x + x, cy = s.cur.y + y;\n            if (cy >= 0 && cy < 16 && cx >= 0 && cx < 10) {\n              cells[cy * 10 + cx] = { t: tetEmoji[s.cur.t], bg: tetBg[s.cur.t] };\n            }\n          }\n        }\n        return {\n          type: 'grid', cols: 10, rows: 16, cells,\n          extra: '第 ' + s.level + ' 級　消行：' + s.lines + '　下一個：' + tetEmoji[s.next],\n        };\n      },\n      actions(s) {\n        if (s.over) return restart();\n        return [\n          { id: 'left', label: '左移' }, { id: 'right', label: '右移' },\n          { id: 'up', label: '旋轉' }, { id: 'down', label: '加速跌' },\n          { id: 'space', label: '直落' }, { id: 'tick', label: '推進' },\n        ];\n      },\n      act(s, a, rng) {\n        rng = safeRng(rng);\n        if (s.over || !s.cur) return s;\n        const c = s.cur;\n        if (a === 'left' && !tetHit(s.board, c.pts, c.x - 1, c.y)) c.x--;\n        else if (a === 'right' && !tetHit(s.board, c.pts, c.x + 1, c.y)) c.x++;\n        else if (a === 'up') {\n          if (c.t !== 1) { // 正方形唔使旋轉\n            const rotated = c.t === 0\n              ? c.pts.map(([x, y]) => [3 - y, x])\n              : c.pts.map(([x, y]) => [2 - y, x]);\n            for (const kick of [0, -1, 1, -2, 2]) {\n              if (!tetHit(s.board, rotated, c.x + kick, c.y)) {\n                c.pts = rotated; c.x += kick; break;\n              }\n            }\n          }\n        } else if (a === 'down' || a === 'tick') {\n          if (!tetHit(s.board, c.pts, c.x, c.y + 1)) {\n            c.y++;\n            if (a === 'down') s.score += 1;\n          } else tetLock(s, rng);\n        } else if (a === 'space' || a === 'fire') {\n          let dist = 0;\n          while (!tetHit(s.board, c.pts, c.x, c.y + 1)) { c.y++; dist++; }\n          s.score += dist * 2;\n          tetLock(s, rng);\n        }\n        return s;\n      },\n    }\n  );\n\n  // ---------- 連連看路徑（最多兩個拐彎，可繞出邊框） ----------\n  function linkPath(s, from, to) {\n    const W = 6, H = 5;\n    const sx = from % W, sy = Math.floor(from / W);\n    const tx = to % W, ty = Math.floor(to / W);\n    const blocked = (x, y) => {\n      if (x < -1 || y < -1 || x > W || y > H) return true;\n      if (x === -1 || y === -1 || x === W || y === H) return false;\n      if ((x === sx && y === sy) || (x === tx && y === ty)) return false;\n      return Boolean(s.board[y * W + x]);\n    };\n    const seen = new Set();\n    const queue = [{ x: sx, y: sy, dir: -1, turns: 0 }];\n    while (queue.length) {\n      const cur = queue.shift();\n      const key = cur.x + ',' + cur.y + ',' + cur.dir + ',' + cur.turns;\n      if (seen.has(key)) continue;\n      seen.add(key);\n      if (cur.x === tx && cur.y === ty && cur.dir !== -1) return true;\n      const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]];\n      for (let d = 0; d < 4; d++) {\n        const turns = (cur.dir === -1 || cur.dir === d) ? cur.turns : cur.turns + 1;\n        if (turns > 2) continue;\n        const nx = cur.x + steps[d][0], ny = cur.y + steps[d][1];\n        if (blocked(nx, ny)) continue;\n        queue.push({ x: nx, y: ny, dir: d, turns });\n      }\n    }\n    return false;\n  }\n  function linkFindPair(s) {\n    for (let i = 0; i < s.board.length; i++) {\n      if (!s.board[i]) continue;\n      for (let j = i + 1; j < s.board.length; j++) {\n        if (s.board[j] === s.board[i] && linkPath(s, i, j)) return [i, j];\n      }\n    }\n    return null;\n  }\n\n  // ---------- 打字挑戰詞表同選項 ----------\n  const typingWords = [\n    ['apple', '蘋果', '🍎'], ['banana', '香蕉', '🍌'], ['cat', '貓', '🐱'],\n    ['dog', '狗', '🐶'], ['egg', '雞蛋', '🥚'], ['fish', '魚', '🐟'],\n    ['goat', '山羊', '🐐'], ['hat', '帽', '🎩'], ['ice', '冰', '🧊'],\n    ['juice', '果汁', '🧃'], ['kite', '風箏', '🪁'], ['lion', '獅子', '🦁'],\n    ['moon', '月亮', '🌙'], ['nose', '鼻', '👃'], ['orange', '橙', '🍊'],\n    ['pig', '豬', '🐷'], ['queen', '皇后', '👑'], ['rabbit', '兔仔', '🐰'],\n    ['sun', '太陽', '☀️'], ['tiger', '老虎', '🐯'], ['umbrella', '雨傘', '☂️'],\n    ['wolf', '狼', '🐺'], ['box', '盒', '📦'], ['yellow', '黃色', '🟡'],\n    ['zebra', '斑馬', '🦓'], ['book', '書', '📖'], ['cake', '蛋糕', '🍰'],\n    ['door', '門', '🚪'], ['elephant', '大象', '🐘'], ['frog', '青蛙', '🐸'],\n    ['grape', '提子', '🍇'], ['house', '屋', '🏠'], ['jump', '跳', '🤸'],\n    ['lemon', '檸檬', '🍋'], ['monkey', '馬騮', '🐵'], ['ocean', '海洋', '🌊'],\n    ['piano', '鋼琴', '🎹'], ['river', '河', '🏞️'], ['snake', '蛇', '🐍'],\n    ['tree', '樹', '🌳'], ['water', '水', '💧'],\n  ];\n  function typingOptions(s, rng) {\n    const word = typingWords[s.queue[s.round]][0];\n    const correct = word[s.pos];\n    const pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((ch) => ch !== correct);\n    shuffle(pool, rng);\n    return shuffle([correct, pool[0], pool[1], pool[2]], rng);\n  }\n\n  // ---------- 方塊疊疊形狀 ----------\n  const tetShapes = [\n    [[0, 1], [1, 1], [2, 1], [3, 1]], // 長條\n    [[1, 0], [2, 0], [1, 1], [2, 1]], // 正方形\n    [[1, 0], [0, 1], [1, 1], [2, 1]], // 丁字\n    [[1, 0], [2, 0], [0, 1], [1, 1]], // 閃電一\n    [[0, 0], [1, 0], [1, 1], [2, 1]], // 閃電二\n    [[0, 0], [0, 1], [1, 1], [2, 1]], // 鉤一\n    [[2, 0], [0, 1], [1, 1], [2, 1]], // 鉤二\n  ];\n  const tetEmoji = ['🟦', '🟨', '🟪', '🟩', '🟥', '🟧', '⬜'];\n  const tetBg = ['#bbdefb', '#fff9c4', '#e1bee7', '#c8e6c9', '#ffcdd2', '#ffe0b2', '#eeeeee'];\n  function tetHit(board, pts, ox, oy) {\n    return pts.some(([x, y]) => {\n      const cx = ox + x, cy = oy + y;\n      return cx < 0 || cx >= 10 || cy >= 16 || (cy >= 0 && board[cy * 10 + cx] !== 0);\n    });\n  }\n  function tetSpawn(s, rng) {\n    const t = s.next;\n    s.next = ri(rng, 7);\n    s.cur = { t, x: 3, y: 0, pts: tetShapes[t].map((p) => p.slice()) };\n    if (tetHit(s.board, s.cur.pts, s.cur.x, s.cur.y)) {\n      s.over = true;\n      s.msg = '堆到頂啦，遊戲完！消咗 ' + s.lines + ' 行，總分 ' + s.score;\n    }\n  }\n  function tetLock(s, rng) {\n    const c = s.cur;\n    for (const [x, y] of c.pts) {\n      const cx = c.x + x, cy = c.y + y;\n      if (cy >= 0 && cy < 16 && cx >= 0 && cx < 10) s.board[cy * 10 + cx] = c.t + 1;\n    }\n    let cleared = 0;\n    for (let y = 15; y >= 0; y--) {\n      let full = true;\n      for (let x = 0; x < 10; x++) if (!s.board[y * 10 + x]) { full = false; break; }\n      if (full) {\n        s.board.splice(y * 10, 10);\n        s.board = new Array(10).fill(0).concat(s.board);\n        cleared++; y++;\n      }\n    }\n    if (cleared) {\n      const gain = [0, 100, 300, 500, 800][cleared] * s.level;\n      s.score += gain; s.lines += cleared;\n      s.level = 1 + Math.floor(s.lines / 10);\n      s.msg = '一次消 ' + cleared + ' 行，+' + gain + ' 分！';\n    }\n    tetSpawn(s, rng);\n  }\n})();\n";
const CLIENT_JS = "// 通用渲染器 + BotAPI（瀏覽器）\n(function(){\nconst slug=location.pathname.split('/').filter(Boolean).pop();\nconst game=GAMES.find(g=>g.slug===slug);\nconst $=id=>document.getElementById(id);\nif(!game){document.body.innerHTML='<p style=\"padding:40px\">搵唔到遊戲</p>';return}\ndocument.title=game.title+'｜Teddy 小遊戲合集';\n$('title').textContent=game.icon+' '+game.title;\n$('desc').textContent=game.desc;$('help').textContent=game.help;\nlet seed=(Date.now()%2147483647)||1;\nfunction rng(){seed=(seed*48271)%2147483647;return seed/2147483647}\nlet s=game.init(rng);\nlet timer=null,started=false,paused=false;\nfunction render(){\n  $('score').textContent=s.score;$('msg').textContent=!started?'撳「開始遊戲」先開始':(paused?'已暫停':(s.msg||''));\n  $('over').style.display=(started&&s.over)?'block':'none';\n  $('startpanel').style.display=started?'none':'block';\n  $('pause').textContent=paused?'繼續':'暫停';$('pause').disabled=!started||s.over;\n  $('stage').style.opacity=started?'1':'.55';$('actions').style.opacity=started?'1':'.45';\n  const v=game.view(s),stage=$('stage');stage.innerHTML='';\n  if(v.extra){const d=document.createElement('div');d.className='extra';d.textContent=v.extra;stage.appendChild(d)}\n  if(v.type==='grid'){\n    const g=document.createElement('div');g.className='grid';\n    g.style.gridTemplateColumns='repeat('+v.cols+',1fr)';\n    g.style.maxWidth=Math.min(560,v.cols*56)+'px';\n    v.cells.forEach(c=>{const b=document.createElement('button');b.className='cell';b.textContent=c.t||'';\n      if(c.bg)b.style.background=c.bg;if(c.fg)b.style.color=c.fg;\n      if(c.act)b.onclick=()=>act(c.act);else b.disabled=true;g.appendChild(b)});\n    stage.appendChild(g);\n  }else if(v.type==='cards'){\n    const g=document.createElement('div');g.className='cards';\n    v.cards.forEach(c=>{const b=document.createElement('button');b.className='card';b.textContent=c.t||'';\n      if(c.bg)b.style.background=c.bg;if(c.dim)b.style.opacity=.35;\n      if(c.act)b.onclick=()=>act(c.act);else b.disabled=true;g.appendChild(b)});\n    stage.appendChild(g);\n  }else if(v.type==='choices'){\n    if(v.prompt){const p=document.createElement('div');p.className='prompt';p.textContent=v.prompt;stage.appendChild(p)}\n    const g=document.createElement('div');g.className='choices';\n    (v.options||[]).forEach(o=>{const b=document.createElement('button');b.className='choice';b.textContent=o.label;\n      b.onclick=()=>act(o.act);g.appendChild(b)});\n    stage.appendChild(g);\n  }else if(v.type==='entities'){\n    const cv=document.createElement('canvas');cv.width=v.w||480;cv.height=v.h||320;cv.className='canvas';\n    const ctx=cv.getContext('2d');ctx.fillStyle=v.bg||'#0f172a';ctx.fillRect(0,0,cv.width,cv.height);\n    (v.items||[]).forEach(it=>{\n      if(it.shape==='rect'){ctx.fillStyle=it.c||'#fff';const rw=it.w||20,rh=it.h||20;\n        // anchor:'tl' = x/y 係左上角（breakout/pong/flappy/platformer/stack-tower）；預設中心\n        if(it.anchor==='tl')ctx.fillRect(it.x,it.y,rw,rh);else ctx.fillRect(it.x-rw/2,it.y-rh/2,rw,rh)}\n      else if(it.t){ctx.font=(it.r?it.r*1.6:28)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(it.t,it.x,it.y)}\n      else{ctx.fillStyle=it.c||'#fff';ctx.beginPath();ctx.arc(it.x,it.y,it.r||10,0,6.29);ctx.fill()}\n    });\n    stage.appendChild(cv);\n  }else if(v.type==='bars'){\n    if(v.prompt){const p=document.createElement('div');p.className='prompt';p.textContent=v.prompt;stage.appendChild(p)}\n    (v.bars||[]).forEach(b=>{const row=document.createElement('div');row.className='barrow';\n      row.innerHTML='<span></span><div class=\"bar\"><i></i></div>';\n      row.querySelector('span').textContent=b.label;\n      const i=row.querySelector('i');i.style.width=Math.max(0,Math.min(1,b.value))*100+'%';i.style.background=b.c||'#38bdf8';\n      stage.appendChild(row)});\n  }\n  const ab=$('actions');ab.innerHTML='';\n  game.actions(s).forEach(a=>{if(a.id==='tick'&&game.autoTick)return;\n    const b=document.createElement('button');b.className='abtn';b.textContent=a.label;b.onclick=()=>act(a.id);ab.appendChild(b)});\n}\nfunction act(a){\n  if(a==='restart'){seed=(Date.now()%2147483647)||1;s=game.init(rng);started=true;paused=false;render();startAuto();return s}\n  if(!started||paused||s.over)return s;\n  game.act(s,a,rng);render();return s;\n}\nfunction startGame(){if(started)return;started=true;paused=false;render();startAuto()}\nfunction togglePause(){if(!started||s.over)return;paused=!paused;render();startAuto()}\nfunction startAuto(){\n  if(timer)clearInterval(timer);timer=null;\n  if(started&&!paused&&game.autoTick)timer=setInterval(()=>{if(started&&!paused&&!s.over)act('tick')},game.autoTick);\n}\n$('restart').onclick=()=>act('restart');\n$('startbtn').onclick=startGame;\n$('pause').onclick=togglePause;\naddEventListener('keydown',e=>{\n  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();\n  if(!started){if(e.key==='Enter'||e.key===' '){startGame()}return}\n  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();return}\n  const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',' ':'space',w:'up',s:'down',a:'left',d:'right',f:'fire'};\n  const a=m[e.key]||m[e.key.toLowerCase()];\n  if(a&&game.actions(s).some(x=>x.id===a)){e.preventDefault();act(a)}\n});\nwindow.BotAPI={\n  slug, getState:()=>JSON.parse(JSON.stringify(s)),\n  listActions:()=>game.actions(s),\n  act:(a)=>{if(!started)startGame();paused=false;act(a);startAuto();return window.BotAPI.getState()},\n  start:()=>{startGame();return window.BotAPI.getState()},started:()=>started,\n  view:()=>game.view(s)\n};\nrender();\n})();\n// 天梯\n(function(){\nconst slug2=location.pathname.split('/').filter(Boolean).pop();\nconst base=location.pathname.includes('/mini-games/')?'/mini-games':'';\nasync function loadLb(){\n  try{const r=await fetch(base+'/api/'+slug2+'/leaderboard');const d=await r.json();\n    const el=document.getElementById('lblist');\n    el.innerHTML=d.leaderboard.length?('<table style=\"width:100%;border-collapse:collapse\">'+d.leaderboard.map((e,i)=>'<tr><td style=\"padding:6px\">'+(i+1)+'</td><td>'+e.name.replace(/</g,'&lt;')+'</td><td>'+e.score+' 分</td><td>'+(e.source==='bot'?'bot':'玩家')+(e.verified?' · 已驗證':'')+'</td><td>'+e.date.slice(0,10)+'</td></tr>').join('')+'</table>'):'未有人上榜，完局後輸入名字做第一個！';\n  }catch(e){}\n}\nconst iv=setInterval(()=>{const s=window.BotAPI&&BotAPI.getState();\n  if(s&&s.over){document.getElementById('lbform').style.display='block'}},600);\ndocument.getElementById('lbsubmit').onclick=async()=>{\n  const name=document.getElementById('lbname').value.trim()||'無名玩家';\n  const s=BotAPI.getState();\n  await fetch(base+'/api/'+slug2+'/leaderboard',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,score:s.score,source:'human'})});\n  document.getElementById('lbform').style.display='none';loadLb();\n};\nloadLb();\n})();\n";
function mkRng(seed){let x=seed%2147483647;if(x<=0)x+=2147483646;return()=>{x=(x*48271)%2147483647;return x/2147483647}}
function pubState(g,s){return {slug:g.slug,title:g.title,score:s.score,over:!!s.over,msg:s.msg||'',state:s,view:g.view(s),actions:g.actions(s)}}
const CSS=`*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"PingFang HK","Microsoft JhengHei",sans-serif;background:#0b1020;color:#eef2ff}
a{color:#7dd3fc}.wrap{max-width:1080px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:clamp(28px,5vw,44px);margin:8px 0}.sub{color:#a5b4d4}
input,select{padding:10px 14px;border-radius:10px;border:1px solid #334155;background:#111a30;color:#eef2ff;font:inherit}
.grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-top:20px}
.gcard{background:#141e36;border:1px solid #26355c;border-radius:16px;padding:18px;text-decoration:none;color:inherit;display:block}
.gcard:hover{border-color:#38bdf8}.gcard .ic{font-size:36px}.gcard b{display:block;font-size:18px;margin:8px 0 4px}
.gcard span{color:#a5b4d4;font-size:13px}.tag{display:inline-block;background:#1e3a5f;color:#7dd3fc;border-radius:99px;padding:2px 10px;font-size:12px;margin-top:10px}
.hud{display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin:14px 0;font-size:18px}
#stage{background:#111a30;border:1px solid #26355c;border-radius:18px;padding:20px;min-height:300px;display:flex;flex-direction:column;align-items:center;gap:14px}
.grid{display:grid;gap:4px;width:100%}
.cell{aspect-ratio:1;border:1px solid #334155;border-radius:8px;background:#1c2947;color:#eef2ff;font-size:clamp(13px,2.6vw,22px);cursor:pointer;padding:0}
.cell:disabled{cursor:default;opacity:1}
.cards{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.card{min-width:64px;min-height:88px;border-radius:12px;border:1px solid #334155;background:#1c2947;color:#eef2ff;font-size:26px;cursor:pointer;padding:8px}
.prompt{font-size:clamp(20px,4vw,32px);font-weight:700;text-align:center;white-space:pre-wrap}
.choices{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.choice,.abtn{padding:12px 20px;border-radius:12px;border:1px solid #38bdf8;background:#0c2a44;color:#e0f2fe;font:inherit;font-size:17px;cursor:pointer}
.choice:hover,.abtn:hover{background:#155e86}
#actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;justify-content:center}
.canvas{max-width:100%;height:auto;border-radius:12px}
.extra{color:#fde68a;font-size:17px;text-align:center;white-space:pre-wrap}
.barrow{display:flex;align-items:center;gap:12px;width:min(520px,100%)}
.barrow span{width:90px;text-align:right}
.bar{flex:1;height:22px;background:#1c2947;border-radius:99px;overflow:hidden}
.bar i{display:block;height:100%}
#startpanel{text-align:center;margin:18px 0}#startbtn{font-size:26px;font-weight:800;padding:18px 44px;border-radius:16px;border:0;background:#16a34a;color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(22,163,74,.45)}#startbtn:hover{background:#15803d}
#over{display:none;background:#14532d;border-radius:12px;padding:14px 20px;font-size:19px;text-align:center}
code{background:#1c2947;padding:2px 7px;border-radius:6px}pre{background:#0f172a;padding:16px;border-radius:12px;overflow:auto}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #26355c;padding:8px;text-align:left}`;
function page(title,body){return new Response(`<!DOCTYPE html><html lang="zh-HK"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body><div class="wrap">${body}</div></body></html>`,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-cache'}})}
function json(o,st=200){return new Response(JSON.stringify(o),{status:st,headers:{'content-type':'application/json','access-control-allow-origin':'*'}})}
function hubPage(){
  const cats=[...new Set(GAMES.map(g=>g.cat))];
  const cards=GAMES.map(g=>`<a class="gcard" href="play/${g.slug}" data-t="${g.title} ${g.cat} ${g.desc}"><div class="ic">${g.icon}</div><b>${g.title}</b><span>${g.desc}</span><br><span class="tag">${g.cat}</span> <span class="top" data-slug="${g.slug}"></span></a>`).join('');
  return page('Teddy 小遊戲合集｜50 款',`<p><a href="https://game.spot.hk/">← game.spot.hk</a></p><h1>🎮 Teddy 小遊戲合集</h1>
  <p class="sub">50 款不同玩法，單機即開即玩，全部支援 Bot API（<a href="docs">API 文件</a>）。</p>
  <p><input id="q" placeholder="搜尋遊戲…" size="26"> <select id="cat"><option value="">全部類別</option>${cats.map(c=>`<option>${c}</option>`).join('')}</select></p>
  <div class="grid2" id="list">${cards}</div>
  <script>const q=document.getElementById('q'),cat=document.getElementById('cat');
  function f(){document.querySelectorAll('.gcard').forEach(el=>{el.style.display=(el.dataset.t.includes(q.value)&&(!cat.value||el.dataset.t.includes(cat.value)))?'':'none'})}
  q.oninput=f;cat.onchange=f;
  fetch('api/leaderboards').then(r=>r.json()).then(d=>{document.querySelectorAll('.top').forEach(el=>{const t=d.tops[el.dataset.slug];el.textContent=t?'🏆 '+t.name+' '+t.score+' 分':'🏆 天梯未有人上榜'})}).catch(()=>{});
  </script>`);
}
function playPage(g){
  return page(g.title+'｜Teddy 小遊戲合集',`<p><a href="../">← 全部 50 款</a> · <a href="../docs">Bot API 文件</a></p>
  <h1 id="title"></h1><p class="sub" id="desc"></p><p class="sub" id="help"></p>
  <div class="hud"><span>分數 <b id="score">0</b></span><span id="msg"></span><button class="abtn" id="pause" disabled>暫停</button><button class="abtn" id="restart">重玩</button></div>
  <div id="startpanel"><button id="startbtn">▶ 開始遊戲</button><p class="sub">睇清上面說明同操作，準備好先撳開始。鍵盤：方向鍵／WASD／空白鍵，P 暫停。</p></div>
  <div id="over">🏁 遊戲完成！撳「重玩」再嚟。</div>
  <div id="stage"></div><div id="actions"></div>
  <div id="lb" style="margin-top:28px"><h2>🏆 ${g.title} 天梯</h2>
  <div id="lbform" style="display:none;margin:12px 0"><input id="lbname" placeholder="輸入名字上天梯" maxlength="24"> <button class="abtn" id="lbsubmit">提交分數</button></div>
  <div id="lblist">載入中…</div></div>
  <script>const GAMES=[];${GAMES_JS}</script>
  <script>${CLIENT_JS}</script>`);
}
function docsPage(origin){
  const rows=GAMES.map(g=>{const s=g.init(mkRng(42));return `<tr><td>${g.icon} <a href="play/${g.slug}">${g.title}</a></td><td><code>${g.slug}</code></td><td>${g.cat}</td><td>${g.actions(s).map(a=>a.id).join(', ')}</td></tr>`}).join('');
  return page('Bot API 文件｜Teddy 小遊戲合集',`<p><a href="./">← 合集</a></p><h1>🤖 Bot API 文件</h1>
  <p>每款遊戲 bot 都玩到。HTTP session API：</p>
  <pre>POST ${origin}/api/:slug/session        {"seed":123}（seed 可選）
→ {"sessionId":"...","score":0,"over":false,"state":{...},"view":{...},"actions":[{"id":"up","label":"上"}]}

GET  ${origin}/api/session/:sessionId/state
POST ${origin}/api/session/:sessionId/action   {"action":"up"}
POST ${origin}/api/:slug/session/:sessionId/action  （同上，帶 slug 版）
GET  ${origin}/api/games               50 款清單
GET  ${origin}/api/docs                本文件 JSON 版</pre>
  <p>實時類遊戲用 <code>tick</code> 動作推進時間。完局後 <code>actions</code> 會回 <code>restart</code>，act restart 開新局。</p>
  <p>瀏覽器頁面內亦有 <code>window.BotAPI</code>：<code>getState()</code>、<code>listActions()</code>、<code>act(action)</code>、<code>view()</code>。</p>
  <table><tr><th>遊戲</th><th>slug</th><th>類別</th><th>起始動作</th></tr>${rows}</table>`);
}
export class Sessions{
  constructor(state){this.state=state;this.map=new Map()}
  async fetch(req){
    const url=new URL(req.url),parts=url.pathname.split('/').filter(Boolean);
    if(parts[0]==='create'){
      const g=BY_SLUG[parts[1]];if(!g)return json({error:'unknown game'},404);
      const body=req.method==='POST'?await req.json().catch(()=>({})):{} ;
      const seed=body.seed||Math.floor(Math.random()*1e9)+1;
      const id=crypto.randomUUID();
      const rec={slug:g.slug,seed,state:g.init(mkRng(seed))};
      this.map.set(id,rec);await this.state.storage.put(id,rec);
      return json({sessionId:id,...pubState(g,rec.state)},201);
    }
    if(parts[0]==='session'){
      const id=parts[1];let rec=this.map.get(id)||await this.state.storage.get(id);
      if(!rec)return json({error:'unknown session'},404);
      const g=BY_SLUG[rec.slug];
      if(parts[2]==='action'&&req.method==='POST'){
        const body=await req.json().catch(()=>({}));
        const a=body.action;
        if(a==='restart'){rec.seed=Math.floor(Math.random()*1e9)+1;rec.state=g.init(mkRng(rec.seed))}
        else if(g.actions(rec.state).some(x=>x.id===a)||['up','down','left','right','space','fire','tick'].includes(a)){
          g.act(rec.state,a,mkRng(rec.seed+JSON.stringify(rec.state).length));
        }else return json({error:'illegal action',actions:g.actions(rec.state)},400);
        this.map.set(id,rec);await this.state.storage.put(id,rec);
      }
      return json({sessionId:id,...pubState(g,rec.state)});
    }
    if(parts[0]==='leaderboard'){
      const g=BY_SLUG[parts[1]];if(!g)return json({error:'unknown game'},404);
      const key='lb:'+g.slug;
      let list=await this.state.storage.get(key)||[];
      if(req.method==='POST'){
        const body=await req.json().catch(()=>({}));
        const name=String(body.name||'無名玩家').slice(0,24);
        let entry;
        if(body.sessionId){
          const rec=this.map.get(body.sessionId)||await this.state.storage.get(body.sessionId);
          if(!rec||rec.slug!==g.slug)return json({error:'unknown session'},404);
          if(!rec.state.over)return json({error:'game not finished'},409);
          if(rec.submitted)return json({error:'already submitted'},409);
          rec.submitted=true;this.map.set(body.sessionId,rec);await this.state.storage.put(body.sessionId,rec);
          entry={name,score:rec.state.score,source:body.source==='bot'?'bot':'human',verified:true,date:new Date().toISOString()};
        }else{
          entry={name,score:Math.max(0,Math.floor(+body.score||0)),source:body.source==='bot'?'bot':'human',verified:false,date:new Date().toISOString()};
        }
        list.push(entry);list.sort((a,b)=>b.score-a.score);list=list.slice(0,50);
        await this.state.storage.put(key,list);
        return json({slug:g.slug,rank:list.indexOf(entry)+1,leaderboard:list.slice(0,20)},201);
      }
      return json({slug:g.slug,title:g.title,metric:'分數（高分排前）',leaderboard:list.slice(0,20)});
    }
    if(parts[0]==='leaderboards'){
      const out={};
      for(const g of GAMES){const l=await this.state.storage.get('lb:'+g.slug)||[];out[g.slug]=l[0]||null}
      return json({tops:out});
    }
    return json({error:'not found'},404);
  }
}
export default{
  async fetch(req,env){
    const url=new URL(req.url);let path=url.pathname;
    // 支援 game.spot.hk/mini-games/ 前綴代理
    if(path.startsWith('/mini-games/'))path=path.slice('/mini-games'.length);
    else if(path==='/mini-games')path='/';
    if(req.method==='OPTIONS')return new Response(null,{headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST','access-control-allow-headers':'content-type'}});
    if(path==='/'||path==='/index.html')return hubPage();
    if(path==='/docs')return docsPage(url.origin+(url.pathname.startsWith('/mini-games')?'/mini-games':''));
    if(path.startsWith('/play/')){const g=BY_SLUG[path.slice(6)];return g?playPage(g):json({error:'unknown game'},404)}
    if(path==='/api/games')return json({count:GAMES.length,games:GAMES.map(g=>({slug:g.slug,title:g.title,cat:g.cat,icon:g.icon,desc:g.desc,help:g.help,play:`${url.origin}/play/${g.slug}`}))});
    if(path==='/api/docs')return json({api:{create:'POST /api/:slug/session',state:'GET /api/session/:id/state',action:'POST /api/session/:id/action {"action":"..."}',games:'GET /api/games'},games:GAMES.map(g=>({slug:g.slug,title:g.title,cat:g.cat,actions:g.actions(g.init(mkRng(42))).map(a=>a.id)}))});
    const m=path.match(/^\/api\/([a-z0-9-]+)\/session$/);
    if(m&&req.method==='POST'){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/create/'+m[1],req))}
    const m2=path.match(/^\/api\/session\/([\w-]+)\/(state|action)$/);
    if(m2){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/session/'+m2[1]+'/'+m2[2],req))}
    const m3=path.match(/^\/api\/[a-z0-9-]+\/session\/([\w-]+)\/action$/);
    if(m3&&req.method==='POST'){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/session/'+m3[1]+'/action',req))}
    const mlb=path.match(/^\/api\/([a-z0-9-]+)\/leaderboard$/);
    if(mlb){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/leaderboard/'+mlb[1],req))}
    if(path==='/api/leaderboards'){const stub=env.SESSIONS.get(env.SESSIONS.idFromName('main'));return stub.fetch(new Request('https://do/leaderboards',req))}
    if(path.startsWith('/mini/')){const g=BY_SLUG[path.split('/')[2]];return g?playPage(g):json({error:'unknown game'},404)}
    if(path==='/healthz')return json({ok:true,games:GAMES.length});
    return json({error:'not found'},404);
  }
};
