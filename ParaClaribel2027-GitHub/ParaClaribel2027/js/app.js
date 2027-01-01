/* =========================================================
   ESCENA INTERACTIVA 3D · PARA CLARIBEL (DE ISRAEL)
   Reloj 11:59 -> Hiperespacio -> Gargantua + Galaxia espiral
   Polaroids flotantes con fotos + frases + Carta especial
   ========================================================= */

(function () {
  const CFG = window.APP_CONFIG;
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d");

  const introOverlay = document.getElementById("introOverlay");
  const clockCanvas = document.getElementById("clockCanvas");
  const clockCtx = clockCanvas.getContext("2d");
  const startBtn = document.getElementById("startBtn");

  // Modal de foto y frase
  const modal = document.getElementById("dedicationModal");
  const modalImage = document.getElementById("modalImage");
  const modalCounter = document.getElementById("modalCounter");
  const modalTitle = document.getElementById("modalTitle");
  const modalMessage = document.getElementById("modalMessage");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPrevBtn = document.getElementById("modalPrevBtn");
  const modalNextBtn = document.getElementById("modalNextBtn");

  // Modal de la carta
  const openLetterBtn = document.getElementById("openLetterBtn");
  const letterModal = document.getElementById("letterModal");
  const letterCloseBtn = document.getElementById("letterCloseBtn");
  const letterCloseX = document.getElementById("letterCloseX");

  // Controles
  const starAudioBtn = document.getElementById("starAudioBtn");
  const galaxyControls = document.getElementById("galaxyControls");
  const galaxyHint = document.getElementById("galaxyHint");
  const galleryBtn = document.getElementById("galleryBtn");
  const switchSculptureBtn = document.getElementById("switchSculptureBtn");
  const fireworkBtn = document.getElementById("fireworkBtn");
  const resetViewBtn = document.getElementById("resetViewBtn");

  // Aplicar textos configurables
  document.getElementById("senderLabel").textContent = CFG.senderBadge;
  document.getElementById("introAvatar").src = CFG.senderAvatar;
  document.getElementById("introLine1").textContent = CFG.introLine1;
  document.getElementById("introLine2").textContent = CFG.introLine2;
  document.getElementById("clockTime").textContent = CFG.clockTimeText;
  document.getElementById("clockSubtitle").textContent = CFG.clockSubtitle;
  startBtn.querySelector(".start-btn-top").textContent = CFG.startButtonTop;
  startBtn.querySelector(".start-btn-bottom").textContent = CFG.startButtonBottom;
  document.getElementById("letterButtonLabel").textContent = CFG.letterButtonLabel;

  // Poblar la carta completa desde config.js
  document.getElementById("letterAvatar").src = CFG.senderAvatar;
  document.getElementById("letterHeaderFrom").textContent = CFG.letter.headerFrom;
  document.getElementById("letterHeaderDate").textContent = CFG.letter.headerDate;
  document.getElementById("letterGreeting").textContent = CFG.letter.greeting;
  document.getElementById("letterSignPrefix").textContent = CFG.letter.signPrefix;
  document.getElementById("letterSignature").textContent = CFG.letter.signature;
  document.getElementById("letterSignSub").textContent = CFG.letter.signSub;
  const letterBodyEl = document.getElementById("letterBody");
  letterBodyEl.innerHTML = "";
  CFG.letter.paragraphs.forEach((pText) => {
    const p = document.createElement("p");
    p.textContent = pText;
    letterBodyEl.appendChild(p);
  });

  // Audio
  const audio = new window.RomanticAudio(CFG.audioFile);
  function updateAudioButton(isPlaying) {
    starAudioBtn.classList.toggle("playing", isPlaying);
    starAudioBtn.classList.toggle("muted", !isPlaying);
  }
  updateAudioButton(false);

  starAudioBtn.addEventListener("click", async () => {
    const playing = await audio.toggle();
    updateAudioButton(playing);
  });

  // Dimensiones adaptativas
  let W = 0;
  let H = 0;
  let DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // Estado general de la escena: "intro" | "warp" | "galaxy"
  let mode = "intro";
  let warpProgress = 0;
  let warpStartTime = 0;
  let galaxyFadeIn = 0;
  let clockStartTime = performance.now();

  // Cámara 3D orbital
  const defaultCam = { yaw: 0, pitch: 0.4, zoom: 1 };
  const cam = { ...defaultCam };
  const targetCam = { ...defaultCam };
  let galaxySpin = 0;

  // Interacción
  let isDragging = false;
  let pointerMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let activePointers = new Map();
  let lastPinchDist = null;
  let hitTargets = [];
  let hintTimer = null;
  let currentMemoryIndex = 0;

  // Precargar imágenes de recuerdos + crear sprites Polaroid nítidos
  const memoryImages = CFG.memories.map((mem) => {
    const img = new Image();
    img.src = mem.photo;
    return img;
  });

  function drawRoundedRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function createPolaroidSprite(img, caption) {
    const c = document.createElement("canvas");
    c.width = 216;
    c.height = 264;
    const g = c.getContext("2d");

    // Resplandor cálido detrás del marco
    g.save();
    g.shadowColor = "rgba(255, 212, 132, 0.72)";
    g.shadowBlur = 22;
    drawRoundedRect(g, 16, 14, 184, 232, 12);
    const paperGrad = g.createLinearGradient(0, 14, 0, 246);
    paperGrad.addColorStop(0, "#fffdf8");
    paperGrad.addColorStop(1, "#f2e7d7");
    g.fillStyle = paperGrad;
    g.fill();
    g.restore();

    // Borde dorado sutil
    drawRoundedRect(g, 16, 14, 184, 232, 12);
    g.strokeStyle = "rgba(224, 178, 92, 0.78)";
    g.lineWidth = 2;
    g.stroke();

    // Área de foto (object-fit: cover, sesgado hacia arriba para no cortar rostros)
    const fx = 26;
    const fy = 24;
    const fw = 164;
    const fh = 176;
    g.save();
    drawRoundedRect(g, fx, fy, fw, fh, 7);
    g.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const targetRatio = fw / fh;
      const srcRatio = iw / ih;
      let sx = 0, sy = 0, sw = iw, sh = ih;
      if (srcRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / targetRatio;
        sy = Math.min((ih - sh) * 0.14, ih - sh);
      }
      g.drawImage(img, sx, sy, sw, sh, fx, fy, fw, fh);
    } else {
      const ph = g.createLinearGradient(fx, fy, fx + fw, fy + fh);
      ph.addColorStop(0, "#2f1b32");
      ph.addColorStop(1, "#120916");
      g.fillStyle = ph;
      g.fillRect(fx, fy, fw, fh);
    }
    g.restore();

    // Frase corta en la parte inferior del Polaroid
    g.save();
    g.fillStyle = "#4d2c36";
    g.font = 'italic 600 15.5px "Playfair Display", Georgia, serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    let label = caption;
    if (g.measureText(label).width > 168) {
      g.font = 'italic 600 13.5px "Playfair Display", Georgia, serif';
    }
    g.fillText(label, 108, 224);
    g.restore();

    return c;
  }

  // Sprite dorado flotante del sobre "Carta"
  function createLetterOrbSprite() {
    const c = document.createElement("canvas");
    c.width = 190;
    c.height = 190;
    const g = c.getContext("2d");

    const glow = g.createRadialGradient(95, 95, 16, 95, 95, 86);
    glow.addColorStop(0, "rgba(255, 220, 140, 0.58)");
    glow.addColorStop(0.55, "rgba(232, 92, 138, 0.26)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = glow;
    g.beginPath();
    g.arc(95, 95, 86, 0, Math.PI * 2);
    g.fill();

    // Sobre elegante
    g.save();
    g.shadowColor = "rgba(255, 212, 128, 0.8)";
    g.shadowBlur = 18;
    drawRoundedRect(g, 36, 56, 118, 80, 10);
    const envGrad = g.createLinearGradient(36, 56, 154, 136);
    envGrad.addColorStop(0, "#fff8e8");
    envGrad.addColorStop(1, "#f2d6a6");
    g.fillStyle = envGrad;
    g.fill();
    g.restore();

    // Solapa
    g.beginPath();
    g.moveTo(40, 60);
    g.lineTo(95, 104);
    g.lineTo(150, 60);
    g.strokeStyle = "#b87a38";
    g.lineWidth = 2.6;
    g.stroke();

    // Sello corazón
    g.fillStyle = "#d94375";
    g.beginPath();
    g.arc(95, 99, 13, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff5ea";
    g.font = "14px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("♥", 95, 100);

    // Texto "Leer carta"
    g.fillStyle = "#ffe9b8";
    g.shadowColor = "rgba(0,0,0,0.8)";
    g.shadowBlur = 8;
    g.font = '700 15px "Cinzel", Georgia, serif';
    g.fillText("MI CARTA", 95, 158);
    return c;
  }

  let letterOrbSprite = createLetterOrbSprite();

  // Actualizar cada Polaroid cuando carga la foto
  const polaroidItems = CFG.memories.map((mem, idx) => {
    const img = memoryImages[idx];
    const obj = {
      kind: "memory",
      index: idx,
      data: mem,
      sprite: createPolaroidSprite(img, mem.shortPhrase),
      angle: (idx / CFG.memories.length) * Math.PI * 2 + 0.18,
      radius: 218 + (idx % 2) * 50,
      baseY: -18 + ((idx % 3) - 1) * 18,
      bobPhase: idx * 1.3 + Math.random() * 1.5,
      speedFactor: 0.72 + (idx % 2) * 0.08,
      tilt: ((idx % 2 === 0 ? -1 : 1) * (0.04 + (idx % 3) * 0.02))
    };
    const refresh = () => {
      obj.sprite = createPolaroidSprite(img, mem.shortPhrase);
    };
    if (img.complete) refresh();
    else img.addEventListener("load", refresh);
    return obj;
  });

  // 6º elemento interactivo en órbita: el sobre de la carta
  const letterOrbItem = {
    kind: "letter",
    sprite: letterOrbSprite,
    angle: 0.85,
    radius: 298,
    baseY: -36,
    bobPhase: 2.1,
    speedFactor: 0.62,
    tilt: 0
  };

  function rebuildFontsDependentSprites() {
    polaroidItems.forEach((p, idx) => {
      p.sprite = createPolaroidSprite(memoryImages[idx], p.data.shortPhrase);
    });
    letterOrbItem.sprite = createLetterOrbSprite();
  }

  // Estrellas de fondo
  const bgStars = Array.from({ length: 240 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.5 + Math.random() * 1.45,
    twinkle: Math.random() * Math.PI * 2,
    speed: 0.8 + Math.random() * 2.2,
    hue: Math.random() < 0.7 ? "#fff6e5" : Math.random() < 0.5 ? "#ffd8ea" : "#d9e4ff"
  }));

  // Rayos de hiperespacio
  const warpStars = Array.from({ length: 280 }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: 0.08 + Math.random() * 0.95,
    speed: 0.45 + Math.random() * 1.85,
    size: 0.8 + Math.random() * 2.2,
    color: Math.random() < 0.55 ? "#fff7e8" : Math.random() < 0.5 ? "#ffd99a" : "#ffd0ec"
  }));

  // Galaxia espiral 3D (partículas en dorado, rosado, violeta y blanco)
  const GALAXY_COUNT = 2600;
  const ARMS = 4;
  const galaxyParticles = [];
  for (let i = 0; i < GALAXY_COUNT; i++) {
    const rNorm = Math.pow(Math.random(), 0.72);
    const radius = 52 + rNorm * 350;
    const armIndex = i % ARMS;
    const baseAngle = (armIndex / ARMS) * Math.PI * 2;
    const swirl = radius * 0.0118;
    const spread = (Math.random() - 0.5) * (0.42 + rNorm * 0.72);
    const angle = baseAngle + swirl + spread;
    const y = (Math.random() - 0.5) * (16 + (1 - rNorm) * 28);

    let color;
    if (rNorm < 0.24) {
      color = Math.random() < 0.65 ? "#fff3d0" : "#ffd274";
    } else if (rNorm < 0.55) {
      const pick = Math.random();
      color = pick < 0.46 ? "#f7c46a" : pick < 0.78 ? "#e878b0" : "#ffe8c2";
    } else {
      const pick = Math.random();
      color = pick < 0.38 ? "#c278dc" : pick < 0.72 ? "#e6946b" : "#9c62bd";
    }
    galaxyParticles.push({
      radius,
      angle,
      y,
      size: 0.75 + Math.random() * (rNorm < 0.3 ? 1.85 : 1.35),
      color,
      alpha: 0.4 + Math.random() * 0.6,
      twinkle: Math.random() * Math.PI * 2
    });
  }

  // Corazón 3D de partículas (escultura 0)
  const heartParticles = [];
  for (let i = 0; i < 420; i++) {
    const t = (i / 420) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const jitter = (Math.random() - 0.5) * 1.4;
    heartParticles.push({
      x: (hx + jitter) * 3.6,
      y: (hy + jitter) * 3.6,
      z: (Math.random() - 0.5) * 18,
      size: 1.3 + Math.random() * 1.85,
      color: Math.random() < 0.45 ? "#ffd4e8" : Math.random() < 0.75 ? "#ff68a8" : "#ff94b8",
      phase: Math.random() * Math.PI * 2
    });
  }
  for (let i = 0; i < 160; i++) {
    const t = Math.random() * Math.PI * 2;
    const scale = 0.72 + Math.random() * 0.58;
    const hx = 16 * Math.pow(Math.sin(t), 3) * scale;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
    heartParticles.push({
      x: hx * 3.6,
      y: hy * 3.6,
      z: (Math.random() - 0.5) * 26,
      size: 0.9 + Math.random() * 1.55,
      color: Math.random() < 0.5 ? "#fff0f7" : "#ff89be",
      phase: Math.random() * Math.PI * 2
    });
  }

  // Esculturas 1 y 2 ("Feliz Año Nuevo 2027" y "Gracias, Clari")
  let happyYearCanvas = null;
  let thirdTextCanvas = null;
  let thirdTextParticles = [];

  function buildSculptureTextures() {
    const c1 = document.createElement("canvas");
    c1.width = 760;
    c1.height = 300;
    const g1 = c1.getContext("2d");
    g1.textAlign = "center";
    g1.textBaseline = "middle";
    g1.font = '700 66px "Playfair Display", Georgia, serif';
    g1.shadowColor = "rgba(255, 224, 150, 0.85)";
    g1.shadowBlur = 22;
    const topGrad = g1.createLinearGradient(0, 48, 0, 118);
    topGrad.addColorStop(0, "#ffffff");
    topGrad.addColorStop(0.65, "#ffeac0");
    topGrad.addColorStop(1, "#f2bc64");
    g1.fillStyle = topGrad;
    g1.fillText(CFG.sculptureLine1, c1.width / 2, 86);

    g1.font = '700 132px "Cinzel", "Playfair Display", Georgia, serif';
    g1.shadowColor = "rgba(255, 200, 95, 0.95)";
    g1.shadowBlur = 28;
    const yrGrad = g1.createLinearGradient(0, 130, 0, 255);
    yrGrad.addColorStop(0, "#fffbe8");
    yrGrad.addColorStop(0.45, "#ffd875");
    yrGrad.addColorStop(1, "#c78322");
    g1.fillStyle = yrGrad;
    g1.fillText(CFG.sculptureYear, c1.width / 2, 198);
    happyYearCanvas = c1;

    // Escultura 2: "Gracias, Clari"
    const c2 = document.createElement("canvas");
    c2.width = 780;
    c2.height = 240;
    const g2 = c2.getContext("2d");
    g2.textAlign = "center";
    g2.textBaseline = "middle";
    g2.font = '400 128px "Great Vibes", "Brush Script MT", Georgia, cursive';
    g2.shadowColor = "rgba(255, 118, 168, 0.9)";
    g2.shadowBlur = 26;
    const thirdGrad = g2.createLinearGradient(0, 50, 0, 195);
    thirdGrad.addColorStop(0, "#fff9ec");
    thirdGrad.addColorStop(0.5, "#ffd08a");
    thirdGrad.addColorStop(1, "#ff87b5");
    g2.fillStyle = thirdGrad;
    g2.fillText(CFG.sculptureThirdText, c2.width / 2, 126);
    thirdTextCanvas = c2;

    const sample = document.createElement("canvas");
    sample.width = 390;
    sample.height = 120;
    const sg = sample.getContext("2d");
    sg.textAlign = "center";
    sg.textBaseline = "middle";
    sg.font = '400 64px "Great Vibes", "Brush Script MT", Georgia, cursive';
    sg.fillStyle = "#fff";
    sg.fillText(CFG.sculptureThirdText, sample.width / 2, 63);
    const imgData = sg.getImageData(0, 0, sample.width, sample.height).data;
    const pts = [];
    for (let y = 0; y < sample.height; y += 3) {
      for (let x = 0; x < sample.width; x += 3) {
        const a = imgData[(y * sample.width + x) * 4 + 3];
        if (a > 120 && Math.random() < 0.34) {
          pts.push({
            x: (x - sample.width / 2) * 2,
            y: (y - sample.height / 2) * 2,
            phase: Math.random() * Math.PI * 2,
            size: 0.9 + Math.random() * 1.4
          });
        }
      }
    }
    thirdTextParticles = pts;
  }

  buildSculptureTextures();
  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise((res) => setTimeout(res, 1800))
    ]).then(() => {
      buildSculptureTextures();
      rebuildFontsDependentSprites();
    });
  }

  // Frases orbitales distribuidas en 3 anillos
  const phraseNodes = CFG.orbitPhrases.map((p, idx) => {
    const t = idx / CFG.orbitPhrases.length;
    const ring = idx % 3;
    return {
      text: p.text,
      color: p.color || "#ffe7b5",
      angle: t * Math.PI * 2 + ring * 0.4,
      radius: 176 + ring * 72 + (Math.random() - 0.5) * 14,
      y: 26 + (ring - 1) * 16 + (Math.random() - 0.5) * 8
    };
  });

  // Ciclo de esculturas
  let sculptureIndex = 0;
  let lastSculptureChange = performance.now();

  switchSculptureBtn.addEventListener("click", () => {
    sculptureIndex = (sculptureIndex + 1) % 3;
    lastSculptureChange = performance.now();
  });

  resetViewBtn.addEventListener("click", () => {
    targetCam.yaw = defaultCam.yaw;
    targetCam.pitch = defaultCam.pitch;
    targetCam.zoom = defaultCam.zoom;
  });

  galleryBtn.addEventListener("click", () => {
    openMemoryModal(0);
  });

  // Fuegos artificiales
  const fireworks = [];
  const FW_PALETTES = [
    ["#fff6d2", "#ffd26b", "#ff9e42"],
    ["#ffe4f2", "#ff75b5", "#d94cff"],
    ["#e6fbff", "#7de4ff", "#4ca5ff"],
    ["#fff1c2", "#ffadcf", "#c494ff"]
  ];

  function spawnFirework(x, y, power) {
    const palette = FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)];
    const count = Math.floor(38 + Math.random() * 28);
    const spdScale = power || 0.85 + Math.random() * 0.6;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = (42 + Math.random() * 115) * spdScale;
      fireworks.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.75,
        color: palette[i % palette.length],
        size: 1.2 + Math.random() * 1.9,
        history: []
      });
    }
  }

  let nextAutoFw = 0;
  fireworkBtn.addEventListener("click", () => {
    for (let i = 0; i < 3; i++) {
      spawnFirework(W * (0.2 + Math.random() * 0.6), H * (0.14 + Math.random() * 0.34), 1.05);
    }
  });

  // ================= RELOJ ANALÓGICO 11:59 =================
  function drawClock(now) {
    const s = clockCanvas.width;
    const cx = s / 2;
    const cy = s / 2;
    const r = s * 0.44;
    clockCtx.clearRect(0, 0, s, s);

    const face = clockCtx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    face.addColorStop(0, "rgba(38, 22, 34, 0.92)");
    face.addColorStop(1, "rgba(12, 7, 14, 0.96)");
    clockCtx.fillStyle = face;
    clockCtx.beginPath();
    clockCtx.arc(cx, cy, r, 0, Math.PI * 2);
    clockCtx.fill();

    clockCtx.strokeStyle = "rgba(255, 244, 220, 0.9)";
    clockCtx.lineWidth = 4.5;
    clockCtx.shadowColor = "rgba(255, 215, 130, 0.5)";
    clockCtx.shadowBlur = 12;
    clockCtx.stroke();
    clockCtx.shadowBlur = 0;

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const major = i % 3 === 0;
      const inner = r * (major ? 0.72 : 0.82);
      const outer = r * 0.9;
      clockCtx.strokeStyle = major ? "rgba(255, 232, 175, 0.9)" : "rgba(255, 232, 175, 0.4)";
      clockCtx.lineWidth = major ? 3 : 1.6;
      clockCtx.beginPath();
      clockCtx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      clockCtx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      clockCtx.stroke();
    }

    const hourAngle = -Math.PI / 2 - (1 / 60) * ((Math.PI * 2) / 12);
    clockCtx.strokeStyle = "#fff8ea";
    clockCtx.lineWidth = 5;
    clockCtx.lineCap = "round";
    clockCtx.beginPath();
    clockCtx.moveTo(cx, cy);
    clockCtx.lineTo(cx + Math.cos(hourAngle) * r * 0.48, cy + Math.sin(hourAngle) * r * 0.48);
    clockCtx.stroke();

    const minAngle = -Math.PI / 2 - (1 / 60) * Math.PI * 2;
    clockCtx.strokeStyle = "#ffe29a";
    clockCtx.lineWidth = 3.6;
    clockCtx.beginPath();
    clockCtx.moveTo(cx, cy);
    clockCtx.lineTo(cx + Math.cos(minAngle) * r * 0.7, cy + Math.sin(minAngle) * r * 0.7);
    clockCtx.stroke();

    const secElapsed = ((now - clockStartTime) / 1000) % 60;
    const secAngle = (secElapsed / 60) * Math.PI * 2 - Math.PI / 2;
    clockCtx.strokeStyle = "#ff78a8";
    clockCtx.lineWidth = 1.8;
    clockCtx.beginPath();
    clockCtx.moveTo(cx, cy);
    clockCtx.lineTo(cx + Math.cos(secAngle) * r * 0.74, cy + Math.sin(secAngle) * r * 0.74);
    clockCtx.stroke();

    clockCtx.fillStyle = "#ffe4a6";
    clockCtx.beginPath();
    clockCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    clockCtx.fill();
  }

  // ================= PROYECCIÓN 3D =================
  function project(x, y, z) {
    const cosY = Math.cos(cam.yaw);
    const sinY = Math.sin(cam.yaw);
    const cosX = Math.cos(cam.pitch);
    const sinX = Math.sin(cam.pitch);

    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const fov = Math.min(W, H) * 0.92;
    const camDist = 520 / cam.zoom;
    const depth = camDist + z2;
    if (depth < 25) return null;

    const scale = fov / depth;
    return {
      x: W / 2 + x1 * scale,
      y: H * 0.54 + y2 * scale,
      scale,
      depth
    };
  }

  // ================= AGUJERO NEGRO GARGANTUA =================
  function drawBlackHole(centerX, centerY, scaleBase) {
    const r = 40 * scaleBase;

    const outerGlow = ctx.createRadialGradient(centerX, centerY, r * 0.6, centerX, centerY, r * 4.2);
    outerGlow.addColorStop(0, "rgba(255, 224, 150, 0.5)");
    outerGlow.addColorStop(0.28, "rgba(244, 168, 72, 0.24)");
    outerGlow.addColorStop(0.6, "rgba(182, 82, 130, 0.08)");
    outerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(centerX, centerY, r * 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.strokeStyle = "rgba(255, 232, 172, 0.78)";
    ctx.shadowColor = "rgba(255, 198, 92, 0.95)";
    ctx.shadowBlur = 18 * scaleBase;
    ctx.lineWidth = Math.max(2, 4.2 * scaleBase);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.lineWidth = Math.max(1.2, 2.5 * scaleBase);
    ctx.strokeStyle = "rgba(255, 210, 128, 0.5)";
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.14, Math.PI * 0.06, Math.PI * 0.94);
    ctx.stroke();

    const diskGrad = ctx.createLinearGradient(-r * 3.1, 0, r * 3.1, 0);
    diskGrad.addColorStop(0, "rgba(255, 180, 75, 0)");
    diskGrad.addColorStop(0.2, "rgba(255, 198, 96, 0.52)");
    diskGrad.addColorStop(0.5, "rgba(255, 250, 224, 0.95)");
    diskGrad.addColorStop(0.8, "rgba(255, 198, 96, 0.52)");
    diskGrad.addColorStop(1, "rgba(255, 180, 75, 0)");
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 3.1, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 246, 214, 0.9)";
    ctx.lineWidth = Math.max(1.2, 1.8 * scaleBase);
    ctx.beginPath();
    ctx.arc(0, 0, r + 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // ================= ESCULTURA CENTRAL =================
  function drawCentralSculpture(now, alpha) {
    const cx = W / 2;
    const baseCY = H * 0.25;
    const sizeFactor = Math.min(W, H) / 780;
    const floatY = Math.sin(now * 0.0018) * 5;

    const elapsed = now - lastSculptureChange;
    if (elapsed > CFG.sculptureCycleMs) {
      sculptureIndex = (sculptureIndex + 1) % 3;
      lastSculptureChange = now;
    }
    const localAlpha =
      elapsed < 500
        ? elapsed / 500
        : elapsed > CFG.sculptureCycleMs - 500
          ? (CFG.sculptureCycleMs - elapsed) / 500
          : 1;
    const finalAlpha = Math.max(0, Math.min(1, localAlpha)) * alpha;
    if (finalAlpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = finalAlpha;

    if (sculptureIndex === 0) {
      const beat = 1 + Math.sin(now * 0.0046) * 0.045;
      const rot = Math.sin(now * 0.0009) * 0.24;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const s = sizeFactor * 1.28 * beat;

      const hGlow = ctx.createRadialGradient(cx, baseCY + floatY, 10, cx, baseCY + floatY, 115 * s);
      hGlow.addColorStop(0, "rgba(255, 86, 152, 0.24)");
      hGlow.addColorStop(0.55, "rgba(255, 86, 152, 0.07)");
      hGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hGlow;
      ctx.beginPath();
      ctx.arc(cx, baseCY + floatY, 115 * s, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < heartParticles.length; i++) {
        const p = heartParticles[i];
        const rx = p.x * cosR - p.z * sinR;
        const rz = p.x * sinR + p.z * cosR;
        const depthScale = 220 / (220 + rz);
        const px = cx + rx * s * depthScale;
        const py = baseCY + floatY + p.y * s * depthScale;
        const tw = 0.65 + 0.35 * Math.sin(now * 0.005 + p.phase);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = finalAlpha * tw;
        ctx.beginPath();
        ctx.arc(px, py, p.size * s * depthScale * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sculptureIndex === 1 && happyYearCanvas) {
      const drawW = Math.min(W * 0.84, 510 * (0.85 + sizeFactor * 0.3));
      const drawH = drawW * (happyYearCanvas.height / happyYearCanvas.width);
      ctx.drawImage(happyYearCanvas, cx - drawW / 2, baseCY + floatY - drawH / 2, drawW, drawH);
    } else if (sculptureIndex === 2 && thirdTextCanvas) {
      const drawW = Math.min(W * 0.84, 500 * (0.85 + sizeFactor * 0.3));
      const drawH = drawW * (thirdTextCanvas.height / thirdTextCanvas.width);
      ctx.drawImage(thirdTextCanvas, cx - drawW / 2, baseCY + floatY - drawH / 2, drawW, drawH);

      const scaleX = drawW / thirdTextCanvas.width;
      const scaleY = drawH / thirdTextCanvas.height;
      for (let i = 0; i < thirdTextParticles.length; i++) {
        const pt = thirdTextParticles[i];
        const twinkle = Math.sin(now * 0.006 + pt.phase);
        if (twinkle > 0.35) {
          ctx.globalAlpha = finalAlpha * twinkle * 0.9;
          ctx.fillStyle = i % 2 === 0 ? "#fff6e6" : "#ff9fc5";
          ctx.beginPath();
          ctx.arc(
            cx + pt.x * scaleX,
            baseCY + floatY + pt.y * scaleY,
            pt.size * (0.6 + sizeFactor * 0.4),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  function drawBackgroundStars(now, alpha) {
    ctx.save();
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.0016 * s.speed + s.twinkle));
      ctx.globalAlpha = tw * alpha;
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWarp(now) {
    const cx = W / 2;
    const cy = H / 2;
    const maxR = Math.hypot(cx, cy);
    const dt = (now - warpStartTime) / 1000;
    warpProgress = Math.min(dt / 2.2, 1);

    ctx.fillStyle = "rgba(4, 2, 8, 0.32)";
    ctx.fillRect(0, 0, W, H);

    const intensity = Math.sin(warpProgress * Math.PI);
    ctx.save();
    for (let i = 0; i < warpStars.length; i++) {
      const st = warpStars[i];
      const d = (st.dist + dt * st.speed * (0.45 + warpProgress * 1.9)) % 1.25;
      const r1 = d * d * maxR * 0.9;
      const r2 = r1 + (18 + intensity * 120) * st.speed * 0.45;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.size * (0.7 + d * 0.9);
      ctx.globalAlpha = Math.min(1, d * 1.2) * (0.45 + intensity * 0.55);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(st.angle) * r1, cy + Math.sin(st.angle) * r1);
      ctx.lineTo(cx + Math.cos(st.angle) * r2, cy + Math.sin(st.angle) * r2);
      ctx.stroke();
    }
    ctx.restore();

    drawBlackHole(cx, cy, 0.22 + Math.pow(warpProgress, 1.5) * 0.95);

    if (warpProgress > 0.78) {
      const flash = (warpProgress - 0.78) / 0.22;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 0.65);
      g.addColorStop(0, `rgba(255, 240, 200, ${flash * 0.55})`);
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    if (warpProgress >= 1) {
      mode = "galaxy";
      galaxyFadeIn = 0;
      lastSculptureChange = performance.now();
      sculptureIndex = 0;
      galaxyControls.classList.add("visible");
      openLetterBtn.classList.add("visible");
      galaxyHint.classList.add("visible");
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => galaxyHint.classList.remove("visible"), 7200);
      for (let i = 0; i < 3; i++) {
        spawnFirework(W * (0.2 + i * 0.3), H * (0.17 + Math.random() * 0.16), 1.0);
      }
    }
  }

  function updateFireworks(dt) {
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        fireworks.splice(i, 1);
        continue;
      }
      f.history.push({ x: f.x, y: f.y });
      if (f.history.length > 5) f.history.shift();
      f.vx *= 0.97;
      f.vy = f.vy * 0.97 + 44 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }

  function drawFireworks(alpha) {
    ctx.save();
    for (let i = 0; i < fireworks.length; i++) {
      const f = fireworks[i];
      const t = 1 - f.life / f.maxLife;
      ctx.globalAlpha = Math.max(0, t * t) * alpha;
      ctx.strokeStyle = f.color;
      ctx.fillStyle = f.color;
      if (f.history.length > 1) {
        ctx.lineWidth = Math.max(0.8, f.size * 0.75 * t);
        ctx.beginPath();
        ctx.moveTo(f.history[0].x, f.history[0].y);
        for (let j = 1; j < f.history.length; j++) ctx.lineTo(f.history[j].x, f.history[j].y);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size * Math.max(0.4, t), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGalaxyScene(now, dt) {
    galaxyFadeIn = Math.min(1, galaxyFadeIn + dt * 0.85);
    galaxySpin += dt * 0.11;

    cam.yaw += (targetCam.yaw - cam.yaw) * Math.min(1, dt * 6);
    cam.pitch += (targetCam.pitch - cam.pitch) * Math.min(1, dt * 6);
    cam.zoom += (targetCam.zoom - cam.zoom) * Math.min(1, dt * 6);

    const bg = ctx.createRadialGradient(W / 2, H * 0.54, 20, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    bg.addColorStop(0, "#1d0f24");
    bg.addColorStop(0.46, "#0a0410");
    bg.addColorStop(1, "#030106");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawBackgroundStars(now, 0.9 * galaxyFadeIn);

    if (now > nextAutoFw) {
      spawnFirework(W * (0.12 + Math.random() * 0.76), H * (0.1 + Math.random() * 0.34));
      nextAutoFw = now + 980 + Math.random() * 1150;
    }
    updateFireworks(dt);
    drawFireworks(0.95 * galaxyFadeIn);

    const centerProj = project(0, 0, 0);
    const bhDepth = centerProj ? centerProj.depth : 520;

    const backParticles = [];
    const frontParticles = [];
    for (let i = 0; i < galaxyParticles.length; i++) {
      const p = galaxyParticles[i];
      const a = p.angle + galaxySpin;
      const pr = project(Math.cos(a) * p.radius, p.y, Math.sin(a) * p.radius);
      if (!pr || pr.x < -30 || pr.x > W + 30 || pr.y < -30 || pr.y > H + 30) continue;
      if (pr.depth > bhDepth) backParticles.push({ pr, p });
      else frontParticles.push({ pr, p });
    }

    function renderParticleList(list) {
      ctx.save();
      for (let i = 0; i < list.length; i++) {
        const { pr, p } = list[i];
        const tw = 0.72 + 0.28 * Math.sin(now * 0.0028 + p.twinkle);
        ctx.globalAlpha = p.alpha * tw * galaxyFadeIn;
        ctx.fillStyle = p.color;
        const r = Math.max(0.65, p.size * pr.scale * 0.92);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    renderParticleList(backParticles);

    const backItems = [];
    const frontItems = [];

    phraseNodes.forEach((ph) => {
      const a = ph.angle + galaxySpin * 0.82;
      const pr = project(Math.cos(a) * ph.radius, ph.y, Math.sin(a) * ph.radius);
      if (!pr) return;
      const entry = { kind: "phrase", pr, data: ph };
      if (pr.depth > bhDepth) backItems.push(entry);
      else frontItems.push(entry);
    });

    polaroidItems.forEach((pol) => {
      const a = pol.angle + galaxySpin * pol.speedFactor;
      const bob = Math.sin(now * 0.0019 + pol.bobPhase) * 9;
      const pr = project(Math.cos(a) * pol.radius, pol.baseY + bob, Math.sin(a) * pol.radius);
      if (!pr) return;
      const entry = { kind: "polaroid", pr, data: pol };
      if (pr.depth > bhDepth) backItems.push(entry);
      else frontItems.push(entry);
    });

    {
      const a = letterOrbItem.angle + galaxySpin * letterOrbItem.speedFactor;
      const bob = Math.sin(now * 0.0021 + letterOrbItem.bobPhase) * 10;
      const pr = project(Math.cos(a) * letterOrbItem.radius, letterOrbItem.baseY + bob, Math.sin(a) * letterOrbItem.radius);
      if (pr) {
        const entry = { kind: "letter", pr, data: letterOrbItem };
        if (pr.depth > bhDepth) backItems.push(entry);
        else frontItems.push(entry);
      }
    }

    backItems.sort((a, b) => b.pr.depth - a.pr.depth);
    frontItems.sort((a, b) => b.pr.depth - a.pr.depth);
    hitTargets = [];

    function renderOrbitalItems(list) {
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const pr = item.pr;
        const depthAlpha = Math.max(0.32, Math.min(1, 1.38 - pr.depth / 880));

        if (item.kind === "phrase") {
          const fs = Math.max(8.5, Math.min(17.5, 11 * pr.scale));
          ctx.save();
          ctx.globalAlpha = depthAlpha * galaxyFadeIn * 0.92;
          ctx.font = `700 ${fs.toFixed(1)}px "Cinzel", "Playfair Display", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.shadowColor = item.data.color;
          ctx.shadowBlur = 11;
          ctx.fillStyle = item.data.color;
          ctx.fillText(item.data.text, pr.x, pr.y);
          ctx.restore();
        } else if (item.kind === "polaroid") {
          const w = Math.max(58, Math.min(132, 92 * pr.scale));
          const h = w * (264 / 216);
          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.rotate(item.data.tilt + Math.sin(now * 0.001 + item.data.bobPhase) * 0.035);
          ctx.globalAlpha = Math.max(0.68, depthAlpha) * galaxyFadeIn;
          ctx.drawImage(item.data.sprite, -w / 2, -h / 2, w, h);
          ctx.restore();

          hitTargets.push({
            kind: "memory",
            index: item.data.index,
            x: pr.x,
            y: pr.y,
            r: Math.max(w, h) * 0.48
          });
        } else if (item.kind === "letter") {
          const sz = Math.max(58, Math.min(118, 86 * pr.scale));
          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.rotate(Math.sin(now * 0.0014) * 0.05);
          ctx.globalAlpha = Math.max(0.75, depthAlpha) * galaxyFadeIn;
          ctx.drawImage(item.data.sprite, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();

          hitTargets.push({
            kind: "letter",
            x: pr.x,
            y: pr.y,
            r: sz * 0.48
          });
        }
      }
    }

    renderOrbitalItems(backItems);
    if (centerProj) {
      drawBlackHole(centerProj.x, centerProj.y, Math.max(0.55, centerProj.scale * 0.92));
    }
    renderParticleList(frontParticles);
    renderOrbitalItems(frontItems);
    drawCentralSculpture(now, galaxyFadeIn);
  }

  // ================= MODALES =================
  function isAnyModalOpen() {
    return modal.classList.contains("open") || letterModal.classList.contains("open");
  }

  function openMemoryModal(idx) {
    currentMemoryIndex = (idx + CFG.memories.length) % CFG.memories.length;
    const mem = CFG.memories[currentMemoryIndex];
    modalImage.src = mem.photo;
    modalImage.alt = mem.title;
    modalCounter.textContent = `${currentMemoryIndex + 1} / ${CFG.memories.length}`;
    modalTitle.textContent = mem.title;
    modalMessage.textContent = mem.message;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeMemoryModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function openLetterModal() {
    closeMemoryModal();
    letterModal.classList.add("open");
    letterModal.setAttribute("aria-hidden", "false");
    const scroller = letterModal.querySelector(".letter-scroll");
    if (scroller) scroller.scrollTop = 0;
    for (let i = 0; i < 2; i++) {
      spawnFirework(W * (0.25 + i * 0.5), H * 0.2, 0.9);
    }
  }

  function closeLetterModal() {
    letterModal.classList.remove("open");
    letterModal.setAttribute("aria-hidden", "true");
  }

  modalPrevBtn.addEventListener("click", () => openMemoryModal(currentMemoryIndex - 1));
  modalNextBtn.addEventListener("click", () => openMemoryModal(currentMemoryIndex + 1));
  modalCloseBtn.addEventListener("click", closeMemoryModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeMemoryModal();
  });

  openLetterBtn.addEventListener("click", openLetterModal);
  letterCloseBtn.addEventListener("click", closeLetterModal);
  letterCloseX.addEventListener("click", closeLetterModal);
  letterModal.addEventListener("click", (e) => {
    if (e.target === letterModal) closeLetterModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (letterModal.classList.contains("open")) closeLetterModal();
      else if (modal.classList.contains("open")) closeMemoryModal();
    } else if (modal.classList.contains("open")) {
      if (e.key === "ArrowLeft") openMemoryModal(currentMemoryIndex - 1);
      if (e.key === "ArrowRight") openMemoryModal(currentMemoryIndex + 1);
    }
  });

  // ================= INICIO DEL VIAJE =================
  startBtn.addEventListener("click", async () => {
    if (mode !== "intro") return;
    introOverlay.classList.add("fade-out");
    mode = "warp";
    warpStartTime = performance.now();
    const playing = await audio.play();
    updateAudioButton(playing);
  });

  // ================= INTERACCIONES DE CÁMARA Y TOQUES =================
  function findHit(x, y) {
    for (let i = hitTargets.length - 1; i >= 0; i--) {
      const t = hitTargets[i];
      if (Math.hypot(x - t.x, y - t.y) <= t.r) return t;
    }
    return null;
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "galaxy" || isAnyModalOpen()) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      isDragging = true;
      pointerMoved = false;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (mode !== "galaxy") return;
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist) {
        targetCam.zoom = Math.max(0.62, Math.min(1.85, targetCam.zoom + (dist - lastPinchDist) * 0.004));
      }
      lastPinchDist = dist;
      pointerMoved = true;
      return;
    }
    if (isDragging) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) pointerMoved = true;
      targetCam.yaw += dx * 0.0055;
      targetCam.pitch = Math.max(0.08, Math.min(1.12, targetCam.pitch + dy * 0.0045));
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    } else if (!isAnyModalOpen()) {
      canvas.style.cursor = findHit(e.clientX, e.clientY) ? "pointer" : "grab";
    }
  });

  function endPointer(e) {
    if (mode === "galaxy" && !pointerMoved && activePointers.size <= 1 && !isAnyModalOpen()) {
      const hit = findHit(e.clientX, e.clientY);
      if (hit) {
        if (hit.kind === "letter") openLetterModal();
        else openMemoryModal(hit.index);
      } else {
        spawnFirework(e.clientX, e.clientY, 1.0);
      }
    }
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (activePointers.size === 0) isDragging = false;
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (mode !== "galaxy" || isAnyModalOpen()) return;
      e.preventDefault();
      targetCam.zoom = Math.max(0.62, Math.min(1.85, targetCam.zoom - e.deltaY * 0.0008));
    },
    { passive: false }
  );

  // ================= BUCLE PRINCIPAL =================
  let lastFrame = performance.now();
  function animate(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    if (mode === "intro") {
      ctx.fillStyle = "#050208";
      ctx.fillRect(0, 0, W, H);
      drawBackgroundStars(now, 0.85);
      drawClock(now);
    } else if (mode === "warp") {
      drawWarp(now);
    } else {
      drawGalaxyScene(now, dt);
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
