# kids-content-api

兒童學習平台後端 API — Cloudflare Workers + D1 (SQLite)。

管理兩個前台 app 嘅內容：
- [`chinese-char-game`](https://github.com/hkteddychan/chinese-char-game)（中文認字）
- [`primary-math-practice`](https://github.com/hkteddychan/primary-math-practice)（數學文字題）

配合後台 [`kids-admin`](https://github.com/hkteddychan/kids-admin) 使用。

## API（MVP）
```
GET  /api/content/{app_id}          → 最新內容 bundle（快取 5 分鐘）
GET  /api/content/{app_id}?v=N      → 指定版本
POST /api/admin/{app_id}/items      → 增改內容（Cloudflare Access 保護）
POST /api/admin/{app_id}/publish    → 快照成新 release
POST /api/admin/{app_id}/rollback   → 回滾
```

## 技術
- Cloudflare Workers（免費 plan）
- D1 SQLite：content_items / settings / releases
- 部署：`wrangler deploy`（憑證 CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID）

## 藍圖
詳細設計見 [docs/前後台系統藍圖-v1.md](docs/前後台系統藍圖-v1.md)
