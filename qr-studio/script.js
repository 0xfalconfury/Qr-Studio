const $ = (id) => document.getElementById(id);

const qrText = $('qrText');
const qrColor = $('qrColor');
const qrColor2 = $('qrColor2');
const bgColor = $('bgColor');
const gradientToggle = $('gradientToggle');
const gradientColorWrap = $('gradientColorWrap');
const contrastWarning = $('contrastWarning');
const dotStyle = $('dotStyle');
const centerIcon = $('centerIcon');
const logoUploadWrap = $('logoUploadWrap');
const logoInput = $('logoInput');
const clearLogoBtn = $('clearLogoBtn');
const threeD = $('threeD');
const qrDepth = $('qrDepth');
const depthValue = $('depthValue');
const depthControl = $('depthControl');
const threeMaterial = $('threeMaterial');
const keychainToggle = $('keychainToggle');
const autoRotateToggle = $('autoRotateToggle');
const frameToggle = $('frameToggle');
const captionWrap = $('captionWrap');
const captionInput = $('captionInput');
const cardCaption = $('cardCaption');
const artisticToggle = $('artisticToggle');
const artisticActions = $('artisticActions');
const randomArtBtn = $('randomArtBtn');
const artImageInput = $('artImageInput');
const clearArtImageBtn = $('clearArtImageBtn');
const artOpacity = $('artOpacity');
const artOpacityVal = $('artOpacityVal');
const artContrast = $('artContrast');
const artContrastVal = $('artContrastVal');
const previewStage = $('previewStage');
const qrCard = $('qrCard');
const qrMount = $('qrMount');
const threeMount = $('threeMount');
const historySection = $('historySection');
const historyList = $('historyList');
const toast = $('toast');

const HISTORY_KEY = 'qr_studio_history_v1';

let activeTab = 'text';
let qrCode;
let toastTimer;
let artSeed = Math.floor(Math.random() * 1e9);
let lastArtCanvas = null;
let customLogoUrl = '';
let customArtImg = null;

// Three.js state
let scene;
let camera;
let renderer;
let controls;
let qrGroup;
let threeReady = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function getActivePayload() {
  if (activeTab === 'text') return qrText.value.trim();
  if (activeTab === 'wifi') {
    const ssid = $('wifiSsid').value.trim();
    if (!ssid) return '';
    const type = $('wifiType').value;
    const pass = type === 'nopass' ? '' : $('wifiPass').value;
    const hidden = $('wifiHidden').checked ? 'true' : 'false';
    return `WIFI:T:${type};S:${ssid};P:${pass};H:${hidden};;`;
  }
  if (activeTab === 'vcard') {
    const name = $('vcName').value.trim();
    const org = $('vcOrg').value.trim();
    const phone = $('vcPhone').value.trim();
    const email = $('vcEmail').value.trim();
    if (!name && !phone && !email) return '';
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      name ? `FN:${name}` : '',
      org ? `ORG:${org}` : '',
      phone ? `TEL:${phone}` : '',
      email ? `EMAIL:${email}` : '',
      'END:VCARD'
    ].filter(Boolean).join('\n');
  }
  if (activeTab === 'contact') {
    const type = $('contactType').value;
    const val = $('contactValue').value.trim();
    const msg = $('contactMsg').value.trim();
    if (!val) return '';
    if (type === 'email') return `mailto:${val}${msg ? `?subject=${encodeURIComponent(msg)}` : ''}`;
    if (type === 'tel') return `tel:${val}`;
    const digits = val.replace(/[^\d]/g, '');
    return `https://wa.me/${digits}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
  }
  return '';
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function relativeLuminance({ r, g, b }) {
  const norm = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * norm[0] + 0.7152 * norm[1] + 0.0722 * norm[2];
}

function checkContrast() {
  if (artisticToggle.checked) {
    contrastWarning.classList.add('is-hidden');
    return;
  }
  const l1 = relativeLuminance(hexToRgb(qrColor.value));
  const l2 = relativeLuminance(hexToRgb(bgColor.value));
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  contrastWarning.classList.toggle('is-hidden', ratio >= 3.0);
}

function getBadgeDataUrl() {
  const mode = centerIcon.value;
  if (mode === 'none') return '';
  if (mode === 'custom') return customLogoUrl;
  const glyphs = { link: '🔗', wifi: '📶', star: '★', heart: '♥', code: '</>' };
  const label = glyphs[mode] || '★';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="#ffffff"/><circle cx="60" cy="60" r="46" fill="${qrColor.value}"/><text x="60" y="72" text-anchor="middle" font-size="42" font-family="sans-serif" font-weight="700" fill="#ffffff">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function syncLabels() {
  $('qrColorText').textContent = qrColor.value.toUpperCase();
  $('qrColor2Text').textContent = qrColor2.value.toUpperCase();
  $('bgColorText').textContent = bgColor.value.toUpperCase();
  depthValue.textContent = `${Number(qrDepth.value).toFixed(1)}x`;
  artOpacityVal.textContent = `${Math.round(Number(artOpacity.value) * 100)}%`;
  artContrastVal.textContent = `${Math.round(Number(artContrast.value) * 100)}%`;
  cardCaption.textContent = captionInput.value.trim() || 'SCAN TO OPEN';
  gradientColorWrap.classList.toggle('is-hidden', !gradientToggle.checked);
  logoUploadWrap.classList.toggle('is-hidden', centerIcon.value !== 'custom');
  captionWrap.classList.toggle('is-hidden', !frameToggle.checked || threeD.checked);
  checkContrast();
}

function resizeThree() {
  if (!threeReady) return;
  const width = threeMount.clientWidth || 320;
  const height = threeMount.clientHeight || 350;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

function initThree() {
  if (threeReady) return true;
  if (typeof THREE === 'undefined') return false;

  const width = threeMount.clientWidth || 320;
  const height = threeMount.clientHeight || 350;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 500);
  camera.position.set(10, -10, 42);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  threeMount.replaceChildren(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.72));

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
  keyLight.position.set(18, 22, 32);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9b8cff, 0.38);
  rimLight.position.set(-20, -14, 14);
  scene.add(rimLight);

  qrGroup = new THREE.Group();
  scene.add(qrGroup);

  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 18;
    controls.maxDistance = 95;
    controls.autoRotateSpeed = 2.0;
  }

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeThree).observe(threeMount);
  } else {
    window.addEventListener('resize', resizeThree);
  }

  const animate = () => {
    requestAnimationFrame(animate);
    if (controls) {
      controls.autoRotate = autoRotateToggle.checked;
      controls.update();
    }
    if (threeD.checked && renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  };
  animate();

  threeReady = true;
  return true;
}

function clearGroup(group) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child.geometry) geometries.add(child.geometry);
    if (child.material) {
      if (child.material.map) textures.add(child.material.map);
      if (child.material.emissiveMap) textures.add(child.material.emissiveMap);
      materials.add(child.material);
    }
  }
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isFinderModule(row, col, count) {
  return (row < 7 && col < 7) || (row < 7 && col >= count - 7) || (row >= count - 7 && col < 7);
}

function paintRandomArt(ctx, size, rand, palette) {
  const theme = Math.floor(rand() * 4);
  const grad = ctx.createLinearGradient(rand() * size, 0, size - rand() * size, size);
  grad.addColorStop(0, palette.bg[0]);
  grad.addColorStop(1, palette.bg[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 18; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 70 + rand() * 150;
    const wash = ctx.createRadialGradient(x, y, 4, x, y, r);
    const col = palette.accent[Math.floor(rand() * palette.accent.length)];
    wash.addColorStop(0, `${col}aa`);
    wash.addColorStop(1, `${col}00`);
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const cx = size * (0.42 + rand() * 0.16);
  const cy = size * (0.38 + rand() * 0.18);

  if (theme === 0) {
    ctx.fillStyle = palette.accent[1];
    ctx.beginPath();
    ctx.arc(cx, cy - 28, 78 + rand() * 18, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? palette.accent[1] : `${palette.ink}cc`;
      ctx.beginPath();
      ctx.ellipse(cx + (rand() - 0.5) * 140, cy + 40 + rand() * 150, 24 + rand() * 45, 65 + rand() * 80, (rand() - 0.5) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 18, 46, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = palette.accent[0];
      ctx.beginPath();
      ctx.arc(cx - 58 + i * 23, cy - 86 + Math.sin(i) * 12, 16 + rand() * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === 1) {
    for (let i = 0; i < 28; i++) {
      ctx.save();
      ctx.translate(cx + (rand() - 0.5) * size * 0.65, cy + (rand() - 0.5) * size * 0.65);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = `${palette.accent[i % palette.accent.length]}ee`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22 + rand() * 64, 10 + rand() * 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (theme === 2) {
    ctx.fillStyle = `${palette.accent[0]}ff`;
    ctx.beginPath();
    ctx.arc(cx, cy - 30, 75 + rand() * 40, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = i % 2 === 0 ? `${palette.accent[1]}cc` : `${palette.ink}99`;
      ctx.lineWidth = 10 + rand() * 20;
      ctx.beginPath();
      ctx.arc(cx, size * 0.85, 80 + i * 32, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `${palette.accent[Math.floor(rand() * palette.accent.length)]}dd`;
      ctx.beginPath();
      const px = rand() * size;
      const py = rand() * size;
      ctx.moveTo(px, py);
      ctx.lineTo(px + (rand() - 0.5) * 180, py + (rand() - 0.5) * 180);
      ctx.lineTo(px + (rand() - 0.5) * 180, py + (rand() - 0.5) * 180);
      ctx.closePath();
      ctx.fill();
    }
  }

  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = i % 2 === 0 ? `${palette.ink}55` : `${palette.accent[i % palette.accent.length]}99`;
    ctx.lineWidth = 3 + rand() * 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const sx = rand() * size;
    const sy = rand() * size;
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + (rand() - 0.5) * 220, sy + (rand() - 0.5) * 220, sx + (rand() - 0.5) * 260, sy + (rand() - 0.5) * 260);
    ctx.stroke();
  }
}

function createArtisticCanvas(value, seed) {
  if (typeof qrcode === 'undefined') return null;

  const rand = mulberry32(seed);
  const qr = qrcode(0, 'H');
  qr.addData(value);
  qr.make();

  const count = qr.getModuleCount();
  const size = 560;
  const margin = frameToggle.checked ? 26 : 10;
  const qrSpan = size - margin * 2;
  const cell = qrSpan / count;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const palettes = [
    { bg: ['#a7cfd1', '#7eb4bc'], ink: '#101d21', accent: ['#b9364e', '#266867', '#e6c27a', '#f2e4d8'], skin: '#f3d9cc' },
    { bg: ['#f0d6cc', '#d49ea8'], ink: '#1e1624', accent: ['#4d3d78', '#d9536f', '#5ca4a9', '#f7ede2'], skin: '#f7e1d7' },
    { bg: ['#c7ded2', '#89b4a8'], ink: '#13211e', accent: ['#cc5a47', '#2f5d62', '#e8b86d', '#f5efe6'], skin: '#f2dacb' },
    { bg: ['#cbd6eb', '#8da4cf'], ink: '#141b2e', accent: ['#e06377', '#3a5a99', '#f4d35e', '#f7f4ea'], skin: '#f4dfd4' },
    { bg: ['#e8d8b7', '#c7aa7e'], ink: '#1f1812', accent: ['#9e3b42', '#2f6d69', '#d48c46', '#faf3e6'], skin: '#f0d4be' }
  ];
  const palette = palettes[Math.floor(rand() * palettes.length)];

  ctx.fillStyle = bgColor.value;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.globalAlpha = Number(artOpacity.value);
  if (customArtImg) {
    const scale = Math.max(size / customArtImg.width, size / customArtImg.height);
    const dw = customArtImg.width * scale;
    const dh = customArtImg.height * scale;
    ctx.drawImage(customArtImg, (size - dw) / 2, (size - dh) / 2, dw, dh);
  } else {
    paintRandomArt(ctx, size, rand, palette);
  }
  ctx.restore();

  const dotAlpha = Number(artContrast.value);
  const inkRgb = hexToRgb(palette.ink);

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (isFinderModule(row, col, count)) continue;
      const x = margin + col * cell + cell / 2;
      const y = margin + row * cell + cell / 2;
      if (qr.isDark(row, col)) {
        ctx.fillStyle = `rgba(${inkRgb.r}, ${inkRgb.g}, ${inkRgb.b}, ${dotAlpha})`;
        ctx.beginPath();
        ctx.arc(x, y, cell * (0.31 + rand() * 0.08), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 250, 242, ${(dotAlpha * 0.44).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, cell * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const drawFinder = (startRow, startCol) => {
    const fx = margin + startCol * cell;
    const fy = margin + startRow * cell;
    const fSize = 7 * cell;

    ctx.fillStyle = 'rgba(252, 248, 242, 0.92)';
    ctx.fillRect(fx - cell * 0.35, fy - cell * 0.35, fSize + cell * 0.7, fSize + cell * 0.7);
    ctx.fillStyle = palette.ink;
    ctx.fillRect(fx, fy, fSize, fSize);
    ctx.fillStyle = 'rgba(252, 248, 242, 0.96)';
    ctx.fillRect(fx + cell, fy + cell, 5 * cell, 5 * cell);
    ctx.fillStyle = palette.ink;
    ctx.fillRect(fx + cell * 2, fy + cell * 2, 3 * cell, 3 * cell);
  };

  drawFinder(0, 0);
  drawFinder(0, count - 7);
  drawFinder(count - 7, 0);

  lastArtCanvas = canvas;
  return canvas;
}

function buildKeychainTab(totalSize, baseDepth, baseMat) {
  const tabW = 5.4;
  const tabH = 4.2;
  const shape = new THREE.Shape();
  shape.moveTo(-tabW / 2, 0);
  shape.lineTo(-tabW / 2, tabH * 0.45);
  shape.absarc(0, tabH * 0.45, tabW / 2, Math.PI, 0, true);
  shape.lineTo(tabW / 2, 0);
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, tabH * 0.52, 1.35, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const tabGeo = new THREE.ExtrudeGeometry(shape, { depth: baseDepth, bevelEnabled: false });
  const tabMesh = new THREE.Mesh(tabGeo, baseMat);
  tabMesh.position.set(0, totalSize / 2 - 0.4, 0);
  return tabMesh;
}

function createMaterialPreset(colorHex, isArtistic) {
  const finish = threeMaterial.value;
  if (finish === 'metallic') {
    return new THREE.MeshStandardMaterial({
      color: isArtistic ? '#141824' : colorHex,
      roughness: 0.22,
      metalness: 0.75,
      transparent: isArtistic,
      opacity: isArtistic ? 0.16 : 1.0
    });
  }
  if (finish === 'neon') {
    return new THREE.MeshStandardMaterial({
      color: isArtistic ? '#141824' : colorHex,
      emissive: isArtistic ? new THREE.Color('#000000') : new THREE.Color(colorHex),
      emissiveIntensity: isArtistic ? 0 : 0.35,
      roughness: 0.12,
      metalness: 0.2,
      transparent: isArtistic,
      opacity: isArtistic ? 0.16 : 1.0
    });
  }
  return new THREE.MeshStandardMaterial({
    color: isArtistic ? '#141824' : colorHex,
    roughness: 0.42,
    metalness: 0.08,
    transparent: isArtistic,
    opacity: isArtistic ? 0.15 : 1.0
  });
}

function buildThreeQR(value) {
  if (!initThree()) return false;
  if (typeof qrcode === 'undefined') return false;

  const qr = qrcode(0, 'H');
  qr.addData(value);
  qr.make();

  const count = qr.getModuleCount();
  const margin = frameToggle.checked ? 3 : 0.8;
  const targetSpan = 24;
  const cellSize = targetSpan / count;
  const baseDepth = 1.2;
  const moduleDepth = cellSize * Number(qrDepth.value);
  const totalSize = targetSpan + margin * 2 * cellSize;

  clearGroup(qrGroup);

  const isArtistic = artisticToggle.checked;
  let baseMat;
  if (isArtistic) {
    const artCanvas = createArtisticCanvas(value, artSeed);
    const artTexture = new THREE.CanvasTexture(artCanvas);
    artTexture.encoding = THREE.sRGBEncoding;
    artTexture.needsUpdate = true;
    baseMat = new THREE.MeshStandardMaterial({
      map: artTexture,
      emissiveMap: artTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.02
    });
  } else {
    baseMat = new THREE.MeshStandardMaterial({
      color: bgColor.value,
      roughness: 0.55,
      metalness: 0.05
    });
  }

  const baseGeo = new THREE.BoxGeometry(totalSize, totalSize, baseDepth);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.z = baseDepth / 2;
  baseMesh.receiveShadow = !isArtistic;
  qrGroup.add(baseMesh);

  if (keychainToggle.checked) {
    const tabColorMat = isArtistic
      ? new THREE.MeshStandardMaterial({ color: bgColor.value, roughness: 0.5 })
      : baseMat;
    qrGroup.add(buildKeychainTab(totalSize, baseDepth, tabColorMat));
  }

  const isDots = dotStyle.value === 'dots';
  const isRounded = dotStyle.value === 'rounded' || dotStyle.value === 'extra-rounded';
  const modScale = isRounded ? 0.92 : 1.0;

  let moduleGeo;
  if (isDots) {
    moduleGeo = new THREE.CylinderGeometry(cellSize * 0.44, cellSize * 0.44, moduleDepth, 14);
    moduleGeo.rotateX(Math.PI / 2);
  } else {
    moduleGeo = new THREE.BoxGeometry(cellSize * modScale, cellSize * modScale, moduleDepth);
  }

  const c1 = new THREE.Color(qrColor.value);
  const c2 = new THREE.Color(qrColor2.value);
  const useGrad = gradientToggle.checked && !isArtistic;
  const sharedMat = useGrad ? null : createMaterialPreset(qrColor.value, isArtistic);

  const half = (count - 1) / 2;
  const zPos = baseDepth + moduleDepth / 2;

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (!qr.isDark(row, col)) continue;
      let mat = sharedMat;
      if (useGrad) {
        const t = (row + col) / (2 * (count - 1));
        const blended = `#${c1.clone().lerp(c2, t).getHexString()}`;
        mat = createMaterialPreset(blended, false);
      }
      const mesh = new THREE.Mesh(moduleGeo, mat);
      mesh.position.set((col - half) * cellSize, (half - row) * cellSize, zPos);
      mesh.castShadow = !isArtistic;
      mesh.receiveShadow = !isArtistic;
      qrGroup.add(mesh);
    }
  }

  qrGroup.rotation.set(-0.22, 0.24, 0);
  resizeThree();
  return true;
}

function updatePresentation() {
  const is3D = threeD.checked;
  const isArtistic = artisticToggle.checked;
  previewStage.classList.toggle('is-three', is3D);
  depthControl.classList.toggle('is-hidden', !is3D);
  artisticActions.classList.toggle('is-hidden', !isArtistic);
  captionWrap.classList.toggle('is-hidden', !frameToggle.checked || is3D);
  qrCard.classList.toggle('no-frame', !frameToggle.checked);
  qrCard.classList.remove('is-3d');

  if (is3D) {
    const value = getActivePayload() || ' ';
    if (!buildThreeQR(value)) {
      previewStage.classList.remove('is-three');
      showToast('Three.js did not load. Showing 2D preview instead.');
    }
  }
}

function buildOptions(payload) {
  const dotsOpts = { color: qrColor.value, type: dotStyle.value };
  if (gradientToggle.checked) {
    dotsOpts.gradient = {
      type: 'linear',
      rotation: Math.PI / 4,
      colorStops: [
        { offset: 0, color: qrColor.value },
        { offset: 1, color: qrColor2.value }
      ]
    };
  }
  const badgeUrl = getBadgeDataUrl();
  return {
    width: 280,
    height: 280,
    type: 'svg',
    data: payload || ' ',
    margin: 4,
    qrOptions: { errorCorrectionLevel: 'H' },
    dotsOptions: dotsOpts,
    backgroundOptions: { color: bgColor.value },
    cornersSquareOptions: { color: qrColor.value, type: 'extra-rounded' },
    cornersDotOptions: { color: qrColor.value, type: 'dot' },
    image: badgeUrl || undefined,
    imageOptions: { crossOrigin: 'anonymous', margin: 4, imageSize: 0.32 }
  };
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(payload) {
  if (!payload || payload === ' ') return;
  const items = loadHistory().filter((item) => item.payload !== payload);
  items.unshift({
    payload,
    label: payload.replace(/\s+/g, ' ').slice(0, 22),
    color: qrColor.value,
    bg: bgColor.value
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 6)));
  renderHistory();
}

function renderHistory() {
  const items = loadHistory();
  historySection.classList.toggle('is-hidden', items.length === 0);
  historyList.replaceChildren();
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-chip';
    btn.title = item.payload;
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      switchTab('text');
      qrText.value = item.payload;
      qrColor.value = item.color || '#7258ff';
      bgColor.value = item.bg || '#ffffff';
      syncLabels();
      generateQR(true);
    });
    historyList.appendChild(btn);
  });
}

function generateQR(showMessage = false, persistHistory = false) {
  const value = getActivePayload();
  if (!value) {
    if (showMessage) showToast('Fill in the QR content first.');
    return;
  }
  if (typeof QRCodeStyling === 'undefined') {
    showToast('QR library did not load. Check your internet connection and refresh.');
    return;
  }
  if (artisticToggle.checked) {
    const artCanvas = createArtisticCanvas(value, artSeed);
    if (artCanvas) {
      qrMount.replaceChildren(artCanvas);
      qrCode = null;
    }
  } else if (!qrCode) {
    qrCode = new QRCodeStyling(buildOptions(value));
    qrMount.replaceChildren();
    qrCode.append(qrMount);
  } else {
    qrCode.update(buildOptions(value));
  }
  $('previewTitle').textContent = threeD.checked ? 'Your 3D QR is ready' : 'Your QR is ready';
  const cleanLabel = value.replace(/\s+/g, ' ');
  $('previewSubtitle').textContent = cleanLabel.length > 36 ? cleanLabel.slice(0, 33) + '…' : cleanLabel;
  $('charCount').textContent = `${qrText.value.length} / 1500`;
  updatePresentation();
  if (persistHistory) saveHistory(value);
  if (showMessage) showToast('Your QR code has been updated.');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadQR(extension) {
  const value = getActivePayload();
  if (!value) {
    showToast('Fill in the QR content first.');
    return;
  }
  if (artisticToggle.checked && extension === 'png') {
    const artCanvas = lastArtCanvas || createArtisticCanvas(value, artSeed);
    if (!artCanvas) return;
    artCanvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'qr-studio-artistic.png');
    }, 'image/png');
    showToast('Your Artistic PNG download is starting.');
    return;
  }
  if (!qrCode) qrCode = new QRCodeStyling(buildOptions(value));
  qrCode.download({ name: 'qr-studio-code', extension });
  showToast(`Your ${extension.toUpperCase()} download is starting.`);
}

async function copyQRToClipboard() {
  const value = getActivePayload();
  if (!value) {
    showToast('Fill in the QR content first.');
    return;
  }
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    showToast('Clipboard image copy is not supported in this browser.');
    return;
  }
  try {
    let blob;
    if (artisticToggle.checked) {
      const artCanvas = lastArtCanvas || createArtisticCanvas(value, artSeed);
      blob = await new Promise((resolve) => artCanvas.toBlob(resolve, 'image/png'));
    } else {
      if (!qrCode) qrCode = new QRCodeStyling(buildOptions(value));
      blob = await qrCode.getRawData('png');
    }
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('QR image copied to clipboard!');
  } catch {
    showToast('Could not copy image. Try downloading PNG instead.');
  }
}

function downloadSTL() {
  const value = getActivePayload();
  if (!value) {
    showToast('Fill in the QR content first.');
    return;
  }
  if (!buildThreeQR(value) || typeof THREE.STLExporter === 'undefined') {
    showToast('3D STL exporter is not available.');
    return;
  }
  const prevRotation = qrGroup.rotation.clone();
  qrGroup.rotation.set(0, 0, 0);
  qrGroup.updateMatrixWorld(true);

  const exporter = new THREE.STLExporter();
  const stlBuffer = exporter.parse(qrGroup, { binary: true });

  qrGroup.rotation.copy(prevRotation);
  qrGroup.updateMatrixWorld(true);

  downloadBlob(new Blob([stlBuffer], { type: 'application/octet-stream' }), 'qr-studio-3d.stl');
  showToast('Your 3D STL download is starting.');
}

function downloadGLB() {
  const value = getActivePayload();
  if (!value) {
    showToast('Fill in the QR content first.');
    return;
  }
  if (!buildThreeQR(value) || typeof THREE.GLTFExporter === 'undefined') {
    showToast('3D GLB exporter is not available.');
    return;
  }
  const prevRotation = qrGroup.rotation.clone();
  qrGroup.rotation.set(0, 0, 0);
  qrGroup.updateMatrixWorld(true);

  const exporter = new THREE.GLTFExporter();
  exporter.parse(
    qrGroup,
    (result) => {
      qrGroup.rotation.copy(prevRotation);
      qrGroup.updateMatrixWorld(true);
      const blob = result instanceof ArrayBuffer
        ? new Blob([result], { type: 'model/gltf-binary' })
        : new Blob([JSON.stringify(result)], { type: 'application/json' });
      downloadBlob(blob, 'qr-studio-3d.glb');
      showToast('Your 3D GLB download is starting.');
    },
    () => {
      qrGroup.rotation.copy(prevRotation);
      showToast('Could not export GLB.');
    },
    { binary: true }
  );
}

function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.template-pane').forEach((pane) => {
    pane.classList.toggle('is-hidden', pane.dataset.pane !== tabName);
  });
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    switchTab(btn.dataset.tab);
    generateQR();
  });
});

$('generateBtn').addEventListener('click', () => {
  if (artisticToggle.checked) artSeed = Math.floor(Math.random() * 1e9);
  generateQR(true, true);
});
randomArtBtn.addEventListener('click', () => {
  artSeed = Math.floor(Math.random() * 1e9);
  generateQR(true);
});
artisticToggle.addEventListener('change', () => {
  if (artisticToggle.checked) artSeed = Math.floor(Math.random() * 1e9);
  syncLabels();
  generateQR();
});

$('downloadPng').addEventListener('click', () => downloadQR('png'));
$('copyPngBtn').addEventListener('click', copyQRToClipboard);
$('downloadSvg').addEventListener('click', () => downloadQR('svg'));
$('downloadStl').addEventListener('click', downloadSTL);
$('downloadGlb').addEventListener('click', downloadGLB);

$('clearHistoryBtn').addEventListener('click', () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
  showToast('History cleared.');
});

logoInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    customLogoUrl = reader.result;
    generateQR();
  };
  reader.readAsDataURL(file);
});

clearLogoBtn.addEventListener('click', () => {
  customLogoUrl = '';
  logoInput.value = '';
  centerIcon.value = 'none';
  syncLabels();
  generateQR();
});

artImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      customArtImg = img;
      clearArtImageBtn.classList.remove('is-hidden');
      generateQR(true);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

clearArtImageBtn.addEventListener('click', () => {
  customArtImg = null;
  artImageInput.value = '';
  clearArtImageBtn.classList.add('is-hidden');
  artSeed = Math.floor(Math.random() * 1e9);
  generateQR(true);
});

[qrColor, qrColor2, bgColor, dotStyle, qrDepth, artOpacity, artContrast, captionInput].forEach((control) => {
  control.addEventListener('input', () => {
    syncLabels();
    generateQR();
  });
});

[gradientToggle, centerIcon, threeD, threeMaterial, keychainToggle, autoRotateToggle, frameToggle].forEach((control) => {
  control.addEventListener('change', () => {
    syncLabels();
    generateQR();
  });
});

['wifiSsid', 'wifiPass', 'wifiType', 'wifiHidden', 'vcName', 'vcOrg', 'vcPhone', 'vcEmail', 'contactType', 'contactValue', 'contactMsg'].forEach((id) => {
  $(id).addEventListener('input', () => generateQR());
});

qrText.addEventListener('input', () => {
  $('charCount').textContent = `${qrText.value.length} / 1500`;
});

qrText.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generateQR(true, true);
});

$('helpBtn').addEventListener('click', () => {
  showToast('Use tabs for Wi-Fi/vCard/Contact, customize 3D or Artistic QR, and export PNG/SVG/STL/GLB.');
});

syncLabels();
renderHistory();
generateQR();
