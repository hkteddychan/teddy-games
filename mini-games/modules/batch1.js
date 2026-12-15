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
