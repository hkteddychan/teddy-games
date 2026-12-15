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
