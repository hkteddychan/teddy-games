// Node tests for 香港賽馬大亨：三捷傳奇 (single-file game).
// Run: node horse-legend/test.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
assert.equal(scripts.length, 1, "exactly one inline script");

const elements = new Map();
const el = (id) => {
  if (!elements.has(id)) elements.set(id, { id, innerHTML: "", textContent: "", value: "0", style: {} });
  return elements.get(id);
};
const store = new Map();
const alerts = [];
const context = {
  console, performance, Math, JSON, Date, setInterval, clearInterval, setTimeout,
  requestAnimationFrame: () => {},
  localStorage: {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
  document: {
    getElementById: el,
    querySelectorAll: () => [],
    addEventListener: () => {},
    createElement: () => ({ style: {}, select() {}, remove() {} }),
    body: { appendChild() {} },
    activeElement: { tagName: "BODY" },
  },
  navigator: {},
  alert: (m) => alerts.push(String(m)),
  location: { reload() {} },
};
context.window = context;
vm.createContext(context);
vm.runInContext(
  scripts[0] +
    `\n;globalThis.__t={encodeSaveCode,decodeSaveCode,makeHorse,normalizeState,newGame,buyHorse,setupRace,recalcOdds,simulateRace,startRace,goalHtml,escHtml,get S(){return S},set S(v){S=v},get raceSetup(){return raceSetup},get auction(){return auction}};`,
  context,
);
const t = context.__t;

// Lobby first impression + selling points + loop
assert.match(el("app").innerHTML, /三捷傳奇/);
assert.match(el("app").innerHTML, /拍賣識馬/);
assert.match(el("app").innerHTML, /60 秒電視直播/);
assert.match(el("app").innerHTML, /三W通關/);
assert.match(html, /LIVE 直播/);
assert.match(html, /跳去結果/);

// Save code: round-trip across the full 33-bit field ranges
for (const wins of [0, 1, 2, 3])
  for (const week of [1, 15, 30, 63])
    for (const money of [0, 50000, 1500000, 6350000]) {
      const horse = t.makeHorse(42);
      horse.stats = [60, 60, 60, 60, 60, 60]; horse.fatigue = 40;
      const code = t.encodeSaveCode({ wins, week, money, horses: [horse] });
      assert.match(code, /^\d{10}$/);
      const d = t.decodeSaveCode(code);
      assert.equal(d.wins, wins); assert.equal(d.week, week);
      assert.equal(d.money, money); assert.equal(d.seed, 42);
    }
assert.equal(t.decodeSaveCode("123"), null);
assert.equal(t.decodeSaveCode("abcdefghij"), null);
const good = t.encodeSaveCode({ wins: 1, week: 5, money: 100000, horses: [t.makeHorse(7)] });
const bad = good.slice(0, 9) + String((Number(good[9]) + 1) % 8);
assert.equal(t.decodeSaveCode(bad), null, "checksum rejects tampered code");

// State validation / XSS escaping
assert.equal(t.normalizeState(null), null);
assert.equal(t.normalizeState({ horses: "no" }), null);
assert.equal(t.escHtml('<img onerror="x">'), "&lt;img onerror=&quot;x&quot;&gt;");

// Gameplay loop: register -> goal tracker -> buy -> race setup
t.newGame("測試馬主");
assert.match(t.goalHtml(), /三W目標：0\/3/);
assert.match(t.goalHtml(), /去拍賣買第一匹馬/);
t.buyHorse(0);
assert.equal(t.S.horses.length, 1);
assert.match(t.goalHtml(), /下一步/);
t.setupRace();
const rs = t.raceSetup;
assert.ok(rs.field.length >= 8 && rs.field.length <= 12);
assert.ok(rs.field.every((f) => f.weight >= 113 && f.weight <= 135));
const probSum = rs.field.reduce((a, f) => a + f.prob, 0);
assert.ok(Math.abs(probSum - 1) < 1e-9, "win probabilities sum to 1");

// Changing jockey / recalculating odds must NOT redraw opponents or the bet horse
const namesBefore = rs.field.map((f) => f.horse.name).join("|");
rs.jockey = 2; t.recalcOdds(rs);
assert.equal(rs.field.map((f) => f.horse.name).join("|"), namesBefore);

// Simulation: complete order, sane finish ticks
for (let i = 0; i < 20; i++) {
  const sim = t.simulateRace(rs);
  assert.equal(sim.order.length, rs.field.length);
  assert.ok(sim.ticks > 100 && sim.ticks <= 600);
}

// Three.js missing: startRace must refuse BEFORE deducting money
const moneyBefore = t.S.money;
el("betAmount").value = "100000";
t.startRace();
assert.equal(t.S.money, moneyBefore, "no deduction when 3D engine missing");
assert.match(alerts.at(-1), /未扣任何費用/);

console.log("horse-legend tests: all passed");
process.exit(0); // game odds timer would otherwise keep Node alive
