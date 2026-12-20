// Interactive Three.js WebGL 3D architectural dioramas for GREEN ACCESS ALMATY
// Powered by local CC0 assets in ./assets/3d/ (Poly Haven HDRIs/PBR/flora, Quaternius GLBs, Kenney GLBs)
// Scenes: "pocket" (Саялы шағын саябағы), "busstop" (Қалқаман жасыл аялдамасы), "corridor" (ҮАК/Есентай жасыл дәлізі)
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const SCENE_META = {
  pocket: {
    title: "«Саялы» шағын саябағы",
    sub: "Алатау ауданы · 0,35 га · Пилот №1",
    tempBefore: 42.0,
    tempAfter: 34.4,
    airDelta: "ауа −2,8 °C",
    canopyAfter: 38,
    scope: "0,35 га · 2027",
    features: [
      "28 ыстыққа төзімді ағаш (қарағаш, қайың, қарағай, алма)",
      "Арықпен тамшылатып суару микро-арнасы және тасты жағалау",
      "Балқарағай пергола, Kenney орындықтары және инклюзивті пандус",
      "Балалар алаңы, 6 датчикті эко-урна, күн-LED шамдары"
    ],
    cam: {
      overview: { pos: [21, 15.2, 22], target: [0, 1.4, -0.5] },
      entry:    { pos: [1.5, 4.1, 16.5], target: [0, 1.6, -2.0] },
      top:      { pos: [0.1, 31, 7], target: [0, 0, 0] }
    }
  },
  busstop: {
    title: "«Қалқаман» жасыл аялдамасы",
    sub: "Наурызбай ауданы · Green Bus Stop пилот",
    tempBefore: 43.5,
    tempAfter: 36.2,
    airDelta: "ауа −4,0 °C",
    canopyAfter: 29,
    scope: "1 павильон · 2027",
    features: [
      "Седум жасыл төбе, тік мүк қабырғасы және күн панельдері",
      "Термоөңделген балқарағай төбе, 4 көлеңкелі ағаш және арық суаруы",
      "Тактильді плитка, сұрыптау урнасы және микро-тұман",
      "Poly Haven папоротнигі бар биодренажды жиекжол"
    ],
    cam: {
      overview: { pos: [15.5, 9.8, 16.5], target: [0, 1.6, -1.0] },
      entry:    { pos: [5.5, 3.2, 9.0], target: [0, 1.7, -1.6] },
      top:      { pos: [0.1, 24, 6], target: [0, 0, -1] }
    }
  },
  corridor: {
    title: "ҮАК / Есентай жасыл дәлізі",
    sub: "Жетісу / Алмалы · Сеул және Сингапур үлгісі",
    tempBefore: 41.2,
    tempAfter: 33.8,
    airDelta: "ауа −3,5 °C",
    canopyAfter: 44,
    scope: "25+ км · 2029",
    features: [
      "Бетон арнаны табиғи тас-террасаға ауыстыру (тас және өсімдік)",
      "Емен төсемелі және болат жақтаулы жаяу көпір",
      "Екі жағалауда үздіксіз жасыл веложол мен эко-плитка",
      "Тау самалы дәлізі, Қарағай/Қайың аллеясы және LED шамдар"
    ],
    cam: {
      overview: { pos: [20.5, 13.8, 22.5], target: [0, 1.2, -1] },
      entry:    { pos: [0.4, 4.5, 19.0], target: [0, 1.8, -4] },
      top:      { pos: [0.1, 33, 6], target: [0, 0, 0] }
    }
  }
};

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function vnoise(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  return (
    hash2(ix, iz) * (1 - ux) * (1 - uz) +
    hash2(ix + 1, iz) * ux * (1 - uz) +
    hash2(ix, iz + 1) * (1 - ux) * uz +
    hash2(ix + 1, iz + 1) * ux * uz
  );
}
function fbmRidge(x, z) {
  let sum = 0, amp = 0.5, freq = 1.0;
  for (let i = 0; i < 4; i++) {
    const n = 1.0 - Math.abs(vnoise(x * freq, z * freq) * 2.0 - 1.0);
    sum += n * n * amp;
    freq *= 2.05;
    amp *= 0.48;
  }
  return sum;
}

// Lightweight canvas textures for architectural signage & living panels
function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}
function finalizeTex(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function makeLivingWallTex() {
  const [c, g] = makeCanvas(512, 512);
  const rnd = mulberry(888);
  g.fillStyle = "#1e3c28";
  g.fillRect(0, 0, 512, 512);
  const pal = ["#2a5e39", "#387444", "#49864c", "#5e9952", "#1d462d", "#6d9454", "#3b6c46"];
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      const bx = col * 128, by = r * 128;
      g.fillStyle = pal[(r * 3 + col * 5) % pal.length];
      g.fillRect(bx + 3, by + 3, 122, 122);
      for (let i = 0; i < 80; i++) {
        g.fillStyle = pal[Math.floor(rnd() * pal.length)];
        g.beginPath();
        g.ellipse(bx + 10 + rnd() * 108, by + 10 + rnd() * 108, 5 + rnd() * 12, 4 + rnd() * 8, rnd() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = "rgba(20,24,20,0.62)";
      g.lineWidth = 4;
      g.strokeRect(bx + 2, by + 2, 124, 124);
    }
  }
  return finalizeTex(c, 1.8, 1.0);
}
function makeSolarTex() {
  const [c, g] = makeCanvas(512, 256);
  g.fillStyle = "#121d2d";
  g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 8; col++) {
      const grd = g.createLinearGradient(col * 64, r * 64, col * 64 + 64, r * 64 + 64);
      grd.addColorStop(0, "#172940");
      grd.addColorStop(1, "#1e395c");
      g.fillStyle = grd;
      g.fillRect(col * 64 + 3, r * 64 + 3, 58, 58);
    }
  }
  g.strokeStyle = "rgba(205,220,240,0.22)";
  g.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  return finalizeTex(c, 1, 1);
}
function makeSedumTex() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = "#3f633b";
  g.fillRect(0, 0, 256, 256);
  const rnd = mulberry(999);
  for (let i = 0; i < 650; i++) {
    g.fillStyle = ["#4a7443", "#608c4e", "#7b9952", "#527848", "#b5a664"][Math.floor(rnd() * 5)];
    g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 2.5 + rnd() * 5.2, 0, Math.PI * 2); g.fill();
  }
  return finalizeTex(c, 2, 1);
}
function makeBarrenTex() {
  const [c, g] = makeCanvas(512, 512);
  const rnd = mulberry(11);
  g.fillStyle = "#91887c";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 10000; i++) {
    const v = 112 + Math.floor(rnd() * 44);
    g.fillStyle = `rgb(${v + 6},${v},${v - 8})`;
    g.fillRect(rnd() * 512, rnd() * 512, 3, 3);
  }
  g.strokeStyle = "rgba(54,48,44,0.36)";
  g.lineWidth = 1.8;
  for (let i = 0; i < 16; i++) {
    let x = rnd() * 512, y = rnd() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 5; s++) { x += (rnd() - 0.5) * 65; y += (rnd() - 0.5) * 65; g.lineTo(x, y); }
    g.stroke();
  }
  return finalizeTex(c, 3, 2);
}
function makeBusSignTex() {
  const [c, g] = makeCanvas(512, 128);
  g.fillStyle = "#161a18"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "rgba(239,233,222,0.22)"; g.lineWidth = 4; g.strokeRect(4, 4, 504, 120);
  g.fillStyle = "#1b5e43"; g.fillRect(22, 24, 92, 80);
  g.fillStyle = "#fdfbf7"; g.font = "600 42px 'IBM Plex Mono', monospace";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("12", 68, 66);
  g.fillStyle = "#efe9de"; g.textAlign = "left"; g.font = "600 28px 'IBM Plex Sans', sans-serif";
  g.fillText("ҚАЛҚАМАН → АБАЙ", 136, 52);
  g.fillStyle = "#9fe0be"; g.font = "400 20px 'IBM Plex Mono', monospace";
  g.fillText("3 мин · электр автобус", 136, 88);
  return finalizeTex(c, 1, 1);
}

function stdMat(color, roughness = 0.86, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

class AlmatyDiorama {
  constructor() {
    this.initialized = false;
    this.assetsReady = false;
    this.paused = false;
    this.activeSceneKey = "pocket";
    this.targetMorph = 1.0;
    this.currentMorph = 1.0;
    this.hour = 14.5;
    this.autoOrbit = true;
    this.rafId = null;
    this.clock = new THREE.Clock();

    this.pbr = {};
    this.models = {};
    this.envs = {};
    this.rgbeLoader = null;
    this.duskLoading = false;
    this.tabHidden = false;
    this.sceneGroups = {};
    this.growables = [];
    this.fadeBefore = [];
    this.swayTrees = [];
    this.lamps = [];
    this.waterMeshes = [];
    this.mistGroup = null;
    this.movingBus = null;
    this.movingCars = [];
    this.camLerp = null;
    this.envMode = null;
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

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmrem.compileEquirectangularShader();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#eae6df");
    this.scene.fog = new THREE.FogExp2("#eae6df", 0.0085);

    this.camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.2, 240);
    this.camera.position.set(21, 15.2, 22);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.478;
    this.controls.minDistance = 6.5;
    this.controls.maxDistance = 56;
    this.controls.autoRotate = this.autoOrbit;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.addEventListener("start", () => { this.camLerp = null; });

    this.hemi = new THREE.HemisphereLight("#f6f3ee", "#6b6358", 0.56);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight("#fff3e0", 2.45);
    this.sun.castShadow = true;
    const sm = window.innerWidth > 900 ? 2048 : 1024;
    this.sun.shadow.mapSize.set(sm, sm);
    this.sun.shadow.camera.near = 2;
    this.sun.shadow.camera.far = 90;
    const d = 25;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun);

    this.fill = new THREE.DirectionalLight("#a7c5dc", 0.36);
    this.fill.position.set(-20, 12, -16);
    this.scene.add(this.fill);

    this.tex = {
      livingWall: makeLivingWallTex(),
      solar: makeSolarTex(),
      sedum: makeSedumTex(),
      barren: makeBarrenTex(),
      busSign: makeBusSignTex()
    };

    this.resizeObserver = new ResizeObserver(() => requestAnimationFrame(() => this.resize()));
    if (canvas.parentElement) this.resizeObserver.observe(canvas.parentElement);
    this.resize();

    document.addEventListener("visibilitychange", () => {
      this.tabHidden = document.hidden;
      if (this.tabHidden) {
        this.pause();
      } else if (document.getElementById("view-3d")?.classList.contains("active")) {
        this.resume();
      }
    });

    this.initialized = true;
    this.startLoop();

    this.loadAllAssets()
      .then(() => {
        this.buildMountains();
        this.sceneGroups.pocket = this.buildPocketPark();
        this.sceneGroups.busstop = this.buildBusStop();
        this.sceneGroups.corridor = this.buildCorridor();
        Object.values(this.sceneGroups).forEach((g) => this.scene.add(g));

        this.assetsReady = true;
        this.setScene(this.activeSceneKey, true);
        this.setHour(this.hour);
        this.setMorph(Math.round(this.targetMorph * 100));
        this.applyMorph(this.currentMorph);

        const loader = document.getElementById("diorama-loader");
        if (loader) {
          loader.classList.add("done");
          setTimeout(() => { loader.style.display = "none"; }, 350);
        }
      })
      .catch((err) => {
        console.error("3D asset load failed:", err);
        const meta = document.getElementById("diorama-loader-meta");
        if (meta) meta.textContent = "Кейбір 3D ассеттер жүктелмеді";
      });
  }

  async loadAllAssets() {
    const gltfLoader = new GLTFLoader();
    this.rgbeLoader = new RGBELoader();
    const rgbeLoader = this.rgbeLoader;
    const texLoader = new THREE.TextureLoader();

    const pbrDefs = [
      ["asphalt", "asphalt_02", 4, 1.5],
      ["cobble",  "grassy_cobblestone", 6, 3],
      ["oak",     "oak_wood_planks", 2, 1],
      ["grass",   "leafy_grass", 4, 3],
      ["gravel",  "sandy_gravel_02", 6, 1.5],
      ["plaster", "white_plaster_02", 2.5, 1.8],
      ["soil",    "excavated_soil_wall", 3.6, 1.0]
    ];

    const modelDefs = [
      ["treeC1",       "./assets/3d/models/quaternius/CommonTree_1.glb"],
      ["treeC2",       "./assets/3d/models/quaternius/CommonTree_2.glb"],
      ["treeC3",       "./assets/3d/models/quaternius/CommonTree_3.glb"],
      ["birch1",       "./assets/3d/models/quaternius/BirchTree_1.glb"],
      ["birch2",       "./assets/3d/models/quaternius/BirchTree_2.glb"],
      ["pine1",        "./assets/3d/models/quaternius/PineTree_1.glb"],
      ["pine2",        "./assets/3d/models/quaternius/PineTree_2.glb"],
      ["bush1",        "./assets/3d/models/quaternius/Bush_1.glb"],
      ["bush2",        "./assets/3d/models/quaternius/Bush_2.glb"],
      ["flowers",      "./assets/3d/models/quaternius/Flowers.glb"],
      ["rockQ1",       "./assets/3d/models/quaternius/Rock_Moss_1.glb"],
      ["rockQ2",       "./assets/3d/models/quaternius/Rock_Moss_2.glb"],
      ["streetlight",  "./assets/3d/models/quaternius/Streetlight_Single.glb"],
      ["trafficlight", "./assets/3d/models/quaternius/TrafficLight.glb"],
      ["fern",         "./assets/3d/models/polyhaven/fern_02/fern_02_1k.gltf"],
      ["sorrel",       "./assets/3d/models/polyhaven/shrub_sorrel_01/shrub_sorrel_01_1k.gltf"],
      ["sedan",        "./assets/3d/models/kenney/car/sedan.glb"],
      ["suv",          "./assets/3d/models/kenney/car/suv.glb"],
      ["taxi",         "./assets/3d/models/kenney/car/taxi.glb"],
      ["benchK",       "./assets/3d/models/kenney/retro-urban/detail-bench.glb"]
    ];

    const total = 1 + pbrDefs.length * 3 + modelDefs.length;
    let done = 0;
    const fillEl = document.getElementById("diorama-loader-fill");
    const metaEl = document.getElementById("diorama-loader-meta");
    const bump = (label) => {
      done += 1;
      if (fillEl) fillEl.style.width = `${Math.round((done / total) * 100)}%`;
      if (metaEl) metaEl.textContent = `${label} · ${done}/${total}`;
    };

    const loadHDR = (key, url) => new Promise((res) => {
      rgbeLoader.load(url, (hdr) => {
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        this.envs[key] = this.pmrem.fromEquirectangular(hdr).texture;
        hdr.dispose();
        bump("HDRI жарық");
        res();
      }, undefined, () => { bump("HDRI жарық"); res(); });
    });

    const loadTex = (url, rx, ry, isSRGB) => new Promise((res) => {
      texLoader.load(url, (t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(rx, ry);
        t.anisotropy = 8;
        if (isSRGB) t.colorSpace = THREE.SRGBColorSpace;
        bump("PBR текстуралар");
        res(t);
      }, undefined, () => { bump("PBR текстуралар"); res(null); });
    });

    const loadModel = (key, url) => new Promise((res) => {
      gltfLoader.load(url, (gltf) => {
        gltf.scene.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            if (o.material && o.material.map) o.material.map.anisotropy = 8;
          }
        });
        this.models[key] = gltf.scene;
        bump("CC0 3D модельдер");
        res();
      }, undefined, () => { bump("CC0 3D модельдер"); res(); });
    });

    const tasks = [
      loadHDR("day", "./assets/3d/hdri/rooitou_park_1k.hdr")
    ];
    for (const [key, folder, rx, ry] of pbrDefs) {
      this.pbr[key] = {};
      const base = `./assets/3d/tex/${folder}/${folder}`;
      tasks.push(
        loadTex(`${base}_diff.jpg`, rx, ry, true).then((t) => { this.pbr[key].map = t; }),
        loadTex(`${base}_nor_gl.jpg`, rx, ry, false).then((t) => { this.pbr[key].normalMap = t; }),
        loadTex(`${base}_rough.jpg`, rx, ry, false).then((t) => { this.pbr[key].roughnessMap = t; })
      );
    }
    for (const [key, url] of modelDefs) {
      tasks.push(loadModel(key, url));
    }
    await Promise.all(tasks);
  }

  pbrMat(key, fallbackColor, opts = {}) {
    const p = this.pbr[key] || {};
    const params = {
      color: p.map ? 0xffffff : fallbackColor,
      roughness: opts.roughness ?? (p.roughnessMap ? 1.0 : 0.88),
      metalness: opts.metalness ?? 0.02
    };
    if (p.map) params.map = p.map;
    if (p.normalMap) {
      params.normalMap = p.normalMap;
      params.normalScale = new THREE.Vector2(opts.normalScale ?? 0.85, opts.normalScale ?? 0.85);
    }
    if (p.roughnessMap) params.roughnessMap = p.roughnessMap;
    if (opts.tint) params.color = opts.tint;
    if (opts.transparent) { params.transparent = true; params.opacity = opts.opacity ?? 1; }
    return new THREE.MeshStandardMaterial(params);
  }

  placeModel(key, { x = 0, y = 0, z = 0, height = 1, ry = 0, rx = 0, rz = 0, tint = null, subIndex = null } = {}) {
    const src = this.models[key];
    if (!src) return null;
    const node = (subIndex !== null && src.children.length > 0)
      ? src.children[subIndex % src.children.length].clone(true)
      : src.clone(true);
    node.position.set(0, 0, 0);
    node.rotation.set(0, 0, 0);
    node.scale.set(1, 1, 1);
    if (tint) {
      node.traverse((o) => {
        if (o.isMesh && o.material) {
          const m = o.material.clone();
          if (m.color) m.color.multiply(new THREE.Color(tint));
          o.material = m;
        }
      });
    }
    node.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(node);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const s = height / Math.max(size.y, 0.001);
    const holder = new THREE.Group();
    node.scale.setScalar(s);
    node.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    holder.add(node);
    holder.position.set(x, y, z);
    holder.rotation.set(rx, ry, rz);
    return holder;
  }

  makeTree(x, y, z, height, variant, sceneKey, ry = 0) {
    const g = this.placeModel(variant, { x, y, z, height, ry });
    if (!g) return new THREE.Group();
    this.growables.push({ obj: g, sceneKey, start: 0.08 + ((Math.abs(x * 7 + z * 3) % 10) * 0.025), end: 0.72 + ((Math.abs(x + z) % 10) * 0.024), mode: "scaleY" });
    this.swayTrees.push({ obj: g, sceneKey, phase: (x + z) * 0.6, amp: 0.014 + (Math.abs(x) % 3) * 0.004 });
    return g;
  }

  makeFlora(x, y, z, height, keyName, sceneKey, ry = 0, start = 0.14) {
    const g = this.placeModel(keyName, { x, y, z, height, ry });
    if (!g) return new THREE.Group();
    this.growables.push({ obj: g, sceneKey, start, end: start + 0.45, mode: "scale" });
    return g;
  }

  makeBench(x, y, z, rotY, sceneKey, scale = 1.0) {
    const g = this.placeModel("benchK", { x, y, z, height: 0.78 * scale, ry: rotY });
    if (!g) return new THREE.Group();
    this.growables.push({ obj: g, sceneKey, start: 0.30, end: 0.78, mode: "scale" });
    return g;
  }

  makeLamp(x, y, z, h, sceneKey, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const pole = this.placeModel("streetlight", { height: h });
    if (pole) {
      g.add(pole);
    } else {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, h, 8), stdMat("#222624", 0.5, 0.6));
      m.position.y = h / 2; m.castShadow = true; g.add(m);
    }
    const bulbMat = new THREE.MeshStandardMaterial({ color: "#fff3cc", emissive: "#ffb347", emissiveIntensity: 0, roughness: 0.25 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bulbMat);
    bulb.position.set(0.35, h - 0.18, 0);
    g.add(bulb);
    const light = new THREE.PointLight("#ffd27d", 0, 11, 1.7);
    light.position.set(0.35, h - 0.35, 0);
    g.add(light);
    this.lamps.push({ bulbMat, light, sceneKey });
    this.growables.push({ obj: g, sceneKey, start: 0.38, end: 0.85, mode: "scaleY" });
    return g;
  }

  makeApartment(x, z, w, h, d, tint = "#f3efe8") {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.pbrMat("plaster", tint, { tint, roughness: 0.94, normalScale: 0.55 }));
    body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.28, d + 0.32), stdMat("#4e514d", 0.88, 0.08));
    roof.position.y = h + 0.14; roof.castShadow = true; g.add(roof);

    const rows = Math.max(2, Math.floor(h / 2.25));
    const cols = Math.max(2, Math.floor(w / 2.4));
    const frameMat = stdMat("#2b322f", 0.55, 0.35);
    const glassMat = stdMat("#32454c", 0.18, 0.55);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = -w / 2 + (c + 0.5) * (w / cols);
        const wy = 1.65 + r * ((h - 2.1) / rows);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.28, 0.09), frameMat);
        frame.position.set(wx, wy, d / 2 + 0.01); g.add(frame);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.06, 0.06), glassMat);
        pane.position.set(wx, wy, d / 2 + 0.05); g.add(pane);
        if (r > 0 && c === Math.floor(cols / 2)) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.65), stdMat("#c9c3b8", 0.85));
          bal.position.set(wx, wy - 0.68, d / 2 + 0.34); bal.castShadow = true; g.add(bal);
        }
      }
    }
    return g;
  }

  makeElectricBus() {
    const bus = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.3, 1.85, 2.24), stdMat("#f6f5f1", 0.32, 0.12));
    body.position.y = 1.42; body.castShadow = true; bus.add(body);
    // Slightly wider skirt & window band to eliminate Z-fighting
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(6.34, 0.68, 2.30), stdMat("#1b5e43", 0.36, 0.2));
    skirt.position.y = 0.84; bus.add(skirt);
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.72, 2.31), stdMat("#1b2629", 0.14, 0.72));
    winBand.position.y = 1.66; bus.add(winBand);
    const roofPod = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 1.55), stdMat("#1b5e43", 0.38, 0.18));
    roofPod.position.y = 2.42; bus.add(roofPod);
    [[-1.95, -1.04], [1.95, -1.04], [-1.95, 1.04], [1.95, 1.04]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 16), stdMat("#222524", 0.9));
      wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz); bus.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), stdMat("#c2c6c2", 0.35, 0.65));
      hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.42, wz); bus.add(hub);
    });
    return bus;
  }

  buildMountains() {
    const w = 220, d = 76;
    const geo = new THREE.PlaneGeometry(w, d, 92, 30);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(0x9a9c97), cMid = new THREE.Color(0x828c92), cSnow = new THREE.Color(0xf2f0eb);
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), pz = pos.getZ(i);
      const nx = px / (w * 0.5), nz = (pz + d * 0.5) / d;
      const edgeX = Math.max(0, 1 - nx * nx * 0.85);
      const crest = Math.sin(Math.min(1, nz * 1.15) * Math.PI);
      const h = fbmRidge(px * 0.022 + 3.1, pz * 0.03 + 1.7) * 34 * edgeX * (0.28 + 0.72 * crest);
      const boost = fbmRidge(px * 0.055 - 4.0, pz * 0.045) * 9 * edgeX * crest;
      const py = Math.max(0, h + boost - (1 - crest) * 4.5);
      pos.setY(i, py - 2.6);
      const t = THREE.MathUtils.clamp((py - 6) / 20, 0, 1);
      const col = cBase.clone().lerp(cMid, Math.min(1, t * 1.35));
      if (py > 16) col.lerp(cSnow, THREE.MathUtils.clamp((py - 16) / 9, 0, 0.92));
      cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    const mt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0 }));
    mt.position.set(0, -1.0, -56);
    this.scene.add(mt);
  }

  // ===== SCENE 1: «САЯЛЫ» POCKET PARK (0.35 га) =====
  buildPocketPark() {
    const key = "pocket";
    const root = new THREE.Group();

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 1.35, 22), this.pbrMat("soil", "#8c745a", { normalScale: 0.9 }));
    plinth.position.y = -0.68; plinth.receiveShadow = true; root.add(plinth);

    const bare = new THREE.Mesh(new THREE.BoxGeometry(27.6, 0.08, 21.6), new THREE.MeshStandardMaterial({ map: this.tex.barren, roughness: 0.96 }));
    bare.position.y = 0.0; bare.receiveShadow = true; root.add(bare);

    // Residential context blocks
    root.add(this.makeApartment(-8.6, -12.6, 10.6, 9.4, 4.4, "#f0ebe1"));
    root.add(this.makeApartment(7.6, -12.6, 11.0, 10.8, 4.4, "#e6e1d7"));

    // BEFORE: Real Kenney cars parked on dusty courtyard + rubble
    const parked = [
      ["sedan", -7.2, 6.2, 0.15],
      ["suv",   -2.8, 6.4, -0.08],
      ["taxi",   7.2, 5.9, 2.95]
    ];
    parked.forEach(([ck, x, z, ry]) => {
      const car = this.placeModel(ck, { x, y: 0.04, z, height: 1.48, ry });
      if (car) { root.add(car); this.fadeBefore.push({ obj: car, sceneKey: key }); }
    });
    for (let i = 0; i < 6; i++) {
      const rk = this.placeModel(i % 2 === 0 ? "rockQ1" : "rockQ2", {
        x: -7 + i * 3.1, y: 0.04, z: -2.2 + ((i * 3) % 5) - 2, height: 0.36, ry: i * 1.1, tint: "#a89f93"
      });
      if (rk) { root.add(rk); this.fadeBefore.push({ obj: rk, sceneKey: key }); }
    }

    // AFTER: Poly Haven grass lawn + cobblestone paths
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.14, 19.2), this.pbrMat("grass", "#5b7d4e", { normalScale: 0.8 }));
    lawn.position.y = 0.07; lawn.receiveShadow = true; root.add(lawn);
    this.growables.push({ obj: lawn, sceneKey: key, start: 0.02, end: 0.45, mode: "opacity" });

    const cobMat = this.pbrMat("cobble", "#c7c0b4", { normalScale: 0.9 });
    const path1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.17, 19.2), cobMat);
    path1.position.set(-1.5, 0.085, 0); path1.receiveShadow = true; root.add(path1);
    const path2 = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.17, 2.7), cobMat);
    path2.position.set(0, 0.085, -0.5); path2.receiveShadow = true; root.add(path2);
    this.growables.push({ obj: path1, sceneKey: key, start: 0.05, end: 0.48, mode: "scaleY" });
    this.growables.push({ obj: path2, sceneKey: key, start: 0.08, end: 0.50, mode: "scaleY" });

    // Bio-aryk gravel channel + flowing water + mossy stones + oak footbridge
    const arykBed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 19.0), this.pbrMat("gravel", "#8f8a82"));
    arykBed.position.set(1.25, 0.06, 0); arykBed.receiveShadow = true; root.add(arykBed);
    const waterMat = stdMat("#2a8cb0", 0.14, 0.25, { transparent: true, opacity: 0.86 });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 18.8, 1, 18), waterMat);
    water.rotation.x = -Math.PI / 2; water.position.set(1.25, 0.18, 0); root.add(water);
    this.waterMeshes.push({ mesh: water, sceneKey: key, baseY: 0.18 });
    this.growables.push({ obj: arykBed, sceneKey: key, start: 0.12, end: 0.55, mode: "scaleY" });
    this.growables.push({ obj: water, sceneKey: key, start: 0.18, end: 0.62, mode: "opacity" });

    [-7.0, -3.5, 2.8, 6.2].forEach((rz, i) => {
      root.add(this.makeFlora(i % 2 === 0 ? 0.62 : 1.92, 0.10, rz, 0.42, i % 2 === 0 ? "rockQ1" : "rockQ2", key, i));
      root.add(this.makeFlora(i % 2 === 0 ? 1.88 : 0.64, 0.10, rz + 0.6, 0.46, i % 2 === 0 ? "fern" : "sorrel", key, i * 1.4, 0.22));
    });

    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 2.9), oakMat);
    bridge.position.set(1.25, 0.28, -0.5); bridge.castShadow = true; bridge.receiveShadow = true; root.add(bridge);
    this.growables.push({ obj: bridge, sceneKey: key, start: 0.28, end: 0.72, mode: "scaleY" });

    // Timber pergola + real Kenney benches
    const perg = new THREE.Group();
    perg.position.set(-7.1, 0.13, -2.5);
    const pergBase = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 4.6), cobMat);
    pergBase.receiveShadow = true; perg.add(pergBase);
    [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.15, 0.22), stdMat("#252a27", 0.55, 0.5));
      post.position.set(px, 1.58, pz); post.castShadow = true; perg.add(post);
    });
    for (let i = -3.0; i <= 3.0; i += 0.5) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 4.8), oakMat);
      slat.position.set(i, 3.22, 0); slat.castShadow = true; perg.add(slat);
    }
    root.add(perg);
    this.growables.push({ obj: perg, sceneKey: key, start: 0.22, end: 0.74, mode: "scaleY" });

    root.add(this.makeBench(-7.1, 0.19, -3.55, 0, key));
    root.add(this.makeBench(-7.1, 0.19, -1.45, Math.PI, key));
    root.add(this.makeBench(-3.2, 0.15, 4.1, Math.PI / 2, key));
    root.add(this.makeBench(3.3, 0.15, 4.4, -Math.PI / 2, key));

    // Kids playground on muted terracotta safety pad
    const playPad = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.35, 0.14, 28), stdMat("#b86b52", 0.90));
    playPad.position.set(7.2, 0.13, 2.2); playPad.receiveShadow = true; root.add(playPad);
    this.growables.push({ obj: playPad, sceneKey: key, start: 0.2, end: 0.62, mode: "scaleY" });

    const slide = new THREE.Group();
    slide.position.set(6.9, 0.18, 1.9);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 1.5), oakMat);
    tower.position.y = 0.9; tower.castShadow = true; slide.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.85, 4), stdMat("#1b5e43", 0.72));
    roof.position.y = 2.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; slide.add(roof);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 2.45), stdMat("#5c7d6d", 0.42));
    chute.position.set(0, 0.84, 1.58); chute.rotation.x = 0.56; chute.castShadow = true; slide.add(chute);
    root.add(slide);
    this.growables.push({ obj: slide, sceneKey: key, start: 0.35, end: 0.85, mode: "scaleY" });

    // Eco sorting bins (3 muted matte compartments)
    const bins = new THREE.Group();
    bins.position.set(-3.4, 0.16, 1.8);
    ["#1b5e43", "#2a6f8f", "#9a6e1f"].forEach((col, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.82, 0.4), stdMat(col, 0.5, 0.2));
      b.position.set(i * 0.46, 0.41, 0); b.castShadow = true; bins.add(b);
    });
    root.add(bins);
    this.growables.push({ obj: bins, sceneKey: key, start: 0.42, end: 0.88, mode: "scale" });

    // Real Quaternius CC0 Trees & Shrubs
    const trees = [
      [-10.4, 5.2, 5.8, "treeC1", 0.4], [-10.5, -5.8, 6.4, "pine1", 1.1], [-5.2, -7.2, 5.6, "birch1", 2.0],
      [4.5, -6.5, 5.9, "treeC2", 0.9], [9.9, -5.4, 6.3, "pine2", 0.2], [10.4, 5.6, 5.1, "treeC3", 1.8],
      [4.2, 6.3, 4.9, "birch2", 2.4], [-4.2, 6.8, 5.2, "treeC2", 1.3], [0.1, -7.2, 5.6, "treeC1", 0.6],
      [-9.5, 1.2, 4.6, "birch1", 1.5], [9.8, -0.8, 4.9, "treeC3", 2.2]
    ];
    trees.forEach(([x, z, h, v, ry]) => root.add(this.makeTree(x, 0.14, z, h, v, key, ry)));

    [[-5.5, 3.8, "bush1"], [3.5, -4.5, "bush2"], [2.6, 2.6, "flowers"], [-2.5, -4.8, "bush1"], [8.8, 5.6, "fern"], [-8.8, 4.2, "sorrel"]].forEach(([x, z, k], i) => {
      root.add(this.makeFlora(x, 0.14, z, k === "flowers" ? 0.52 : 0.82, k, key, i * 1.1));
    });

    [[-3.2, -6.4], [-3.2, 6.0], [2.5, -3.5], [2.5, 5.5], [-9.2, -2.2], [9.5, 2.5]].forEach(([x, z], i) => {
      root.add(this.makeLamp(x, 0.14, z, 3.5, key, i % 2 === 0 ? 0 : Math.PI));
    });

    return root;
  }

  // ===== SCENE 2: «ҚАЛҚАМАН» GREEN BUS STOP =====
  buildBusStop() {
    const key = "busstop";
    const root = new THREE.Group();

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(26, 1.2, 18.4), this.pbrMat("soil", "#8c745a", { normalScale: 0.9 }));
    plinth.position.y = -0.6; plinth.receiveShadow = true; root.add(plinth);

    // Asphalt avenue + lane markings
    const road = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.1, 8.8), this.pbrMat("asphalt", "#434648", { normalScale: 0.75 }));
    road.position.set(0, 0.03, 4.4); road.receiveShadow = true; root.add(road);
    for (let x = -10; x <= 10; x += 4) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.2), stdMat("#ebe8e1", 0.88));
      dash.position.set(x, 0.04, 4.4); root.add(dash);
    }

    // Cobblestone promenade
    const walk = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.26, 9.4), this.pbrMat("cobble", "#c7c0b4", { normalScale: 0.8 }));
    walk.position.set(0, 0.13, -4.5); walk.receiveShadow = true; root.add(walk);

    // Tactile yellow strip (AFTER)
    const tactile = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.29, 0.56), stdMat("#c99d2a", 0.78));
    tactile.position.set(0, 0.14, -0.35); root.add(tactile);
    this.growables.push({ obj: tactile, sceneKey: key, start: 0.2, end: 0.65, mode: "opacity" });

    // Background residential building
    root.add(this.makeApartment(0, -11.4, 22, 9.4, 4.0, "#f0ebe1"));

    // BEFORE: rusted old shelter
    const oldSh = new THREE.Group();
    oldSh.position.set(0, 0.26, -3.2);
    const oldRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 1.9), stdMat("#82634c", 0.88, 0.25));
    oldRoof.position.y = 2.4; oldRoof.castShadow = true; oldSh.add(oldRoof);
    [[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), stdMat("#6f523f", 0.85, 0.35));
      p.position.set(px, 1.2, pz); oldSh.add(p);
    });
    const oldBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.06), stdMat("#8f9ba0", 0.32, 0.1, { transparent: true, opacity: 0.45 }));
    oldBack.position.set(0, 1.2, -0.82); oldSh.add(oldBack);
    root.add(oldSh);
    this.fadeBefore.push({ obj: oldSh, sceneKey: key });

    // AFTER: Architectural Timber-Steel Green Bus Stop
    const pav = new THREE.Group();
    pav.position.set(0, 0.26, -3.3);
    const steelMat = stdMat("#1f2421", 0.45, 0.58);
    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });

    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.65, 0.34), steelMat);
    wallBack.position.set(0, 1.33, -1.15); wallBack.castShadow = true; pav.add(wallBack);
    const livingPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.35), new THREE.MeshStandardMaterial({ map: this.tex.livingWall, roughness: 0.92 }));
    livingPanel.position.set(0, 1.33, -0.96); pav.add(livingPanel);

    [[-3.25, 1.0], [3.25, 1.0]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.05, 0.14), steelMat);
      col.position.set(px, 1.52, pz); col.castShadow = true; pav.add(col);
    });

    // Group roof layers so they share the exact same slope pivot (-0.06 rad)
    const roofGrp = new THREE.Group();
    roofGrp.position.set(0, 3.05, -0.05);
    roofGrp.rotation.x = -0.06;
    const roofSteel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 3.35), steelMat);
    roofSteel.castShadow = true; roofGrp.add(roofSteel);
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 3.0), oakMat);
    soffit.position.y = -0.14; roofGrp.add(soffit);
    const sedum = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.18, 2.25), new THREE.MeshStandardMaterial({ map: this.tex.sedum, roughness: 0.94 }));
    sedum.position.set(0, 0.18, -0.38); roofGrp.add(sedum);
    const solar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.06, 0.72), new THREE.MeshStandardMaterial({ map: this.tex.solar, roughness: 0.22, metalness: 0.72 }));
    solar.position.set(0, 0.20, 1.06); roofGrp.add(solar);
    pav.add(roofGrp);

    // Digital route sign
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.58, 0.08), new THREE.MeshStandardMaterial({ map: this.tex.busSign, emissive: "#ffffff", emissiveMap: this.tex.busSign, emissiveIntensity: 0.22 }));
    signBoard.position.set(0, 2.48, 0.85); pav.add(signBoard);

    pav.add(this.makeBench(-1.2, 0, -0.45, 0, key, 1.05));
    pav.add(this.makeBench(1.2, 0, -0.45, 0, key, 1.05));

    // Dual sorting bin
    ["#1b5e43", "#2a6f8f"].forEach((col, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.84, 0.42), stdMat(col, 0.48, 0.2));
      b.position.set(4.15 + i * 0.48, 0.42, -0.2); b.castShadow = true; pav.add(b);
    });

    // Subtle mist cooling particles
    const mistGroup = new THREE.Group();
    const mistMat = new THREE.MeshBasicMaterial({ color: "#e6f2f6", transparent: true, opacity: 0.22 });
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 6, 6), mistMat);
      p.position.set(-2.6 + i * 0.48, 2.5, 1.15);
      p.userData = { baseY: 2.65, speed: 0.35 + (i % 4) * 0.08, offset: i * 0.9 };
      mistGroup.add(p);
    }
    pav.add(mistGroup);
    this.mistGroup = mistGroup;

    root.add(pav);
    this.growables.push({ obj: pav, sceneKey: key, start: 0.08, end: 0.72, mode: "scaleY" });

    // Bioswale rain gardens with real Poly Haven ferns/sorrel & Quaternius trees
    [-8.4, 8.4].forEach((bx) => {
      const swale = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 1.5), this.pbrMat("gravel", "#7a766e"));
      swale.position.set(bx, 0.14, -1.4); swale.receiveShadow = true; root.add(swale);
      this.growables.push({ obj: swale, sceneKey: key, start: 0.1, end: 0.55, mode: "scaleY" });
      root.add(this.makeFlora(bx - 1.6, 0.28, -1.4, 0.65, "fern", key, 0.4));
      root.add(this.makeFlora(bx, 0.28, -1.4, 0.58, "sorrel", key, 1.2));
      root.add(this.makeFlora(bx + 1.6, 0.28, -1.4, 0.62, "bush1", key, 2.0));
    });

    root.add(this.makeTree(-7.6, 0.26, -4.3, 5.9, "treeC1", key, 0.5));
    root.add(this.makeTree(-10.8, 0.26, -5.2, 5.4, "birch1", key, 1.7));
    root.add(this.makeTree(7.8, 0.26, -4.3, 5.8, "treeC2", key, 0.9));
    root.add(this.makeTree(10.8, 0.26, -5.0, 6.2, "pine1", key, 0.2));

    root.add(this.makeLamp(-5.4, 0.26, -1.9, 3.6, key));
    root.add(this.makeLamp(5.6, 0.26, -1.9, 3.6, key, Math.PI));

    const trafficLight = this.placeModel("trafficlight", { x: -4.2, y: 0.26, z: -0.2, height: 3.8, ry: Math.PI / 2 });
    if (trafficLight) root.add(trafficLight);

    // Moving Almaty electric bus
    const bus = this.makeElectricBus();
    bus.position.set(-4, 0.08, 2.45);
    root.add(bus);
    this.movingBus = bus;

    // Passing Kenney sedan on outer lane
    const car = this.placeModel("sedan", { x: 6, y: 0.08, z: 6.2, height: 1.48, ry: -Math.PI / 2 });
    if (car) { root.add(car); this.movingCars.push(car); }

    return root;
  }

  // ===== SCENE 3: ҮАК / ЕСЕНТАЙ RIVER CORRIDOR =====
  buildCorridor() {
    const key = "corridor";
    const root = new THREE.Group();

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(28, 1.4, 24), this.pbrMat("soil", "#8c745a", { normalScale: 0.9 }));
    plinth.position.y = -1.2; plinth.receiveShadow = true; root.add(plinth);

    const cobMat = this.pbrMat("cobble", "#c7c0b4", { normalScale: 0.85 });
    const grassMat = this.pbrMat("grass", "#5b7d4e", { normalScale: 0.8 });
    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });

    [-9.5, 9.5].forEach((sx) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.6, 23.6), this.pbrMat("soil", "#8c745a"));
      bank.position.set(sx, 0.0, 0); bank.receiveShadow = true; root.add(bank);
    });

    // Concrete trapezoidal BEFORE bed
    const bed = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.3, 23.6), this.pbrMat("gravel", "#8d8a84"));
    bed.position.set(0, -0.5, 0); bed.receiveShadow = true; root.add(bed);
    [-4.1, 4.1].forEach((sx) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 23.4), stdMat("#9b9c98", 0.95));
      slab.position.set(sx, 0.15, 0); slab.rotation.z = sx < 0 ? -0.55 : 0.55;
      root.add(slab);
      this.fadeBefore.push({ obj: slab, sceneKey: key });
    });

    const riverMat = stdMat("#2a8cb0", 0.14, 0.28, { transparent: true, opacity: 0.88 });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 23.4, 12, 24), riverMat);
    river.rotation.x = -Math.PI / 2; river.position.set(0, -0.18, 0); root.add(river);
    this.waterMeshes.push({ mesh: river, sceneKey: key, baseY: -0.18 });

    root.add(this.makeApartment(-10.5, -13.6, 8.2, 9.6, 4.2, "#f0ebe1"));
    root.add(this.makeApartment(10.5, -13.6, 8.2, 8.6, 4.2, "#e5e1d8"));

    [-1, 1].forEach((dir) => {
      [0, 1, 2].forEach((step) => {
        const terrace = new THREE.Mesh(
          new THREE.BoxGeometry(1.18, 0.48, 23.4),
          step % 2 === 0 ? cobMat : grassMat
        );
        terrace.position.set(dir * (3.0 + step * 0.92), -0.1 + step * 0.34, 0);
        terrace.receiveShadow = true;
        root.add(terrace);
        this.growables.push({ obj: terrace, sceneKey: key, start: 0.06 + step * 0.06, end: 0.52 + step * 0.08, mode: "scaleY" });
      });

      const bike = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 23.4), stdMat("#2b614b", 0.78));
      bike.position.set(dir * 6.4, 0.84, 0); bike.receiveShadow = true; root.add(bike);
      this.growables.push({ obj: bike, sceneKey: key, start: 0.14, end: 0.58, mode: "opacity" });

      const prom = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 23.4), cobMat);
      prom.position.set(dir * 9.0, 0.84, 0); prom.receiveShadow = true; root.add(prom);
      this.growables.push({ obj: prom, sceneKey: key, start: 0.12, end: 0.52, mode: "opacity" });

      // Poly Haven rocks + ferns along terraced banks
      for (let z = -9.5; z <= 9.5; z += 3.2) {
        const fk = (Math.abs(Math.round(z)) % 3 === 0) ? "fern" : (Math.abs(Math.round(z)) % 2 === 0 ? "bush2" : "sorrel");
        root.add(this.makeFlora(dir * (3.5 + (Math.abs(z) % 2) * 0.7), 0.38, z, 0.72, fk, key, z, 0.2));
        root.add(this.makeFlora(dir * 2.85, -0.05, z + 1.2, 0.45, Math.round(z) % 2 === 0 ? "rockQ1" : "rockQ2", key, z, 0.15));
      }

      // Quaternius trees lining both promenades
      for (let z = -9; z <= 9; z += 4.5) {
        const vk = z % 9 === 0 ? "pine2" : (z < 0 ? "birch1" : "treeC2");
        root.add(this.makeTree(dir * 10.7, 0.84, z, 5.2 + (z === 0 ? 0.8 : 0), vk, key, z * 0.4));
      }

      root.add(this.makeBench(dir * 8.15, 0.88, -3.5, dir > 0 ? -Math.PI / 2 : Math.PI / 2, key));
      [-6, 4.5].forEach((lz) => {
        root.add(this.makeLamp(dir * 7.45, 0.88, lz, 3.3, key, dir > 0 ? Math.PI : 0));
      });
    });

    // Arched oak & steel footbridge with continuous curved steel handrails
    const bridge = new THREE.Group();
    const railMat = stdMat("#222825", 0.45, 0.55);
    const railPtsL = [], railPtsR = [];
    const midPtsL = [], midPtsR = [];
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.15;
      const y = 1.0 + Math.cos((i / 5) * (Math.PI / 2)) * 0.95;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.16, 2.95), oakMat);
      plank.position.set(x, y, 0); plank.castShadow = true; plank.receiveShadow = true; bridge.add(plank);
      [-1.4, 1.4].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.92, 0.1), railMat);
        post.position.set(x, y + 0.46, rz); post.castShadow = true; bridge.add(post);
      });
      railPtsL.push(new THREE.Vector3(x, y + 0.92, -1.4));
      railPtsR.push(new THREE.Vector3(x, y + 0.92, 1.4));
      midPtsL.push(new THREE.Vector3(x, y + 0.48, -1.4));
      midPtsR.push(new THREE.Vector3(x, y + 0.48, 1.4));
    }
    [railPtsL, railPtsR].forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.048, 8, false), railMat);
      rail.castShadow = true; bridge.add(rail);
    });
    [midPtsL, midPtsR].forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.025, 6, false), railMat);
      bridge.add(rail);
    });
    root.add(bridge);
    this.growables.push({ obj: bridge, sceneKey: key, start: 0.25, end: 0.78, mode: "scaleY" });

    return root;
  }

  setScene(key, resetCam = true) {
    if (!SCENE_META[key]) return;
    this.activeSceneKey = key;
    Object.entries(this.sceneGroups).forEach(([k, g]) => { g.visible = k === key; });
    if (resetCam && this.initialized) this.setPreset("overview");
    this.updateInfoPanel();
    if (this.assetsReady) this.applyMorph(this.currentMorph);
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
          item.obj.material.opacity = Math.min(0.98, g);
        }
      }
    });
    if (this.mistGroup) this.mistGroup.visible = key === "busstop" && t > 0.45;
  }

  loadDuskEnv() {
    if (this.envs.dusk || this.duskLoading || !this.rgbeLoader || !this.pmrem) return;
    this.duskLoading = true;
    this.rgbeLoader.load("./assets/3d/hdri/qwantani_dusk_2_puresky_1k.hdr", (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      this.envs.dusk = this.pmrem.fromEquirectangular(hdr).texture;
      hdr.dispose();
      this.duskLoading = false;
      if (this.hour >= 17.5 && this.scene) {
        this.envMode = "dusk";
        this.scene.environment = this.envs.dusk;
      }
    }, undefined, () => { this.duskLoading = false; });
  }

  setHour(h) {
    this.hour = Math.max(8, Math.min(20.5, Number(h)));
    const lbl = document.getElementById("d3-hour-val");
    if (lbl) {
      const hh = Math.floor(this.hour);
      const mm = Math.round((this.hour - hh) * 60);
      lbl.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    }
    if (!this.scene || !this.sun) return;

    const p = (this.hour - 6) / 14;
    const angle = Math.PI * (0.14 + p * 0.74);
    this.sun.position.set(Math.cos(angle) * 32, Math.max(5.5, Math.sin(angle) * 32), 14);

    const morning = new THREE.Color("#ece8df");
    const noon    = new THREE.Color("#eae6df");
    const golden  = new THREE.Color("#dfcbb5");
    const dusk    = new THREE.Color("#2a323e");

    let bg, sunCol, sunInt, hemiInt, mode;
    if (this.hour < 11.5) {
      const t = (this.hour - 8) / 3.5;
      bg = morning.clone().lerp(noon, t);
      sunCol = new THREE.Color("#fff3de"); sunInt = 1.9 + t * 0.5; hemiInt = 0.58; mode = "day";
    } else if (this.hour < 17.5) {
      bg = noon; sunCol = new THREE.Color("#fff3e0"); sunInt = 2.45; hemiInt = 0.56; mode = "day";
    } else if (this.hour < 19.2) {
      const t = (this.hour - 17.5) / 1.7;
      bg = noon.clone().lerp(golden, t);
      sunCol = new THREE.Color("#fff3e0").lerp(new THREE.Color("#ffba78"), t);
      sunInt = 2.4 - t * 1.1; hemiInt = 0.50 - t * 0.14; mode = "dusk";
    } else {
      const t = (this.hour - 19.2) / 1.3;
      bg = golden.clone().lerp(dusk, t);
      sunCol = new THREE.Color("#9ab3cf"); sunInt = Math.max(0.35, 1.3 - t * 0.95); hemiInt = 0.28; mode = "dusk";
    }

    this.scene.background = bg;
    if (this.scene.fog) this.scene.fog.color = bg;
    this.sun.color = sunCol;
    this.sun.intensity = sunInt;
    this.hemi.intensity = hemiInt;

    if (mode === "dusk" && !this.envs.dusk) {
      this.loadDuskEnv();
    } else if (mode !== this.envMode && this.envs[mode]) {
      this.envMode = mode;
      this.scene.environment = this.envs[mode];
    }

    const lampOn = smoothstep(18.0, 19.3, this.hour);
    this.lamps.forEach(({ bulbMat, light }) => {
      bulbMat.emissiveIntensity = lampOn * 2.8;
      light.intensity = lampOn * 8.0;
    });
  }

  setPreset(name) {
    const m = SCENE_META[this.activeSceneKey];
    const preset = m.cam[name] || m.cam.overview;
    this.camLerp = { pos: new THREE.Vector3(...preset.pos), target: new THREE.Vector3(...preset.target) };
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
    set("hud-temp", `${temp >= 0 ? "+" : ""}${temp.toFixed(1).replace(".", ",")} °C`);
    set("hud-delta", `−${(m.tempBefore - temp).toFixed(1).replace(".", ",")} °C`);
    const dl = document.querySelector("#hud-delta + .hud-kpi-l");
    if (dl) dl.textContent = `Беткі салқ. (${m.airDelta})`;
    set("hud-canopy", `${canopy}%`);
    set("hud-budget", m.scope);
  }

  updateInfoPanel() {
    const m = SCENE_META[this.activeSceneKey];
    const t = document.getElementById("d3-info-title");
    const s = document.getElementById("d3-info-sub");
    const l = document.getElementById("d3-info-list");
    if (t) t.textContent = m.title;
    if (s) s.textContent = m.sub;
    if (l) l.innerHTML = m.features.map((f) => `<li>${f}</li>`).join("");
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

  pause() {
    this.paused = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
  resume() {
    if (this.tabHidden) return;
    this.paused = false;
    this.resize();
    if (this.initialized && !this.rafId) {
      this.clock.getDelta();
      this.startLoop();
    }
  }

  startLoop() {
    if (this.rafId || this.paused) return;
    const tick = () => {
      if (this.paused) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      if (this.assetsReady && Math.abs(this.targetMorph - this.currentMorph) > 0.002) {
        this.currentMorph += (this.targetMorph - this.currentMorph) * Math.min(1, dt * 8);
        this.applyMorph(this.currentMorph);
      }
      this.swayTrees.forEach((tr) => {
        if (tr.sceneKey !== this.activeSceneKey) return;
        tr.obj.rotation.z = Math.sin(elapsed * 1.25 + tr.phase) * tr.amp;
      });
      this.waterMeshes.forEach((wm) => {
        if (wm.sceneKey !== this.activeSceneKey) return;
        wm.mesh.position.y = wm.baseY + Math.sin(elapsed * 2.1) * 0.014;
      });
      if (this.mistGroup && this.mistGroup.visible) {
        this.mistGroup.children.forEach((p) => {
          const cycle = ((elapsed * p.userData.speed + p.userData.offset) % 1.2) / 1.2;
          p.position.y = p.userData.baseY - cycle * 1.15;
          p.scale.setScalar(0.6 + cycle * 1.1);
        });
      }
      if (this.movingBus && this.activeSceneKey === "busstop") {
        this.movingBus.position.x = ((elapsed * 2.2 + 12) % 30) - 15;
      }
      this.movingCars.forEach((c) => {
        if (this.activeSceneKey === "busstop") {
          c.position.x = 15 - ((elapsed * 4.4 + 4) % 30);
        }
      });
      if (this.camLerp) {
        this.camera.position.lerp(this.camLerp.pos, Math.min(1, dt * 5));
        this.controls.target.lerp(this.camLerp.target, Math.min(1, dt * 5));
        if (this.camera.position.distanceTo(this.camLerp.pos) < 0.08) this.camLerp = null;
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
