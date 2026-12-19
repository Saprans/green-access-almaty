// Main controller for GREEN ACCESS ALMATY (100% Kazakh UI)
(function () {
  const DATA = window.GAA_DATA;
  const DISTRICTS = window.ALMATY_DISTRICTS;
  const BUDGET_CAP = 324300000; // Open Almaty · Халық қатысатын бюджет (budget.open-almaty.kz: 324,3 млн ₸)

  const state = {
    view: "map",
    baId: "sayaly",
    baPct: 50,
    areaHa: 0.35,
    modulesOn: new Set(DATA.pilotModules.filter((m) => m.locked || m.defaultOn).map((m) => m.id)),
    qrUrl: ""
  };

  function fmtMln(kzt) {
    return (kzt / 1000000).toFixed(1).replace(".", ",") + " млн ₸";
  }
  function fmtKzt(kzt) {
    return Math.round(kzt).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₸";
  }

  function whenDiorama(cb, tries = 0) {
    if (window.GAADiorama) return cb(window.GAADiorama);
    if (tries < 60) setTimeout(() => whenDiorama(cb, tries + 1), 80);
  }

  // ===== VIEW NAVIGATION =====
  function switchView(name) {
    state.view = name;
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === name);
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === "view-" + name);
    });

    if (name === "map") {
      if (window.GAADiorama) window.GAADiorama.pause();
      setTimeout(() => window.GAAMap && window.GAAMap.resize(), 120);
    } else if (name === "3d") {
      whenDiorama((d) => {
        d.init();
        d.resume();
        setTimeout(() => d.resize(), 160);
      });
    } else {
      if (window.GAADiorama) window.GAADiorama.pause();
    }

    if (name === "research") {
      setTimeout(animateResearchBars, 120);
    }

    try { history.replaceState(null, "", "#" + name); } catch (_) {}
  }

  function openDiorama(sceneId) {
    switchView("3d");
    whenDiorama((d) => {
      d.init();
      d.resume();
      d.setScene(sceneId);
      document.querySelectorAll("[data-scene]").forEach((b) => {
        b.classList.toggle("active", b.dataset.scene === sceneId);
      });
    });
  }

  function openBeforeAfter(baId) {
    state.baId = baId;
    renderBeforeAfter();
    switchView("beforeafter");
  }

  // ===== MAP CONTROLS =====
  function wireMapControls() {
    document.querySelectorAll(".layer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const layer = btn.dataset.layer;
        const on = !btn.classList.contains("active");
        btn.classList.toggle("active", on);
        window.GAAMap.setLayer(layer, on);
      });
    });

    document.querySelectorAll("[data-iso]").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("[data-iso]").forEach((c) => c.classList.remove("active-blue"));
        chip.classList.add("active-blue");
        window.GAAMap.setIsoRing(chip.dataset.iso);
      });
    });

    document.querySelectorAll("[data-amenity]").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("[data-amenity]").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        window.GAAMap.setAmenityFilter(chip.dataset.amenity);
      });
    });

    document.querySelectorAll("[data-basemap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-basemap]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        window.GAAMap.setBasemap(btn.dataset.basemap);
      });
    });

    const toggle3d = document.getElementById("map-3d-toggle");
    if (toggle3d) {
      let is3d = true;
      toggle3d.addEventListener("click", () => {
        is3d = !is3d;
        toggle3d.classList.toggle("active", is3d);
        toggle3d.textContent = is3d ? "3D аумақ" : "2D жазық";
        window.GAAMap.set3D(is3d);
      });
    }

    const resetBtn = document.getElementById("map-reset-btn");
    if (resetBtn) resetBtn.addEventListener("click", () => window.GAAMap.resetView());

    document.querySelectorAll("[data-fly-prop]").forEach((btn) => {
      btn.addEventListener("click", () => window.GAAMap.flyToProposal(btn.dataset.flyProp));
    });

    const tlSlider = document.getElementById("tl-slider");
    if (tlSlider) {
      tlSlider.addEventListener("input", () => window.GAAMap.setYearByIndex(tlSlider.value));
    }

    const tlPlay = document.getElementById("tl-play-btn");
    if (tlPlay) tlPlay.addEventListener("click", () => window.GAAMap.togglePlay());

    const closeBtn = document.getElementById("drawer-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", () => window.GAAMap.closeDrawer());
  }

  // ===== 3D DIORAMA CONTROLS =====
  function wireDioramaControls() {
    document.querySelectorAll("[data-scene]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.scene;
        document.querySelectorAll("[data-scene]").forEach((b) => b.classList.toggle("active", b === btn));
        whenDiorama((d) => d.setScene(key));
      });
    });

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        whenDiorama((d) => d.setPreset(btn.dataset.preset));
      });
    });

    const orbitBtn = document.getElementById("d3-orbit-btn");
    if (orbitBtn) orbitBtn.addEventListener("click", () => whenDiorama((d) => d.toggleOrbit()));

    const morph = document.getElementById("d3-morph");
    if (morph) morph.addEventListener("input", () => whenDiorama((d) => d.setMorph(morph.value)));

    const hour = document.getElementById("d3-hour");
    if (hour) hour.addEventListener("input", () => whenDiorama((d) => d.setHour(hour.value)));

    document.querySelectorAll("[data-quick-morph]").forEach((b) => {
      b.addEventListener("click", () => {
        const v = Number(b.dataset.quickMorph);
        if (morph) morph.value = v;
        whenDiorama((d) => d.setMorph(v));
      });
    });
  }

  // ===== BEFORE / AFTER SLIDER =====
  function setBaPosition(pct) {
    state.baPct = Math.max(0, Math.min(100, pct));
    const afterWrap = document.getElementById("ba-after-wrap");
    const handle = document.getElementById("ba-handle");
    if (afterWrap) afterWrap.style.clipPath = `inset(0 0 0 ${state.baPct}%)`;
    if (handle) handle.style.left = state.baPct + "%";
  }

  function renderBeforeAfter() {
    const tabsEl = document.getElementById("ba-tabs");
    if (tabsEl) {
      tabsEl.innerHTML = DATA.beforeAfter.map((item) => `
        <button class="ba-tab ${item.id === state.baId ? "active" : ""}" type="button" data-ba="${item.id}">
          <div class="ba-tab-num">${item.num}</div>
          <div class="ba-tab-title">${item.title}</div>
          <div class="ba-tab-sub">${item.district}</div>
        </button>
      `).join("");
      tabsEl.querySelectorAll(".ba-tab").forEach((b) => {
        b.addEventListener("click", () => {
          state.baId = b.dataset.ba;
          renderBeforeAfter();
        });
      });
    }

    const item = DATA.beforeAfter.find((x) => x.id === state.baId) || DATA.beforeAfter[0];
    const bImg = document.getElementById("ba-before-img");
    const aImg = document.getElementById("ba-after-img");
    const note = document.getElementById("ba-note");
    if (bImg) { bImg.src = item.beforeImg; bImg.alt = item.title + " — Дейін"; }
    if (aImg) { aImg.src = item.afterImg;  aImg.alt = item.title + " — Кейін"; }
    if (note) note.textContent = item.note;

    const info = document.getElementById("ba-info-card");
    if (info) {
      info.innerHTML = `
        <div>
          <span class="badge-kz">${item.num}</span>
          <h3 style="margin:8px 0 3px;font-size:19px;font-weight:800;color:#10241c">${item.title}</h3>
          <div style="font-size:12.5px;color:#688076;font-weight:600">📍 ${item.district}</div>
        </div>
        <div class="drawer-metrics">
          ${item.metrics.map((m) => `<div class="d-metric"><div class="d-metric-v">${m.v}</div><div class="d-metric-l">${m.l}</div></div>`).join("")}
        </div>
        <div>
          <div class="chip-label">Анықталған проблемалар</div>
          <div class="tag-row">${item.problems.map((p) => `<span class="info-tag red">⚠ ${p}</span>`).join("")}</div>
        </div>
        <div>
          <div class="chip-label">Ұсынылатын шешімдер (AFTER)</div>
          <ul class="ba-list">${item.solutions.map((s) => `<li>${s}</li>`).join("")}</ul>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
          <button class="btn-primary" type="button" onclick="window.GAAApp.openDiorama('${item.dioramaId}')">🧊 3D макетте ашу</button>
          <button class="btn-ghost" type="button" onclick="window.GAAApp.jumpFromBA('${item.id}')">🗺 Картадан көрсету</button>
        </div>
        <div style="font-size:11px;color:#688076;line-height:1.4;border-top:1px solid rgba(16,61,46,0.1);padding-top:9px">
          ℹ️ ${item.note}. Команда нақты далалық фото/видео түсіргенде осы <code>assets/</code> файлдарын тікелей алмастыра алады.
        </div>
      `;
    }

    setBaPosition(state.baPct);
  }

  function jumpFromBA(baId) {
    const prop = DATA.proposals.find((p) => p.beforeAfterId === baId);
    switchView("map");
    if (prop) setTimeout(() => window.GAAMap.flyToProposal(prop.id), 220);
  }

  function wireBaDrag() {
    const stage = document.getElementById("ba-compare");
    if (!stage) return;
    let dragging = false;

    const updateFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setBaPosition(pct);
    };

    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    stage.addEventListener("pointerup", () => { dragging = false; });
    stage.addEventListener("pointercancel", () => { dragging = false; });

    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setBaPosition(state.baPct - 5);
      if (e.key === "ArrowRight") setBaPosition(state.baPct + 5);
    });
  }

  function renderMatrix() {
    const grid = document.getElementById("matrix-grid");
    if (!grid) return;
    grid.innerHTML = DATA.matrix.map((row) => `
      <div class="mx-item">
        <div class="mx-before">ДЕЙІН: ${row.b}</div>
        <div class="mx-arrow">↓</div>
        <div class="mx-after">КЕЙІН: ${row.a}</div>
      </div>
    `).join("");
  }

  // ===== PILOT BUDGET CALCULATOR =====
  function renderPilotBudget() {
    const areaFactor = state.areaHa / 0.35;
    const areaScaledIds = new Set(["base", "trees", "aryk"]);

    let total = 0;
    let cool = 0;
    let people = 0;

    const rowsHtml = DATA.pilotModules.map((m) => {
      const on = state.modulesOn.has(m.id);
      const mult = areaScaledIds.has(m.id) ? areaFactor : 1;
      const cost = Math.round(m.cost * mult);
      if (on) {
        total += cost;
        cool += m.cool * (areaScaledIds.has(m.id) ? Math.min(1.45, Math.sqrt(areaFactor)) : 1);
        people += Math.round(m.people * (areaScaledIds.has(m.id) ? Math.sqrt(areaFactor) : 1));
      }
      return `<tr style="${on ? "" : "opacity:0.42"}">
        <td><b>${m.label}</b><div style="font-size:11px;color:#688076;margin-top:2px">${m.desc}</div></td>
        <td style="white-space:nowrap">${m.locked ? '<span class="info-tag green">Негізгі</span>' : on ? '<span class="info-tag blue">Қосылған</span>' : '<span class="info-tag red">Өшірілген</span>'}</td>
        <td class="num">${fmtKzt(cost)}</td>
      </tr>`;
    }).join("");

    const tbody = document.getElementById("budget-tbody");
    if (tbody) {
      tbody.innerHTML = rowsHtml + `<tr class="budget-total-row">
        <td>БАРЛЫҒЫ (${state.areaHa.toFixed(2).replace(".", ",")} га аумаққа)</td>
        <td>${state.modulesOn.size}/${DATA.pilotModules.length} модуль</td>
        <td class="num">${fmtKzt(total)}</td>
      </tr>`;
    }

    const capPct = Math.min(100, (total / BUDGET_CAP) * 100);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("pilot-kpi-cost", fmtMln(total));
    set("pilot-kpi-cool", `−${cool.toFixed(1).replace(".", ",")} °C`);
    set("pilot-kpi-people", `${people.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} адам`);
    set("pilot-kpi-cap", `${capPct.toFixed(1).replace(".", ",")}%`);
    set("pilot-area-val", `${state.areaHa.toFixed(2).replace(".", ",")} га`);

    const capBar = document.getElementById("cap-bar-fill");
    if (capBar) capBar.style.width = `${capPct}%`;
    const capNote = document.getElementById("cap-note");
    if (capNote) {
      capNote.textContent = total <= BUDGET_CAP
        ? `✅ budget.open-almaty.kz «Халық қатысатын бюджет» шегіне (324,3 млн ₸) толық сәйкес келеді · Қор: ${fmtMln(BUDGET_CAP - total)}`
        : `⚠ Бір пилотқа арналған шектен асты (${fmtMln(total - BUDGET_CAP)}) — кезеңдік бөлу ұсынылады`;
    }

    const toggles = document.getElementById("pilot-module-toggles");
    if (toggles) {
      toggles.innerHTML = DATA.pilotModules.map((m) => {
        const on = state.modulesOn.has(m.id);
        const cost = Math.round(m.cost * (areaScaledIds.has(m.id) ? areaFactor : 1));
        return `<label class="mod-toggle ${on ? "on" : ""}" style="${m.locked ? "cursor:default" : ""}">
          <div style="display:flex;align-items:center;gap:9px;min-width:0;padding-right:8px">
            <input type="checkbox" data-mod="${m.id}" ${on ? "checked" : ""} ${m.locked ? "disabled" : ""}>
            <span style="font-size:12px;font-weight:700;color:#10241c">${m.label}</span>
          </div>
          <span style="font-size:11.5px;font-weight:800;color:#0c4b37;white-space:nowrap">${fmtMln(cost)}</span>
        </label>`;
      }).join("");
      toggles.querySelectorAll("input[data-mod]").forEach((cb) => {
        cb.addEventListener("change", () => {
          if (cb.checked) state.modulesOn.add(cb.dataset.mod);
          else state.modulesOn.delete(cb.dataset.mod);
          renderPilotBudget();
        });
      });
    }
  }

  function renderWorldCases() {
    const grid = document.getElementById("world-grid");
    if (!grid) return;
    grid.innerHTML = DATA.worldCases.map((c) => `
      <div class="world-card">
        <img src="${c.img}" alt="${c.city}" loading="lazy">
        <div class="world-card-body">
          <div class="world-card-city">${c.city}</div>
          <div class="world-card-txt">${c.txt}</div>
        </div>
      </div>
    `).join("");
  }

  // ===== RESEARCH CHARTS & QR =====
  function renderResearch() {
    const dBox = document.getElementById("res-districts-chart");
    if (dBox) {
      const sorted = [...DISTRICTS.features].map((f) => f.properties).sort((a, b) => a.cov2026 - b.cov2026);
      dBox.innerHTML = sorted.map((p) => {
        const col = p.cov2026 < 25 ? "#dc5847" : p.cov2026 < 38 ? "#e67e45" : p.cov2026 < 48 ? "#eab308" : "#146c51";
        return `<div class="chart-row">
          <span class="chart-lbl">${p.name}</span>
          <div class="chart-track" style="position:relative">
            <div class="chart-bar" data-w="${p.cov2035}" style="position:absolute;inset:0 auto 0 0;width:0%;background:rgba(20,108,81,0.22);color:transparent"></div>
            <div class="chart-bar" data-w="${p.cov2026}" style="position:relative;width:0%;background:${col}">${p.cov2026.toFixed(1).replace(".", ",")}%</div>
          </div>
          <span class="chart-val">→ ${p.cov2035.toFixed(0)}%</span>
        </div>`;
      }).join("");
    }

    const sBox = document.getElementById("res-survey-chart");
    if (sBox) {
      sBox.innerHTML = DATA.surveyProblems.map((p) => `
        <div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:750;margin-bottom:4px">
            <span>${p.label}</span>
            <span style="color:${p.color}">${p.pct.toFixed(1).replace(".", ",")}%</span>
          </div>
          <div class="chart-track" style="height:14px">
            <div class="chart-bar" data-w="${p.pct * 1.6}" style="width:0%;background:${p.color}"></div>
          </div>
          <div style="font-size:11px;color:#415c51;margin-top:3px">↳ Шешім: ${p.action}</div>
        </div>
      `).join("");
    }

    const srcEl = document.getElementById("sources-list");
    if (srcEl) {
      srcEl.innerHTML = DATA.sources.map((s) => `<div>${s}</div>`).join("");
    }

    // Default QR URL: live https origin if published, else proposed separate GitHub Pages repo URL
    const defaultUrl = window.location.protocol.startsWith("http") && !window.location.hostname.includes("localhost") && !window.location.hostname.includes("127.0.0.1")
      ? window.location.href.split("#")[0]
      : "https://saprans.github.io/green-access-almaty/";
    state.qrUrl = defaultUrl;
    const input = document.getElementById("qr-url-input");
    if (input) input.value = defaultUrl;
    renderQr(defaultUrl);
  }

  function animateResearchBars() {
    document.querySelectorAll("#view-research .chart-bar[data-w]").forEach((bar) => {
      const w = Math.min(100, Number(bar.dataset.w));
      bar.style.width = w + "%";
    });
  }

  function renderQr(url) {
    const box = document.getElementById("qr-box");
    if (!box) return;
    if (typeof qrcode === "function") {
      try {
        const qr = qrcode(0, "M");
        qr.addData(url || "https://saprans.github.io/green-access-almaty/");
        qr.make();
        box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2 });
        const svg = box.querySelector("svg");
        if (svg) { svg.style.width = "100%"; svg.style.height = "100%"; }
        return;
      } catch (_) {}
    }
    box.innerHTML = `<div style="font-size:10px;color:#10241c;text-align:center;font-weight:700">QR<br>дайын емес</div>`;
  }

  function downloadQrPng() {
    const url = (document.getElementById("qr-url-input")?.value || state.qrUrl).trim();
    if (typeof qrcode !== "function") return;
    const qr = qrcode(0, "H");
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    const scale = 14;
    const pad = 4 * scale;
    const size = count * scale + pad * 2;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#0f4d39";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(pad + c * scale, pad + r * scale, scale, scale);
        }
      }
    }
    const a = document.createElement("a");
    a.download = "GREEN_ACCESS_ALMATY_QR.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  // ===== INIT =====
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    if (window.GAAMap) window.GAAMap.init();
    wireMapControls();
    wireDioramaControls();
    renderBeforeAfter();
    wireBaDrag();
    renderMatrix();

    const areaSlider = document.getElementById("pilot-area-slider");
    if (areaSlider) {
      areaSlider.addEventListener("input", () => {
        state.areaHa = Number(areaSlider.value);
        renderPilotBudget();
      });
    }
    renderPilotBudget();
    renderWorldCases();
    renderResearch();

    const qrBtn = document.getElementById("qr-update-btn");
    if (qrBtn) {
      qrBtn.addEventListener("click", () => {
        const val = (document.getElementById("qr-url-input")?.value || "").trim();
        if (val) { state.qrUrl = val; renderQr(val); }
      });
    }
    const qrDl = document.getElementById("qr-download-btn");
    if (qrDl) qrDl.addEventListener("click", downloadQrPng);

    // Optional hash route
    const h = (location.hash || "").replace("#", "");
    if (["map", "3d", "beforeafter", "pilot", "research"].includes(h)) {
      switchView(h);
    }
  });

  window.GAAApp = { switchView, openDiorama, openBeforeAfter, jumpFromBA };
})();
