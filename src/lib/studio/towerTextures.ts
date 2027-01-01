import * as THREE from "three";
import type { TowerStationId } from "@/lib/studio/towerData";

export interface StudioFontSet {
  anton: string;
  oswald: string;
  kaushan: string;
  spaceMono: string;
}

/**
 * Generates a curved, beveled rounded-rectangle mesh wrapped smoothly around a
 * cylinder of radius `bendRadius`. Uses planar UVs on the front face (group 1)
 * and a distinct side/back group (group 0) so borders and edges tint cleanly.
 */
export function createCurvedRoundedPanelGeometry(
  width = 3.4,
  height = 2.05,
  depth = 0.16,
  cornerRadius = 0.22,
  bendRadius = 4.08
): THREE.BufferGeometry {
  const halfW = width / 2;
  const halfH = height / 2;
  const r = Math.min(cornerRadius, halfW * 0.45, halfH * 0.45);
  const arcSteps = 7;
  const midSteps = 5;
  const nx = 44;

  // Build non-uniform Y rows that densely sample top and bottom rounded corners
  const rows: Array<{ y: number; hx: number }> = [];

  for (let i = 0; i <= arcSteps; i++) {
    const phi = (i / arcSteps) * (Math.PI / 2);
    const y = -(halfH - r) - r * Math.cos(phi);
    const hx = halfW - r + r * Math.sin(phi);
    rows.push({ y, hx });
  }
  for (let i = 1; i < midSteps; i++) {
    const t = i / midSteps;
    const y = -(halfH - r) + t * (height - 2 * r);
    rows.push({ y, hx: halfW });
  }
  for (let i = 0; i <= arcSteps; i++) {
    const phi = (i / arcSteps) * (Math.PI / 2);
    const y = halfH - r + r * Math.sin(phi);
    const hx = halfW - r + r * Math.cos(phi);
    rows.push({ y, hx });
  }

  const ny = rows.length - 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const frontIndices: number[] = [];
  const sideBackIndices: number[] = [];

  const pushWrappedVertex = (x: number, y: number, z: number, u: number, v: number) => {
    const theta = x / bendRadius;
    const rad = bendRadius + z;
    positions.push(
      rad * Math.sin(theta),
      y,
      rad * Math.cos(theta) - bendRadius
    );
    uvs.push(u, v);
    return positions.length / 3 - 1;
  };

  const frontGrid: number[][] = [];
  const backGrid: number[][] = [];
  const frontOffsetZ = depth / 2;
  const backOffsetZ = -depth / 2;

  for (let iy = 0; iy <= ny; iy++) {
    const { y, hx } = rows[iy];
    const v = (y + halfH) / height;
    const fRow: number[] = [];
    const bRow: number[] = [];

    for (let ix = 0; ix <= nx; ix++) {
      const tx = ix / nx;
      const x = -hx + tx * (hx * 2);
      const u = (x + halfW) / width;
      fRow.push(pushWrappedVertex(x, y, frontOffsetZ, u, v));
      bRow.push(pushWrappedVertex(x, y, backOffsetZ, u, v));
    }

    frontGrid.push(fRow);
    backGrid.push(bRow);
  }

  // Front face triangles (material 1) and back face triangles (material 0)
  for (let iy = 0; iy < ny; iy++) {
    for (let ix = 0; ix < nx; ix++) {
      const f00 = frontGrid[iy][ix];
      const f10 = frontGrid[iy][ix + 1];
      const f01 = frontGrid[iy + 1][ix];
      const f11 = frontGrid[iy + 1][ix + 1];

      frontIndices.push(f00, f10, f11, f00, f11, f01);

      const b00 = backGrid[iy][ix];
      const b10 = backGrid[iy][ix + 1];
      const b01 = backGrid[iy + 1][ix];
      const b11 = backGrid[iy + 1][ix + 1];

      sideBackIndices.push(b00, b11, b10, b00, b01, b11);
    }
  }

  // Stitch perimeter ring in counter-clockwise winding seen from outside
  const perimeterFront: number[] = [];
  const perimeterBack: number[] = [];

  for (let ix = 0; ix <= nx; ix++) {
    perimeterFront.push(frontGrid[0][ix]);
    perimeterBack.push(backGrid[0][ix]);
  }
  for (let iy = 1; iy <= ny; iy++) {
    perimeterFront.push(frontGrid[iy][nx]);
    perimeterBack.push(backGrid[iy][nx]);
  }
  for (let ix = nx - 1; ix >= 0; ix--) {
    perimeterFront.push(frontGrid[ny][ix]);
    perimeterBack.push(backGrid[ny][ix]);
  }
  for (let iy = ny - 1; iy >= 0; iy--) {
    perimeterFront.push(frontGrid[iy][0]);
    perimeterBack.push(backGrid[iy][0]);
  }

  for (let i = 0; i < perimeterFront.length - 1; i++) {
    const f0 = perimeterFront[i];
    const f1 = perimeterFront[i + 1];
    const b0 = perimeterBack[i];
    const b1 = perimeterBack[i + 1];
    sideBackIndices.push(b0, b1, f1, b0, f1, f0);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));

  const allIndices = [...sideBackIndices, ...frontIndices];
  geometry.setIndex(allIndices);
  geometry.clearGroups();
  geometry.addGroup(0, sideBackIndices.length, 0);
  geometry.addGroup(sideBackIndices.length, frontIndices.length, 1);
  geometry.computeVertexNormals();

  return geometry;
}

export function createBrandBandTexture(
  fonts: StudioFontSet,
  brandText = "CREATEHUB STUDIO"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#F3D3EE";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle rim shade top & bottom
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "rgba(187, 160, 200, 0.25)");
  grad.addColorStop(0.18, "rgba(255, 255, 255, 0.14)");
  grad.addColorStop(0.84, "rgba(187, 160, 200, 0)");
  grad.addColorStop(1, "rgba(120, 88, 150, 0.28)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const count = 5;
  const step = canvas.width / count;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < count; i++) {
    const cx = (i + 0.5) * step;

    // Vertical rule divider cleanly between panels
    ctx.fillStyle = "#BBA0C8";
    ctx.fillRect(i * step - 2, canvas.height * 0.18, 4, canvas.height * 0.64);

    ctx.save();
    ctx.translate(cx, canvas.height * 0.53);
    ctx.font = `600 88px "${fonts.oswald}", sans-serif`;
    const measured = ctx.measureText(brandText).width;
    const maxW = step * 0.78;
    const sx = Math.min(0.86, maxW / Math.max(measured, 1));
    ctx.scale(sx, 1.12);
    ctx.fillStyle = "#2A2440";
    ctx.fillText(brandText, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createContactRingTexture(
  fonts: StudioFontSet,
  label = "CONTACT US"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#FF5A2E";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "rgba(255, 220, 175, 0.22)");
  grad.addColorStop(0.5, "rgba(255, 90, 46, 0)");
  grad.addColorStop(1, "rgba(95, 16, 18, 0.26)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const count = 8;
  const step = canvas.width / count;

  ctx.fillStyle = "#3A0F12";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate((i + 0.5) * step, canvas.height * 0.53);
    ctx.font = `400 156px "${fonts.anton}", Impact, sans-serif`;
    const measured = ctx.measureText(label).width;
    const maxW = step * 0.78;
    const sx = Math.min(0.76, maxW / Math.max(measured, 1));
    ctx.scale(sx, 1.08);
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createRibbedTextures(
  ribs: number,
  horizontalBands: number,
  baseHex: string,
  grooveHex: string,
  withPinkHighlightStripe = false
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 2048;
  const h = 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext("2d")!;

  cctx.fillStyle = baseHex;
  cctx.fillRect(0, 0, w, h);

  bctx.fillStyle = "#ffffff";
  bctx.fillRect(0, 0, w, h);

  const colW = w / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * colW;
    cctx.fillStyle = grooveHex;
    cctx.fillRect(x, 0, Math.max(2, colW * 0.2), h);

    bctx.fillStyle = "#484848";
    bctx.fillRect(x, 0, Math.max(2, colW * 0.24), h);
  }

  if (horizontalBands > 0) {
    const rowH = h / horizontalBands;
    for (let r = 1; r < horizontalBands; r++) {
      const y = r * rowH;
      cctx.fillStyle = grooveHex;
      cctx.fillRect(0, y - 1, w, 3);
      bctx.fillStyle = "#3c3c3c";
      bctx.fillRect(0, y - 1, w, 3);
    }
  }

  if (withPinkHighlightStripe) {
    const g = cctx.createLinearGradient(w * 0.44, 0, w * 0.56, 0);
    g.addColorStop(0, "rgba(255, 154, 176, 0)");
    g.addColorStop(0.5, "rgba(255, 154, 176, 0.72)");
    g.addColorStop(1, "rgba(255, 154, 176, 0)");
    cctx.fillStyle = g;
    cctx.fillRect(w * 0.44, 0, w * 0.12, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, bumpMap };
}

function drawPlusSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.restore();
}

export function createPanelTexture(
  id: Exclude<TowerStationId, "contact">,
  fonts: StudioFontSet,
  telescopeImg?: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  drawPanelToCanvas(canvas, ctx, id, fonts, telescopeImg);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function updatePanelTexture(
  texture: THREE.CanvasTexture,
  id: Exclude<TowerStationId, "contact">,
  fonts: StudioFontSet,
  telescopeImg?: HTMLImageElement | null
) {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext("2d")!;
  drawPanelToCanvas(canvas, ctx, id, fonts, telescopeImg);
  texture.needsUpdate = true;
}

function drawPanelToCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  id: Exclude<TowerStationId, "contact">,
  fonts: StudioFontSet,
  telescopeImg?: HTMLImageElement | null
) {
  const w = canvas.width;
  const h = canvas.height;

  const palette: Record<
    Exclude<TowerStationId, "contact">,
    { bg: string; hi: string; ink: string }
  > = {
    about: { bg: "#C6E86A", hi: "#DCFA86", ink: "#1E3A1E" },
    services: { bg: "#9EE3DA", hi: "#BDF2EB", ink: "#163332" },
    work: { bg: "#F5C84A", hi: "#FFDE7A", ink: "#2C2008" },
    journal: { bg: "#C8B4FF", hi: "#DDD0FF", ink: "#221840" },
    sayhi: { bg: "#FF9AD5", hi: "#FFB8E2", ink: "#3A102B" },
  };

  const p = palette[id];
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);

  // Soft overhead gloss tint
  const sheen = ctx.createRadialGradient(
    w * 0.5,
    h * 0.3,
    40,
    w * 0.5,
    h * 0.5,
    w * 0.7
  );
  sheen.addColorStop(0, p.hi);
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  // Inner 22px rounded hairline border
  ctx.strokeStyle = p.ink;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(22, 22, w - 44, h - 44, 34);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Corner monospace micro-labels
  const drawCorner = (
    text: string,
    x: number,
    y: number,
    align: CanvasTextAlign = "left"
  ) => {
    ctx.save();
    ctx.font = `400 18px "${fonts.spaceMono}", monospace`;
    ctx.fillStyle = p.ink;
    ctx.globalAlpha = 0.82;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  if (id === "about") {
    drawCorner("CREATEHUB STUDIO - EST. AFTER DARK", 46, 52, "left");
    drawCorner("CH. 01 / 27.72°N", w - 46, 52, "right");
    drawCorner("CREATEHUB AI", 46, h - 50, "left");
    drawCorner("PRIVACY-FIRST CREATOR SUITE", w * 0.52, h - 50, "center");
    drawCorner("TURN TO OPEN →", w - 46, h - 50, "right");

    // Giant script "About / Us" + hand-drawn swash underline
    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.translate(w * 0.45, h * 0.43);
    ctx.rotate(-0.11);
    ctx.font = `400 245px "${fonts.kaushan}", cursive`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("About", 0, 0);

    // Hand-drawn 6px swash underline
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-250, 114);
    ctx.quadraticCurveTo(0, 82, 260, 102);
    ctx.stroke();

    // Offset "Us"
    ctx.font = `400 156px "${fonts.kaushan}", cursive`;
    ctx.fillText("Us", 215, 146);
    ctx.restore();
  } else if (id === "services") {
    drawCorner("CH. 02 / PLATFORM SUITE", 46, 52, "left");
    drawCorner("OPEN AFTER DARK", w - 46, 52, "right");
    drawCorner("BROWSER CRAFT + EDGE AI", 46, h - 50, "left");
    drawCorner("TURN TO OPEN →", w - 46, h - 50, "right");

    // Left title stack
    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.textAlign = "left";
    ctx.font = `600 96px "${fonts.oswald}", sans-serif`;
    ctx.fillText("Services", 54, 175);
    ctx.font = `400 26px "${fonts.spaceMono}", monospace`;
    ctx.globalAlpha = 0.85;
    ctx.fillText("Things we build.", 56, 244);
    ctx.fillText("Local. Fast. Beyond.", 56, 282);
    ctx.restore();

    // Draw real telescope illustration with multiply blend so background stays pure mint
    if (telescopeImg && telescopeImg.complete && telescopeImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      const size = 430;
      ctx.drawImage(telescopeImg, w * 0.44, h * 0.16, size, size);
      ctx.restore();
    } else {
      // Clean geometric fallback only if image failed to load
      ctx.save();
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(w * 0.56, h * 0.6);
      ctx.lineTo(w * 0.78, h * 0.34);
      ctx.moveTo(w * 0.67, h * 0.48);
      ctx.lineTo(w * 0.6, h * 0.78);
      ctx.moveTo(w * 0.67, h * 0.48);
      ctx.lineTo(w * 0.74, h * 0.78);
      ctx.stroke();
      ctx.restore();
    }

    drawPlusSparkle(ctx, w * 0.47, h * 0.28, 12, p.ink);
    drawPlusSparkle(ctx, w * 0.84, h * 0.38, 14, p.ink);
    drawPlusSparkle(ctx, w * 0.43, h * 0.64, 10, p.ink);
  } else if (id === "work") {
    drawCorner("CH. 03 / STUDIO OUTPUT", 46, 52, "left");
    drawCorner("4 LIVE UTILITIES", w - 46, 52, "right");
    drawCorner("1280×720 · PASSPORT · KB", 46, h - 50, "left");
    drawCorner("TURN TO OPEN →", w - 46, h - 50, "right");

    // Dotted grid right half
    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.globalAlpha = 0.22;
    for (let gx = w * 0.58; gx <= w - 66; gx += 32) {
      for (let gy = 110; gy <= h - 110; gy += 32) {
        ctx.beginPath();
        ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = `400 260px "${fonts.anton}", Impact, sans-serif`;
    ctx.fillText("WORK", 58, h * 0.49);
    ctx.restore();
  } else if (id === "journal") {
    drawCorner("CH. 04 / BUILD LOG", 46, 52, "left");
    drawCorner("PHASES 01–08", w - 46, 52, "right");
    drawCorner("CREATEHUB ROADMAP", 46, h - 50, "left");
    drawCorner("TURN TO OPEN →", w - 46, h - 50, "right");

    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(-0.06);
    ctx.font = `400 198px "${fonts.kaushan}", cursive`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Journal", 0, 0);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-250, 102);
    ctx.quadraticCurveTo(0, 78, 240, 96);
    ctx.stroke();
    ctx.restore();

    drawPlusSparkle(ctx, w * 0.82, h * 0.27, 14, p.ink);
    drawPlusSparkle(ctx, w * 0.19, h * 0.69, 11, p.ink);
  } else {
    drawCorner("CH. 05 / SIGNAL & TRUST", 46, 52, "left");
    drawCorner("NO FORCED LOGIN", w - 46, 52, "right");
    drawCorner("PRIVACY + TERMS", 46, h - 50, "left");
    drawCorner("TURN TO OPEN →", w - 46, h - 50, "right");

    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(-0.07);
    ctx.font = `400 212px "${fonts.kaushan}", cursive`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Say hi", 0, 0);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-210, 102);
    ctx.quadraticCurveTo(0, 80, 210, 98);
    ctx.stroke();
    ctx.restore();
  }
}
