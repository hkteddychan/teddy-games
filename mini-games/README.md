# Teddy 小遊戲合集（50 款）

50 款不同玩法小遊戲，單機即開即玩，每款獨立頁面、獨立天梯，bot 可用 API 玩。

- 合集入口：https://game.spot.hk/mini-games/（新增入口，現有 23 款保留）
- 每款：`/mini-games/play/<slug>` 或 `/mini-games/mini/<slug>/`
- Bot API 文件：`/mini-games/docs`
- HTTP session：`POST /mini-games/api/:slug/session`、`GET /mini-games/api/session/:id/state`、`POST /mini-games/api/session/:id/action {"action":"..."}`
- 天梯：`GET /mini-games/api/:slug/leaderboard`、`POST` 提交（帶 sessionId 由 server 結算驗證）
- 瀏覽器：`window.BotAPI.getState()/listActions()/act()/view()`

Source：`worker.js`（Cloudflare Worker + Durable Object），遊戲模組在 `modules/batch1-5.js`。

## Build / 驗證 / 部署

```bash
node build.mjs        # 由 worker-template.js + modules/batch1-5.js + client.js 生成 worker.js
node --check worker.js
node validate.mjs     # 50 款自動驗證（play page script 語法、escape、開始/操作、autoTick 重玩、canvas anchor、Bot API session）
node test-client.js   # fake DOM 逐款驗證（較慢）
```

部署：Cloudflare Worker `teddy-mini-games`（DO binding `SESSIONS` → class `Sessions`，
compatibility_date `2026-11-16`），經 game.spot.hk `/mini-games/` 前綴代理。

注意：games/client code 以 JSON string 嵌入 bundle，playPage 喺 runtime 插入原文；
唔好將 games code 直接塞入 template literal，否則 `\n` 變真換行（SyntaxError）、
`\d` 變 `d`（regex 失效），50 款會全壞。
