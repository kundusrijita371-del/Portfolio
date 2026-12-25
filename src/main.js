import * as THREE from 'three';
import './style.css';
import { CAMERA_PRESETS } from './data/portfolioData.js';
import { buildCozyRoom } from './scene/roomBuilder.js';
import { RoomCameraController } from './scene/cameraController.js';
import { createDialogManager } from './ui/dialogManager.js';

const canvas = document.getElementById('room-canvas');
const hoverLabel = document.getElementById('hover-label');
const elevationReadout = document.getElementById('elevation-readout');
const srAnnouncer = document.getElementById('sr-announcer');
const heroCard = document.getElementById('hero-card');
const heroCollapseBtn = document.getElementById('hero-collapse-btn');
const themeToggleBtn = document.getElementById('theme-toggle');

// --- Renderer & Scene ---
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf6eadc);

function getResponsiveFov(aspect) {
  if (aspect < 0.7) return 76;
  if (aspect < 1.0) return 66;
  return 52;
}

const initialAspect = window.innerWidth / window.innerHeight;
const camera = new THREE.PerspectiveCamera(getResponsiveFov(initialAspect), initialAspect, 0.1, 50);

const { interactiveObjects, animated } = buildCozyRoom(scene);

const controller = new RoomCameraController(camera, canvas, (label) => {
  elevationReadout.textContent = label;
});

function navigateTo(stationId) {
  const preset = CAMERA_PRESETS[stationId];
  if (!preset) return;

  if (stationId === 'projects' || stationId === 'academics' || stationId === 'communities') {
    animated.doorTargetAngle = -Math.PI * 0.58;
  } else if (stationId === 'home') {
    animated.doorTargetAngle = 0;
  }

  controller.flyTo(preset.pos, preset.target);

  document.querySelectorAll('.nav-pill').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.nav === stationId);
  });

  if (stationId !== 'home') {
    heroCard.classList.add('is-minimized');
  } else {
    heroCard.classList.remove('is-minimized');
  }

  srAnnouncer.textContent = `Moved camera to ${preset.label}`;
}

const dialogManager = createDialogManager(navigateTo);

// --- Navigation & UI Events ---
document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', () => {
    const targetId = el.dataset.nav;
    navigateTo(targetId);
    if (
      targetId === 'about' ||
      targetId === 'contact' ||
      targetId === 'memory' ||
      targetId === 'academics' ||
      targetId === 'skills' ||
      targetId === 'communities' ||
      targetId === 'achievements'
    ) {
      setTimeout(() => dialogManager.open(targetId), 650);
    }
  });
});

document.querySelectorAll('[data-open]').forEach((el) => {
  el.addEventListener('click', () => dialogManager.open(el.dataset.open));
});

heroCollapseBtn.addEventListener('click', () => {
  heroCard.classList.add('is-minimized');
});

// D-Pad Hold-to-Move (Horizontal & Vertical)
const moveMap = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, 1],
  down: [0, -1],
};

document.querySelectorAll('[data-move]').forEach((btn) => {
  const [mx, my] = moveMap[btn.dataset.move];
  const start = (e) => {
    e.preventDefault();
    controller.setDpad(mx, my);
  };
  const stop = () => controller.setDpad(0, 0);

  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') start(e);
  });
  btn.addEventListener('keyup', stop);
});

// Day / Night Theme Toggle
let isNight = false;
themeToggleBtn.addEventListener('click', () => {
  isNight = !isNight;
  document.documentElement.setAttribute('data-theme', isNight ? 'night' : 'day');
  themeToggleBtn.setAttribute('aria-pressed', String(isNight));
  themeToggleBtn.setAttribute(
    'aria-label',
    isNight ? 'Switch to warm daylight mode' : 'Switch to cozy night mode'
  );

  scene.background.setHex(isNight ? 0x221a24 : 0xf6eadc);
  animated.lights.hemiLight.intensity = isNight ? 0.35 : 1.05;
  animated.lights.sunLight.intensity = isNight ? 0.25 : 1.15;
  animated.lights.deskLampLight.intensity = isNight ? 2.6 : 1.3;
  animated.lights.fairyLight.intensity = isNight ? 2.0 : 0.9;
  animated.windowPaneMat.map = isNight ? animated.dayTextures.night : animated.dayTextures.day;
  animated.windowPaneMat.needsUpdate = true;
});

// --- Raycasting for Hover & Click ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hoveredStation = null;

function getHitStation(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveObjects, false);
  return hits.length > 0 ? hits[0].object : null;
}

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || controller.isDragging) {
    hoverLabel.hidden = true;
    return;
  }
  const hit = getHitStation(e.clientX, e.clientY);

  if (hit) {
    hoveredStation = hit.userData.stationId;
    hoverLabel.textContent =
      hoveredStation === 'window'
        ? animated.windowOpen
          ? 'Click to close window 🪟'
          : 'Click to open window 🪟'
        : hit.userData.label;
    hoverLabel.style.left = `${e.clientX}px`;
    hoverLabel.style.top = `${e.clientY}px`;
    hoverLabel.hidden = false;
    canvas.style.cursor = 'pointer';
  } else {
    hoveredStation = null;
    hoverLabel.hidden = true;
    canvas.style.cursor = 'grab';
  }
});

canvas.addEventListener('click', (e) => {
  if (controller.hasDragged) return;
  const hit = getHitStation(e.clientX, e.clientY);
  const station = hit ? hit.userData.stationId : hoveredStation;
  if (!station) {
    // Clicking/tapping empty space in front smoothly walks forward
    controller.stepForward(1.6);
    return;
  }

  if (station === 'library-door') {
    navigateTo('projects');
    return;
  }
  if (station === 'window') {
    animated.windowOpen = !animated.windowOpen;
    animated.windowTargetAngle = animated.windowOpen ? Math.PI * 0.56 : 0;
    hoverLabel.textContent = animated.windowOpen
      ? 'Click to close window 🪟'
      : 'Click to open window 🪟';
    srAnnouncer.textContent = animated.windowOpen ? 'Window opened' : 'Window closed';
    return;
  }
  if (station === 'academics') {
    navigateTo('academics');
    setTimeout(() => dialogManager.open('academics'), 700);
    return;
  }
  dialogManager.open(station);
});

// --- Resize ---
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / h;
  camera.fov = getResponsiveFov(aspect);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// --- Animation Loop ---
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  controller.update(dt);

  if (animated.libraryDoorPivot) {
    const doorLerp = 1 - Math.exp(-3.6 * dt);
    animated.libraryDoorPivot.rotation.y +=
      (animated.doorTargetAngle - animated.libraryDoorPivot.rotation.y) * doorLerp;
  }

  if (animated.windowLeftPivot && animated.windowRightPivot) {
    const winLerp = 1 - Math.exp(-4.2 * dt);
    animated.windowLeftPivot.rotation.y +=
      (-animated.windowTargetAngle - animated.windowLeftPivot.rotation.y) * winLerp;
    animated.windowRightPivot.rotation.y +=
      (animated.windowTargetAngle - animated.windowRightPivot.rotation.y) * winLerp;
  }

  if (!prefersReducedMotion) {
    if (animated.catBody) {
      animated.catBody.scale.y = 1.12 + Math.sin(elapsed * 2.1) * 0.035;
    }

    animated.steamParticles.forEach((p) => {
      const cycle = (elapsed * 0.45 + p.userData.phase) % 1;
      p.position.y = p.userData.baseY + cycle * 0.45;
      p.material.opacity = (1 - cycle) * 0.45;
    });

    animated.fairyBulbs.forEach((b) => {
      b.material.emissiveIntensity = (isNight ? 1.15 : 0.7) + Math.sin(elapsed * 2.6 + b.userData.phase) * 0.25;
    });

    animated.hangingStars.forEach((pivot) => {
      pivot.rotation.z = Math.sin(elapsed * 1.1 + pivot.userData.phase) * 0.08;
      pivot.userData.starMat.emissiveIntensity =
        (isNight ? 0.95 : 0.35) + Math.sin(elapsed * 2.0 + pivot.userData.phase) * 0.12;
    });
  }

  renderer.render(scene, camera);
}

animate();
