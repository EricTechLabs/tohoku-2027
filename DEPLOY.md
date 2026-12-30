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
4. 在本機來源資料夾執行 `python3 assets/maintenance/validate.py`。確保 `assets/data/version.json`、`sw.js` 的 BUILD 與 `DEPLOY.md` 版本一致。核對子路徑 `/tohoku-2027/` 的入口及離線資源。
5. 將完整發行檔案提交至 `main`。根目錄含 `index.html`、`sw.js`、`manifest.json`。解壓後的檔案應放在根目錄。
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


## 維護規則

- 回答前查證；缺資料向使用者詢問。先列出本次變更範圍。收到使用者明確回覆「確認更新本機」後才改本機網站。上傳 GitHub 與公開部署各依使用者明確授權執行。
- 本專案獨立，禁止操作 Crypto-Tracker。
- 修改前先取得 GitHub 最新版本。先檢查工作目錄、fetch、pull --ff-only。遇衝突停止覆蓋，保留其他聊天室已確認修改。
- 使用者最新確認優先於 PPT，禁止自行改旅行安排或捏造未確認資訊。
- 所有每日時間、交通、住宿以 data JSON 為來源。交通 event 引用 transportId；住宿引用 hotelId。保留穩定 ID。
- JS 不重複寫死交通時刻。新增預約狀態需同步狀態文字與 validator。待開賣的藏王優先券絕不可標記已訂票。
- 更新資料及程式都要更新 version.json、sw.js BUILD 與 CHANGELOG，執行 assets/maintenance/validate.py 並測試子路徑。
- 公開檔案不得含姓名、電話、email、護照、預約編號、QR Code、票券、付款或密鑰。PPT 僅本機讀取，不提交。
- 圖片需確認授權，記錄作者、來源、授權與變更。照片與圖說不得錯配。
- localStorage packing key 保持相容；更新程式不得清空或改壞清單。新增版本需提供無損遷移。
- 維持 buildless 原生 HTML/CSS/JS、GitHub Pages 相對路徑、零基本成本；不加入 Supabase、登入或資料庫。
- 若新增檔案被頁面依賴，加入 sw.js FILES 確保完整離線。更新需原子安裝，不能部分升版。
- 不宣稱已實機測試，除非有實際驗收證據。

# 更新紀錄

## 0.4.20 — 2026-12-30

- 更新 DAY 5 抵達仙台後的晚間購物、店家導航及返回飯店行程。

## 0.4.19 — 2026-12-16

- 開啟或切回旅誌時自動檢查新版，完整下載後重新載入並保留目前行程頁。

## 0.4.18 — 2026-12-16

- 精簡成八個根目錄檔案，把行程與照片收進 index.html。

## 0.4.17 — 2026-12-16

- 修正整理 HTML 後的天氣程式命名衝突，讓網站可正常啟動。

## 0.4.16 — 2026-12-16

- 簡化 GitHub 根目錄，主程式與地圖函式庫收入 HTML，行程資料與維護檔案收進 assets。

## 0.4.15 — 2026-12-16

- 將網頁樣式與應用程式集中到 index.html，將維護說明併入部署文件。

## 0.4.14 — 2026-12-14

- DAY 7 路線圖預設顯示全程，飯店和還車點併入一般站點清單。

## 0.4.13 — 2026-12-14

- DAY 7 新增飯店出發點，並在松島近景提供飯店出發與 ORIX 還車快捷按鈕。

## 0.4.12 — 2026-12-14

- DAY 7 地圖預設顯示松島海岸，依魚市場、五大堂、瑞巖寺的順序走，並分開標示售票處與 1 號乘船處。

## 0.4.11 — 2026-12-14

- DAY 2–8 加入交通路線地圖，沿用手機雙欄站點與展開清單。
- 依交通方式標示路段，同一站的去回程共用地圖標記。

## 0.4.10 — 2026-12-14

- 手機版路線地圖的站點按鈕改為雙欄，超過六站時可展開清單。

## 0.4.9 — 2026-12-14

- 將 DAY 1 的機場到飯店互動路線圖移到交通頁，放在交通逐步指引上方。

## 0.4.8 — 2026-12-14

- DAY 1 新增仙台機場到飯店的互動路線圖，支援站點聚焦、全程檢視及離線路線提示。

## 0.4.7 — 2026-12-14

- DAY 7 加入松島五大堂實景照，附作者及授權並支援離線查看。

## 0.4.6 — 2026-12-14

- 旅行準備擴充為七區五十項，新增生活用品區並保留等義項目的 ID。

## 0.4.5 — 2026-12-13

- 準備 iPhone 測試用發行版，移除三張私人參考照片與快取、行程及住宿引用。

## 0.4.4 — 2026-12-13

- 首頁交通捷徑依日本日期顯示出發前、旅途中或旅程結束後的對應連結。

## 0.4.3 — 2026-12-13

- 單日交通新增「返回當日行程」，保留所選日期。
- 住宿按日只顯示當晚入住或續住，退房日不計入住宿。DAY 8 顯示「今晚無住宿」，全部保留完整住宿。

## 0.4.2 — 2026-12-13

- 每日行程標題下新增「查看當日交通」，直接開啟同日期的交通頁。

## 0.4.1 — 2026-12-13

- 逐步指引只在交通頁按日顯示，每日行程保留時間軸與交通摘要。

## 0.4.0 — 2026-12-13

- 八天統一加入可離線讀取的逐步交通指引。每日行程與按日查看的交通頁共用同一資料。
- 補上空港樓層與動線、主要換乘、乘車出口、纜車、租車、遊船、還車及返程報到。
- 加入松島灣雪景與兩家飯店的入口辨識照片，三張皆獨立於公開素材。已驗證 390 px 版面及停掉來源伺服器後重載。

## 0.3.0 — 2026-12-13

- 確認古勢起屋別館地址與導航，更新台灣虎航 IT772 / IT773 與起降地當地時間。
- 交通、住宿及每日行程共用日期列。交通和住宿保留「全部」，還車日期與住宿退房可單獨查看。
- 封面、住宿與行程共使用十張各不相同的授權雪景。刪除原非雪景照片。

## 0.2.0 — 2026-12-13

- 核對並補上住宿地址、步行交通、租車門市、站內指引、山交巴士與纜車搭乘位置。銀山館別待確認，並列本館與別館。
- 加入 7 張本地快取實景照片與逐張授權，住宿頁標明飯店建物或地區照片。
- 補上山寺冬季受付時間與松島仁王丸現場購票資訊。
- 390 px 瀏覽器驗證及伺服器停止後重新載入通過。iPhone Safari 與主畫面實機驗收待完成。

## 0.1.0 — 2026-12-13

- 建立原生五頁旅誌、RWD、系統深色模式、八天七夜資料。
- 已核對 PPT 17 頁；1/10 新幹線套用 12:45–13:16 Tsubasa 133、兩段新幹線四人已訂票。
- 1/13 高速巴士為四成人已付款訂票；山形轉乘留為備案，舊備案時刻不視為已確認。
- 藏王優先乘車券待開賣預約，三五郎小屋不列入。松島船為暫定現場購票。
- 住宿依最新資料：仙台四晚、銀山一晚、藏王兩晚，溫泉飯店均含早晚餐。
- 加入個人行李保存／匯入／匯出、預報範圍檢查、天氣失敗快取及完整 PWA 快取更新機制。
- 加入資料關聯驗證、授權來源與維護文件。本機預覽，未公開部署；iOS 實機更新及儲存驗收待完成。


# 照片授權

照片均為 Wikimedia Commons 實景，包含雪景與松島五大堂。本站使用縮圖，顯示時可能依版面裁切。

- `ginzan.jpg`｜銀山溫泉雪夜｜[さかおり](https://commons.wikimedia.org/wiki/File:Night_in_Ginzan_Onsen_town_January_2022_C.jpg)｜[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)
- `kosekiya.jpg`｜古勢起屋別館正面｜[さかおり](https://commons.wikimedia.org/wiki/File:Ginzan_Onsen_Kosekiya_Bekkan_Front_night_view.jpg)｜[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)
- `sendai-snow.jpg`｜仙台雪景｜[Marufish from Alor Setar, Malaysia](https://commons.wikimedia.org/wiki/File:DSC_0060_(2649346705).jpg)｜[CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0)
- `ginzan-dusk.jpg`｜銀山溫泉雪後暮色｜[さかおり](https://commons.wikimedia.org/wiki/File:Evening_twilight_in_Ginzan_Onsen_town_January_2022_A.jpg)｜[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)
- `ginzan-river.jpg`｜銀山溫泉街的積雪｜[さかおり](https://commons.wikimedia.org/wiki/File:Evening_twilight_Ginzan_Onsen_town_seen_from_the_guest_room_of_Kosekiya_Bekkan.jpg)｜[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)
- `zao.jpg`｜藏王樹冰｜[Raita Futo from Tokyo, Japan](https://commons.wikimedia.org/wiki/File:Mt._Zao_snow_monsters_(51843581919).jpg)｜[CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- `zao-snow.jpg`｜藏王山區雪景｜[Suicasmo](https://commons.wikimedia.org/wiki/File:Zao_20201226-1.jpg)｜[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0)
- `fox.jpg`｜宮城藏王狐狸村的狐狸｜[Raita Futo from Tokyo, Japan](https://commons.wikimedia.org/wiki/File:Fox_in_the_snow_(51901884865).jpg)｜[CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- `yamadera-snow.jpg`｜山寺仁王門雪景｜[excl-zoo](https://commons.wikimedia.org/wiki/File:Risshakuji_Nio-Gate_on_winter.jpg)｜[Public domain](https://commons.wikimedia.org/wiki/File:Risshakuji_Nio-Gate_on_winter.jpg)
- `sendai-snow-2.jpg`｜東北大學青葉山校區雪景｜[allegro Takahi](https://commons.wikimedia.org/wiki/File:%E6%9D%B1%E5%8C%97%E5%A4%A7%E5%AD%A6%E5%B7%A5%E5%AD%A6%E9%83%A8%E5%9B%B3%E6%9B%B8%E9%A4%A8%E3%81%A8%E5%89%B5%E9%80%A0%E5%B7%A5%E5%AD%A6%E3%82%BB%E3%83%B3%E3%82%BF%E3%83%BC_Jan_11,_2005.jpg)｜[CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- `matsushima-godaido.jpg`｜松島五大堂實景｜[掬茶](https://commons.wikimedia.org/wiki/File:Godaido_in_Matsushima_20181007.jpg)｜[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)｜使用 1280 px 縮圖


## Leaflet 1.9.4

BSD 2-Clause License

Copyright (c) 2010-2023, Volodymyr Agafonkin
Copyright (c) 2010-2011, CloudMade
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


## 本機來源與打包

來源位於本機 tohoku-build 資料夾。維護時先改來源的 assets/data JSON，用 python assets/maintenance/validate.py 檢查，再用 python package.py --version 版本 產出八個發行檔案。僅提交發行檔案，本機來源不上傳。現有 GitHub Pages 發布來源繼續使用 main 根目錄。
