import * as THREE from "three";
import { stickerGrid } from "./face-art.js";

export const CUBIE_SIZE = 0.92;
export const CUBIE_GAP = 1.0;

const INNER_COLOR = 0x1a1a1a;

/** @type {Record<'U'|'D'|'F'|'B'|'R'|'L', THREE.Texture> | null} */
let faceTextures = null;

/** @type {Record<string, { axis: 'x'|'y'|'z', layer: number, dir: 1|-1 }>} */
export const MOVE_TABLE = {
  R: { axis: "x", layer: 1, dir: 1 },
  "R'": { axis: "x", layer: 1, dir: -1 },
  R2: { axis: "x", layer: 1, dir: 1, half: true },
  L: { axis: "x", layer: -1, dir: -1 },
  "L'": { axis: "x", layer: -1, dir: 1 },
  L2: { axis: "x", layer: -1, dir: 1, half: true },
  U: { axis: "y", layer: 1, dir: 1 },
  "U'": { axis: "y", layer: 1, dir: -1 },
  U2: { axis: "y", layer: 1, dir: 1, half: true },
  D: { axis: "y", layer: -1, dir: -1 },
  "D'": { axis: "y", layer: -1, dir: 1 },
  D2: { axis: "y", layer: -1, dir: 1, half: true },
  F: { axis: "z", layer: 1, dir: 1 },
  "F'": { axis: "z", layer: 1, dir: -1 },
  F2: { axis: "z", layer: 1, dir: 1, half: true },
  B: { axis: "z", layer: -1, dir: -1 },
  "B'": { axis: "z", layer: -1, dir: 1 },
  B2: { axis: "z", layer: -1, dir: 1, half: true },
};

export const FACE_MOVES = {
  R: ["R", "R'", "R2"],
  L: ["L", "L'", "L2"],
  U: ["U", "U'", "U2"],
  D: ["D", "D'", "D2"],
  F: ["F", "F'", "F2"],
  B: ["B", "B'", "B2"],
};

export function inverseMove(move) {
  if (move.endsWith("2")) return move;
  if (move.endsWith("'")) return move.slice(0, -1);
  return `${move}'`;
}

export function setFaceTextures(textures) {
  faceTextures = textures;
}

function innerMaterial() {
  return new THREE.MeshBasicMaterial({ color: INNER_COLOR });
}

function stickerMaterial(faceKey, x, y, z) {
  if (!faceTextures?.[faceKey]) {
    return innerMaterial();
  }
  const { col, row } = stickerGrid(faceKey, x, y, z);
  const map = faceTextures[faceKey].clone();
  map.repeat.set(1 / 3, 1 / 3);
  map.offset.set(col / 3, (2 - row) / 3);
  map.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({ map, color: 0xffffff });
  mat.userData.baseHex = 0xffffff;
  return mat;
}

function solvedStickerMaterials(x, y, z) {
  return {
    px: x === 1 ? stickerMaterial("R", x, y, z) : innerMaterial(),
    nx: x === -1 ? stickerMaterial("L", x, y, z) : innerMaterial(),
    py: y === 1 ? stickerMaterial("U", x, y, z) : innerMaterial(),
    ny: y === -1 ? stickerMaterial("D", x, y, z) : innerMaterial(),
    pz: z === 1 ? stickerMaterial("F", x, y, z) : innerMaterial(),
    nz: z === -1 ? stickerMaterial("B", x, y, z) : innerMaterial(),
  };
}

function buildCubieMesh(stickers) {
  const geo = new THREE.BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE);
  const mats = [stickers.px, stickers.nx, stickers.py, stickers.ny, stickers.pz, stickers.nz];
  return new THREE.Mesh(geo, mats);
}

/** 與動畫用的 setFromAxisAngle 相同（右手定則） */
function rotateGrid(vec, axis, dir) {
  const angle = (Math.PI / 2) * dir;
  const out = vec.clone().applyAxisAngle(axisVector(axis), angle);
  out.x = Math.round(out.x);
  out.y = Math.round(out.y);
  out.z = Math.round(out.z);
  return out;
}

function axisVector(axis) {
  if (axis === "x") return new THREE.Vector3(1, 0, 0);
  if (axis === "y") return new THREE.Vector3(0, 1, 0);
  return new THREE.Vector3(0, 0, 1);
}

export class RubiksCube {
  constructor() {
    /** @type {THREE.Group} */
    this.group = new THREE.Group();
    /** @type {{ mesh: THREE.Mesh, grid: THREE.Vector3, quat: THREE.Quaternion }[]} */
    this.cubies = [];
    this.busy = false;
    /** @type {string[]} */
    this.queue = [];
    /** @type {string[]} */
    this.history = [];
    this.onMoveComplete = null;
  }

  setFaceTextures(textures) {
    setFaceTextures(textures);
  }

  buildSolved() {
    this.group.clear();
    this.cubies = [];

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const grid = new THREE.Vector3(x, y, z);
          const mesh = buildCubieMesh(solvedStickerMaterials(x, y, z));
          mesh.position.copy(grid).multiplyScalar(CUBIE_GAP);
          mesh.userData.cubie = true;
          this.group.add(mesh);
          this.cubies.push({ mesh, grid, quat: new THREE.Quaternion() });
        }
      }
    }
  }

  getLayerCubies(axis, layer) {
    return this.cubies.filter((c) => {
      if (axis === "x") return Math.round(c.grid.x) === layer;
      if (axis === "y") return Math.round(c.grid.y) === layer;
      return Math.round(c.grid.z) === layer;
    });
  }

  enqueue(move) {
    return new Promise((resolve) => {
      this.queue.push({ move, resolve });
      this._pump();
    });
  }

  async _pump() {
    if (this.busy || this.queue.length === 0) return;
    this.busy = true;
    const { move, resolve } = this.queue.shift();
    await this._animateMove(move);
    this.history.push(move);
    this.onMoveComplete?.(move);
    resolve();
    this.busy = false;
    this._pump();
  }

  async undo() {
    if (this.history.length === 0 || this.busy) return;
    const last = this.history.pop();
    this.queue.unshift({ move: inverseMove(last), resolve: () => {} });
    const popped = this.queue.shift();
    await this._animateMove(popped.move);
    this.onMoveComplete?.(popped.move);
    popped.resolve();
  }

  async _animateMove(move) {
    const spec = MOVE_TABLE[move];
    if (!spec) return;

    const { axis, layer, dir } = spec;
    const turns = spec.half ? 2 : 1;
    for (let t = 0; t < turns; t++) {
      await this._animateLayer(axis, layer, dir);
    }
  }

  _animateLayer(axis, layer, dir) {
    const layerCubies = this.getLayerCubies(axis, layer);
    const pivot = new THREE.Group();
    this.group.add(pivot);

    for (const cubie of layerCubies) {
      pivot.attach(cubie.mesh);
    }

    const axisVec = axisVector(axis);
    const targetAngle = (Math.PI / 2) * dir;
    const start = { angle: 0 };

    return new Promise((resolve) => {
      const duration = 180;
      const startTime = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const angle = targetAngle * eased;
        pivot.setRotationFromAxisAngle(axisVec, angle);

        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          pivot.setRotationFromAxisAngle(axisVec, targetAngle);

          for (const cubie of layerCubies) {
            cubie.grid = rotateGrid(cubie.grid, axis, dir);
            this.group.attach(cubie.mesh);
            cubie.mesh.getWorldQuaternion(cubie.quat);
            cubie.mesh.position.copy(cubie.grid).multiplyScalar(CUBIE_GAP);
            cubie.mesh.quaternion.copy(cubie.quat);
          }

          this.group.remove(pivot);
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });
  }

  async scramble(length = 22) {
    const moves = Object.keys(MOVE_TABLE).filter((m) => !m.includes("2"));
    const seq = [];
    let prev = "";

    for (let i = 0; i < length; i++) {
      let pick;
      do {
        pick = moves[Math.floor(Math.random() * moves.length)];
      } while (pick[0] === prev[0]);
      seq.push(pick);
      prev = pick;
    }

    this.history = [];
    for (const m of seq) {
      await this.enqueue(m);
    }
    return seq;
  }

  reset() {
    this.queue = [];
    this.history = [];
    this.busy = false;
    this.buildSolved();
  }

  faceFromNormal(normal) {
    const n = normal.clone().normalize();
    const ax = Math.abs(n.x);
    const ay = Math.abs(n.y);
    const az = Math.abs(n.z);

    if (ax >= ay && ax >= az) return n.x > 0 ? "R" : "L";
    if (ay >= az) return n.y > 0 ? "U" : "D";
    return n.z > 0 ? "F" : "B";
  }

  moveFromFace(face, clockwise = true) {
    const map = {
      R: clockwise ? "R" : "R'",
      L: clockwise ? "L" : "L'",
      U: clockwise ? "U" : "U'",
      D: clockwise ? "D" : "D'",
      F: clockwise ? "F" : "F'",
      B: clockwise ? "B" : "B'",
    };
    return map[face];
  }
}
