# game.spot.hk 新外殼（Haily Games UI/UX）

`index.html` 是為 https://game.spot.hk/ 準備的新首頁外殼，套用
https://hkteddychan.github.io/teddy-games/#games 的 UI/UX 設計，
保留 game.spot.hk 現有 22 隻遊戲、標題、副題、說明、meta、標籤與連結不變。

## 部署來源核實（2026-12-15）

兩站**不是**同一部署：

- `hkteddychan.github.io/teddy-games/` 是本 repo（`hkteddychan/teddy-games`）
  的 GitHub Pages，首頁只有 6 款精選，repo 內沒有 `CNAME`、沒有
  `game.spot.hk` 引用，README 只說明 GitHub Pages 部署。
- `game.spot.hk` 首頁原有 21 隻遊戲，頁尾明示
  「21 games · one domain · Cloudflare Worker」，卡片託管標籤為
  WORKERS 13 / PAGES 3 / GH PAGES 5；2026-12-15 後續核實 Worker
  `game-portal` v18 已覆蓋 v17，線上為 22 隻，新增「枕頭大戰
  PILLOW RUMBLE」（`/pillow-rumble/`，正式第 22 款，部署時不可遺失）；GitHub code search 在
  `hkteddychan` 名下找不到 `game.spot.hk` 或「Hermes 遊戲總覽」。
- 因此合併本 PR **不會**自動更新 game.spot.hk，也不會改動現有
  GitHub Pages 首頁（新外殼放在 `game-spot/` 子目錄，避免覆蓋 6 款版）。

## 部署方法（需 Cloudflare Worker 權限者執行）

1. 將 `game-spot/index.html` 作為 Worker 根路徑 `/` 的回應內容部署
   （或將 game.spot.hk 改為指向本 repo 的 `game-spot/` 目錄）。
2. 保持現有 22 條遊戲路由（`/horse/`、`/github/`、`/apex-sim/` …
   `/nebula-ore-rush/`、`/pillow-rumble/`）的 Worker/Pages/GH Pages 轉發不變，不要攔截。
3. 部署後逐一開啟 22 條連結確認可達，並檢查手機／桌面版面。

外殼內的遊戲連結使用絕對網址 `https://game.spot.hk/<path>/`
（與現站相對路徑展開後相同），所以在任何預覽位置測試都會連到正確遊戲。

## Template / review 摘要

設計來源即現有遊戲首頁（不另行生成圖片，避免重複設計與用量）：

- 色板：深海軍藍 `#070b16` / `#0b1222`，cyan `#38e1ff` → violet
  `#8b7bff` → pink `#ff6ec7` 漸變，玻璃擬態固定導覽列。
- 版面：hero（眉題／大標題／統計）→ 本期精選輪播 → 遊戲庫
  （搜尋 + 分類篩選 + 收藏）→ 分類磚 → 關於平台 → 頁尾。
- 分類篩選：全部 22、模擬 3、教育 5、策略 2、街機 2、
  派對 4、冒險 1、沙盒 1、猜謎 1、動作 1、工具 2，另加收藏。
- 卡片保留現站全部欄位：英文分類、託管標籤、標題、副題、說明、
  meta、標籤；只換外殼，不改遊戲本身。
- 響應式：桌面 3 欄、平板 2 欄、手機 1 欄；觸控目標 ≥44px；
  深色／淺色切換與收藏只存瀏覽器本機；無外部 CDN 依賴。

## 遊戲 cover photo（issue #7）

22 款遊戲各有一幅專屬 cover，放在 `game-spot/covers/<data-key>.webp`
（800×450、16:9、WebP，平均約 63KB），統一 stylized 3D key art 風格：
深海軍藍底＋cyan/violet/pink rim light、主體置中、圖內無字無 logo，
遊戲名由 HTML 文字顯示。卡片 art 區改為 16:9，精選位同步顯示 cover；
圖片有 alt text、`loading="lazy"`（首 3 張 eager）、`decoding="async"`，
載入失敗時 `onerror` 移除圖片，露出原有漸變色＋首字母 fallback。

HTML 以絕對 URL
`https://hkteddychan.github.io/teddy-games/game-spot/covers/<data-key>.webp`
引用 cover（經本 repo GitHub Pages 供應）。部署次序：先 merge 本 PR，
等 GitHub Pages 更新、22 幅 cover URL 全部 200 後，才將
`game-spot/index.html` 部署到 Cloudflare Worker 根路徑（保留 bindings
同 22 條遊戲路由），部署後逐幅驗證 cover 顯示同遊戲連結。

## 2026-12-15 更新（M6 Elaine）

- 新增第 23 款《雙人茶檔大作戰》源碼：`game-spot/duo-cha-chaan-teng/index.html`，
  slug `duo-cha-chaan-teng`，首頁卡片連結 `https://game.spot.hk/duo-cha-chaan-teng/`。
  部署者需在 Worker 新增該路由指向此源碼，現有 22 條路由不變。
- 22 幅 cover 改為同域相對路徑 `covers/<data-key>.webp`（不再經 GitHub Pages）；
  部署者需將 `game-spot/covers/` 供應於 `https://game.spot.hk/covers/`。
- 移除卡片 GH PAGES 託管標籤。

## 茶檔大作戰聯機版（2026-12-15）

- 遊戲：https://game.spot.hk/duo-cha-chaan-teng/（game-portal 代理去 Cloudflare Worker `duo-cha-chaan-teng`，Durable Object 房間）
- 單機 1 人＋bot 拍檔／2 人同屏；聯機合作 2–4 人，bot 可經 API 參加，spectator view 觀戰唔佔位
- 齊人自動開始可由房主或 bot 經 settings 設定
- Bot API 文件：https://duo-cha-chaan-teng.teddy-spot.workers.dev/api/docs
- 分數天梯：完局輸入名字／隊名提交；聯機分數 server 結算驗證，單機標明 local。GET /api/leaderboard
- 本目錄 index.html 為遊戲頁副本（API 指向 Worker 絕對網址）
