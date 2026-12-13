const fs = require("fs");
const path = require("path");
const { CURRENT_YEAR, CAMPUSES } = require("./data/campuses");

const ROOT_DIR = __dirname;

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeHtmlFile(relPath, html) {
  const fullPath = path.join(ROOT_DIR, relPath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, html, "utf8");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderLayout({ title, campus, activeNav, contentHtml, rootPrefix, extraScripts = "" }) {
  const themeStyle = campus
    ? `:root { --primary: ${campus.theme.primary}; --secondary: ${campus.theme.secondary}; --accent: ${campus.theme.accent}; }`
    : "";

  const headerTitle = campus ? campus.name : "模擬多校校園網站入口";
  const headerSub = campus
    ? `${campus.englishName}｜${campus.tagline}`
    : "AI 校園助手（Campus AI Copilot）比賽 Demo 專用多校靜態網站";

  const navLinks = campus
    ? [
        { key: "home", label: "學校首頁", href: `${rootPrefix}schools/${campus.slug}/index.html` },
        { key: "announcements", label: "公開公告", href: `${rootPrefix}schools/${campus.slug}/announcements.html` },
        { key: "dorm", label: "宿舍資訊", href: `${rootPrefix}schools/${campus.slug}/dorm.html` },
        { key: "calendar", label: "校務行事曆", href: `${rootPrefix}schools/${campus.slug}/calendar.html` },
        { key: "lms", label: "教學平台", href: `${rootPrefix}schools/${campus.slug}/lms.html` },
        { key: "portal", label: "← 多校總覽", href: `${rootPrefix}index.html` }
      ]
    : [
        { key: "portal", label: "多校總覽", href: `${rootPrefix}index.html` },
        ...CAMPUSES.map((c) => ({
          key: c.slug,
          label: c.name,
          href: `${rootPrefix}schools/${c.slug}/index.html`
        }))
      ];

  const navHtml = navLinks
    .map(
      (n) =>
        `<a href="${n.href}" class="${activeNav === n.key ? "active" : ""}">${escapeHtml(n.label)}</a>`
    )
    .join("");

  const footerText = campus
    ? `${campus.name}（比賽 Demo 虛構模擬校網）｜地址：${campus.contact.address}｜電話：${campus.contact.phone}｜信箱：${campus.contact.email}`
    : "模擬多校校園網站（純靜態版，支援 GitHub Pages）｜僅供 AI 校園助手比賽 Demo 測試使用，所有學校與資料皆為虛構";

  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="icon" type="image/svg+xml" href="${rootPrefix}favicon.svg" />
  <link rel="stylesheet" href="${rootPrefix}public/styles.css" />
  ${themeStyle ? `<style>${themeStyle}</style>` : ""}
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div>
        <div class="brand-title">${escapeHtml(headerTitle)}</div>
        <div class="brand-sub">${escapeHtml(headerSub)}</div>
      </div>
      <nav class="nav">${navHtml}</nav>
    </div>
  </header>
  <main class="container">${contentHtml}</main>
  <footer class="footer">${escapeHtml(footerText)}</footer>
  ${extraScripts}
</body>
</html>
`;
}

function renderPortalPage() {
  const rootPrefix = "./";
  const schoolCards = CAMPUSES.map((c) => {
    const demoUser = c.lms.accounts[0];
    const pastCount = c.announcements.filter((a) => a.year < CURRENT_YEAR).length;
    return `
      <div class="card">
        <span class="badge badge-current">${escapeHtml(c.theme.badge)}</span>
        <span class="badge badge-past">含 ${pastCount} 筆歷年舊資料測試</span>
        <h2 style="margin-top:8px;">${escapeHtml(c.name)}</h2>
        <div class="meta">${escapeHtml(c.englishName)}</div>
        <p style="margin-bottom:12px;">${escapeHtml(c.tagline)}</p>
        <p class="meta">
          <strong>模擬教學平台：</strong>${escapeHtml(c.lms.name)}<br />
          <strong>測試帳號：</strong><code>${escapeHtml(demoUser.account)}</code> ／
          <strong>密碼：</strong><code>${escapeHtml(demoUser.password)}</code>
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <a class="btn" href="${rootPrefix}schools/${c.slug}/index.html">進入校網首頁</a>
          <a class="btn btn-outline" href="${rootPrefix}schools/${c.slug}/lms.html">教學平台頁</a>
        </div>
      </div>
    `;
  }).join("");

  const html = `
    <section class="hero">
      <h1>🎓 模擬多校校園網站（比賽 Demo 專用）</h1>
      <p>本網站為純靜態架構（可直接部署至 GitHub Pages），提供 3 所完全虛構的大學網站、公開公告（含 ${CURRENT_YEAR} 最新資料與刻意保留的歷年舊公告）、宿舍床墊尺寸、校務行事曆與一次性教學平台登入驗證，供 Chrome 擴充功能「AI 校園助手」即時抓取並附上可點擊來源連結。</p>
    </section>

    <div class="grid">${schoolCards}</div>

    <div class="card">
      <h2>🔌 擴充功能串接靜態資料一覽</h2>
      <table>
        <thead>
          <tr><th>檔案與路徑</th><th>用途</th><th>檢視連結</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>GET ./data/campuses.json</code></td>
            <td>公開校網 RAG 檢索與一次性 LMS 驗證資料來源（JSON，免後端）</td>
            <td><a href="${rootPrefix}data/campuses.json" target="_blank">檢視 campuses.json</a></td>
          </tr>
          <tr>
            <td><code>./schools/&lt;slug&gt;/dorm.html</code></td>
            <td>各校宿舍床墊尺寸與住宿規定頁（AI 來源連結直達）</td>
            <td><a href="${rootPrefix}schools/starlight/dorm.html">星辰科大宿舍頁</a> ／ <a href="${rootPrefix}schools/harborbay/dorm.html">海灣大學宿舍頁</a></td>
          </tr>
          <tr>
            <td><code>./schools/&lt;slug&gt;/lms.html</code></td>
            <td>純前端一次性教學平台驗證頁（無 Cookie / Session 留存）</td>
            <td><a href="${rootPrefix}schools/starlight/lms.html">前往 StarLearn 教學平台</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  return renderLayout({
    title: "模擬多校校園網站入口",
    campus: null,
    activeNav: "portal",
    contentHtml: html,
    rootPrefix
  });
}

function renderSchoolHome(campus) {
  const rootPrefix = "../../";
  const latest = campus.announcements.slice(0, 4);
  const annCards = latest
    .map(
      (a) => `
      <div class="card">
        <span class="badge ${a.year >= CURRENT_YEAR ? "badge-current" : "badge-past"}">
          ${a.year >= CURRENT_YEAR ? `${a.year} 最新公告` : `${a.year} 歷年資料`}
        </span>
        <span class="badge badge-cat">${escapeHtml(a.category)}</span>
        <h3 style="margin-top:8px;">
          <a href="${rootPrefix}schools/${campus.slug}/announcements/${a.id}.html">${escapeHtml(a.title)}</a>
        </h3>
        <div class="meta">發布日期：${escapeHtml(a.date)}</div>
        <p>${escapeHtml(a.summary)}</p>
      </div>
    `
    )
    .join("");

  const html = `
    <section class="hero">
      <h1>歡迎來到 ${escapeHtml(campus.name)}</h1>
      <p>${escapeHtml(campus.tagline)}｜115 學年度（${CURRENT_YEAR}）官方模擬入口網站</p>
    </section>

    <div class="grid">
      <div class="card">
        <h3>🛏️ 學生宿舍與床墊尺寸</h3>
        <p>${escapeHtml(campus.dorm.summary)}</p>
        <p style="margin-top:12px;"><a class="btn" href="${rootPrefix}schools/${campus.slug}/dorm.html">查看完整規格</a></p>
      </div>
      <div class="card">
        <h3>📅 115 學年度校務行事曆</h3>
        <p>${escapeHtml(campus.calendar.academicYear)}重要日程、開學日、期中期末考週與放假資訊。</p>
        <p style="margin-top:12px;"><a class="btn" href="${rootPrefix}schools/${campus.slug}/calendar.html">查看行事曆</a></p>
      </div>
      <div class="card">
        <h3>🔐 ${escapeHtml(campus.lms.name)}</h3>
        <p>查詢個人修課時間、期中期末考範圍、作業期限與課程講義 PDF。</p>
        <p style="margin-top:12px;"><a class="btn" href="${rootPrefix}schools/${campus.slug}/lms.html">前往教學平台</a></p>
      </div>
    </div>

    <h2 style="margin-bottom:14px;">📢 最新與歷年校務公告</h2>
    <div class="grid">${annCards}</div>
  `;

  return renderLayout({
    title: `${campus.name} — 官方首頁`,
    campus,
    activeNav: "home",
    contentHtml: html,
    rootPrefix
  });
}

function renderAnnouncementsPage(campus) {
  const rootPrefix = "../../";
  const rows = campus.announcements
    .map(
      (a) => `
      <div class="card" style="margin-bottom:16px;">
        <span class="badge ${a.year >= CURRENT_YEAR ? "badge-current" : "badge-past"}">
          ${a.year >= CURRENT_YEAR ? `${a.year} 最新公告` : `${a.year} 過往年份資料`}
        </span>
        <span class="badge badge-cat">${escapeHtml(a.category)}</span>
        <h3 style="margin-top:8px;">
          <a href="${rootPrefix}schools/${campus.slug}/announcements/${a.id}.html">${escapeHtml(a.title)}</a>
        </h3>
        <div class="meta">發布日期：${escapeHtml(a.date)}</div>
        <p>${escapeHtml(a.summary)}</p>
      </div>
    `
    )
    .join("");

  const html = `
    <h1 style="margin-bottom:8px;">📢 ${escapeHtml(campus.name)} 公開公告</h1>
    <p class="meta" style="margin-bottom:18px;">包含 ${CURRENT_YEAR} 最新年度公告與過往年份參考公告，點擊標題可檢視完整全文。</p>
    ${rows}
  `;

  return renderLayout({
    title: `${campus.name} — 公開公告`,
    campus,
    activeNav: "announcements",
    contentHtml: html,
    rootPrefix
  });
}

function renderAnnouncementDetail(campus, ann) {
  const rootPrefix = "../../../";
  const pastNotice =
    ann.year < CURRENT_YEAR
      ? `<div class="notice-past">⚠️ 注意：本公告發布於 <strong>${ann.year} 年</strong>，目前校網尚未發布 ${CURRENT_YEAR} 年度更新版本，內容僅供歷年參考。</div>`
      : "";

  const html = `
    <div style="margin-bottom:14px;">
      <a href="${rootPrefix}schools/${campus.slug}/announcements.html">← 返回公開公告列表</a>
    </div>
    <article class="card">
      <span class="badge ${ann.year >= CURRENT_YEAR ? "badge-current" : "badge-past"}">${ann.year} 年度</span>
      <span class="badge badge-cat">${escapeHtml(ann.category)}</span>
      <h1 style="margin:10px 0 8px;">${escapeHtml(ann.title)}</h1>
      <div class="meta">發布日期：${escapeHtml(ann.date)}</div>
      ${pastNotice}
      <div class="pre-content">${escapeHtml(ann.content)}</div>
    </article>
  `;

  return renderLayout({
    title: `${ann.title} — ${campus.name}`,
    campus,
    activeNav: "announcements",
    contentHtml: html,
    rootPrefix
  });
}

function renderDormPage(campus) {
  const rootPrefix = "../../";
  const tableRows = campus.dorm.buildings
    .map(
      (b) => `
      <tr>
        <td><strong>${escapeHtml(b.name)}</strong></td>
        <td>${escapeHtml(b.roomType)}</td>
        <td>${escapeHtml(b.bedFrameSize)}</td>
        <td><strong>${escapeHtml(b.recommendedMattress)}</strong></td>
        <td>${escapeHtml(b.recommendedThickness)}</td>
        <td>${escapeHtml(b.feePerSemester)}</td>
      </tr>
    `
    )
    .join("");

  const rulesHtml = campus.dorm.rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("");

  const html = `
    <div class="card" style="margin-bottom:20px;">
      <span class="badge badge-current">${campus.dorm.year} 最新版</span>
      <h1 style="margin:10px 0 6px;">🛏️ ${escapeHtml(campus.dorm.title)}</h1>
      <div class="meta">更新日期：${escapeHtml(campus.dorm.updatedAt)}</div>
      <p style="margin-bottom:14px;">${escapeHtml(campus.dorm.summary)}</p>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>宿舍別</th>
              <th>房型</th>
              <th>床板實測尺寸</th>
              <th>建議床墊尺寸</th>
              <th>建議厚度</th>
              <th>每學期宿費</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h2>📌 住宿生活與門禁規定</h2>
      <ul class="list">${rulesHtml}</ul>
    </div>
  `;

  return renderLayout({
    title: `${campus.name} — 宿舍資訊`,
    campus,
    activeNav: "dorm",
    contentHtml: html,
    rootPrefix
  });
}

function renderCalendarPage(campus) {
  const rootPrefix = "../../";
  const rows = campus.calendar.events
    .map(
      (e) => `
      <tr>
        <td style="width:240px;"><strong>${escapeHtml(e.date)}</strong></td>
        <td>${escapeHtml(e.title)}</td>
      </tr>
    `
    )
    .join("");

  const html = `
    <div class="card">
      <span class="badge badge-current">${campus.calendar.year} 學年度</span>
      <h1 style="margin:10px 0 6px;">📅 ${escapeHtml(campus.calendar.title)}</h1>
      <div class="meta">${escapeHtml(campus.calendar.academicYear)}｜更新日期：${escapeHtml(campus.calendar.updatedAt)}</div>
      <table>
        <thead>
          <tr><th>日期</th><th>重要行事項目</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;

  return renderLayout({
    title: `${campus.name} — 校務行事曆`,
    campus,
    activeNav: "calendar",
    contentHtml: html,
    rootPrefix
  });
}

function renderLmsPage(campus) {
  const rootPrefix = "../../";
  const demoUser = campus.lms.accounts[0];
  const html = `
    <div class="card" style="margin-bottom:20px;">
      <span class="badge badge-current">一次性驗證 Demo</span>
      <h1 style="margin:10px 0 6px;">🔐 ${escapeHtml(campus.lms.name)}</h1>
      <p class="meta">${escapeHtml(campus.lms.subtitle)}</p>
      <div class="notice-past" style="margin-top:12px;">
        💡 <strong>比賽 Demo 測試帳密</strong>：帳號 <code>${escapeHtml(demoUser.account)}</code> ／ 密碼 <code>${escapeHtml(demoUser.password)}</code>（本系統僅做一次性驗證查詢，不寫入任何 Cookie、Session 或 LocalStorage）
      </div>

      <form id="lms-login-form" class="form-box" data-school-slug="${escapeHtml(campus.slug)}" data-school-name="${escapeHtml(campus.name)}" data-data-url="${rootPrefix}data/campuses.json">
        <div class="form-group">
          <label for="lms-account">學生帳號</label>
          <input id="lms-account" type="text" placeholder="請輸入帳號，例如 ${escapeHtml(demoUser.account)}" required autocomplete="off" />
        </div>
        <div class="form-group">
          <label for="lms-password">密碼</label>
          <input id="lms-password" type="password" placeholder="請輸入密碼" required autocomplete="off" />
        </div>
        <div id="lms-error" class="error-msg hidden"></div>
        <button type="submit" class="btn">驗證並檢視個人課表與考試</button>
      </form>
    </div>

    <section id="lms-result" class="hidden">
      <div class="card" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div id="lms-student-banner" style="font-weight:600;"></div>
        <button id="lms-logout-btn" class="btn btn-outline">清除顯示（立即登出）</button>
      </div>
      <div id="lms-course-list" class="grid"></div>
    </section>
  `;

  return renderLayout({
    title: `${campus.name} — ${campus.lms.name}`,
    campus,
    activeNav: "lms",
    contentHtml: html,
    rootPrefix,
    extraScripts: `<script src="${rootPrefix}data/campuses-browser.js"></script>\n  <script src="${rootPrefix}public/lms.js"></script>`
  });
}

function build() {
  const jsonPayload = {
    currentYear: CURRENT_YEAR,
    campuses: CAMPUSES
  };

  // 1. 輸出純靜態 JSON 與瀏覽器備援腳本（支援 GitHub Pages 與 file:// 預覽）
  const jsonText = JSON.stringify(jsonPayload, null, 2);
  fs.writeFileSync(path.join(ROOT_DIR, "data", "campuses.json"), jsonText + "\n", "utf8");
  fs.writeFileSync(
    path.join(ROOT_DIR, "data", "campuses-browser.js"),
    `window.MOCK_CAMPUSES_DATA = ${jsonText};\n`,
    "utf8"
  );

  // 2. 輸出多校總覽首頁
  writeHtmlFile("index.html", renderPortalPage());

  // 3. 輸出各虛構大學靜態 HTML 頁面
  let pageCount = 1;
  for (const campus of CAMPUSES) {
    const base = path.join("schools", campus.slug);
    writeHtmlFile(path.join(base, "index.html"), renderSchoolHome(campus));
    writeHtmlFile(path.join(base, "announcements.html"), renderAnnouncementsPage(campus));
    writeHtmlFile(path.join(base, "dorm.html"), renderDormPage(campus));
    writeHtmlFile(path.join(base, "calendar.html"), renderCalendarPage(campus));
    writeHtmlFile(path.join(base, "lms.html"), renderLmsPage(campus));
    pageCount += 5;

    for (const ann of campus.announcements) {
      writeHtmlFile(
        path.join(base, "announcements", `${ann.id}.html`),
        renderAnnouncementDetail(campus, ann)
      );
      pageCount += 1;
    }
  }

  console.log(`✅ 靜態網站建置完成！共產生 ${pageCount} 個 HTML 頁面與 data/campuses.json。`);
}

build();
