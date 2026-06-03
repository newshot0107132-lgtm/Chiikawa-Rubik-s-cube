import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createChiikawaTextures } from "./face-art.js";
import { RubiksCube, FACE_MOVES, MOVE_TABLE } from "./rubiks.js";

const wrap = document.getElementById("canvas-wrap");
const timerEl = document.getElementById("timer");
const moveCountEl = document.getElementById("move-count");
const btnScramble = document.getElementById("btn-scramble");
const btnReset = document.getElementById("btn-reset");
const btnUndo = document.getElementById("btn-undo");
const faceButtons = document.getElementById("face-buttons");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f1117);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(5, 4.5, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
wrap.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 4;
controls.maxDistance = 14;
controls.mouseButtons = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN,
};

const cube = new RubiksCube();
scene.add(cube.group);

function initCube() {
  const textures = createChiikawaTextures();
  cube.setFaceTextures(textures);
  cube.buildSolved();
}

initCube();

let moveCount = 0;
let timerStart = null;
let timerId = null;
let animating = false;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const HIGHLIGHT_LERP = 0.45;
const _highlightWhite = new THREE.Color(0xffffff);

let hoveredLayerKey = null;
/** @type {typeof cube.cubies} */
let highlightedCubies = [];

const hint = document.createElement("div");
hint.className = "hint-overlay";
hint.textContent = "拖曳空白處旋轉視角 · 滑鼠指向即高亮該面層 · 左鍵順時針 · 右鍵逆時針";
wrap.appendChild(hint);

function resize() {
  const { width, height } = wrap.getBoundingClientRect();
  camera.aspect = width / Math.max(height, 1);
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
resize();
window.addEventListener("resize", resize);

function layerKey(axis, layer) {
  return `${axis}:${layer}`;
}

function layerFromFace(face) {
  const spec = MOVE_TABLE[face];
  return { axis: spec.axis, layer: spec.layer, key: layerKey(spec.axis, spec.layer) };
}

function clearLayerHighlight() {
  for (const cubie of highlightedCubies) {
    setCubieHighlight(cubie, false);
  }
  highlightedCubies = [];
  hoveredLayerKey = null;
}

function setUiBusy(busy) {
  animating = busy;
  btnScramble.disabled = busy;
  btnReset.disabled = busy;
  btnUndo.disabled = busy || cube.history.length === 0;
  faceButtons.querySelectorAll("button").forEach((b) => (b.disabled = busy));
  if (busy) clearLayerHighlight();
}

function cacheBaseColor(mat) {
  if (mat.userData.baseHex === undefined) {
    mat.userData.baseHex = mat.color.getHex();
  }
}

function setCubieHighlight(cubie, on) {
  for (const mat of cubie.mesh.material) {
    cacheBaseColor(mat);
    const base = new THREE.Color(mat.userData.baseHex);
    if (on) mat.color.copy(base).lerp(_highlightWhite, HIGHLIGHT_LERP);
    else mat.color.copy(base);
  }
}

function setLayerHighlight(face) {
  const { axis, layer, key } = layerFromFace(face);
  if (key === hoveredLayerKey) return;

  clearLayerHighlight();
  hoveredLayerKey = key;
  highlightedCubies = cube.getLayerCubies(axis, layer);
  for (const cubie of highlightedCubies) {
    setCubieHighlight(cubie, true);
  }
}

function startTimerIfNeeded() {
  if (timerStart !== null) return;
  timerStart = performance.now();
  timerId = setInterval(() => {
    const sec = (performance.now() - timerStart) / 1000;
    timerEl.textContent = sec.toFixed(2);
  }, 50);
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

function resetTimer() {
  stopTimer();
  timerStart = null;
  timerEl.textContent = "0.00";
}

async function applyMove(notation, { record = true } = {}) {
  if (!MOVE_TABLE[notation] || cube.busy || animating) return;
  setUiBusy(true);
  clearLayerHighlight();
  startTimerIfNeeded();
  await cube.enqueue(notation);
  if (record) {
    moveCount += 1;
    moveCountEl.textContent = String(moveCount);
  }
  setUiBusy(false);
  btnUndo.disabled = cube.history.length === 0;
}

cube.onMoveComplete = () => {
  btnUndo.disabled = cube.history.length === 0;
};

function buildFaceButtons() {
  for (const [face, moves] of Object.entries(FACE_MOVES)) {
    for (const move of moves) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = move.replace("'", "");
      if (move.includes("'")) btn.classList.add("prime");
      if (move.includes("2")) btn.textContent = move;
      btn.title = move;
      btn.addEventListener("click", () => applyMove(move));
      faceButtons.appendChild(btn);
    }
  }
}
buildFaceButtons();

btnScramble.addEventListener("click", async () => {
  setUiBusy(true);
  resetTimer();
  moveCount = 0;
  moveCountEl.textContent = "0";
  await cube.scramble(22);
  startTimerIfNeeded();
  setUiBusy(false);
});

btnReset.addEventListener("click", () => {
  cube.reset();
  resetTimer();
  moveCount = 0;
  moveCountEl.textContent = "0";
  setUiBusy(false);
});

btnUndo.addEventListener("click", async () => {
  if (cube.history.length === 0) return;
  setUiBusy(true);
  await cube.undo();
  moveCount = Math.max(0, moveCount - 1);
  moveCountEl.textContent = String(moveCount);
  setUiBusy(false);
});

function moveFromKey(key, shiftKey) {
  const k = key.toUpperCase();
  if (!"UDLRFB".includes(k)) return null;
  if (shiftKey) return `${k}'`;
  return k;
}

window.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;
  const move = moveFromKey(e.key, e.shiftKey);
  if (move) {
    e.preventDefault();
    applyMove(move);
  }
});

function pointerToNdc(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
}

function pickCubie(clientX, clientY) {
  pointerToNdc(clientX, clientY);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(cube.group.children, false)[0] || null;
}

function faceFromHit(hit) {
  const worldNormal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize();
  const pos = hit.object.position;
  if (worldNormal.dot(pos) < 0) worldNormal.negate();
  return cube.faceFromNormal(worldNormal);
}

function updateHover(clientX, clientY) {
  if (animating || cube.busy) {
    clearLayerHighlight();
    return;
  }

  const hit = pickCubie(clientX, clientY);
  if (!hit) {
    clearLayerHighlight();
    return;
  }

  setLayerHighlight(faceFromHit(hit));
}

renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());

renderer.domElement.addEventListener(
  "pointerdown",
  (e) => {
    if (animating || cube.busy) return;
    if (e.button !== 0 && e.button !== 2) return;

    const hit = pickCubie(e.clientX, e.clientY);
    if (!hit) return;

    e.preventDefault();
    e.stopPropagation();

    const face = faceFromHit(hit);
    const clockwise = e.button === 2;
    applyMove(cube.moveFromFace(face, clockwise));
  },
  true
);

renderer.domElement.addEventListener("pointermove", (e) => {
  updateHover(e.clientX, e.clientY);
});

renderer.domElement.addEventListener("pointerleave", () => {
  clearLayerHighlight();
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
