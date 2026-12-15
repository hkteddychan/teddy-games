// 50 款自動驗證：唔使真瀏覽器都覆蓋 P0/P1/P2 回歸。
// 用法：node build.mjs && node validate.mjs
// 1) 載入 built worker.js，逐款 fetch /play/<slug>，抽出兩個 <script>
//    做 syntax check（P0 SyntaxError），並確認 \d / \n escape 原文保留。
// 2) 喺 fake DOM 執行 games+client：載入唔自動開始、撳開始、
//    做合法動作/tick 後狀態有變化；regex 款（c\d+ 動作）必須成功操作。
// 3) autoTick 款：暫停→重玩後 timer 必須重建並推進狀態（P1）。
// 4) canvas anchor:'tl' 款：fillRect 座標必須係左上角（P2）。
// 5) Bot API session：逐款 create + action。
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const workerSrc = readFileSync(join(here, 'worker.js'), 'utf8');

// --- 載入 worker（將 ESM export 轉成普通宣告俾 vm 執行）---
const transformed = workerSrc
  .replace('export class Sessions', 'class Sessions')
  .replace('export default{', 'const __default={');
if (transformed === workerSrc) throw new Error('export transform failed');
new vm.Script(transformed, { filename: 'worker.js' }); // bundle syntax check
const wctx = vm.createContext({
  console, Response, Request, URL, crypto, setInterval, clearInterval,
  fetch: async () => { throw new Error('no network in validate'); },
});
vm.runInContext(transformed + '\n;this.__worker=__default;this.__Sessions=Sessions;this.__GAMES=GAMES;', wctx);
const worker = wctx.__worker;
const GAMES = wctx.__GAMES;
if (GAMES.length !== 50) throw new Error(`GAMES=${GAMES.length}`);

// fake Durable Object env
const storage = new Map();
const sessions = new wctx.__Sessions({
  storage: { get: async (k) => storage.get(k), put: async (k, v) => storage.set(k, v) },
});
const env = { SESSIONS: { idFromName: () => 'main', get: () => sessions } };
const call = (path, init) => worker.fetch(new Request('https://game.spot.hk/mini-games' + path, init), env);

// --- fake DOM ---
function makeEl(fillRects) {
  const el = {
    children: [], style: {}, dataset: {}, textContent: '', innerHTML: '',
    className: '', disabled: false, value: '', width: 0, height: 0, onclick: null,
    appendChild(c) { this.children.push(c); return c; },
    querySelector() { return makeEl(fillRects); },
    getContext() {
      return {
        fillStyle: '', font: '', textAlign: '', textBaseline: '',
        fillRect(x, y, w, h) { fillRects.push([x, y, w, h]); },
        beginPath() {}, arc() {}, fill() {}, fillText() {},
      };
    },
  };
  return el;
}

const TL_GAMES = new Set(['breakout', 'pong', 'flappy', 'platformer', 'stack-tower']);
let pass = 0;
const fails = [];

for (const g of GAMES) {
  const slug = g.slug;
  try {
    // 1) play page + script syntax + escape
    const res = await call('/play/' + slug);
    if (res.status !== 200) throw new Error('play page HTTP ' + res.status);
    const html = await res.text();
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    if (scripts.length !== 2) throw new Error(`expected 2 scripts, got ${scripts.length}`);
    for (const s of scripts) new vm.Script(s, { filename: slug + '.inline.js' });
    if (!scripts[0].includes('\\d') && !scripts[0].includes('\\n')) {
      // games bundle 必須保留 escape 原文（至少 \d 或 \n 其中之一喺成個 bundle）
      throw new Error('escape lost in inline games script');
    }

    // 2) fake DOM 執行
    const fillRects = [];
    const els = {};
    const timers = [];
    const ctx = vm.createContext({
      console,
      location: { pathname: '/mini-games/play/' + slug },
      document: {
        title: '', body: makeEl(fillRects),
        getElementById: (id) => (els[id] ||= makeEl(fillRects)),
        createElement: () => makeEl(fillRects),
      },
      addEventListener: () => {},
      setInterval: (fn, ms) => { const t = { fn, ms, cleared: false }; timers.push(t); return t; },
      clearInterval: (t) => { if (t) t.cleared = true; },
      fetch: async () => ({ json: async () => ({ leaderboard: [] }) }),
    });
    ctx.window = ctx;
    vm.runInContext(scripts[0], ctx);
    vm.runInContext(scripts[1], ctx);
    const api = ctx.BotAPI;
    if (!api) throw new Error('BotAPI missing');
    if (api.started()) throw new Error('auto-started on load');
    if (api.getState().over) throw new Error('over on load');

    els.startbtn.onclick();
    if (!api.started()) throw new Error('start button failed');

    // P2: anchor tl 款第一批 rect 唔應該被中心偏移推到負數/錯位
    if (TL_GAMES.has(slug)) {
      const view = api.view();
      const tl = (view.items || []).filter((i) => i.shape === 'rect' && i.anchor === 'tl');
      if (!tl.length) throw new Error('no anchor:tl rect in view');
      const hit = tl.some((i) => fillRects.some(([x, y, w, h]) => x === i.x && y === i.y && w === i.w && h === i.h));
      if (!hit) throw new Error('canvas fillRect not at top-left anchor');
    }

    const before = JSON.stringify(api.getState());
    const fireTimers = () => timers.filter((t) => !t.cleared && t.ms < 600).forEach((t) => t.fn());
    // regex 款：優先試 c\d+ 動作
    const acts = api.listActions().map((a) => a.id).filter((id) => id !== 'restart');
    const cellAct = acts.find((id) => /^c\d+$/.test(id));
    if (cellAct) api.act(cellAct);
    for (let i = 0; i < 5 && JSON.stringify(api.getState()) === before; i++) fireTimers();
    if (JSON.stringify(api.getState()) === before) {
      for (const id of acts) {
        api.act(id);
        if (JSON.stringify(api.getState()) !== before) break;
      }
    }
    if (JSON.stringify(api.getState()) === before) throw new Error('state unchanged after start+action');

    // 3) P1: autoTick 款暫停→重玩，timer 要重建並推進
    if (g.autoTick) {
      els.pause.onclick(); // 暫停（清 timer）
      els.restart.onclick(); // 重玩（必須 startAuto）
      const live = timers.filter((t) => !t.cleared && t.ms === g.autoTick);
      if (!live.length) throw new Error('autoTick timer not restarted after pause+restart');
      const s0 = JSON.stringify(api.getState());
      for (let i = 0; i < 10 && JSON.stringify(api.getState()) === s0; i++) live.forEach((t) => t.fn());
      if (JSON.stringify(api.getState()) === s0 && !api.getState().over) {
        throw new Error('autoTick not advancing after restart');
      }
    }

    // 5) Bot API session
    const created = await call(`/api/${slug}/session`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ seed: 42 }),
    });
    if (created.status !== 201) throw new Error('session create HTTP ' + created.status);
    const sess = await created.json();
    const firstAct = (sess.actions || []).map((a) => a.id).find((id) => id !== 'restart') || 'tick';
    const acted = await call(`/api/session/${sess.sessionId}/action`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: firstAct }),
    });
    if (acted.status !== 200) throw new Error('session action HTTP ' + acted.status);

    pass++;
    console.log('PASS', slug);
  } catch (e) {
    fails.push(slug + ': ' + e.message);
    console.log('FAIL', slug, e.message);
  }
}

const health = await (await call('/healthz')).json();
console.log(`healthz games=${health.games}`);
console.log(`RESULT ${pass}/50 PASS, ${fails.length} FAIL`);
if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
