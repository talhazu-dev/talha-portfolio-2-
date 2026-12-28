import { useEffect, useRef } from "react";
import * as THREE from "three";

const LEFT_WORD = "TAL";
const RIGHT_WORD = "HA";
const CAM_START_Z = 29.5;
const CAM_END_Z = -170.0;

// Shared camera-rail math so every 3D slab & billboard locks 1:1 to its HUD window
const EXP_NOW_PEAKS = [0.35, 0.39];
const EXP_BEFORE_PEAKS = [0.432, 0.472];
const WORK_FEATURED_PEAKS = [0.562, 0.636, 0.71, 0.78];
const WORK_MORE_PEAK = 0.833;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function progressToCamZ(p) {
  if (p <= 0.088) return lerp(CAM_START_Z, 3.6, clamp01(p / 0.088));
  return lerp(3.6, CAM_END_Z, (p - 0.088) / 0.912);
}

function wrapTextSafe(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;

  const lines = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        let rest = words.slice(i).join(" ");
        if (ctx.measureText(rest).width > maxWidth) {
          let trimmed = rest;
          while (trimmed.length > 0 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
            const lastSpace = trimmed.lastIndexOf(" ");
            trimmed = lastSpace > 0 ? trimmed.slice(0, lastSpace) : trimmed.slice(0, -1);
          }
          rest = `${trimmed.trim()}…`;
        }
        lines.push(rest);
        current = "";
        break;
      }
    } else {
      let trimmed = word;
      while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
      }
      lines.push(`${trimmed}…`);
      if (lines.length === maxLines) {
        current = "";
        break;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });

  return lines.length;
}

function fitSingleLine(ctx, text, maxWidth) {
  const str = String(text || "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let trimmed = str;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trim()}…`;
}

function buildBlockLetterShape(ch) {
  const s = new THREE.Shape();

  if (ch === "T") {
    s.moveTo(0, 3.24);
    s.lineTo(0, 4.0);
    s.lineTo(2.6, 4.0);
    s.lineTo(2.6, 3.24);
    s.lineTo(1.68, 3.24);
    s.lineTo(1.68, 0);
    s.lineTo(0.92, 0);
    s.lineTo(0.92, 3.24);
    s.closePath();
    return { shape: s, width: 2.6 };
  }

  if (ch === "A") {
    s.moveTo(0, 0);
    s.lineTo(0.76, 0);
    s.lineTo(0.98, 0.8);
    s.lineTo(1.82, 0.8);
    s.lineTo(2.04, 0);
    s.lineTo(2.8, 0);
    s.lineTo(1.78, 4.0);
    s.lineTo(1.02, 4.0);
    s.closePath();

    const h = new THREE.Path();
    h.moveTo(1.14, 1.5);
    h.lineTo(1.4, 2.75);
    h.lineTo(1.66, 1.5);
    h.closePath();
    s.holes.push(h);

    return { shape: s, width: 2.8 };
  }

  if (ch === "L") {
    s.moveTo(0, 0);
    s.lineTo(2.25, 0);
    s.lineTo(2.25, 0.76);
    s.lineTo(0.76, 0.76);
    s.lineTo(0.76, 4.0);
    s.lineTo(0, 4.0);
    s.closePath();
    return { shape: s, width: 2.25 };
  }

  if (ch === "H") {
    s.moveTo(0, 0);
    s.lineTo(0.76, 0);
    s.lineTo(0.76, 1.62);
    s.lineTo(1.84, 1.62);
    s.lineTo(1.84, 0);
    s.lineTo(2.6, 0);
    s.lineTo(2.6, 4.0);
    s.lineTo(1.84, 4.0);
    s.lineTo(1.84, 2.38);
    s.lineTo(0.76, 2.38);
    s.lineTo(0.76, 4.0);
    s.lineTo(0, 4.0);
    s.closePath();
    return { shape: s, width: 2.6 };
  }

  return null;
}

function makeRoundedRectShape(x, y, w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makeRoundedRectPath(x, y, w, h, r) {
  const p = new THREE.Path();
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}

function createSkyTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, "#46566d");
  g.addColorStop(0.32, "#708195");
  g.addColorStop(0.64, "#b2bcc8");
  g.addColorStop(0.88, "#e2e7ed");
  g.addColorStop(1.0, "#f1f4f8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 1024;
    const y = 30 + Math.random() * 340;
    const rx = 85 + Math.random() * 210;
    const ry = 18 + Math.random() * 48;
    const a = 0.06 + Math.random() * 0.14;
    const cg = ctx.createRadialGradient(x, y, 4, x, y, rx);
    cg.addColorStop(0, i % 3 === 0 ? `rgba(68,80,96,${a})` : `rgba(246,249,252,${a * 1.25})`);
    cg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowHaloTexture(innerColor, outerColor) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.45, outerColor);
  g.addColorStop(1.0, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPortalDoors() {
  const group = new THREE.Group();
  group.position.set(0, 0.02, -0.22);

  const doorPanelMat = new THREE.MeshStandardMaterial({
    color: 0x162235,
    metalness: 0.42,
    roughness: 0.42,
  });
  const doorRibMat = new THREE.MeshStandardMaterial({
    color: 0x2a3b58,
    metalness: 0.55,
    roughness: 0.34,
  });
  const seamGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4bd,
    emissive: 0xffaa44,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xf4c98c,
    metalness: 0.8,
    roughness: 0.2,
  });

  const makeLeaf = (isLeft) => {
    const dir = isLeft ? 1 : -1;
    const w = 1.795;
    const h = 4.24;
    const r = 0.82;

    const s = new THREE.Shape();
    if (isLeft) {
      s.moveTo(0, 0);
      s.lineTo(w, 0);
      s.lineTo(w, h);
      s.lineTo(r, h);
      s.quadraticCurveTo(0, h, 0, h - r);
      s.closePath();
    } else {
      s.moveTo(0, 0);
      s.lineTo(-w, 0);
      s.lineTo(-w, h);
      s.lineTo(-r, h);
      s.quadraticCurveTo(0, h, 0, h - r);
      s.closePath();
    }

    const panelGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 20,
    });
    panelGeo.translate(0, 0, -0.07);

    const pivot = new THREE.Group();
    pivot.position.set(isLeft ? -1.805 : 1.805, 0, 0);

    const panel = new THREE.Mesh(panelGeo, doorPanelMat);
    panel.castShadow = true;
    panel.receiveShadow = true;
    pivot.add(panel);

    const slatXs = [0.28, 0.62, 0.96, 1.3, 1.58];
    slatXs.forEach((ox) => {
      let slatH = h - 0.18;
      if (ox < r) {
        const t = 1 - ox / r;
        slatH = h - r + Math.sqrt(Math.max(0, 1 - t * t)) * r - 0.16;
      }
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, Math.max(2.2, slatH), 0.22), doorRibMat);
      slat.position.set(dir * ox, slatH / 2 + 0.08, 0);
      pivot.add(slat);
    });

    const botTrim = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.1, 0.24), doorRibMat);
    botTrim.position.set(dir * (w / 2), 0.12, 0);
    pivot.add(botTrim);

    const seamStrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, h - 0.08, 0.2), seamGlowMat);
    seamStrip.position.set(dir * (w - 0.018), h / 2, 0.01);
    pivot.add(seamStrip);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.78, 12), handleMat);
    handle.position.set(dir * (w - 0.21), 1.65, 0.138);
    pivot.add(handle);

    return pivot;
  };

  const leftDoor = makeLeaf(true);
  const rightDoor = makeLeaf(false);
  group.add(leftDoor, rightDoor);

  const centerSlitMat = new THREE.MeshBasicMaterial({
    color: 0xffd394,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const centerSlit = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 4.18), centerSlitMat);
  centerSlit.position.set(0, 2.1, 0.14);
  group.add(centerSlit);

  const floorLeakMat = new THREE.MeshBasicMaterial({
    map: createGlowHaloTexture("rgba(255,192,98,0.52)", "rgba(255,136,42,0.06)"),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const floorLeak = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.8), floorLeakMat);
  floorLeak.rotation.x = -Math.PI / 2;
  floorLeak.position.set(0, 0.012, 1.35);
  group.add(floorLeak);

  const crackGlowMat = new THREE.MeshBasicMaterial({
    map: createGlowHaloTexture("rgba(255,198,108,0.85)", "rgba(255,142,48,0.22)"),
    transparent: true,
    opacity: 0.1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const crackGlow = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.6), crackGlowMat);
  crackGlow.position.set(0, 2.18, -0.78);
  group.add(crackGlow);

  return { group, leftDoor, rightDoor, seamGlowMat, centerSlitMat, floorLeakMat, crackGlowMat };
}

function createFloorDecalTexture(label, dark = false) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 1024, 256);
  ctx.font = "800 128px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = dark ? "rgba(234,233,228,0.13)" : "rgba(15,24,40,0.1)";
  ctx.fillText(label.toUpperCase(), 512, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTechPillTexture(label, isHighlighted, maxAniso = 4) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext("2d");

  ctx.clearRect(0, 0, 512, 148);
  ctx.fillStyle = isHighlighted ? "rgba(12,22,38,0.96)" : "rgba(255,255,255,0.95)";
  ctx.strokeStyle = isHighlighted ? "#4f6ef7" : "rgba(15,24,40,0.14)";
  ctx.lineWidth = isHighlighted ? 8 : 3.5;

  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 124, 42);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(62, 74, 15, 0, Math.PI * 2);
  ctx.fillStyle = isHighlighted ? "#7392ff" : "#3a5fe0";
  ctx.fill();

  ctx.font = "600 32px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = isHighlighted ? "#ffffff" : "#0e1726";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(fitSingleLine(ctx, label, 375), 96, 75);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createMonolithTexture(item, sectionWord, stepNum, maxAniso = 4) {
  const c = document.createElement("canvas");
  c.width = 680;
  c.height = 1000;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, 1000);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(1, "#e6ebf2");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 680, 1000);

  const bar = ctx.createLinearGradient(0, 0, 680, 0);
  bar.addColorStop(0, "#4f6ef7");
  bar.addColorStop(0.55, "#38bdf8");
  bar.addColorStop(1, "#f59e0b");
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, 680, 12);

  ctx.strokeStyle = "rgba(15,24,40,0.1)";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 22, 640, 956);

  ctx.font = "600 22px ui-monospace, monospace";
  ctx.fillStyle = "#3a5fe0";
  const headerTag = fitSingleLine(
    ctx,
    `0${stepNum} / ${sectionWord}  ·  ${item.tag}`.toUpperCase(),
    560
  );
  ctx.fillText(headerTag, 60, 96);

  ctx.font = "700 54px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#0b1424";
  const titleLines = wrapTextSafe(ctx, item.title, 60, 200, 560, 66, 3);

  const roleY = 210 + titleLines * 66 + 16;
  ctx.font = "500 23px ui-monospace, monospace";
  ctx.fillStyle = "#4b5563";
  const roleLines = wrapTextSafe(ctx, item.role, 60, roleY, 560, 32, 2);

  const ruleY = roleY + roleLines * 32 + 24;
  ctx.fillStyle = "#4f6ef7";
  ctx.fillRect(60, ruleY, 104, 6);

  ctx.font = "400 27px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#263142";
  wrapTextSafe(ctx, item.description, 60, ruleY + 62, 560, 42, 7);

  ctx.font = "800 84px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "rgba(12,22,38,0.065)";
  ctx.fillText(sectionWord.toUpperCase(), 58, 926);

  ctx.font = "700 44px ui-monospace, monospace";
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(79,110,247,0.22)";
  ctx.fillText(`0${stepNum}`, 620, 924);
  ctx.textAlign = "left";

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createBillboardTexture(project, idx, maxAniso = 4) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, "#15233d");
  grad.addColorStop(0.55, "#0d1628");
  grad.addColorStop(1, "#070d18");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.strokeStyle = "rgba(147,173,255,0.22)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(14, 14, 996, 612, 24);
  ctx.stroke();

  const barGrad = ctx.createLinearGradient(0, 0, 1024, 0);
  barGrad.addColorStop(0, "#4f6ef7");
  barGrad.addColorStop(0.55, "#38bdf8");
  barGrad.addColorStop(1, "#f59e0b");
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 1024, 12);

  const orb = ctx.createRadialGradient(860, 130, 16, 860, 130, 360);
  orb.addColorStop(0, "rgba(79,110,247,0.42)");
  orb.addColorStop(1, "rgba(79,110,247,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 1024, 640);

  const padX = 72;
  const maxW = 1024 - padX * 2;

  ctx.font = "600 22px ui-monospace, monospace";
  ctx.fillStyle = "#a5bdff";
  ctx.fillText(
    fitSingleLine(ctx, `0${idx + 1}  /  ${project.domain || "CASE STUDY"}`.toUpperCase(), maxW),
    padX,
    92
  );

  ctx.font = "700 50px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#ffffff";
  const titleLines = wrapTextSafe(ctx, project.title, padX, 178, maxW, 62, 2);

  const roleY = 190 + titleLines * 62;
  ctx.font = "500 23px ui-monospace, monospace";
  ctx.fillStyle = "#bec9dc";
  ctx.fillText(fitSingleLine(ctx, project.role || "", maxW), padX, roleY);

  ctx.font = "400 26px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#e1e7f2";
  wrapTextSafe(ctx, project.summary, padX, roleY + 62, maxW, 38, 3);

  let tx = padX;
  ctx.font = "500 20px ui-monospace, monospace";
  (project.stack || []).slice(0, 5).forEach((tag) => {
    const label = fitSingleLine(ctx, tag, 260);
    const w = ctx.measureText(label).width + 36;
    if (tx + w > 1024 - padX) return;
    ctx.strokeStyle = "rgba(255,201,138,0.58)";
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tx, 526, w, 46, 23);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f5f7fb";
    ctx.fillText(label, tx + 18, 556);
    tx += w + 12;
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createRoundedPhotoTexture(img, maxAniso = 4) {
  const w = 720;
  const h = 880;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, h - 28, 72);
  ctx.clip();

  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const targetRatio = (w - 28) / (h - 28);
  const imgRatio = iw / ih;
  let sx = 0,
    sy = 0,
    sw = iw,
    sh = ih;
  if (imgRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / targetRatio;
    sy = Math.max(0, (ih - sh) * 0.14);
  }
  ctx.drawImage(img, sx, sy, sw, sh, 14, 14, w - 28, h - 28);

  const fade = ctx.createLinearGradient(0, h * 0.68, 0, h);
  fade.addColorStop(0, "rgba(12,18,28,0)");
  fade.addColorStop(1, "rgba(12,18,28,0.42)");
  ctx.fillStyle = fade;
  ctx.fillRect(14, 14, w - 28, h - 28);
  ctx.restore();

  ctx.strokeStyle = "rgba(255,255,255,0.68)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, h - 28, 72);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createTalhaFallbackTexture() {
  const c = document.createElement("canvas");
  c.width = 720;
  c.height = 880;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 720, 880);
  grad.addColorStop(0, "#142033");
  grad.addColorStop(1, "#0b1220");
  ctx.beginPath();
  ctx.roundRect(14, 14, 692, 852, 72);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,204,138,0.5)";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 132px system-ui, sans-serif";
  ctx.fillText("TZ", 360, 410);
  ctx.font = "500 28px ui-monospace, monospace";
  ctx.fillStyle = "#b9c8e8";
  ctx.fillText("Save photo as", 360, 520);
  ctx.fillStyle = "#ffd196";
  ctx.fillText("public/talha.jpg", 360, 565);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildTalhaStandee(maxAniso) {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 32),
    new THREE.MeshBasicMaterial({ color: 0x0a111d, transparent: true, opacity: 0.22 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.0, 0.42, 1);
  shadow.position.y = 0.02;
  group.add(shadow);

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 5.1),
    new THREE.MeshBasicMaterial({
      map: createGlowHaloTexture("rgba(255,255,255,0.42)", "rgba(88,123,255,0.08)"),
      transparent: true,
      depthWrite: false,
    })
  );
  halo.position.set(0, 2.05, -0.18);
  group.add(halo);

  const fallbackTex = createTalhaFallbackTexture();
  const planeMat = new THREE.MeshBasicMaterial({
    map: fallbackTex,
    transparent: true,
    side: THREE.DoubleSide,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 3.28), planeMat);
  plane.position.set(0, 1.98, 0);
  group.add(plane);

  const backSlab = new THREE.Mesh(
    new THREE.BoxGeometry(2.62, 3.2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x182233, roughness: 0.35, metalness: 0.55 })
  );
  backSlab.position.set(0, 1.98, -0.055);
  group.add(backSlab);

  let disposed = false;
  let loadedTex = null;

  const tryLoad = (url, isCutout, onFail) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (rawTex) => {
        if (disposed) {
          rawTex.dispose();
          return;
        }
        if (isCutout) {
          rawTex.colorSpace = THREE.SRGBColorSpace;
          rawTex.anisotropy = maxAniso;
          loadedTex = rawTex;
          planeMat.map = rawTex;
          planeMat.needsUpdate = true;
          const img = rawTex.image;
          const aspect = (img?.naturalWidth || 1) / Math.max(1, img?.naturalHeight || 1);
          const targetH = 3.65;
          plane.geometry.dispose();
          plane.geometry = new THREE.PlaneGeometry(targetH * aspect, targetH);
          plane.position.y = targetH / 2 + 0.02;
          backSlab.visible = false;
        } else {
          const rounded = createRoundedPhotoTexture(rawTex.image, maxAniso);
          rawTex.dispose();
          loadedTex = rounded;
          planeMat.map = rounded;
          planeMat.needsUpdate = true;
          backSlab.visible = true;
        }
      },
      undefined,
      () => {
        if (!disposed && onFail) onFail();
      }
    );
  };

  tryLoad("/talha.png", true, () => {
    tryLoad("/talha.jpg", false, null);
  });

  return {
    group,
    dispose: () => {
      disposed = true;
      fallbackTex.dispose();
      loadedTex?.dispose();
    },
  };
}

function buildSculptedCatEarGeo(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(-0.16 * scale, 0);
  s.quadraticCurveTo(-0.15 * scale, 0.25 * scale, -0.02 * scale, 0.34 * scale);
  s.quadraticCurveTo(0.02 * scale, 0.36 * scale, 0.05 * scale, 0.33 * scale);
  s.quadraticCurveTo(0.15 * scale, 0.24 * scale, 0.16 * scale, 0);
  s.quadraticCurveTo(0, -0.04 * scale, -0.16 * scale, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.065 * scale,
    bevelEnabled: true,
    bevelThickness: 0.03 * scale,
    bevelSize: 0.022 * scale,
    bevelSegments: 5,
    curveSegments: 22,
  });
  geo.translate(0, 0, -0.032 * scale);
  return geo;
}

function buildTomCat() {
  const root = new THREE.Group();

  const furMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b627f,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.72,
    sheenColor: new THREE.Color(0xadc8e8),
    sheenRoughness: 0.7,
    clearcoat: 0.06,
    clearcoatRoughness: 0.6,
  });
  const ivoryMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f1ea,
    roughness: 0.65,
    metalness: 0.01,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.75,
  });
  const earInnerMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3a8b3,
    roughness: 0.68,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xffd7de),
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x3b5bdb,
    roughness: 0.42,
    metalness: 0.15,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x2a45c9,
    emissive: 0x162880,
    emissiveIntensity: 0.3,
    roughness: 0.32,
    metalness: 0.28,
  });
  const tagMat = new THREE.MeshStandardMaterial({
    color: 0xffd18a,
    emissive: 0xff9f2e,
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.68,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x101827,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xfafbf6,
    roughness: 0.1,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: 0x2e9a78,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: 0x1f2533,
    roughness: 0.25,
    clearcoat: 0.5,
  });
  const lineMat = new THREE.MeshStandardMaterial({ color: 0x222c3c, roughness: 0.5 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0xe6e9f0, roughness: 0.45 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 32),
    new THREE.MeshBasicMaterial({
      map: createGlowHaloTexture("rgba(6,11,22,0.42)", "rgba(6,11,22,0.0)"),
      transparent: true,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  const makeLeg = (side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0.42, 0);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.19, 14, 20), furMat);
    calf.position.y = -0.14;
    calf.castShadow = true;
    leg.add(calf);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.142, 24, 18), ivoryMat);
    paw.scale.set(1.02, 0.62, 1.42);
    paw.position.set(0, -0.31, 0.075);
    paw.castShadow = true;
    leg.add(paw);

    const sole = new THREE.Mesh(new THREE.SphereGeometry(0.136, 20, 12), soleMat);
    sole.scale.set(1.0, 0.26, 1.38);
    sole.position.set(0, -0.37, 0.075);
    leg.add(sole);

    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  rig.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.41, 32, 26), furMat);
  torso.scale.set(0.94, 1.05, 0.86);
  torso.position.y = 0.78;
  torso.castShadow = true;
  rig.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.31, 26, 22), ivoryMat);
  belly.scale.set(0.84, 0.96, 0.48);
  belly.position.set(0, 0.76, 0.23);
  rig.add(belly);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.044, 16, 36), collarMat);
  collar.rotation.x = Math.PI / 2 + 0.08;
  collar.position.set(0, 1.13, 0.02);
  rig.add(collar);

  const tagDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 22), tagMat);
  tagDisc.rotation.x = Math.PI / 2;
  tagDisc.position.set(0, 1.04, 0.295);
  rig.add(tagDisc);

  const tail = new THREE.Group();
  tail.position.set(0, 0.54, -0.28);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.04, -0.02, -0.34),
    new THREE.Vector3(0.18, 0.26, -0.58),
    new THREE.Vector3(0.06, 0.62, -0.52),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 28, 0.068, 14, false), furMat);
  tailMesh.castShadow = true;
  tail.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 16), ivoryMat);
  tailTip.scale.set(1, 1.2, 1);
  tailTip.position.set(0.06, 0.64, -0.52);
  tail.add(tailTip);
  rig.add(tail);

  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.35, 0.96, 0.03);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.086, 0.22, 12, 18), furMat);
    limb.position.set(side * 0.08, -0.14, 0.02);
    limb.rotation.z = side * 0.38;
    limb.castShadow = true;
    arm.add(limb);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), ivoryMat);
    mitten.position.set(side * 0.16, -0.29, 0.06);
    arm.add(mitten);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  rig.add(leftArm, rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.48, 0.04);
  rig.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.46, 36, 28), furMat);
  skull.scale.set(1.12, 0.92, 0.96);
  skull.castShadow = true;
  head.add(skull);

  const ears = [];
  const outerEarGeo = buildSculptedCatEarGeo(1.06);
  const innerEarGeo = buildSculptedCatEarGeo(0.62);
  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.3, 0.29, -0.02);
    earGroup.rotation.z = side * -0.34;
    earGroup.rotation.y = side * -0.14;

    const outer = new THREE.Mesh(outerEarGeo, furMat);
    outer.castShadow = true;
    earGroup.add(outer);

    const inner = new THREE.Mesh(innerEarGeo, earInnerMat);
    inner.position.set(0, 0.045, 0.052);
    earGroup.add(inner);

    head.add(earGroup);
    ears.push(earGroup);
  });

  [-0.075, 0, 0.075].forEach((tx, idx) => {
    const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, idx === 1 ? 0.075 : 0.045, 8, 12), furMat);
    tuft.position.set(tx, 0.43, 0.08);
    tuft.rotation.z = tx * -2.6;
    tuft.rotation.x = 0.22;
    head.add(tuft);
  });

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 18), ivoryMat);
    cheek.scale.set(1.24, 0.78, 0.68);
    cheek.position.set(side * 0.145, -0.105, 0.335);
    head.add(cheek);
  });
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), ivoryMat);
  chin.scale.set(1.18, 0.65, 0.68);
  chin.position.set(0, -0.18, 0.315);
  head.add(chin);

  const eyes = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.175, 0.06, 0.365);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.125, 22, 18), scleraMat);
    sclera.scale.set(0.92, 1.12, 0.5);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.082, 20, 16), irisMat);
    iris.scale.set(0.92, 1.08, 0.42);
    iris.position.set(side * -0.01, -0.006, 0.044);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), eyeMat);
    pupil.scale.set(0.92, 1.06, 0.36);
    pupil.position.set(side * -0.01, -0.006, 0.064);
    eyeGroup.add(pupil);

    const bigGlint = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), glintMat);
    bigGlint.position.set(side * -0.028, 0.032, 0.078);
    eyeGroup.add(bigGlint);

    const pinGlint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), glintMat);
    pinGlint.position.set(side * 0.018, -0.026, 0.078);
    eyeGroup.add(pinGlint);

    head.add(eyeGroup);
    eyes.push(eyeGroup);

    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, 0, 0),
      new THREE.Vector3(0, 0.028, 0.018),
      new THREE.Vector3(0.085, -0.008, 0),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 12, 0.018, 8, false), lineMat);
    brow.position.set(side * 0.185, 0.225, 0.365);
    brow.rotation.z = side * -0.18;
    head.add(brow);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 14), noseMat);
  nose.scale.set(1.32, 0.85, 0.9);
  nose.position.set(0, -0.038, 0.465);
  head.add(nose);

  const smileGroup = new THREE.Group();
  smileGroup.position.set(0, -0.115, 0.445);
  [-1, 1].forEach((side) => {
    const sCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.022, 0.01),
      new THREE.Vector3(side * 0.045, -0.032, 0.002),
      new THREE.Vector3(side * 0.105, -0.006, -0.022),
    ]);
    smileGroup.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 14, 0.014, 8, false), lineMat));
  });
  head.add(smileGroup);

  [-1, 1].forEach((side) => {
    [-0.03, 0.045].forEach((dy, idx) => {
      const wCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.27, -0.08 + dy, 0.36),
        new THREE.Vector3(side * 0.44, -0.065 + dy * 1.4, 0.31),
        new THREE.Vector3(side * 0.56, -0.1 + dy * 1.9, 0.22),
      ]);
      const r = idx === 0 ? 0.0085 : 0.007;
      head.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 12, r, 6, false), whiskerMat));
    });
  });

  const faceLight = new THREE.PointLight(0xdbe8ff, 3.2, 5.5);
  faceLight.position.set(0.5, 1.8, 1.8);
  root.add(faceLight);

  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 12, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.set(0, 1.05, 0);
  root.add(hitbox);

  return {
    root,
    rig,
    head,
    ears,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tail,
    eyes,
    smile: smileGroup,
    faceLight,
    hitbox,
  };
}

function buildJerryMouse() {
  const root = new THREE.Group();

  const furMat = new THREE.MeshPhysicalMaterial({
    color: 0x8f5b3c,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.72,
    sheenColor: new THREE.Color(0xf0c9a3),
    sheenRoughness: 0.68,
    clearcoat: 0.06,
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5e3cb,
    roughness: 0.66,
    sheen: 0.5,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.75,
  });
  const blushMat = new THREE.MeshPhysicalMaterial({
    color: 0xe69288,
    roughness: 0.72,
    transparent: true,
    opacity: 0.62,
  });
  const bowMat = new THREE.MeshStandardMaterial({
    color: 0x3b5bdb,
    emissive: 0x162678,
    emissiveIntensity: 0.25,
    roughness: 0.36,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd082,
    emissive: 0xff9f2e,
    emissiveIntensity: 0.35,
    roughness: 0.24,
    metalness: 0.65,
  });
  const tailMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a189,
    roughness: 0.58,
    sheen: 0.45,
  });
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    clearcoat: 0.95,
  });
  const pupilMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a120d,
    roughness: 0.05,
    clearcoat: 1.0,
  });
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b1a14,
    roughness: 0.22,
    clearcoat: 0.55,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0xf5e6d2, roughness: 0.45 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 32),
    new THREE.MeshBasicMaterial({
      map: createGlowHaloTexture("rgba(6,11,22,0.48)", "rgba(6,11,22,0.0)"),
      transparent: true,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  const makeLeg = (side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.17, 0.28, 0);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.13, 12, 16), furMat);
    calf.position.y = -0.09;
    leg.add(calf);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 14), creamMat);
    foot.scale.set(0.92, 0.52, 1.45);
    foot.position.set(0, -0.22, 0.07);
    leg.add(foot);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  rig.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), furMat);
  torso.scale.set(0.96, 1.02, 0.88);
  torso.position.y = 0.56;
  torso.castShadow = true;
  rig.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.255, 24, 18), creamMat);
  belly.scale.set(0.86, 0.94, 0.52);
  belly.position.set(0, 0.54, 0.22);
  rig.add(belly);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.85, 0.275);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), bowMat);
    wing.scale.set(1.25, 0.72, 0.58);
    wing.position.set(side * 0.078, 0, 0);
    wing.rotation.z = side * -0.18;
    bowGroup.add(wing);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), goldMat);
  knot.position.set(0, 0, 0.02);
  bowGroup.add(knot);
  rig.add(bowGroup);

  const tail = new THREE.Group();
  tail.position.set(0, 0.42, -0.25);
  const mTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.08, -0.06, -0.34),
    new THREE.Vector3(0.16, 0.1, -0.6),
    new THREE.Vector3(0.26, 0.38, -0.54),
  ]);
  const mTailMesh = new THREE.Mesh(new THREE.TubeGeometry(mTailCurve, 26, 0.03, 12, false), tailMat);
  tail.add(mTailMesh);
  rig.add(tail);

  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.31, 0.7, 0.04);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.17, 10, 14), furMat);
    limb.position.set(side * 0.06, -0.09, 0.05);
    limb.rotation.z = side * 0.42;
    limb.rotation.x = -0.3;
    arm.add(limb);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), creamMat);
    paw.position.set(side * 0.12, -0.19, 0.11);
    arm.add(paw);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  rig.add(leftArm, rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.12, 0.04);
  rig.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.39, 36, 26), furMat);
  skull.scale.set(1.08, 0.94, 0.98);
  skull.castShadow = true;
  head.add(skull);

  const ears = [];
  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.34, 0.28, -0.04);
    earGroup.rotation.z = side * -0.26;
    earGroup.rotation.y = side * -0.18;

    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 22), furMat);
    outer.scale.set(1.0, 1.0, 0.32);
    outer.castShadow = true;
    earGroup.add(outer);

    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 18), creamMat);
    inner.scale.set(0.95, 0.95, 0.24);
    inner.position.z = 0.045;
    earGroup.add(inner);

    head.add(earGroup);
    ears.push(earGroup);
  });

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 16), creamMat);
  snout.scale.set(1.22, 0.72, 0.78);
  snout.position.set(0, -0.09, 0.29);
  head.add(snout);

  [-1, 1].forEach((side) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), blushMat);
    blush.scale.set(1.25, 0.68, 0.35);
    blush.position.set(side * 0.23, -0.055, 0.305);
    blush.rotation.y = side * 0.45;
    head.add(blush);
  });

  const eyes = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.145, 0.065, 0.325);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), scleraMat);
    sclera.scale.set(0.9, 1.12, 0.5);
    eyeGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 16), pupilMat);
    pupil.scale.set(0.92, 1.08, 0.44);
    pupil.position.set(side * -0.01, -0.008, 0.044);
    eyeGroup.add(pupil);

    const bigGlint = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), glintMat);
    bigGlint.position.set(side * -0.026, 0.03, 0.072);
    eyeGroup.add(bigGlint);

    const pinGlint = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), glintMat);
    pinGlint.position.set(side * 0.018, -0.022, 0.07);
    eyeGroup.add(pinGlint);

    head.add(eyeGroup);
    eyes.push(eyeGroup);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 18, 14), noseMat);
  nose.scale.set(1.22, 0.88, 0.96);
  nose.position.set(0, -0.02, 0.42);
  head.add(nose);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.088, 0.015, 0),
    new THREE.Vector3(0, -0.045, 0.018),
    new THREE.Vector3(0.088, 0.015, 0),
  ]);
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 16, 0.015, 8, false), noseMat);
  smile.position.set(0, -0.095, 0.39);
  head.add(smile);

  [-1, 1].forEach((side) => {
    [-0.025, 0.038].forEach((dy) => {
      const wCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.22, -0.07 + dy, 0.32),
        new THREE.Vector3(side * 0.36, -0.06 + dy * 1.4, 0.27),
        new THREE.Vector3(side * 0.46, -0.09 + dy * 1.8, 0.19),
      ]);
      head.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 10, 0.0065, 6, false), whiskerMat));
    });
  });

  const cheeseGroup = new THREE.Group();
  const cShape = new THREE.Shape();
  cShape.moveTo(0, 0);
  cShape.lineTo(0.46, 0);
  cShape.lineTo(0.08, 0.34);
  cShape.closePath();

  const cheeseGeo = new THREE.ExtrudeGeometry(cShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 4,
  });
  cheeseGeo.translate(-0.23, 0, -0.13);

  const cheeseMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7be45,
    emissive: 0x9c5a05,
    emissiveIntensity: 0.22,
    roughness: 0.48,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xffe7a8),
  });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0xb97410, roughness: 0.72 });

  const cheeseMesh = new THREE.Mesh(cheeseGeo, cheeseMat);
  cheeseMesh.castShadow = true;
  cheeseGroup.add(cheeseMesh);

  [
    [-0.08, 0.11, 0.155, 0.046],
    [0.08, 0.08, 0.155, 0.036],
    [-0.1, 0.21, 0.155, 0.028],
    [-0.05, 0.13, -0.155, 0.042],
  ].forEach(([hx, hy, hz, hr]) => {
    const hole = new THREE.Mesh(new THREE.SphereGeometry(hr, 12, 10), holeMat);
    hole.scale.set(1, 1, 0.32);
    hole.position.set(hx, hy, hz);
    cheeseGroup.add(hole);
  });

  const crumbs = [];
  const crumbMat = new THREE.MeshBasicMaterial({ color: 0xffdd8f });
  for (let i = 0; i < 3; i++) {
    const crumb = new THREE.Mesh(new THREE.OctahedronGeometry(0.026, 0), crumbMat);
    cheeseGroup.add(crumb);
    crumbs.push(crumb);
  }

  cheeseGroup.position.set(-0.62, 0.02, 0.26);
  cheeseGroup.rotation.y = 0.4;
  root.add(cheeseGroup);

  const glowLight = new THREE.PointLight(0xffbe6b, 11, 9);
  glowLight.position.set(-0.1, 1.35, 1.4);
  root.add(glowLight);

  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 12, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.set(-0.1, 0.9, 0);
  root.add(hitbox);

  return {
    root,
    rig,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tail,
    ears,
    eyes,
    smile,
    cheeseGroup,
    crumbs,
    glowLight,
    hitbox,
  };
}

export default function CorridorWorld3D({ data, progressRef, activePillarId, tickleSignal }) {
  const containerRef = useRef(null);
  const ticklePillRef = useRef(null);
  const bubbleLayerRef = useRef(null);
  const stateRef = useRef({ activePillarId, tickleStart: -10 });

  useEffect(() => {
    stateRef.current.activePillarId = activePillarId;
  }, [activePillarId]);

  useEffect(() => {
    if (tickleSignal > 0) {
      stateRef.current.tickleStart = performance.now() / 1000;
    }
  }, [tickleSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const skyTex = createSkyTexture();
    const dayFogColor = new THREE.Color("#dde3ea");
    const nightFogColor = new THREE.Color("#060b14");
    const nightBgColor = new THREE.Color("#050a13");
    const dayFloorColor = new THREE.Color("#eaf0f5");
    const nightFloorColor = new THREE.Color("#0c1424");
    const dayRibColor = new THREE.Color("#d9dee5");
    const nightRibColor = new THREE.Color("#151f33");
    const dayRimColor = new THREE.Color("#ffd9a8");
    const nightRimColor = new THREE.Color("#ffba66");

    scene.background = skyTex;
    scene.fog = new THREE.FogExp2(dayFogColor.getHex(), 0.0155);

    const camera = new THREE.PerspectiveCamera(42, width / Math.max(1, height), 0.1, 240);

    const getHeroBaseZ = () => {
      const aspect =
        (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight);
      return aspect >= 1.45 ? CAM_START_Z : Math.min(40, (CAM_START_Z * 1.45) / Math.max(0.7, aspect));
    };

    camera.position.set(0, 2.0, getHeroBaseZ());

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4);
    const disposableTextures = [skyTex];

    const hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0x738396, 1.42);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(-10, 18, 22);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const warmFollowLight = new THREE.PointLight(0xffbe6b, 18, 42);
    scene.add(warmFollowLight);

    const coolRimLight = new THREE.PointLight(0x5c80ff, 14, 38);
    scene.add(coolRimLight);

    const floorMat = new THREE.MeshStandardMaterial({
      color: dayFloorColor.clone(),
      roughness: 0.56,
      metalness: 0.14,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(180, 300), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -100;
    floor.receiveShadow = true;
    scene.add(floor);

    const runwayStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 240),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16,
        roughness: 0.3,
        metalness: 0.25,
      })
    );
    runwayStrip.rotation.x = -Math.PI / 2;
    runwayStrip.position.set(0, 0.01, -92);
    scene.add(runwayStrip);

    const edgeStripMat = new THREE.MeshBasicMaterial({ color: 0xffc67c, transparent: true, opacity: 0.55 });
    [-2.18, 2.18].forEach((x) => {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 190), edgeStripMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.015, -94);
      scene.add(line);
    });

    const postMat = new THREE.MeshStandardMaterial({ color: 0x152236, roughness: 0.45, metalness: 0.4 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd79e });
    for (let i = 0; i < 6; i++) {
      const z = 3.2 + i * 3.1;
      [-2.5, 2.5].forEach((x) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), postMat);
        post.position.set(x, 0.21, z);
        scene.add(post);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.06, 0.17), bulbMat);
        cap.position.set(x, 0.44, z);
        scene.add(cap);
      });
    }

    const letterMat = new THREE.MeshStandardMaterial({
      color: 0x0b172a,
      metalness: 0.5,
      roughness: 0.25,
    });

    const createWord = (str, alignRight) => {
      const group = new THREE.Group();
      const gap = 0.34;
      let cursorX = 0;

      for (const ch of str) {
        const built = buildBlockLetterShape(ch);
        if (!built) continue;
        const geo = new THREE.ExtrudeGeometry(built.shape, {
          depth: 1.4,
          bevelEnabled: true,
          bevelThickness: 0.085,
          bevelSize: 0.055,
          bevelSegments: 3,
          curveSegments: 22,
        });
        geo.translate(cursorX, 0, -0.7);
        const mesh = new THREE.Mesh(geo, letterMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        cursorX += built.width + gap;
      }

      const totalWidth = Math.max(0, cursorX - gap);
      group.position.set(alignRight ? -(totalWidth + 2.75) : 2.75, 0.08, 0);
      return group;
    };

    scene.add(createWord(LEFT_WORD, true), createWord(RIGHT_WORD, false));

    const mouthOuter = makeRoundedRectShape(-2.45, 0, 4.9, 5.1, 1.15);
    mouthOuter.holes.push(makeRoundedRectPath(-1.82, 0.02, 3.64, 4.25, 0.85));
    const mouthGeo = new THREE.ExtrudeGeometry(mouthOuter, {
      depth: 1.5,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 4,
      curveSegments: 24,
    });
    mouthGeo.translate(0, 0, -0.75);

    const ribMat = new THREE.MeshStandardMaterial({
      color: dayRibColor.clone(),
      metalness: 0.28,
      roughness: 0.45,
    });
    const mouthRimMat = new THREE.MeshStandardMaterial({
      color: dayRimColor.clone(),
      emissive: 0xffb35c,
      emissiveIntensity: 0.6,
      roughness: 0.24,
    });

    const mouthMesh = new THREE.Mesh(mouthGeo, ribMat);
    mouthMesh.castShadow = true;
    scene.add(mouthMesh);

    const mouthRimShape = makeRoundedRectShape(-1.9, 0.0, 3.8, 4.35, 0.88);
    mouthRimShape.holes.push(makeRoundedRectPath(-1.8, 0.05, 3.6, 4.2, 0.83));
    const mouthRimGeo = new THREE.ExtrudeGeometry(mouthRimShape, {
      depth: 0.18,
      bevelEnabled: false,
      curveSegments: 24,
    });
    mouthRimGeo.translate(0, 0, 0.68);
    scene.add(new THREE.Mesh(mouthRimGeo, mouthRimMat));

    const portalDoors = buildPortalDoors();
    scene.add(portalDoors.group);

    const archOuter = makeRoundedRectShape(-5.6, 0, 11.2, 6.6, 1.55);
    archOuter.holes.push(makeRoundedRectPath(-4.75, 0.0, 9.5, 5.85, 1.25));
    const archGeo = new THREE.ExtrudeGeometry(archOuter, {
      depth: 0.85,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
      curveSegments: 24,
    });
    archGeo.translate(0, 0, -0.425);

    const archRimOuter = makeRoundedRectShape(-4.82, 0.0, 9.64, 5.92, 1.28);
    archRimOuter.holes.push(makeRoundedRectPath(-4.72, 0.02, 9.44, 5.82, 1.22));
    const archRimGeo = new THREE.ExtrudeGeometry(archRimOuter, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 24,
    });
    archRimGeo.translate(0, 0, 0.42);

    for (let i = 0; i < 27; i++) {
      const rz = -7.5 - i * 6.5;
      const rib = new THREE.Mesh(archGeo, ribMat);
      rib.position.z = rz;
      if (i === 0) rib.scale.set(0.65, 0.86, 1);
      if (i === 1) rib.scale.set(0.84, 0.94, 1);
      scene.add(rib);

      const rim = new THREE.Mesh(archRimGeo, mouthRimMat);
      rim.position.z = rz;
      if (i === 0) rim.scale.set(0.65, 0.86, 1);
      if (i === 1) rim.scale.set(0.84, 0.94, 1);
      scene.add(rim);
    }

    const endFrameOuter = makeRoundedRectShape(-6.8, 0.0, 13.6, 7.6, 1.6);
    endFrameOuter.holes.push(makeRoundedRectPath(-6.54, 0.26, 13.08, 7.08, 1.4));
    const endFrameGeo = new THREE.ExtrudeGeometry(endFrameOuter, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.04,
      curveSegments: 28,
    });
    const endFrameMat = new THREE.MeshStandardMaterial({
      color: 0xffebd1,
      emissive: 0xffa838,
      emissiveIntensity: 1.95,
      roughness: 0.18,
    });
    const endFrame = new THREE.Mesh(endFrameGeo, endFrameMat);
    endFrame.position.set(0, -0.35, -188.0);
    scene.add(endFrame);

    const endHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 15),
      new THREE.MeshBasicMaterial({
        map: createGlowHaloTexture("rgba(255,176,66,0.34)", "rgba(255,120,24,0.08)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    endHalo.position.set(0, 3.4, -188.8);
    scene.add(endHalo);

    const floorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 14),
      new THREE.MeshBasicMaterial({
        map: createGlowHaloTexture("rgba(255,180,76,0.32)", "rgba(255,120,28,0.04)"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.set(0, 0.03, -183.5);
    scene.add(floorGlow);

    const endLight = new THREE.PointLight(0xffb148, 28, 34);
    endLight.position.set(0, 3.2, -182);
    scene.add(endLight);

    [
      { text: "ABOUT", z: -13, dark: false },
      { text: "EXPERTISE", z: -34, dark: false },
      { text: "EXPERIENCE", z: -69.5, dark: false },
      { text: "SELECTED WORK", z: -104, dark: true },
      { text: "CONTACT", z: -178, dark: true },
    ].forEach((d) => {
      const decalTex = createFloorDecalTexture(d.text, d.dark);
      disposableTextures.push(decalTex);
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(8.8, 2.2),
        new THREE.MeshBasicMaterial({
          map: decalTex,
          transparent: true,
          depthWrite: false,
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(0, 0.025, d.z);
      scene.add(plane);
    });

    const talhaStandee = buildTalhaStandee(maxAniso);
    talhaStandee.group.position.set(-2.15, 0, -13.2);
    talhaStandee.group.rotation.y = 0.2;
    scene.add(talhaStandee.group);

    // Tech pills end cleanly by z = -45.5 before InvoZone (-55.8)
    const techMeshes = [];
    let techIndex = 0;
    data.expertise.forEach((pillar) => {
      pillar.technologies.forEach((tech) => {
        const side = techIndex % 2 === 0 ? -1 : 1;
        const z = -22.5 - techIndex * 1.0;
        const y = 1.65 + ((techIndex % 3) - 1) * 0.8;
        const x = side * (2.5 + (techIndex % 2) * 0.35);

        const texNormal = createTechPillTexture(tech, false, maxAniso);
        const texActive = createTechPillTexture(tech, true, maxAniso);
        disposableTextures.push(texNormal, texActive);
        const cardMat = new THREE.MeshBasicMaterial({
          map: texNormal,
          transparent: true,
          side: THREE.DoubleSide,
        });
        const card = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.52), cardMat);
        card.position.set(x, y, z);
        card.rotation.y = side * -0.24;
        scene.add(card);
        techMeshes.push({
          mesh: card,
          mat: cardMat,
          baseY: y,
          baseZ: z,
          phase: techIndex * 0.7,
          pillarId: pillar.id,
          texNormal,
          texActive,
        });
        techIndex++;
      });
    });

    // Experience monoliths LOCKED to their exact HUD card highlight moments (dz = 9.5)
    const monolithItems = [];
    const makeMonolith = (item, word, stepNum, x, z, rotY) => {
      const sideMat = new THREE.MeshStandardMaterial({
        color: 0xd0d6de,
        roughness: 0.48,
        metalness: 0.22,
        transparent: true,
      });
      const faceTex = createMonolithTexture(item, word, stepNum, maxAniso);
      disposableTextures.push(faceTex);
      const faceMat = new THREE.MeshStandardMaterial({
        map: faceTex,
        roughness: 0.34,
        metalness: 0.04,
        transparent: true,
      });

      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.45, 0.2), [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        faceMat,
        sideMat,
      ]);
      slab.position.set(x, 1.98, z);
      slab.rotation.y = rotY;
      slab.castShadow = true;
      scene.add(slab);
      monolithItems.push({ mesh: slab, sideMat, faceMat, baseZ: z });
    };

    data.experience.now.forEach((item, idx) => {
      const peakP = EXP_NOW_PEAKS[idx] ?? 0.35 + idx * 0.04;
      const z = progressToCamZ(peakP) - 9.5;
      makeMonolith(item, "Now", idx + 1, idx === 0 ? 2.15 : 2.25, z, -0.18);
    });

    data.experience.before.forEach((item, idx) => {
      const peakP = EXP_BEFORE_PEAKS[idx] ?? 0.432 + idx * 0.04;
      const z = progressToCamZ(peakP) - 9.5;
      makeMonolith(
        item,
        "Before",
        data.experience.now.length + idx + 1,
        idx === 0 ? -2.15 : -2.25,
        z,
        0.18
      );
    });

    // Selected Work billboards LOCKED to exact HUD window midpoints (dz = 9.8, crisp backlit)
    const billboardItems = [];
    data.work.featured.forEach((project, idx) => {
      const isRight = idx % 2 === 0;
      const peakP = WORK_FEATURED_PEAKS[idx] ?? 0.562 + idx * 0.072;
      const bz = progressToCamZ(peakP) - 9.8;

      const g = new THREE.Group();
      g.position.set(isRight ? 2.05 : -2.05, 0, bz);
      g.rotation.y = isRight ? -0.16 : 0.16;

      const screenTex = createBillboardTexture(project, idx, maxAniso);
      disposableTextures.push(screenTex);
      const screenMat = new THREE.MeshBasicMaterial({
        map: screenTex,
        transparent: true,
        fog: false,
      });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.55, 2.22), screenMat);
      screen.position.y = 2.4;
      g.add(screen);

      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x1a2842,
        emissive: 0x0b152a,
        emissiveIntensity: 0.4,
        metalness: 0.65,
        roughness: 0.28,
        transparent: true,
        fog: false,
      });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.7, 2.36, 0.12), frameMat);
      frame.position.set(0, 2.4, -0.075);
      g.add(frame);

      const standMat = new THREE.MeshStandardMaterial({
        color: 0x24334d,
        metalness: 0.7,
        roughness: 0.3,
        transparent: true,
        fog: false,
      });
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.22, 0.12), standMat);
      stand.position.set(0, 0.61, -0.075);
      g.add(stand);

      scene.add(g);
      billboardItems.push({ group: g, screenMat, frameMat, standMat, baseZ: bz, idx });
    });

    // "More case studies" Gallery Wall synced to WORK_MORE_PEAK (0.833)
    const galleryItems = [];
    const moreBaseZ = progressToCamZ(WORK_MORE_PEAK) - 9.8;
    (data.work.more || []).slice(0, 2).forEach((project, i) => {
      const tex = createBillboardTexture(project, i + 4, maxAniso);
      disposableTextures.push(tex);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false });
      const tile = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 1.61), mat);
      tile.position.set(2.1, i === 0 ? 3.25 : 1.48, moreBaseZ);
      tile.rotation.y = -0.15;
      scene.add(tile);
      galleryItems.push({ mesh: tile, mat, baseZ: moreBaseZ, maxOpacity: 1 });
    });
    (data.work.featured || []).slice(0, 2).forEach((project, i) => {
      const tex = createBillboardTexture(project, i, maxAniso);
      disposableTextures.push(tex);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false });
      const tile = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.18), mat);
      tile.position.set(3.25, i === 0 ? 3.3 : 1.85, moreBaseZ - 6.5);
      tile.rotation.y = -0.24;
      scene.add(tile);
      galleryItems.push({ mesh: tile, mat, baseZ: moreBaseZ - 6.5, maxOpacity: 0.42 });
    });

    const tom = buildTomCat();
    tom.root.position.set(0, 0, 2.8);
    tom.root.scale.setScalar(0.84);
    scene.add(tom.root);

    const jerry = buildJerryMouse();
    jerry.root.position.set(2.35, 0, -177.8);
    jerry.root.scale.setScalar(0.001);
    jerry.root.visible = false;
    scene.add(jerry.root);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-10, -10);
    const activeBubbles = [];
    let isHoveringChar = false;
    let lastPtrClientX = 0;
    let lastPtrClientY = 0;
    let lastScrollTime = 0;

    const spawnBubble = (text, sideX = 0) => {
      const layer = bubbleLayerRef.current;
      if (!layer) return;
      const el = document.createElement("div");
      el.textContent = text;
      el.style.cssText = [
        "position:absolute",
        "font-family:ui-rounded, system-ui, sans-serif",
        "font-weight:800",
        "font-size:15px",
        "color:#0b1424",
        "background:#f9f8f4",
        "border:2px solid #0b1424",
        "padding:4px 11px",
        "border-radius:999px",
        "box-shadow:0 8px 20px rgba(0,0,0,0.28)",
        "transform:translate(-50%,-50%) scale(0.6)",
        "pointer-events:none",
        "white-space:nowrap",
        "will-change:transform,opacity",
      ].join(";");
      layer.appendChild(el);
      activeBubbles.push({
        el,
        birth: performance.now() / 1000,
        life: 1.25,
        offsetX: sideX,
        driftX: (Math.random() - 0.5) * 32,
      });
    };

    const triggerTickle = (isJerryZone) => {
      stateRef.current.tickleStart = performance.now() / 1000;
      const lines = isJerryZone
        ? ["squeak!", "hee!", "cheese!", "haha!"]
        : ["MEOW!", "HEY!", "purr~", "WHOA!"];
      spawnBubble(lines[Math.floor(Math.random() * lines.length)], -22);
      setTimeout(() => {
        if (bubbleLayerRef.current) {
          spawnBubble(isJerryZone ? "haha!" : "hi!", 28);
        }
      }, 170);
    };

    let ptrX = 0;
    let ptrY = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let smoothProgress = 0;
    let prevProgress = 0;
    let lastMeowAt = -20;

    const onPointerMove = (e) => {
      lastPtrClientX = e.clientX;
      lastPtrClientY = e.clientY;
      ptrX = (e.clientX / window.innerWidth) * 2 - 1;
      ptrY = (e.clientY / window.innerHeight) * 2 - 1;
      pointerNDC.set(ptrX, -ptrY);
    };

    const onPointerDown = (e) => {
      if (e.target && typeof e.target.closest === "function") {
        if (e.target.closest("a, button, input, textarea, [role='button']")) return;
      }
      const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
      const targetHitbox =
        smoothProgress > 0.94
          ? jerry.root.visible
            ? jerry.hitbox
            : null
          : tom.root.visible
            ? tom.hitbox
            : null;
      if (targetHitbox && raycaster.intersectObject(targetHitbox, false).length > 0) {
        triggerTickle(smoothProgress > 0.94);
      }
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onResize, { passive: true });

    const clock = new THREE.Clock();
    const headWorldPos = new THREE.Vector3();
    let rafId;
    let wasNight = false;
    let prevBodyCursor = "";

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const nowSec = performance.now() / 1000;

      const targetP = clamp01(progressRef.current || 0);
      prevProgress = smoothProgress;
      smoothProgress += (targetP - smoothProgress) * 0.14; // snappier sync with HUD
      const deltaP = Math.abs(smoothProgress - prevProgress);
      if (deltaP > 0.00025) lastScrollTime = nowSec;
      const isScrolling = nowSec - lastScrollTime < 0.28;
      const walkSpeed = Math.min(1, deltaP * 260);

      smoothPx += (ptrX - smoothPx) * 0.05;
      smoothPy += (ptrY - smoothPy) * 0.05;

      // Night transition begins right after Superior University (0.492)
      const nightMix = smoothstep(0.492, 0.53, smoothProgress);
      if (nightMix > 0.08) {
        if (!wasNight) {
          scene.background = nightBgColor.clone();
          wasNight = true;
        }
        scene.background.lerpColors(dayFogColor, nightBgColor, nightMix);
      } else if (wasNight) {
        scene.background = skyTex;
        wasNight = false;
      }

      scene.fog.color.lerpColors(dayFogColor, nightFogColor, nightMix);
      scene.fog.density = lerp(0.0155, 0.0168, nightMix);
      floorMat.color.lerpColors(dayFloorColor, nightFloorColor, nightMix);
      ribMat.color.lerpColors(dayRibColor, nightRibColor, nightMix);
      mouthRimMat.color.lerpColors(dayRimColor, nightRimColor, nightMix);
      mouthRimMat.emissiveIntensity = lerp(0.55, 1.55, nightMix);
      hemiLight.intensity = lerp(1.42, 0.56, nightMix);
      keyLight.intensity = lerp(1.6, 0.72, nightMix);
      renderer.toneMappingExposure = lerp(1.08, 1.18, nightMix);

      const doorOpen = smoothstep(0.005, 0.055, smoothProgress);
      const maxSwing = 1.82;
      portalDoors.leftDoor.rotation.y = doorOpen * maxSwing;
      portalDoors.rightDoor.rotation.y = -doorOpen * maxSwing;
      portalDoors.seamGlowMat.emissiveIntensity =
        1.6 + Math.sin(t * 2.5) * 0.25 + Math.sin(doorOpen * Math.PI) * 1.2;
      portalDoors.centerSlitMat.opacity = Math.max(0, (1 - doorOpen * 1.8) * 0.78);
      portalDoors.floorLeakMat.opacity = 0.4 + Math.sin(doorOpen * Math.PI) * 0.48;
      portalDoors.crackGlowMat.opacity = 0.1 + Math.sin(doorOpen * Math.PI) * 0.72;

      const heroBaseZ = getHeroBaseZ();
      const heroPhase = clamp01(smoothProgress / 0.088);
      const targetCamZ =
        smoothProgress <= 0.088
          ? lerp(heroBaseZ, 3.6, heroPhase)
          : progressToCamZ(smoothProgress);

      const lookY =
        smoothProgress <= 0.088 ? lerp(5.2, 2.28, smoothstep(0, 1, heroPhase)) : 2.28;
      const lookZ =
        smoothProgress <= 0.088
          ? lerp(0.0, targetCamZ - 14, smoothstep(0, 1, heroPhase))
          : targetCamZ - 14;

      camera.position.x = smoothPx * (smoothProgress < 0.088 ? 0.9 : 0.2);
      camera.position.y = lerp(2.0, 2.25, smoothstep(0, 0.088, smoothProgress)) - smoothPy * 0.12;
      camera.position.z = targetCamZ;
      camera.lookAt(smoothPx * 0.16, lookY, lookZ);

      warmFollowLight.position.set(smoothPx * 0.5, 3.6, targetCamZ - 8.5);
      warmFollowLight.intensity = lerp(16, 26, nightMix);
      coolRimLight.position.set(smoothPx * 2, 2.4, targetCamZ - 13);

      talhaStandee.group.position.y = Math.sin(t * 1.45) * 0.04;
      talhaStandee.group.rotation.y = 0.2 + smoothPx * 0.06;

      const actPillar = stateRef.current.activePillarId;
      techMeshes.forEach((item) => {
        item.mesh.position.y = item.baseY + Math.sin(t * 1.4 + item.phase) * 0.07;
        const desiredMap = item.pillarId === actPillar ? item.texActive : item.texNormal;
        if (item.mat.map !== desiredMap) {
          item.mat.map = desiredMap;
          item.mat.needsUpdate = true;
        }
        const dz = targetCamZ - item.baseZ;
        const fade = smoothstep(30, 16, dz) * smoothstep(2.8, 5.5, dz);
        item.mesh.visible = fade > 0.02;
        item.mat.opacity = fade;
      });

      // Experience slabs: crisp hero presence at dz = 6..13.5, clean exit before next station
      monolithItems.forEach((m) => {
        const dz = targetCamZ - m.baseZ;
        const fade = smoothstep(21.5, 13.0, dz) * smoothstep(3.8, 6.2, dz);
        m.mesh.visible = fade > 0.02;
        if (m.mesh.visible) {
          m.faceMat.opacity = fade;
          m.sideMat.opacity = fade;
          m.faceMat.depthWrite = fade > 0.45;
          m.sideMat.depthWrite = fade > 0.45;
        }
      });

      // Selected Work billboards: fade in sharply right when their card starts, vanish past edge
      billboardItems.forEach((b) => {
        const dz = targetCamZ - b.baseZ;
        const fade = smoothstep(21.5, 13.5, dz) * smoothstep(4.6, 7.0, dz);
        b.group.visible = fade > 0.02;
        if (b.group.visible) {
          b.group.position.y = Math.sin(t * 1.1 + b.idx) * 0.04;
          b.screenMat.opacity = fade;
          b.frameMat.opacity = fade;
          b.standMat.opacity = fade;
          b.frameMat.depthWrite = fade > 0.5;
        }
      });

      galleryItems.forEach((g) => {
        const dz = targetCamZ - g.baseZ;
        const fade = smoothstep(25, 14, dz) * smoothstep(4.8, 7.6, dz) * g.maxOpacity;
        g.mesh.visible = fade > 0.02;
        if (g.mesh.visible) {
          g.mat.opacity = fade;
        }
      });

      const tickleAge = nowSec - stateRef.current.tickleStart;
      const isTickled = tickleAge >= 0 && tickleAge < 1.35;
      const tickleEnv = isTickled ? Math.sin(clamp01(tickleAge / 1.35) * Math.PI) : 0;
      const blink = Math.sin(t * 0.85) > 0.992 ? 0.12 : 1;

      const tomShow = smoothProgress < 0.95;
      tom.root.visible = tomShow;
      if (tomShow) {
        let tx = 0;
        let tz = 2.8;
        let tRotY = 0;
        let tScale = 0.84;

        if (smoothProgress < 0.032) {
          tx = 0;
          tz = 2.8;
          tRotY = smoothPx * 0.35;
          tScale = 0.84;
        } else if (smoothProgress < 0.088) {
          const enter = smoothstep(0.032, 0.088, smoothProgress);
          tx = lerp(0, 0.45, enter);
          tz = lerp(2.8, -5.0, enter);
          tRotY = lerp(0, Math.PI, smoothstep(0.032, 0.056, smoothProgress));
          tScale = lerp(0.84, 0.68, enter);
        } else if (smoothProgress < 0.17) {
          const out = smoothstep(0.088, 0.13, smoothProgress);
          tx = lerp(0.45, 0.6, out);
          tz = lerp(-5.0, targetCamZ - 11.2, out);
          tRotY = Math.PI;
          tScale = lerp(0.68, 0.6, out);
        } else if (smoothProgress < 0.895) {
          let dodgeX = 0;
          if (smoothProgress > 0.52 && smoothProgress < 0.6) dodgeX = -0.22;
          else if (smoothProgress > 0.6 && smoothProgress < 0.67) dodgeX = 0.22;
          else if (smoothProgress > 0.67 && smoothProgress < 0.74) dodgeX = -0.22;
          else if (smoothProgress > 0.74 && smoothProgress < 0.81) dodgeX = 0.22;
          tx = dodgeX;
          tz = targetCamZ - 8.0;
          tRotY = isScrolling
            ? Math.PI
            : Math.sin(t * 0.9) * 0.22 + (smoothProgress > 0.2 ? Math.PI - 0.32 : 0);
          tScale = 0.68;

          if (smoothProgress > 0.22 && smoothProgress < 0.32 && nowSec - lastMeowAt > 8 && Math.random() < 0.008) {
            lastMeowAt = nowSec;
            spawnBubble("MEOW!", 24);
          }
        } else {
          const exitK = smoothstep(0.895, 0.945, smoothProgress);
          tx = lerp(0, -3.5, exitK);
          tz = targetCamZ - lerp(8.0, 6.2, exitK);
          tRotY = Math.PI * 1.45;
          tScale = Math.max(0.001, lerp(0.68, 0.001, exitK));
        }

        tom.root.position.x = lerp(tom.root.position.x, tx, 0.12);
        tom.root.position.z = lerp(tom.root.position.z, tz, 0.14);
        tom.root.rotation.y = lerp(tom.root.rotation.y, tRotY, 0.12);
        tom.root.scale.setScalar(lerp(tom.root.scale.x, tScale, 0.14));

        const stride = t * 10.5;
        const breathe = Math.sin(t * 2.4) * 0.018;
        if (isTickled && smoothProgress <= 0.94) {
          const w = Math.sin(t * 34) * tickleEnv;
          tom.rig.position.y = Math.abs(Math.sin(t * 14)) * 0.38 * tickleEnv;
          tom.rig.rotation.z = w * 0.2;
          tom.rig.scale.set(1 - tickleEnv * 0.05, 1 + tickleEnv * 0.08, 1 - tickleEnv * 0.05);
          tom.leftArm.rotation.z = -1.2 + Math.sin(t * 28) * 0.4;
          tom.rightArm.rotation.z = 1.2 - Math.sin(t * 28) * 0.4;
          tom.leftLeg.rotation.x = Math.sin(t * 24) * 0.36;
          tom.rightLeg.rotation.x = -Math.sin(t * 24) * 0.36;
          tom.ears[0].rotation.z = 0.34 + Math.sin(t * 26) * 0.18;
          tom.ears[1].rotation.z = -0.34 - Math.sin(t * 26) * 0.18;
          tom.tail.rotation.y = Math.sin(t * 32) * 0.65;
          tom.smile.scale.set(1.25, 1.25, 1);
        } else {
          tom.rig.position.y =
            Math.abs(Math.sin(t * 2.2)) * 0.035 + Math.abs(Math.sin(stride)) * 0.1 * walkSpeed;
          tom.rig.rotation.z = Math.sin(stride) * 0.05 * walkSpeed;
          tom.rig.scale.set(1 - breathe * 0.6, 1 + breathe, 1 - breathe * 0.6);
          tom.leftLeg.rotation.x = Math.sin(stride) * 0.54 * walkSpeed;
          tom.rightLeg.rotation.x = -Math.sin(stride) * 0.54 * walkSpeed;
          tom.leftArm.rotation.z = -0.14 + Math.sin(t * 2.6) * 0.07;
          tom.rightArm.rotation.z = 0.14 - Math.sin(t * 2.6) * 0.07;
          tom.leftArm.rotation.x = -Math.sin(stride) * 0.42 * walkSpeed;
          tom.rightArm.rotation.x = Math.sin(stride) * 0.42 * walkSpeed;
          tom.ears[0].rotation.z = 0.34 + Math.sin(t * 1.9) * 0.035;
          tom.ears[1].rotation.z = -0.34 - Math.sin(t * 1.9) * 0.035;
          tom.tail.rotation.y = Math.sin(t * (isScrolling ? 9.5 : 2.8)) * 0.32;
          tom.smile.scale.set(1, 1, 1);
        }
        tom.head.rotation.y = smoothPx * 0.24;
        tom.head.rotation.x = smoothPy * 0.1;
        tom.faceLight.intensity = lerp(2.2, 5.2, nightMix);
        tom.eyes.forEach((eg) => {
          eg.scale.y = blink;
        });
      }

      const jerryIn = smoothstep(0.94, 0.978, smoothProgress);
      jerry.root.visible = jerryIn > 0.01;
      if (jerry.root.visible) {
        jerry.root.position.set(lerp(4.4, 2.35, jerryIn), 0, targetCamZ - 7.8);
        jerry.root.rotation.y = lerp(-0.9, -0.34, jerryIn);
        jerry.root.scale.setScalar(Math.max(0.001, jerryIn * 0.94));

        const jBreathe = Math.sin(t * 2.8) * 0.02;
        if (isTickled && smoothProgress > 0.94) {
          const w = Math.sin(t * 36) * tickleEnv;
          jerry.rig.position.y = Math.abs(Math.sin(t * 16)) * 0.34 * tickleEnv;
          jerry.rig.rotation.z = w * 0.22;
          jerry.rig.scale.set(1 - tickleEnv * 0.05, 1 + tickleEnv * 0.09, 1 - tickleEnv * 0.05);
          jerry.leftArm.rotation.z = -1.25 + Math.sin(t * 30) * 0.45;
          jerry.rightArm.rotation.z = 1.25 - Math.sin(t * 30) * 0.45;
          jerry.leftLeg.rotation.x = Math.sin(t * 26) * 0.38;
          jerry.rightLeg.rotation.x = -Math.sin(t * 26) * 0.38;
          jerry.ears[0].rotation.z = 0.26 + Math.sin(t * 28) * 0.2;
          jerry.ears[1].rotation.z = -0.26 - Math.sin(t * 28) * 0.2;
          jerry.smile.scale.set(1.3, 1.3, 1);
          jerry.glowLight.intensity = 12 + tickleEnv * 12;
        } else {
          jerry.rig.position.y = Math.abs(Math.sin(t * 2.8)) * 0.04;
          jerry.rig.rotation.z = Math.sin(t * 2.2) * 0.03;
          jerry.rig.scale.set(1 - jBreathe * 0.5, 1 + jBreathe, 1 - jBreathe * 0.5);
          jerry.leftArm.rotation.z = -0.18 + Math.sin(t * 3.0) * 0.09;
          jerry.rightArm.rotation.z = 1.15 + Math.sin(t * 5.0) * 0.28;
          jerry.leftLeg.rotation.x = 0;
          jerry.rightLeg.rotation.x = 0;
          jerry.ears[0].rotation.z = 0.26 + Math.sin(t * 2.4) * 0.04;
          jerry.ears[1].rotation.z = -0.26 - Math.sin(t * 2.4) * 0.04;
          jerry.tail.rotation.y = Math.sin(t * 3.8) * 0.34;
          jerry.smile.scale.set(1, 1, 1);
          jerry.glowLight.intensity = 11;
        }
        jerry.cheeseGroup.rotation.y = 0.4 + Math.sin(t * 1.4) * 0.06;
        jerry.crumbs.forEach((crumb, ci) => {
          const ang = t * 1.4 + ci * ((Math.PI * 2) / 3);
          crumb.position.set(
            Math.cos(ang) * 0.34,
            0.42 + Math.sin(t * 2.6 + ci * 1.5) * 0.08,
            Math.sin(ang) * 0.26
          );
          crumb.rotation.y = t * 2.1 + ci;
          crumb.rotation.x = t * 1.5;
        });
        jerry.head.rotation.y = smoothPx * 0.26;
        jerry.head.rotation.x = smoothPy * 0.1;
        jerry.eyes.forEach((eg) => {
          eg.scale.y = blink;
        });
      }

      const isJerryPhase = smoothProgress > 0.94 && jerry.root.visible;
      const activeChar = isJerryPhase ? jerry : tom;
      raycaster.setFromCamera(pointerNDC, camera);
      isHoveringChar = activeChar.root.visible && raycaster.intersectObject(activeChar.hitbox, false).length > 0;

      const targetCursor = isHoveringChar ? "pointer" : "";
      if (targetCursor !== prevBodyCursor) {
        document.body.style.cursor = targetCursor;
        prevBodyCursor = targetCursor;
      }

      const pill = ticklePillRef.current;
      if (pill) {
        if (isHoveringChar) {
          pill.style.opacity = "1";
          pill.style.transform = `translate3d(${lastPtrClientX + 14}px, ${lastPtrClientY - 18}px, 0) scale(1)`;
          pill.textContent = isJerryPhase ? "SQUEAK!" : "MEOW!";
        } else {
          pill.style.opacity = "0";
          pill.style.transform = `translate3d(${lastPtrClientX + 14}px, ${lastPtrClientY - 18}px, 0) scale(0.85)`;
        }
      }

      if (activeBubbles.length > 0) {
        const bubbleOffsetY = isJerryPhase ? 1.65 : 2.15;
        headWorldPos.set(
          activeChar.root.position.x,
          activeChar.root.position.y + bubbleOffsetY * activeChar.root.scale.y,
          activeChar.root.position.z
        );
        headWorldPos.project(camera);
        const baseX = (headWorldPos.x * 0.5 + 0.5) * window.innerWidth;
        const baseY = (-headWorldPos.y * 0.5 + 0.5) * window.innerHeight;

        for (let i = activeBubbles.length - 1; i >= 0; i--) {
          const b = activeBubbles[i];
          const age = nowSec - b.birth;
          if (age > b.life) {
            b.el.remove();
            activeBubbles.splice(i, 1);
          } else {
            const k = age / b.life;
            const pop = k < 0.16 ? 0.6 + (k / 0.16) * 0.5 : 1.0 - k * 0.12;
            const fade = k > 0.72 ? 1 - (k - 0.72) / 0.28 : 1;
            b.el.style.opacity = String(fade);
            b.el.style.transform = `translate3d(${baseX + b.offsetX + b.driftX * k}px, ${
              baseY - k * 64
            }px, 0) translate(-50%, -50%) scale(${pop})`;
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      document.body.style.cursor = "";
      activeBubbles.forEach((b) => b.el.remove());
      disposableTextures.forEach((tx) => tx?.dispose());
      talhaStandee.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [data]);

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 h-screen w-screen overflow-hidden"
        style={{ zIndex: 1 }}
      />
      <div
        ref={bubbleLayerRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 overflow-hidden"
        style={{ zIndex: 25 }}
      />
      <div
        ref={ticklePillRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed top-0 left-0 rounded-full border border-[#ffc98a]/60 bg-[#587bff] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-xl"
        style={{
          zIndex: 45,
          opacity: 0,
          transition: "opacity 0.14s ease",
          willChange: "transform, opacity",
        }}
      >
        SQUEAK!
      </div>
    </>
  );
}