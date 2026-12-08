# kids-admin

兒童學習平台後台網頁 — 管理兩個前台 app 嘅內容，撳掣發佈。

- [`chinese-char-game`](https://github.com/hkteddychan/chinese-char-game)（中文認字）
- [`primary-math-practice`](https://github.com/hkteddychan/primary-math-practice)（數學文字題）
- 後端：[`kids-content-api`](https://github.com/hkteddychan/kids-content-api)（Cloudflare Workers + D1）

## 功能（MVP）
1. App 選擇器（ccg / pmp）
2. 內容編輯：字庫（拼音/注音/粵拼/詞語/年級）、數學題（題目/答案/年級/類型）
3. CSV 批量匯入匯出（首批 237 字由 words.js 遷移）
4. 設定：年級、題數、計分星級
5. 發佈／回滾：版本 bundle，前台自動更新

## 技術
- 部署喺 Cloudflare Workers `[assets]`，登入用 Cloudflare Access（email OTP）

## 藍圖
詳細設計見 [docs/前後台系統藍圖-v1.md](docs/前後台系統藍圖-v1.md)
