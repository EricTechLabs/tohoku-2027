# 東北雪國之旅部署說明

| 項目 | 設定 |
| --- | --- |
| GitHub Repository | `EricTechLabs/tohoku-2027` |
| 可見性 | Public |
| 正式分支 | `main` |
| 網站入口 | Repository 根目錄的 `index.html` |
| GitHub Pages | Deploy from a branch，`main`，`/(root)` |
| 預定網址 | https://erictechlabs.github.io/tohoku-2027/ |
| 首次測試版 | `0.4.5`，版本記錄在 `data/version.json` |

部署規則參考 [Crypto-Tracker 的部署文件](https://github.com/EricTechLabs/Crypto-Tracker/blob/main/DEPLOY.md)。本專案有自己的 Repository。首次建立、啟用 Pages 與後續變更設定依使用者明確授權執行。

## 從本機預覽到發布

1. 使用者說「確認更新本機」後才修改本機預覽。上傳 GitHub 及公開部署另依使用者明確授權執行。
2. 發布前核對 Repository、`main` 和根目錄的 `index.html`。若 Repository 已存在，先取得最新的 `main`，比對 `data/version.json` 與行程 JSON，保留其他聊天已確認的修改。
3. 只整理已確認的版本。公開包須排除原始 PPT、憑證、預約編號、QR Code、私人票券及未取得公開使用許可的照片。移除照片時也要移除 JSON 引用與 `sw.js` 的離線清單項目。
4. 在 Repository 根目錄執行 `python3 scripts/validate.py`。確保 `data/version.json`、`sw.js` 的 BUILD 與 `CHANGELOG.md` 版本一致。核對子路徑 `/tohoku-2027/` 的入口及離線資源。
5. 將完整發行檔案提交至 `main`。根目錄含 `index.html`、`sw.js`、`manifest.webmanifest`、`.nojekyll`、`css/`、`js/`、`data/` 與 `assets/`。解壓後的檔案應放在根目錄。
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
