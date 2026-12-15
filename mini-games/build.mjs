// Build worker.js from worker-template.js + modules/batch1-5.js + client.js
// 用法：node build.mjs && node --check worker.js（worker.js 係 ESM，
// node --check 喺新版 Node 會自動偵測 module 語法）&& node validate.mjs
//
// 關鍵：games/client code 以 JSON string 嵌入（__GAMES_JS_JSON__ / __CLIENT_JS__），
// playPage 喺 runtime 以 ${GAMES_JS} 插入原文。唔可以將 games code 直接塞入
// template literal —— \n 會變真換行（SyntaxError）、\d 變 d（regex 失效）。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

const gamesJs = [1, 2, 3, 4, 5].map((n) => read(`modules/batch${n}.js`)).join('\n');
const clientJs = read('client.js');
const template = read('worker-template.js');

const slugs = [...gamesJs.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
if (slugs.length !== 50) throw new Error(`expected 50 games, got ${slugs.length}`);
if (new Set(slugs).size !== 50) throw new Error('duplicate slugs');
for (const [name, src] of [['games', gamesJs], ['client', clientJs]]) {
  if (src.includes('</script')) throw new Error(`${name} contains </script, cannot inline`);
}

let out = template;
const sub = (placeholder, value) => {
  if (!out.includes(placeholder)) throw new Error(`placeholder missing: ${placeholder}`);
  out = out.split(placeholder).join(value);
};
// 順序注意：先換 JSON 版 placeholder，最後先換 __GAMES_JS__（top-level 原始碼）
sub('__GAMES_JS_JSON__', JSON.stringify(gamesJs));
sub('__CLIENT_JS__', JSON.stringify(clientJs));
sub('__GAMES_JS__', gamesJs);

if (/__[A-Z_]+__/.test(out)) throw new Error('unreplaced placeholder remains');
// escape 保留驗證：原文嘅 \d / \n 喺 JSON string 入面必須係 \\d / \\n
for (const needle of ['\\\\d', '\\\\n']) {
  if (!out.includes(needle)) throw new Error(`escape not preserved in bundle: ${needle}`);
}
writeFileSync(join(here, 'worker.js'), out);
console.log(`built worker.js ${out.length} chars, games=${slugs.length}`);
console.log(slugs.join(','));
