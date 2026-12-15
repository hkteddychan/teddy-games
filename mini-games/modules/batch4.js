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
