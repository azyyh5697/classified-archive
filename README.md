# CLASSIFIED ARCHIVE — v0.3.0

靜態 HTML / CSS / JavaScript 網站，使用 Supabase Auth、Database 與 Storage。

## 部署
將 `index.html`、`styles.css`、`script.js`、`supabase-config.js`、`README.md` 放在 GitHub repository 根目錄，再由 Vercel 部署。

## 管理後台
公開網站右上方的「管理入口」可進入登入頁。管理員需：
1. 已在 Supabase Authentication 建立 Email / Password 帳號。
2. 該帳號的 UUID 已存在於 `public.admin_users.user_id`。
3. 原始資料表的 RLS policies 允許管理員 CRUD。
4. `archive-images` Storage bucket 為 public，且已有管理員上傳政策。

登入後可管理六個分類，新增、編輯、刪除、草稿／發布及圖片上傳。訪客端只讀取已發布資料。

注意：Publishable key 可放在前端；不要將 service_role 或 secret key 放入網站。
