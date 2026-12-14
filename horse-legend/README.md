# 香港賽馬大亨：三捷傳奇

- 線上：https://game.spot.hk/horse/ （入口 game.spot.hk 第一張卡「HORSE」）
- Worker：`horse-legend`，經 game-portal service binding `G_HORSE_LEGEND` 連接
- 源碼：`index.html`（單一檔案，HTML5+CSS+JS+Three.js CDN，零外部模型/圖片）、`deploy.py`（重新部署：`python3 deploy.py`）
- 玩法：新馬主註冊（初始 HK$1,500,000、馬房容量 3）、localStorage 登入、10 位數字存檔碼（33 bits 封裝 Wins/Week/Money/HorseSeed/StatsTier/Fatigue/Checksum）、新手指南、拍賣買馬（每 4 週 4 匹 HK$40–120 萬、獸醫檢測 HK$20,000）、6 屬性育成（5 種訓練、放草休養、配備眼罩/鼻箍/鋁蹄鐵 HK$15,000）、配種 HK$250,000 基因特技、沙田/跑馬地場地途程、場地掛牌適性 S/A/B/C、評分班次五班至一班、負磅 113–135、每週養馬費 HK$18,000/匹、騎師 3 級、戰術 4 跑法、獨贏/位置投注（17.5% 抽水、上限 HK$200,000、賠率即時變）。
- 3D 直播約 60 秒：Three.js 幾何建跑道/馬/騎師/閘廂/看台，8–12 匹，玩家馬金標；鏡頭 0–8 閘廂、8–38 側面追蹤、38–54 直路低角度、54–60 Photo Finish；HUD 場次/時間/剩餘米、左側排名馬位、底部廣東話旁述；600 ticks 物理演算（速度/跑法/彎道檔位/負磅/場地/鬥心/隨機事件）；賽後派彩報告、評分疲勞、頭馬 +1。累計 3 場冠軍通關，結算 SSS（≤15 週）/SS（≤22）/S（≤30）/A/B/C。
- 快速鍵：編號按鈕按鍵盤數字 1、2、3……即揀。
- 部署記錄：2026-12-14 由 Mattermost work 頻道派工建立；部署前入口 20 隻遊戲，部署後 21 隻，portal-before.js／portal-after.js 有前後對照（只加咗 horse 一項同 binding 對應，現有網頁不改）。
- 驗證：Node DOM stub 測試（存檔碼 encode/decode round-trip、校驗拒絕、拍賣價格範圍、訓練/配備、8–12 匹場、負磅範圍、機率總和、600 ticks 模擬、評級）、線上 healthz 21 隻、/horse/ 200 且同本地 index.html 逐 byte 一致、舊遊戲 github/apex-sim/nebula-ore-rush 仍 200。

## 可市場發售水準改進（issue #3，PR 送審中，未部署）

- 第一眼吸引：大廳改 hero 首屏，一句賣點（HK$150 萬起家攞齊三W）、三大賣點卡（拍賣識馬／育成取捨／60 秒電視直播）、玩法循環圖。
- 玩法循環好玩：每週「下一步」建議（買馬→訓練→出賽→贏錢升班），按馬匹傷病/疲勞/訓練狀態提示；直播可 1×/2×/4× 加速或跳去結果，唔使硬等 60 秒。
- 三W目標清晰：常駐目標條，●○○ 顯示 0/3 至 3/3、週數同評級門檻（15 週 SSS／22 週 SS／30 週 S）。
- 3D 直播電視感：LIVE 直播徽章、HUD 加玩家即時名次同速度（km/h）、手機保留精簡排名。
- 存檔碼可用：修復 33-bit 封裝 bug——舊版 Wins 用 `<<31` 超出 JS 32-bit 位移，贏 2 場會編碼成 0 場；改算術封裝，0/1 勝舊碼兼容。複製加 fallback，輸入容許空格/連字號，本機存檔載入前驗證結構。
- 無明顯 bug：換騎師/開賽唔再重抽對手（投注馬唔會變）、派彩用落注時鎖定賠率、騎師費+投注合共唔可超資、Three.js 載入或 WebGL 啟動失敗唔扣錢/全數退款、防重複開賽、馬主名 HTML escape。
- 測試：`node horse-legend/test.mjs`（存檔碼全範圍 round-trip、校驗拒絕、目標條、買馬到出賽循環、賠率機率總和、換騎師唔重抽、600 ticks 模擬、3D 引擎缺失唔扣錢）。
- 流程：改 code 一律經 PR 送審，review approve 後等主人正式收貨先部署；線上版維持不變。
