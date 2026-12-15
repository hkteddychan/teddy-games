# Teddy 小遊戲合集（50 款）

50 款不同玩法小遊戲，單機即開即玩，每款獨立頁面、獨立天梯，bot 可用 API 玩。

- 合集入口：https://game.spot.hk/mini-games/（新增入口，現有 23 款保留）
- 每款：`/mini-games/play/<slug>` 或 `/mini-games/mini/<slug>/`
- Bot API 文件：`/mini-games/docs`
- HTTP session：`POST /mini-games/api/:slug/session`、`GET /mini-games/api/session/:id/state`、`POST /mini-games/api/session/:id/action {"action":"..."}`
- 天梯：`GET /mini-games/api/:slug/leaderboard`、`POST` 提交（帶 sessionId 由 server 結算驗證）
- 瀏覽器：`window.BotAPI.getState()/listActions()/act()/view()`

Source：`worker.js`（Cloudflare Worker + Durable Object），遊戲模組在 `modules/batch1-5.js`。
