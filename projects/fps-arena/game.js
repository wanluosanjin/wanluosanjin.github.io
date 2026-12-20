import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ============================================
// DOM References
// ============================================
const wrapper = document.getElementById('game-wrapper');
const canvas = document.getElementById('game-canvas');
const damageFlash = document.getElementById('damage-flash');
const waveBanner = document.getElementById('wave-banner');
const hitmarker = document.getElementById('hitmarker');

const hudWave = document.getElementById('hud-wave');
const hudEnemies = document.getElementById('hud-enemies');
const hudScore = document.getElementById('hud-score');
const hudBest = document.getElementById('hud-best');
const hudHpText = document.getElementById('hud-hp-text');
const hudHpFill = document.getElementById('hud-hp-fill');
const hudAmmo = document.getElementById('hud-ammo');
const ammoBox = document.getElementById('ammo-box');

const overlayStart = document.getElementById('overlay-start');
const overlayPause = document.getElementById('overlay-pause');
const overlayGameOver = document.getElementById('overlay-gameover');

const finalScoreEl = document.getElementById('final-score');
const finalWaveEl = document.getElementById('final-wave');
const finalBestEl = document.getElementById('final-best');

const btnStart = document.getElementById('btn-start');
const btnResume = document.getElementById('btn-resume');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnRestart = document.getElementById('btn-restart');
const btnMute = document.getElementById('btn-mute');
const btnFullscreen = document.getElementById('btn-fullscreen');

// ============================================
// Web Audio Synthesizer (Zero External Assets)
// ============================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playShoot() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playHit() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(1650, now + 0.05);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playExplosion() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.28);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  playReload() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [320, 480].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.14;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  playHurt() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.16);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playWaveClear() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.08;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
}

const sfx = new SoundEngine();

// ============================================
// Three.js Scene Setup
// ============================================
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b14);
scene.fog = new THREE.FogExp2(0x070b14, 0.017);

const camera = new THREE.PerspectiveCamera(75, 16 / 9, 0.1, 160);
camera.rotation.order = 'YXZ';
scene.add(camera);

function resizeRenderer() {
  const w = wrapper.clientWidth;
  const h = wrapper.clientHeight;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', resizeRenderer);
document.addEventListener('fullscreenchange', () => setTimeout(resizeRenderer, 60));
resizeRenderer();

// Lighting
const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b4b, 0.75);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xe0f2fe, 0.95);
dirLight.position.set(18, 32, 14);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 5;
dirLight.shadow.camera.far = 90;
const d = 34;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// ============================================
// Arena Geometry & Collision Boxes
// ============================================
const ARENA_HALF = 28;
const obstacles = []; // { minX, maxX, minZ, maxZ, maxY }
const worldMeshes = []; // meshes for bullet raycast occlusion

// Floor
const floorGeo = new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2);
const floorMat = new THREE.MeshStandardMaterial({
  color: 0x0d1322,
  roughness: 0.75,
  metalness: 0.25,
});
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
worldMeshes.push(floor);

// Glowing Grid
const gridHelper = new THREE.GridHelper(ARENA_HALF * 2, 28, 0x38bdf8, 0x1e293b);
gridHelper.position.y = 0.02;
scene.add(gridHelper);

// Perimeter Walls
const wallMat = new THREE.MeshStandardMaterial({
  color: 0x111a2e,
  roughness: 0.5,
  metalness: 0.4,
});
const trimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

function addWall(x, y, z, w, h, depth) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), wallMat);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  scene.add(mesh);
  worldMeshes.push(mesh);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.12, depth + 0.05), trimMat);
  trim.position.set(x, h - 0.15, z);
  scene.add(trim);
}

const WALL_H = 5.5;
addWall(0, WALL_H / 2, -ARENA_HALF, ARENA_HALF * 2, WALL_H, 1);
addWall(0, WALL_H / 2, ARENA_HALF, ARENA_HALF * 2, WALL_H, 1);
addWall(-ARENA_HALF, WALL_H / 2, 0, 1, WALL_H, ARENA_HALF * 2);
addWall(ARENA_HALF, WALL_H / 2, 0, 1, WALL_H, ARENA_HALF * 2);

// Cover Pillars & Tactical Crates
const coverMat = new THREE.MeshStandardMaterial({
  color: 0x172036,
  roughness: 0.45,
  metalness: 0.5,
});
const coverEdgeMat = new THREE.MeshBasicMaterial({ color: 0x818cf8 });

const coverSpecs = [
  { x: -10, z: -10, w: 3.4, h: 3.6, d: 3.4 },
  { x: 10, z: -10, w: 3.4, h: 3.6, d: 3.4 },
  { x: -10, z: 10, w: 3.4, h: 3.6, d: 3.4 },
  { x: 10, z: 10, w: 3.4, h: 3.6, d: 3.4 },
  { x: 0, z: -15, w: 7.0, h: 2.3, d: 1.8 },
  { x: 0, z: 15, w: 7.0, h: 2.3, d: 1.8 },
  { x: -16, z: 0, w: 1.8, h: 2.3, d: 7.0 },
  { x: 16, z: 0, w: 1.8, h: 2.3, d: 7.0 },
];

for (const c of coverSpecs) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(c.w, c.h, c.d), coverMat);
  mesh.position.set(c.x, c.h / 2, c.z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  worldMeshes.push(mesh);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(c.w + 0.06, 0.1, c.d + 0.06), coverEdgeMat);
  cap.position.set(c.x, c.h + 0.03, c.z);
  scene.add(cap);

  obstacles.push({
    minX: c.x - c.w / 2,
    maxX: c.x + c.w / 2,
    minZ: c.z - c.d / 2,
    maxZ: c.z + c.d / 2,
    maxY: c.h,
  });
}

// ============================================
// First-Person Weapon Model
// ============================================
const weaponGroup = new THREE.Group();
const gunBodyMat = new THREE.MeshStandardMaterial({
  color: 0x1e293b,
  roughness: 0.35,
  metalness: 0.75,
});
const gunAccentMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.44), gunBodyMat);
weaponGroup.add(receiver);

const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.38, 12), gunBodyMat);
barrel.rotation.x = Math.PI / 2;
barrel.position.set(0, 0.025, -0.34);
weaponGroup.add(barrel);

const rail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.018, 0.36), gunAccentMat);
rail.position.set(0, 0.072, -0.14);
weaponGroup.add(rail);

const muzzleLight = new THREE.PointLight(0x38bdf8, 0, 7);
muzzleLight.position.set(0, 0.03, -0.56);
weaponGroup.add(muzzleLight);

const weaponBasePos = new THREE.Vector3(0.24, -0.22, -0.42);
weaponGroup.position.copy(weaponBasePos);
camera.add(weaponGroup);

// ============================================
// Game State
// ============================================
const BEST_SCORE_KEY = 'neon_fps_best_score_v1';
const PLAYER_HEIGHT = 1.75;
const PLAYER_RADIUS = 0.55;
const MAX_AMMO = 24;
const FIRE_COOLDOWN = 0.13;
const RELOAD_TIME = 1.15;

let gameState = 'start'; // 'start' | 'playing' | 'paused' | 'gameover'
let score = 0;
let bestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
let wave = 1;
let hp = 100;
let ammo = MAX_AMMO;
let isReloading = false;
let reloadTimer = 0;
let fireTimer = 0;
let isMouseDown = false;
let waveTransitionTimer = 0;

let yaw = 0;
let pitch = 0;
const playerPos = new THREE.Vector3(0, PLAYER_HEIGHT, 6);
let verticalVel = 0;
let isGrounded = true;
let walkBobTime = 0;
let weaponRecoil = 0;

const keys = {};

// Dynamic entities
const enemies = [];
const enemyProjectiles = [];
const particles = [];
const tracers = [];

const raycaster = new THREE.Raycaster();

// ============================================
// HUD & Overlay Helpers
// ============================================
function updateHUD() {
  hudWave.textContent = String(wave);
  hudEnemies.textContent = String(enemies.length);
  hudScore.textContent = String(score);
  hudBest.textContent = String(bestScore);

  const clampedHp = Math.max(0, Math.round(hp));
  hudHpText.textContent = `${clampedHp} / 100`;
  hudHpFill.style.width = `${clampedHp}%`;
  hudHpFill.classList.toggle('low', clampedHp <= 30);

  hudAmmo.textContent = String(ammo);
  ammoBox.classList.toggle('reloading', isReloading);
}

let waveBannerTimeout = null;
function showWaveBanner(text) {
  waveBanner.textContent = text;
  waveBanner.classList.add('show');
  clearTimeout(waveBannerTimeout);
  waveBannerTimeout = setTimeout(() => waveBanner.classList.remove('show'), 1800);
}

let hitmarkerTimeout = null;
function flashHitmarker() {
  hitmarker.classList.add('show');
  clearTimeout(hitmarkerTimeout);
  hitmarkerTimeout = setTimeout(() => hitmarker.classList.remove('show'), 95);
}

let damageTimeout = null;
function triggerDamageFlash() {
  damageFlash.classList.add('active');
  clearTimeout(damageTimeout);
  damageTimeout = setTimeout(() => damageFlash.classList.remove('active'), 160);
}

function setOverlays(state) {
  overlayStart.classList.toggle('hidden', state !== 'start');
  overlayPause.classList.toggle('hidden', state !== 'paused');
  overlayGameOver.classList.toggle('hidden', state !== 'gameover');
}

// ============================================
// Entity Cleanup & Spawning
// ============================================
function clearDynamicEntities() {
  for (const e of enemies) scene.remove(e.group);
  enemies.length = 0;

  for (const p of enemyProjectiles) scene.remove(p.mesh);
  enemyProjectiles.length = 0;

  for (const pt of particles) scene.remove(pt.mesh);
  particles.length = 0;

  for (const tr of tracers) scene.remove(tr.line);
  tracers.length = 0;
}

function createEnemy(isHeavy) {
  const group = new THREE.Group();

  const coreColor = isHeavy ? 0xf59e0b : 0xf43f5e;
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isHeavy ? 0x334155 : 0x1e293b,
    roughness: 0.3,
    metalness: 0.7,
    emissive: 0x000000,
  });
  const coreMat = new THREE.MeshBasicMaterial({ color: coreColor });

  const bodyGeo = isHeavy
    ? new THREE.DodecahedronGeometry(0.88, 0)
    : new THREE.OctahedronGeometry(0.68, 0);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  group.add(bodyMesh);

  const ringGeo = new THREE.TorusGeometry(isHeavy ? 1.15 : 0.9, 0.06, 8, 24);
  const ringMesh = new THREE.Mesh(ringGeo, coreMat);
  ringMesh.rotation.x = Math.PI / 2;
  group.add(ringMesh);

  const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(isHeavy ? 0.34 : 0.26, 12, 12), coreMat);
  eyeMesh.position.z = isHeavy ? 0.62 : 0.45;
  group.add(eyeMesh);

  // Pick a spawn position far enough from player and not inside cover
  let sx = 0;
  let sz = 0;
  for (let tries = 0; tries < 25; tries++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 14 + Math.random() * 11;
    sx = THREE.MathUtils.clamp(Math.cos(angle) * dist, -ARENA_HALF + 3, ARENA_HALF - 3);
    sz = THREE.MathUtils.clamp(Math.sin(angle) * dist, -ARENA_HALF + 3, ARENA_HALF - 3);
    const dx = sx - playerPos.x;
    const dz = sz - playerPos.z;
    if (dx * dx + dz * dz < 11 * 11) continue;
    if (!collidesWithObstacle(sx, sz, 1.2)) break;
  }

  const baseY = isHeavy ? 2.1 : 1.85;
  group.position.set(sx, baseY, sz);
  scene.add(group);

  const enemy = {
    group,
    bodyMesh,
    ringMesh,
    bodyMat,
    isHeavy,
    hp: isHeavy ? 95 : 42,
    maxHp: isHeavy ? 95 : 42,
    speed: isHeavy ? 3.4 + wave * 0.15 : 4.8 + wave * 0.22,
    points: isHeavy ? 250 : 100,
    baseY,
    bobPhase: Math.random() * Math.PI * 2,
    shootCooldown: 1.2 + Math.random() * 1.4,
    hitFlashTimer: 0,
  };

  // Tag meshes so raycaster maps back to enemy
  group.traverse((child) => {
    if (child.isMesh) child.userData.enemy = enemy;
  });

  enemies.push(enemy);
}

function spawnWave(waveNum) {
  const count = Math.min(4 + waveNum * 2, 18);
  const heavyCount = waveNum >= 2 ? Math.floor(waveNum / 2) : 0;

  for (let i = 0; i < count; i++) {
    createEnemy(i < heavyCount);
  }
  showWaveBanner(`WAVE ${waveNum}`);
  updateHUD();
}

// ============================================
// Collision Helpers
// ============================================
function collidesWithObstacle(x, z, radius) {
  for (const ob of obstacles) {
    if (
      x + radius > ob.minX &&
      x - radius < ob.maxX &&
      z + radius > ob.minZ &&
      z - radius < ob.maxZ
    ) {
      return true;
    }
  }
  return false;
}

function moveWithCollision(pos, dx, dz, radius) {
  const limit = ARENA_HALF - 0.8 - radius;

  const nextX = THREE.MathUtils.clamp(pos.x + dx, -limit, limit);
  if (!collidesWithObstacle(nextX, pos.z, radius)) {
    pos.x = nextX;
  }

  const nextZ = THREE.MathUtils.clamp(pos.z + dz, -limit, limit);
  if (!collidesWithObstacle(pos.x, nextZ, radius)) {
    pos.z = nextZ;
  }
}

// ============================================
// Visual FX (Particles & Laser Tracers)
// ============================================
const particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

function spawnBurst(origin, colorHex, count = 12, speed = 7) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(particleGeo, mat);
    mesh.position.copy(origin);
    scene.add(mesh);
    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.3) * 2,
      (Math.random() - 0.5) * 2
    )
      .normalize()
      .multiplyScalar(speed * (0.4 + Math.random() * 0.8));
    particles.push({ mesh, vel, life: 0.38 + Math.random() * 0.25 });
  }
}

function spawnTracer(start, end) {
  const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
  const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
  const line = new THREE.Line(geo, mat);
  scene.add(line);
  tracers.push({ line, mat, life: 0.075 });
}

// ============================================
// Shooting & Reloading
// ============================================
function startReload() {
  if (isReloading || ammo === MAX_AMMO) return;
  isReloading = true;
  reloadTimer = RELOAD_TIME;
  sfx.playReload();
  updateHUD();
}

function fireWeapon() {
  if (isReloading || fireTimer > 0) return;
  if (ammo <= 0) {
    startReload();
    return;
  }

  ammo -= 1;
  fireTimer = FIRE_COOLDOWN;
  weaponRecoil = 0.12;
  muzzleLight.intensity = 4.5;
  sfx.playShoot();

  // Compute muzzle world position
  const muzzleWorld = new THREE.Vector3(0, 0.03, -0.58);
  weaponGroup.localToWorld(muzzleWorld);

  // Raycast from center of screen
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const enemyTargets = enemies.map((e) => e.group);
  const enemyHits = raycaster.intersectObjects(enemyTargets, true);
  const worldHits = raycaster.intersectObjects(worldMeshes, false);

  const worldDist = worldHits.length > 0 ? worldHits[0].distance : 120;
  let endPoint = raycaster.ray.origin
    .clone()
    .add(raycaster.ray.direction.clone().multiplyScalar(Math.min(worldDist, 90)));

  if (enemyHits.length > 0 && enemyHits[0].distance < worldDist) {
    const hit = enemyHits[0];
    endPoint = hit.point.clone();
    const enemy = hit.object.userData.enemy;
    if (enemy) {
      damageEnemy(enemy, 22, hit.point);
    }
  } else if (worldHits.length > 0) {
    spawnBurst(worldHits[0].point, 0x38bdf8, 5, 4);
  }

  spawnTracer(muzzleWorld, endPoint);

  if (ammo === 0) {
    startReload();
  } else {
    updateHUD();
  }
}

function damageEnemy(enemy, amount, hitPoint) {
  enemy.hp -= amount;
  enemy.hitFlashTimer = 0.08;
  enemy.bodyMat.emissive.setHex(0xffffff);
  flashHitmarker();
  sfx.playHit();
  spawnBurst(hitPoint, enemy.isHeavy ? 0xf59e0b : 0xf43f5e, 7, 5);

  if (enemy.hp <= 0) {
    const idx = enemies.indexOf(enemy);
    if (idx !== -1) {
      enemies.splice(idx, 1);
      scene.remove(enemy.group);
      sfx.playExplosion();
      spawnBurst(enemy.group.position, enemy.isHeavy ? 0xf59e0b : 0xf43f5e, 18, 9);

      score += enemy.points;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
      }

      if (enemies.length === 0) {
        waveTransitionTimer = 1.6;
        sfx.playWaveClear();
      }
      updateHUD();
    }
  }
}

function damagePlayer(amount) {
  if (gameState !== 'playing') return;
  hp -= amount;
  triggerDamageFlash();
  sfx.playHurt();

  if (hp <= 0) {
    hp = 0;
    endGame();
  }
  updateHUD();
}

// ============================================
// Enemy Projectiles
// ============================================
const projGeo = new THREE.SphereGeometry(0.18, 8, 8);
const projMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

function spawnEnemyProjectile(origin, targetPos) {
  const mesh = new THREE.Mesh(projGeo, projMat);
  mesh.position.copy(origin);
  scene.add(mesh);

  const dir = targetPos.clone().sub(origin).normalize();
  enemyProjectiles.push({
    mesh,
    vel: dir.multiplyScalar(17 + Math.min(wave * 0.8, 8)),
    life: 3.5,
  });
}

// ============================================
// Game Lifecycle
// ============================================
function resetGame() {
  clearDynamicEntities();
  score = 0;
  wave = 1;
  hp = 100;
  ammo = MAX_AMMO;
  isReloading = false;
  reloadTimer = 0;
  fireTimer = 0;
  waveTransitionTimer = 0;

  playerPos.set(0, PLAYER_HEIGHT, 6);
  verticalVel = 0;
  isGrounded = true;
  yaw = 0;
  pitch = 0;

  spawnWave(1);
  updateHUD();
}

function lockPointerAndPlay() {
  sfx.ensureContext();
  gameState = 'playing';
  setOverlays('playing');

  if (wrapper.requestPointerLock) {
    try {
      const maybePromise = wrapper.requestPointerLock();
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {
          // Pointer lock unavailable (e.g. embedded webview); keep playing with fallback look controls
        });
      }
    } catch {
      // Ignore pointer lock errors and continue in fallback mode
    }
  }
}

function endGame() {
  gameState = 'gameover';
  isMouseDown = false;
  if (document.pointerLockElement) {
    document.exitPointerLock();
  }
  finalScoreEl.textContent = String(score);
  finalWaveEl.textContent = String(wave);
  finalBestEl.textContent = String(bestScore);
  setOverlays('gameover');
}

// ============================================
// Input & UI Event Listeners
// ============================================
let pointerLockActive = false;

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === wrapper;
  if (locked) {
    pointerLockActive = true;
    gameState = 'playing';
    setOverlays('playing');
  } else if (pointerLockActive) {
    pointerLockActive = false;
    if (gameState === 'playing') {
      gameState = 'paused';
      isMouseDown = false;
      setOverlays('paused');
    }
  }
});

document.addEventListener('mousemove', (e) => {
  if (gameState !== 'playing') return;
  if (pointerLockActive || e.buttons === 2) {
    const sensitivity = 0.0022;
    yaw -= e.movementX * sensitivity;
    pitch -= e.movementY * sensitivity;
    pitch = THREE.MathUtils.clamp(pitch, -Math.PI / 2 + 0.08, Math.PI / 2 - 0.08);
  }
});

wrapper.addEventListener('contextmenu', (e) => {
  if (gameState === 'playing') e.preventDefault();
});

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (gameState === 'playing') {
    if (e.code === 'Space') e.preventDefault();
    if (e.code === 'KeyR') startReload();
    if (e.code === 'Escape' && !pointerLockActive) {
      gameState = 'paused';
      isMouseDown = false;
      setOverlays('paused');
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

wrapper.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  if (gameState === 'playing') {
    isMouseDown = true;
    fireWeapon();
  }
});

window.addEventListener('mouseup', () => {
  isMouseDown = false;
});

btnStart.addEventListener('click', () => {
  resetGame();
  lockPointerAndPlay();
});

btnResume.addEventListener('click', () => {
  lockPointerAndPlay();
});

btnRestartPause.addEventListener('click', () => {
  resetGame();
  lockPointerAndPlay();
});

btnRestart.addEventListener('click', () => {
  resetGame();
  lockPointerAndPlay();
});

btnMute.addEventListener('click', (e) => {
  e.stopPropagation();
  const muted = sfx.toggleMute();
  btnMute.textContent = muted ? '音效: 关' : '音效: 开';
});

btnFullscreen.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!document.fullscreenElement) {
    wrapper.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// ============================================
// Main Simulation Loop
// ============================================
const clock = new THREE.Clock();

function update(dt) {
  // Weapon cooldown & reload
  if (fireTimer > 0) fireTimer -= dt;
  if (muzzleLight.intensity > 0) {
    muzzleLight.intensity = Math.max(0, muzzleLight.intensity - dt * 38);
  }

  if (isReloading) {
    reloadTimer -= dt;
    if (reloadTimer <= 0) {
      isReloading = false;
      ammo = MAX_AMMO;
      updateHUD();
    }
  } else if (isMouseDown && fireTimer <= 0) {
    fireWeapon();
  }

  // Optional keyboard look fallback
  const turnSpeed = 2.1;
  if (keys['ArrowLeft']) yaw += turnSpeed * dt;
  if (keys['ArrowRight']) yaw -= turnSpeed * dt;
  if (keys['ArrowUp']) pitch = Math.min(Math.PI / 2 - 0.08, pitch + turnSpeed * 0.7 * dt);
  if (keys['ArrowDown']) pitch = Math.max(-Math.PI / 2 + 0.08, pitch - turnSpeed * 0.7 * dt);

  // Player Movement
  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const moveDir = new THREE.Vector3();

  if (keys['KeyW']) moveDir.add(forward);
  if (keys['KeyS']) moveDir.sub(forward);
  if (keys['KeyD']) moveDir.add(right);
  if (keys['KeyA']) moveDir.sub(right);

  const isMoving = moveDir.lengthSq() > 0;
  if (isMoving) {
    moveDir.normalize();
    const speed = keys['ShiftLeft'] || keys['ShiftRight'] ? 12.2 : 8.2;
    moveWithCollision(playerPos, moveDir.x * speed * dt, moveDir.z * speed * dt, PLAYER_RADIUS);
    if (isGrounded) walkBobTime += dt * (speed > 10 ? 12 : 8.5);
  }

  // Jump & Gravity
  if (keys['Space'] && isGrounded) {
    verticalVel = 7.4;
    isGrounded = false;
  }
  verticalVel -= 20 * dt;
  playerPos.y += verticalVel * dt;
  if (playerPos.y <= PLAYER_HEIGHT) {
    playerPos.y = PLAYER_HEIGHT;
    verticalVel = 0;
    isGrounded = true;
  }

  // Sync camera
  camera.position.copy(playerPos);
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;

  // Weapon bob & recoil animation
  weaponRecoil = THREE.MathUtils.lerp(weaponRecoil, 0, Math.min(1, dt * 16));
  const bobX = isMoving && isGrounded ? Math.cos(walkBobTime) * 0.012 : 0;
  const bobY = isMoving && isGrounded ? Math.abs(Math.sin(walkBobTime)) * 0.015 : 0;
  const reloadDip = isReloading ? -0.12 : 0;

  weaponGroup.position.set(
    weaponBasePos.x + bobX,
    weaponBasePos.y - bobY + reloadDip,
    weaponBasePos.z + weaponRecoil
  );
  weaponGroup.rotation.x = isReloading ? -0.45 : weaponRecoil * 1.4;

  // Wave Transition
  if (waveTransitionTimer > 0) {
    waveTransitionTimer -= dt;
    if (waveTransitionTimer <= 0 && enemies.length === 0) {
      wave += 1;
      hp = Math.min(100, hp + 25);
      spawnWave(wave);
    }
  }

  // Update Enemies
  for (const e of enemies) {
    e.bobPhase += dt * 3;
    e.group.position.y = e.baseY + Math.sin(e.bobPhase) * 0.22;
    e.ringMesh.rotation.z += dt * 2.4;
    e.bodyMesh.rotation.y += dt * 1.2;

    if (e.hitFlashTimer > 0) {
      e.hitFlashTimer -= dt;
      if (e.hitFlashTimer <= 0) e.bodyMat.emissive.setHex(0x000000);
    }

    const toPlayer = new THREE.Vector3(
      playerPos.x - e.group.position.x,
      0,
      playerPos.z - e.group.position.z
    );
    const dist = toPlayer.length();

    if (dist > 0.01) {
      e.group.lookAt(playerPos.x, e.group.position.y, playerPos.z);
    }

    // Move toward player until optimal engagement range
    const stopDist = e.isHeavy ? 9.5 : 7.0;
    if (dist > stopDist) {
      toPlayer.normalize();
      moveWithCollision(
        e.group.position,
        toPlayer.x * e.speed * dt,
        toPlayer.z * e.speed * dt,
        e.isHeavy ? 1.05 : 0.8
      );
    }

    // Contact damage if too close
    if (dist < 1.65) {
      damagePlayer(18 * dt);
    }

    // Ranged attack
    e.shootCooldown -= dt;
    if (e.shootCooldown <= 0 && dist < 34) {
      e.shootCooldown = e.isHeavy ? 1.55 : 2.1;
      const aimTarget = playerPos.clone();
      aimTarget.y -= 0.25;
      spawnEnemyProjectile(e.group.position, aimTarget);
    }
  }

  // Update Enemy Projectiles
  for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
    const p = enemyProjectiles[i];
    p.life -= dt;
    p.mesh.position.addScaledVector(p.vel, dt);

    const pos = p.mesh.position;
    let remove = p.life <= 0 || Math.abs(pos.x) > ARENA_HALF || Math.abs(pos.z) > ARENA_HALF;

    if (!remove && collidesWithObstacle(pos.x, pos.z, 0.2)) {
      spawnBurst(pos, 0xf43f5e, 4, 3);
      remove = true;
    }

    if (!remove) {
      const dx = pos.x - playerPos.x;
      const dy = pos.y - (playerPos.y - 0.35);
      const dz = pos.z - playerPos.z;
      if (dx * dx + dy * dy + dz * dz < 0.85 * 0.85) {
        damagePlayer(12);
        remove = true;
      }
    }

    if (remove) {
      scene.remove(p.mesh);
      enemyProjectiles.splice(i, 1);
    }
  }

  // Update Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    pt.mesh.position.addScaledVector(pt.vel, dt);
    pt.vel.y -= 12 * dt;
    pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 2));
    if (pt.life <= 0) {
      scene.remove(pt.mesh);
      particles.splice(i, 1);
    }
  }

  // Update Tracers
  for (let i = tracers.length - 1; i >= 0; i--) {
    const tr = tracers[i];
    tr.life -= dt;
    tr.mat.opacity = Math.max(0, tr.life / 0.075);
    if (tr.life <= 0) {
      scene.remove(tr.line);
      tr.line.geometry.dispose();
      tr.mat.dispose();
      tracers.splice(i, 1);
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (gameState === 'playing') {
    update(dt);
  } else {
    // Gentle idle orbit camera on start screen so the 3D arena looks alive!
    if (gameState === 'start') {
      const t = performance.now() * 0.00025;
      camera.position.set(Math.sin(t) * 16, 6.5, Math.cos(t) * 16);
      camera.lookAt(0, 1.5, 0);
    }
  }

  renderer.render(scene, camera);
}

// Initialize HUD and start render loop
updateHUD();
setOverlays('start');
animate();
