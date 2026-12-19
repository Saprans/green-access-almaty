// Interactive procedural Three.js WebGL 3D architectural dioramas for GREEN ACCESS ALMATY
// Scenes: "pocket" (Саялы шағын саябағы), "busstop" (Қалқаман жасыл аялдамасы), "corridor" (ҮАК/Есентай жасыл дәлізі)
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const SCENE_META = {
  pocket: {
    title: "«Саялы» шағын саябағы",
    sub: "Алатау ауданы · 0,35 га · Пилот №1",
    tempBefore: 42.0,
    tempAfter: 34.4,
    canopyAfter: 38,
    budget: "48,5 млн ₸",
    features: [
      "28 ыстыққа төзімді ағаш (қарағаш, емен, алма)",
      "Арықпен тамшылатып суару микро-арнасы",
      "Ағаш пергола + 12 орындық + пандус",
      "Балалар алаңы, 6 датчикті эко-урна, 6 күн-LED шам"
    ],
    cam: {
      overview: { pos: [21, 16, 22], target: [0, 1.2, 0] },
      entry:    { pos: [1.5, 4.2, 16.5], target: [0, 1.5, -2] },
      top:      { pos: [0.1, 31, 7], target: [0, 0, 0] }
    }
  },
  busstop: {
    title: "«Қалқаман» жасыл аялдамасы",
    sub: "Наурызбай ауданы · Green Bus Stop пилот",
    tempBefore: 43.5,
    tempAfter: 36.2,
    canopyAfter: 29,
    budget: "11,2 млн ₸",
    features: [
      "Седум жасыл төбе + вертикалды өсімдік қабырғасы",
      "Күн панелі + кешкі LED жарық + микро-тұман",
      "Тактильді плитка + қос сұрыптау эко-урнасы",
      "Арықпен суарылатын 4 көлеңкелі ағаш және биодренаж"
    ],
    cam: {
      overview: { pos: [15, 9.5, 16], target: [0, 1.5, -1] },
      entry:    { pos: [5.5, 3.1, 8.8], target: [0, 1.8, -1.2] },
      top:      { pos: [0.1, 24, 6], target: [0, 0, -1] }
    }
  },
  corridor: {
    title: "ҮАК / Есентай жасыл дәлізі",
    sub: "Жетісу / Алмалы · Сеул & Сингапур үлгісі",
    tempBefore: 41.2,
    tempAfter: 33.8,
    canopyAfter: 44,
    budget: "290 млн ₸ (кезеңдік)",
    features: [
      "Бетон арнаны табиғи тас-террасаға ауыстыру",
      "Ағаш пен болаттан жасалған доға жаяу көпір",
      "Екі жағалауда үздіксіз жасыл веложол",
      "Тау самалы дәлізі, перголалар және күн-LED шамдар"
    ],
    cam: {
      overview: { pos: [20, 13.5, 22], target: [0, 1.2, -1] },
      entry:    { pos: [0.5, 4.4, 19], target: [0, 1.8, -4] },
      top:      { pos: [0.1, 33, 6], target: [0, 0, 0] }
    }
  }
};

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerpColor(a, b, t) {
  return a.clone().lerp(b, t);
}

// Procedural material helper
function stdMat(color, roughness = 0.85, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

class AlmatyDiorama {
  constructor() {
    this.initialized = false;
    this.paused = false;
    this.activeSceneKey = "pocket";
    this.targetMorph = 0.82;
    this.currentMorph = 0.82;
    this.hour = 14.5;
    this.autoOrbit = true;
    this.rafId = null;
    this.clock = new THREE.Clock();

    // Animated registries per scene
    this.sceneGroups = {};
    this.growables = [];
    this.fadeBefore = [];
    this.swayTrees = [];
    this.lamps = [];
    this.waterMeshes = [];
    this.mistGroup = null;
    this.movingBus = null;

    this.camLerp = null;
  }

  init() {
    if (this.initialized) {
      this.resize();
      return;
    }
    const canvas = document.getElementById("diorama-canvas");
    const fallback = document.getElementById("diorama-fallback");
    if (!canvas) return;

    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
    } catch (e) {
      if (fallback) fallback.style.display = "flex";
      canvas.style.display = "none";
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#cbe4f4");
    this.scene.fog = new THREE.Fog("#d4e9f2", 42, 118);

    this.camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.2, 220);
    this.camera.position.set(21, 16, 22);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.475;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 54;
    this.controls.autoRotate = this.autoOrbit;
    this.controls.autoRotateSpeed = 0.55;
    this.controls.addEventListener("start", () => { this.camLerp = null; });

    // Lighting
    this.hemi = new THREE.HemisphereLight("#d8f0ff", "#5c7a67", 0.72);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight("#fff4dd", 2.05);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 2;
    this.sun.shadow.camera.far = 90;
    const d = 24;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0005;
    this.scene.add(this.sun);

    this.fill = new THREE.DirectionalLight("#a8d4f0", 0.45);
    this.fill.position.set(-18, 12, -16);
    this.scene.add(this.fill);

    // Build shared Almaty mountain backdrop + base plinth
    this.buildMountains();

    // Build 3 selectable dioramas
    this.sceneGroups.pocket = this.buildPocketPark();
    this.sceneGroups.busstop = this.buildBusStop();
    this.sceneGroups.corridor = this.buildCorridor();

    Object.values(this.sceneGroups).forEach((g) => this.scene.add(g));

    this.setScene(this.activeSceneKey, true);
    this.setHour(this.hour);
    this.setMorph(Math.round(this.targetMorph * 100));

    this.resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => this.resize());
    });
    if (canvas.parentElement) this.resizeObserver.observe(canvas.parentElement);
    this.resize();

    this.initialized = true;
    this.startLoop();
  }

  // Reusable architectural building pieces
  makeTree(x, z, scale = 1, kind = "broad", sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const trunkH = (kind === "pine" ? 1.5 : 1.75) * scale;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11 * scale, 0.19 * scale, trunkH, 7),
      stdMat("#634832", 0.92)
    );
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const greens = kind === "pine"
      ? ["#17593b", "#1e6e48", "#267c52"]
      : kind === "apple"
        ? ["#2e9e5b", "#49b86c", "#f9a8d4"]
        : ["#1d7c4f", "#2e9e5b", "#4eb56b"];

    if (kind === "pine") {
      [0, 1, 2].forEach((i) => {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry((1.25 - i * 0.28) * scale, (1.8 - i * 0.2) * scale, 8),
          stdMat(greens[i], 0.85)
        );
        cone.position.y = (1.9 + i * 0.95) * scale;
        cone.castShadow = true;
        g.add(cone);
      });
    } else {
      const puffs = [
        [0, 2.35, 0, 1.05],
        [0.52, 2.05, 0.35, 0.72],
        [-0.48, 2.1, -0.28, 0.76],
        [0.2, 2.85, -0.18, 0.68]
      ];
      puffs.forEach(([px, py, pz, r], i) => {
        const col = greens[i % greens.length];
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), stdMat(col, 0.82));
        m.position.set(px * scale, py * scale, pz * scale);
        m.castShadow = true;
        m.receiveShadow = true;
        g.add(m);
      });
    }

    this.growables.push({ obj: g, sceneKey, start: 0.08 + Math.random() * 0.28, end: 0.72 + Math.random() * 0.25, mode: "scaleY" });
    this.swayTrees.push({ obj: g, sceneKey, phase: Math.random() * Math.PI * 2, amp: 0.025 + Math.random() * 0.02 });
    return g;
  }

  makeShrub(x, z, r = 0.52, color = "#37a35e", sceneKey, start = 0.15) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), stdMat(color, 0.85));
    m.scale.y = 0.72;
    m.position.set(x, r * 0.42, z);
    m.castShadow = true;
    m.receiveShadow = true;
    this.growables.push({ obj: m, sceneKey, start, end: start + 0.45, mode: "scale" });
    return m;
  }

  makeLamp(x, z, h = 3.2, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, h, 8), stdMat("#203a30", 0.5, 0.6));
    pole.position.y = h / 2;
    pole.castShadow = true;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.1), stdMat("#203a30", 0.5, 0.6));
    arm.position.set(0.18, h, 0);
    g.add(arm);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: "#fff3cc", emissive: "#ffb347", emissiveIntensity: 0.0, roughness: 0.25
    });
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.16), bulbMat);
    bulb.position.set(0.32, h - 0.05, 0);
    g.add(bulb);

    const light = new THREE.PointLight("#ffd27d", 0, 10, 1.8);
    light.position.set(0.32, h - 0.3, 0);
    g.add(light);

    this.lamps.push({ bulbMat, light, sceneKey });
    this.growables.push({ obj: g, sceneKey, start: 0.38, end: 0.85, mode: "scaleY" });
    return g;
  }

  makeBench(x, z, rotY = 0, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.52), stdMat("#b9824f", 0.72));
    seat.position.y = 0.48;
    seat.castShadow = true;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.08), stdMat("#b9824f", 0.72));
    back.position.set(0, 0.78, -0.22);
    back.rotation.x = -0.15;
    back.castShadow = true;
    g.add(back);
    [-0.7, 0.7].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.46), stdMat("#22382f", 0.5, 0.6));
      leg.position.set(lx, 0.24, 0);
      leg.castShadow = true;
      g.add(leg);
    });
    this.growables.push({ obj: g, sceneKey, start: 0.32, end: 0.78, mode: "scale" });
    return g;
  }

  makeApartment(x, z, w, h, d, tone = "#dfd9cb", rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stdMat(tone, 0.9));
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.28, d + 0.3), stdMat("#7d8580", 0.85));
    roof.position.y = h + 0.12;
    g.add(roof);

    // Simple window bands
    const rows = Math.max(2, Math.floor(h / 1.45));
    const cols = Math.max(2, Math.floor(w / 1.65));
    const winMat = stdMat("#526c7c", 0.25, 0.3);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.08), winMat);
        win.position.set(
          -w / 2 + (c + 0.5) * (w / cols),
          1.25 + r * ((h - 1.5) / rows),
          d / 2 + 0.02
        );
        g.add(win);
      }
    }
    return g;
  }

  buildMountains() {
    const mt = new THREE.Group();
    mt.position.set(0, -1.2, -46);
    const peaks = [
      [-40, 18, 22], [-25, 24, 20], [-10, 20, 18],
      [4, 27, 22], [19, 22, 19], [34, 19, 21]
    ];
    peaks.forEach(([x, h, r]) => {
      const rock = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 7),
        stdMat("#6a8293", 0.96, 0)
      );
      rock.position.set(x, h / 2, (Math.random() - 0.5) * 6);
      rock.rotation.y = Math.random() * Math.PI;
      mt.add(rock);

      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.42, h * 0.4, 7),
        stdMat("#f4f8fc", 0.88, 0)
      );
      cap.position.set(rock.position.x, h * 0.81, rock.position.z);
      cap.rotation.y = rock.rotation.y;
      mt.add(cap);
    });
    this.scene.add(mt);
  }

  // ===== SCENE 1: POCKET PARK ("Саялы", 0.35 га) =====
  buildPocketPark() {
    const key = "pocket";
    const root = new THREE.Group();

    // Base plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 1.2, 22), stdMat("#cbd5ce", 0.95));
    plinth.position.y = -0.62;
    plinth.receiveShadow = true;
    root.add(plinth);

    // Dusty bare courtyard base (always present beneath turf)
    const bare = new THREE.Mesh(new THREE.BoxGeometry(26, 0.08, 20), stdMat("#c2b399", 0.96));
    bare.position.y = 0.0;
    bare.receiveShadow = true;
    root.add(bare);

    // Surrounding Almaty apartment blocks (back edge)
    root.add(this.makeApartment(-8.5, -12.6, 10.5, 9.2, 4.6, "#dfd7c7"));
    root.add(this.makeApartment(7.5, -12.6, 11.2, 10.6, 4.6, "#d4cec2"));

    // BEFORE elements (fade/shrink out)
    const beforeCars = [[-7, 6.2, "#9ca3af"], [-3, 6.4, "#cbd5e1"], [7.5, 5.8, "#64748b"]];
    beforeCars.forEach(([x, z, col]) => {
      const car = new THREE.Group();
      car.position.set(x, 0.04, z);
      const low = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 1.3), stdMat(col, 0.45, 0.3));
      low.position.y = 0.42; low.castShadow = true; car.add(low);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 1.15), stdMat("#e2e8f0", 0.25, 0.2));
      top.position.set(-0.15, 0.95, 0); top.castShadow = true; car.add(top);
      root.add(car);
      this.fadeBefore.push({ obj: car, sceneKey: key });
    });

    // Cracked asphalt & scattered trash blobs
    for (let i = 0; i < 16; i++) {
      const trash = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18 + Math.random() * 0.14, 0),
        stdMat(i % 2 === 0 ? "#e2e8f0" : "#b45309", 0.85)
      );
      trash.position.set((Math.random() - 0.5) * 18, 0.12, (Math.random() - 0.5) * 14);
      root.add(trash);
      this.fadeBefore.push({ obj: trash, sceneKey: key });
    }

    // AFTER: Lush turf lawn + curved permeable eco-tiles
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(24.6, 0.14, 18.6), stdMat("#52a457", 0.94));
    lawn.position.y = 0.07;
    lawn.receiveShadow = true;
    root.add(lawn);
    this.growables.push({ obj: lawn, sceneKey: key, start: 0.02, end: 0.45, mode: "opacity" });

    // Eco-tile walkway cross
    const path1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 18.6), stdMat("#e7e3d8", 0.88));
    path1.position.set(-1.5, 0.08, 0); path1.receiveShadow = true; root.add(path1);
    const path2 = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.16, 2.7), stdMat("#e7e3d8", 0.88));
    path2.position.set(0, 0.08, -0.5); path2.receiveShadow = true; root.add(path2);
    this.growables.push({ obj: path1, sceneKey: key, start: 0.05, end: 0.48, mode: "scaleY" });
    this.growables.push({ obj: path2, sceneKey: key, start: 0.08, end: 0.50, mode: "scaleY" });

    // Aryk micro-water channel + small bridge
    const arykStone = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 18.4), stdMat("#8f9aa0", 0.9));
    arykStone.position.set(1.2, 0.07, 0); root.add(arykStone);
    const waterMat = stdMat("#22a6d4", 0.18, 0.15, { transparent: true, opacity: 0.88 });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 18.2, 1, 20), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(1.2, 0.19, 0);
    root.add(water);
    this.waterMeshes.push({ mesh: water, sceneKey: key, baseY: 0.19 });
    this.growables.push({ obj: arykStone, sceneKey: key, start: 0.12, end: 0.55, mode: "scaleY" });
    this.growables.push({ obj: water, sceneKey: key, start: 0.18, end: 0.62, mode: "opacity" });

    const footBridge = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 2.9), stdMat("#b9824f", 0.72));
    footBridge.position.set(1.2, 0.28, -0.5); footBridge.castShadow = true; root.add(footBridge);
    this.growables.push({ obj: footBridge, sceneKey: key, start: 0.28, end: 0.72, mode: "scaleY" });

    // Timber-slat pergola
    const perg = new THREE.Group();
    perg.position.set(-7.2, 0.12, -2.5);
    const pergBase = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 4.6), stdMat("#dfd6c6", 0.86));
    pergBase.receiveShadow = true; perg.add(pergBase);
    [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.24), stdMat("#9b6a3e", 0.75));
      post.position.set(px, 1.6, pz); post.castShadow = true; perg.add(post);
    });
    for (let i = -3.1; i <= 3.1; i += 0.52) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 4.8), stdMat("#b9824f", 0.72));
      slat.position.set(i, 3.25, 0); slat.castShadow = true; perg.add(slat);
    }
    root.add(perg);
    this.growables.push({ obj: perg, sceneKey: key, start: 0.22, end: 0.75, mode: "scaleY" });

    root.add(this.makeBench(-7.2, -3.5, 0, key));
    root.add(this.makeBench(-7.2, -1.5, Math.PI, key));
    root.add(this.makeBench(-3.2, 3.8, Math.PI / 2, key));
    root.add(this.makeBench(3.2, 4.5, -Math.PI / 2, key));

    // Kids playground on terracotta safety pad
    const playPad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.14, 24), stdMat("#d87556", 0.88));
    playPad.position.set(7.2, 0.12, 2.2); playPad.receiveShadow = true; root.add(playPad);
    this.growables.push({ obj: playPad, sceneKey: key, start: 0.2, end: 0.62, mode: "scaleY" });

    const slide = new THREE.Group();
    slide.position.set(6.9, 0.16, 1.8);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 1.5), stdMat("#d99a29", 0.7));
    tower.position.y = 0.9; tower.castShadow = true; slide.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.9, 4), stdMat("#146c51", 0.72));
    roof.position.y = 2.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; slide.add(roof);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 2.5), stdMat("#22a66f", 0.4));
    chute.position.set(0, 0.85, 1.6); chute.rotation.x = 0.56; chute.castShadow = true; slide.add(chute);
    root.add(slide);
    this.growables.push({ obj: slide, sceneKey: key, start: 0.35, end: 0.85, mode: "scaleY" });

    // Eco sorting bins
    const binGroup = new THREE.Group();
    binGroup.position.set(-3.4, 0.14, 1.6);
    ["#146c51", "#0284c7", "#d97706"].forEach((col, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 0.42), stdMat(col, 0.48, 0.2));
      b.position.set(i * 0.48, 0.41, 0); b.castShadow = true; binGroup.add(b);
    });
    root.add(binGroup);
    this.growables.push({ obj: binGroup, sceneKey: key, start: 0.42, end: 0.88, mode: "scale" });

    // Trees & shrubs
    const treeSpecs = [
      [-10.2, 5.2, 1.25, "broad"], [-10.5, -5.8, 1.15, "pine"], [-5.2, -7.2, 1.3, "apple"],
      [4.5, -6.5, 1.2, "broad"], [9.8, -5.4, 1.1, "pine"], [10.4, 5.6, 1.05, "broad"],
      [4.2, 6.2, 0.95, "apple"], [-4.2, 6.8, 1.05, "broad"], [0.2, -7.2, 1.25, "broad"],
      [-9.5, 1.2, 0.95, "apple"], [9.8, -0.8, 1.0, "broad"], [4.6, -2.5, 0.85, "broad"]
    ];
    treeSpecs.forEach(([x, z, s, k]) => root.add(this.makeTree(x, z, s, k, key)));

    [[-5.5, 3.8], [3.5, -4.5], [2.6, 2.6], [-2.5, -4.8], [8.8, 5.5], [-8.8, 4.2]].forEach(([x, z], i) => {
      root.add(this.makeShrub(x, z, 0.48 + (i % 2) * 0.14, i % 3 === 0 ? "#4eb869" : "#2e9e5b", key));
    });

    // Solar LED lamps
    [[-3.1, -6.5], [-3.1, 6.0], [2.5, -3.5], [2.5, 5.5], [-9.2, -2.2], [9.5, 2.5]].forEach(([x, z]) => {
      root.add(this.makeLamp(x, z, 3.1, key));
    });

    return root;
  }

  // ===== SCENE 2: GREEN BUS STOP ("Қалқаман", Наурызбай) =====
  buildBusStop() {
    const key = "busstop";
    const root = new THREE.Group();

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(26, 1.1, 18), stdMat("#cbd5ce", 0.95));
    plinth.position.y = -0.56; plinth.receiveShadow = true; root.add(plinth);

    // Wide asphalt road + lane markings
    const road = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.1, 8.8), stdMat("#3a4248", 0.92));
    road.position.set(0, 0.02, 4.2); road.receiveShadow = true; root.add(road);
    for (let x = -10; x <= 10; x += 4) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.22), stdMat("#e5e7eb", 0.85));
      dash.position.set(x, 0.03, 4.2); root.add(dash);
    }

    // Sidewalk
    const walk = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.26, 9.2), stdMat("#cfc9bd", 0.9));
    walk.position.set(0, 0.12, -4.6); walk.receiveShadow = true; root.add(walk);

    // Tactile yellow strip (AFTER)
    const tactile = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.29, 0.62), stdMat("#eab308", 0.78));
    tactile.position.set(0, 0.13, -0.55); root.add(tactile);
    this.growables.push({ obj: tactile, sceneKey: key, start: 0.2, end: 0.65, mode: "opacity" });

    // Background Almaty residential block
    root.add(this.makeApartment(0, -11.8, 22, 9.6, 4.2, "#ece7dc"));

    // BEFORE: rusted tiny shelter
    const oldSh = new THREE.Group();
    oldSh.position.set(0, 0.25, -3.2);
    const oldRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 1.9), stdMat("#8b634b", 0.88, 0.3));
    oldRoof.position.y = 2.4; oldRoof.castShadow = true; oldSh.add(oldRoof);
    [[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), stdMat("#7c5944", 0.85, 0.4));
      pole.position.set(px, 1.2, pz); oldSh.add(pole);
    });
    const oldBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.06), stdMat("#a3b1b8", 0.3, 0.1, { transparent: true, opacity: 0.5 }));
    oldBack.position.set(0, 1.2, -0.82); oldSh.add(oldBack);
    root.add(oldSh);
    this.fadeBefore.push({ obj: oldSh, sceneKey: key });

    // AFTER: Modern Timber-Steel Green Bus Stop Pavilion
    const pav = new THREE.Group();
    pav.position.set(0, 0.25, -3.3);
    const frameMat = stdMat("#154b38", 0.42, 0.55);

    // Back green living wall
    const wallFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.65, 0.38), frameMat);
    wallFrame.position.set(0, 1.35, -1.15); wallFrame.castShadow = true; pav.add(wallFrame);
    for (let i = 0; i < 24; i++) {
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32 + Math.random() * 0.16, 0),
        stdMat(i % 2 === 0 ? "#2e9e5b" : "#4eb869", 0.85)
      );
      leaf.position.set(-2.9 + (i % 8) * 0.83, 0.5 + Math.floor(i / 8) * 0.82, -0.92);
      leaf.scale.z = 0.45;
      pav.add(leaf);
    }

    // Steel columns
    [[-3.25, 1.0], [3.25, 1.0]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.05, 10), frameMat);
      col.position.set(px, 1.52, pz); col.castShadow = true; pav.add(col);
    });

    // Timber soffit + living sedum roof + solar strip
    const roofSteel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 3.35), frameMat);
    roofSteel.position.set(0, 3.05, -0.05); roofSteel.rotation.x = -0.06; roofSteel.castShadow = true; pav.add(roofSteel);
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 3.0), stdMat("#c9935f", 0.72));
    soffit.position.set(0, 2.91, -0.05); soffit.rotation.x = -0.06; pav.add(soffit);
    const sedum = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.22, 2.4), stdMat("#4ea843", 0.92));
    sedum.position.set(0, 3.24, -0.35); sedum.rotation.x = -0.06; pav.add(sedum);
    const solar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.06, 0.65), stdMat("#102a43", 0.22, 0.82));
    solar.position.set(0, 3.28, 1.05); solar.rotation.x = -0.06; pav.add(solar);

    // Bench inside shelter
    const bench = this.makeBench(0, -0.45, 0, key);
    bench.scale.set(1.6, 1, 1);
    pav.add(bench);

    // Dual sorting bin next to pavilion
    ["#146c51", "#0284c7"].forEach((col, i) => {
      const bin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.86, 0.42), stdMat(col, 0.45, 0.25));
      bin.position.set(4.15 + i * 0.48, 0.43, -0.2); bin.castShadow = true; pav.add(bin);
    });

    // Subtle mist cooling strip glow
    const mistGroup = new THREE.Group();
    const mistMat = new THREE.MeshBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.24 });
    for (let i = 0; i < 14; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.14 + Math.random() * 0.1, 6, 6), mistMat);
      p.position.set(-2.6 + i * 0.4, 2.5 - Math.random() * 0.8, 1.15);
      p.userData = { baseY: 2.65, speed: 0.4 + Math.random() * 0.3, offset: Math.random() * 10 };
      mistGroup.add(p);
    }
    pav.add(mistGroup);
    this.mistGroup = mistGroup;

    root.add(pav);
    this.growables.push({ obj: pav, sceneKey: key, start: 0.08, end: 0.72, mode: "scaleY" });

    // Bioswale rain garden along curb + shade trees
    [-8.4, 8.4].forEach((bx) => {
      const swale = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 1.45), stdMat("#3b8a52", 0.92));
      swale.position.set(bx, 0.14, -1.55); swale.receiveShadow = true; root.add(swale);
      this.growables.push({ obj: swale, sceneKey: key, start: 0.1, end: 0.55, mode: "scaleY" });
      root.add(this.makeShrub(bx - 1.5, -1.55, 0.45, "#5ab863", key, 0.2));
      root.add(this.makeShrub(bx + 1.4, -1.55, 0.4, "#2e9e5b", key, 0.26));
    });

    root.add(this.makeTree(-7.6, -4.2, 1.32, "broad", key));
    root.add(this.makeTree(-10.8, -5.2, 1.15, "apple", key));
    root.add(this.makeTree(7.8, -4.2, 1.28, "broad", key));
    root.add(this.makeTree(10.8, -5.0, 1.12, "pine", key));

    root.add(this.makeLamp(-5.4, -1.9, 3.3, key));
    root.add(this.makeLamp(5.6, -1.9, 3.3, key));

    // Sleek Almaty green electric bus gliding smoothly along the avenue
    const bus = new THREE.Group();
    bus.position.set(-10, 0.12, 2.5);
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.05, 2.1), stdMat("#157f57", 0.36, 0.28));
    bBody.position.y = 1.35; bBody.castShadow = true; bus.add(bBody);
    const bWin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 2.14), stdMat("#0f2c3a", 0.18, 0.6));
    bWin.position.y = 1.65; bus.add(bWin);
    const bStripe = new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.16, 2.13), stdMat("#a3e635", 0.45));
    bStripe.position.y = 0.75; bus.add(bStripe);
    [[-2.0, -1.0], [2.0, -1.0], [-2.0, 1.0], [2.0, 1.0]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 14), stdMat("#1f2937", 0.9));
      w.rotation.x = Math.PI / 2; w.position.set(wx, 0.42, wz); bus.add(w);
    });
    root.add(bus);
    this.movingBus = bus;

    return root;
  }

  // ===== SCENE 3: RIVER CORRIDOR ("ҮАК / Есентай") =====
  buildCorridor() {
    const key = "corridor";
    const root = new THREE.Group();

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 1.4, 24), stdMat("#cbd5ce", 0.95));
    plinth.position.y = -1.2; plinth.receiveShadow = true; root.add(plinth);

    // Side embankments
    [-9.5, 9.5].forEach((sx) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.6, 23.4), stdMat("#c9c4b8", 0.9));
      bank.position.set(sx, 0.0, 0); bank.receiveShadow = true; root.add(bank);
    });

    // Concrete trapezoidal BEFORE bed
    const concreteBed = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.3, 23.4), stdMat("#94989a", 0.95));
    concreteBed.position.set(0, -0.5, 0); root.add(concreteBed);
    [-4.1, 4.1].forEach((sx) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 23.4), stdMat("#b0b4b6", 0.94));
      slab.position.set(sx, 0.15, 0); slab.rotation.z = sx < 0 ? -0.55 : 0.55;
      root.add(slab);
      this.fadeBefore.push({ obj: slab, sceneKey: key });
    });

    // Murky thin BEFORE trickle
    const waterMat = stdMat("#0ea5e9", 0.16, 0.22, { transparent: true, opacity: 0.9 });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 23.2, 12, 24), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -0.18, 0);
    root.add(river);
    this.waterMeshes.push({ mesh: river, sceneKey: key, baseY: -0.18 });

    // Background Almaty skyline framing the mountain corridor vista
    root.add(this.makeApartment(-10.5, -13.5, 8.2, 9.8, 4.2, "#dad2c2"));
    root.add(this.makeApartment(10.5, -13.5, 8.2, 8.8, 4.2, "#d0d6d4"));

    // AFTER: Stepped natural stone terraced green banks
    [-1, 1].forEach((dir) => {
      [0, 1, 2].forEach((step) => {
        const terrace = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.48, 23.2),
          stdMat(step % 2 === 0 ? "#8e8878" : "#4ea855", 0.9)
        );
        terrace.position.set(dir * (3.0 + step * 0.92), -0.1 + step * 0.34, 0);
        terrace.receiveShadow = true;
        root.add(terrace);
        this.growables.push({ obj: terrace, sceneKey: key, start: 0.06 + step * 0.06, end: 0.52 + step * 0.08, mode: "scaleY" });
      });

      // Emerald bike lane + stone promenade
      const bike = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 23.2), stdMat("#22a06b", 0.72));
      bike.position.set(dir * 6.4, 0.84, 0); bike.receiveShadow = true; root.add(bike);
      this.growables.push({ obj: bike, sceneKey: key, start: 0.14, end: 0.58, mode: "opacity" });

      const prom = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 23.2), stdMat("#ebe7dc", 0.86));
      prom.position.set(dir * 9.0, 0.84, 0); prom.receiveShadow = true; root.add(prom);
      this.growables.push({ obj: prom, sceneKey: key, start: 0.12, end: 0.52, mode: "opacity" });

      // Shrubs along terraces
      for (let z = -9.5; z <= 9.5; z += 3.1) {
        const sh = this.makeShrub(dir * (3.5 + (Math.abs(z) % 2) * 0.85), z, 0.46, z % 2 === 0 ? "#49b86c" : "#2e9e5b", key, 0.22);
        sh.position.y = 0.36;
        root.add(sh);
      }

      // Trees lining both promenades
      for (let z = -9; z <= 9; z += 4.5) {
        const t = this.makeTree(dir * 10.6, z, 1.08 + (z === 0 ? 0.18 : 0), z % 9 === 0 ? "pine" : "broad", key);
        t.position.y = 0.8;
        root.add(t);
      }

      // Benches + solar path lamps
      const bn = this.makeBench(dir * 8.1, -3.5, dir > 0 ? -Math.PI / 2 : Math.PI / 2, key);
      bn.position.y = 0.82;
      root.add(bn);

      [-6, 4.5].forEach((lz) => {
        const lp = this.makeLamp(dir * 7.45, lz, 2.9, key);
        lp.position.y = 0.82;
        root.add(lp);
      });
    });

    // Arched timber & steel footbridge spanning the center
    const bridge = new THREE.Group();
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.15;
      const y = 1.0 + Math.cos((i / 5) * (Math.PI / 2)) * 0.95;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 2.9), stdMat("#b9824f", 0.72));
      plank.position.set(x, y, 0); plank.castShadow = true; bridge.add(plank);
      [-1.38, 1.38].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), stdMat("#164a38", 0.45, 0.55));
        post.position.set(x, y + 0.48, rz); bridge.add(post);
      });
    }
    root.add(bridge);
    this.growables.push({ obj: bridge, sceneKey: key, start: 0.25, end: 0.78, mode: "scaleY" });

    return root;
  }

  setScene(key, resetCam = true) {
    if (!SCENE_META[key]) return;
    this.activeSceneKey = key;
    Object.entries(this.sceneGroups).forEach(([k, g]) => {
      g.visible = k === key;
    });
    if (resetCam) this.setPreset("overview");
    this.updateInfoPanel();
    this.applyMorph(this.currentMorph);
  }

  setMorph(pct) {
    const val = Math.max(0, Math.min(100, Number(pct)));
    this.targetMorph = val / 100;
    const lbl = document.getElementById("d3-morph-val");
    if (lbl) lbl.textContent = `${Math.round(val)}%`;
    this.updateHud();
  }

  applyMorph(t) {
    const key = this.activeSceneKey;
    this.fadeBefore.forEach((item) => {
      if (item.sceneKey !== key) return;
      const f = 1 - smoothstep(0.05, 0.55, t);
      item.obj.visible = f > 0.02;
      item.obj.scale.setScalar(Math.max(0.001, 0.65 + 0.35 * f));
    });

    this.growables.forEach((item) => {
      if (item.sceneKey !== key) return;
      const g = smoothstep(item.start, item.end, t);
      if (item.mode === "scaleY") {
        item.obj.visible = g > 0.01;
        item.obj.scale.set(1, Math.max(0.001, g), 1);
      } else if (item.mode === "scale") {
        item.obj.visible = g > 0.01;
        item.obj.scale.setScalar(Math.max(0.001, g));
      } else if (item.mode === "opacity") {
        item.obj.visible = g > 0.01;
        item.obj.scale.set(1, 1, 1);
        if (item.obj.material) {
          item.obj.material.transparent = true;
          item.obj.material.opacity = Math.min(0.95, g);
        }
      }
    });

    if (this.mistGroup) {
      this.mistGroup.visible = key === "busstop" && t > 0.45;
    }
  }

  setHour(h) {
    this.hour = Math.max(8, Math.min(20.5, Number(h)));
    const lbl = document.getElementById("d3-hour-val");
    if (lbl) {
      const hh = Math.floor(this.hour);
      const mm = Math.round((this.hour - hh) * 60);
      lbl.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    }

    // Orbit sun across sky arc
    const p = (this.hour - 6) / 14; // 0..1
    const angle = Math.PI * (0.12 + p * 0.78);
    const radius = 32;
    this.sun.position.set(Math.cos(angle) * radius, Math.max(5, Math.sin(angle) * radius), 14);

    // Sky & fog interpolation
    const morning = new THREE.Color("#dbeafe");
    const noon = new THREE.Color("#b6dbf2");
    const golden = new THREE.Color("#f6c59f");
    const dusk = new THREE.Color("#1f3451");

    let sky, sunCol, sunInt, hemiInt;
    if (this.hour < 12) {
      const t = (this.hour - 8) / 4;
      sky = lerpColor(morning, noon, t);
      sunCol = new THREE.Color("#fff6e3");
      sunInt = 1.65 + t * 0.45;
      hemiInt = 0.68 + t * 0.12;
    } else if (this.hour < 17.5) {
      sky = noon;
      sunCol = new THREE.Color("#fff4dc");
      sunInt = 2.1;
      hemiInt = 0.8;
    } else if (this.hour < 19.3) {
      const t = (this.hour - 17.5) / 1.8;
      sky = lerpColor(noon, golden, t);
      sunCol = lerpColor(new THREE.Color("#fff4dc"), new THREE.Color("#ffad60"), t);
      sunInt = 2.0 - t * 0.65;
      hemiInt = 0.72 - t * 0.25;
    } else {
      const t = (this.hour - 19.3) / 1.2;
      sky = lerpColor(golden, dusk, t);
      sunCol = new THREE.Color("#8fb2e8");
      sunInt = Math.max(0.32, 1.35 - t * 1.0);
      hemiInt = Math.max(0.28, 0.47 - t * 0.2);
    }

    this.scene.background = sky;
    this.scene.fog.color = sky;
    this.sun.color = sunCol;
    this.sun.intensity = sunInt;
    this.hemi.intensity = hemiInt;

    // Solar LEDs switch ON automatically near dusk!
    const lampOn = smoothstep(18.0, 19.4, this.hour);
    this.lamps.forEach(({ bulbMat, light }) => {
      bulbMat.emissiveIntensity = lampOn * 2.6;
      light.intensity = lampOn * 7.5;
    });
  }

  setPreset(name) {
    const meta = SCENE_META[this.activeSceneKey];
    const preset = meta.cam[name] || meta.cam.overview;
    this.camLerp = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target)
    };
  }

  toggleOrbit() {
    this.autoOrbit = !this.autoOrbit;
    if (this.controls) this.controls.autoRotate = this.autoOrbit;
    const btn = document.getElementById("d3-orbit-btn");
    if (btn) btn.classList.toggle("active", this.autoOrbit);
  }

  updateHud() {
    const m = SCENE_META[this.activeSceneKey];
    const t = this.targetMorph;
    const temp = m.tempBefore + (m.tempAfter - m.tempBefore) * t;
    const canopy = Math.round(m.canopyAfter * t);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const airDelta = { pocket: "ауа −2,8 °C", busstop: "ауа −4,0 °C", corridor: "ауа −3,5 °C" }[this.activeSceneKey] || "ауа −2,8 °C";
    set("hud-temp", `${temp >= 0 ? "+" : ""}${temp.toFixed(1).replace(".", ",")} °C`);
    set("hud-delta", `−${(m.tempBefore - temp).toFixed(1).replace(".", ",")} °C`);
    const dl = document.querySelector("#hud-delta + .hud-kpi-l");
    if (dl) dl.textContent = `Беткі салқ. (${airDelta})`;
    set("hud-canopy", `${canopy}%`);
    set("hud-budget", m.budget);
  }

  updateInfoPanel() {
    const m = SCENE_META[this.activeSceneKey];
    const titleEl = document.getElementById("d3-info-title");
    const subEl = document.getElementById("d3-info-sub");
    const listEl = document.getElementById("d3-info-list");
    if (titleEl) titleEl.textContent = m.title;
    if (subEl) subEl.textContent = m.sub;
    if (listEl) listEl.innerHTML = m.features.map((f) => `<li>${f}</li>`).join("");
    this.updateHud();
  }

  resize() {
    const canvas = document.getElementById("diorama-canvas");
    if (!canvas || !canvas.parentElement || !this.renderer) return;
    const w = Math.max(300, canvas.parentElement.clientWidth);
    const h = Math.max(420, canvas.parentElement.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  pause() { this.paused = true; }
  resume() { this.paused = false; this.resize(); }

  startLoop() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      if (this.paused) return;

      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      // Smooth morph transition
      if (Math.abs(this.targetMorph - this.currentMorph) > 0.002) {
        this.currentMorph += (this.targetMorph - this.currentMorph) * Math.min(1, dt * 8);
        this.applyMorph(this.currentMorph);
      }

      // Gentle tree breeze sway
      this.swayTrees.forEach((tr) => {
        if (tr.sceneKey !== this.activeSceneKey) return;
        tr.obj.rotation.z = Math.sin(elapsed * 1.45 + tr.phase) * tr.amp;
      });

      // Flowing water shimmer
      this.waterMeshes.forEach((wm) => {
        if (wm.sceneKey !== this.activeSceneKey) return;
        wm.mesh.position.y = wm.baseY + Math.sin(elapsed * 2.2) * 0.015;
        if (wm.mesh.material) {
          wm.mesh.material.roughness = 0.14 + Math.sin(elapsed * 2.6) * 0.04;
        }
      });

      // Bus stop mist cooling particles
      if (this.mistGroup && this.mistGroup.visible) {
        this.mistGroup.children.forEach((p) => {
          const cycle = ((elapsed * p.userData.speed + p.userData.offset) % 1.2) / 1.2;
          p.position.y = p.userData.baseY - cycle * 1.2;
          p.scale.setScalar(0.6 + cycle * 1.15);
        });
      }

      // Smooth gliding green electric bus on boulevard
      if (this.movingBus && this.activeSceneKey === "busstop") {
        const bx = ((elapsed * 2.6 + 12) % 32) - 16;
        this.movingBus.position.x = bx;
      }

      // Camera preset easing
      if (this.camLerp) {
        this.camera.position.lerp(this.camLerp.pos, Math.min(1, dt * 5));
        this.controls.target.lerp(this.camLerp.target, Math.min(1, dt * 5));
        if (this.camera.position.distanceTo(this.camLerp.pos) < 0.08) {
          this.camLerp = null;
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }
}

const diorama = new AlmatyDiorama();
window.GAADiorama = {
  init: () => diorama.init(),
  setScene: (k) => diorama.setScene(k, true),
  setMorph: (v) => diorama.setMorph(v),
  setHour: (h) => diorama.setHour(h),
  setPreset: (p) => diorama.setPreset(p),
  toggleOrbit: () => diorama.toggleOrbit(),
  resize: () => diorama.resize(),
  pause: () => diorama.pause(),
  resume: () => diorama.resume()
};
