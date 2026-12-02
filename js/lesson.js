/* =========================================================
   TƯƠNG TÁC TRONG BÀI HỌC
   ========================================================= */

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* bỏ qua */ } },
};

/* ---------- Quiz ----------
   <div class="quiz">
     <p class="quiz-q">Câu hỏi</p>
     <div class="quiz-options">
       <button data-correct data-why="giải thích">A</button>
       <button data-why="giải thích">B</button>
     </div>
     <div class="quiz-feedback"></div>
   </div> */
function initQuizzes() {
  document.querySelectorAll(".quiz").forEach((quiz) => {
    const buttons = [...quiz.querySelectorAll(".quiz-options button")];
    const fb = quiz.querySelector(".quiz-feedback");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const right = btn.hasAttribute("data-correct");
        buttons.forEach((b) => (b.disabled = true));
        btn.classList.add(right ? "is-right" : "is-wrong");
        if (right) {
          fb.innerHTML = `<b class="ok">Chính xác!</b> ${btn.dataset.why || ""}`;
        } else {
          fb.innerHTML = `<b class="ko">Chưa đúng.</b> ${btn.dataset.why || ""}<button class="quiz-retry" type="button">Thử lại</button>`;
          fb.querySelector(".quiz-retry").addEventListener("click", () => {
            buttons.forEach((b) => { b.disabled = false; b.classList.remove("is-right", "is-wrong"); });
            fb.classList.remove("show");
          });
        }
        fb.classList.add("show");
      });
    });
  });
}

/* ---------- Checklist có lưu tiến độ ----------
   <ul class="task-list" data-key="bai01-cai-dat"> <li><label><input type="checkbox"><span>…</span></label></li> */
function initTaskLists() {
  document.querySelectorAll(".task-list[data-key]").forEach((list) => {
    const key = "f360:" + list.dataset.key;
    const boxes = [...list.querySelectorAll("input[type=checkbox]")];
    const saved = store.get(key) || [];
    boxes.forEach((b, i) => (b.checked = !!saved[i]));
    const bar = document.querySelector(`.progress[data-for="${list.dataset.key}"] > i`);
    const label = document.querySelector(`.progress-label[data-for="${list.dataset.key}"]`);
    const update = () => {
      const n = boxes.filter((b) => b.checked).length;
      if (bar) bar.style.width = (n / boxes.length) * 100 + "%";
      if (label) label.textContent = n === boxes.length ? `Hoàn thành ${n}/${boxes.length} 🎉` : `Đã xong ${n}/${boxes.length}`;
      store.set(key, boxes.map((b) => b.checked));
    };
    boxes.forEach((b) => b.addEventListener("change", update));
    update();
  });
}

/* ---------- Chú thích ↔ vùng trên mô phỏng ----------
   .mock-group chứa .fx [data-region=x] và .legend li[data-hl=x] */
function initLegends() {
  document.querySelectorAll(".mock-group").forEach((group) => {
    group.querySelectorAll(".legend li[data-hl]").forEach((li) => {
      const regions = () => group.querySelectorAll(`[data-region="${li.dataset.hl}"]`);
      const on = () => { regions().forEach((r) => r.classList.add("is-hl")); li.classList.add("is-hl"); };
      const off = () => { regions().forEach((r) => r.classList.remove("is-hl")); li.classList.remove("is-hl"); };
      li.addEventListener("mouseenter", on);
      li.addEventListener("mouseleave", off);
      li.addEventListener("click", () => { on(); setTimeout(off, 1200); });
    });
  });
}

/* ---------- Trò chơi: click đúng vùng giao diện ----------
   <div class="region-game" data-targets='[["browser","Browser"],…]'> .region-game-bar + .fx */
function initRegionGames() {
  document.querySelectorAll(".region-game").forEach((game) => {
    const targets = JSON.parse(game.dataset.targets);
    const fx = game.querySelector(".fx");
    const prompt = game.querySelector(".prompt");
    const score = game.querySelector(".score");
    const restart = game.querySelector(".restart");
    let queue, idx, firstTry, missedThis;

    const start = () => {
      queue = [...targets].sort(() => Math.random() - 0.5);
      idx = 0; firstTry = 0; missedThis = false;
      fx.classList.add("is-game");
      ask();
    };
    const ask = () => {
      if (idx >= queue.length) {
        prompt.innerHTML = `🎉 Hoàn thành! Bạn chọn đúng ngay lần đầu <b>${firstTry}/${queue.length}</b> vùng.`;
        score.textContent = "";
        fx.classList.remove("is-game");
        return;
      }
      prompt.innerHTML = `Hãy click vào: <b>${queue[idx][1]}</b>`;
      score.textContent = `${idx + 1}/${queue.length}`;
    };
    fx.addEventListener("click", (e) => {
      if (!fx.classList.contains("is-game")) return;
      const r = e.target.closest("[data-region]");
      if (!r) return;
      const ok = r.dataset.region === queue[idx][0];
      r.classList.add(ok ? "is-ok" : "is-bad");
      setTimeout(() => r.classList.remove("is-ok", "is-bad"), 600);
      if (ok) {
        if (!missedThis) firstTry++;
        missedThis = false; idx++;
        setTimeout(ask, 350);
      } else {
        missedThis = true;
        prompt.innerHTML = `Chưa đúng, đó là vùng khác. Thử lại: <b>${queue[idx][1]}</b>`;
      }
    });
    restart && restart.addEventListener("click", start);
    start();
  });
}

/* ---------- Data Panel mô phỏng ---------- */
function initDataPanels() {
  document.querySelectorAll(".dp").forEach((dp) => {
    dp.addEventListener("click", (e) => {
      const go = e.target.closest("[data-go]");
      if (!go) return;
      dp.querySelectorAll(".dp-view").forEach((v) => v.classList.toggle("on", v.dataset.view === go.dataset.go));
    });
  });
}

/* =========================================================
   MÔ PHỎNG ĐIỀU HƯỚNG 3D
   Điều khiển giống Fusion (mặc định):
     chuột giữa kéo = Pan, Shift + chuột giữa kéo = Orbit,
     lăn chuột = Zoom, nháy đúp chuột giữa = Fit.
   ========================================================= */
const VIEWS = {
  front: [0, 0], back: [0, 180], right: [0, -90], left: [0, 90],
  top: [-90, 0], bottom: [90, 0], home: [-28, -38],
};
const VIEW_NAME = { front: "FRONT", back: "BACK", right: "RIGHT", left: "LEFT", top: "TOP", bottom: "BOTTOM" };

function cuboid(cls, w, h, d, cx, cy, cz, labels = {}) {
  const g = document.createElement("div");
  g.className = cls;
  g.style.transformStyle = "preserve-3d";
  g.style.position = "absolute";
  const faces = [
    ["front", w, h, "", d / 2],
    ["back", w, h, "rotateY(180deg)", d / 2],
    ["right", d, h, "rotateY(90deg)", w / 2],
    ["left", d, h, "rotateY(-90deg)", w / 2],
    ["top", w, d, "rotateX(90deg)", h / 2],
    ["bottom", w, d, "rotateX(-90deg)", h / 2],
  ];
  faces.forEach(([name, fw, fh, rot, tz]) => {
    const f = document.createElement("div");
    f.className = "face " + name;
    f.dataset.view = name;
    f.style.width = fw + "px";
    f.style.height = fh + "px";
    f.style.transform = `translate3d(${cx - fw / 2}px, ${cy - fh / 2}px, ${cz}px) ${rot} translateZ(${tz}px)`;
    if (labels[name]) f.textContent = labels[name];
    g.appendChild(f);
  });
  return g;
}

function initNavSims() {
  document.querySelectorAll("[data-nav-sim]").forEach((sim) => {
    const stage = sim.querySelector(".nav-sim-stage");
    const world = sim.querySelector(".nav-sim-world");
    const vc = sim.querySelector(".nav-sim-cube .vc");
    const bar = sim.querySelector(".nav-sim-bar");
    const doneMsg = sim.querySelector(".nav-sim-done");

    /* dựng cảnh */
    const floor = document.createElement("div");
    floor.className = "floor";
    floor.style.cssText = "left:0;top:0;transform:translate3d(-300px,-300px,0) rotateX(90deg)";
    world.appendChild(floor);
    world.appendChild(cuboid("c-main", 170, 100, 120, 0, -50, 0, VIEW_NAME));
    world.appendChild(cuboid("c-step", 70, 50, 60, -50, -125, 30));

    /* dựng ViewCube */
    Object.entries({ front: "", back: "rotateY(180deg)", right: "rotateY(90deg)", left: "rotateY(-90deg)", top: "rotateX(90deg)", bottom: "rotateX(-90deg)" })
      .forEach(([name, rot]) => {
        const b = document.createElement("b");
        b.textContent = VIEW_NAME[name];
        b.dataset.view = name;
        b.style.transform = `${rot} translateZ(24px)`;
        vc.appendChild(b);
      });

    let [rx, ry] = VIEWS.home;
    let zoom = 1, px = 0, py = 0;
    let mode = null; // orbit | pan | zoom | lookat
    let style = 0;
    const acc = { orbit: 0, pan: 0, zoom: 0 };

    const apply = (animate) => {
      world.classList.toggle("animate", !!animate);
      vc.classList.toggle("animate", !!animate);
      world.style.transform = `translate(${px}px, ${py}px) scale3d(${zoom},${zoom},${zoom}) rotateX(${rx}deg) rotateY(${ry}deg)`;
      vc.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    apply(false);

    const done = (key) => {
      const li = sim.querySelector(`[data-task="${key}"]`);
      if (!li || li.classList.contains("done")) return;
      li.classList.add("done");
      const all = sim.querySelectorAll("[data-task]");
      if ([...all].every((x) => x.classList.contains("done"))) doneMsg.classList.add("show");
    };

    const setView = (name, animate = true) => {
      [rx, ry] = VIEWS[name];
      apply(animate);
    };
    const fit = () => {
      if (Math.abs(zoom - 1) > 0.05 || Math.hypot(px, py) > 10) done("fit");
      zoom = 1; px = 0; py = 0;
      apply(true);
    };
    const setMode = (m) => {
      mode = mode === m ? null : m;
      bar.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
      stage.style.cursor = mode === "lookat" ? "crosshair" : "";
    };

    /* ViewCube */
    vc.addEventListener("click", (e) => {
      const f = e.target.closest("[data-view]");
      if (!f) return;
      setView(f.dataset.view);
      done("vc-" + f.dataset.view);
    });
    sim.querySelector(".nav-sim-home").addEventListener("click", () => { setView("home"); done("home"); });

    /* thanh điều hướng */
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.mode) setMode(b.dataset.mode);
      if (b.dataset.act === "fit") fit();
      if (b.dataset.act === "style") {
        style = (style + 1) % 2;
        sim.classList.toggle("is-wire", style === 1);
        b.textContent = style ? "◐ Wireframe" : "◐ Shaded";
        done("style");
      }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && mode) setMode(mode); });

    /* kéo chuột */
    let drag = null, lastMid = 0;
    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".nav-sim-cube, .nav-sim-bar, .nav-sim-home")) return;
      let action = null;
      if (e.button === 1) {
        e.preventDefault();
        const now = performance.now();
        if (now - lastMid < 350) { fit(); lastMid = 0; return; }
        lastMid = now;
        action = e.shiftKey ? "orbit" : "pan";
      } else if (e.button === 0) {
        if (mode === "lookat") {
          const f = e.target.closest(".c-main [data-view]");
          if (f) { setView(f.dataset.view); done("lookat"); setMode("lookat"); }
          return;
        }
        action = mode || (e.pointerType === "touch" ? "orbit" : null);
      }
      if (!action) return;
      drag = { action, x: e.clientX, y: e.clientY };
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
      world.classList.remove("animate");
      vc.classList.remove("animate");
    });
    stage.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 2) lastMid = 0;
      if (drag.action === "orbit") {
        ry += dx * 0.45;
        rx = Math.max(-90, Math.min(90, rx - dy * 0.45));
        acc.orbit += Math.abs(dx) + Math.abs(dy);
        if (acc.orbit > 80) done("orbit");
      } else if (drag.action === "pan") {
        px += dx; py += dy;
        acc.pan += Math.abs(dx) + Math.abs(dy);
        if (acc.pan > 80) done("pan");
      } else if (drag.action === "zoom") {
        zoom = Math.max(0.3, Math.min(3, zoom * Math.exp(-dy * 0.01)));
        acc.zoom += Math.abs(dy);
        if (acc.zoom > 60) done("zoom");
      }
      apply(false);
    });
    const end = () => { drag = null; stage.classList.remove("is-dragging"); };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    stage.addEventListener("auxclick", (e) => e.preventDefault());
    stage.addEventListener("mousedown", (e) => { if (e.button === 1) e.preventDefault(); });

    /* lăn chuột: zoom về phía con trỏ */
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const cx = e.clientX - rect.left - rect.width / 2;
      const cy = e.clientY - rect.top - rect.height * 0.64;
      const nz = Math.max(0.3, Math.min(3, zoom * Math.exp(-e.deltaY * 0.0015)));
      px = cx - (cx - px) * (nz / zoom);
      py = cy - (cy - py) * (nz / zoom);
      acc.zoom += Math.abs(Math.log(nz / zoom)) * 100;
      zoom = nz;
      if (acc.zoom > 25) done("zoom");
      apply(false);
    }, { passive: false });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initQuizzes();
  initTaskLists();
  initLegends();
  initRegionGames();
  initDataPanels();
  initNavSims();
});
