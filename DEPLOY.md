# 東北雪國之旅部署說明

| 項目 | 設定 |
| --- | --- |
| GitHub Repository | `EricTechLabs/tohoku-2027` |
| 可見性 | Public |
| 正式分支 | `main` |
| 網站入口 | Repository 根目錄的 `index.html` |
| GitHub Pages | Deploy from a branch，`main`，`/(root)` |
| 預定網址 | https://erictechlabs.github.io/tohoku-2027/ |
| 首次測試版 | `0.4.5`，版本記錄在 `assets/data/version.json` |

部署規則參考 [Crypto-Tracker 的部署文件](https://github.com/EricTechLabs/Crypto-Tracker/blob/main/DEPLOY.md)。本專案有自己的 Repository。首次建立、啟用 Pages 與後續變更設定依使用者明確授權執行。

## 本機啟動

在此目錄執行 `python3 -m http.server 8765 --bind 127.0.0.1`，開啟 http://127.0.0.1:8765/ 。必須透過 HTTP 或 HTTPS，不能直接開啟 index.html。離線功能需首次連線完成快取。iPhone 實機可於同 Wi-Fi 以電腦 IP 檢查一般版面，但 Service Worker 需 HTTPS（localhost 例外），完整 PWA 實機驗收待核准 Pages 部署後進行。

## 資料結構與來源

正式資料來源為使用者 17 頁 PPT 與 2026-12-13 最新需求；相同項目以需求最新確認資訊優先。PPT 不在專案內。班次是旅客已確認安排，非本網站即時查得的營運保證。

- `assets/data/itinerary.json`：days、locations；每個 day 有穩定 id、ISO date、locationId、hotelId、events、meals、backup、description。event 以 transportId 引用交通，其他活動為 time/title/detail。locations 的座標與海拔為預報用約略位置，不是導航座標。交通頁選日期後會顯示 routeGuide，含可離線讀取的 steps、官方 sources 和備案；有車次的步驟以 transportId 與可選 transportLeg 引用交通資料。
- `assets/data/transport.json`：唯一交通資訊來源。id/name/date/departure/arrival/route/status/notes。一般交通以日本時間顯示，航班以 departureZone / arrivalZone 標示起降地當地時間。跨日還車由 returnDate / returnDeadline 記錄，行程以 transportLeg: return 引用；非精確時刻可用「約 15:00」。狀態 booked 已訂票、confirmed 已確認、pending 待確認或待預約、planned 預計搭乘、onsite 現場購票。不可用 confirmed 暗示付款。
- `assets/data/hotels.json`：hotels 為唯一飯店資訊來源，stays 為 checkIn/checkOut 及 hotelId 關聯。退房日不算住宿夜。
- `assets/data/packing.json`：穩定 id/category/label。改文字應保留 ID，避免失去勾選對應。
- `assets/data/photos.json`：照片 ID、相對路徑、圖說、作者、來源與授權。住宿與行程透過照片 ID 引用。localOnly 表示僅供此本機版本，照片檔存於被 Git 排除的 assets/images/local-preview/。
- `assets/data/version.json`：version、updatedAt（含時區）、source、notes。每次更新填入實際時間。

匯入行李格式為 `{"schemaVersion":1,"checked":{"pack-1":true}}`。僅採用已知 ID 與布林值，匯入前會確認取代。不輸入任何私人證件內容。Safari 清除網站資料、私密模式或不同安裝容器可能影響 localStorage；利用匯出備份。網站更新不清除 localStorage。

## 從本機預覽到發布

1. 使用者說「確認更新本機」後才修改本機預覽。上傳 GitHub 及公開部署另依使用者明確授權執行。
2. 發布前核對 Repository、`main` 和根目錄的 `index.html`。若 Repository 已存在，先取得最新的 `main`，比對 `assets/data/version.json` 與行程 JSON，保留其他聊天已確認的修改。
3. 只整理已確認的版本。公開包須排除原始 PPT、憑證、預約編號、QR Code、私人票券及未取得公開使用許可的照片。移除照片時也要移除 JSON 引用與 `sw.js` 的離線清單項目。
4. 在 Repository 根目錄執行 `python3 assets/maintenance/validate.py`。確保 `assets/data/version.json`、`sw.js` 的 BUILD 與 `assets/maintenance/CHANGELOG.md` 版本一致。核對子路徑 `/tohoku-2027/` 的入口及離線資源。
5. 將完整發行檔案提交至 `main`。根目錄含 `index.html`、`sw.js`、`manifest.webmanifest`、`.nojekyll`、`assets/`。解壓後的檔案應放在根目錄。
6. 首次發布時在 Repository 的 **Settings → Pages** 選 **Deploy from a branch → main → /(root)**，儲存後確認部署工作成功。後續更新合併到相同來源分支後，由既有 Pages 設定重新部署。 [GitHub Pages 官方操作](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 確認發布結果

- 確認 HTTPS 網址能開啟，頁尾版本與本次發布相符。
- 確認 `sw.js`、Manifest、圖示、JSON 與照片能從 `/tohoku-2027/` 正常讀取。
- 回報 Repository、分支、版本、已變更檔案、Commit SHA 與訊息，以及經驗證的網址。

## iPhone 測試

1. 用 Safari 開啟正式網址，等頁面提示離線快取完成。
2. 從分享選單選「加入主畫面」，從主畫面開啟一次。
3. 開啟飛航模式，關閉後再從主畫面開啟。確認每日行程、交通逐步指引、照片與住宿仍可讀取。
4. 勾選一項行李後重新開啟，確認紀錄仍在。試用「查看當日交通」與「返回當日行程」，確認兩邊是同一日期。Google Maps 與即時天氣需要網路。
