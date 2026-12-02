/* =========================================================
   DÀN BÀI — nguồn dữ liệu duy nhất cho toàn bộ trang.
   Thêm / sửa bài học ở đây; trang chủ, thanh bên và nút
   "Bài trước / Bài sau" sẽ tự cập nhật.
   status: "ready" | "draft" | "soon"
   ========================================================= */
const OUTLINE = [
  {
    part: "Phần 1",
    title: "Làm quen với Fusion 360",
    desc: "Cài đặt, giao diện và cách tổ chức dữ liệu.",
    lessons: [
      { id: "01", title: "Fusion 360 là gì? Cài đặt & tài khoản", time: 10, level: "Cơ bản", status: "ready" },
      { id: "02", title: "Giao diện & điều hướng không gian 3D", time: 15, level: "Cơ bản", status: "ready" },
      { id: "03", title: "Dự án, lưu trữ đám mây & đơn vị đo", time: 10, level: "Cơ bản", status: "ready" },
    ],
  },
  {
    part: "Phần 2",
    title: "Sketch 2D",
    desc: "Nền móng của mọi mô hình: phác thảo và ràng buộc.",
    lessons: [
      { id: "04", title: "Tạo sketch: đường, hình chữ nhật, hình tròn, cung", time: 20, level: "Cơ bản", status: "soon" },
      { id: "05", title: "Ràng buộc (Constraints) & kích thước", time: 25, level: "Cơ bản", status: "soon" },
      { id: "06", title: "Chỉnh sửa sketch: Trim, Offset, Mirror", time: 20, level: "Cơ bản", status: "soon" },
    ],
  },
  {
    part: "Phần 3",
    title: "Mô hình hóa 3D",
    desc: "Biến sketch thành khối và tinh chỉnh hình dạng.",
    lessons: [
      { id: "07", title: "Extrude & Revolve", time: 20, level: "Trung bình", status: "soon" },
      { id: "08", title: "Sweep & Loft", time: 25, level: "Trung bình", status: "soon" },
      { id: "09", title: "Fillet, Chamfer & Shell", time: 20, level: "Trung bình", status: "soon" },
      { id: "10", title: "Pattern & Mirror trong 3D", time: 20, level: "Trung bình", status: "soon" },
      { id: "11", title: "Thiết kế tham số với Parameters", time: 25, level: "Trung bình", status: "soon" },
    ],
  },
  {
    part: "Phần 4",
    title: "Lắp ráp",
    desc: "Components, liên kết và chuyển động.",
    lessons: [
      { id: "12", title: "Bodies và Components — khác nhau thế nào?", time: 15, level: "Trung bình", status: "soon" },
      { id: "13", title: "Joints & mô phỏng chuyển động", time: 25, level: "Nâng cao", status: "soon" },
    ],
  },
  {
    part: "Phần 5",
    title: "Bản vẽ & Render",
    desc: "Trình bày thiết kế cho người khác.",
    lessons: [
      { id: "14", title: "Bản vẽ kỹ thuật 2D (Drawing)", time: 25, level: "Trung bình", status: "soon" },
      { id: "15", title: "Vật liệu, Appearance & Render", time: 20, level: "Trung bình", status: "soon" },
    ],
  },
  {
    part: "Phần 6",
    title: "Sản xuất",
    desc: "Đưa mô hình ra đời thực.",
    lessons: [
      { id: "16", title: "Xuất file in 3D (STL / 3MF)", time: 15, level: "Cơ bản", status: "soon" },
      { id: "17", title: "Giới thiệu CAM & gia công CNC", time: 30, level: "Nâng cao", status: "soon" },
    ],
  },
  {
    part: "Phần 7",
    title: "Dự án thực hành",
    desc: "Áp dụng tất cả vào sản phẩm hoàn chỉnh.",
    lessons: [
      { id: "18", title: "Dự án: Giá đỡ điện thoại", time: 45, level: "Trung bình", status: "soon" },
      { id: "19", title: "Dự án: Hộp có nắp lắp khớp", time: 60, level: "Nâng cao", status: "soon" },
    ],
  },
];

const STATUS_LABEL = { ready: "Hoàn thành", draft: "Đang viết", soon: "Sắp có" };

/* ---------- tiện ích ---------- */
const flatLessons = () =>
  OUTLINE.flatMap((p, pi) => p.lessons.map((l) => ({ ...l, part: p.part, partIndex: pi })));

const lessonHref = (id, fromLesson) => (fromLesson ? "" : "lessons/") + `bai-${id}.html`;

/* ---------- Trang chủ: dàn bài ---------- */
function renderHomeOutline() {
  const root = document.getElementById("outline");
  if (!root) return;

  const all = flatLessons();
  const totalMin = all.reduce((s, l) => s + l.time, 0);
  const stat = document.getElementById("course-stats");
  if (stat) {
    stat.innerHTML = `
      <div class="stat"><span class="stat-num">${OUTLINE.length}</span><span class="stat-label">phần</span></div>
      <div class="stat"><span class="stat-num">${all.length}</span><span class="stat-label">bài học</span></div>
      <div class="stat"><span class="stat-num">~${Math.round(totalMin / 60)}h</span><span class="stat-label">thời lượng</span></div>`;
  }

  root.innerHTML = OUTLINE.map(
    (p, i) => `
    <details class="module" ${i === 0 ? "open" : ""}>
      <summary>
        <span class="module-index">${String(i + 1).padStart(2, "0")}</span>
        <span class="module-head">
          <span class="module-part">${p.part}</span>
          <span class="module-title">${p.title}</span>
          <span class="module-desc">${p.desc}</span>
        </span>
        <span class="module-count">${p.lessons.length} bài</span>
        <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </summary>
      <ol class="lesson-list">
        ${p.lessons
          .map(
            (l) => `
          <li>
            <a class="lesson-row ${l.status === "soon" ? "is-soon" : ""}" href="${lessonHref(l.id)}">
              <span class="lesson-num">${l.id}</span>
              <span class="lesson-name">${l.title}</span>
              <span class="lesson-meta">
                <span class="tag tag-${l.level === "Cơ bản" ? "easy" : l.level === "Trung bình" ? "mid" : "hard"}">${l.level}</span>
                <span class="time">${l.time} phút</span>
                <span class="status status-${l.status}">${STATUS_LABEL[l.status]}</span>
              </span>
            </a>
          </li>`
          )
          .join("")}
      </ol>
    </details>`
  ).join("");
}

/* ---------- Trang bài học: tiêu đề, thanh bên, trước/sau ---------- */
function renderLessonChrome() {
  const id = document.body.dataset.lesson;
  if (!id) return;

  const all = flatLessons();
  const idx = all.findIndex((l) => l.id === id);
  const cur = all[idx];
  if (!cur) return;

  document.title = `Bài ${cur.id}: ${cur.title} — Fusion 360 cho người mới`;

  const set = (sel, html) => {
    const el = document.querySelector(sel);
    if (el) el.innerHTML = html;
  };
  set("[data-slot=part]", `${cur.part} · ${OUTLINE[cur.partIndex].title}`);
  set("[data-slot=title]", `<span class="lesson-title-num">Bài ${cur.id}</span>${cur.title}`);
  set(
    "[data-slot=meta]",
    `<span class="tag tag-${cur.level === "Cơ bản" ? "easy" : cur.level === "Trung bình" ? "mid" : "hard"}">${cur.level}</span>
     <span class="time">⏱ ${cur.time} phút</span>
     <span class="status status-${cur.status}">${STATUS_LABEL[cur.status]}</span>`
  );

  set(
    "[data-slot=sidebar]",
    OUTLINE.map(
      (p) => `
      <div class="side-group">
        <div class="side-part">${p.part} · ${p.title}</div>
        <ul>
          ${p.lessons
            .map(
              (l) => `<li><a href="${lessonHref(l.id, true)}" class="${l.id === id ? "active" : ""} ${l.status === "soon" ? "is-soon" : ""}">
                <span class="side-num">${l.id}</span>${l.title}</a></li>`
            )
            .join("")}
        </ul>
      </div>`
    ).join("")
  );

  const prev = all[idx - 1];
  const next = all[idx + 1];
  set(
    "[data-slot=pager]",
    `${prev ? `<a class="pager-link prev" href="${lessonHref(prev.id, true)}"><span class="pager-dir">← Bài trước</span><span class="pager-title">${prev.title}</span></a>` : `<span></span>`}
     ${next ? `<a class="pager-link next" href="${lessonHref(next.id, true)}"><span class="pager-dir">Bài sau →</span><span class="pager-title">${next.title}</span></a>` : `<span></span>`}`
  );

  /* Mục lục "Trong bài này" từ các thẻ h2 */
  const toc = document.querySelector("[data-slot=toc]");
  if (toc) {
    const heads = document.querySelectorAll(".prose h2");
    toc.innerHTML = [...heads]
      .map((h, i) => {
        if (!h.id) h.id = "muc-" + (i + 1);
        return `<li><a href="#${h.id}">${h.textContent}</a></li>`;
      })
      .join("");
  }
}

/* ---------- Menu di động ---------- */
function initNavToggle() {
  document.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.querySelector(btn.dataset.toggle);
      if (!target) return;
      const open = target.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderHomeOutline();
  renderLessonChrome();
  initNavToggle();
});
