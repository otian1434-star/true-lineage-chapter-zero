# 真天堂・第零章 官方網站

本網站全部資料獨立放在此目錄，不與曜舞、胤天、凜夜或其他網站共用設定。

官方網站：https://otian1434-star.github.io/true-lineage-chapter-zero/

獨立 GitHub repo：https://github.com/otian1434-star/true-lineage-chapter-zero

## 開啟網站

直接用瀏覽器開啟 `index.html` 即可使用首頁、公告、五種職業介紹和遊戲百科。資料及圖示已儲存在本機，離線時會使用系統備用字體。

需要 HTTP 預覽時，在此目錄執行 `npm start`，網址為 `http://127.0.0.1:4173`。按 Ctrl+C 結束。網站不需要編譯步驟，也不需要安裝套件才能直接開啟 HTML。

## 目前內容

- 暗色奇幻首頁、中英文 LOGO、原創城堡騎士主視覺。
- 公告列表與內容頁、常見問題、遊戲介紹、王族／騎士／妖精／法師／盜賊分頁。
- 首頁主打「全新第五職業－盜賊」，專區連至 10 個專屬技能與盜賊新手教學。
- 五職業新手教學：共通起步、配點方向、操作流程、配裝與資源、技能查詢與常見失誤。
- 百科收錄怪物 422、道具 536、魔法 120、製作 60 筆，共 1,138 筆。
- 搜尋、分類／地區／職業篩選、排序、分頁、詳情視窗。
- 怪物掉落到道具、道具到怪物與製作配方的交叉查閱。
- 配方材料槽位、擇一材料、產出數量、成功率與製作 NPC。
- LINE 官方 `@066aoygd`、玩家討論區連結。
- 24 小時自動贊助準備中入口。
- 頁尾阿柴美工文宣及 LINE、天堂123 動態 GIF 與連結。
- 手機尺寸適用的選單、排版與可橫向捲動的資料表。

## 修改設定

修改 `config.js`：

| 欄位 | 用途 |
| --- | --- |
| `links.line` | 官方 LINE 連結 |
| `links.community` | 玩家討論區 |
| `links.sponsor` | 贊助網址，目前為 `null`，填入後首頁入口會直接導向平台 |
| `links.download` | 遊戲下載網址，目前為 `null` |
| `openingDate` | 預定開服時間，目前為 2026/12/26（六）20:00（台灣時間） |
| `rates` | 經驗 3 倍、金幣 2 倍、掉落 2 倍 |
| `announcements` | 公告內容與日期，包含封測須知及預定開服時間 |
| `faqs` | 常見問題頁的問答內容；未確認的本服資訊保留待公告 |

## 百科來源與限制

百科資料取自 NCSOFT 公開資料快照；使用者於 2026-12-03 確認目前已收錄資料作為真天堂本服設定。怪物、魔法及製作取得完整公開列表；道具另解析掉落、魔法書及製作引用。不能宣稱涵蓋未公開的全部遊戲資料。11 筆道具和日光術缺少來源詳情，保留可取得的名稱及列表欄位。未公開 HP、MP 或掉落機率，不補造數值。重新擷取外部資料前，須確認本服同步採用。

目前已快取 942 張官方圖示，全部圖示參照均採本機路徑。

盜賊介紹依[官方特里亞更新頁](https://lineageclassic.plaync.com/zh-tw/conts/261111_update#section-8)繁中圖像整理，包含雙匕首／小袋兩種裝備組合與四組技能概要。魔法百科已於 2026-12-02 重新取得官方 120 筆列表與詳情，包含 10 個盜賊專屬技能及學習條件。已收錄資料作為本服設定；技能實際開放時程與後續調整以本服公告為準。

6Sword 與 HIVEARY 提供延伸查閱連結，未搬運其完整資料庫與攻略全文。詳見 `data/資料來源與欄位說明.md` 與 `data/sources.json`。

更新資料需要網路，在此目錄執行：

```powershell
node tools/refresh-encyclopedia.mjs
node tools/cache-images.mjs
```

只更新魔法時依序執行 `node tools/refresh-spells.mjs`、`node tools/complete-items.mjs`、`node tools/cache-images.mjs`。

新手教學內容位於 `data/beginner-guides.js`，各篇保留來源參考範圍與核對日期；倍率採用本服已公布的經驗 3 倍、金幣與掉落各 2 倍，新手獎勵與任務未公布的細節不捏造。

電腦規格比照 [NCSOFT 公布的系統需求](https://lineageclassic.plaync.com/zh-tw/download/index)，最低與建議規格列於常見問題；真天堂的主程式下載連結另行公告。

## 檢查

開發檢查需要 Node.js 與開發套件：`npm install`，之後執行 `npm run check` 及 `node tools/verify.mjs`。

`verify.mjs` 使用背景 DOM 模擬，不開啟或控制桌面瀏覽器。涵蓋全部 1,138 筆詳情、分頁、材料數量、掉落關聯、盜賊職業、搜尋轉義與頁尾連結；結果存於 `data/verification.json`。DOM 檢查不等同手機實機視覺驗證。

## 檔案配置

`index.html` 網站入口；`styles.css` 視覺與響應式排版；`app.js` 頁面與查詢互動；`config.js` 本服設定；`assets/` 網站圖像；`data/` 百科、來源與驗證記錄；`tools/` 資料更新及檢查工具。原始中文與英文 LOGO 資料夾保留。

## GitHub Pages 部署

使用獨立 repo `otian1434-star/true-lineage-chapter-zero`，由 `main` 分支根目錄部署。所有網站資源採相對路徑，保留 `.nojekyll`。

更新後，在本目錄確認 `git remote -v` 指向真天堂 repo，再 commit 與 push。local commit 身分固定為 `otian1434-star <otian1434-star@users.noreply.github.com>`。不可推至工作區外層的 `my-gas-link` 或其他網站 repo。

營運企劃、研究快照、生成記錄與原始設計素材留在本機，不納入公開網站。
