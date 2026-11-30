# CLASSIFIED ARCHIVE — v0.1.0

這是一個不依賴框架的靜態網站起始專案，使用 HTML、CSS、JavaScript 製作。

## 本機預覽
直接用瀏覽器開啟 `index.html` 即可預覽。若要使用本機伺服器，可在此資料夾執行：
```bash
python -m http.server 8000
```
再開啟 `http://localhost:8000`。

## 部署到 Vercel
1. 建立 GitHub 帳號，新增一個 repository。
2. 將本資料夾內的四個檔案上傳至 repository 根目錄。
3. 登入 Vercel，選擇 Add New → Project。
4. 匯入剛才的 GitHub repository。
5. Framework Preset 選 Other；Build Command 與 Output Directory 留空（或依 Vercel 靜態網站預設值）。
6. 按 Deploy。完成後會取得 `*.vercel.app` 網址。

## 修改資料
目前 `script.js` 中的 `directories` 物件放置各分類的示範資料。後續可將它改成獨立 JSON 檔，並擴充人物詳情頁、關係圖、圖片檢視與檔案權限介面。

注意：目前「機密檔案」只是視覺與前端展示概念，沒有真正的帳號驗證或資料安全保護。不要把私人資料當成受保護內容上傳。
