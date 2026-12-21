// 3d макеты для атласа (саялы, калкаман, уак/есентай)
// модельки лежат локально в ./assets/3d/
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
      "Балқарағай пергола, арқалы ағаш орындықтар және инклюзивті пандус",
      "Балалар алаңы, 6 датчикті эко-урна, күн-LED шамдары"
    ],
    cam: {
      overview: { pos: [24, 15.5, 30], target: [0, 1.6, -1.5] },
      entry:    { pos: [2, 4.2, 21], target: [0, 1.6, -2] },
      top:      { pos: [0.1, 48, 12], target: [0, 0, -2] }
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
      "Қырыққұлақ пен бұталы биодренажды жиекжол"
    ],
    cam: {
      overview: { pos: [17, 9.0, 22], target: [0, 2.2, -2.5] },
      entry:    { pos: [5.5, 3.2, 11], target: [0, 2.0, -2.8] },
      top:      { pos: [0.1, 38, 10], target: [0, 0, -2] }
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
      overview: { pos: [19, 11.5, 28], target: [0, 1.8, -6] },
      entry:    { pos: [1.5, 4.2, 22], target: [0, 1.8, -10] },
      top:      { pos: [0.1, 48, 10], target: [0, 0, -6] }
    }
  },
  ecohub: {
    title: "«4 маусым» эко-орталығы",
    sub: "Биокүмбез · Шатыр бағы · Жылыжай · Қар-жаңбыр резервуары",
    tempBefore: 42.8,
    tempAfter: 33.2,
    airDelta: "ауа −3,4 °C",
    canopyAfter: 52,
    scope: "4 маусым · 2029–2035",
    features: [
      "Шыны биокүмбез және орталық Rain Vortex су ағыны",
      "Үй шатырындағы жасыл бақша мен пергола",
      "−20 °C қыста жұмыс істейтін қалалық жылыжай",
      "Қар-жаңбыр суын жинайтын терраса және жерасты резервуар"
    ],
    cam: {
      overview: { pos: [26, 17, 33], target: [-0.5, 3.0, 1.5] },
      entry:    { pos: [-5.2, 4.8, 17], target: [-5.2, 3.6, -3.2] },
      top:      { pos: [0.5, 42, 14], target: [0, 1.0, 0] }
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

// канвас текстуры для табличек и зеленых панелей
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

// фасады алматинских домов (общие на все 3 сцены)
function makeAlmatyFacadeTex(variant = "panel5") {
  const [c, g] = makeCanvas(512, 512);
  const rnd = mulberry(variant.length * 131 + variant.charCodeAt(0) * 17);
  if (variant === "glass20") {
    g.fillStyle = "#536875"; g.fillRect(0, 0, 512, 512);
    const cols = 8, rows = 16, cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const s = 0.8 + rnd() * 0.35;
        g.fillStyle = `rgb(${Math.round(92 * s)},${Math.round(122 * s)},${Math.round(142 * s)})`;
        g.fillRect(col * cw + 3, r * rh + 3, cw - 6, rh - 6);
      }
      g.fillStyle = "#38464f"; g.fillRect(0, r * rh, 512, 4);
    }
    return finalizeTex(c, 1, 1);
  }
  const cfg = {
    panel5:   { base: "#c5bca9", seam: "#958b7a", cols: 6, rows: 5, win: "#29363d", bal: "#aba292" },
    tower9:   { base: "#bcae94", seam: "#8e8067", cols: 6, rows: 9, win: "#26333a", bal: "#d4cab8" },
    modern14: { base: "#cdc4b5", seam: "#9c9282", cols: 8, rows: 12, win: "#233037", bal: "#747c80" }
  }[variant] || { base: "#c5bca9", seam: "#958b7a", cols: 6, rows: 5, win: "#29363d", bal: "#aba292" };
  g.fillStyle = cfg.base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const a = 0.03 + rnd() * 0.04;
    g.fillStyle = rnd() > 0.5 ? `rgba(255,252,245,${a})` : `rgba(60,54,46,${a})`;
    g.fillRect(rnd() * 512, rnd() * 512, 6 + rnd() * 14, 6 + rnd() * 14);
  }
  const cw = 512 / cfg.cols, rh = 512 / cfg.rows;
  g.strokeStyle = cfg.seam; g.lineWidth = variant === "modern14" ? 2 : 3;
  for (let r = 0; r <= cfg.rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(512, r * rh); g.stroke(); }
  for (let col = 0; col <= cfg.cols; col++) { g.beginPath(); g.moveTo(col * cw, 0); g.lineTo(col * cw, 512); g.stroke(); }
  for (let r = 0; r < cfg.rows; r++) {
    for (let col = 0; col < cfg.cols; col++) {
      const x = col * cw, y = r * rh;
      const ww = cw * (variant === "modern14" ? 0.62 : 0.52), wh = rh * 0.52;
      const wx = x + (cw - ww) / 2, wy = y + (rh - wh) / 2 - rh * 0.04;
      g.fillStyle = "#3f423e"; g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
      g.fillStyle = rnd() < 0.16 ? "#5b6460" : cfg.win; g.fillRect(wx, wy, ww, wh);
      g.fillStyle = "#dcd9d0"; g.fillRect(wx + ww * 0.48, wy, 2, wh);
      if ((variant === "panel5" && r < cfg.rows - 1 && col % 2 === 1) || (variant === "tower9" && (col === 1 || col === 4)) || (variant === "modern14" && col % 3 === 0)) {
        g.fillStyle = cfg.bal; g.fillRect(wx - 6, wy + wh * 0.56, ww + 12, rh * 0.32);
      }
    }
  }
  return finalizeTex(c, 1, 1);
}
function makeShopfrontTex() {
  const [c, g] = makeCanvas(512, 128);
  g.fillStyle = "#252724"; g.fillRect(0, 0, 512, 128);
  const items = [["ДҮКЕН", "#1b5e43"], ["ДӘРІХАНА", "#2a6f8f"], ["КОФЕ", "#5c4b3a"], ["НАУБАЙХАНА", "#70583f"]];
  const w = 512 / items.length;
  items.forEach(([label, col], i) => {
    const x = i * w;
    g.fillStyle = col; g.fillRect(x + 6, 10, w - 12, 34);
    g.fillStyle = "#f4f0e8"; g.font = "600 18px 'IBM Plex Sans', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, x + w / 2, 28);
    g.fillStyle = "#28353b"; g.fillRect(x + 8, 52, w - 16, 66);
    g.strokeStyle = "rgba(255,244,220,0.22)"; g.lineWidth = 2; g.strokeRect(x + 8, 52, w - 16, 66);
  });
  return finalizeTex(c, 1, 1);
}
function makeFenceTex() {
  // культовый советский забор ПО-2 с ромбиками как на фото Саялы
  const [c, g] = makeCanvas(256, 128);
  g.fillStyle = "#a39f96"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#8a867e"; g.fillRect(0, 0, 256, 14); g.fillRect(0, 114, 256, 14);
  for (let x = 0; x < 256; x += 64) {
    g.strokeStyle = "rgba(62,58,52,0.45)"; g.lineWidth = 3;
    g.strokeRect(x + 2, 16, 60, 96);
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 2; col++) {
        const cx = x + 18 + col * 28, cy = 40 + r * 44;
        g.fillStyle = "#b4b0a6";
        g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 11, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 11, cy); g.closePath(); g.fill();
        g.strokeStyle = "rgba(55,52,48,0.38)"; g.lineWidth = 1.5; g.stroke();
      }
    }
  }
  return finalizeTex(c, 4, 1);
}
function makeBusHeadTex() {
  const [c, g] = makeCanvas(128, 32);
  g.fillStyle = "#111614"; g.fillRect(0, 0, 128, 32);
  g.fillStyle = "#4cc38a"; g.font = "600 20px 'IBM Plex Mono', monospace";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("12 · АБАЙ", 64, 16);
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
  const [c, g] = makeCanvas(512, 96);
  g.fillStyle = "#1d2220";
  g.fillRect(0, 0, 512, 96);
  g.strokeStyle = "rgba(239,233,222,0.18)";
  g.lineWidth = 3;
  g.strokeRect(2, 2, 508, 92);
  // Green rounded route badge "12" matching after_green_stop.jpg
  g.fillStyle = "#1b5e43";
  g.beginPath();
  g.roundRect(18, 18, 72, 60, 12);
  g.fill();
  g.fillStyle = "#fdfbf7";
  g.font = "600 36px 'IBM Plex Mono', monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("12", 54, 50);
  g.fillStyle = "#f4f1eb";
  g.textAlign = "left";
  g.font = "600 32px 'IBM Plex Sans', sans-serif";
  g.fillText("ҚАЛҚАМАН → АБАЙ", 110, 50);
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
    this.vortexGroup = null;
    this.ecohubGlowMats = [];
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
    this.scene.fog = new THREE.FogExp2("#eae6df", 0.0019);

    this.camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.4, 850);
    this.camera.position.set(40, 24, 46);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.478;
    this.controls.minDistance = 8.5;
    this.controls.maxDistance = 145;
    this.controls.autoRotate = this.autoOrbit;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.addEventListener("start", () => { this.camLerp = null; });

    this.hemi = new THREE.HemisphereLight("#f6f3ee", "#6b6358", 0.56);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight("#fff3e0", 2.45);
    this.sun.castShadow = true;
    const sm = window.innerWidth > 900 ? 2048 : 1024;
    this.sun.shadow.mapSize.set(sm, sm);
    this.sun.shadow.camera.near = 6;
    this.sun.shadow.camera.far = 190;
    const d = 65;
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
        this.sceneGroups.ecohub = this.buildEcoHub();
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

  // постоянное взрослое дерево окружения (видно и в 0%, и в 100%)
  makePermanentTree(x, y, z, height, variant, sceneKey, ry = 0) {
    const g = this.placeModel(variant, { x, y, z, height, ry });
    if (!g) return new THREE.Group();
    this.swayTrees.push({ obj: g, sceneKey, phase: (x + z) * 0.5, amp: 0.011 });
    return g;
  }

  // классический советский металлический гараж во дворе («Бұрын»)
  makeMetalGarage(x, z, rotY, sceneKey, tint = "#7f8783") {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.25, 2.35, 5.2), stdMat(tint, 0.86, 0.25));
    body.position.y = 1.18; body.castShadow = true; body.receiveShadow = true; g.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.14, 5.5), stdMat("#5a5853", 0.9, 0.2));
    roof.position.set(0, 2.42, 0.02); roof.rotation.x = 0.04; roof.castShadow = true; g.add(roof);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.02, 0.08), stdMat("#635952", 0.85, 0.35));
    doorL.position.set(-0.7, 1.02, 2.61); g.add(doorL);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.02, 0.08), stdMat("#5e544d", 0.85, 0.35));
    doorR.position.set(0.7, 1.02, 2.61); g.add(doorR);
    const rust = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.28, 0.06), stdMat("#7d4f34", 0.92, 0.15));
    rust.position.set(0, 0.22, 2.62); g.add(rust);
    this.fadeBefore.push({ obj: g, sceneKey, mode: "scaleY" });
    return g;
  }

  // старая контейнерная площадка с 2 баками и мешками (50% жалоб в опросе n=52)
  makeOldDumpster(x, z, rotY, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.rotation.y = rotY;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.85), stdMat("#7d7a72", 0.95));
    pad.position.y = 0.04; pad.receiveShadow = true; g.add(pad);
    [-0.85, 0.85].forEach((bx, bi) => {
      const bin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.06, 0.88), stdMat(bi === 0 ? "#4e5c4e" : "#5e6261", 0.84, 0.32));
      bin.position.set(bx, 0.6, -0.05); bin.castShadow = true; bin.receiveShadow = true; g.add(bin);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.92), stdMat("#3d4240", 0.82, 0.38));
      lid.position.set(bx, 1.18, -0.18); lid.rotation.x = bi === 0 ? -0.35 : -0.12; lid.castShadow = true; g.add(lid);
    });
    // темные пакеты с мусором рядом с баками
    [[-1.45, 0.48], [1.42, 0.42], [0.05, 0.56]].forEach(([px, pz], pi) => {
      const bag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (pi % 2) * 0.05, 0), stdMat(pi === 1 ? "#2b3036" : "#242624", 0.65));
      bag.scale.set(1.1, 0.82, 1.0); bag.position.set(px, 0.24, pz); bag.castShadow = true; g.add(bag);
    });
    this.fadeBefore.push({ obj: g, sceneKey });
    return g;
  }

  // старый уличный киоск / ларек рядом с остановкой («Бұрын»)
  makeOldKiosk(x, z, rotY, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0.24, z);
    g.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.65, 2.3), stdMat("#c9c3b8", 0.9));
    base.position.y = 1.32; base.castShadow = true; base.receiveShadow = true; g.add(base);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.24, 2.75), stdMat("#5a4438", 0.85, 0.2));
    roof.position.y = 2.72; roof.castShadow = true; g.add(roof);
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.08), stdMat("#32424a", 0.22, 0.5));
    win.position.set(0, 1.48, 1.16); g.add(win);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.42, 0.14), stdMat("#824438", 0.82));
    awn.position.set(0, 2.35, 1.19); g.add(awn);
    this.fadeBefore.push({ obj: g, sceneKey, mode: "scaleY" });
    return g;
  }

  // старый советский металлический каркас качелей / выбивалки ковров («Бұрын»)
  makeOldYardPlayground(x, z, rotY, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0.04, z);
    g.rotation.y = rotY;
    const rustMat = stdMat("#74553d", 0.82, 0.42);
    const dirt = new THREE.Mesh(new THREE.CircleGeometry(2.4, 18), stdMat("#8c7c60", 0.96));
    dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.02; g.add(dirt);
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.2, 8), rustMat);
    topBar.rotation.z = Math.PI / 2; topBar.position.y = 2.35; topBar.castShadow = true; g.add(topBar);
    [-1.45, 1.45].forEach((lx) => {
      [-0.55, 0.55].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 2.6, 8), rustMat);
        leg.position.set(lx, 1.2, lz); leg.rotation.x = lz < 0 ? 0.24 : -0.24; leg.castShadow = true; g.add(leg);
      });
    });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.28), stdMat("#5e4938", 0.9));
    seat.position.set(-0.4, 0.65, 0); g.add(seat);
    [-0.65, -0.15].forEach((cx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.72, 6), rustMat);
      rod.position.set(cx, 1.5, 0); g.add(rod);
    });
    this.fadeBefore.push({ obj: g, sceneKey });
    return g;
  }

  // асфальтовая парковка с выцветшей разметкой и колесоотбойниками («Бұрын»)
  makeParkingLotMarkings(x, z, w, d, stalls, rotY, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0.045, z);
    g.rotation.y = rotY;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), stdMat("#484947", 0.94));
    pad.position.y = 0.02; pad.receiveShadow = true; g.add(pad);
    const lineMat = stdMat("#cfcac0", 0.9, 0, { transparent: true, opacity: 0.72 });
    const step = w / stalls;
    for (let i = 0; i <= stalls; i++) {
      const lx = -w / 2 + i * step;
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.11, d - 0.5), lineMat);
      line.rotation.x = -Math.PI / 2; line.position.set(lx, 0.046, 0); g.add(line);
      if (i < stalls) {
        const stop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.18), stdMat("#9c988e", 0.92));
        stop.position.set(lx + step / 2, 0.08, -d / 2 + 0.55); g.add(stop);
      }
    }
    this.fadeBefore.push({ obj: g, sceneKey, mode: "opacity" });
    return g;
  }

  // выжженный сухой газон / проплешины земли («Бұрын», как на реальных фото)
  makeDryGrassPatch(x, z, w, d, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, 0.055, z);
    const soil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), stdMat("#8e7f62", 0.97, 0, { transparent: true, opacity: 0.95 }));
    soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; g.add(soil);
    const matDry = stdMat("#9e9468", 0.96, 0, { transparent: true, opacity: 0.88 });
    const patch1 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.62, d * 0.44), matDry);
    patch1.rotation.x = -Math.PI / 2; patch1.position.set(-w * 0.14, 0.01, -d * 0.12); g.add(patch1);
    const patch2 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.48, d * 0.36), matDry);
    patch2.rotation.x = -Math.PI / 2; patch2.position.set(w * 0.2, 0.012, d * 0.18); g.add(patch2);
    this.fadeBefore.push({ obj: g, sceneKey, mode: "opacity" });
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

  makeEcoBinStation(x, y, z, rotY, sceneKey) {
    // 3-секционная смарт эко-урна как на фото Желтоксан-Айтеке би + QR-стойка
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const bodyMat = stdMat("#2b3030", 0.52, 0.35);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.05, 0.85), stdMat("#8d8b84", 0.9));
    pad.position.y = 0.025; pad.receiveShadow = true; g.add(pad);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.08, 0.56), bodyMat);
    frame.position.y = 0.58; frame.castShadow = true; frame.receiveShadow = true; g.add(frame);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.68), bodyMat);
    hood.position.set(0, 1.18, 0.02); hood.rotation.x = 0.08; hood.castShadow = true; g.add(hood);
    ["#2e6a47", "#2a6f8f", "#9a6e1f"].forEach((col, i) => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.04), stdMat(col, 0.5, 0.15));
      slot.position.set((i - 1) * 0.56, 0.84, 0.28); g.add(slot);
      const hole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.05), stdMat("#141818", 0.9));
      hole.position.set((i - 1) * 0.56, 0.88, 0.285); g.add(hole);
    });
    // маленькая стойка с QR-табличкой Open Almaty
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.35, 0.06), bodyMat);
    pole.position.set(1.06, 0.7, 0); g.add(pole);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.04), stdMat("#efe9de", 0.65));
    plaque.position.set(1.06, 1.24, 0.02); g.add(plaque);
    this.growables.push({ obj: g, sceneKey, start: 0.36, end: 0.84, mode: "scale" });
    return g;
  }

  makeLivingWallPanel(w, h, x, y, z, rotY, sceneKey) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, h + 0.34, 0.16), stdMat("#222624", 0.45, 0.62));
    frame.castShadow = true; g.add(frame);
    const green = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.26), new THREE.MeshStandardMaterial({ map: this.tex.livingWall, roughness: 0.92 }));
    green.castShadow = true; g.add(green);
    const planter = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.55, 0.65), stdMat("#3b3f3c", 0.82));
    planter.position.set(0, -h / 2 - 0.15, 0.18); planter.receiveShadow = true; g.add(planter);
    this.growables.push({ obj: g, sceneKey, start: 0.24, end: 0.82, mode: "scaleY" });
    return g;
  }

  makeElectricBus() {
    // алматинский бело-зеленый электробус в стиле Yutong
    const bus = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.0, 2.3), stdMat("#f1f0eb", 0.28, 0.12));
    body.position.y = 1.48; body.castShadow = true; bus.add(body);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(7.24, 0.72, 2.36), stdMat("#1b5e43", 0.32, 0.22));
    skirt.position.y = 0.86; bus.add(skirt);
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.82, 2.37), stdMat("#182428", 0.1, 0.72));
    winBand.position.y = 1.82; bus.add(winBand);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.38, 2.08), stdMat("#19262b", 0.08, 0.78));
    windshield.position.set(3.6, 1.56, 0); bus.add(windshield);
    // светодиодное табло маршрута спереди
    if (!this.tex.busHead) this.tex.busHead = makeBusHeadTex();
    const led = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.24), new THREE.MeshStandardMaterial({ map: this.tex.busHead, emissiveMap: this.tex.busHead, emissive: "#4cc38a", emissiveIntensity: 0.85 }));
    led.position.set(3.63, 2.26, 0); led.rotation.y = Math.PI / 2; bus.add(led);
    // фары
    [-0.78, 0.78].forEach((hz) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.28), stdMat("#fff4d1", 0.2, 0, { emissive: "#ffe3a3", emissiveIntensity: 0.6 }));
      hl.position.set(3.62, 0.72, hz); bus.add(hl);
    });
    const roofPod = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 1.58), stdMat("#1b5e43", 0.34, 0.2));
    roofPod.position.y = 2.58; bus.add(roofPod);
    [[-2.2, -1.08], [2.2, -1.08], [-2.2, 1.08], [2.2, 1.08]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 16), stdMat("#1e2020", 0.9));
      wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz); bus.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), stdMat("#cfd3cf", 0.3, 0.68));
      hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.42, wz); bus.add(hub);
    });
    return bus;
  }

  makeAlmatyBlock({ x, z, w, h, d, variant = "panel5", castShadow = false, shopfront = false, balconies = false, greenRoof = false, sceneKey = null }) {
    if (!this.facadeMats) {
      const p5 = makeAlmatyFacadeTex("panel5");
      const t9 = makeAlmatyFacadeTex("tower9");
      const m14 = makeAlmatyFacadeTex("modern14");
      const g20 = makeAlmatyFacadeTex("glass20");
      this.facadeMats = {
        panel5:     stdMat("#f4f0e8", 0.9, 0.02, { map: p5 }),
        panel5warm: stdMat("#e8cdb3", 0.91, 0.02, { map: p5 }),
        tower9:     stdMat("#f0eade", 0.88, 0.03, { map: t9 }),
        tower9sage: stdMat("#cdd4ca", 0.89, 0.03, { map: t9 }),
        modern14:   stdMat("#eae5dc", 0.82, 0.05, { map: m14 }),
        glass20:    stdMat("#dae5ee", 0.28, 0.48, { map: g20 })
      };
    }
    if (!this.tex.shopfront) this.tex.shopfront = makeShopfrontTex();
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.facadeMats[variant] || this.facadeMats.panel5);
    body.position.y = h / 2; body.castShadow = castShadow; body.receiveShadow = true; g.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.42, d + 0.44), stdMat(variant === "glass20" ? "#3b4952" : "#54524c", 0.88));
    roof.position.y = h + 0.2; roof.receiveShadow = true; g.add(roof);

    // машинное отделение и вентиляция на крыше как на настоящих домах
    if (h >= 14 && variant !== "glass20" && !greenRoof) {
      const pent = new THREE.Mesh(new THREE.BoxGeometry(Math.min(3.8, w * 0.24), 1.4, Math.min(2.8, d * 0.32)), stdMat("#b2afa6", 0.82));
      pent.position.set(-w * 0.18, h + 1.0, 0); g.add(pent);
    }
    // 3d балконы на главных домах для объема
    if (balconies) {
      const balMat = stdMat("#dcd6ca", 0.85);
      const railMat = stdMat("#323837", 0.55, 0.4);
      const floors = Math.min(6, Math.floor((h - 3) / 2.7));
      for (let f = 0; f < floors; f++) {
        const by = 4.2 + f * 2.65;
        [-w * 0.28, w * 0.28].forEach((bx) => {
          const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.72), balMat);
          slab.position.set(bx, by, d / 2 + 0.34); slab.castShadow = true; g.add(slab);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.08), railMat);
          rail.position.set(bx, by + 0.38, d / 2 + 0.68); g.add(rail);
        });
      }
    }
    // казахские вывески на первом этаже
    if (shopfront) {
      const sf = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, 2.8), stdMat("#ffffff", 0.72, 0.04, { map: this.tex.shopfront }));
      sf.position.set(0, 1.48, d / 2 + 0.05); g.add(sf);
      const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.15, 1.15), stdMat("#1b5e43", 0.75));
      awn.position.set(0, 2.94, d / 2 + 0.52); g.add(awn);
    }
    // зеленая крыша (седум, деревянные грядки, пергола, стекло-ограждение)
    if (greenRoof) {
      const rGrp = new THREE.Group();
      rGrp.position.y = h + 0.42;
      const rw = w - 0.5;
      const rd = d - 0.5;
      const sedumMat = new THREE.MeshStandardMaterial({ map: this.tex.sedum, roughness: 0.94 });
      const turf = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.16, rd), sedumMat);
      turf.position.y = 0.08; turf.receiveShadow = true; rGrp.add(turf);

      const oakMat = this.pbrMat("oak", "#a47e56", { normalScale: 0.65 });
      const deck = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.48, 0.2, rd * 0.68), oakMat);
      deck.position.set(rw * 0.18, 0.12, 0.1); deck.receiveShadow = true; rGrp.add(deck);

      // стеклянный бортик безопасности по периметру
      const railGlass = stdMat("#cfe4ea", 0.14, 0.3, { transparent: true, opacity: 0.38, depthWrite: false });
      const railCap = stdMat("#222825", 0.45, 0.55);
      [[0, rd / 2, rw, 0.06], [0, -rd / 2, rw, 0.06], [-rw / 2, 0, 0.06, rd], [rw / 2, 0, 0.06, rd]].forEach(([px, pz, gw, gd]) => {
        const gp = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.92, gd), railGlass);
        gp.position.set(px, 0.46, pz); rGrp.add(gp);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.04, 0.07, gd + 0.04), railCap);
        cap.position.set(px, 0.94, pz); rGrp.add(cap);
      });

      // деревянные высокие грядки с зеленью
      [-rd * 0.24, rd * 0.22].forEach((bz, bi) => {
        const bed = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.36, 0.52, Math.max(1.2, rd * 0.24)), oakMat);
        bed.position.set(-rw * 0.24, 0.3, bz); bed.castShadow = true; bed.receiveShadow = true; rGrp.add(bed);
        const soil = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.33, 0.08, Math.max(1.0, rd * 0.2)), stdMat("#4e3e2d", 0.96));
        soil.position.set(-rw * 0.24, 0.54, bz); rGrp.add(soil);
        [-rw * 0.34, -rw * 0.24, -rw * 0.14].forEach((sx, si) => {
          const sh = this.placeModel(si % 2 === 0 ? "bush1" : "bush2", { x: sx, y: 0.55, z: bz, height: 0.72 + (bi % 2) * 0.18, ry: si * 1.3 + bi });
          if (sh) rGrp.add(sh);
        });
      });

      // компактная пергола на деревянной террасе
      const pgW = Math.min(4.8, rw * 0.4);
      const pgD = Math.min(3.4, rd * 0.46);
      const pgX = rw * 0.18;
      [[-pgW / 2, -pgD / 2], [pgW / 2, -pgD / 2], [-pgW / 2, pgD / 2], [pgW / 2, pgD / 2]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.14), railCap);
        post.position.set(pgX + px, 1.36, pz); post.castShadow = true; rGrp.add(post);
      });
      for (let sx = -pgW / 2; sx <= pgW / 2 + 0.01; sx += 0.52) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, pgD + 0.35), oakMat);
        slat.position.set(pgX + sx, 2.58, 0); slat.castShadow = true; rGrp.add(slat);
      }

      // 2 декоративных деревца в кадках
      const potX = [pgX - pgW * 0.42, pgX + pgW * 0.42];
      potX.forEach((px, pi) => {
        const pot = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.62, 0.82), stdMat("#5c5a54", 0.86));
        pot.position.set(px, 0.46, rd * 0.32); pot.castShadow = true; rGrp.add(pot);
        const tr = this.placeModel(pi === 0 ? "treeC3" : "birch1", { x: px, y: 0.72, z: rd * 0.32, height: 2.3, ry: pi * 1.6 });
        if (tr) rGrp.add(tr);
      });

      g.add(rGrp);
      if (sceneKey) {
        this.growables.push({ obj: rGrp, sceneKey, start: 0.20, end: 0.78, mode: "scaleY" });
      }
      // «Бұрын (0%)»: старая бетонная крыша с вентблоками и машинным отделением
      if (sceneKey) {
        const brGrp = new THREE.Group();
        brGrp.position.y = h + 0.42;
        const tar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.1, d - 0.5), stdMat("#4b4945", 0.96));
        tar.position.y = 0.05; brGrp.add(tar);
        const hvacMat = stdMat("#9b9c98", 0.8, 0.3);
        const pent = new THREE.Mesh(new THREE.BoxGeometry(Math.min(3.4, w * 0.26), 1.45, Math.min(2.6, d * 0.3)), stdMat("#a6a197", 0.86));
        pent.position.set(-w * 0.24, 0.78, -d * 0.12); pent.castShadow = true; brGrp.add(pent);
        [[w * 0.16, 0.22], [w * 0.28, -0.18], [-w * 0.02, d * 0.22]].forEach(([hx, hz], hi) => {
          const box = new THREE.Mesh(new THREE.BoxGeometry(1.1 + (hi % 2) * 0.35, 0.68, 0.85), hvacMat);
          box.position.set(hx, 0.38, hz); box.castShadow = true; brGrp.add(box);
        });
        [[-w * 0.34, d * 0.26], [w * 0.08, -d * 0.28]].forEach(([vx, vz]) => {
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.1, 8), stdMat("#5c5e5d", 0.7, 0.45));
          pipe.position.set(vx, 0.6, vz); brGrp.add(pipe);
        });
        g.add(brGrp);
        this.fadeBefore.push({ obj: brGrp, sceneKey, mode: "scaleY" });
      }
    }
    return g;
  }

  // фоновая городская застройка алматы вокруг любой сцены
  addAlmatyCityRing(root, mode = "pocket") {
    const horizon = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), stdMat("#d8d2c6", 0.98));
    horizon.rotation.x = -Math.PI / 2; horizon.position.y = -0.06; horizon.receiveShadow = true;
    root.add(horizon);

    const blocks = mode === "corridor"
      ? [
          [-38, -12, 18, 16, 9, "panel5"], [-42, -38, 22, 26, 10, "tower9"], [-44, -68, 20, 34, 11, "modern14"],
          [38, -14, 18, 18, 9, "panel5"],  [42, -40, 22, 28, 10, "modern14"], [46, -72, 20, 40, 12, "glass20"],
          [-68, -28, 22, 24, 10, "tower9"], [68, -32, 22, 30, 11, "modern14"], [-72, -66, 22, 32, 11, "modern14"],
          [74, -64, 22, 36, 12, "glass20"], [-24, -102, 24, 28, 11, "tower9"], [28, -104, 24, 34, 12, "modern14"],
          [-56, -100, 22, 22, 10, "panel5"], [58, -98, 22, 28, 11, "tower9"],
        ]
      : [
          [-54, -18, 22, 16, 9, "panel5"], [-54, -44, 22, 26, 10, "tower9"], [-52, -74, 22, 34, 11, "modern14"],
          [-26, -46, 22, 20, 9.5, "panel5"], [-22, -78, 22, 30, 11, "tower9"],
          [26, -46, 22, 28, 10, "modern14"], [28, -80, 22, 24, 10, "tower9"],
          [56, -20, 22, 18, 9.5, "panel5"], [58, -46, 22, 32, 11, "modern14"], [58, -78, 20, 40, 12, "glass20"],
          [-84, -22, 22, 22, 10, "tower9"], [-86, -54, 24, 34, 11, "modern14"],
          [86, -24, 22, 24, 10, "tower9"], [88, -56, 22, 36, 12, "glass20"],
          [-40, -106, 24, 24, 10, "panel5"], [44, -106, 24, 30, 11, "modern14"],
          [4, -104, 20, 22, 10, "tower9"],
        ];
    blocks.forEach(([x, z, w, h, d, v]) => root.add(this.makeAlmatyBlock({ x, z, w, h, d, variant: v, castShadow: false })));
  }

  buildMountains() {
    // огромный хребет иле-алатау + телебашня коктобе
    const w = 720, d = 220;
    const geo = new THREE.PlaneGeometry(w, d, 110, 38);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cBase = new THREE.Color(0x576e54), cMid = new THREE.Color(0x60707c), cSnow = new THREE.Color(0xf5f4f0);
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), pz = pos.getZ(i);
      const nx = px / (w * 0.5), nz = (pz + d * 0.5) / d;
      const edgeX = Math.max(0, 1 - nx * nx * 0.72);
      const crest = Math.sin(Math.min(1, nz * 1.1) * Math.PI);
      const h = fbmRidge(px * 0.009 + 2.3, pz * 0.012 + 1.1) * 105 * edgeX * (0.28 + 0.72 * crest);
      const boost = fbmRidge(px * 0.024 - 3.6, pz * 0.022) * 32 * edgeX * crest;
      const py = Math.max(0, h + boost - (1 - crest) * 12);
      pos.setY(i, py - 4);
      const t = THREE.MathUtils.clamp((py - 20) / 36, 0, 1);
      const col = cBase.clone().lerp(cMid, t);
      if (py > 54) col.lerp(cSnow, THREE.MathUtils.clamp((py - 54) / 26, 0, 0.95));
      cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    const mt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.0 }));
    mt.position.set(0, -1.0, -195);
    this.scene.add(mt);

    // коктобе и телебашня
    const kt = new THREE.Group();
    const hill = new THREE.Mesh(new THREE.ConeGeometry(42, 26, 24), stdMat("#5d7653", 0.96));
    hill.position.set(76, 11, -132);
    kt.add(hill);
    const whiteMat = stdMat("#f1f0ec", 0.45, 0.12), redMat = stdMat("#c23f35", 0.5, 0.08);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.6, 12, 10), whiteMat); base.position.set(76, 29, -132); kt.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.65, 22, 10), whiteMat); shaft.position.set(76, 44, -132); kt.add(shaft);
    const pod1 = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.1, 2.3, 12), redMat); pod1.position.set(76, 46, -132); kt.add(pod1);
    const pod2 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.5, 1.9, 12), whiteMat); pod2.position.set(76, 54, -132); kt.add(pod2);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.7, 19, 8), whiteMat); spire.position.set(76, 65, -132); kt.add(spire);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 8), stdMat("#ff3b30", 0.3, 0, { emissive: "#ff2211", emissiveIntensity: 1.5 }));
    beacon.position.set(76, 74.8, -132); kt.add(beacon);
    this.scene.add(kt);
  }

  // сцена 1: сквер саялы
  buildPocketPark() {
    const key = "pocket";
    const root = new THREE.Group();

    // сплошной город вокруг двора + 180м улица спереди
    this.addAlmatyCityRing(root, "pocket");

    const bare = new THREE.Mesh(new THREE.BoxGeometry(56, 0.08, 36), new THREE.MeshStandardMaterial({ map: this.tex.barren, roughness: 0.96 }));
    bare.position.set(0, 0.0, -2); bare.receiveShadow = true; root.add(bare);

    // 180м проспект вдоль двора + постоянный тротуар и взрослые деревья на аллее (видны и в 0%, и в 100%)
    const stRoad = new THREE.Mesh(new THREE.BoxGeometry(180, 0.08, 11), this.pbrMat("asphalt", "#3d4042", { normalScale: 0.7 }));
    stRoad.position.set(0, -0.01, 21.5); stRoad.receiveShadow = true; root.add(stRoad);
    for (let dx = -84; dx <= 84; dx += 6) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.16), stdMat("#eceae2", 0.85));
      dash.position.set(dx, 0.04, 21.5); root.add(dash);
    }
    const permWalk = new THREE.Mesh(new THREE.BoxGeometry(180, 0.16, 3.0), stdMat("#b9b3a7", 0.92));
    permWalk.position.set(0, 0.02, 15.2); permWalk.receiveShadow = true; root.add(permWalk);
    const permCurb = new THREE.Mesh(new THREE.BoxGeometry(180, 0.2, 0.22), stdMat("#8d887e", 0.9));
    permCurb.position.set(0, 0.06, 16.75); root.add(permCurb);
    [[-56, 14.1, 6.5, "birch2"], [-42, 14.1, 6.8, "treeC3"], [-26, 14.1, 6.2, "pine1"], [-16, 14.1, 5.9, "treeC2"],
     [16, 14.1, 5.8, "birch1"], [26, 14.1, 6.3, "treeC1"], [42, 14.1, 6.8, "pine1"], [56, 14.1, 6.5, "treeC1"]].forEach(([tx, tz, th, tv], i) => {
      root.add(this.makePermanentTree(tx, 0.06, tz, th, tv, key, i * 0.7));
    });

    // настоящие алматинские дома вокруг двора (панельки + 9-этажка + 3D балконы + вывески + шатыр бағы)
    root.add(this.makeAlmatyBlock({ x: -19, z: -18, w: 20, h: 15, d: 8.5, variant: "panel5warm", castShadow: true, balconies: true, shopfront: true, greenRoof: true, sceneKey: key }));
    root.add(this.makeAlmatyBlock({ x: 16, z: -19, w: 20, h: 24, d: 9.0, variant: "tower9sage", castShadow: true, balconies: true, shopfront: true }));
    root.add(this.makeAlmatyBlock({ x: -34, z: -2, w: 12, h: 14, d: 16, variant: "panel5", castShadow: true }));
    root.add(this.makeAlmatyBlock({ x: 34, z: -2, w: 12, h: 18, d: 16, variant: "modern14", castShadow: true }));

    // вертикальный живой фасад на торце правого дома
    root.add(this.makeLivingWallPanel(8.2, 12.6, 27.82, 7.6, -2, -Math.PI / 2, key));

    // классический бетонный забор ПО-2 как на реальном фото двора Алматы
    if (!this.tex.fencePO2) this.tex.fencePO2 = makeFenceTex();
    const fenceMat = stdMat("#ffffff", 0.94, 0.02, { map: this.tex.fencePO2 });
    const fBack = new THREE.Mesh(new THREE.BoxGeometry(28, 2.2, 0.24), fenceMat);
    fBack.position.set(-1.5, 1.1, -11.4); fBack.castShadow = true; fBack.receiveShadow = true; root.add(fBack);
    const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 19.6), fenceMat);
    fSide.position.set(13.6, 1.1, -1.6); fSide.castShadow = true; fSide.receiveShadow = true; root.add(fSide);
    // вьющийся плющ вдоль забора в режиме «ПОСЛЕ»
    [-11, -5, 2, 8].forEach((fx) => {
      root.add(this.makeFlora(fx, 0.14, -10.9, 1.2, "bush1", key, fx));
    });

    // до (0%): реальный алматинский двор — асфальт с разметкой, 7 машин, 2 гаража, мусорка, старые качели и сухая трава
    root.add(this.makeParkingLotMarkings(-4.0, 6.2, 17.5, 5.4, 6, 0, key));
    [
      ["sedan", -11.2, 6.2, 0.02],
      ["suv",    -8.3, 6.2, -0.03],
      ["taxi",   -5.4, 6.2, 0.01],
      ["sedan",  -2.5, 6.2, 0.04],
      ["suv",     0.4, 6.2, -0.02],
      ["taxi",    3.3, 6.2, 0.03],
      ["sedan",   8.6, 6.4, Math.PI / 2]
    ].forEach(([ck, x, z, ry]) => {
      const car = this.placeModel(ck, { x, y: 0.08, z, height: 1.48, ry });
      if (car) { root.add(car); this.fadeBefore.push({ obj: car, sceneKey: key }); }
    });
    root.add(this.makeMetalGarage(10.8, -7.8, 0, key, "#7a827d"));
    root.add(this.makeMetalGarage(7.1, -7.8, 0, key, "#898174"));
    root.add(this.makeOldDumpster(-10.4, 1.4, Math.PI / 2, key));
    root.add(this.makeOldYardPlayground(4.8, -0.8, 0.2, key));
    root.add(this.makeDryGrassPatch(-3.5, -5.2, 14.5, 8.2, key));
    root.add(this.makeDryGrassPatch(7.8, 0.4, 8.8, 8.5, key));
    const oldWalk = new THREE.Mesh(new THREE.BoxGeometry(16, 0.05, 1.5), stdMat("#7d7a72", 0.94, 0, { transparent: true, opacity: 0.88 }));
    oldWalk.position.set(-2.5, 0.06, 1.5); oldWalk.rotation.y = 0.08; root.add(oldWalk);
    this.fadeBefore.push({ obj: oldWalk, sceneKey: key, mode: "opacity" });
    [[-12.1, -8.5], [12.1, 8.8]].forEach(([px, pz]) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(px, 0.04, pz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8), stdMat("#9b978d", 0.94));
      pole.position.y = 2.6; pole.rotation.z = px < 0 ? 0.03 : -0.025; pole.castShadow = true;
      pGrp.add(pole); root.add(pGrp);
      this.fadeBefore.push({ obj: pGrp, sceneKey: key, mode: "scaleY" });
    });

    // после: газон и эко-плитка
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

    // арык с водой, плотными камнями и широким плоским деревянным мостиком (как на фото Саялы)
    const arykBed = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 19.2), this.pbrMat("gravel", "#6f6a60"));
    arykBed.position.set(0.85, 0.06, 0); arykBed.receiveShadow = true; root.add(arykBed);
    const waterMat = stdMat("#46727a", 0.12, 0.22, { transparent: true, opacity: 0.86 });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 19.0, 1, 18), waterMat);
    water.rotation.x = -Math.PI / 2; water.position.set(0.85, 0.175, 0); root.add(water);
    this.waterMeshes.push({ mesh: water, sceneKey: key, baseY: 0.175 });
    this.growables.push({ obj: arykBed, sceneKey: key, start: 0.12, end: 0.55, mode: "scaleY" });
    this.growables.push({ obj: water, sceneKey: key, start: 0.18, end: 0.62, mode: "opacity" });

    [-8.2, -6.4, -4.6, -2.6, 2.2, 4.0, 5.8, 7.6].forEach((rz, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      root.add(this.makeFlora(0.85 + side * 0.72, 0.10, rz, 0.44 + (i % 3) * 0.08, i % 2 === 0 ? "rockQ1" : "rockQ2", key, i * 0.9, 0.16));
      root.add(this.makeFlora(0.85 - side * 0.76, 0.11, rz + 0.45, 0.52, i % 3 === 0 ? "fern" : "sorrel", key, i * 1.4, 0.20));
    });

    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });
    const bridgeGrp = new THREE.Group();
    bridgeGrp.position.set(0.85, 0.20, -0.4);
    for (let pi = 0; pi < 8; pi++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.10, 0.35), oakMat);
      plank.position.set(0, 0.06, -1.36 + pi * 0.39);
      plank.castShadow = true; plank.receiveShadow = true;
      bridgeGrp.add(plank);
    }
    [-1.12, 1.12].forEach((bx) => {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 3.1), stdMat("#6b5239", 0.85));
      stringer.position.set(bx, 0.0, 0);
      bridgeGrp.add(stringer);
    });
    root.add(bridgeGrp);
    this.growables.push({ obj: bridgeGrp, sceneKey: key, start: 0.26, end: 0.72, mode: "scaleY" });

    // пергола и скамейки
    const perg = new THREE.Group();
    perg.position.set(-7.1, 0.13, -2.5);
    const pergBase = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 4.6), cobMat);
    pergBase.receiveShadow = true; perg.add(pergBase);
    [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.20, 3.1, 0.20), stdMat("#252a27", 0.52, 0.5));
      post.position.set(px, 1.55, pz); post.castShadow = true; perg.add(post);
    });
    for (let i = -3.0; i <= 3.0; i += 0.44) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 4.8), oakMat);
      slat.position.set(i, 3.18, 0); slat.castShadow = true; perg.add(slat);
    }
    [-2.0, 2.0].forEach((bz) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 0.18), stdMat("#252a27", 0.52, 0.5));
      beam.position.set(0, 3.05, bz); perg.add(beam);
    });
    root.add(perg);
    this.growables.push({ obj: perg, sceneKey: key, start: 0.22, end: 0.74, mode: "scaleY" });

    root.add(this.makeBench(-7.1, 0.19, -3.55, 0, key));
    root.add(this.makeBench(-7.1, 0.19, -1.45, Math.PI, key));
    root.add(this.makeBench(-3.2, 0.15, 4.1, Math.PI / 2, key));
    root.add(this.makeBench(3.3, 0.15, 4.4, -Math.PI / 2, key));

    // детская площадка (круглое терракотовое покрытие + деревянный домик с двускатной зеленой крышей, лесенкой и горкой)
    const playPad = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 0.14, 36), stdMat("#b86b52", 0.90));
    playPad.position.set(7.4, 0.13, 1.8); playPad.receiveShadow = true; root.add(playPad);
    this.growables.push({ obj: playPad, sceneKey: key, start: 0.2, end: 0.62, mode: "scaleY" });

    const slide = new THREE.Group();
    slide.position.set(7.2, 0.20, 1.6);
    const greenRoofMat = stdMat("#254f3a", 0.66, 0.08);
    const darkSlideMat = stdMat("#2a5943", 0.34, 0.14);
    // 4 угловых деревянных столба + приподнятая платформа
    [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.25, 0.14), oakMat);
      post.position.set(px, 1.62, pz); post.castShadow = true; slide.add(post);
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 1.9), oakMat);
    deck.position.set(0, 1.38, 0); deck.castShadow = true; deck.receiveShadow = true; slide.add(deck);
    // деревянные ограждения по периметру (слева вход на лесенку, спереди — горка)
    const railBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.1), oakMat);
    railBack.position.set(0, 1.82, -0.86); railBack.castShadow = true; slide.add(railBack);
    const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 1.75), oakMat);
    railRight.position.set(0.86, 1.82, 0); railRight.castShadow = true; slide.add(railRight);
    [-0.55, 0.55].forEach((rx) => {
      const postF = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.1), oakMat);
      postF.position.set(rx, 1.82, 0.86); slide.add(postF);
    });
    // двускатная зеленая крыша (две наклонные плоскости)
    [-1, 1].forEach((side) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.10, 2.28), greenRoofMat);
      slab.position.set(side * 0.52, 3.55, 0);
      slab.rotation.z = -side * 0.62;
      slab.castShadow = true;
      slide.add(slab);
    });
    const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 2.34), greenRoofMat);
    ridgeCap.position.set(0, 3.96, 0); slide.add(ridgeCap);
    // наклонная деревянная лесенка со ступеньками слева
    const ladderGrp = new THREE.Group();
    ladderGrp.position.set(-1.38, 0.68, 0);
    ladderGrp.rotation.z = -0.52;
    [-0.36, 0.36].forEach((lz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.95, 0.08), oakMat);
      rail.position.set(0, 0, lz); rail.castShadow = true; ladderGrp.add(rail);
    });
    for (let ri = 0; ri < 5; ri++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.74), stdMat("#7f5e3e", 0.85));
      rung.position.set(0, -0.72 + ri * 0.36, 0); ladderGrp.add(rung);
    }
    slide.add(ladderGrp);
    // зеленая горка с боковыми бортами спереди
    const chuteGrp = new THREE.Group();
    chuteGrp.position.set(0, 0.72, 1.88);
    chuteGrp.rotation.x = 0.52;
    const chuteBed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 2.65), darkSlideMat);
    chuteBed.castShadow = true; chuteGrp.add(chuteBed);
    [-0.38, 0.38].forEach((cx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 2.65), darkSlideMat);
      rail.position.set(cx, 0.1, 0); rail.castShadow = true; chuteGrp.add(rail);
    });
    slide.add(chuteGrp);
    root.add(slide);
    this.growables.push({ obj: slide, sceneKey: key, start: 0.35, end: 0.85, mode: "scaleY" });

    // 3-секционная смарт эко-урна с датчиком и QR Open Almaty заметно у дорожки (как на фото Саялы)
    root.add(this.makeEcoBinStation(-2.9, 0.14, -3.6, 0.15, key));

    // деревья и кусты (аккуратно отодвинуты от площадки и перголы, чтобы не закрывать обзор)
    const trees = [
      [-11.2, 5.4, 5.6, "treeC1", 0.4], [-11.0, -6.2, 6.2, "pine1", 1.1], [-5.2, -7.8, 5.5, "birch1", 2.0],
      [4.5, -7.2, 5.8, "treeC2", 0.9], [11.2, -6.4, 6.1, "pine2", 0.2], [12.0, 5.6, 5.0, "treeC3", 1.8],
      [4.2, 7.6, 4.9, "birch2", 2.4], [-4.4, 7.4, 5.2, "treeC2", 1.3], [0.2, -8.2, 5.4, "treeC1", 0.6],
      [-11.2, 1.4, 4.6, "birch1", 1.5], [12.2, -1.2, 4.9, "treeC3", 2.2],
      [-21, 12, 6.2, "treeC1", 0.3], [-12, 12.5, 5.9, "birch2", 1.2], [12, 12.5, 6.0, "pine1", 2.1], [22, 12, 6.5, "treeC3", 0.8],
      [-24, 2, 6.4, "pine2", 1.5], [24, 3, 6.1, "treeC2", 0.7], [-24, -8, 6.2, "birch1", 2.5], [24, -8, 6.3, "treeC1", 1.1]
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

  // сцена 2: зеленая остановка калкаман
  buildBusStop() {
    const key = "busstop";
    const root = new THREE.Group();

    // сплошной город вокруг остановки
    this.addAlmatyCityRing(root, "busstop");

    // 200м 6-полосный проспект
    const road = new THREE.Mesh(new THREE.BoxGeometry(200, 0.1, 12.6), this.pbrMat("asphalt", "#3d4042", { normalScale: 0.75 }));
    road.position.set(0, 0.03, 6.3); road.receiveShadow = true; root.add(road);
    [-0.18, 0.18].forEach((dz) => {
      const mid = new THREE.Mesh(new THREE.BoxGeometry(198, 0.02, 0.12), stdMat("#d4a938", 0.8));
      mid.position.set(0, 0.09, 6.3 + dz); root.add(mid);
    });
    for (let x = -94; x <= 94; x += 5.5) {
      [3.2, 9.4].forEach((lz) => {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.02, 0.14), stdMat("#ebe8e1", 0.85));
        dash.position.set(x, 0.09, lz); root.add(dash);
      });
    }

    // широкий тротуар и зеленая велодорожка
    const walk = new THREE.Mesh(new THREE.BoxGeometry(200, 0.24, 11.4), this.pbrMat("cobble", "#c7c0b4", { normalScale: 0.8 }));
    walk.position.set(0, 0.12, -5.7); walk.receiveShadow = true; root.add(walk);

    // тактильная желтая плитка (после)
    const tactile = new THREE.Mesh(new THREE.BoxGeometry(36, 0.28, 0.56), stdMat("#c99d2a", 0.78));
    tactile.position.set(0, 0.14, -0.35); root.add(tactile);
    this.growables.push({ obj: tactile, sceneKey: key, start: 0.2, end: 0.65, mode: "opacity" });

    // алматинские дома вдоль магистрали (балконы + вывески + вертикальный бақ + шатыр бағы)
    root.add(this.makeAlmatyBlock({ x: -16, z: -18, w: 22, h: 15.5, d: 9.0, variant: "panel5warm", castShadow: true, balconies: true, shopfront: true, greenRoof: true, sceneKey: key }));
    root.add(this.makeAlmatyBlock({ x: 16, z: -18, w: 22, h: 24, d: 9.5, variant: "tower9sage", castShadow: true, balconies: true, shopfront: true }));
    root.add(this.makeAlmatyBlock({ x: -46, z: -18, w: 22, h: 16, d: 9.0, variant: "modern14", castShadow: false, shopfront: true }));
    root.add(this.makeAlmatyBlock({ x: 46, z: -18, w: 22, h: 15.5, d: 9.0, variant: "panel5", castShadow: false }));

    // настоящий алматинский уличный арык вдоль остановки с водой и решеткой
    const stArykBed = new THREE.Mesh(new THREE.BoxGeometry(120, 0.14, 0.96), stdMat("#8e8c84", 0.92));
    stArykBed.position.set(0, 0.18, -0.95); stArykBed.receiveShadow = true; root.add(stArykBed);
    const stArykWater = new THREE.Mesh(new THREE.PlaneGeometry(118, 0.7), stdMat("#1e9bc4", 0.1, 0.25, { transparent: true, opacity: 0.86 }));
    stArykWater.rotation.x = -Math.PI / 2; stArykWater.position.set(0, 0.26, -0.95); root.add(stArykWater);
    this.waterMeshes.push({ mesh: stArykWater, sceneKey: key, baseY: 0.26 });
    const grate = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.05, 1.02), stdMat("#3a3e3d", 0.55, 0.65));
    grate.position.set(0, 0.28, -0.95); root.add(grate);
    this.growables.push({ obj: stArykWater, sceneKey: key, start: 0.22, end: 0.65, mode: "opacity" });

    // до: старая ржавая остановка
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
    const oldBench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.48), stdMat("#6b5944", 0.92));
    oldBench.position.set(0, 0.46, -0.35); oldSh.add(oldBench);
    const oldBin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.72, 10), stdMat("#4e6a7c", 0.78, 0.32));
    oldBin.position.set(2.9, 0.36, -0.3); oldBin.castShadow = true; oldSh.add(oldBin);
    root.add(oldSh);
    this.fadeBefore.push({ obj: oldSh, sceneKey: key });

    // до (0%): старый уличный киоск, рекламный щит, грязные ямы вместо био-арыка и машины на бордюре
    root.add(this.makeOldKiosk(-7.6, -5.4, 0.08, key));
    const bill = new THREE.Group();
    bill.position.set(7.4, 0.24, -4.4);
    const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8), stdMat("#3a3e3d", 0.6, 0.5));
    bPole.position.y = 1.6; bill.add(bPole);
    const bBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 0.22), stdMat("#696c6a", 0.72));
    bBoard.position.y = 3.2; bBoard.castShadow = true; bill.add(bBoard);
    root.add(bill); this.fadeBefore.push({ obj: bill, sceneKey: key, mode: "scaleY" });
    root.add(this.makeDryGrassPatch(-8.4, -1.4, 5.8, 1.8, key));
    root.add(this.makeDryGrassPatch(8.4, -1.4, 5.8, 1.8, key));
    [[12.6, 0.4, 0.08], [-13.2, 0.4, -0.06]].forEach(([cx, cz, ry]) => {
      const car = this.placeModel(cx > 0 ? "sedan" : "suv", { x: cx, y: 0.12, z: cz, height: 1.48, ry });
      if (car) { root.add(car); this.fadeBefore.push({ obj: car, sceneKey: key }); }
    });

    // после: новая эко-остановка (точно по фото after_green_stop.jpg)
    const pav = new THREE.Group();
    pav.position.set(0, 0.26, -3.2);
    const steelMat = stdMat("#222725", 0.44, 0.58);
    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });
    const glassScreenMat = stdMat("#c2dce4", 0.08, 0.28, { transparent: true, opacity: 0.36, side: THREE.DoubleSide });

    // темный стальной каркас и живая моховая стена + 14 объемных 3D-кустиков
    const wallBack = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.75, 0.32), steelMat);
    wallBack.position.set(0, 1.38, -1.12); wallBack.castShadow = true; pav.add(wallBack);
    const livingPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.48), new THREE.MeshStandardMaterial({ map: this.tex.livingWall, roughness: 0.92 }));
    livingPanel.position.set(0, 1.38, -0.94); pav.add(livingPanel);
    for (let wi = 0; wi < 14; wi++) {
      const col = wi % 7;
      const row = Math.floor(wi / 7);
      const fk = (wi % 2 === 0) ? "fern" : "sorrel";
      const plant = this.placeModel(fk, {
        x: -2.75 + col * 0.92 + ((row % 2) * 0.14 - 0.07),
        y: 0.86 + row * 0.88,
        z: -0.90,
        height: 0.46,
        ry: wi * 1.15
      });
      if (plant) {
        plant.rotation.x = Math.PI * 0.42;
        pav.add(plant);
      }
    }

    // передние опоры + левый стеклянный ветрозащитный экран
    [[-3.52, 1.02], [3.52, 1.02]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.95, 0.14), steelMat);
      col.position.set(px, 1.48, pz); col.castShadow = true; pav.add(col);
    });
    const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.55, 2.1), glassScreenMat);
    leftGlass.position.set(-3.52, 1.42, -0.05); pav.add(leftGlass);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.15), steelMat);
    leftBar.position.set(-3.52, 2.72, -0.05); pav.add(leftBar);

    // толстый консольный козырек с теплой деревянной рейкой снизу + седум + 2 приподнятые солнечные панели под углом
    const roofGrp = new THREE.Group();
    roofGrp.position.set(0, 2.95, -0.02);
    const roofSteel = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 2.85), steelMat);
    roofSteel.castShadow = true; roofGrp.add(roofSteel);
    for (let si = 0; si < 9; si++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.24), oakMat);
      slat.position.set(0, -0.14, -1.16 + si * 0.29);
      roofGrp.add(slat);
    }
    const sedum = new THREE.Mesh(new THREE.BoxGeometry(7.25, 0.16, 2.45), new THREE.MeshStandardMaterial({ map: this.tex.sedum, roughness: 0.94 }));
    sedum.position.set(0, 0.18, 0); roofGrp.add(sedum);

    // две отдельные наклонные солнечные панели на алюминиевой раме (как на фото)
    const solarMat = new THREE.MeshStandardMaterial({ map: this.tex.solar, roughness: 0.20, metalness: 0.72 });
    const rackMat = stdMat("#5a6063", 0.42, 0.78);
    [-1.65, 1.65].forEach((sx) => {
      const spGrp = new THREE.Group();
      spGrp.position.set(sx, 0.56, -0.12);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.08, 1.38), rackMat);
      frame.rotation.x = 0.36; frame.castShadow = true; spGrp.add(frame);
      const cell = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.04, 1.26), solarMat);
      cell.position.y = 0.04; cell.rotation.x = 0.36; spGrp.add(cell);
      [-1.1, 1.1].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), rackMat);
        leg.position.set(lx, -0.22, -0.45); spGrp.add(leg);
      });
      roofGrp.add(spGrp);
    });
    pav.add(roofGrp);

    // подвесное табло маршрута "12 | ҚАЛҚАМАН → АБАЙ"
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.85, 0.48, 0.09),
      new THREE.MeshStandardMaterial({ map: this.tex.busSign, emissive: "#ffffff", emissiveMap: this.tex.busSign, emissiveIntensity: 0.20 })
    );
    signBoard.position.set(0, 2.52, 0.96); pav.add(signBoard);
    [-1.05, 1.05].forEach((hx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 6), steelMat);
      rod.position.set(hx, 2.82, 0.96); pav.add(rod);
    });

    pav.add(this.makeBench(-1.45, 0, -0.35, 0, key, 1.05));
    pav.add(this.makeBench(1.45, 0, -0.35, 0, key, 1.05));

    // 3-секционная смарт эко-урна с датчиком и QR Open Almaty рядом с остановкой
    root.add(this.makeEcoBinStation(4.85, 0.26, -3.1, 0, key));

    // мелкий туман под козырьком
    const mistGroup = new THREE.Group();
    const mistMat = new THREE.MeshBasicMaterial({ color: "#e6f2f6", transparent: true, opacity: 0.22 });
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.03, 6, 6), mistMat);
      p.position.set(-2.6 + i * 0.48, 2.48, 1.02);
      p.userData = { baseY: 2.58, speed: 0.35 + (i % 4) * 0.08, offset: i * 0.9 };
      mistGroup.add(p);
    }
    pav.add(mistGroup);
    this.mistGroup = mistGroup;

    root.add(pav);
    this.growables.push({ obj: pav, sceneKey: key, start: 0.08, end: 0.72, mode: "scaleY" });

    // черные металлические приствольные ограждения вокруг молодых деревьев по бокам остановки
    const addTreeGuard = (gx, gz) => {
      const gg = new THREE.Group();
      gg.position.set(gx, 0.26, gz);
      [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].forEach(([cx, cz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 6), steelMat);
        post.position.set(cx, 0.72, cz); post.castShadow = true; gg.add(post);
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.028, 6, 16), steelMat);
      ring.rotation.x = Math.PI / 2; ring.position.y = 1.38; gg.add(ring);
      root.add(gg);
      this.growables.push({ obj: gg, sceneKey: key, start: 0.22, end: 0.70, mode: "scaleY" });
    };
    addTreeGuard(-7.2, -3.2);
    addTreeGuard(7.2, -3.2);

    // клумбы/дождевые сады вдоль бордюра
    [-8.4, 8.4].forEach((bx) => {
      const swale = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 1.5), this.pbrMat("gravel", "#7a766e"));
      swale.position.set(bx, 0.14, -1.4); swale.receiveShadow = true; root.add(swale);
      this.growables.push({ obj: swale, sceneKey: key, start: 0.1, end: 0.55, mode: "scaleY" });
      root.add(this.makeFlora(bx - 1.6, 0.28, -1.4, 0.65, "fern", key, 0.4));
      root.add(this.makeFlora(bx, 0.28, -1.4, 0.58, "sorrel", key, 1.2));
      root.add(this.makeFlora(bx + 1.6, 0.28, -1.4, 0.62, "bush1", key, 2.0));
    });

    root.add(this.makeTree(-7.2, 0.26, -3.2, 5.6, "treeC1", key, 0.5));
    root.add(this.makeTree(-10.8, 0.26, -5.2, 5.4, "birch1", key, 1.7));
    root.add(this.makeTree(7.2, 0.26, -3.2, 5.6, "treeC2", key, 0.9));
    root.add(this.makeTree(10.8, 0.26, -5.0, 6.2, "pine1", key, 0.2));
    // дальние взрослые деревья вдоль проспекта — постоянные (бульвар не пустой при 0%)
    [-22, -32, -44, -56, 20, 30, 42, 54].forEach((bx, idx) => {
      root.add(this.makePermanentTree(bx, 0.24, -4.8, 6.2 + (idx % 3) * 0.8, ["treeC1", "birch2", "pine2"][idx % 3], key, idx * 0.6));
    });

    root.add(this.makeLamp(-5.4, 0.26, -1.9, 3.6, key));
    root.add(this.makeLamp(5.6, 0.26, -1.9, 3.6, key, Math.PI));

    const trafficLight = this.placeModel("trafficlight", { x: -4.2, y: 0.26, z: -0.2, height: 3.8, ry: Math.PI / 2 });
    if (trafficLight) root.add(trafficLight);

    // электробус и тачка на внешней полосе
    const bus = this.makeElectricBus();
    bus.position.set(-4, 0.08, 2.45);
    root.add(bus);
    this.movingBus = bus;

    // седан мимо проезжает
    const car = this.placeModel("sedan", { x: 6, y: 0.08, z: 6.2, height: 1.48, ry: -Math.PI / 2 });
    if (car) { root.add(car); this.movingCars.push(car); }

    return root;
  }

  // сцена 3: коридор уак / есентай
  buildCorridor() {
    const key = "corridor";
    const root = new THREE.Group();

    // сплошной город по берегам канала уак/есентай
    this.addAlmatyCityRing(root, "corridor");

    const cobMat = this.pbrMat("cobble", "#c7c0b4", { normalScale: 0.85 });
    const grassMat = this.pbrMat("grass", "#5b7d4e", { normalScale: 0.8 });
    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });

    [-16, 16].forEach((sx) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(22, 1.4, 200), stdMat("#9c9589", 0.94));
      bank.position.set(sx, 0.1, -40); bank.receiveShadow = true; root.add(bank);
    });

    // 200м бетонное русло, уходящее к алатау
    const bed = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.3, 200), this.pbrMat("gravel", "#8d8a84"));
    bed.position.set(0, -0.45, -40); bed.receiveShadow = true; root.add(bed);
    [-4.1, 4.1].forEach((sx) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.35, 198), stdMat("#9b9c98", 0.95, 0, { transparent: true, opacity: 0.96 }));
      slab.position.set(sx, 0.18, -40); slab.rotation.z = sx < 0 ? -0.55 : 0.55;
      root.add(slab);
      this.fadeBefore.push({ obj: slab, sceneKey: key, mode: "opacity" });
    });

    // до (0%): старые асфальтовые тротуары, сухая земля, ржавые барьеры, машины у берега и трубы стока
    [-1, 1].forEach((dir) => {
      const oldAsp = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 160), stdMat("#5a5b58", 0.95, 0, { transparent: true, opacity: 0.94 }));
      oldAsp.position.set(dir * 9.2, 0.85, -26); oldAsp.receiveShadow = true; root.add(oldAsp);
      this.fadeBefore.push({ obj: oldAsp, sceneKey: key, mode: "opacity" });
      const dryStrip = this.makeDryGrassPatch(dir * 6.8, -18, 2.5, 140, key);
      dryStrip.position.y = 0.84; root.add(dryStrip);
      // дренажные трубы в бетонном откосе
      [-18, 2].forEach((cz) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 10), stdMat("#63625d", 0.9));
        pipe.rotation.z = Math.PI / 2; pipe.position.set(dir * 3.25, 0.38, cz);
        root.add(pipe); this.fadeBefore.push({ obj: pipe, sceneKey: key });
      });
      // ржавая урна и старые трубчатые барьеры
      const rBin = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.78, 10), stdMat("#6d5e4e", 0.86, 0.3));
      rBin.position.set(dir * 8.4, 1.24, dir < 0 ? 3.2 : -8.5);
      root.add(rBin); this.fadeBefore.push({ obj: rBin, sceneKey: key });
      // постоянные деревья у фасадов домов (район не лысый при 0%)
      [-48, -36, -24, -12, 0, 12].forEach((tz, ti) => {
        root.add(this.makePermanentTree(dir * 16.5, 0.8, tz, 6.2 + (ti % 3) * 0.7, ti % 2 === 0 ? "treeC1" : "birch1", key, tz * 0.3));
      });
    });
    [[-11.2, 6.5, 0.05], [-11.2, 1.2, -0.04], [11.2, 8.2, Math.PI], [11.2, -5.2, Math.PI - 0.06]].forEach(([cx, cz, ry], ci) => {
      const car = this.placeModel(ci % 2 === 0 ? "sedan" : "suv", { x: cx, y: 0.82, z: cz, height: 1.48, ry });
      if (car) { root.add(car); this.fadeBefore.push({ obj: car, sceneKey: key }); }
    });

    const riverMat = stdMat("#3a6e74", 0.14, 0.22, { transparent: true, opacity: 0.90, emissive: "#153035", emissiveIntensity: 0.12 });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 198, 12, 32), riverMat);
    river.rotation.x = -Math.PI / 2; river.position.set(0, -0.10, -40); root.add(river);
    this.waterMeshes.push({ mesh: river, sceneKey: key, baseY: -0.10 });

    // 4 бетонно-каменных каскадных порога реки Есентай с белой пеной
    const foamMat = stdMat("#edf4f6", 0.55, 0.04, { transparent: true, opacity: 0.80 });
    [-24, -10, 4, 18].forEach((wz) => {
      const weir = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.40, 0.92), stdMat("#7f7b72", 0.92));
      weir.position.set(0, -0.02, wz); weir.receiveShadow = true; root.add(weir);
      const foam = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 1.45), foamMat);
      foam.position.set(0, 0.05, wz + 0.95); root.add(foam);
      this.growables.push({ obj: foam, sceneKey: key, start: 0.16, end: 0.56, mode: "opacity" });
      [-2.1, -0.8, 0.6, 2.0].forEach((bx) => {
        const rk = this.makeFlora(bx, -0.04, wz + 0.55, 0.48, bx < 0 ? "rockQ1" : "rockQ2", key, wz + bx, 0.18);
        root.add(rk);
      });
    });

    // дальний автомобильный мост через канал с перилами
    const roadBridge = new THREE.Mesh(new THREE.BoxGeometry(82, 0.85, 10), this.pbrMat("asphalt", "#3d4042"));
    roadBridge.position.set(0, 1.85, -36); roadBridge.castShadow = true; root.add(roadBridge);

    // жилые кварталы отодвинуты дальше от набережной, чтобы не заслонять коридор Есентай
    root.add(this.makeAlmatyBlock({ x: -28, z: -20, w: 14, h: 15, d: 18, variant: "panel5warm", castShadow: true, balconies: true }));
    root.add(this.makeAlmatyBlock({ x: 28, z: -20, w: 14, h: 21, d: 18, variant: "tower9sage", castShadow: true, balconies: true }));

    // смарт эко-урны на набережной
    root.add(this.makeEcoBinStation(-8.5, 0.87, 3.2, Math.PI / 2, key));
    root.add(this.makeEcoBinStation(8.5, 0.87, -8.5, -Math.PI / 2, key));

    const ironMat = stdMat("#222624", 0.48, 0.68);
    const buffStoneMat = this.pbrMat("cobble", "#b7ab94", { normalScale: 0.95 });
    [-1, 1].forEach((dir) => {
      // 4-ступенчатая теплая каменная терраса с живой травой (точно как на after_green_corridor.jpg)
      [0, 1, 2, 3].forEach((step) => {
        const riser = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.46, 160),
          buffStoneMat
        );
        riser.position.set(dir * (2.82 + step * 0.82), -0.02 + step * 0.28, -26);
        riser.receiveShadow = true; riser.castShadow = true;
        root.add(riser);
        this.growables.push({ obj: riser, sceneKey: key, start: 0.06 + step * 0.05, end: 0.50 + step * 0.07, mode: "scaleY" });
        const tread = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.34, 160),
          stdMat("#597a48", 0.94)
        );
        tread.position.set(dir * (3.24 + step * 0.82), -0.04 + step * 0.28, -26);
        tread.receiveShadow = true;
        root.add(tread);
        this.growables.push({ obj: tread, sceneKey: key, start: 0.08 + step * 0.05, end: 0.54 + step * 0.07, mode: "scaleY" });
      });

      const bankGrass = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.10, 165), stdMat("#5b7b4b", 0.94));
      bankGrass.position.set(dir * 16, 0.80, -26); bankGrass.receiveShadow = true; root.add(bankGrass);
      this.growables.push({ obj: bankGrass, sceneKey: key, start: 0.06, end: 0.48, mode: "opacity" });

      const bike = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 160), stdMat("#4c7462", 0.80));
      bike.position.set(dir * 6.55, 0.87, -26); bike.receiveShadow = true; root.add(bike);
      this.growables.push({ obj: bike, sceneKey: key, start: 0.14, end: 0.58, mode: "opacity" });

      const prom = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 160), cobMat);
      prom.position.set(dir * 9.2, 0.87, -26); prom.receiveShadow = true; root.add(prom);
      this.growables.push({ obj: prom, sceneKey: key, start: 0.12, end: 0.52, mode: "opacity" });

      // камни, травы и папоротники на террасах берега
      for (let z = -30; z <= 22; z += 4.0) {
        const fk = (Math.abs(Math.round(z)) % 3 === 0) ? "fern" : (Math.abs(Math.round(z)) % 2 === 0 ? "bush2" : "sorrel");
        root.add(this.makeFlora(dir * (3.24 + (Math.abs(Math.round(z)) % 3) * 0.82), 0.24 + (Math.abs(Math.round(z)) % 3) * 0.26, z, 0.62, fk, key, z, 0.2));
        root.add(this.makeFlora(dir * 2.82, -0.02, z + 1.2, 0.46, Math.round(z) % 2 === 0 ? "rockQ1" : "rockQ2", key, z, 0.15));
      }

      // деревья вдоль всей набережной
      for (let z = -56; z <= 24; z += 7.5) {
        const vk = Math.abs(Math.round(z)) % 2 === 0 ? "pine2" : (z < 0 ? "birch1" : "treeC2");
        root.add(this.makeTree(dir * 12.2, 0.84, z, 5.8 + (Math.abs(z) % 3) * 0.7, vk, key, z * 0.4));
      }

      root.add(this.makeBench(dir * 8.15, 0.88, -3.5, dir > 0 ? -Math.PI / 2 : Math.PI / 2, key));
      [-10, 4.5].forEach((lz) => {
        root.add(this.makeLamp(dir * 7.45, 0.88, lz, 3.5, key, dir > 0 ? Math.PI : 0));
      });
    });

    // арочный стальной пешеходный мост с каменными опорами (точно по фото after_green_corridor.jpg)
    const bridge = new THREE.Group();
    const railMat = stdMat("#222825", 0.42, 0.62);
    // каменные опоры-устои на обоих берегах
    [-5.85, 5.85].forEach((ax) => {
      const abut = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 3.65), buffStoneMat);
      abut.position.set(ax, 0.48, 0); abut.castShadow = true; abut.receiveShadow = true; bridge.add(abut);
    });
    const archDeckPts = [], railPtsL = [], railPtsR = [], girderPtsL = [], girderPtsR = [];
    for (let i = -12; i <= 12; i++) {
      const t = i / 12;
      const x = t * 5.85;
      const y = 1.05 + Math.cos(t * (Math.PI / 2)) * 0.92;
      archDeckPts.push(new THREE.Vector3(x, y, 0));
      girderPtsL.push(new THREE.Vector3(x, y - 0.14, -1.46));
      girderPtsR.push(new THREE.Vector3(x, y - 0.14, 1.46));
      railPtsL.push(new THREE.Vector3(x, y + 0.96, -1.46));
      railPtsR.push(new THREE.Vector3(x, y + 0.96, 1.46));
      if (i % 2 === 0) {
        [-1.46, 1.46].forEach((rz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.98, 0.055), railMat);
          post.position.set(x, y + 0.48, rz); post.castShadow = true; bridge.add(post);
        });
      }
      if (i < 12) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 2.86), oakMat);
        plank.position.set(x + 0.24, y, 0); plank.castShadow = true; plank.receiveShadow = true; bridge.add(plank);
      }
    }
    [girderPtsL, girderPtsR].forEach((pts) => {
      const girder = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.11, 8, false), railMat);
      girder.castShadow = true; bridge.add(girder);
    });
    [railPtsL, railPtsR].forEach((pts) => {
      const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.045, 8, false), railMat);
      rail.castShadow = true; bridge.add(rail);
    });
    root.add(bridge);
    this.growables.push({ obj: bridge, sceneKey: key, start: 0.25, end: 0.78, mode: "scaleY" });

    return root;
  }

  // сцена 4: «4 маусым» эко-орталығы (биокупол + крыша-сад + зимняя теплица + резервуар)
  buildEcoHub() {
    const key = "ecohub";
    const root = new THREE.Group();

    this.addAlmatyCityRing(root, "pocket");

    const cobMat = this.pbrMat("cobble", "#cac4b8", { normalScale: 0.85 });
    const oakMat = this.pbrMat("oak", "#a7825a", { normalScale: 0.7 });
    const steelMat = stdMat("#222825", 0.42, 0.62);
    const stoneMat = stdMat("#b9b5ab", 0.88, 0.04);

    // основание квартала 42×32 м + улица спереди
    const bare = new THREE.Mesh(new THREE.BoxGeometry(44, 0.1, 34), new THREE.MeshStandardMaterial({ map: this.tex.barren, roughness: 0.96 }));
    bare.position.set(1.5, 0.0, 1.5); bare.receiveShadow = true; root.add(bare);

    // постоянное городское окружение (дома, тротуар, бордюр и взрослые деревья — видны и в 0%, и в 100%)
    const stRoad = new THREE.Mesh(new THREE.BoxGeometry(180, 0.08, 10.5), this.pbrMat("asphalt", "#3d4042", { normalScale: 0.7 }));
    stRoad.position.set(0, -0.01, 22.8); stRoad.receiveShadow = true; root.add(stRoad);
    for (let dx = -84; dx <= 84; dx += 6) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.15), stdMat("#eceae2", 0.85));
      dash.position.set(dx, 0.04, 22.8); root.add(dash);
    }
    const ecoWalk = new THREE.Mesh(new THREE.BoxGeometry(180, 0.16, 2.8), stdMat("#b9b3a7", 0.92));
    ecoWalk.position.set(0, 0.02, 16.8); ecoWalk.receiveShadow = true; root.add(ecoWalk);
    const ecoCurb = new THREE.Mesh(new THREE.BoxGeometry(180, 0.2, 0.22), stdMat("#8d887e", 0.9));
    ecoCurb.position.set(0, 0.06, 18.2); root.add(ecoCurb);

    // соседние алматинские дома слева и сзади (квартал не висит в пустоте!)
    root.add(this.makeAlmatyBlock({ x: -26, z: -8, w: 13, h: 15, d: 14, variant: "panel5", castShadow: true, balconies: true }));
    root.add(this.makeAlmatyBlock({ x: -4, z: -26, w: 22, h: 18, d: 9.5, variant: "tower9sage", castShadow: true, balconies: true }));
    [[-34, 15.6, 6.2, "treeC1"], [-22, 15.6, 5.8, "birch1"], [24, 15.6, 6.4, "pine1"],
     [34, 15.6, 6.0, "treeC2"], [-20, -21, 6.6, "pine2"], [22, -21, 6.3, "birch2"]].forEach(([tx, tz, th, tv], i) => {
      root.add(this.makePermanentTree(tx, 0.06, tz, th, tv, key, i * 0.9));
    });

    // до (fadeBefore): плотная реальная алматинская застройка ДО реконструкции
    // 1) Старая 1-этажная бежевая пристройка-котельная / ТП на месте будущего биокупола (как в before_dome.jpg)
    const oldAnnex = new THREE.Group();
    oldAnnex.position.set(-5.2, 0.05, -4.6);
    const axBody = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.1, 7.2), stdMat("#c9beab", 0.94));
    axBody.position.y = 2.05; axBody.castShadow = true; axBody.receiveShadow = true; oldAnnex.add(axBody);
    const axRoof = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.34, 7.6), stdMat("#4e4d49", 0.95));
    axRoof.position.y = 4.22; axRoof.castShadow = true; oldAnnex.add(axRoof);
    const axDoor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 0.14), stdMat("#4d5355", 0.72, 0.35));
    axDoor.position.set(-2.4, 1.35, 3.62); oldAnnex.add(axDoor);
    const axWin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.15, 0.12), stdMat("#3a4b52", 0.3, 0.45));
    axWin.position.set(2.4, 2.55, 3.62); oldAnnex.add(axWin);
    [[-3.6, -1.2], [2.2, 0.8]].forEach(([vx, vz]) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.72, 0.95), stdMat("#8f918d", 0.8, 0.3));
      vent.position.set(vx, 4.72, vz); oldAnnex.add(vent);
    });
    root.add(oldAnnex);
    this.fadeBefore.push({ obj: oldAnnex, sceneKey: key, mode: "scaleY" });

    // бетонный забор ПО-2 вдоль старой парковки
    if (!this.tex.fencePO2) this.tex.fencePO2 = makeFenceTex();
    const fenceMat = stdMat("#ffffff", 0.94, 0.02, { map: this.tex.fencePO2 });
    const oldFenceGrp = new THREE.Group();
    oldFenceGrp.position.set(-5.2, 0.04, -10.8);
    const oldFence = new THREE.Mesh(new THREE.BoxGeometry(16, 2.1, 0.22), fenceMat);
    oldFence.position.y = 1.05; oldFence.castShadow = true; oldFenceGrp.add(oldFence);
    root.add(oldFenceGrp); this.fadeBefore.push({ obj: oldFenceGrp, sceneKey: key, mode: "scaleY" });

    // 2) Асфальтовая парковка с разметкой, шлагбаумом и 5 машинами перед пристройкой
    root.add(this.makeParkingLotMarkings(-5.2, 2.8, 15.6, 5.4, 5, 0, key));
    [
      ["sedan", -11.4, 2.8, 0.02],
      ["suv",    -8.3, 2.8, -0.02],
      ["taxi",   -5.2, 2.8, 0.01],
      ["sedan",  -2.1, 2.8, -0.03],
      ["suv",     1.0, 2.8, 0.02]
    ].forEach(([ck, x, z, ry]) => {
      const car = this.placeModel(ck, { x, y: 0.08, z, height: 1.48, ry });
      if (car) { root.add(car); this.fadeBefore.push({ obj: car, sceneKey: key }); }
    });
    // шлагбаум на въезде
    const barrier = new THREE.Group();
    barrier.position.set(2.9, 0.05, 5.4);
    const bBox = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.05, 0.35), stdMat("#c9892a", 0.72));
    bBox.position.y = 0.52; barrier.add(bBox);
    const bArm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.08), stdMat("#eceae2", 0.6));
    bArm.position.set(-1.6, 0.92, 0); barrier.add(bArm);
    root.add(barrier); this.fadeBefore.push({ obj: barrier, sceneKey: key });

    // 3) На месте будущей зимней теплицы — ряд из 3 металлических гаражей + переполненная мусорка
    root.add(this.makeMetalGarage(6.8, 6.2, 0, key, "#7c827e"));
    root.add(this.makeMetalGarage(10.5, 6.2, 0, key, "#8a8072"));
    root.add(this.makeMetalGarage(14.2, 6.2, 0, key, "#6f7775"));
    root.add(this.makeOldDumpster(17.8, 8.2, -0.2, key));

    // 4) На месте будущего террасного резервуара — сухая бурая земля, лужа и треснувший асфальт (как в before_reservoir.jpg)
    root.add(this.makeDryGrassPatch(-5.2, 9.8, 14.8, 7.6, key));
    const oldResWalk = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.05, 2.0), stdMat("#5a5b58", 0.95, 0, { transparent: true, opacity: 0.92 }));
    oldResWalk.position.set(-5.2, 0.06, 14.3); root.add(oldResWalk);
    this.fadeBefore.push({ obj: oldResWalk, sceneKey: key, mode: "opacity" });
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.7, 16), stdMat("#6b7c82", 0.18, 0.25, { transparent: true, opacity: 0.72 }));
    puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.5, 0.75, 1); puddle.position.set(-6.4, 0.072, 10.6);
    root.add(puddle); this.fadeBefore.push({ obj: puddle, sceneKey: key, mode: "opacity" });

    // после: единое мощеное эко-пространство
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(40, 0.14, 30), cobMat);
    plaza.position.set(1.5, 0.07, 1.5); plaza.receiveShadow = true; root.add(plaza);
    this.growables.push({ obj: plaza, sceneKey: key, start: 0.02, end: 0.42, mode: "opacity" });

    // A) Алматинский 5-этажный дом с садом на крыше (x=11.5, z=-4.5)
    root.add(this.makeAlmatyBlock({
      x: 11.5, z: -4.5, w: 13.5, h: 11.2, d: 9.5,
      variant: "panel5warm", castShadow: true, balconies: true, shopfront: true,
      greenRoof: true, sceneKey: key
    }));
    // вертикальный живой фасад на торце дома к куполу
    root.add(this.makeLivingWallPanel(6.2, 8.6, 4.62, 5.8, -4.5, -Math.PI / 2, key));

    // B) Тороидальный стеклянный биокупол с вогнутой воронкой (настоящая геометрия Jewel Changi)
    const domeGrp = new THREE.Group();
    domeGrp.position.set(-5.2, 0.14, -3.2);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(9.45, 9.75, 0.30, 44), stoneMat);
    plinth.position.y = 0.15; plinth.receiveShadow = true; domeGrp.add(plinth);
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.20, 12, 48), steelMat);
    rimRing.rotation.x = Math.PI / 2; rimRing.position.y = 0.30; domeGrp.add(rimRing);

    // основание почвы и центральный водопадный бассейн
    const baseGrass = new THREE.Mesh(new THREE.CylinderGeometry(8.95, 9.0, 0.32, 40), stdMat("#4e7045", 0.94));
    baseGrass.position.y = 0.42; baseGrass.receiveShadow = true; domeGrp.add(baseGrass);
    const poolWall = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 0.62, 32), stoneMat);
    poolWall.position.y = 0.85; domeGrp.add(poolWall);
    const poolWater = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.10, 32), stdMat("#3a7684", 0.10, 0.28, { transparent: true, opacity: 0.90 }));
    poolWater.position.y = 1.15; domeGrp.add(poolWater);
    this.waterMeshes.push({ mesh: poolWater, sceneKey: key, baseY: 1.15 });

    // 2 концентрические пешеходные галереи с деревянным настилом и перилами (как внутри Jewel Changi)
    [
      { rIn: 7.05, rOut: 7.95, y: 1.95 },
      { rIn: 5.05, rOut: 5.85, y: 3.30 }
    ].forEach((lvl) => {
      const deckGeo = new THREE.RingGeometry(lvl.rIn, lvl.rOut, 40);
      const deck = new THREE.Mesh(deckGeo, stdMat("#a98863", 0.80, 0.05, { side: THREE.DoubleSide }));
      deck.rotation.x = -Math.PI / 2; deck.position.y = lvl.y; deck.receiveShadow = true; domeGrp.add(deck);
      const slabEdge = new THREE.Mesh(new THREE.TorusGeometry(lvl.rIn, 0.06, 6, 40), stoneMat);
      slabEdge.rotation.x = Math.PI / 2; slabEdge.position.y = lvl.y; domeGrp.add(slabEdge);
      const handRail = new THREE.Mesh(new THREE.TorusGeometry(lvl.rIn + 0.04, 0.04, 6, 40), steelMat);
      handRail.rotation.x = Math.PI / 2; handRail.position.y = lvl.y + 0.72; domeGrp.add(handRail);
      for (let pi = 0; pi < 16; pi++) {
        const a = (pi / 16) * Math.PI * 2;
        const bal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), steelMat);
        bal.position.set(Math.cos(a) * (lvl.rIn + 0.04), lvl.y + 0.36, Math.sin(a) * (lvl.rIn + 0.04));
        domeGrp.add(bal);
      }
    });

    // внутренние деревья и папоротники (высота строго ниже свода купола!)
    [
      [-3.8, -2.5, 3.6, "pine1", 0.3], [3.9, -2.4, 3.5, "treeC1", 1.2],
      [-3.6, 2.7, 3.4, "birch1", 2.0], [3.7, 2.5, 3.5, "treeC2", 0.7],
      [0.0, -4.4, 3.7, "treeC3", 1.8], [-5.8, 0.2, 3.0, "birch2", 0.5],
      [5.7, 0.4, 3.1, "pine2", 2.2], [-0.4, 4.2, 3.0, "treeC1", 2.5]
    ].forEach(([tx, tz, th, tk, ry]) => {
      const tr = this.placeModel(tk, { x: tx, y: 0.58, z: tz, height: th, ry });
      if (tr) domeGrp.add(tr);
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 3.25 + (i % 3) * 0.55;
      const fk = i % 3 === 0 ? "fern" : (i % 3 === 1 ? "bush1" : "sorrel");
      const fl = this.placeModel(fk, { x: Math.cos(a) * r, y: 0.58, z: Math.sin(a) * r, height: 0.88, ry: a });
      if (fl) domeGrp.add(fl);
    }

    // гладкий профиль тороида: широкая внешняя подушка → вогнутый центральный окулус-воронка
    const toroidProfile = [
      [9.20, 0.30], [9.05, 1.55], [8.68, 2.95], [8.05, 4.25],
      [7.18, 5.42], [6.15, 6.38], [5.00, 6.95], [3.85, 7.05],
      [2.85, 6.72], [2.15, 6.10], [1.72, 5.42], [1.48, 4.78]
    ];
    const sampleToroid = (t) => {
      const idx = t * (toroidProfile.length - 1);
      const i0 = Math.floor(idx);
      const i1 = Math.min(toroidProfile.length - 1, i0 + 1);
      const f = idx - i0;
      const r = toroidProfile[i0][0] + (toroidProfile[i1][0] - toroidProfile[i0][0]) * f;
      const y = toroidProfile[i0][1] + (toroidProfile[i1][1] - toroidProfile[i0][1]) * f;
      return [r, y];
    };
    const lathePts = toroidProfile.map(([r, y]) => new THREE.Vector2(r, y));
    const domeGeo = new THREE.LatheGeometry(lathePts, 40);
    const domeGlassMat = stdMat("#cfe4ea", 0.08, 0.32, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    const domeGlass = new THREE.Mesh(domeGeo, domeGlassMat);
    domeGrp.add(domeGlass);

    // настоящая диагональная стальная сетка (diagrid) по обеим спиралям
    const gridMat = stdMat("#2b3230", 0.38, 0.72);
    const helices = 18;
    for (let i = 0; i < helices; i++) {
      const baseTheta = (i / helices) * Math.PI * 2;
      [-1, 1].forEach((dir) => {
        const pts = [];
        for (let s = 0; s <= 12; s++) {
          const t = s / 12;
          const [r, y] = sampleToroid(t);
          const ang = baseTheta + dir * t * 0.92;
          pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
        }
        const strut = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.048, 5, false), gridMat);
        strut.castShadow = true;
        domeGrp.add(strut);
      });
    }
    // горизонтальные кольца жесткости + яркий обод воронки окулуса
    [0.24, 0.48, 0.72, 1.0].forEach((t, idx) => {
      const [r, y] = sampleToroid(t);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, idx === 3 ? 0.14 : 0.055, 8, 44), idx === 3 ? steelMat : gridMat);
      ring.rotation.x = Math.PI / 2; ring.position.y = y; domeGrp.add(ring);
    });

    // изящный стеклянный входной вестибюль (без тяжелого черного короба)
    const vestFrame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.55, 1.15), stdMat("#c2dce4", 0.08, 0.3, { transparent: true, opacity: 0.42 }));
    vestFrame.position.set(0, 1.56, 8.95); domeGrp.add(vestFrame);
    const vestTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.45), steelMat);
    vestTop.position.set(0, 2.86, 8.95); vestTop.castShadow = true; domeGrp.add(vestTop);
    [-1.78, 0, 1.78].forEach((vx) => {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.6, 1.18), steelMat);
      mul.position.set(vx, 1.56, 8.95); domeGrp.add(mul);
    });

    // анимированный водопад Rain Vortex прямо из вогнутого окулуса (y=4.78 → бассейн y=1.15)
    const vortexGroup = new THREE.Group();
    const coreStream = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 0.68, 3.63, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: "#b9e3f0", transparent: true, opacity: 0.56, side: THREE.DoubleSide, depthWrite: false })
    );
    coreStream.position.y = 2.96; vortexGroup.add(coreStream);
    const ringMat = new THREE.MeshBasicMaterial({ color: "#e8f6fa", transparent: true, opacity: 0.62, depthWrite: false });
    for (let i = 0; i < 10; i++) {
      const vr = new THREE.Mesh(new THREE.TorusGeometry(0.88 + (i % 2) * 0.14, 0.055, 6, 22), ringMat);
      vr.rotation.x = Math.PI / 2;
      vr.position.y = 4.72 - i * 0.35;
      vr.userData = { speed: 1.45 + (i % 3) * 0.22, offset: i * 0.1, topY: 4.72, fallH: 3.50 };
      vortexGroup.add(vr);
    }
    domeGrp.add(vortexGroup);
    this.vortexGroup = vortexGroup;

    // теплая вечерняя подсветка внутри биокупола
    const domeGlowMat = new THREE.MeshStandardMaterial({ color: "#fff1cf", emissive: "#ffb357", emissiveIntensity: 0, roughness: 0.3 });
    [2.02, 3.32].forEach((gy, gi) => {
      const gr = new THREE.Mesh(new THREE.TorusGeometry(gi === 0 ? 7.08 : 5.08, 0.06, 6, 36), domeGlowMat);
      gr.rotation.x = Math.PI / 2; gr.position.y = gy; domeGrp.add(gr);
    });
    const domeLight = new THREE.PointLight("#ffd085", 0, 22, 1.4);
    domeLight.position.set(0, 4.1, 0); domeGrp.add(domeLight);
    this.lamps.push({ bulbMat: domeGlowMat, light: domeLight, sceneKey: key });

    root.add(domeGrp);
    this.growables.push({ obj: domeGrp, sceneKey: key, start: 0.10, end: 0.72, mode: "scaleY" });

    // C) Городская зимняя теплица (архитектурный цоколь, ригели, двустворчатая дверь, фрамуга на коньке)
    const gh = new THREE.Group();
    gh.position.set(11.0, 0.14, 6.8);
    const gw = 10.0, gd = 6.4, wallH = 2.65, peakH = 4.45;

    const ghBase = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.52, gd), stoneMat);
    ghBase.position.y = 0.26; ghBase.castShadow = true; ghBase.receiveShadow = true; gh.add(ghBase);

    const ghGlassMat = stdMat("#d8ecf2", 0.08, 0.28, { transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
    const ghWalls = new THREE.Mesh(new THREE.BoxGeometry(gw - 0.12, wallH - 0.52, gd - 0.12), ghGlassMat);
    ghWalls.position.y = 0.52 + (wallH - 0.52) / 2; gh.add(ghWalls);

    // двускатная стеклянная крыша + коньковая фрамуга проветривания
    const slopeLen = Math.hypot(gd / 2 + 0.1, peakH - wallH);
    const slopeAng = Math.atan2(peakH - wallH, gd / 2);
    [-1, 1].forEach((side) => {
      const rp = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.08, 0.05, slopeLen), ghGlassMat);
      rp.position.set(0, wallH + (peakH - wallH) / 2, side * (gd / 4));
      rp.rotation.x = side * slopeAng;
      gh.add(rp);
    });
    const ridgeVent = new THREE.Mesh(new THREE.BoxGeometry(gw - 1.2, 0.28, 0.65), stdMat("#2c3330", 0.45, 0.6));
    ridgeVent.position.y = peakH + 0.10; gh.add(ridgeVent);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.2, 0.12, 0.12), steelMat);
    ridge.position.y = peakH; gh.add(ridge);

    // горизонтальный ригель и частые стальные стойки
    [-gd / 2, gd / 2].forEach((bz) => {
      const transom = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.06, 0.08, 0.09), steelMat);
      transom.position.set(0, 1.56, bz); gh.add(transom);
    });
    for (let i = -3; i <= 3; i++) {
      const bx = i * (gw / 6.3);
      [-gd / 2, gd / 2].forEach((bz) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.09, wallH, 0.09), steelMat);
        col.position.set(bx, wallH / 2, bz); col.castShadow = true; gh.add(col);
      });
      [-1, 1].forEach((side) => {
        const raf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, slopeLen), steelMat);
        raf.position.set(bx, wallH + (peakH - wallH) / 2, side * (gd / 4));
        raf.rotation.x = side * slopeAng; gh.add(raf);
      });
    }
    // двустворчатая стеклянная дверь на левом торце к площади
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 1.65), steelMat);
    doorFrame.position.set(-gw / 2 - 0.04, 1.15, 0); gh.add(doorFrame);
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.02, 1.42), stdMat("#c2dce4", 0.08, 0.35, { transparent: true, opacity: 0.45 }));
    doorGlass.position.set(-gw / 2 - 0.04, 1.12, 0); gh.add(doorGlass);
    const doorMid = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 0.07), steelMat);
    doorMid.position.set(-gw / 2 - 0.04, 1.12, 0); gh.add(doorMid);

    // 3 пышные деревянные грядки-столы внутри теплицы
    [-1.75, 0, 1.75].forEach((bz, bi) => {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(gw - 1.9, 0.56, 1.08), oakMat);
      bed.position.set(0.25, 0.80, bz); bed.castShadow = true; gh.add(bed);
      for (let rx = -2.9; rx <= 3.5; rx += 1.06) {
        const pk = (bi + Math.round(rx + 3)) % 3 === 0 ? "fern" : ((bi + Math.round(rx + 3)) % 3 === 1 ? "sorrel" : "bush1");
        const pl = this.placeModel(pk, { x: rx, y: 1.06, z: bz, height: 0.72, ry: rx + bi });
        if (pl) gh.add(pl);
      }
    });
    // тонкий фитосвет LED на вечернем режиме
    const ghBulbMat = new THREE.MeshStandardMaterial({ color: "#fff4d9", emissive: "#ffd596", emissiveIntensity: 0, roughness: 0.3 });
    [-1.5, 1.5].forEach((lz) => {
      const ledBar = new THREE.Mesh(new THREE.BoxGeometry(gw - 2.0, 0.06, 0.14), ghBulbMat);
      ledBar.position.set(0, 3.22, lz * 0.45); gh.add(ledBar);
    });
    const ghLight = new THREE.PointLight("#ffe0a8", 0, 16, 1.5);
    ghLight.position.set(0, 2.9, 0); gh.add(ghLight);
    this.lamps.push({ bulbMat: ghBulbMat, light: ghLight, sceneKey: key });

    root.add(gh);
    this.growables.push({ obj: gh, sceneKey: key, start: 0.16, end: 0.76, mode: "scaleY" });

    // D) Ступенчатый гранитный бассейн-резервуар (точно как на after_reservoir.jpg / Benthemplein)
    const res = new THREE.Group();
    res.position.set(-5.2, 0.14, 9.8);
    const rw = 14.4, rd = 6.8;
    const graniteLight = stdMat("#cbc8c0", 0.84, 0.05);
    const graniteMid   = stdMat("#bdbab2", 0.86, 0.05);
    const graniteDark  = stdMat("#a4a198", 0.88, 0.05);

    const addRectFrame = (outerW, outerD, thick, h, yCenter, mat) => {
      const north = new THREE.Mesh(new THREE.BoxGeometry(outerW, h, thick), mat);
      north.position.set(0, yCenter, -outerD / 2 + thick / 2);
      north.castShadow = true; north.receiveShadow = true; res.add(north);
      const south = new THREE.Mesh(new THREE.BoxGeometry(outerW, h, thick), mat);
      south.position.set(0, yCenter, outerD / 2 - thick / 2);
      south.castShadow = true; south.receiveShadow = true; res.add(south);
      const innerD = outerD - thick * 2;
      const west = new THREE.Mesh(new THREE.BoxGeometry(thick, h, innerD), mat);
      west.position.set(-outerW / 2 + thick / 2, yCenter, 0);
      west.castShadow = true; west.receiveShadow = true; res.add(west);
      const east = new THREE.Mesh(new THREE.BoxGeometry(thick, h, innerD), mat);
      east.position.set(outerW / 2 - thick / 2, yCenter, 0);
      east.castShadow = true; east.receiveShadow = true; res.add(east);
    };

    // 3 чистых светло-серых гранитных уступа
    addRectFrame(rw + 0.8, rd + 0.8, 0.62, 0.54, 0.27, graniteLight);
    addRectFrame(rw - 0.44, rd - 0.44, 0.58, 0.38, 0.19, graniteMid);
    addRectFrame(rw - 1.58, rd - 1.58, 0.56, 0.24, 0.12, graniteDark);

    // темное галечное дно и естественная приглушенная дождевая вода (без яркого «бассейна»)
    const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(rw - 2.6, 0.06, rd - 2.6), stdMat("#3a4447", 0.85));
    basinFloor.position.y = 0.05; basinFloor.receiveShadow = true; res.add(basinFloor);
    const waterMat = stdMat("#486971", 0.08, 0.38, { transparent: true, opacity: 0.86 });
    const basinWater = new THREE.Mesh(new THREE.PlaneGeometry(rw - 2.65, rd - 2.65), waterMat);
    basinWater.rotation.x = -Math.PI / 2; basinWater.position.y = 0.21; res.add(basinWater);
    this.waterMeshes.push({ mesh: basinWater, sceneKey: key, baseY: 0.21 });

    // 4 теплые дубовые лавки-настила вдоль обоих верхних гранитных бортов (как на фото Республики)
    [[-3.2, -rd / 2 - 0.08], [3.2, -rd / 2 - 0.08], [-3.2, rd / 2 + 0.08], [3.2, rd / 2 + 0.08]].forEach(([bx, bz]) => {
      const edgeSeat = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.58), oakMat);
      edgeSeat.position.set(bx, 0.59, bz); edgeSeat.castShadow = true; res.add(edgeSeat);
    });
    // линейный стальной ливневой лоток вдоль дорожки
    const linGrate = new THREE.Mesh(new THREE.BoxGeometry(rw + 1.2, 0.04, 0.34), steelMat);
    linGrate.position.set(0, 0.04, rd / 2 + 0.64); res.add(linGrate);

    // торцевые гранитные клумбы со злаками
    [-rw / 2 - 0.95, rw / 2 + 0.95].forEach((px, pi) => {
      const pBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.44, 3.6), graniteLight);
      pBox.position.set(px, 0.22, 0); pBox.castShadow = true; pBox.receiveShadow = true; res.add(pBox);
      [-1.1, 0, 1.1].forEach((pz, zi) => {
        const gFl = this.placeModel(zi % 2 === 0 ? "sorrel" : "fern", { x: px, y: 0.44, z: pz, height: 0.68, ry: pi + zi });
        if (gFl) res.add(gFl);
      });
    });

    // компактный стеклянный боковой индикатор уровня воды справа (связан с трубой к теплице)
    const gW = 3.2, gH = 0.88;
    const gBack = new THREE.Mesh(new THREE.BoxGeometry(gW, gH, 0.48), steelMat);
    gBack.position.set(rw / 2 + 1.8, 0.44, -2.0); gBack.castShadow = true; res.add(gBack);
    const gWater = new THREE.Mesh(new THREE.BoxGeometry(gW - 0.22, gH * 0.72, 0.52), stdMat("#3b6d7c", 0.12, 0.3, { transparent: true, opacity: 0.88 }));
    gWater.position.set(rw / 2 + 1.8, 0.36, -2.0); res.add(gWater);
    const gGlass = new THREE.Mesh(new THREE.BoxGeometry(gW - 0.12, gH - 0.10, 0.56), stdMat("#d9eef4", 0.06, 0.35, { transparent: true, opacity: 0.26, depthWrite: false }));
    gGlass.position.set(rw / 2 + 1.8, 0.44, -2.0); res.add(gGlass);

    // труба капельного полива от резервуара к зимней теплице
    const pipeMat = stdMat("#2b6f8a", 0.32, 0.52);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 8.2, 12), pipeMat);
    pipe.rotation.z = Math.PI / 2; pipe.position.set(rw / 2 + 5.6, 0.36, -2.0); res.add(pipe);

    root.add(res);
    this.growables.push({ obj: res, sceneKey: key, start: 0.14, end: 0.68, mode: "scaleY" });

    // влаголюбивые растения, деревья по краю площади, скамейки и фонари
    [[-15.2, -9.5, 5.8, "birch1"], [-15.5, 8.8, 5.4, "treeC1"], [18.5, 11.2, 5.6, "pine1"], [3.8, 12.2, 5.1, "treeC2"]].forEach(([tx, tz, th, tk], i) => {
      root.add(this.makeTree(tx, 0.14, tz, th, tk, key, i * 1.1));
    });
    [[-13.0, 9.6, "fern"], [-13.0, 11.4, "sorrel"], [2.6, 9.4, "fern"], [2.6, 11.4, "bush2"], [4.6, 6.2, "flowers"]].forEach(([fx, fz, fk], i) => {
      root.add(this.makeFlora(fx, 0.14, fz, fk === "flowers" ? 0.52 : 0.85, fk, key, i * 0.9));
    });
    root.add(this.makeBench(3.8, 0.14, 3.6, Math.PI / 2, key));
    root.add(this.makeBench(-13.8, 0.14, 2.2, Math.PI / 2, key));
    root.add(this.makeEcoBinStation(5.2, 0.14, 12.6, 0, key));
    [[-14.2, 13.5], [16.5, 13.5], [4.0, 2.0]].forEach(([lx, lz], i) => {
      root.add(this.makeLamp(lx, 0.14, lz, 3.6, key, i * Math.PI * 0.5));
    });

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
      if (item.mode === "opacity") {
        item.obj.visible = f > 0.02;
        item.obj.scale.set(1, 1, 1);
        const setOp = (m) => {
          if (!m.material) return;
          m.material.transparent = true;
          if (m.userData.baseOp === undefined) m.userData.baseOp = m.material.opacity ?? 1;
          m.material.opacity = m.userData.baseOp * f;
        };
        if (item.obj.isMesh) setOp(item.obj);
        else item.obj.traverse((o) => { if (o.isMesh) setOp(o); });
      } else if (item.mode === "scaleY") {
        item.obj.visible = f > 0.02;
        item.obj.scale.set(1, Math.max(0.001, f), 1);
      } else {
        item.obj.visible = f > 0.02;
        item.obj.scale.setScalar(Math.max(0.001, 0.65 + 0.35 * f));
      }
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
    if (this.vortexGroup) this.vortexGroup.visible = key === "ecohub" && t > 0.45;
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

      if (this.assetsReady && Math.abs(this.targetMorph - this.currentMorph) > 0.001) {
        const diff = this.targetMorph - this.currentMorph;
        this.currentMorph = Math.abs(diff) < 0.012 ? this.targetMorph : this.currentMorph + diff * Math.min(1, dt * 10);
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
      if (this.vortexGroup && this.vortexGroup.visible) {
        this.vortexGroup.children.forEach((ch) => {
          if (!ch.userData || typeof ch.userData.speed !== "number") return;
          const topY = typeof ch.userData.topY === "number" ? ch.userData.topY : 4.72;
          const fallH = typeof ch.userData.fallH === "number" ? ch.userData.fallH : 3.5;
          const cycle = ((elapsed * ch.userData.speed + ch.userData.offset) % 1.0);
          ch.position.y = topY - cycle * fallH;
          ch.scale.setScalar(1.18 - cycle * 0.42 + Math.sin(cycle * Math.PI) * 0.1);
        });
      }
      if (this.movingBus && this.activeSceneKey === "busstop") {
        this.movingBus.position.x = ((elapsed * 4.2 + 50) % 160) - 80;
      }
      this.movingCars.forEach((c) => {
        if (this.activeSceneKey === "busstop") {
          c.position.x = 80 - ((elapsed * 8.5 + 20) % 160);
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
