document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("lms-login-form");
  if (!form) return;

  const schoolSlug = form.dataset.schoolSlug;
  const schoolName = form.dataset.schoolName;
  const dataUrl = form.dataset.dataUrl || "../../data/campuses.json";
  const accountInput = document.getElementById("lms-account");
  const passwordInput = document.getElementById("lms-password");
  const errorBox = document.getElementById("lms-error");
  const resultSection = document.getElementById("lms-result");
  const logoutBtn = document.getElementById("lms-logout-btn");

  async function loadCampusesData() {
    try {
      const resp = await fetch(dataUrl, { cache: "no-store" });
      if (resp.ok) {
        return await resp.json();
      }
    } catch {
      // 若直接以 file:// 開啟，改用内嵌備援資料
    }
    if (window.MOCK_CAMPUSES_DATA) {
      return window.MOCK_CAMPUSES_DATA;
    }
    throw new Error("無法載入模擬校務資料，請確認網站檔案完整。");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.classList.add("hidden");
    errorBox.textContent = "";

    const account = accountInput.value.trim();
    let tempPassword = passwordInput.value;
    passwordInput.value = "";

    try {
      const payload = await loadCampusesData();
      const campus = (payload.campuses || []).find(
        (c) => c.slug === schoolSlug || c.name === schoolName
      );

      if (!campus) {
        errorBox.textContent = `找不到「${schoolName || "該校"}」的模擬教學平台資料。`;
        errorBox.classList.remove("hidden");
        return;
      }

      const accNorm = account.toLowerCase();
      const matchedUser = (campus.lms?.accounts || []).find(
        (u) => u.account.toLowerCase() === accNorm && u.password === tempPassword
      );
      tempPassword = null;

      if (!matchedUser) {
        const sampleAcc = campus.lms?.accounts?.[0]?.account || "";
        errorBox.textContent = `【${campus.name} ${campus.lms.name}】帳號或密碼錯誤，請確認測試帳密後重試（範例帳號：${sampleAcc}）。`;
        errorBox.classList.remove("hidden");
        return;
      }

      renderCourses({
        student: {
          account: matchedUser.account,
          studentName: matchedUser.studentName,
          department: matchedUser.department,
          grade: matchedUser.grade
        },
        courses: matchedUser.courses
      });
    } catch (err) {
      tempPassword = null;
      errorBox.textContent = err.message || "載入資料失敗，請稍後再試。";
      errorBox.classList.remove("hidden");
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      resultSection.classList.add("hidden");
      document.getElementById("lms-course-list").innerHTML = "";
      accountInput.value = "";
      passwordInput.value = "";
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCourses(data) {
    document.getElementById("lms-student-banner").textContent =
      `已驗證學生：${data.student.studentName}（${data.student.account}｜${data.student.department} ${data.student.grade}）— 本頁採純前端一次性驗證，未寫入 Cookie 或 LocalStorage`;

    const list = document.getElementById("lms-course-list");
    list.innerHTML = data.courses
      .map(
        (c) => `
      <div class="card">
        <h3>${escapeHtml(c.code)} ${escapeHtml(c.name)}</h3>
        <div class="meta">授課教師：${escapeHtml(c.instructor)} ｜ 時間地點：${escapeHtml(c.schedule)}</div>
        <ul class="list">
          <li><strong>期中考資訊：</strong>${escapeHtml(c.midterm)}</li>
          <li><strong>期中考範圍：</strong>${escapeHtml(c.midtermScope)}</li>
          <li><strong>期末考資訊：</strong>${escapeHtml(c.finalExam)}</li>
          <li><strong>作業進度：</strong>${c.assignments.map(escapeHtml).join("；")}</li>
          <li><strong>課程講義：</strong>${c.materials.map(escapeHtml).join("、")}</li>
        </ul>
      </div>
    `
      )
      .join("");

    resultSection.classList.remove("hidden");
  }
});
