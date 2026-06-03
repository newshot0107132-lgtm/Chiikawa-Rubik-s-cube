import * as THREE from "three";

const SIZE = 512;

/** 六面對應六位吉伊卡哇風格角色；每面獨立底色（復原時易辨認） */
const CHARACTERS = [
  {
    face: "U",
    name: "吉伊",
    bg: "#ffffff",
    draw: drawChiikawa,
  },
  {
    face: "D",
    name: "小八",
    bg: "#ffdd00",
    draw: drawHachiware,
  },
  {
    face: "F",
    name: "烏薩奇",
    bg: "#00c853",
    draw: drawUsagi,
  },
  {
    face: "B",
    name: "栗子",
    bg: "#2979ff",
    draw: drawKurimanju,
  },
  {
    face: "R",
    name: "海獺",
    bg: "#ff1744",
    draw: drawRakko,
  },
  {
    face: "L",
    name: "飛鼠",
    bg: "#ff6d00",
    draw: drawMomonga,
  },
];

function gridLines(ctx) {
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 3;
  for (let i = 1; i < 3; i++) {
    const t = (i * SIZE) / 3;
    ctx.beginPath();
    ctx.moveTo(t, 0);
    ctx.lineTo(t, SIZE);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, t);
    ctx.lineTo(SIZE, t);
    ctx.stroke();
  }
}

function label(ctx, name, bg) {
  const dark =
    bg === "#2979ff" || bg === "#00c853" || bg === "#ff1744" || bg === "#ff6d00";
  ctx.fillStyle = dark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.8)";
  ctx.fillRect(0, SIZE - 44, SIZE, 44);
  ctx.fillStyle = dark ? "#fff" : "#222";
  ctx.font = "bold 28px 'Microsoft JhengHei', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(name, SIZE / 2, SIZE - 12);
}

function drawChiikawa(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2 - 20;
  ctx.fillStyle = "#fffdf8";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 30, 130, 120, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a4a4a";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#8ecae6";
  ctx.beginPath();
  ctx.ellipse(cx - 55, cy - 50, 28, 48, -0.4, 0, Math.PI * 2);
  ctx.ellipse(cx + 55, cy - 50, 28, 48, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2d2d2d";
  ctx.beginPath();
  ctx.arc(cx - 35, cy + 10, 8, 0, Math.PI * 2);
  ctx.arc(cx + 35, cy + 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a4a4a";
  ctx.beginPath();
  ctx.arc(cx, cy + 35, 18, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = "#e8989a";
  ctx.beginPath();
  ctx.arc(cx - 55, cy + 35, 16, 0, Math.PI * 2);
  ctx.arc(cx + 55, cy + 35, 16, 0, Math.PI * 2);
  ctx.fill();
}

function drawHachiware(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2 - 15;
  ctx.fillStyle = "#fffdf8";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 35, 125, 115, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a4a4a";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#7eb8da";
  ctx.beginPath();
  ctx.ellipse(cx - 60, cy - 55, 32, 55, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.beginPath();
  ctx.moveTo(cx + 40, cy - 70);
  ctx.lineTo(cx + 95, cy - 95);
  ctx.lineTo(cx + 70, cy - 35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2d2d2d";
  ctx.beginPath();
  ctx.arc(cx - 32, cy + 15, 9, 0, Math.PI * 2);
  ctx.arc(cx + 32, cy + 15, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 8);
  ctx.lineTo(cx + 8, cy + 28);
  ctx.stroke();
  ctx.fillStyle = "#e8989a";
  ctx.beginPath();
  ctx.arc(cx - 50, cy + 40, 14, 0, Math.PI * 2);
  ctx.arc(cx + 50, cy + 40, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawUsagi(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  ctx.fillStyle = "#ffe566";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 40, 120, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5c4a00";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffee99";
  ctx.fillRect(cx - 22, cy - 130, 44, 95);
  ctx.fillRect(cx + 38, cy - 125, 44, 90);
  ctx.strokeRect(cx - 22, cy - 130, 44, 95);
  ctx.strokeRect(cx + 38, cy - 125, 44, 90);
  ctx.fillStyle = "#2d2d2d";
  ctx.beginPath();
  ctx.arc(cx - 30, cy + 25, 10, 0, Math.PI * 2);
  ctx.arc(cx + 30, cy + 25, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5c4a00";
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy + 55);
  ctx.quadraticCurveTo(cx, cy + 75, cx + 20, cy + 50);
  ctx.stroke();
  ctx.fillStyle = "#ff9999";
  ctx.beginPath();
  ctx.arc(cx - 48, cy + 50, 15, 0, Math.PI * 2);
  ctx.arc(cx + 48, cy + 50, 15, 0, Math.PI * 2);
  ctx.fill();
}

function drawKurimanju(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2 + 10;
  ctx.fillStyle = "#a67c52";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 20, 140, 125, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8b6344";
  ctx.beginPath();
  ctx.ellipse(cx - 40, cy - 30, 35, 28, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 50, cy - 20, 30, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2d2d2d";
  ctx.beginPath();
  ctx.arc(cx - 38, cy + 15, 9, 0, Math.PI * 2);
  ctx.arc(cx + 38, cy + 15, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3d2817";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy + 45, 12, 0.1, Math.PI - 0.1);
  ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 80, 90, 25, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRakko(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  ctx.fillStyle = "#8d6e63";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 35, 125, 105, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a1887f";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 20, 95, 85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(cx - 30, cy - 5, 28, 22, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 30, cy - 5, 28, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2d2d2d";
  ctx.beginPath();
  ctx.arc(cx - 30, cy - 5, 8, 0, Math.PI * 2);
  ctx.arc(cx + 30, cy - 5, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#eceff1";
  ctx.beginPath();
  ctx.ellipse(cx + 95, cy + 60, 42, 32, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#5d4037";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffcc80";
  ctx.font = "20px sans-serif";
  ctx.fillText("✦", cx + 88, cy + 68);
}

function drawMomonga(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  ctx.fillStyle = "#9e9e9e";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 40, 115, 100, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bdbdbd";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 10, 100, 90, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8d6e63";
  ctx.beginPath();
  ctx.moveTo(cx - 90, cy - 40);
  ctx.quadraticCurveTo(cx - 130, cy - 120, cx - 50, cy - 90);
  ctx.quadraticCurveTo(cx - 70, cy - 50, cx - 90, cy - 40);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 90, cy - 40);
  ctx.quadraticCurveTo(cx + 130, cy - 120, cx + 50, cy - 90);
  ctx.quadraticCurveTo(cx + 70, cy - 50, cx + 90, cy - 40);
  ctx.fill();
  ctx.fillStyle = "#2d2d2d";
  ctx.beginPath();
  ctx.arc(cx - 28, cy + 5, 8, 0, Math.PI * 2);
  ctx.arc(cx + 28, cy + 5, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8989a";
  ctx.beginPath();
  ctx.arc(cx - 45, cy + 30, 12, 0, Math.PI * 2);
  ctx.arc(cx + 45, cy + 30, 12, 0, Math.PI * 2);
  ctx.fill();
}

function buildCharacterCanvas({ name, bg, draw }) {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SIZE, SIZE);
  draw(ctx);
  gridLines(ctx);
  label(ctx, name, bg);
  return canvas;
}

/**
 * @returns {Record<'U'|'D'|'F'|'B'|'R'|'L', THREE.CanvasTexture>}
 */
export function createChiikawaTextures() {
  /** @type {Record<string, THREE.CanvasTexture>} */
  const textures = {};

  for (const ch of CHARACTERS) {
    const canvas = buildCharacterCanvas(ch);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    textures[ch.face] = tex;
  }

  return textures;
}

/**
 * 復原狀態下，貼紙在 3×3 拼圖上的格線座標（col 0 左、row 0 上）
 *
 * 依「從面外朝立方體中心看」的左右上方向，對齊 Three.js BoxGeometry
 * 在 +X/+Y/+Z 與 -X/-Y/-Z 上的 UV 走向（負向面材質 U 軸常與直覺相反）。
 *
 * | 面 | Three.js 材質 | col（u=0→2） | row（v=1 為上） |
 * |----|---------------|--------------|-----------------|
 * | R  | +X (px)       | z：+1→0      | y：+1 在上      |
 * | L  | −X (nx)       | z：−1→0      | y：+1 在上      |
 * | U  | +Y (py)       | x：−1→+1     | z：−1 在上      |
 * | D  | −Y (ny)       | x：−1→+1     | z：+1 在上      |
 * | F  | +Z (pz)       | x：−1→+1     | y：+1 在上      |
 * | B  | −Z (nz)       | x：+1→0      | y：+1 在上      |
 */
export function stickerGrid(face, x, y, z) {
  switch (face) {
    case "R":
      return { col: 1 - z, row: 1 - y };
    case "L":
      return { col: z + 1, row: 1 - y };
    case "U":
      return { col: x + 1, row: z + 1 };
    case "D":
      return { col: x + 1, row: 1 - z };
    case "F":
      return { col: x + 1, row: 1 - y };
    case "B":
      return { col: 1 - x, row: 1 - y };
    default:
      return { col: 1, row: 1 };
  }
}
