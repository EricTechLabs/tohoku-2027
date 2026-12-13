# Tohoku Winter Trip 2027

四人同行的 2027/01/09–01/16 東北雪國旅誌。原生 HTML/CSS/ES Modules，無建置、資料庫、登入、API 金鑰或付費服務。iPhone 測試用發行版。

## 本機啟動

在此目錄執行 `python3 -m http.server 8765 --bind 127.0.0.1`，開啟 http://127.0.0.1:8765/ 。必須透過 HTTP 或 HTTPS，不能直接開啟 index.html。離線功能需首次連線完成快取。iPhone 實機可於同 Wi-Fi 以電腦 IP 檢查一般版面，但 Service Worker 需 HTTPS（localhost 例外），完整 PWA 實機驗收待核准 Pages 部署後進行。

## 資料結構與來源

正式資料來源為使用者 17 頁 PPT 與 2026-12-13 最新需求；相同項目以需求最新確認資訊優先。PPT 不在專案內。班次是旅客已確認安排，非本網站即時查得的營運保證。

- `data/itinerary.json`：days、locations；每個 day 有穩定 id、ISO date、locationId、hotelId、events、meals、backup、description。event 以 transportId 引用交通，其他活動為 time/title/detail。locations 的座標與海拔為預報用約略位置，不是導航座標。交通頁選日期後會顯示 routeGuide，含可離線讀取的 steps、官方 sources 和備案；有車次的步驟以 transportId 與可選 transportLeg 引用交通資料。
- `data/transport.json`：唯一交通資訊來源。id/name/date/departure/arrival/route/status/notes。一般交通以日本時間顯示，航班以 departureZone / arrivalZone 標示起降地當地時間。跨日還車由 returnDate / returnDeadline 記錄，行程以 transportLeg: return 引用；非精確時刻可用「約 15:00」。狀態 booked 已訂票、confirmed 已確認、pending 待確認或待預約、planned 預計搭乘、onsite 現場購票。不可用 confirmed 暗示付款。
- `data/hotels.json`：hotels 為唯一飯店資訊來源，stays 為 checkIn/checkOut 及 hotelId 關聯。退房日不算住宿夜。
- `data/packing.json`：穩定 id/category/label。改文字應保留 ID，避免失去勾選對應。
- `data/photos.json`：照片 ID、相對路徑、圖說、作者、來源與授權。住宿與行程透過照片 ID 引用。localOnly 表示僅供此本機版本，照片檔存於被 Git 排除的 assets/images/local-preview/。
- `data/version.json`：version、updatedAt（含時區）、source、notes。每次更新填入實際時間。

匯入行李格式為 `{"schemaVersion":1,"checked":{"pack-1":true}}`。僅採用已知 ID 與布林值，匯入前會確認取代。不輸入任何私人證件內容。Safari 清除網站資料、私密模式或不同安裝容器可能影響 localStorage；利用匯出備份。網站更新不清除 localStorage。

## 更新流程

1. 先 `git status`、`git fetch origin`，工作目錄乾淨後 `git pull --ff-only`；存在未提交或不同分支修改時先釐清，不覆蓋。此版本尚無遠端，不宣稱已同步。
2. 修改所需 JSON。交通與飯店僅改唯一資料來源，行程用 ID 引用。不得更動使用者已確認安排。
3. 同時更新 `data/version.json`、`sw.js` 的 BUILD 與 CHANGELOG。每次資料變更也須升版 Service Worker，確保離線快取與程式為同一版。
4. 執行 `python3 scripts/validate.py`；JS 可執行 `node --check js/app.js` 等語法檢查。以 `/tohoku-2027/` 子路徑預覽確認。
5. 驗證無個資、預約編號、QR Code、付款資訊、憑證、原始 PPT 或未授權照片。
6. 經使用者同意才建立公開 `erictechlabs/tohoku-2027`、推送與設定 Pages。可使用 branch main / root 部署；本目錄即 repository root。既有 Crypto-Tracker 不在本專案範圍。
7. 已開啟網站會提示新版本，按「更新網站」啟用；新訪客下載新版本。版本與 JSON 採同一完整快取快照，避免離線時混用新舊資料。回到前景會檢查更新；不會在未確認時中途切換。

## 天氣

Open-Meteo Forecast API（https://open-meteo.com/en/docs），免費非商業使用，來源標示 CC BY 4.0。查詢行程當日逐時資料：溫度、體感範圍、日累積降雪與最大風速。尚未進入預報範圍不發出虛構預報；藏王街區與地藏山頂分開查詢並提供不同海拔。API 失敗時讀取相同目的地及日期的上次資料，顯示「非即時」與時間。這不是即時觀測；山區實況以官方公告為準。

## 離線與驗收

Service Worker 預先下載所有程式、六份資料、圖示及照片；任一必需資源失敗則不啟用新版。僅處理本站範圍 GET，不快取第三方導航或 API。新版本由使用者按鈕啟用，保留行李紀錄。

發布前實機檢查清單（目前尚未完成 iOS 實機驗收）：

- iPhone Safari 連線開啟，確認快取完成、日期切換、Google Maps、三種餐食與飯店內容。
- 加入主畫面，飛航模式重開，確認八天行程、交通、住宿、照片、圖示可用；天氣正確降級。
- Safari 與主畫面分別勾選、重開驗證保存；匯出及匯入備份，確認不同容器的行為。
- 發布測試新版，確認提示與手動啟用，行李紀錄不變；舊版在離線時仍能使用。
- iPad、Mac Safari、Windows Edge/Chrome 檢查 RWD、深色、鍵盤焦點與減少動態。

## 尚待補齊

古勢起屋別館上下山接駁的確切集合位置仍待確認。參拜受付、站點與業者公告連結已加入，出發前仍以當日公告為準。本版圖片均有明確來源與授權。松島及兩間飯店的本機參考照片已自發行版移除。
