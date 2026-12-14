# game.spot.hk 新外殼（Teddy Games UI/UX）

`index.html` 是為 https://game.spot.hk/ 準備的新首頁外殼，套用
https://hkteddychan.github.io/teddy-games/#games 的 UI/UX 設計，
保留 game.spot.hk 現有 21 隻遊戲、標題、副題、說明、meta、標籤與連結不變。

## 部署來源核實（2026-12-15）

兩站**不是**同一部署：

- `hkteddychan.github.io/teddy-games/` 是本 repo（`hkteddychan/teddy-games`）
  的 GitHub Pages，首頁只有 6 款精選，repo 內沒有 `CNAME`、沒有
  `game.spot.hk` 引用，README 只說明 GitHub Pages 部署。
- `game.spot.hk` 首頁有 21 隻遊戲，頁尾明示
  「21 games · one domain · Cloudflare Worker」，卡片託管標籤為
  WORKERS 13 / PAGES 3 / GH PAGES 5；GitHub code search 在
  `hkteddychan` 名下找不到 `game.spot.hk` 或「Hermes 遊戲總覽」。
- 因此合併本 PR **不會**自動更新 game.spot.hk，也不會改動現有
  GitHub Pages 首頁（新外殼放在 `game-spot/` 子目錄，避免覆蓋 6 款版）。

## 部署方法（需 Cloudflare Worker 權限者執行）

1. 將 `game-spot/index.html` 作為 Worker 根路徑 `/` 的回應內容部署
   （或將 game.spot.hk 改為指向本 repo 的 `game-spot/` 目錄）。
2. 保持現有 21 條遊戲路由（`/horse/`、`/github/`、`/apex-sim/` …
   `/nebula-ore-rush/`）的 Worker/Pages/GH Pages 轉發不變，不要攔截。
3. 部署後逐一開啟 21 條連結確認可達，並檢查手機／桌面版面。

外殼內的遊戲連結使用絕對網址 `https://game.spot.hk/<path>/`
（與現站相對路徑展開後相同），所以在任何預覽位置測試都會連到正確遊戲。

## Template / review 摘要

設計來源即現有 Teddy Games 首頁（不另行生成圖片，避免重複設計與用量）：

- 色板：深海軍藍 `#070b16` / `#0b1222`，cyan `#38e1ff` → violet
  `#8b7bff` → pink `#ff6ec7` 漸變，玻璃擬態固定導覽列。
- 版面：hero（眉題／大標題／統計）→ 本期精選輪播 → 遊戲庫
  （搜尋 + 分類篩選 + 收藏）→ 分類磚 → 關於平台 → 頁尾。
- 分類篩選與現站一致：全部 21、模擬 3、教育 5、策略 2、街機 2、
  派對 3、冒險 1、沙盒 1、猜謎 1、動作 1、工具 2，另加收藏。
- 卡片保留現站全部欄位：英文分類、託管標籤、標題、副題、說明、
  meta、標籤；只換外殼，不改遊戲本身。
- 響應式：桌面 3 欄、平板 2 欄、手機 1 欄；觸控目標 ≥44px；
  深色／淺色切換與收藏只存瀏覽器本機；無外部 CDN 依賴。
