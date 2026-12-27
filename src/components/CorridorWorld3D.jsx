import { useEffect, useRef } from "react";
import * as THREE from "three";

const LEFT_WORD = "TAL";
const RIGHT_WORD = "HA";
const CAM_START_Z = 29.5;
const CAM_END_Z = -170.0;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text || "").split(" ");
  let line = "";
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        const rest = words.slice(i).join(" ");
        ctx.fillText(
          ctx.measureText(rest).width > maxWidth ? `${rest.slice(0, 32)}…` : rest,
          x,
          y + lineCount * lineHeight
        );
        return;
      }
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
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
  g.addColorStop(0.0, "#4b5a6f");
  g.addColorStop(0.32, "#738294");
  g.addColorStop(0.64, "#b2bcc6");
  g.addColorStop(0.88, "#e2e7ec");
  g.addColorStop(1.0, "#f0f3f6");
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

/**
 * Scroll-activated arched double doors inside the hero mouth portal.
 * Swings smoothly inward into the corridor as scroll progresses.
 */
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

  // Subtle vertical light crack visible while doors are closed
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

  // Warm light spilling under threshold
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

  // Backlight burst inside tunnel revealed as doors swing open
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
  ctx.font = "800 132px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = dark ? "rgba(234,233,228,0.14)" : "rgba(15,24,40,0.11)";
  ctx.fillText(label.toUpperCase(), 512, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTechPillTexture(label, isHighlighted) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext("2d");

  ctx.clearRect(0, 0, 512, 148);
  ctx.fillStyle = isHighlighted ? "rgba(12,22,38,0.96)" : "rgba(255,255,255,0.94)";
  ctx.strokeStyle = isHighlighted ? "#587bff" : "rgba(15,24,40,0.14)";
  ctx.lineWidth = isHighlighted ? 8 : 3.5;

  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 124, 42);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(62, 74, 15, 0, Math.PI * 2);
  ctx.fillStyle = isHighlighted ? "#7392ff" : "#2549d8";
  ctx.fill();

  ctx.font = "600 34px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = isHighlighted ? "#ffffff" : "#0e1726";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label.length > 18 ? `${label.slice(0, 17)}…` : label, 96, 75);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMonolithTexture(item, sectionWord) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 960;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, 960);
  grad.addColorStop(0, "#f9fafc");
  grad.addColorStop(1, "#e1e6ee");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 960);

  ctx.strokeStyle = "rgba(15,24,40,0.1)";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 600, 920);

  ctx.font = "500 22px ui-monospace, monospace";
  ctx.fillStyle = "#4868eb";
  ctx.fillText(`${sectionWord}  ·  ${item.tag}`.toUpperCase(), 58, 92);

  ctx.font = "700 60px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#0b1424";
  wrapText(ctx, item.title, 58, 215, 524, 72, 3);

  ctx.font = "500 25px ui-monospace, monospace";
  ctx.fillStyle = "#4b5563";
  wrapText(ctx, item.role, 58, 438, 524, 34, 2);

  ctx.fillStyle = "#587bff";
  ctx.fillRect(58, 534, 120, 6);

  ctx.font = "400 27px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#263142";
  wrapText(ctx, item.description, 58, 608, 524, 41, 6);

  ctx.font = "800 94px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "rgba(12,22,38,0.08)";
  ctx.fillText(sectionWord.toUpperCase(), 56, 888);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBillboardTexture(project, idx) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, "#121d33");
  grad.addColorStop(0.55, "#0a1120");
  grad.addColorStop(1, "#070c16");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  const barGrad = ctx.createLinearGradient(0, 0, 1024, 0);
  barGrad.addColorStop(0, "#587bff");
  barGrad.addColorStop(1, "#ffc98a");
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 1024, 8);

  const orb = ctx.createRadialGradient(840, 150, 20, 840, 150, 320);
  orb.addColorStop(0, "rgba(88,123,255,0.28)");
  orb.addColorStop(1, "rgba(88,123,255,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.font = "500 22px ui-monospace, monospace";
  ctx.fillStyle = "#8fa6ff";
  ctx.fillText(`0${idx + 1}  /  ${project.domain}`.toUpperCase(), 62, 86);

  ctx.font = "600 58px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#f4f5f7";
  wrapText(ctx, project.title, 62, 188, 900, 70, 2);

  ctx.font = "400 25px ui-monospace, monospace";
  ctx.fillStyle = "#a8b3c4";
  ctx.fillText(project.role || "", 62, 328);

  ctx.font = "400 27px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = "#cfd6e2";
  wrapText(ctx, project.summary, 62, 404, 880, 39, 3);

  let tx = 62;
  ctx.font = "500 21px ui-monospace, monospace";
  (project.stack || []).slice(0, 4).forEach((tag) => {
    const w = ctx.measureText(tag).width + 38;
    if (tx + w > 960) return;
    ctx.strokeStyle = "rgba(255,201,138,0.45)";
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tx, 534, w, 46, 23);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#eae9e4";
    ctx.fillText(tag, tx + 19, 565);
    tx += w + 14;
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedPhotoTexture(img) {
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

function buildTalhaStandee() {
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
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 3.36), planeMat);
  plane.position.set(0, 1.98, 0);
  group.add(plane);

  const backSlab = new THREE.Mesh(
    new THREE.BoxGeometry(2.68, 3.28, 0.08),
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
          loadedTex = rawTex;
          planeMat.map = rawTex;
          planeMat.needsUpdate = true;
          const img = rawTex.image;
          const aspect = (img?.naturalWidth || 1) / Math.max(1, img?.naturalHeight || 1);
          const targetH = 3.75;
          plane.geometry.dispose();
          plane.geometry = new THREE.PlaneGeometry(targetH * aspect, targetH);
          plane.position.y = targetH / 2 + 0.02;
          backSlab.visible = false;
        } else {
          const rounded = createRoundedPhotoTexture(rawTex.image);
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

/**
 * TOM (Classic grey-blue & white cartoon cat):
 * Guards the closed doors at 01 Home, trots inside once they open,
 * and leads down the corridor until handing off near the end zone.
 */
function buildTomCat() {
  const root = new THREE.Group();

  const furMat = new THREE.MeshStandardMaterial({
    color: 0x5c728d,
    emissive: 0x162233,
    emissiveIntensity: 0.22,
    roughness: 0.36,
    metalness: 0.06,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f9,
    emissive: 0x1b222d,
    emissiveIntensity: 0.08,
    roughness: 0.38,
    metalness: 0.04,
  });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf09aa8, roughness: 0.42 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xfcfde8, roughness: 0.16 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x3eb867, roughness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0a0e14, roughness: 0.1 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1c222c, roughness: 0.2 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0x1e2633 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshBasicMaterial({ color: 0x060b14, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  // Legs with white paws
  const makeLeg = (side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0.44, 0);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 10, 14), furMat);
    calf.position.y = -0.15;
    calf.castShadow = true;
    leg.add(calf);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.138, 16, 12), whiteMat);
    paw.scale.set(0.95, 0.58, 1.48);
    paw.position.set(0, -0.34, 0.09);
    paw.castShadow = true;
    leg.add(paw);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  rig.add(leftLeg, rightLeg);

  // Torso + classic white chest/belly patch
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.41, 24, 20), furMat);
  torso.scale.set(0.88, 1.15, 0.78);
  torso.position.y = 0.84;
  torso.castShadow = true;
  rig.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), whiteMat);
  belly.scale.set(0.76, 1.08, 0.48);
  belly.position.set(0, 0.82, 0.22);
  rig.add(belly);

  // Long expressive curved cat tail with fluffy white tip
  const tail = new THREE.Group();
  tail.position.set(0, 0.56, -0.26);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.05, -0.38),
    new THREE.Vector3(0.12, 0.24, -0.68),
    new THREE.Vector3(0.06, 0.62, -0.58),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 22, 0.068, 10, false), furMat);
  tailMesh.castShadow = true;
  tail.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), whiteMat);
  tailTip.scale.set(1, 1.25, 1);
  tailTip.position.set(0.06, 0.64, -0.58);
  tail.add(tailTip);
  rig.add(tail);

  // Arms with white paw mittens
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.34, 1.02, 0.02);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.28, 8, 12), furMat);
    limb.position.set(side * 0.08, -0.15, 0.03);
    limb.rotation.z = side * 0.42;
    limb.castShadow = true;
    arm.add(limb);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), whiteMat);
    mitten.position.set(side * 0.16, -0.31, 0.07);
    arm.add(mitten);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  rig.add(leftArm, rightArm);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.46, 0.03);
  rig.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.39, 28, 22), furMat);
  skull.scale.set(1.1, 0.94, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Classic pointed cat ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.36, 16), furMat);
    ear.position.set(side * 0.25, 0.36, -0.02);
    ear.rotation.z = side * -0.25;
    ear.castShadow = true;
    head.add(ear);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.23, 12), pinkMat);
    inner.position.set(side * 0.25, 0.34, 0.036);
    inner.rotation.z = side * -0.25;
    head.add(inner);
  });

  // Top head fur tuft
  [-0.08, 0, 0.08].forEach((tx, idx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.045, idx === 1 ? 0.15 : 0.11, 10), furMat);
    tuft.position.set(tx, 0.39, 0.04);
    tuft.rotation.z = tx * -2.2;
    head.add(tuft);
  });

  // White muzzle & puffy cheeks
  const muzzleCenter = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), whiteMat);
  muzzleCenter.scale.set(1.3, 0.72, 0.72);
  muzzleCenter.position.set(0, -0.09, 0.29);
  head.add(muzzleCenter);

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), whiteMat);
    cheek.scale.set(1.25, 0.76, 0.65);
    cheek.position.set(side * 0.17, -0.09, 0.25);
    head.add(cheek);
  });

  // Playful green-gold eyes + eyebrows
  const eyes = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.15, 0.08, 0.31);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), scleraMat);
    sclera.scale.set(0.84, 1.15, 0.56);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), irisMat);
    iris.scale.set(0.85, 1.05, 0.45);
    iris.position.set(side * -0.01, -0.01, 0.04);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), pupilMat);
    pupil.scale.set(0.85, 1.05, 0.4);
    pupil.position.set(side * -0.01, -0.01, 0.06);
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), glintMat);
    glint.position.set(side * -0.025, 0.02, 0.072);
    eyeGroup.add(glint);

    head.add(eyeGroup);
    eyes.push(eyeGroup);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.04), pupilMat);
    brow.position.set(side * 0.15, 0.22, 0.33);
    brow.rotation.z = side * -0.22;
    head.add(brow);
  });

  // Dark rounded cat nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), noseMat);
  nose.scale.set(1.25, 0.85, 0.9);
  nose.position.set(0, -0.02, 0.39);
  head.add(nose);

  // Grin smile
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 10, 18, Math.PI), noseMat);
  smile.position.set(0, -0.115, 0.375);
  smile.rotation.z = Math.PI;
  head.add(smile);

  // 6 crisp whiskers (3 per side)
  [-1, 1].forEach((side) => {
    [-0.08, 0.0, 0.08].forEach((ang, idx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 6), whiskerMat);
      w.position.set(side * 0.31, -0.06 + (idx - 1) * 0.04, 0.31);
      w.rotation.z = Math.PI / 2 + side * (ang * 1.8);
      w.rotation.y = side * -0.28;
      head.add(w);
    });
  });

  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, 12, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.set(0, 1.05, 0);
  root.add(hitbox);

  return { root, rig, head, leftArm, rightArm, leftLeg, rightLeg, tail, eyes, smile, hitbox };
}

/**
 * JERRY (Cute warm-brown cartoon mouse with big round ears & Swiss cheese wedge):
 * Pops in happily beside the warm amber Contact portal at 06 Contact.
 */
function buildJerryMouse() {
  const root = new THREE.Group();

  const furMat = new THREE.MeshStandardMaterial({
    color: 0xa66235,
    emissive: 0x3b1d08,
    emissiveIntensity: 0.25,
    roughness: 0.36,
    metalness: 0.05,
  });
  const tanMat = new THREE.MeshStandardMaterial({
    color: 0xf4cfa2,
    emissive: 0x36200b,
    emissiveIntensity: 0.14,
    roughness: 0.4,
  });
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0e0a08, roughness: 0.08 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1e130e, roughness: 0.18 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xd99b7c, roughness: 0.42 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0x261a12 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 24),
    new THREE.MeshBasicMaterial({ color: 0x060b14, transparent: true, opacity: 0.32 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  root.add(shadow);

  const rig = new THREE.Group();
  root.add(rig);

  // Stubby legs + mouse feet
  const makeLeg = (side) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.16, 0.28, 0);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.14, 10, 12), furMat);
    calf.position.y = -0.09;
    leg.add(calf);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), furMat);
    foot.scale.set(0.88, 0.52, 1.5);
    foot.position.set(0, -0.22, 0.08);
    leg.add(foot);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  rig.add(leftLeg, rightLeg);

  // Cute round pear-shaped mouse body + tan belly
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 20), furMat);
  torso.scale.set(0.92, 1.06, 0.85);
  torso.position.y = 0.58;
  torso.castShadow = true;
  rig.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), tanMat);
  belly.scale.set(0.84, 0.96, 0.52);
  belly.position.set(0, 0.55, 0.21);
  rig.add(belly);

  // Long slender curved mouse tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.42, -0.25);
  const mTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.08, -0.08, -0.34),
    new THREE.Vector3(0.14, 0.06, -0.62),
    new THREE.Vector3(0.26, 0.34, -0.58),
  ]);
  const mTailMesh = new THREE.Mesh(new THREE.TubeGeometry(mTailCurve, 22, 0.028, 8, false), tailMat);
  tail.add(mTailMesh);
  rig.add(tail);

  // Cute stubby arms
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.3, 0.72, 0.04);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.19, 8, 12), furMat);
    limb.position.set(side * 0.06, -0.1, 0.05);
    limb.rotation.z = side * 0.45;
    limb.rotation.x = -0.35;
    arm.add(limb);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), tanMat);
    paw.position.set(side * 0.12, -0.2, 0.11);
    arm.add(paw);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  rig.add(leftArm, rightArm);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.07, 0.04);
  rig.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 22), furMat);
  skull.scale.set(1.06, 0.94, 1.0);
  skull.castShadow = true;
  head.add(skull);

  // Oversized round iconic mouse ears!
  const ears = [];
  [-1, 1].forEach((side) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.3, 0.29, -0.05);
    earGroup.rotation.z = side * -0.25;
    earGroup.rotation.y = side * -0.15;

    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.058, 28), furMat);
    outer.rotation.x = Math.PI / 2;
    earGroup.add(outer);

    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.066, 24), tanMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.z = 0.008;
    earGroup.add(inner);

    head.add(earGroup);
    ears.push(earGroup);
  });

  // Soft peach-tan rounded muzzle & cheeks
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), tanMat);
  snout.scale.set(1.18, 0.72, 0.85);
  snout.position.set(0, -0.08, 0.26);
  head.add(snout);

  // Big shiny cartoon eyes
  const eyes = [];
  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.13, 0.06, 0.285);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), scleraMat);
    sclera.scale.set(0.84, 1.15, 0.54);
    eyeGroup.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), pupilMat);
    pupil.scale.set(0.88, 1.12, 0.48);
    pupil.position.set(side * -0.01, -0.01, 0.042);
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), glintMat);
    glint.position.set(side * -0.022, 0.025, 0.064);
    eyeGroup.add(glint);

    head.add(eyeGroup);
    eyes.push(eyeGroup);
  });

  // Button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), noseMat);
  nose.scale.set(1.15, 0.9, 1.0);
  nose.position.set(0, -0.015, 0.385);
  head.add(nose);

  // Happy wide smile
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.017, 10, 18, Math.PI), noseMat);
  smile.position.set(0, -0.09, 0.355);
  smile.rotation.z = Math.PI;
  head.add(smile);

  // 4 thin whiskers
  [-1, 1].forEach((side) => {
    [-0.1, 0.1].forEach((ang, idx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.25, 6), whiskerMat);
      w.position.set(side * 0.26, -0.065 + (idx - 0.5) * 0.04, 0.29);
      w.rotation.z = Math.PI / 2 + side * (ang * 1.4);
      w.rotation.y = side * -0.25;
      head.add(w);
    });
  });

  // Bonus Golden Swiss Cheese Wedge beside Jerry!
  const cheeseGroup = new THREE.Group();
  const cShape = new THREE.Shape();
  cShape.moveTo(0, 0);
  cShape.lineTo(0.46, 0);
  cShape.lineTo(0.09, 0.34);
  cShape.closePath();

  const cheeseGeo = new THREE.ExtrudeGeometry(cShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  cheeseGeo.translate(-0.23, 0, -0.13);

  const cheeseMat = new THREE.MeshStandardMaterial({
    color: 0xffcb38,
    emissive: 0x995800,
    emissiveIntensity: 0.28,
    roughness: 0.42,
  });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0xc27e0a, roughness: 0.65 });

  const cheeseMesh = new THREE.Mesh(cheeseGeo, cheeseMat);
  cheeseMesh.castShadow = true;
  cheeseGroup.add(cheeseMesh);

  [
    [-0.08, 0.11, 0.145, 0.046],
    [0.08, 0.08, 0.145, 0.036],
    [-0.1, 0.21, 0.145, 0.028],
    [-0.05, 0.13, -0.145, 0.042],
  ].forEach(([hx, hy, hz, hr]) => {
    const hole = new THREE.Mesh(new THREE.SphereGeometry(hr, 10, 8), holeMat);
    hole.scale.set(1, 1, 0.38);
    hole.position.set(hx, hy, hz);
    cheeseGroup.add(hole);
  });

  cheeseGroup.position.set(-0.62, 0.02, 0.24);
  cheeseGroup.rotation.y = 0.42;
  root.add(cheeseGroup);

  const glowLight = new THREE.PointLight(0xffb44c, 12, 9);
  glowLight.position.set(0, 1.0, 0.9);
  root.add(glowLight);

  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 12, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.set(-0.1, 0.85, 0);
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
    scene.fog = new THREE.FogExp2(dayFogColor.getHex(), 0.019);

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
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0x738396, 1.38);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(-10, 18, 22);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const warmFollowLight = new THREE.PointLight(0xffb862, 16, 36);
    scene.add(warmFollowLight);

    const coolRimLight = new THREE.PointLight(0x5c80ff, 12, 34);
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

    // Hero Monument Wordmark: TAL  [Portal + Double Doors]  HA at z = 0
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
      const scale = 1.0;
      group.scale.setScalar(scale);
      group.position.set(alignRight ? -(totalWidth * scale + 2.75) : 2.75, 0.08, 0);
      return group;
    };

    scene.add(createWord(LEFT_WORD, true), createWord(RIGHT_WORD, false));

    // Hero Mouth Portal Frame (z = 0)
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

    // Scroll-activated Double Doors
    const portalDoors = buildPortalDoors();
    scene.add(portalDoors.group);

    // Repeating Corridor Arch Ribs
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

    // Glowing Warm-Amber Contact Portal (z = -188)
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

    // Subtle floor decals
    [
      { text: "ABOUT", z: -13, dark: false },
      { text: "EXPERTISE", z: -38, dark: false },
      { text: "EXPERIENCE", z: -72, dark: false },
      { text: "SELECTED WORK", z: -102, dark: true },
      { text: "CONTACT", z: -178, dark: true },
    ].forEach((d) => {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(8.8, 2.2),
        new THREE.MeshBasicMaterial({
          map: createFloorDecalTexture(d.text, d.dark),
          transparent: true,
          depthWrite: false,
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(0, 0.025, d.z);
      scene.add(plane);
    });

    // Talha's Portrait Standee on LEFT lane of 02 About
    const talhaStandee = buildTalhaStandee();
    talhaStandee.group.position.set(-2.2, 0, -13.2);
    talhaStandee.group.rotation.y = 0.22;
    scene.add(talhaStandee.group);

    // Floating 3D Tech Pill Cards inside Expertise Corridor
    const techMeshes = [];
    let techIndex = 0;
    data.expertise.forEach((pillar) => {
      pillar.technologies.forEach((tech) => {
        const side = techIndex % 2 === 0 ? -1 : 1;
        const z = -25 - techIndex * 1.45;
        const y = 1.65 + ((techIndex % 3) - 1) * 0.85;
        const x = side * (2.6 + (techIndex % 2) * 0.45);

        const texNormal = createTechPillTexture(tech, false);
        const texActive = createTechPillTexture(tech, true);
        const card = new THREE.Mesh(
          new THREE.PlaneGeometry(1.9, 0.56),
          new THREE.MeshBasicMaterial({ map: texNormal, transparent: true, side: THREE.DoubleSide })
        );
        card.position.set(x, y, z);
        card.rotation.y = side * -0.35;
        scene.add(card);
        techMeshes.push({
          mesh: card,
          baseY: y,
          phase: techIndex * 0.7,
          pillarId: pillar.id,
          texNormal,
          texActive,
        });
        techIndex++;
      });
    });

    // Experience Monolith Slabs
    const makeMonolith = (item, word, x, z, rotY) => {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.55, 3.85, 0.22), [
        new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.5, metalness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.5, metalness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.5, metalness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.5, metalness: 0.2 }),
        new THREE.MeshStandardMaterial({
          map: createMonolithTexture(item, word),
          roughness: 0.36,
          metalness: 0.08,
        }),
        new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.5, metalness: 0.2 }),
      ]);
      slab.position.set(x, 1.98, z);
      slab.rotation.y = rotY;
      slab.castShadow = true;
      scene.add(slab);
    };

    data.experience.now.forEach((item, idx) => {
      makeMonolith(item, "Now", 2.95 + idx * 1.15, -65.0 - idx * 4.2, -0.28);
    });
    data.experience.before.forEach((item, idx) => {
      makeMonolith(item, "Before", -2.95 - idx * 1.15, -80.0 - idx * 4.2, 0.28);
    });

    // Selected Work Glowing Billboards
    const billboardGroups = [];
    const featuredZPositions = [-97, -111, -125, -138];
    data.work.featured.forEach((project, idx) => {
      const isRight = idx % 2 === 0;
      const g = new THREE.Group();
      const bx = isRight ? 3.1 : -3.1;
      g.position.set(bx, 0, featuredZPositions[idx] ?? -97 - idx * 14);
      g.rotation.y = isRight ? -0.32 : 0.32;

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(4.25, 2.65),
        new THREE.MeshBasicMaterial({ map: createBillboardTexture(project, idx) })
      );
      screen.position.y = 2.42;
      g.add(screen);

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(4.42, 2.82, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x162135, metalness: 0.65, roughness: 0.3 })
      );
      frame.position.set(0, 2.42, -0.09);
      g.add(frame);

      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.1, 0.14),
        new THREE.MeshStandardMaterial({ color: 0x24334d, metalness: 0.7, roughness: 0.3 })
      );
      stand.position.set(0, 0.55, -0.09);
      g.add(stand);

      scene.add(g);
      billboardGroups.push(g);
    });

    // Gallery wall for "More case studies"
    const allMini = [...data.work.more, ...data.work.featured];
    allMini.slice(0, 6).forEach((project, i) => {
      const row = i % 2;
      const col = Math.floor(i / 2);
      const tile = new THREE.Mesh(
        new THREE.PlaneGeometry(2.25, 1.38),
        new THREE.MeshBasicMaterial({ map: createBillboardTexture(project, i) })
      );
      tile.position.set(3.25 + col * 0.25, 1.45 + row * 1.62, -149.5 - col * 3.1);
      tile.rotation.y = -0.6;
      scene.add(tile);
    });

    // Cartoon Characters: TOM (start -> gallery) & JERRY (end Contact portal)
    const tom = buildTomCat();
    tom.root.position.set(0, 0, 2.8);
    tom.root.scale.setScalar(0.84);
    scene.add(tom.root);

    const jerry = buildJerryMouse();
    jerry.root.position.set(2.65, 0, -177.6);
    jerry.root.scale.setScalar(0.001);
    jerry.root.visible = false;
    scene.add(jerry.root);

    // Raycaster + comic speech bubbles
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
      const targetHitbox = smoothProgress > 0.89 ? (jerry.root.visible ? jerry.hitbox : null) : tom.root.visible ? tom.hitbox : null;
      if (targetHitbox && raycaster.intersectObject(targetHitbox, false).length > 0) {
        triggerTickle(smoothProgress > 0.89);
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
      smoothProgress += (targetP - smoothProgress) * 0.085;
      const deltaP = Math.abs(smoothProgress - prevProgress);
      if (deltaP > 0.00025) lastScrollTime = nowSec;
      const isScrolling = nowSec - lastScrollTime < 0.28;
      const walkSpeed = Math.min(1, deltaP * 260);

      smoothPx += (ptrX - smoothPx) * 0.05;
      smoothPy += (ptrY - smoothPy) * 0.05;

      // Day -> Night transition
      const nightMix = smoothstep(0.45, 0.54, smoothProgress);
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
      scene.fog.density = lerp(0.019, 0.025, nightMix);
      floorMat.color.lerpColors(dayFloorColor, nightFloorColor, nightMix);
      ribMat.color.lerpColors(dayRibColor, nightRibColor, nightMix);
      mouthRimMat.color.lerpColors(dayRimColor, nightRimColor, nightMix);
      mouthRimMat.emissiveIntensity = lerp(0.55, 1.55, nightMix);
      hemiLight.intensity = lerp(1.38, 0.42, nightMix);
      keyLight.intensity = lerp(1.55, 0.55, nightMix);
      renderer.toneMappingExposure = lerp(1.06, 1.15, nightMix);

      // DOUBLE DOORS OPENING ANIMATION (smooth inward swing as you scroll)
      const doorOpen = smoothstep(0.005, 0.055, smoothProgress);
      const maxSwing = 1.82; // ~104 deg inward into corridor
      portalDoors.leftDoor.rotation.y = doorOpen * maxSwing;
      portalDoors.rightDoor.rotation.y = -doorOpen * maxSwing;
      portalDoors.seamGlowMat.emissiveIntensity =
        1.6 + Math.sin(t * 2.5) * 0.25 + Math.sin(doorOpen * Math.PI) * 1.2;
      portalDoors.centerSlitMat.opacity = Math.max(0, (1 - doorOpen * 1.8) * 0.78);
      portalDoors.floorLeakMat.opacity = 0.4 + Math.sin(doorOpen * Math.PI) * 0.48;
      portalDoors.crackGlowMat.opacity = 0.1 + Math.sin(doorOpen * Math.PI) * 0.72;

      // Camera Rail: starts pitched up so TAL [DOOR] HA sits cleanly BELOW the hero headline & sublines
      const heroBaseZ = getHeroBaseZ();
      const heroPhase = clamp01(smoothProgress / 0.088);
      const targetCamZ =
        smoothProgress <= 0.088
          ? lerp(heroBaseZ, 3.6, heroPhase)
          : lerp(3.6, CAM_END_Z, (smoothProgress - 0.088) / 0.912);

      const lookY =
        smoothProgress <= 0.088
          ? lerp(5.2, 2.28, smoothstep(0, 1, heroPhase))
          : 2.28;
      const lookZ =
        smoothProgress <= 0.088
          ? lerp(0.0, targetCamZ - 14, smoothstep(0, 1, heroPhase))
          : targetCamZ - 14;

      camera.position.x = smoothPx * (smoothProgress < 0.088 ? 0.95 : 0.36);
      camera.position.y = lerp(2.0, 2.25, smoothstep(0, 0.088, smoothProgress)) - smoothPy * 0.14;
      camera.position.z = targetCamZ;
      camera.lookAt(smoothPx * 0.25, lookY, lookZ);

      warmFollowLight.position.set(0, 3.8, targetCamZ - 7);
      coolRimLight.position.set(smoothPx * 2, 2.4, targetCamZ - 13);

      talhaStandee.group.position.y = Math.sin(t * 1.45) * 0.04;
      talhaStandee.group.rotation.y = 0.22 + smoothPx * 0.08;

      const actPillar = stateRef.current.activePillarId;
      techMeshes.forEach((item) => {
        item.mesh.position.y = item.baseY + Math.sin(t * 1.4 + item.phase) * 0.08;
        const desiredMap = item.pillarId === actPillar ? item.texActive : item.texNormal;
        if (item.mesh.material.map !== desiredMap) {
          item.mesh.material.map = desiredMap;
          item.mesh.material.needsUpdate = true;
        }
      });

      billboardGroups.forEach((bg, i) => {
        bg.position.y = Math.sin(t * 1.1 + i) * 0.05;
      });

      const tickleAge = nowSec - stateRef.current.tickleStart;
      const isTickled = tickleAge >= 0 && tickleAge < 1.35;
      const tickleEnv = isTickled ? Math.sin(clamp01(tickleAge / 1.35) * Math.PI) : 0;
      const blink = Math.sin(t * 0.85) > 0.992 ? 0.12 : 1;

      // === TOM (Start -> Gallery) ===
      const tomShow = smoothProgress < 0.905;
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
          tx = lerp(0, 0.65, enter);
          tz = lerp(2.8, -5.0, enter);
          tRotY = lerp(0, Math.PI, smoothstep(0.032, 0.056, smoothProgress));
          tScale = lerp(0.84, 0.68, enter);
        } else if (smoothProgress < 0.17) {
          const out = smoothstep(0.088, 0.13, smoothProgress);
          tx = lerp(0.65, 0.85, out);
          tz = lerp(-5.0, targetCamZ - 11.2, out);
          tRotY = Math.PI;
          tScale = lerp(0.68, 0.62, out);
        } else if (smoothProgress < 0.845) {
          let dodgeX = 0;
          if (smoothProgress > 0.52 && smoothProgress < 0.6) dodgeX = 0.55;
          else if (smoothProgress > 0.6 && smoothProgress < 0.67) dodgeX = -0.55;
          else if (smoothProgress > 0.67 && smoothProgress < 0.74) dodgeX = 0.55;
          else if (smoothProgress > 0.74 && smoothProgress < 0.81) dodgeX = -0.55;
          tx = dodgeX;
          tz = targetCamZ - 8.2;
          tRotY = isScrolling
            ? Math.PI
            : Math.sin(t * 0.9) * 0.25 + (smoothProgress > 0.2 ? Math.PI - 0.35 : 0);
          tScale = 0.74;

          if (smoothProgress > 0.22 && smoothProgress < 0.32 && nowSec - lastMeowAt > 8 && Math.random() < 0.008) {
            lastMeowAt = nowSec;
            spawnBubble("MEOW!", 24);
          }
        } else {
          // Tom dashes playfully out to the left side as Jerry takes over
          const exitK = smoothstep(0.845, 0.9, smoothProgress);
          tx = lerp(0, -3.6, exitK);
          tz = targetCamZ - lerp(8.2, 6.2, exitK);
          tRotY = Math.PI * 1.45;
          tScale = Math.max(0.001, lerp(0.74, 0.001, exitK));
        }

        tom.root.position.x = lerp(tom.root.position.x, tx, 0.12);
        tom.root.position.z = lerp(tom.root.position.z, tz, 0.14);
        tom.root.rotation.y = lerp(tom.root.rotation.y, tRotY, 0.12);
        tom.root.scale.setScalar(lerp(tom.root.scale.x, tScale, 0.14));

        const stride = t * 10.5;
        if (isTickled && smoothProgress <= 0.89) {
          const w = Math.sin(t * 34) * tickleEnv;
          tom.rig.position.y = Math.abs(Math.sin(t * 14)) * 0.38 * tickleEnv;
          tom.rig.rotation.z = w * 0.22;
          tom.leftArm.rotation.z = -1.25 + Math.sin(t * 28) * 0.4;
          tom.rightArm.rotation.z = 1.25 - Math.sin(t * 28) * 0.4;
          tom.leftLeg.rotation.x = Math.sin(t * 24) * 0.36;
          tom.rightLeg.rotation.x = -Math.sin(t * 24) * 0.36;
          tom.tail.rotation.y = Math.sin(t * 32) * 0.65;
          tom.smile.scale.set(1.3, 1.3, 1);
        } else {
          tom.rig.position.y =
            Math.abs(Math.sin(t * 2.2)) * 0.04 + Math.abs(Math.sin(stride)) * 0.11 * walkSpeed;
          tom.rig.rotation.z = Math.sin(stride) * 0.06 * walkSpeed;
          tom.leftLeg.rotation.x = Math.sin(stride) * 0.56 * walkSpeed;
          tom.rightLeg.rotation.x = -Math.sin(stride) * 0.56 * walkSpeed;
          tom.leftArm.rotation.z = -0.14 + Math.sin(t * 2.6) * 0.08;
          tom.rightArm.rotation.z = 0.14 - Math.sin(t * 2.6) * 0.08;
          tom.leftArm.rotation.x = -Math.sin(stride) * 0.45 * walkSpeed;
          tom.rightArm.rotation.x = Math.sin(stride) * 0.45 * walkSpeed;
          tom.tail.rotation.y = Math.sin(t * (isScrolling ? 10 : 3.2)) * 0.32;
          tom.smile.scale.set(1, 1, 1);
        }
        tom.head.rotation.y = smoothPx * 0.24;
        tom.head.rotation.x = smoothPy * 0.1;
        tom.eyes.forEach((eg) => {
          eg.scale.y = blink;
        });
      }

      // === JERRY (End Contact Portal) ===
      const jerryIn = smoothstep(0.895, 0.952, smoothProgress);
      jerry.root.visible = jerryIn > 0.01;
      if (jerry.root.visible) {
        jerry.root.position.set(lerp(4.6, 2.65, jerryIn), 0, targetCamZ - 7.6);
        jerry.root.rotation.y = lerp(-0.9, -0.38, jerryIn);
        jerry.root.scale.setScalar(Math.max(0.001, jerryIn * 0.96));

        if (isTickled && smoothProgress > 0.89) {
          const w = Math.sin(t * 36) * tickleEnv;
          jerry.rig.position.y = Math.abs(Math.sin(t * 16)) * 0.36 * tickleEnv;
          jerry.rig.rotation.z = w * 0.24;
          jerry.leftArm.rotation.z = -1.3 + Math.sin(t * 30) * 0.45;
          jerry.rightArm.rotation.z = 1.3 - Math.sin(t * 30) * 0.45;
          jerry.leftLeg.rotation.x = Math.sin(t * 26) * 0.4;
          jerry.rightLeg.rotation.x = -Math.sin(t * 26) * 0.4;
          jerry.ears[0].rotation.z = 0.25 + Math.sin(t * 28) * 0.22;
          jerry.ears[1].rotation.z = -0.25 - Math.sin(t * 28) * 0.22;
          jerry.smile.scale.set(1.38, 1.38, 1);
          jerry.glowLight.intensity = 14 + tickleEnv * 14;
        } else {
          jerry.rig.position.y = Math.abs(Math.sin(t * 3.0)) * 0.05;
          jerry.rig.rotation.z = Math.sin(t * 2.2) * 0.035;
          jerry.leftArm.rotation.z = -0.2 + Math.sin(t * 3.2) * 0.1;
          // Friendly wave with right paw!
          jerry.rightArm.rotation.z = 1.15 + Math.sin(t * 5.2) * 0.32;
          jerry.leftLeg.rotation.x = 0;
          jerry.rightLeg.rotation.x = 0;
          jerry.ears[0].rotation.z = 0.25 + Math.sin(t * 2.8) * 0.04;
          jerry.ears[1].rotation.z = -0.25 - Math.sin(t * 2.8) * 0.04;
          jerry.tail.rotation.y = Math.sin(t * 4.2) * 0.35;
          jerry.smile.scale.set(1, 1, 1);
          jerry.glowLight.intensity = 12;
        }
        jerry.cheeseGroup.rotation.y = 0.42 + Math.sin(t * 1.4) * 0.06;
        jerry.head.rotation.y = smoothPx * 0.28;
        jerry.head.rotation.x = smoothPy * 0.12;
        jerry.eyes.forEach((eg) => {
          eg.scale.y = blink;
        });
      }

      // Hover detection & comic pill cursor
      const isJerryPhase = smoothProgress > 0.89 && jerry.root.visible;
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
      talhaStandee.dispose();
      skyTex.dispose();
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