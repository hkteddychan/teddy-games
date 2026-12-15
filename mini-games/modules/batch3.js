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
