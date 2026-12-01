# CLASSIFIED ARCHIVE — v0.2.0

靜態 HTML / CSS / JavaScript 網站，公開資料由 Supabase 提供。

## 專案檔案
- `index.html`：前台頁面結構
- `styles.css`：視覺樣式
- `script.js`：前台資料讀取與互動
- `supabase-config.js`：Supabase Project URL 與 Publishable key

## Supabase 設定
`supabase-config.js` 目前已填入本專案的 Project URL 與 Publishable key。Publishable key 是設計給前端使用的公開金鑰；請勿將 `service_role` 或 `secret` key 放入任何前端檔案。資料安全依賴 Supabase Auth 與 RLS policies。

前台目前只讀取六個分類資料表中 `status = 'published'` 的資料。草稿不會顯示在公開網站。

## 部署
將專案檔案放在 GitHub repository 根目錄，再由 Vercel 匯入部署。Framework 選 Other，Build Command 留空，Output Directory 使用預設值。

## 後續功能
管理員登入、草稿新增／編輯／發布、圖片上傳與檔案解鎖互動將在下一階段加入。
