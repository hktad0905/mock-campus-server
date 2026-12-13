# 🎓 模擬多校校園網站（純靜態版，支援 GitHub Pages）

專為 **「AI 校園助手（Campus AI Copilot）」Chrome 擴充功能比賽 Demo** 設計的多校模擬網站。  
已全面改為**純靜態網站架構（HTML / CSS / JS / JSON，完全不需後端伺服器）**，所有連結均採用相對路徑，可直接推送到 GitHub 並開啟 **GitHub Pages** 免費上線，同時保留原有全部功能。

---

## ✨ 保留的完整功能

- **3 所差異化虛構大學網站（共 28 個靜態 HTML 頁面）**：
  - **星辰科技大學**（`schools/starlight/`）：首頁、公開公告列表與單篇公告頁、宿舍與床墊尺寸、115 學年度行事曆、StarLearn 教學平台登入頁。
  - **海灣大學**（`schools/harborbay/`）：差異化宿舍尺寸（觀海樓 100×195 cm）、公開公告、行事曆、BayClass 教學平台。
  - **青嵐藝術大學**（`schools/azuremist/`）：嵐山宿規格、藝術館與畢製補助公告、行事曆、ArtSpace 教學平台。
- **歷年資料提醒測試情境**：每校皆保留僅有 2023／2024 年份的舊公告（如星辰科大 2024 停車證／學餐公告），供 AI 驗證歷年舊資料提醒。
- **純前端一次性教學平台驗證**：各校 `lms.html` 直接在瀏覽器讀取 `data/campuses.json` 進行帳密比對（不寫入任何 Cookie、Session 或 LocalStorage），支援錯誤密碼拒絕與立即登出清空。
- **擴充功能免後端整合**：擴充功能直接抓取 `data/campuses.json`，在本地端完成 RAG 檢索與一次性驗證，並附上可點擊直達該網頁的真實 URL。

---

## 🚀 部署到 GitHub Pages 步驟

1. 在 GitHub 建立一個新的公開 Repository（例如：`mock-campus-server`）。
2. 在本資料夾執行以下指令推送至 GitHub：
   ```powershell
   cd D:\project\mock-campus-server
   git init
   git branch -M main
   git add .
   git commit -m "feat: 初始化純靜態模擬多校校園網站"
   git remote add origin https://github.com/216003/mock-campus-server.git
   git push -u origin main
   ```
   *(若你的 repo 名稱不同，請將上方網址中的 `mock-campus-server` 換成實際名稱。)*
3. 打開該 GitHub Repository 頁面 ➔ **Settings** ➔ 左側 **Pages**：
   - **Source** 選擇 `Deploy from a branch`
   - **Branch** 選擇 `main` 與 `/ (root)` ➔ 按 **Save**。
4. 等待約 1～2 分鐘，頁面會顯示上線網址，例如：
   `https://216003.github.io/mock-campus-server/`
5. **串接 Chrome 擴充功能**：
   - 打開 `D:\github\coding101\background.js`，將第 5 行的 `CAMPUS_SITE_BASE_URL` 改成你的 GitHub Pages 網址（結尾不加 `/`）：
     ```js
     const CAMPUS_SITE_BASE_URL = "https://216003.github.io/mock-campus-server";
     ```
   - 到 `chrome://extensions/` 重新載入「AI 校園助手」，之後免開本機伺服器即可直接連線 GitHub Pages Demo！

---

## 💻 本機預覽與修改資料方式

- **本機預覽（選用）**：
  ```powershell
  cd D:\project\mock-campus-server
  node server.js
  ```
  開啟 `http://localhost:3000/` 即可預覽與 GitHub Pages 完全一致的靜態網站。
- **修改學校資料後重新產出靜態頁面**：
  編輯 `data/campuses.js` 後執行：
  ```powershell
  node build.js
  ```
  即會自動重新產出所有 28 個 HTML 頁面與 `data/campuses.json`。

---

## 🏫 內建虛構大學與 Demo 測試帳密

| 學校名稱（支援簡稱） | 官網首頁 | 宿舍資訊頁 | 教學平台登入頁 | Demo 測試帳密 |
| :--- | :--- | :--- | :--- | :--- |
| **星辰科技大學**（星辰科大） | `schools/starlight/index.html` | `schools/starlight/dorm.html` | `schools/starlight/lms.html` | `S115001` / `demo1234` |
| **海灣大學**（海灣大） | `schools/harborbay/index.html` | `schools/harborbay/dorm.html` | `schools/harborbay/lms.html` | `H115002` / `bay2026` |
| **青嵐藝術大學**（青嵐藝大） | `schools/azuremist/index.html` | `schools/azuremist/dorm.html` | `schools/azuremist/lms.html` | `A115003` / `art2026` |

---

## 📁 檔案結構

```text
mock-campus-server/
├── index.html                 # 多校總覽入口頁（GitHub Pages 首頁）
├── favicon.svg                # 網站圖示
├── .nojekyll                  # 停用 GitHub Pages Jekyll 處理，原樣輸出靜態檔
├── schools/                   # 3 所虛構大學的靜態 HTML 頁面（共 27 頁）
│   ├── starlight/
│   ├── harborbay/
│   └── azuremist/
├── data/
│   ├── campuses.json          # 靜態結構化資料（供擴充功能與前端 LMS 讀取）
│   ├── campuses-browser.js    # file:// 直接雙擊開啟用之備援資料
│   └── campuses.js            # 資料原始檔（修改後執行 node build.js 重建）
├── public/
│   ├── styles.css             # 共用樣式表
│   └── lms.js                 # 純前端一次性教學平台驗證腳本
├── build.js                   # 靜態網站重建腳本（零依賴）
├── server.js                  # 本機靜態預覽伺服器（選用，免裝套件）
└── README.md                  # 本說明文件
```
