// главный контроллер для green access almaty
(function () {
  const DATA = window.GAA_DATA;
  const DISTRICTS = window.ALMATY_DISTRICTS;

  const state = {
    view: "map",
    baId: "sayaly",
    baPct: 50,
    solFilter: "all",
    qrUrl: ""
  };

  // если 3d еще не подгрузился — чуть подождем
  function whenDiorama(cb, tries = 0) {
    if (window.GAADiorama) return cb(window.GAADiorama);
    if (tries < 60) setTimeout(() => whenDiorama(cb, tries + 1), 80);
  }

  // переключение вкладок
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

  // кнопки карты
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

  // контролы 3d сцены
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
    const syncMorphBtns = (val) => {
      const n = Number(val);
      document.querySelectorAll("[data-quick-morph]").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.quickMorph) === n);
      });
    };
    if (morph) morph.addEventListener("input", () => {
      syncMorphBtns(morph.value);
      whenDiorama((d) => d.setMorph(morph.value));
    });

    const hour = document.getElementById("d3-hour");
    if (hour) hour.addEventListener("input", () => whenDiorama((d) => d.setHour(hour.value)));

    document.querySelectorAll("[data-quick-morph]").forEach((b) => {
      b.addEventListener("click", () => {
        const v = Number(b.dataset.quickMorph);
        if (morph) morph.value = v;
        syncMorphBtns(v);
        whenDiorama((d) => d.setMorph(v));
      });
    });

    document.addEventListener("keydown", (e) => {
      const view3d = document.getElementById("view-3d");
      if (!view3d || !view3d.classList.contains("active")) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const keyMap = { "1": "pocket", "2": "busstop", "3": "corridor", "4": "ecohub" };
      const sceneKey = keyMap[e.key];
      if (!sceneKey) return;
      document.querySelectorAll("[data-scene]").forEach((b) => b.classList.toggle("active", b.dataset.scene === sceneKey));
      whenDiorama((d) => d.setScene(sceneKey));
    });
  }

  // слайдер до/после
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
    if (note) note.textContent = item.caption || item.title;

    const info = document.getElementById("ba-info-card");
    if (info) {
      info.innerHTML = `
        <div>
          <div class="panel-kicker">${item.num}</div>
          <h3 class="ba-info-title">${item.title}</h3>
          <div class="ba-info-sub">${item.district}</div>
        </div>
        <div class="drawer-metrics">
          ${item.metrics.map((m) => `<div class="d-metric"><div class="d-metric-v">${m.v}</div><div class="d-metric-l">${m.l}</div></div>`).join("")}
        </div>
        <div>
          <div class="chip-label">Анықталған проблемалар</div>
          <div class="tag-row">${item.problems.map((p) => `<span class="info-tag red">${p}</span>`).join("")}</div>
        </div>
        <div>
          <div class="chip-label">Ұсынылатын шешімдер (Кейін)</div>
          <ul class="ba-list">${item.solutions.map((s) => `<li>${s}</li>`).join("")}</ul>
        </div>
        <div class="ba-actions">
          <button class="btn-primary" type="button" onclick="window.GAAApp.openDiorama('${item.dioramaId}')">3D макетте ашу</button>
          <button class="btn-secondary" type="button" onclick="window.GAAApp.jumpFromBA('${item.id}')">Картадан көрсету</button>
        </div>
        <div class="ba-footnote">
          ${item.note}. Толық дереккөздер мен лицензиялар: <span class="mono">CREDITS.md</span>.
        </div>
      `;
    }

    setBaPosition(state.baPct);
  }

  function jumpFromBA(baId) {
    const item = DATA.beforeAfter.find((x) => x.id === baId);
    if (item && item.mapAction) {
      if (item.mapAction.type === "park") {
        jumpToPark(item.mapAction.target);
      } else {
        jumpToProposal(item.mapAction.target);
      }
      return;
    }
    const prop = DATA.proposals.find((p) => p.beforeAfterId === baId);
    switchView("map");
    if (prop) setTimeout(() => window.GAAMap.flyToProposal(prop.id), 220);
  }

  // перелет с карточки решения прямо на точку на карте
  function jumpToProposal(propId) {
    switchView("map");
    setTimeout(() => window.GAAMap && window.GAAMap.flyToProposal(propId), 220);
  }

  function jumpToPark(parkId) {
    switchView("map");
    setTimeout(() => window.GAAMap && window.GAAMap.flyToPark(parkId), 220);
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
        <div class="mx-before">${row.b}</div>
        <div class="mx-arrow">↓</div>
        <div class="mx-after">${row.a}</div>
      </div>
    `).join("");
  }

  // карточки 6 решений (кайда / кашан / калай)
  function renderSolutions() {
    const grid = document.getElementById("solutions-grid");
    if (!grid) return;

    const list = state.solFilter === "all"
      ? DATA.solutions6
      : DATA.solutions6.filter((s) => s.phase === state.solFilter);

    grid.innerHTML = list.map((s) => {
      const actions = [];
      if (s.mapPropId) {
        actions.push(`<button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.jumpToProposal('${s.mapPropId}')">Картадан көру</button>`);
      }
      if (s.dioramaId) {
        actions.push(`<button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.openDiorama('${s.dioramaId}')">3D макетте</button>`);
      }
      if (s.beforeAfterId) {
        actions.push(`<button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.openBeforeAfter('${s.beforeAfterId}')">Бұрын / Кейін</button>`);
      }
      if (s.ext3dUrl) {
        actions.push(`<a class="btn-secondary btn-sm" href="${s.ext3dUrl}" target="_blank" rel="noopener">${s.ext3dLabel}</a>`);
      }
      if (s.researchJump) {
        actions.push(`<button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.switchView('research')">Сауалнама нәтижесі</button>`);
      }

      const tagClass = s.phase === "p1" ? "green" : "blue";
      return `<article class="sol-card" data-phase="${s.phase}">
        <div class="sol-head">
          <span class="sol-kicker">${s.num} · ${s.en}</span>
          <span class="info-tag ${tagClass}">${s.phaseLabel}</span>
        </div>
        <h3 class="sol-title">${s.title}</h3>
        <p class="sol-summary">${s.summary}</p>
        <dl class="sol-qa">
          <div class="sol-qa-row"><dt>Қайда?</dt><dd>${s.where}</dd></div>
          <div class="sol-qa-row"><dt>Қашан?</dt><dd>${s.when}</dd></div>
          <div class="sol-qa-row"><dt>Қалай?</dt><dd>${s.how}</dd></div>
          <div class="sol-qa-row"><dt>Материалдар</dt><dd>${s.materials}</dd></div>
          <div class="sol-qa-row"><dt>Қаржы көзі</dt><dd>${s.funding}</dd></div>
        </dl>
        <div class="sol-result"><b>Нәтиже:</b> ${s.result}</div>
        <div class="sol-actions">${actions.join("")}</div>
      </article>`;
    }).join("");
  }

  function wireSolutionFilters() {
    const box = document.getElementById("sol-filters");
    if (!box) return;
    box.querySelectorAll("[data-sol-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.solFilter = btn.dataset.solFilter;
        box.querySelectorAll("[data-sol-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderSolutions();
      });
    });
  }

  function renderPilotPassport() {
    const box = document.getElementById("pilot-passport");
    const pp = DATA.pilotPassport;
    if (!box || !pp) return;

    const rowsHtml = pp.materials.map((m) => `
      <tr>
        <td class="mat-group">${m.group}</td>
        <td>${m.items}</td>
        <td class="mat-role">${m.role}</td>
      </tr>
    `).join("");

    const outcomesHtml = pp.outcomes.map((o) => `<li>${o}</li>`).join("");

    box.innerHTML = `
      <div class="card passport-card">
        <div class="passport-main">
          <div class="panel-kicker">№1 пилот · Алатау ауданы</div>
          <h3 class="passport-title">${pp.title}</h3>
          <p class="passport-sub">${pp.subtitle}</p>
          <div class="table-wrap">
            <table class="mat-table" aria-label="Саялы пилотына қажетті материалдар">
              <thead>
                <tr>
                  <th>Топ</th>
                  <th>Қажетті материалдар мен элементтер</th>
                  <th>Не үшін керек</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
        <aside class="passport-side">
          <div class="passport-block">
            <div class="passport-block-title">${pp.fundingHeading}</div>
            <p class="passport-note">${pp.fundingNote}</p>
          </div>
          <div class="passport-block">
            <div class="passport-block-title">Күтілетін нәтиже</div>
            <ul class="ba-list">${outcomesHtml}</ul>
          </div>
          <div class="sol-actions">
            <button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.jumpToProposal('prop_sayaly_park')">Картадан көру</button>
            <button class="btn-primary btn-sm" type="button" onclick="window.GAAApp.openDiorama('pocket')">3D макетте</button>
            <button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.openBeforeAfter('sayaly')">Бұрын / Кейін</button>
          </div>
        </aside>
      </div>
    `;
  }

  function renderRoadmap() {
    const grid = document.getElementById("roadmap-grid");
    if (!grid) return;
    grid.innerHTML = DATA.roadmapPhases.map((ph) => `
      <div class="phase-card">
        <div class="sol-head">
          <span class="sol-kicker">${ph.step}</span>
          <span class="mono phase-period">${ph.period}</span>
        </div>
        <h3 class="phase-title">${ph.title}</h3>
        <dl class="phase-qa">
          <div><dt>Қайда</dt><dd>${ph.where}</dd></div>
          <div><dt>Не</dt><dd>${ph.what}</dd></div>
          <div><dt>Қалай</dt><dd>${ph.how}</dd></div>
        </dl>
      </div>
    `).join("");
  }

  function renderWorldCases() {
    const grid = document.getElementById("world-grid");
    if (!grid) return;
    grid.innerHTML = DATA.worldCases.map((c) => `
      <div class="world-card">
        <img src="${c.img}" alt="${c.city}" loading="lazy" decoding="async">
        <div class="world-card-body">
          <div class="world-card-city">${c.city}</div>
          <div class="world-card-txt">${c.txt}</div>
        </div>
      </div>
    `).join("");
  }

  // 4 сезонных архитектурных референса (крыша, теплица, биокупол, резервуар)
  function renderArchRefs() {
    const cycleEl = document.getElementById("arch-cycle");
    if (cycleEl && DATA.archCycle) {
      cycleEl.innerHTML = DATA.archCycle.map((st) => `
        <div class="ref-cycle-step">
          <div class="ref-cycle-kicker"><span class="ref-swatch" aria-hidden="true"></span>${st.step}</div>
          <div class="ref-cycle-txt">${st.text}</div>
        </div>
      `).join("");
    }

    const grid = document.getElementById("arch-refs-grid");
    if (!grid || !DATA.archRefs) return;
    grid.innerHTML = DATA.archRefs.map((r) => {
      const fn = r.actionType === "park" ? "jumpToPark" : "jumpToProposal";
      return `
        <article class="ref-card">
          <img class="ref-img" src="${r.img}" alt="${r.title}" loading="lazy" decoding="async">
          <div class="ref-body">
            <div class="sol-head">
              <span class="sol-kicker">${r.num}</span>
              <span class="info-tag green">${r.tag}</span>
            </div>
            <h3 class="sol-title">${r.title}</h3>
            <dl class="ref-dl">
              <div class="ref-dl-row"><dt>Әлемдік үлгі</dt><dd>${r.worldRef}</dd></div>
              <div class="ref-dl-row"><dt>Алматыда қайда</dt><dd>${r.almatyWhere}</dd></div>
              <div class="ref-dl-row"><dt>Жобамен байланысы</dt><dd>${r.projectLink}</dd></div>
            </dl>
            <div class="ref-actions">
              ${r.dioramaId ? `<button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.openDiorama('${r.dioramaId}')">3D макетте</button>` : ""}
              ${r.beforeAfterId ? `<button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.openBeforeAfter('${r.beforeAfterId}')">Бұрын / Кейін</button>` : ""}
              <button class="btn-secondary btn-sm" type="button" onclick="window.GAAApp.${fn}('${r.actionTarget}')">${r.actionLabel}</button>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  // графики и qr-код
  function renderResearch() {
    const dBox = document.getElementById("res-districts-chart");
    if (dBox) {
      const sorted = [...DISTRICTS.features].map((f) => f.properties).sort((a, b) => a.cov2026 - b.cov2026);
      dBox.innerHTML = sorted.map((p) => {
        const col = p.cov2026 < 25 ? "#b84a3b" : p.cov2026 >= 60 ? "#1b5e43" : "#6e665b";
        return `<div class="chart-row">
          <span class="chart-lbl">${p.name}</span>
          <div class="chart-track">
            <div class="chart-bar-ghost chart-bar" style="--w:${p.cov2035}%"></div>
            <div class="chart-bar" style="--w:${p.cov2026}%;background:${col}"></div>
          </div>
          <span class="chart-val"><span class="val-now">${p.cov2026.toFixed(1).replace(".", ",")}%</span><span class="val-arrow">→</span><span class="val-goal">${p.cov2035.toFixed(0)}%</span></span>
        </div>`;
      }).join("");
    }

    const sBox = document.getElementById("res-survey-chart");
    if (sBox) {
      sBox.innerHTML = DATA.surveyProblems.map((p) => `
        <div class="sv-item">
          <div class="sv-head">
            <span>${p.label}</span>
            <span class="sv-pct" style="color:${p.color}">${p.pct.toFixed(1).replace(".", ",")}% <span class="sv-count">(${p.count}/${p.total})</span></span>
          </div>
          <div class="sv-track">
            <div class="sv-fill" style="--w:${p.pct}%;background:${p.color}"></div>
          </div>
          <div class="sv-action">Шешімі: ${p.action}</div>
        </div>
      `).join("");
    }

    const srcEl = document.getElementById("sources-list");
    if (srcEl) {
      srcEl.innerHTML = DATA.sources.map((s) => `<div>${s}</div>`).join("");
    }

    // если открыли с гитхаба берем текущий адрес, локально подставляем прод
    const defaultUrl = window.location.protocol.startsWith("http") && !window.location.hostname.includes("localhost") && !window.location.hostname.includes("127.0.0.1")
      ? window.location.href.split("#")[0]
      : "https://saprans.github.io/green-access-almaty/";
    state.qrUrl = defaultUrl;
    const input = document.getElementById("qr-url-input");
    if (input) input.value = defaultUrl;
    renderQr(defaultUrl);
  }

  function animateResearchBars() {
    const view = document.getElementById("view-research");
    if (!view) return;
    requestAnimationFrame(() => view.classList.add("is-ready"));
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
    box.innerHTML = `<div style="font-size:10px;color:#10241c;text-align:center;font-weight:500">QR<br>дайын емес</div>`;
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
    ctx.fillStyle = "#fdfbf7";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#1f1b16";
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

  // старт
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

    wireSolutionFilters();
    renderSolutions();
    renderPilotPassport();
    renderRoadmap();
    renderWorldCases();
    renderArchRefs();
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

    // хэш-роуты чтобы прямые ссылки типа #pilot работали сразу
    const h = (location.hash || "").replace("#", "");
    if (["map", "3d", "beforeafter", "pilot", "research"].includes(h)) {
      switchView(h);
    }
  });

  window.GAAApp = { switchView, openDiorama, openBeforeAfter, jumpFromBA, jumpToProposal, jumpToPark };
})();
