// карта алматы на maplibre, 5 слоев
(function () {
  const DATA = window.GAA_DATA;
  const DISTRICTS = window.ALMATY_DISTRICTS;
  const RIVERS = window.ALMATY_RIVERS;

  // подвинул подписи районов вручную чтоб не налезали на пины
  const LABEL_ANCHORS = {
    "Алмалы":    [76.912, 43.257],
    "Бостандық": [76.912, 43.204],
    "Медеу":     [76.988, 43.246],
    "Әуезов":    [76.826, 43.213],
    "Алатау":    [76.788, 43.314],
    "Наурызбай": [76.786, 43.190],
    "Жетісу":    [76.906, 43.320],
    "Түрксіб":   [76.956, 43.362]
  };

  const ICON = {
    tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M12 3 6 12h4l-2 5h8l-2-5h4z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 5-2.5 5-2.5"/><path d="M2 15c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 5-2.5 5-2.5"/></svg>',
    bus:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M8 17v2M16 17v2"/></svg>',
    wall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 12h16M12 4v16"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7 6 9.5a7 7 0 1 0 12 0z"/></svg>',
    bin:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pause:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>',
    check:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    cross:'<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  const AMENITY_META = [
    { key: "bench",     label: "Орындықтар" },
    { key: "kids",      label: "Балалар алаңы" },
    { key: "sport",     label: "Спорт алаңы" },
    { key: "wc",        label: "Дәретхана" },
    { key: "inclusive", label: "Инклюзивті жолдар" }
  ];

  const PROP_KIND_LABELS = {
    pocket:   "Шағын саябақ (Pocket Park)",
    anchor:   "Тірек саябақ (I кезек)",
    busstop:  "Жасыл аялдама (Green Bus Stop)",
    corridor: "Көк-жасыл өзен дәлізі",
    wall:     "Вертикалды бақ (Green Wall)",
    rain:     "Жаңбыр бағы / био-арық",
    bins:     "Смарт эко-урна станциясы"
  };

  const PARK_KIND_LABELS = {
    park:     "Саябақ",
    botanic:  "Ботаникалық бақ",
    square:   "Сквер",
    corridor: "Өзен дәлізі"
  };

  const YEARS = [2026, 2029, 2035, 2040];

  const state = {
    map: null,
    ready: false,
    layers: {
      parks: true,
      isochrone: true,
      deficit: true,
      amenities: true,
      proposals: true
    },
    isoRing: "all",       // "all" | 5 | 10 | 15
    amenityFilter: "all", // "all" | "bench" | "kids" | "sport" | "wc" | "inclusive"
    basemap: "light",     // "light" | "dark" | "sat"
    is3d: true,
    year: 2026,
    playing: false,
    playTimer: null,
    parkMarkers: [],
    propMarkers: [],
    labelMarkers: []
  };

  function coverageColor(cov) {
    if (cov < 25) return "#b84a3b";
    if (cov < 36) return "#a8623b";
    if (cov < 48) return "#9a6e1f";
    if (cov < 62) return "#4f7d64";
    return "#1b5e43";
  }

  function makeCircle(center, radiusMeters, steps = 40) {
    const [lon, lat] = center;
    const latRad = (lat * Math.PI) / 180;
    const dLat = radiusMeters / 111320;
    const dLon = radiusMeters / (111320 * Math.cos(latRad));
    const coords = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      coords.push([lon + Math.cos(a) * dLon, lat + Math.sin(a) * dLat]);
    }
    return coords;
  }

  function buildIsoFC(radiusMeters) {
    return {
      type: "FeatureCollection",
      features: DATA.parks.map((p) => ({
        type: "Feature",
        properties: { id: p.id, name: p.shortName },
        geometry: { type: "Polygon", coordinates: [makeCircle(p.coords, radiusMeters, 36)] }
      }))
    };
  }

  function buildDistrictFC(year) {
    const key = "cov" + year;
    return {
      type: "FeatureCollection",
      features: DISTRICTS.features.map((f) => {
        const p = f.properties;
        const cov = Number(p[key] ?? p.cov2026);
        const deficitHeight = Math.max(90, Math.round((100 - cov) * 14));
        return {
          type: "Feature",
          properties: {
            ...p,
            covNow: cov,
            fillColor: coverageColor(cov),
            extrudeH: deficitHeight
          },
          geometry: f.geometry
        };
      })
    };
  }

  function fmtNum(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function init() {
    if (state.map) return;
    if (typeof maplibregl === "undefined") {
      const el = document.getElementById("map");
      if (el) {
        el.innerHTML = `<div style="display:grid;place-items:center;height:100%;padding:24px;text-align:center;color:#415c51">
          <div><b>Карта кітапханасы жүктелмеді</b><br><small>Интернет байланысын тексеріп, бетті қайта жаңартыңыз.</small></div></div>`;
      }
      return;
    }

    const style = {
      version: 8,
      sources: {
        "bm-light": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
          ],
          tileSize: 256,
          attribution: "© Esri · OpenStreetMap"
        },
        "bm-dark": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          ],
          tileSize: 256,
          attribution: "© Esri Dark Gray Canvas"
        },
        "bm-sat": {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          ],
          tileSize: 256,
          attribution: "© Esri World Imagery"
        }
      },
      layers: [
        { id: "bm-light-layer", type: "raster", source: "bm-light", layout: { visibility: "visible" } },
        { id: "bm-dark-layer",  type: "raster", source: "bm-dark",  layout: { visibility: "none" } },
        { id: "bm-sat-layer",   type: "raster", source: "bm-sat",   layout: { visibility: "none" } }
      ]
    };

    const map = new maplibregl.Map({
      container: "map",
      style,
      center: [76.858, 43.256],
      zoom: 10.95,
      minZoom: 9.8,
      maxZoom: 17.5,
      pitch: 42,
      bearing: -8,
      antialias: true,
      preserveDrawingBuffer: true
    });
    state.map = map;

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");

    map.on("load", () => {
      state.ready = true;
      addDataLayers();
      addDomMarkers();
      applyVisibility();
      renderDistrictMiniRanking();
      updateTimelineUI();
    });
  }

  function addDataLayers() {
    const map = state.map;

    // слои карты, порядок не ломать (3й слой — районы)
    map.addSource("districts", { type: "geojson", data: buildDistrictFC(state.year) });

    map.addLayer({
      id: "districts-fill",
      type: "fill",
      source: "districts",
      paint: {
        "fill-color": ["get", "fillColor"],
        "fill-opacity": 0.28
      }
    });

    map.addLayer({
      id: "districts-extrude",
      type: "fill-extrusion",
      source: "districts",
      paint: {
        "fill-extrusion-color": ["get", "fillColor"],
        "fill-extrusion-height": ["get", "extrudeH"],
        "fill-extrusion-opacity": 0.22,
        "fill-extrusion-base": 0
      }
    });

    map.addLayer({
      id: "districts-outline",
      type: "line",
      source: "districts",
      paint: {
        "line-color": ["get", "fillColor"],
        "line-width": 2.2,
        "line-opacity": 0.85,
        "line-dasharray": [3, 1.5]
      }
    });

    // реки и каналы
    map.addSource("rivers", { type: "geojson", data: RIVERS });
    map.addLayer({
      id: "rivers-halo",
      type: "line",
      source: "rivers",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#1b5e43",
        "line-width": 7,
        "line-opacity": 0.28,
        "line-blur": 3
      }
    });
    map.addLayer({
      id: "rivers-line",
      type: "line",
      source: "rivers",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#2a6f8f",
        "line-width": 3,
        "line-opacity": 0.90
      }
    });

    // 2 слой — радиусы 5/10/15 мин пешком
    map.addSource("iso-15", { type: "geojson", data: buildIsoFC(1200) });
    map.addSource("iso-10", { type: "geojson", data: buildIsoFC(800) });
    map.addSource("iso-5",  { type: "geojson", data: buildIsoFC(400) });

    map.addLayer({
      id: "iso-15-fill", type: "fill", source: "iso-15",
      paint: { "fill-color": "#2a6f8f", "fill-opacity": 0.08 }
    });
    map.addLayer({
      id: "iso-15-line", type: "line", source: "iso-15",
      paint: { "line-color": "#2a6f8f", "line-width": 1.1, "line-opacity": 0.55, "line-dasharray": [4, 3] }
    });
    map.addLayer({
      id: "iso-10-fill", type: "fill", source: "iso-10",
      paint: { "fill-color": "#4f7d64", "fill-opacity": 0.14 }
    });
    map.addLayer({
      id: "iso-10-line", type: "line", source: "iso-10",
      paint: { "line-color": "#4f7d64", "line-width": 1.3, "line-opacity": 0.65 }
    });
    map.addLayer({
      id: "iso-5-fill", type: "fill", source: "iso-5",
      paint: { "fill-color": "#1b5e43", "fill-opacity": 0.22 }
    });
    map.addLayer({
      id: "iso-5-line", type: "line", source: "iso-5",
      paint: { "line-color": "#144833", "line-width": 1.5, "line-opacity": 0.85 }
    });

    // Clickable districts -> drawer
    map.on("click", "districts-fill", (e) => {
      if (!e.features || !e.features.length) return;
      const p = e.features[0].properties;
      openDistrictDrawer(p);
    });
    map.on("click", "districts-extrude", (e) => {
      if (!e.features || !e.features.length) return;
      const p = e.features[0].properties;
      openDistrictDrawer(p);
    });
    map.on("mouseenter", "districts-fill", () => { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "districts-fill", () => { map.getCanvas().style.cursor = ""; });
  }

  function addDomMarkers() {
    const map = state.map;

    // District labels (urban anchors)
    DISTRICTS.features.forEach((f) => {
      const p = f.properties;
      const anchor = LABEL_ANCHORS[p.name] || [p.lon, p.lat];
      const el = document.createElement("div");
      el.className = "dist-map-label";
      el.style.borderColor = coverageColor(p.cov2026);
      el.innerHTML = `${p.name} <span style="color:${coverageColor(p.cov2026)}">${p.cov2026.toFixed(1).replace(".", ",")}%</span>`;
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openDistrictDrawer(p);
        map.flyTo({ center: anchor, zoom: 12.1, pitch: state.is3d ? 46 : 0, duration: 900 });
      });
      const marker = new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(anchor).addTo(map);
      state.labelMarkers.push({ marker, el, props: p });
    });

    // Layer 1 & 4: Existing parks
    DATA.parks.forEach((p) => {
      const el = document.createElement("div");
      el.className = "mk-park";
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", p.shortName);
      el.innerHTML = p.kind === "botanic" ? ICON.leaf : p.kind === "corridor" ? ICON.wave : ICON.tree;
      const countYes = AMENITY_META.filter((m) => p.amenities[m.key]).length;

      const popup = new maplibregl.Popup({ offset: 18, closeButton: false, closeOnClick: false })
        .setHTML(`<div style="font-size:12px"><b>${p.shortName}</b><br><span style="color:#544c42">${p.district} · ${p.areaHa.toFixed(1).replace(".", ",")} га · ${countYes}/5</span></div>`);

      el.addEventListener("mouseenter", () => popup.setLngLat(p.coords).addTo(map));
      el.addEventListener("mouseleave", () => popup.remove());
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        popup.remove();
        openParkDrawer(p);
        map.flyTo({ center: p.coords, zoom: 13.7, pitch: state.is3d ? 48 : 0, duration: 950 });
      });

      const marker = new maplibregl.Marker({ element: el }).setLngLat(p.coords).addTo(map);
      state.parkMarkers.push({ marker, el, park: p });
    });

    // Layer 5: Proposed JASYL QALA interventions
    DATA.proposals.forEach((pr) => {
      const el = document.createElement("div");
      el.className = pr.kind === "busstop" ? "mk-bus"
        : pr.kind === "wall" ? "mk-wall"
        : pr.kind === "rain" ? "mk-rain"
        : pr.kind === "bins" ? "mk-bins"
        : "mk-prop";
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", pr.name);
      el.innerHTML = pr.kind === "busstop" ? ICON.bus
        : pr.kind === "corridor" ? ICON.wave
        : pr.kind === "wall" ? ICON.wall
        : pr.kind === "rain" ? ICON.drop
        : pr.kind === "bins" ? ICON.bin
        : ICON.plus;

      const szText = pr.sizeLabel || (pr.areaHa < 0.1 ? "1 павильон" : pr.areaHa.toFixed(2).replace(".", ",") + " га");
      const popup = new maplibregl.Popup({ offset: 20, closeButton: false, closeOnClick: false })
        .setHTML(`<div style="font-size:12px"><b style="color:#1b5e43">${pr.name}</b><br><span style="color:#544c42">${pr.year} ж. · ${szText} · ${pr.cooling}</span></div>`);

      el.addEventListener("mouseenter", () => popup.setLngLat(pr.coords).addTo(map));
      el.addEventListener("mouseleave", () => popup.remove());
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        popup.remove();
        openProposalDrawer(pr);
        map.flyTo({ center: pr.coords, zoom: 13.9, pitch: state.is3d ? 50 : 0, duration: 950 });
      });

      const marker = new maplibregl.Marker({ element: el }).setLngLat(pr.coords).addTo(map);
      state.propMarkers.push({ marker, el, prop: pr });
    });
  }

  function applyVisibility() {
    if (!state.ready) return;
    const map = state.map;

    // Layer 3: deficit choropleth / extrusion
    const showDef = state.layers.deficit;
    map.setLayoutProperty("districts-fill", "visibility", showDef && !state.is3d ? "visible" : "none");
    map.setLayoutProperty("districts-extrude", "visibility", showDef && state.is3d ? "visible" : "none");
    map.setLayoutProperty("districts-outline", "visibility", showDef ? "visible" : "none");
    state.labelMarkers.forEach(({ el }) => {
      el.style.display = showDef ? "block" : "none";
    });

    // Layer 2: isochrones
    const showIso = state.layers.isochrone;
    const show5 = showIso && (state.isoRing === "all" || Number(state.isoRing) === 5);
    const show10 = showIso && (state.isoRing === "all" || Number(state.isoRing) === 10);
    const show15 = showIso && (state.isoRing === "all" || Number(state.isoRing) === 15);
    ["fill", "line"].forEach((s) => {
      map.setLayoutProperty(`iso-5-${s}`,  "visibility", show5  ? "visible" : "none");
      map.setLayoutProperty(`iso-10-${s}`, "visibility", show10 ? "visible" : "none");
      map.setLayoutProperty(`iso-15-${s}`, "visibility", show15 ? "visible" : "none");
    });

    // Layer 1 & 4: parks + amenity highlight filter
    const showParks = state.layers.parks;
    const filterKey = state.amenityFilter;
    state.parkMarkers.forEach(({ el, park }) => {
      el.style.display = showParks ? "grid" : "none";
      if (!showParks) return;
      if (state.layers.amenities && filterKey !== "all") {
        const has = Boolean(park.amenities[filterKey]);
        el.style.background = has ? "#1b5e43" : "#b84a3b";
        el.style.opacity = has ? "1" : "0.75";
        el.style.boxShadow = has
          ? "0 0 0 3px rgba(27,94,67,0.28)"
          : "0 0 0 3px rgba(184,74,59,0.25)";
      } else {
        el.style.background = "#1b5e43";
        el.style.opacity = "1";
        el.style.boxShadow = "0 2px 6px rgba(31,27,22,0.25)";
      }
    });

    // Layer 5: proposals
    const showProps = state.layers.proposals;
    state.propMarkers.forEach(({ el, prop }) => {
      el.style.display = showProps ? "grid" : "none";
      if (!showProps) return;
      const active = prop.year <= state.year;
      el.style.opacity = active ? "1" : "0.52";
      el.style.filter = active ? "none" : "saturate(0.6)";
    });

    // River corridor width grows in 2029+
    const wide = state.year >= 2029;
    map.setPaintProperty("rivers-halo", "line-width", wide ? 14 : 7);
    map.setPaintProperty("rivers-halo", "line-opacity", wide ? 0.52 : 0.32);
    map.setPaintProperty("rivers-line", "line-width", wide ? 4.4 : 3.0);
  }

  function updateTimelineUI() {
    const yearEl = document.getElementById("tl-year");
    const sliderEl = document.getElementById("tl-slider");
    const idx = YEARS.indexOf(state.year);
    if (yearEl) yearEl.textContent = state.year + " ж.";
    if (sliderEl && idx >= 0) sliderEl.value = idx;

    const kpi = DATA.timelineKpis[state.year];
    if (kpi) {
      const set = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v; };
      set("kpi-tl-cov",  kpi.cov.toFixed(1).replace(".", ",") + "%");
      set("kpi-tl-dist", fmtNum(kpi.dist) + " м");
      set("kpi-tl-m2",   kpi.m2.toFixed(1).replace(".", ",") + " м²");
      set("kpi-tl-sat",  kpi.sat.toFixed(1).replace(".", ",") + "%");
      set("tl-note",     kpi.note);
    }

    if (state.ready) {
      state.map.getSource("districts").setData(buildDistrictFC(state.year));
      const key = "cov" + state.year;
      state.labelMarkers.forEach(({ el, props }) => {
        const cov = Number(props[key] ?? props.cov2026);
        const col = coverageColor(cov);
        el.style.borderColor = col;
        el.innerHTML = `${props.name} <span style="color:${col}">${cov.toFixed(1).replace(".", ",")}%</span>`;
      });
      applyVisibility();
      state.map.triggerRepaint();
    }
    renderDistrictMiniRanking();
  }

  function renderDistrictMiniRanking() {
    const lbl = document.getElementById("dist-mini-lbl");
    if (lbl) lbl.textContent = `Аудандар: 700 м жаяу қамту (${state.year} ж.)`;
    const box = document.getElementById("dist-mini");
    if (!box) return;
    const key = "cov" + state.year;
    const rows = DISTRICTS.features
      .map((f) => ({ p: f.properties, cov: Number(f.properties[key] ?? f.properties.cov2026) }))
      .sort((a, b) => a.cov - b.cov);

    box.innerHTML = rows.map(({ p, cov }) => {
      const col = coverageColor(cov);
      return `<button class="dist-row" type="button" data-district="${p.name}">
        <span class="dist-row-name">${p.name}</span>
        <span class="dist-bar-bg"><span class="dist-bar-fill" style="width:${Math.min(100, cov)}%;background:${col}"></span></span>
        <span class="dist-row-pct" style="color:${col}">${cov.toFixed(1).replace(".", ",")}%</span>
      </button>`;
    }).join("");

    box.querySelectorAll(".dist-row").forEach((btn) => {
      btn.addEventListener("click", () => flyToDistrict(btn.dataset.district));
    });
  }

  function openParkDrawer(park) {
    const drawer = document.getElementById("detail-drawer");
    const hero = document.getElementById("drawer-hero-img");
    const tag = document.getElementById("drawer-tag");
    const body = document.getElementById("drawer-body");
    if (!drawer || !body) return;

    hero.src = park.photo;
    hero.alt = park.name;
    tag.textContent = `${PARK_KIND_LABELS[park.kind] || "Саябақ"} · ${park.district}`;

    const amenHtml = AMENITY_META.map((m) => {
      const yes = Boolean(park.amenities[m.key]);
      return `<div class="amenity-item ${yes ? "yes" : "no"}">${yes ? ICON.check : ICON.cross}<span>${m.label}</span></div>`;
    }).join("");

    body.innerHTML = `
      <div>
        <div class="drawer-title">${park.name}</div>
        <div class="drawer-addr">${park.address} · <span class="mono">${park.areaHa.toFixed(1).replace(".", ",")} га</span></div>
      </div>
      <div>
        <div class="chip-label">Жаяу радиустағы тұрғын үй саны (2-қабат)</div>
        <div class="drawer-metrics">
          <div class="d-metric"><div class="d-metric-v">${fmtNum(park.houses5)} үй</div><div class="d-metric-l">5 мин · 400 м</div></div>
          <div class="d-metric"><div class="d-metric-v">${fmtNum(park.houses10)} үй</div><div class="d-metric-l">10 мин · 800 м</div></div>
          <div class="d-metric"><div class="d-metric-v">${fmtNum(park.houses15)} үй</div><div class="d-metric-l">15 мин · 1,2 км</div></div>
        </div>
      </div>
      <div class="drawer-info-strip">
        Мектеп (15 мин): <b class="mono">${park.schools}</b> · Емхана: <b class="mono">${park.clinics}</b>
      </div>
      <div>
        <div class="chip-label">Саябақ инфрақұрылымы (4-қабат)</div>
        <div class="amenity-grid">${amenHtml}</div>
      </div>
      <p class="drawer-note">${park.note}</p>
      <button class="btn-secondary" type="button" onclick="window.GAAApp.switchView('pilot')">
        6 шешім және материалдарды көру
      </button>
    `;
    drawer.classList.add("open");
  }

  function openProposalDrawer(prop) {
    const drawer = document.getElementById("detail-drawer");
    const hero = document.getElementById("drawer-hero-img");
    const tag = document.getElementById("drawer-tag");
    const body = document.getElementById("drawer-body");
    if (!drawer || !body) return;

    hero.src = prop.photo;
    hero.alt = prop.name;
    tag.textContent = `Ұсыныс · ${prop.year} ж. · ${prop.district}`;

    const actions = [];
    if (prop.dioramaId) {
      actions.push(`<button class="btn-primary" type="button" onclick="window.GAAApp.openDiorama('${prop.dioramaId}')">3D макетте көру</button>`);
    }
    if (prop.beforeAfterId) {
      actions.push(`<button class="btn-secondary" type="button" onclick="window.GAAApp.openBeforeAfter('${prop.beforeAfterId}')">Бұрын / Кейін салыстыру</button>`);
    }
    actions.push(`<button class="btn-secondary" type="button" onclick="window.GAAApp.switchView('pilot')">6 шешім · Қайда / Қашан / Қалай</button>`);

    body.innerHTML = `
      <div>
        <div class="drawer-title">${prop.name}</div>
        <div class="drawer-addr">${prop.address} · ${PROP_KIND_LABELS[prop.kind] || ""}</div>
      </div>
      <div class="drawer-metrics">
        <div class="d-metric"><div class="d-metric-v">${prop.year} ж.</div><div class="d-metric-l">Іске асыру кезеңі</div></div>
        <div class="d-metric"><div class="d-metric-v">${prop.cooling}</div><div class="d-metric-l">Салқындау</div></div>
        <div class="d-metric"><div class="d-metric-v">${prop.sizeLabel || (prop.areaHa < 0.1 ? "1 павильон" : prop.areaHa.toFixed(2).replace(".", ",") + " га")}</div><div class="d-metric-l">Көлемі</div></div>
      </div>
      <div class="drawer-info-strip accent">
        Қамтылатын халық: ${prop.residents}
      </div>
      <p class="drawer-note">${prop.note}</p>
      <div style="display:flex;flex-direction:column;gap:6px">${actions.join("")}</div>
    `;
    drawer.classList.add("open");
  }

  function openDistrictDrawer(p) {
    const drawer = document.getElementById("detail-drawer");
    const hero = document.getElementById("drawer-hero-img");
    const tag = document.getElementById("drawer-tag");
    const body = document.getElementById("drawer-body");
    if (!drawer || !body) return;

    const c26 = Number(p.cov2026);
    const c29 = Number(p.cov2029);
    const c35 = Number(p.cov2035);
    const c40 = Number(p.cov2040);

    hero.src = c26 < 35 ? "assets/after_pocket_park.jpg?v=20261221j" : c26 < 46 ? "assets/after_green_corridor.jpg?v=20261221j" : "assets/tier_1_park.jpg";
    hero.alt = p.name;
    tag.textContent = p.tierLabel || "Аудан талдауы";

    body.innerHTML = `
      <div>
        <div class="drawer-title">${p.name} ауданы</div>
        <div class="drawer-addr">Халқы: ${p.pop} · Тіркелген нысандар: <span class="mono">${p.count} (${String(p.share).replace(".", ",")}%)</span></div>
      </div>
      <div>
        <div class="chip-label">700 м (10 мин жаяу) саябақпен қамтылуы</div>
        <div class="drawer-metrics">
          <div class="d-metric"><div class="d-metric-v" style="color:${coverageColor(c26)}">${c26.toFixed(1).replace(".", ",")}%</div><div class="d-metric-l">2026 қазіргі</div></div>
          <div class="d-metric"><div class="d-metric-v" style="color:${coverageColor(c35)}">${c35.toFixed(0)}%</div><div class="d-metric-l">2035 мақсат</div></div>
          <div class="d-metric"><div class="d-metric-v" style="color:#1b5e43">${c40.toFixed(0)}%</div><div class="d-metric-l">2040 болжам</div></div>
        </div>
      </div>
      <div class="drawer-info-strip">
        <div style="font-weight:500;margin-bottom:4px;color:var(--ink)">Жылдар бойынша өсім серпіні</div>
        <div class="mono" style="display:flex;gap:8px;align-items:center">
          <span>2026: ${c26.toFixed(1).replace(".", ",")}%</span> →
          <span>2029: ${c29.toFixed(0)}%</span> →
          <span>2040: ${c40.toFixed(0)}%</span>
        </div>
      </div>
      <div>
        <div class="chip-label">Басым іс-шара (3.2 және 3.4)</div>
        <p class="drawer-note">${p.action}</p>
      </div>
      <button class="btn-primary" type="button" onclick="window.GAAApp.switchView('beforeafter')">Бұрын / Кейін шешімдерін көру</button>
    `;
    drawer.classList.add("open");
  }

  function closeDrawer() {
    const drawer = document.getElementById("detail-drawer");
    if (drawer) drawer.classList.remove("open");
  }

  function setLayer(name, on) {
    state.layers[name] = Boolean(on);
    applyVisibility();
  }

  function setIsoRing(val) {
    state.isoRing = val;
    applyVisibility();
  }

  function setAmenityFilter(key) {
    state.amenityFilter = key;
    applyVisibility();
  }

  function setBasemap(styleKey) {
    state.basemap = styleKey;
    if (!state.ready) return;
    ["light", "dark", "sat"].forEach((k) => {
      state.map.setLayoutProperty(`bm-${k}-layer`, "visibility", k === styleKey ? "visible" : "none");
    });
  }

  function set3D(is3d) {
    state.is3d = Boolean(is3d);
    if (!state.ready) return;
    state.map.easeTo({ pitch: state.is3d ? 44 : 0, bearing: state.is3d ? -8 : 0, duration: 650 });
    applyVisibility();
  }

  function setYear(year) {
    state.year = YEARS.includes(Number(year)) ? Number(year) : 2026;
    updateTimelineUI();
  }

  function setYearByIndex(idx) {
    const clamped = Math.max(0, Math.min(YEARS.length - 1, Number(idx)));
    state.year = YEARS[clamped];
    updateTimelineUI();
  }

  function togglePlay() {
    const btn = document.getElementById("tl-play-btn");
    if (state.playing) {
      state.playing = false;
      clearInterval(state.playTimer);
      state.playTimer = null;
      if (btn) btn.innerHTML = ICON.play;
      return;
    }
    state.playing = true;
    if (btn) btn.innerHTML = ICON.pause;
    state.playTimer = setInterval(() => {
      const nextIdx = (YEARS.indexOf(state.year) + 1) % YEARS.length;
      state.year = YEARS[nextIdx];
      updateTimelineUI();
    }, 2200);
  }

  function flyToDistrict(name) {
    const f = DISTRICTS.features.find((x) => x.properties.name === name);
    if (!f || !state.ready) return;
    const anchor = LABEL_ANCHORS[name] || [f.properties.lon, f.properties.lat];
    openDistrictDrawer(f.properties);
    state.map.flyTo({ center: anchor, zoom: 12.15, pitch: state.is3d ? 46 : 0, duration: 950 });
  }

  function flyToPark(id) {
    const pk = DATA.parks.find((x) => x.id === id);
    if (!pk) return;
    openParkDrawer(pk);
    if (state.ready && state.map) {
      state.map.flyTo({ center: pk.coords, zoom: 13.8, pitch: state.is3d ? 48 : 0, duration: 1050 });
    }
  }

  function flyToProposal(id) {
    const pr = DATA.proposals.find((x) => x.id === id);
    if (!pr) return;
    openProposalDrawer(pr);
    if (state.ready && state.map) {
      state.map.flyTo({ center: pr.coords, zoom: 14.3, pitch: state.is3d ? 50 : 0, duration: 1050 });
    }
  }

  function resetView() {
    if (!state.ready) return;
    closeDrawer();
    state.map.flyTo({ center: [76.858, 43.256], zoom: 10.95, pitch: state.is3d ? 42 : 0, bearing: -8, duration: 900 });
  }

  function resize() {
    if (state.map) state.map.resize();
  }

  window.GAAMap = {
    init, setLayer, setIsoRing, setAmenityFilter, setBasemap, set3D,
    setYear, setYearByIndex, togglePlay, flyToDistrict, flyToPark, flyToProposal,
    resetView, closeDrawer, resize
  };
})();
