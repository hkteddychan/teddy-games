# 香港賽馬大亨：三捷傳奇

- 線上：https://game.spot.hk/horse/ （入口 game.spot.hk 第一張卡「HORSE」）
- Worker：`horse-legend`，經 game-portal service binding `G_HORSE_LEGEND` 連接
- 源碼：`index.html`（單一檔案，HTML5+CSS+JS+Three.js CDN，零外部模型/圖片）、`deploy.py`（重新部署：`python3 deploy.py`）
- 玩法：新馬主註冊（初始 HK$1,500,000、馬房容量 3）、localStorage 登入、10 位數字存檔碼（33 bits 封裝 Wins/Week/Money/HorseSeed/StatsTier/Fatigue/Checksum）、新手指南、拍賣買馬（每 4 週 4 匹 HK$40–120 萬、獸醫檢測 HK$20,000）、6 屬性育成（5 種訓練、放草休養、配備眼罩/鼻箍/鋁蹄鐵 HK$15,000）、配種 HK$250,000 基因特技、沙田/跑馬地場地途程、場地掛牌適性 S/A/B/C、評分班次五班至一班、負磅 113–135、每週養馬費 HK$18,000/匹、騎師 3 級、戰術 4 跑法、獨贏/位置投注（17.5% 抽水、上限 HK$200,000、賠率即時變）。
- 3D 直播約 60 秒：Three.js 幾何建跑道/馬/騎師/閘廂/看台，8–12 匹，玩家馬金標；鏡頭 0–8 閘廂、8–38 側面追蹤、38–54 直路低角度、54–60 Photo Finish；HUD 場次/時間/剩餘米、左側排名馬位、底部廣東話旁述；600 ticks 物理演算（速度/跑法/彎道檔位/負磅/場地/鬥心/隨機事件）；賽後派彩報告、評分疲勞、頭馬 +1。累計 3 場冠軍通關，結算 SSS（≤15 週）/SS（≤22）/S（≤30）/A/B/C。
- 快速鍵：編號按鈕按鍵盤數字 1、2、3……即揀。
- 部署記錄：2026-12-14 由 Mattermost work 頻道派工建立；部署前入口 20 隻遊戲，部署後 21 隻，portal-before.js／portal-after.js 有前後對照（只加咗 horse 一項同 binding 對應，現有網頁不改）。
- 驗證：Node DOM stub 測試（存檔碼 encode/decode round-trip、校驗拒絕、拍賣價格範圍、訓練/配備、8–12 匹場、負磅範圍、機率總和、600 ticks 模擬、評級）、線上 healthz 21 隻、/horse/ 200 且同本地 index.html 逐 byte 一致、舊遊戲 github/apex-sim/nebula-ore-rush 仍 200。
