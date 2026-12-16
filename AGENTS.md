# 維護規則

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
