import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { OpenWorldTerrain } from './openWorldModel';
import { sampleAmegakureWalkSurfaceY } from './ameWalkPhysics';
import {
  AME_ASYMMETRIC_KIOSKS_AND_STALLS,
  AME_CANAL_BOAT_ROUTES,
  AME_LAUNDRY_LINES,
  AME_LIVED_IN_CLUTTER_CLUSTERS,
  AME_PARKED_BIKES_AND_CARTS,
  AME_PARKED_DELIVERY_TRUCKS,
  AME_SHOP_AWNINGS,
  AME_STREET_STEAM_VENTS,
} from './ameStreetLifeLayout';

export interface AmegakureStreetLifeHandle {
  group: THREE.Group;
  opaqueMaterials: THREE.MeshStandardMaterial[];
  emissiveMaterials: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }>;
  update(elapsedSec: number, cameraPos: THREE.Vector3): void;
  setDuskBlend(duskBlend: number): void;
  dispose(): void;
}

// ============================================================================
// Procedural SRGB & Bump Canvas Textures for Street Architecture, Vehicles & Props
// ============================================================================

function makeAwningStripeTexture(
  primaryHex: string,
  stripeHex: string,
  trimHex: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = stripeHex;
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 14, 128);
    }
    // Fine woven canvas thread grain + stitched seam lines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let y = 0; y < 128; y += 4) {
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.strokeStyle = 'rgba(10, 14, 20, 0.28)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, 114);
      ctx.stroke();
    }
    // Rain-darkened upper eaves shadow & wet drip streaks toward valance
    const grime = ctx.createLinearGradient(0, 0, 0, 128);
    grime.addColorStop(0, 'rgba(8, 12, 18, 0.44)');
    grime.addColorStop(0.55, 'rgba(12, 16, 22, 0.09)');
    grime.addColorStop(0.88, 'rgba(8, 12, 18, 0.36)');
    grime.addColorStop(1, 'rgba(6, 10, 16, 0.54)');
    ctx.fillStyle = grime;
    ctx.fillRect(0, 0, 256, 128);
    // Subtle vertical rain drip marks
    ctx.fillStyle = 'rgba(10, 14, 22, 0.16)';
    for (let d = 0; d < 18; d++) {
      const dx = (d * 37 + 11) % 250;
      ctx.fillRect(dx, 28 + (d % 3) * 14, 2 + (d % 2), 86);
    }
    // Scalloped hem trim bar
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 112, 256, 16);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 113.5);
    ctx.lineTo(256, 113.5);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeNorenTexture(
  bgHex: string,
  fgHex: string,
  glyphs: [string, string, string],
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    // Rod-sleeve loops along top edge
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 4, 256, 18);
    ctx.fillStyle = 'rgba(8, 10, 14, 0.45)';
    for (let lx = 18; lx < 256; lx += 44) {
      ctx.fillRect(lx, 0, 10, 8);
    }
    const panels = [
      { x: 2, w: 80, ch: glyphs[0] },
      { x: 88, w: 80, ch: glyphs[1] },
      { x: 174, w: 80, ch: glyphs[2] },
    ];
    for (const p of panels) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(p.x, 18, p.w, 106);
      // Coarse linen fabric weave
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      for (let y = 20; y < 122; y += 3) {
        ctx.fillRect(p.x, y, p.w, 1);
      }
      // Subtle crest circle & double border frame
      ctx.strokeStyle = 'rgba(255, 245, 225, 0.26)';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + 5, 24, p.w - 10, 92);
      ctx.strokeStyle = 'rgba(255, 245, 225, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x + p.w * 0.5, 72, 27, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = fgHex;
      ctx.font = 'bold 38px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.ch, p.x + p.w * 0.5, 73);

      // Rain-soaked bottom edge darkening
      const damp = ctx.createLinearGradient(0, 92, 0, 124);
      damp.addColorStop(0, 'rgba(0, 0, 0, 0)');
      damp.addColorStop(1, 'rgba(8, 12, 18, 0.48)');
      ctx.fillStyle = damp;
      ctx.fillRect(p.x, 92, p.w, 32);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeWeatheredTimberTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const bctx = b.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = '#5e4736';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    // 4 vertical wet Japanese cedar planks with distinct tones & seams
    const tones = ['#5a4332', '#644c39', '#533e2f', '#5f4837'];
    for (let p = 0; p < 4; p++) {
      const px = p * 64;
      ctx.fillStyle = tones[p];
      ctx.fillRect(px, 0, 62, 256);
      // Wood grain fibers
      for (let g = 0; g < 26; g++) {
        const gx = px + 2 + ((g * 17 + p * 11) % 58);
        const alpha = 0.08 + (g % 3) * 0.05;
        ctx.fillStyle = g % 2 === 0 ? `rgba(28, 18, 12, ${alpha})` : `rgba(130, 100, 74, ${alpha * 0.7})`;
        ctx.fillRect(gx, 0, 2, 256);
        bctx.fillStyle = g % 2 === 0 ? 'rgba(60, 60, 60, 0.35)' : 'rgba(185, 185, 185, 0.25)';
        bctx.fillRect(gx, 0, 2, 256);
      }
      // Plank joint groove + iron nail heads
      ctx.fillStyle = 'rgba(14, 10, 8, 0.72)';
      ctx.fillRect(px + 62, 0, 2, 256);
      bctx.fillStyle = '#202020';
      bctx.fillRect(px + 62, 0, 2, 256);
      for (const ny of [22, 128, 234]) {
        ctx.fillStyle = '#241e1a';
        ctx.fillRect(px + 10, ny, 3, 3);
        ctx.fillRect(px + 50, ny, 3, 3);
      }
    }
    // Rain-damp bottom splash gradient
    const wet = ctx.createLinearGradient(0, 0, 0, 256);
    wet.addColorStop(0, 'rgba(14, 18, 24, 0.22)');
    wet.addColorStop(0.55, 'rgba(14, 18, 24, 0.05)');
    wet.addColorStop(1, 'rgba(10, 14, 20, 0.42)');
    ctx.fillStyle = wet;
    ctx.fillRect(0, 0, 256, 256);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}

function makeCorrugatedSheetTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const bctx = b.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = '#5e6b78';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    // Sinusoidal corrugated metal ridges
    for (let x = 0; x < 256; x += 16) {
      const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
      grad.addColorStop(0, '#44505c');
      grad.addColorStop(0.35, '#72818f');
      grad.addColorStop(0.65, '#596774');
      grad.addColorStop(1, '#3b4651');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 16, 256);

      const bgrad = bctx.createLinearGradient(x, 0, x + 16, 0);
      bgrad.addColorStop(0, '#303030');
      bgrad.addColorStop(0.45, '#e0e0e0');
      bgrad.addColorStop(1, '#303030');
      bctx.fillStyle = bgrad;
      bctx.fillRect(x, 0, 16, 256);
    }
    // Horizontal sheet overlap seam + oxidized rust blotches
    ctx.fillStyle = 'rgba(20, 26, 34, 0.55)';
    ctx.fillRect(0, 126, 256, 3);
    for (let r = 0; r < 14; r++) {
      const rx = (r * 43 + 17) % 240;
      const ry = (r * 67 + 23) % 230;
      const rg = ctx.createRadialGradient(rx, ry, 2, rx, ry, 18 + (r % 3) * 8);
      rg.addColorStop(0, 'rgba(116, 62, 36, 0.34)');
      rg.addColorStop(1, 'rgba(116, 62, 36, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(rx - 28, ry - 28, 56, 56);
    }
    // Rain drip streaks
    ctx.fillStyle = 'rgba(18, 24, 30, 0.22)';
    for (let d = 0; d < 20; d++) {
      ctx.fillRect((d * 29 + 5) % 252, 0, 2, 160 + (d % 4) * 24);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}

function makeWeatheredIronTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2c3540';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(10,14,20,0.16)';
      ctx.fillRect((i * 19) % 124, (i * 31) % 120, 4 + (i % 5) * 4, 2);
    }
    // Subtle corner rivets & rust dust
    ctx.fillStyle = 'rgba(118, 66, 38, 0.16)';
    ctx.fillRect(0, 108, 128, 20);
    ctx.fillStyle = 'rgba(16, 20, 26, 0.55)';
    ctx.strokeStyle = 'rgba(16, 20, 26, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, 124, 124);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeConcretePlanterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#525d69';
    ctx.fillRect(0, 0, 256, 256);
    // Stone block courses
    ctx.strokeStyle = 'rgba(20, 26, 34, 0.48)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
      const offset = (y / 64) % 2 === 0 ? 0 : 64;
      for (let x = offset; x < 256; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 64);
        ctx.stroke();
      }
    }
    // Damp moss & rain-streak patina along top and base
    const topMoss = ctx.createLinearGradient(0, 0, 0, 48);
    topMoss.addColorStop(0, 'rgba(38, 66, 48, 0.42)');
    topMoss.addColorStop(1, 'rgba(38, 66, 48, 0)');
    ctx.fillStyle = topMoss;
    ctx.fillRect(0, 0, 256, 48);

    const baseGrime = ctx.createLinearGradient(0, 180, 0, 256);
    baseGrime.addColorStop(0, 'rgba(14, 20, 26, 0)');
    baseGrime.addColorStop(1, 'rgba(14, 20, 26, 0.48)');
    ctx.fillStyle = baseGrime;
    ctx.fillRect(0, 180, 256, 76);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Neutral weathered louver/crate/canvas multiply texture for vertex-colored props
 * so plastic drink crates, umbrella cones, propane tanks, and tarps never look like flat plastic cubes.
 */
function makeColoredPropDetailTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e8ecf0';
    ctx.fillRect(0, 0, 128, 128);
    // Subtle molded ribs / crate slats / canvas texture
    ctx.fillStyle = 'rgba(20, 26, 36, 0.14)';
    for (let y = 16; y < 112; y += 22) {
      ctx.fillRect(8, y, 112, 6);
    }
    ctx.strokeStyle = 'rgba(18, 24, 34, 0.26)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 120, 120);
    // Ambient grime darkening at bottom + slight highlight at top
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.04)');
    grad.addColorStop(1, 'rgba(10, 16, 24, 0.34)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeTruckBodyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#dde3e8';
    ctx.fillRect(0, 0, 256, 256);
    // Painted steel sheet seams, door line, and rivet row
    ctx.strokeStyle = 'rgba(20, 26, 34, 0.38)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 248, 248);
    ctx.beginPath();
    ctx.moveTo(0, 134);
    ctx.lineTo(256, 134);
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.stroke();
    // Subtle industrial safety stripe + door handle bar
    ctx.fillStyle = 'rgba(24, 32, 42, 0.24)';
    ctx.fillRect(0, 136, 256, 10);
    // Rain drip streaks & lower road-spray mud/rust grime
    ctx.fillStyle = 'rgba(18, 24, 32, 0.16)';
    for (let i = 0; i < 16; i++) {
      ctx.fillRect((i * 37 + 9) % 248, 8, 2, 130 + (i % 4) * 28);
    }
    const skirt = ctx.createLinearGradient(0, 168, 0, 256);
    skirt.addColorStop(0, 'rgba(42, 32, 24, 0)');
    skirt.addColorStop(0.6, 'rgba(56, 38, 26, 0.24)');
    skirt.addColorStop(1, 'rgba(26, 20, 16, 0.56)');
    ctx.fillStyle = skirt;
    ctx.fillRect(0, 168, 256, 88);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function makeTarpCanvasTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const bctx = b.getContext('2d');
  if (ctx && bctx) {
    ctx.fillStyle = '#d4d8d0';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    // Coarse waterproof canvas cross-hatch weave
    ctx.fillStyle = 'rgba(20, 26, 22, 0.08)';
    for (let i = 0; i < 256; i += 4) {
      ctx.fillRect(i, 0, 1, 256);
      ctx.fillRect(0, i, 256, 1);
    }
    // 4 ribbed structural canopy hoop ridges + sagging fold shadows
    for (let y = 32; y < 256; y += 64) {
      const fg = ctx.createLinearGradient(0, y - 16, 0, y + 16);
      fg.addColorStop(0, 'rgba(18, 24, 28, 0.0)');
      fg.addColorStop(0.45, 'rgba(255, 255, 255, 0.16)');
      fg.addColorStop(0.55, 'rgba(14, 18, 22, 0.34)');
      fg.addColorStop(1, 'rgba(14, 18, 22, 0.0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, y - 16, 256, 32);

      bctx.fillStyle = '#e8e8e8';
      bctx.fillRect(0, y - 3, 256, 6);
      bctx.fillStyle = '#404040';
      bctx.fillRect(0, y + 3, 256, 4);
    }
    // Rain-darkened wet bottom skirt & grommet dots
    const wet = ctx.createLinearGradient(0, 0, 256, 0);
    wet.addColorStop(0, 'rgba(10, 14, 18, 0.42)');
    wet.addColorStop(0.2, 'rgba(10, 14, 18, 0.06)');
    wet.addColorStop(0.8, 'rgba(10, 14, 18, 0.06)');
    wet.addColorStop(1, 'rgba(10, 14, 18, 0.42)');
    ctx.fillStyle = wet;
    ctx.fillRect(0, 0, 256, 256);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}

function makeWindshieldGlassTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 128, 64);
    g.addColorStop(0, '#182838');
    g.addColorStop(0.45, '#2b455a');
    g.addColorStop(0.65, '#13202c');
    g.addColorStop(1, '#0d1720');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 64);
    // Subtle sky sheen streak & wiper arc clear zones
    ctx.strokeStyle = 'rgba(180, 215, 240, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(42, 62, 34, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(92, 62, 34, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    // Dark rubber gasket frame
    ctx.strokeStyle = '#090e14';
    ctx.lineWidth = 5;
    ctx.strokeRect(2, 2, 124, 60);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 14, 64, 64, 60);
    g.addColorStop(0, 'rgba(4, 8, 14, 0.72)');
    g.addColorStop(0.55, 'rgba(4, 8, 14, 0.36)');
    g.addColorStop(1, 'rgba(4, 8, 14, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeStreetSteamPuffTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 96, 96);
    const blobs: Array<[number, number, number, number]> = [
      [48, 48, 42, 0.48],
      [34, 44, 28, 0.34],
      [62, 46, 26, 0.32],
      [48, 34, 26, 0.30],
    ];
    for (const [bx, by, br, alpha] of blobs) {
      const g = ctx.createRadialGradient(bx, by, 3, bx, by, br);
      g.addColorStop(0, `rgba(240, 246, 255, ${alpha})`);
      g.addColorStop(0.55, `rgba(208, 224, 240, ${alpha * 0.45})`);
      g.addColorStop(1, 'rgba(180, 200, 222, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 96, 96);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeHeadlightPoolTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 96, 4, 64, 60, 62);
    g.addColorStop(0, 'rgba(255, 226, 165, 0.56)');
    g.addColorStop(0.45, 'rgba(255, 204, 132, 0.2)');
    g.addColorStop(1, 'rgba(255, 190, 105, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeLaundryShirtTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#c9d1d9';
    ctx.beginPath();
    ctx.moveTo(36, 12);
    ctx.lineTo(50, 12);
    ctx.quadraticCurveTo(64, 25, 78, 12);
    ctx.lineTo(92, 12);
    ctx.lineTo(122, 42);
    ctx.lineTo(106, 66);
    ctx.lineTo(92, 54);
    ctx.lineTo(95, 120);
    ctx.quadraticCurveTo(64, 125, 33, 120);
    ctx.lineTo(36, 54);
    ctx.lineTo(22, 66);
    ctx.lineTo(6, 42);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Subtle woven cotton texture + stitched collar rib & breast pocket
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    for (let y = 12; y < 124; y += 4) ctx.fillRect(0, y, 128, 1);
    ctx.strokeStyle = 'rgba(18, 24, 34, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(49, 13);
    ctx.quadraticCurveTo(64, 28, 79, 13);
    ctx.stroke();
    ctx.strokeRect(72, 44, 14, 16);
    // Rain-soaked wet hem darkening + vertical hanging cloth folds
    const dampGrad = ctx.createLinearGradient(0, 10, 0, 124);
    dampGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.14)');
    dampGrad.addColorStop(0.55, 'rgba(20, 28, 38, 0.10)');
    dampGrad.addColorStop(1.0, 'rgba(10, 16, 26, 0.52)');
    ctx.fillStyle = dampGrad;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(14, 20, 28, 0.26)';
    ctx.lineWidth = 3;
    for (const fx of [46, 62, 78]) {
      ctx.beginPath();
      ctx.moveTo(fx, 22);
      ctx.quadraticCurveTo(fx + 3, 72, fx - 2, 122);
      ctx.stroke();
    }
    ctx.restore();

    // Wooden clothespins gripping the clothesline
    ctx.fillStyle = '#9b744c';
    ctx.fillRect(39, 3, 7, 15);
    ctx.fillRect(82, 3, 7, 15);
    ctx.fillStyle = '#5c4228';
    ctx.fillRect(39, 9, 7, 2);
    ctx.fillRect(82, 9, 7, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Second varied hanging garment silhouette (stitched work trousers & damp towels)
 * so laundry lines read like real varied household wash rather than cloned cutouts.
 */
function makeLaundryPantsTowelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#c8d0d8';
    ctx.beginPath();
    ctx.moveTo(24, 14);
    ctx.lineTo(104, 14);
    ctx.lineTo(108, 118);
    ctx.quadraticCurveTo(90, 122, 72, 118);
    ctx.lineTo(66, 54);
    ctx.lineTo(62, 54);
    ctx.lineTo(56, 118);
    ctx.quadraticCurveTo(38, 122, 20, 118);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Waistband, belt loops, fly seam, and cuff folds
    ctx.fillStyle = 'rgba(18, 24, 34, 0.34)';
    ctx.fillRect(22, 14, 84, 11);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (const bx of [32, 62, 92]) ctx.fillRect(bx, 15, 4, 9);
    ctx.strokeStyle = 'rgba(14, 20, 28, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 25);
    ctx.lineTo(64, 54);
    ctx.moveTo(41, 26);
    ctx.lineTo(38, 118);
    ctx.moveTo(87, 26);
    ctx.lineTo(90, 118);
    ctx.stroke();

    const dampGrad = ctx.createLinearGradient(0, 14, 0, 122);
    dampGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.10)');
    dampGrad.addColorStop(0.62, 'rgba(18, 26, 36, 0.14)');
    dampGrad.addColorStop(1.0, 'rgba(10, 15, 24, 0.56)');
    ctx.fillStyle = dampGrad;
    ctx.fillRect(0, 0, 128, 128);
    ctx.restore();

    ctx.fillStyle = '#9b744c';
    ctx.fillRect(30, 4, 7, 15);
    ctx.fillRect(91, 4, 7, 15);
    ctx.fillStyle = '#5c4228';
    ctx.fillRect(30, 10, 7, 2);
    ctx.fillRect(91, 10, 7, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function pushLocalBox(
  list: THREE.BufferGeometry[],
  w: number,
  h: number,
  d: number,
  lx: number,
  ly: number,
  lz: number,
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  localRotX = 0,
  localRotZ = 0,
): void {
  const g = new THREE.BoxGeometry(w, h, d);
  if (localRotX !== 0) g.rotateX(localRotX);
  if (localRotZ !== 0) g.rotateZ(localRotZ);
  g.translate(lx, ly, lz);
  if (rotY !== 0) g.rotateY(rotY);
  g.translate(wx, wy, wz);
  list.push(g);
}

function pushLocalCyl(
  list: THREE.BufferGeometry[],
  rTop: number,
  rBot: number,
  h: number,
  segs: number,
  lx: number,
  ly: number,
  lz: number,
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  localRotX = 0,
  localRotZ = 0,
): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  if (localRotX !== 0) g.rotateX(localRotX);
  if (localRotZ !== 0) g.rotateZ(localRotZ);
  g.translate(lx, ly, lz);
  if (rotY !== 0) g.rotateY(rotY);
  g.translate(wx, wy, wz);
  list.push(g);
}

function pushColoredBox(
  colorPropGeos: Array<{ hex: number; geo: THREE.BufferGeometry }>,
  hex: number,
  w: number,
  h: number,
  d: number,
  lx: number,
  ly: number,
  lz: number,
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  localRotY = 0,
): void {
  const g = new THREE.BoxGeometry(w, h, d);
  if (localRotY !== 0) g.rotateY(localRotY);
  g.translate(lx, ly, lz);
  if (rotY !== 0) g.rotateY(rotY);
  g.translate(wx, wy, wz);
  colorPropGeos.push({ hex, geo: g });
}

function pushColoredCyl(
  colorPropGeos: Array<{ hex: number; geo: THREE.BufferGeometry }>,
  hex: number,
  rTop: number,
  rBot: number,
  h: number,
  segs: number,
  lx: number,
  ly: number,
  lz: number,
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  localRotX = 0,
  localRotZ = 0,
): void {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  if (localRotX !== 0) g.rotateX(localRotX);
  if (localRotZ !== 0) g.rotateZ(localRotZ);
  g.translate(lx, ly, lz);
  if (rotY !== 0) g.rotateY(rotY);
  g.translate(wx, wy, wz);
  colorPropGeos.push({ hex, geo: g });
}

/**
 * Builds Amegakure's NPC-free, densely lived-in ground-level street layer:
 * - Zero outdoor NPCs or human silhouettes anywhere (zero walkers, zero stall guards, zero boatmen)
 * - 30 asymmetric yatai stalls, shophouse verandas, umbrella booths, lean-tos & bamboo planter islands
 * - 74 clustered doorway/alley clutter vignettes (AC units + PVC drain pipes, chained gas tanks, potted plant gardens,
 *   stacked colored drink crates, rain-tarped pallets, garbage bag corners, wet umbrella drying racks)
 * - 40 weathered storefront awnings, fluttering noren curtains & glowing paper lanterns
 * - 22 sagging overhead alley clotheslines carrying varied shirts, trousers & damp towels
 * - 30 parked street bicycles, delivery mopeds & handcarts + 6 crookedly parked unloading delivery trikes
 * - 8 unmanned lantern-lit covered canal cargo sampans gently bobbing in canals
 * - 460+ rising manhole/ramen steam puffs & animated awning rainwater-drip streaks
 */
export function buildAmegakureStreetLife(terrain: OpenWorldTerrain): AmegakureStreetLifeHandle {
  const group = new THREE.Group();
  group.name = 'Amegakure_LivedIn_Street_Layer';
  group.userData.isStageProp = true;

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];
  const opaqueMaterials: THREE.MeshStandardMaterial[] = [];
  const emissiveMaterials: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }> = [];

  const groundAt = (x: number, z: number): number => sampleAmegakureWalkSurfaceY(terrain, x, z);

  // Merged static micro-architecture buckets
  const timberGeos: THREE.BufferGeometry[] = [];
  const darkMetalGeos: THREE.BufferGeometry[] = [];
  const lightMetalGeos: THREE.BufferGeometry[] = [];
  const concretePlanterGeos: THREE.BufferGeometry[] = [];
  const foliageGeos: THREE.BufferGeometry[] = [];
  const ceramicBowlGeos: THREE.BufferGeometry[] = [];
  const warmLanternGeos: THREE.BufferGeometry[] = [];
  const cyanBeaconGeos: THREE.BufferGeometry[] = [];
  const matteTrashGeos: THREE.BufferGeometry[] = [];
  const awningPaletteGeos: THREE.BufferGeometry[][] = [[], [], [], []];
  const colorPropGeos: Array<{ hex: number; geo: THREE.BufferGeometry }> = [];

  const dripAnchors: Array<{ x: number; topY: number; bottomY: number; z: number; phase: number; speed: number }> = [];
  const norenRigList: Array<{ mesh: THREE.Mesh; baseRotX: number; phase: number }> = [];

  const norenTex0 = makeNorenTexture('#7d2224', '#f7ecd8', ['ラ', 'メ', 'ン']);
  const norenTex1 = makeNorenTexture('#1f3852', '#e8f1fa', ['雨', '傘', '堂']);
  const norenTex2 = makeNorenTexture('#334034', '#f2e8d2', ['酒', '茶', '処']);
  disposableTexs.push(norenTex0, norenTex1, norenTex2);
  const norenMats = [norenTex0, norenTex1, norenTex2].map((tex) => {
    const m = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.04,
    });
    disposableMats.push(m);
    opaqueMaterials.push(m);
    return m;
  });

  // =========================================================================
  // 1. ASYMMETRIC STALLS, SHOPHOUSE VERANDAS, RAMEN YATAI, KIOSKS & PLANTERS
  // =========================================================================
  for (let i = 0; i < AME_ASYMMETRIC_KIOSKS_AND_STALLS.length; i++) {
    const k = AME_ASYMMETRIC_KIOSKS_AND_STALLS[i];
    const gy = groundAt(k.x, k.z);
    const hw = k.width * 0.5;
    const hd = k.depth * 0.5;
    const fwdX = Math.sin(k.rotY);
    const fwdZ = Math.cos(k.rotY);
    const rightX = Math.cos(k.rotY);
    const rightZ = -Math.sin(k.rotY);

    if (k.kind === 'planter_island') {
      pushLocalBox(concretePlanterGeos, k.width, 0.56, k.depth, 0, 0.28, 0, k.x, gy, k.z, k.rotY);
      pushLocalBox(concretePlanterGeos, k.width + 0.16, 0.1, k.depth + 0.16, 0, 0.58, 0, k.x, gy, k.z, k.rotY);
      pushLocalBox(darkMetalGeos, k.width * 0.72, 0.05, 0.05, 0, 0.88, hd - 0.12, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.03, 0.03, 0.34, 5, -hw * 0.65, 0.72, hd - 0.12, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.03, 0.03, 0.34, 5, hw * 0.65, 0.72, hd - 0.12, k.x, gy, k.z, k.rotY);
      pushLocalBox(darkMetalGeos, k.width - 0.24, 0.08, k.depth - 0.24, 0, 0.56, 0, k.x, gy, k.z, k.rotY);
      const stalkCount = 10;
      for (let s = 0; s < stalkCount; s++) {
        const sx = (s / (stalkCount - 1) - 0.5) * (k.width - 0.55) + Math.sin(s * 3.1 + i) * 0.14;
        const sz = Math.cos(s * 2.4 + i) * (hd - 0.32);
        const sh = 1.75 + ((s * 7 + i * 3) % 5) * 0.38;
        const leanX = Math.sin(s * 1.9 + i) * 0.1;
        const leanZ = Math.cos(s * 2.3 + i) * 0.09;
        pushLocalCyl(foliageGeos, 0.028, 0.042, sh, 5, sx, 0.54 + sh * 0.5, sz, k.x, gy, k.z, k.rotY, leanX, leanZ);
        for (let b = 0; b < 4; b++) {
          const bh = 0.54 + sh * (0.52 + b * 0.15);
          const ang = s * 1.4 + b * 1.65;
          const frond = new THREE.BoxGeometry(0.46, 0.02, 0.11);
          frond.rotateZ(0.28 + (b % 2) * 0.18);
          frond.rotateY(ang);
          frond.translate(sx + Math.cos(ang) * 0.18, bh, sz + Math.sin(ang) * 0.18);
          if (k.rotY !== 0) frond.rotateY(k.rotY);
          frond.translate(k.x, gy, k.z);
          foliageGeos.push(frond);
        }
      }
      continue;
    }

    if (k.kind === 'shophouse_veranda') {
      // Deep corrugated tin & cedar shophouse porch awning jutting organically off ground-floor shops
      const roofH = 2.72;
      for (const sx of [-hw + 0.18, hw - 0.18]) {
        // Concrete plinth base + steel support post + angled diagonal eaves knee-brace
        pushLocalBox(concretePlanterGeos, 0.24, 0.22, 0.24, sx, 0.11, hd - 0.14, k.x, gy, k.z, k.rotY);
        pushLocalCyl(darkMetalGeos, 0.055, 0.07, roofH - 0.18, 8, sx, 0.18 + (roofH - 0.18) * 0.5, hd - 0.14, k.x, gy, k.z, k.rotY);
        pushLocalBox(darkMetalGeos, 0.06, 0.06, 0.62, sx, roofH - 0.36, hd - 0.38, k.x, gy, k.z, k.rotY, 0.72, 0);
      }
      // Header tie beam + sloped corrugated zinc porch roof + side fascia rafters + front drip gutter trough
      pushLocalBox(timberGeos, k.width + 0.1, 0.12, 0.12, 0, roofH - 0.18, hd - 0.14, k.x, gy, k.z, k.rotY);
      pushLocalBox(lightMetalGeos, k.width + 0.34, 0.08, k.depth + 0.48, 0, roofH + 0.04, 0.06, k.x, gy, k.z, k.rotY, 0.19, 0);
      pushLocalBox(darkMetalGeos, k.width + 0.36, 0.13, 0.11, 0, roofH - 0.16, hd + 0.27, k.x, gy, k.z, k.rotY);
      // Warm glowing shop transom strip tucked cleanly under rear porch soffit
      pushLocalBox(warmLanternGeos, k.width * 0.66, 0.22, 0.06, 0, roofH - 0.32, -hd + 0.16, k.x, gy, k.z, k.rotY);
      // Wooden koshi slatted side privacy screen on one side
      for (let sl = 0; sl < 5; sl++) {
        pushLocalBox(timberGeos, 0.04, 1.85, 0.06, -hw + 0.16, 1.05, -hd + 0.34 + sl * 0.28, k.x, gy, k.z, k.rotY);
      }
      // Downspout with top elbow draining into banded rainwater barrel
      pushLocalCyl(darkMetalGeos, 0.04, 0.04, roofH - 0.42, 6, hw - 0.05, (roofH - 0.42) * 0.5 + 0.28, hd + 0.22, k.x, gy, k.z, k.rotY);
      pushColoredCyl(colorPropGeos, 0x355764, 0.24, 0.26, 0.72, 10, hw - 0.08, 0.36, hd + 0.16, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.255, 0.255, 0.04, 10, hw - 0.08, 0.54, hd + 0.16, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.265, 0.265, 0.04, 10, hw - 0.08, 0.2, hd + 0.16, k.x, gy, k.z, k.rotY);
      // Under-porch slatted wooden waiting bench, milk-crate step & glowing paper doorway lantern
      pushLocalBox(timberGeos, k.width * 0.52, 0.07, 0.42, -hw * 0.22, 0.44, -0.22, k.x, gy, k.z, k.rotY);
      pushLocalBox(timberGeos, k.width * 0.52, 0.26, 0.05, -hw * 0.22, 0.68, -0.4, k.x, gy, k.z, k.rotY);
      pushLocalBox(darkMetalGeos, 0.07, 0.42, 0.36, -hw * 0.22 - k.width * 0.2, 0.21, -0.22, k.x, gy, k.z, k.rotY);
      pushLocalBox(darkMetalGeos, 0.07, 0.42, 0.36, -hw * 0.22 + k.width * 0.2, 0.21, -0.22, k.x, gy, k.z, k.rotY);
      pushColoredBox(colorPropGeos, 0xb8812d, 0.44, 0.32, 0.36, hw * 0.38, 0.16, -0.25, k.x, gy, k.z, k.rotY, 0.25);
      pushLocalCyl(warmLanternGeos, 0.15, 0.14, 0.38, 8, 0, roofH - 0.42, hd + 0.14, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.11, 0.11, 0.05, 8, 0, roofH - 0.22, hd + 0.14, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.11, 0.11, 0.05, 8, 0, roofH - 0.62, hd + 0.14, k.x, gy, k.z, k.rotY);
    } else if (k.kind === 'checkpoint_kiosk') {
      pushLocalBox(darkMetalGeos, k.width * 0.84, 2.45, k.depth * 0.84, 0, 1.225, -0.1, k.x, gy, k.z, k.rotY);
      pushLocalBox(lightMetalGeos, k.width + 0.5, 0.12, k.depth + 0.8, 0, 2.58, 0.18, k.x, gy, k.z, k.rotY, 0.18, 0);
      pushLocalBox(darkMetalGeos, k.width + 0.52, 0.12, 0.1, 0, 2.42, hd + 0.54, k.x, gy, k.z, k.rotY);
      pushLocalBox(cyanBeaconGeos, k.width * 0.56, 0.52, 0.08, 0, 1.56, k.depth * 0.42 - 0.08, k.x, gy, k.z, k.rotY);
      pushLocalBox(darkMetalGeos, k.width * 0.6, 0.06, 0.12, 0, 1.84, k.depth * 0.42 - 0.06, k.x, gy, k.z, k.rotY);
      pushLocalBox(timberGeos, k.width * 0.64, 0.1, 0.36, 0, 1.18, k.depth * 0.48, k.x, gy, k.z, k.rotY);
      pushLocalCyl(warmLanternGeos, 0.12, 0.12, 0.24, 6, hw * 0.65, 2.74, hd * 0.35, k.x, gy, k.z, k.rotY);
      pushLocalBox(timberGeos, 1.15, 1.45, 0.12, -hw - 0.72, 1.45, 0.05, k.x, gy, k.z, k.rotY);
      pushLocalBox(lightMetalGeos, 1.32, 0.1, 0.45, -hw - 0.72, 2.24, 0.12, k.x, gy, k.z, k.rotY, 0.22, 0);
      pushLocalCyl(darkMetalGeos, 0.05, 0.06, 2.2, 6, -hw - 1.22, 1.1, 0.05, k.x, gy, k.z, k.rotY);
      pushLocalCyl(darkMetalGeos, 0.05, 0.06, 2.2, 6, -hw - 0.22, 1.1, 0.05, k.x, gy, k.z, k.rotY);
    } else {
      const roofH = 2.55;
      for (const sx of [-hw + 0.12, hw - 0.12]) {
        for (const sz of [-hd + 0.12, hd - 0.12]) {
          // Footing pad + chamfered cedar timber post + angled corner knee braces
          pushLocalBox(darkMetalGeos, 0.18, 0.12, 0.18, sx, 0.06, sz, k.x, gy, k.z, k.rotY);
          pushLocalBox(timberGeos, 0.11, roofH, 0.11, sx, roofH * 0.5, sz, k.x, gy, k.z, k.rotY);
        }
        // Timber diagonal knee-brace struts beneath front lintel
        const braceDir = sx < 0 ? 1 : -1;
        pushLocalBox(timberGeos, 0.46, 0.07, 0.07, sx + braceDir * 0.2, roofH - 0.32, hd - 0.12, k.x, gy, k.z, k.rotY, 0, braceDir * 0.78);
      }
      // Wooden roof fascia lintel beam + rafters
      pushLocalBox(timberGeos, k.width + 0.18, 0.11, 0.11, 0, roofH - 0.06, hd - 0.12, k.x, gy, k.z, k.rotY);
      pushLocalBox(timberGeos, k.width + 0.18, 0.11, 0.11, 0, roofH + 0.16, -hd + 0.12, k.x, gy, k.z, k.rotY);

      const palIdx = k.kind === 'ramen_yatai' ? 0 : k.kind === 'umbrella_stall' ? 1 : 2;
      pushLocalBox(
        awningPaletteGeos[palIdx],
        k.width + 0.55,
        0.1,
        k.depth + 0.95,
        0,
        roofH + 0.06,
        0.22,
        k.x,
        gy,
        k.z,
        k.rotY,
        0.22,
        0,
      );
      // Front drip lip trim along stall canopy edge
      pushLocalBox(darkMetalGeos, k.width + 0.56, 0.08, 0.06, 0, roofH - 0.2, hd + 0.64, k.x, gy, k.z, k.rotY);

      if (k.kind === 'ramen_yatai') {
        // Wainscoted lower counter base + recessed dark kickplate + overhanging cedar bar counter
        pushLocalBox(darkMetalGeos, k.width - 0.22, 0.14, k.depth * 0.46, 0, 0.07, 0.22, k.x, gy, k.z, k.rotY);
        pushLocalBox(timberGeos, k.width - 0.16, 0.84, k.depth * 0.52, 0, 0.54, 0.22, k.x, gy, k.z, k.rotY);
        pushLocalBox(timberGeos, k.width + 0.16, 0.09, 0.6, 0, 1.0, 0.5, k.x, gy, k.z, k.rotY);
        pushLocalBox(timberGeos, k.width - 0.1, 1.9, 0.1, 0, 0.95, -hd + 0.12, k.x, gy, k.z, k.rotY);
        // Stainless steaming broth stockpot (nabe) + dark broth top + ladle handle + condiment jars
        pushLocalCyl(lightMetalGeos, 0.25, 0.23, 0.34, 10, -0.45, 1.15, 0.16, k.x, gy, k.z, k.rotY);
        pushLocalCyl(matteTrashGeos, 0.21, 0.21, 0.03, 10, -0.45, 1.32, 0.16, k.x, gy, k.z, k.rotY);
        pushLocalCyl(lightMetalGeos, 0.015, 0.015, 0.44, 5, -0.32, 1.4, 0.14, k.x, gy, k.z, k.rotY, 0, -0.38);
        // Chopstick cup & red shichimi condiment shaker
        pushLocalCyl(timberGeos, 0.045, 0.04, 0.16, 6, -0.05, 1.12, 0.44, k.x, gy, k.z, k.rotY);
        pushColoredCyl(colorPropGeos, 0x9c2824, 0.03, 0.035, 0.12, 6, 0.08, 1.1, 0.46, k.x, gy, k.z, k.rotY);
        // Detailed ceramic ramen bowls with recessed dark broth disc & red band
        for (const bx of [-0.95, 0.32, 0.92]) {
          pushLocalCyl(ceramicBowlGeos, 0.125, 0.068, 0.1, 9, bx, 1.09, 0.56, k.x, gy, k.z, k.rotY);
          pushLocalCyl(matteTrashGeos, 0.105, 0.105, 0.02, 9, bx, 1.135, 0.56, k.x, gy, k.z, k.rotY);
        }
        // Wooden yatai stools with 4 splayed legs + foot-ring brace
        for (let s = -1; s <= 1; s++) {
          const sx = s * 0.92 + (s === 0 ? 0.12 : 0);
          const sz = hd + 0.3 + (s === 1 ? 0.08 : 0);
          pushLocalCyl(timberGeos, 0.19, 0.18, 0.06, 9, sx, 0.52, sz, k.x, gy, k.z, k.rotY);
          pushLocalCyl(darkMetalGeos, 0.14, 0.14, 0.03, 8, sx, 0.18, sz, k.x, gy, k.z, k.rotY);
          for (const [lx, lz] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]] as const) {
            pushLocalCyl(darkMetalGeos, 0.02, 0.025, 0.5, 5, sx + lx, 0.25, sz + lz, k.x, gy, k.z, k.rotY);
          }
        }
      } else if (k.kind === 'umbrella_stall') {
        pushLocalBox(timberGeos, k.width - 0.2, 0.86, 0.72, 0, 0.43, 0.1, k.x, gy, k.z, k.rotY);
        pushLocalBox(timberGeos, k.width + 0.08, 0.07, 0.78, 0, 0.89, 0.12, k.x, gy, k.z, k.rotY);
        pushLocalBox(timberGeos, k.width - 0.1, 1.8, 0.1, 0, 0.9, -hd + 0.12, k.x, gy, k.z, k.rotY);
        // Open slatted wooden display rack behind counter
        for (const ry of [1.22, 1.62]) {
          pushLocalBox(timberGeos, k.width - 0.3, 0.06, 0.24, 0, ry, -hd + 0.28, k.x, gy, k.z, k.rotY);
        }
        const umbCols = [0x9e3432, 0x2a4869, 0xb8cad8, 0xa87c2c, 0x2c605c];
        for (let u = 0; u < 5; u++) {
          const ux = (u - 2) * 0.58;
          const uz = 0.28 + (u % 2) * 0.18;
          const cone = new THREE.ConeGeometry(0.42, 0.2, 10);
          cone.rotateX(0.42);
          cone.translate(ux, 1.42 + (u % 2) * 0.18, uz);
          if (k.rotY !== 0) cone.rotateY(k.rotY);
          cone.translate(k.x, gy, k.z);
          colorPropGeos.push({ hex: umbCols[u % umbCols.length], geo: cone });
          // Ferrule tip + bamboo handle shaft
          pushLocalCyl(darkMetalGeos, 0.015, 0.025, 0.14, 5, ux, 1.54 + (u % 2) * 0.18, uz + 0.06, k.x, gy, k.z, k.rotY, 0.42, 0);
          pushLocalCyl(timberGeos, 0.018, 0.018, 0.78, 5, ux, 1.06, uz - 0.08, k.x, gy, k.z, k.rotY, 0.42, 0);
        }
      } else {
        pushLocalBox(lightMetalGeos, k.width - 0.1, 2.25, 0.08, 0, 1.12, -hd + 0.12, k.x, gy, k.z, k.rotY);
        pushLocalBox(timberGeos, 0.9, 0.72, 0.78, -0.7, 0.36, 0.05, k.x, gy, k.z, k.rotY, 0, 0.04);
        pushLocalBox(darkMetalGeos, 0.92, 0.06, 0.8, -0.7, 0.36, 0.05, k.x, gy, k.z, k.rotY, 0, 0.04);
        pushLocalBox(timberGeos, 0.82, 0.65, 0.72, -0.58, 1.02, 0.0, k.x, gy, k.z, k.rotY, 0, -0.05);
        for (const [bx, bz] of [[0.65, 0.12], [0.98, -0.35]] as const) {
          pushLocalCyl(darkMetalGeos, 0.32, 0.34, 0.92, 10, bx, 0.46, bz, k.x, gy, k.z, k.rotY);
          pushLocalCyl(lightMetalGeos, 0.345, 0.345, 0.05, 10, bx, 0.72, bz, k.x, gy, k.z, k.rotY);
          pushLocalCyl(lightMetalGeos, 0.35, 0.35, 0.05, 10, bx, 0.24, bz, k.x, gy, k.z, k.rotY);
        }
      }

      const lanternBucket = k.lanternWarm ? warmLanternGeos : cyanBeaconGeos;
      for (const lx of [-hw * 0.62, hw * 0.62]) {
        pushLocalCyl(darkMetalGeos, 0.015, 0.015, 0.2, 5, lx, roofH - 0.08, hd + 0.36, k.x, gy, k.z, k.rotY);
        pushLocalCyl(lanternBucket, 0.16, 0.15, 0.42, 8, lx, roofH - 0.36, hd + 0.36, k.x, gy, k.z, k.rotY);
        pushLocalCyl(darkMetalGeos, 0.12, 0.12, 0.06, 8, lx, roofH - 0.14, hd + 0.36, k.x, gy, k.z, k.rotY);
        pushLocalCyl(darkMetalGeos, 0.12, 0.12, 0.06, 8, lx, roofH - 0.58, hd + 0.36, k.x, gy, k.z, k.rotY);
      }

      if (k.kind === 'ramen_yatai' || k.kind === 'umbrella_stall') {
        const norenW = k.width * 0.84;
        const norenH = 0.68;
        const nGeo = new THREE.PlaneGeometry(norenW, norenH);
        nGeo.translate(0, -norenH * 0.5, 0);
        disposableGeos.push(nGeo);
        const nMat = norenMats[k.kind === 'ramen_yatai' ? 0 : 1];
        const nMesh = new THREE.Mesh(nGeo, nMat);
        nMesh.position.set(
          k.x + fwdX * (hd + 0.34),
          gy + roofH - 0.05,
          k.z + fwdZ * (hd + 0.34),
        );
        nMesh.rotation.y = k.rotY;
        nMesh.userData.isStageProp = true;
        group.add(nMesh);
        norenRigList.push({ mesh: nMesh, baseRotX: 0.04, phase: i * 1.13 });
      }
    }

    for (let d = 0; d < 6; d++) {
      const frac = -0.46 + (d / 5) * 0.92;
      const dx = k.x + fwdX * (hd + 0.6) + rightX * (k.width * frac);
      const dz = k.z + fwdZ * (hd + 0.6) + rightZ * (k.width * frac);
      dripAnchors.push({
        x: dx,
        topY: gy + 2.42,
        bottomY: gy + 0.04,
        z: dz,
        phase: (i * 0.37 + d * 0.19) % 1,
        speed: 1.65 + ((i + d) % 4) * 0.18,
      });
    }
  }

  // =========================================================================
  // 2. CLUSTERED LIVED-IN DOORSTEP, WALL & ALLEY CLUTTER VIGNETTES (POLISHED!)
  // =========================================================================
  const crateColors = [0xa87424, 0x264b6e, 0x7a2b2b, 0x2f5443, 0x61594b];
  const tarpColors = [0x265254, 0x2d4660, 0x524933, 0x3f4850];
  const umbStandColors = [0x9e3430, 0x2a4868, 0xa87c2e, 0x2b5c58, 0x52375a];

  // Helper: hollow-looking ribbed bottle crate with corner posts + optional glass bottle necks
  const pushBottleCrate = (
    hex: number,
    w: number,
    h: number,
    d: number,
    lx: number,
    ly: number,
    lz: number,
    wx: number,
    wy: number,
    wz: number,
    rotY: number,
    localRotY: number,
    withBottles: boolean,
  ) => {
    // Main ribbed body slightly recessed inside top & bottom plastic frame collars
    pushColoredBox(colorPropGeos, hex, w, h, d, lx, ly, lz, wx, wy, wz, rotY, localRotY);
    pushColoredBox(colorPropGeos, hex, w + 0.03, 0.045, d + 0.03, lx, ly + h * 0.5 - 0.022, lz, wx, wy, wz, rotY, localRotY);
    pushColoredBox(colorPropGeos, hex, w + 0.02, 0.04, d + 0.02, lx, ly - h * 0.5 + 0.02, lz, wx, wy, wz, rotY, localRotY);
    // Dark recessed interior top cavity so stacked crates read hollow rather than solid toy cubes
    pushLocalBox(matteTrashGeos, w - 0.08, 0.02, d - 0.08, lx, ly + h * 0.5 + 0.005, lz, wx, wy, wz, rotY);
    if (withBottles) {
      const cosL = Math.cos(localRotY);
      const sinL = Math.sin(localRotY);
      for (const [bx, bz] of [[-0.12, -0.08], [0.02, -0.08], [0.14, 0.06], [-0.08, 0.08]] as const) {
        const rx = lx + bx * cosL - bz * sinL;
        const rz = lz + bx * sinL + bz * cosL;
        pushColoredCyl(colorPropGeos, 0x3b6040, 0.018, 0.036, 0.13, 6, rx, ly + h * 0.5 + 0.05, rz, wx, wy, wz, rotY);
      }
    }
  };

  for (const cl of AME_LIVED_IN_CLUTTER_CLUSTERS) {
    const gy = groundAt(cl.x, cl.z);
    const s = cl.seed;

    if (cl.kind === 'ac_utility_corner') {
      // Twin stacked outdoor AC condenser fan units with recessed grille bars, mounting frame & insulated conduit hose
      pushLocalBox(concretePlanterGeos, 1.08, 0.11, 0.52, 0, 0.055, 0, cl.x, gy, cl.z, cl.rotY);
      for (const sx of [-0.4, 0.4]) {
        pushLocalBox(darkMetalGeos, 0.05, 1.48, 0.06, sx, 0.84, -0.18, cl.x, gy, cl.z, cl.rotY);
      }
      for (let u = 0; u < 2; u++) {
        const uy = u === 0 ? 0.42 : 1.16;
        const ux = u === 0 ? 0 : (s % 2 === 0 ? 0.12 : -0.1);
        pushLocalBox(lightMetalGeos, 0.88, 0.6, 0.38, ux, uy, 0, cl.x, gy, cl.z, cl.rotY);
        pushLocalBox(darkMetalGeos, 0.9, 0.04, 0.4, ux, uy + 0.31, 0, cl.x, gy, cl.z, cl.rotY);
        // Dark recessed circular fan cavity + crossed protective iron louver bars + side vent panel
        pushLocalCyl(matteTrashGeos, 0.22, 0.22, 0.05, 12, ux - 0.16, uy, 0.185, cl.x, gy, cl.z, cl.rotY, Math.PI * 0.5, 0);
        pushLocalBox(darkMetalGeos, 0.42, 0.025, 0.03, ux - 0.16, uy, 0.21, cl.x, gy, cl.z, cl.rotY);
        pushLocalBox(darkMetalGeos, 0.025, 0.42, 0.03, ux - 0.16, uy, 0.21, cl.x, gy, cl.z, cl.rotY);
        pushLocalBox(darkMetalGeos, 0.24, 0.44, 0.04, ux + 0.24, uy, 0.19, cl.x, gy, cl.z, cl.rotY);
      }
      // Insulated refrigerant duct & PVC rainwater pipe column descending along wall
      pushLocalCyl(lightMetalGeos, 0.045, 0.045, 2.35, 6, 0.56, 1.175, -0.08, cl.x, gy, cl.z, cl.rotY);
      pushLocalCyl(matteTrashGeos, 0.032, 0.032, 1.85, 6, 0.48, 1.12, -0.02, cl.x, gy, cl.z, cl.rotY);
    } else if (cl.kind === 'gas_and_pipes') {
      // Twin chained Japanese grey/blue propane tanks with dome shoulders, valve collars & flexible wall hoses
      pushLocalBox(concretePlanterGeos, 0.98, 0.08, 0.56, 0, 0.04, 0, cl.x, gy, cl.z, cl.rotY);
      for (let gIdx = 0; gIdx < 2; gIdx++) {
        const gx = gIdx === 0 ? -0.22 : 0.22;
        const hex = gIdx === 0 ? 0x5c6a78 : 0x455668;
        pushColoredCyl(colorPropGeos, hex, 0.16, 0.16, 0.96, 10, gx, 0.56, 0, cl.x, gy, cl.z, cl.rotY);
        // Rounded shoulder + protective collar shroud + brass valve nozzle
        pushColoredCyl(colorPropGeos, hex, 0.09, 0.16, 0.14, 10, gx, 1.11, 0, cl.x, gy, cl.z, cl.rotY);
        pushLocalCyl(darkMetalGeos, 0.11, 0.11, 0.11, 8, gx, 1.22, 0, cl.x, gy, cl.z, cl.rotY);
        pushLocalCyl(lightMetalGeos, 0.035, 0.035, 0.12, 6, gx, 1.26, 0, cl.x, gy, cl.z, cl.rotY);
      }
      // Retainer wall iron chain bar, pressure regulator & wall gas meter box
      pushLocalBox(darkMetalGeos, 0.88, 0.045, 0.05, 0, 0.72, 0.16, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 0.05, 0.05, 0.36, -0.42, 0.72, 0, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 0.05, 0.05, 0.36, 0.42, 0.72, 0, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(lightMetalGeos, 0.38, 0.52, 0.2, 0.56, 1.28, -0.1, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 0.28, 0.18, 0.04, 0.56, 1.32, 0.01, cl.x, gy, cl.z, cl.rotY);
      pushLocalCyl(matteTrashGeos, 0.022, 0.022, 0.56, 5, 0.28, 1.32, -0.06, cl.x, gy, cl.z, cl.rotY, 0, Math.PI * 0.46);
    } else if (cl.kind === 'potted_garden') {
      // Mismatched lipped terracotta/concrete/plastic plant pots on slatted timber step stand + layered rain ferns
      pushLocalBox(timberGeos, 1.1, 0.05, 0.42, 0, 0.17, 0.04, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(timberGeos, 0.08, 0.16, 0.38, -0.46, 0.08, 0.04, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(timberGeos, 0.08, 0.16, 0.38, 0.46, 0.08, 0.04, cl.x, gy, cl.z, cl.rotY);
      const potSpecs: Array<[number, number, number, number, number]> = [
        [-0.36, 0.19, 0.06, 0.17, 0x824332],
        [0.04, 0.19, 0.04, 0.2, 0x4c5863],
        [0.42, 0.0, 0.24, 0.16, 0x355042],
        [-0.14, 0.0, 0.44, 0.14, 0x734e36],
      ];
      for (let p = 0; p < potSpecs.length; p++) {
        const [px, baseH, pz, rad, hex] = potSpecs[p];
        const ph = 0.28 + ((s + p) % 2) * 0.08;
        pushColoredCyl(colorPropGeos, hex, rad, rad * 0.76, ph, 9, px, baseH + ph * 0.5, pz, cl.x, gy, cl.z, cl.rotY);
        // Lipped pot rim + dark wet soil disc inside
        pushColoredCyl(colorPropGeos, hex, rad * 1.1, rad * 1.06, 0.055, 9, px, baseH + ph - 0.02, pz, cl.x, gy, cl.z, cl.rotY);
        pushLocalCyl(matteTrashGeos, rad * 0.92, rad * 0.92, 0.02, 8, px, baseH + ph + 0.005, pz, cl.x, gy, cl.z, cl.rotY);
        // Multi-tier splayed fern fronds + tall upright rain-leaf blades (no clunky low-poly blobs!)
        const leafCount = 7;
        for (let b = 0; b < leafCount; b++) {
          const ang = (b / leafCount) * Math.PI * 2 + (s + p) * 0.7;
          const isTall = b % 2 === 0;
          const frond = new THREE.BoxGeometry(isTall ? 0.36 : 0.28, 0.022, isTall ? 0.09 : 0.12);
          frond.rotateZ(isTall ? 0.85 : 0.36);
          frond.rotateY(ang);
          frond.translate(
            px + Math.cos(ang) * (isTall ? 0.08 : 0.14),
            baseH + ph + (isTall ? 0.2 : 0.11),
            pz + Math.sin(ang) * (isTall ? 0.08 : 0.14),
          );
          if (cl.rotY !== 0) frond.rotateY(cl.rotY);
          frond.translate(cl.x, gy, cl.z);
          foliageGeos.push(frond);
        }
      }
    } else if (cl.kind === 'delivery_crates') {
      // Crookedly stacked hollow ribbed ramen/beer bottle crates with glass bottles + tied cardboard bundle
      const c1 = crateColors[s % crateColors.length];
      const c2 = crateColors[(s + 2) % crateColors.length];
      const c3 = crateColors[(s + 3) % crateColors.length];
      pushBottleCrate(c1, 0.52, 0.32, 0.42, -0.26, 0.16, 0.04, cl.x, gy, cl.z, cl.rotY, 0.08, false);
      pushBottleCrate(c2, 0.5, 0.3, 0.4, -0.22, 0.47, 0.02, cl.x, gy, cl.z, cl.rotY, -0.18, false);
      pushBottleCrate(c3, 0.48, 0.29, 0.38, -0.25, 0.765, 0.05, cl.x, gy, cl.z, cl.rotY, 0.24, true);
      pushBottleCrate(c2, 0.52, 0.32, 0.42, 0.34, 0.16, -0.12, cl.x, gy, cl.z, cl.rotY, -0.22, false);
      // Flat bundled cardboard stack with dark twine tie sitting atop side crate
      pushLocalBox(timberGeos, 0.56, 0.18, 0.44, 0.36, 0.41, -0.1, cl.x, gy, cl.z, cl.rotY, 0, 0.03);
      pushLocalBox(darkMetalGeos, 0.58, 0.19, 0.03, 0.36, 0.41, -0.1, cl.x, gy, cl.z, cl.rotY);
    } else if (cl.kind === 'trash_and_buckets') {
      // Lidded ribbed Japanese street bin + 3 glossy wet tied garbage bags with cinched knots + bucket & mop handle
      pushColoredBox(colorPropGeos, 0x2a4966, 0.5, 0.8, 0.46, -0.32, 0.4, 0, cl.x, gy, cl.z, cl.rotY, 0.08);
      pushLocalBox(darkMetalGeos, 0.56, 0.1, 0.52, -0.32, 0.83, 0, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 0.18, 0.05, 0.06, -0.32, 0.9, 0, cl.x, gy, cl.z, cl.rotY);
      const bags: Array<[number, number, number, number]> = [
        [0.24, 0.21, 0.1, 0.23],
        [0.52, 0.18, -0.1, 0.19],
        [0.2, 0.2, -0.24, 0.2],
      ];
      for (const [bx, by, bz, r] of bags) {
        const bag = new THREE.DodecahedronGeometry(r, 1);
        bag.scale(1.08, 0.86, 1.0);
        bag.translate(bx, by, bz);
        if (cl.rotY !== 0) bag.rotateY(cl.rotY);
        bag.translate(cl.x, gy, cl.z);
        matteTrashGeos.push(bag);
        // Cinched tied knot top on each garbage bag
        pushLocalCyl(matteTrashGeos, 0.06, 0.025, 0.09, 6, bx, by + r * 0.92, bz, cl.x, gy, cl.z, cl.rotY);
      }
      // Mop bucket + diagonally leaning wooden mop handle
      pushColoredCyl(colorPropGeos, 0x35586b, 0.16, 0.12, 0.32, 9, -0.14, 0.16, 0.42, cl.x, gy, cl.z, cl.rotY);
      pushLocalCyl(timberGeos, 0.016, 0.016, 1.15, 5, -0.12, 0.62, 0.42, cl.x, gy, cl.z, cl.rotY, 0.14, 0.22);
    } else if (cl.kind === 'tarp_cargo_pallet') {
      // True slatted wooden shipping pallet (3 stringers + top deck planks) + strapped tarped cargo + bottle crate
      for (const sx of [-0.52, 0, 0.52]) {
        pushLocalBox(timberGeos, 0.1, 0.1, 1.04, sx, 0.05, 0, cl.x, gy, cl.z, cl.rotY);
      }
      for (let pl = 0; pl < 4; pl++) {
        pushLocalBox(timberGeos, 1.24, 0.035, 0.2, 0, 0.118, -0.39 + pl * 0.26, cl.x, gy, cl.z, cl.rotY);
      }
      pushLocalBox(timberGeos, 0.94, 0.52, 0.82, -0.05, 0.4, 0, cl.x, gy, cl.z, cl.rotY);
      const tarpHex = tarpColors[s % tarpColors.length];
      pushColoredBox(colorPropGeos, tarpHex, 1.04, 0.54, 0.9, 0.0, 0.56, 0.0, cl.x, gy, cl.z, cl.rotY, 0.05);
      // Dark lashing straps tying down the waterproof cargo tarp
      pushLocalBox(darkMetalGeos, 1.08, 0.56, 0.04, 0.0, 0.56, -0.24, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 1.08, 0.56, 0.04, 0.0, 0.56, 0.24, cl.x, gy, cl.z, cl.rotY);
      pushBottleCrate(crateColors[(s + 1) % crateColors.length], 0.44, 0.3, 0.38, 0.44, 0.28, 0.42, cl.x, gy, cl.z, cl.rotY, 0.36, true);
    } else {
      // Open iron-frame umbrella drying rack with drip pan + folded colorful wet umbrellas with curved crook handles
      pushLocalBox(matteTrashGeos, 0.92, 0.03, 0.56, 0, 0.015, 0.26, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 0.64, 0.06, 0.3, 0, 0.03, -0.08, cl.x, gy, cl.z, cl.rotY);
      pushLocalBox(darkMetalGeos, 0.64, 0.035, 0.3, 0, 0.52, -0.08, cl.x, gy, cl.z, cl.rotY);
      for (const [rx, rz] of [[-0.3, -0.21], [0.3, -0.21], [-0.3, 0.05], [0.3, 0.05]] as const) {
        pushLocalCyl(darkMetalGeos, 0.018, 0.018, 0.52, 5, rx, 0.26, rz, cl.x, gy, cl.z, cl.rotY);
      }
      for (let u = 0; u < 5; u++) {
        const ux = -0.22 + u * 0.11;
        const tilt = (u % 2 === 0 ? 1 : -1) * 0.14;
        pushColoredCyl(
          colorPropGeos,
          umbStandColors[(s + u) % umbStandColors.length],
          0.022,
          0.046,
          0.66,
          6,
          ux,
          0.38,
          -0.08,
          cl.x,
          gy,
          cl.z,
          cl.rotY,
          0.1,
          tilt,
        );
        // Wooden handle stem + crook top above folded umbrella canopy
        pushLocalCyl(timberGeos, 0.014, 0.014, 0.18, 5, ux - tilt * 0.32, 0.76, -0.04, cl.x, gy, cl.z, cl.rotY, 0.1, tilt);
      }
    }
  }

  // =========================================================================
  // 3. STOREFRONT AWNINGS, FLUTTERING NOREN CURTAINS & HANGING LANTERNS
  // =========================================================================
  for (let i = 0; i < AME_SHOP_AWNINGS.length; i++) {
    const aw = AME_SHOP_AWNINGS[i];
    const gy = groundAt(aw.x, aw.z);
    const fwdX = Math.sin(aw.rotY);
    const fwdZ = Math.cos(aw.rotY);
    const rightX = Math.cos(aw.rotY);
    const rightZ = -Math.sin(aw.rotY);
    const bucket = awningPaletteGeos[aw.paletteIndex % awningPaletteGeos.length];

    pushLocalBox(
      bucket,
      aw.width,
      0.1,
      aw.projection,
      0,
      aw.mountHeight - 0.18,
      aw.projection * 0.48,
      aw.x,
      gy,
      aw.z,
      aw.rotY,
      0.32,
      0,
    );
    pushLocalBox(
      bucket,
      aw.width,
      0.32,
      0.06,
      0,
      aw.mountHeight - 0.64,
      aw.projection * 0.94,
      aw.x,
      gy,
      aw.z,
      aw.rotY,
    );
    pushLocalBox(darkMetalGeos, aw.width + 0.12, 0.12, 0.14, 0, aw.mountHeight + 0.14, 0.02, aw.x, gy, aw.z, aw.rotY);
    for (const sx of [-aw.width * 0.44, aw.width * 0.44]) {
      pushLocalBox(
        darkMetalGeos,
        0.07,
        0.07,
        aw.projection * 0.92,
        sx,
        aw.mountHeight - 0.56,
        aw.projection * 0.42,
        aw.x,
        gy,
        aw.z,
        aw.rotY,
        -0.36,
        0,
      );
    }

    if (aw.hasLanterns) {
      for (const sx of [-aw.width * 0.38, aw.width * 0.38]) {
        pushLocalCyl(warmLanternGeos, 0.15, 0.14, 0.38, 8, sx, aw.mountHeight - 0.88, aw.projection * 0.86, aw.x, gy, aw.z, aw.rotY);
        pushLocalCyl(darkMetalGeos, 0.1, 0.1, 0.05, 8, sx, aw.mountHeight - 0.68, aw.projection * 0.86, aw.x, gy, aw.z, aw.rotY);
      }
    }

    if (aw.hasNoren) {
      const nW = Math.min(3.1, aw.width * 0.62);
      const nH = 0.72;
      const nGeo = new THREE.PlaneGeometry(nW, nH);
      nGeo.translate(0, -nH * 0.5, 0);
      disposableGeos.push(nGeo);
      const nMesh = new THREE.Mesh(nGeo, norenMats[i % norenMats.length]);
      nMesh.position.set(
        aw.x + fwdX * (aw.projection * 0.78),
        gy + aw.mountHeight - 0.68,
        aw.z + fwdZ * (aw.projection * 0.78),
      );
      nMesh.rotation.y = aw.rotY;
      nMesh.userData.isStageProp = true;
      group.add(nMesh);
      norenRigList.push({ mesh: nMesh, baseRotX: 0.05, phase: i * 0.87 });
    }

    for (let d = 0; d < 5; d++) {
      const frac = -0.44 + (d / 4) * 0.88;
      dripAnchors.push({
        x: aw.x + fwdX * (aw.projection * 0.96) + rightX * (aw.width * frac),
        topY: gy + aw.mountHeight - 0.76,
        bottomY: gy + 0.04,
        z: aw.z + fwdZ * (aw.projection * 0.96) + rightZ * (aw.width * frac),
        phase: (i * 0.29 + d * 0.21) % 1,
        speed: 1.5 + ((i + d) % 5) * 0.16,
      });
    }
  }

  for (const pz of [36, 78, 122, 166]) {
    for (let k = -3; k <= 3; k++) {
      dripAnchors.push({
        x: k * 4.5 + 0.6,
        topY: 11.9,
        bottomY: 0.08,
        z: pz,
        phase: ((k + 4) * 0.17 + pz * 0.03) % 1,
        speed: 1.15 + (Math.abs(k) % 3) * 0.14,
      });
    }
  }

  // =========================================================================
  // 4. OVERHEAD TENEMENT & ALLEY LAUNDRY LINES (2 Garment Silhouette Types!)
  // =========================================================================
  const ropeSegs = 8;
  const ropePositions = new Float32Array(AME_LAUNDRY_LINES.length * ropeSegs * 2 * 3);
  let rIdx = 0;

  interface LaundryItem {
    x: number;
    y: number;
    z: number;
    rotY: number;
    width: number;
    height: number;
    phase: number;
    colorHex: number;
  }
  const shirtItems: LaundryItem[] = [];
  const pantsItems: LaundryItem[] = [];
  const garmentPalette = [
    0x8b96a3,
    0x2c4563,
    0x7c3834,
    0x495e58,
    0x8f7a56,
    0x3a4352,
    0x796c82,
  ];

  for (const line of AME_LAUNDRY_LINES) {
    const yaw = Math.atan2(line.x1 - line.x0, line.z1 - line.z0);
    for (let s = 0; s < ropeSegs; s++) {
      const t0 = s / ropeSegs;
      const t1 = (s + 1) / ropeSegs;
      ropePositions[rIdx++] = line.x0 + (line.x1 - line.x0) * t0;
      ropePositions[rIdx++] = line.y0 + (line.y1 - line.y0) * t0 - Math.sin(t0 * Math.PI) * line.sag;
      ropePositions[rIdx++] = line.z0 + (line.z1 - line.z0) * t0;
      ropePositions[rIdx++] = line.x0 + (line.x1 - line.x0) * t1;
      ropePositions[rIdx++] = line.y0 + (line.y1 - line.y0) * t1 - Math.sin(t1 * Math.PI) * line.sag;
      ropePositions[rIdx++] = line.z0 + (line.z1 - line.z0) * t1;
    }

    for (let g = 0; g < line.garmentCount; g++) {
      const rawT = 0.1 + (g / Math.max(1, line.garmentCount - 1)) * 0.8;
      const t = Math.abs(rawT - 0.5) < 0.12 ? rawT + (g % 2 === 0 ? -0.11 : 0.11) : rawT;
      const gx = line.x0 + (line.x1 - line.x0) * t;
      const gy = line.y0 + (line.y1 - line.y0) * t - Math.sin(t * Math.PI) * line.sag;
      const gz = line.z0 + (line.z1 - line.z0) * t;
      const hHash = Math.abs(Math.sin(line.seed * 13.7 + g * 29.3));
      const item: LaundryItem = {
        x: gx,
        y: gy,
        z: gz,
        rotY: yaw + Math.PI * 0.5,
        width: 0.52 + hHash * 0.24,
        height: 0.64 + ((line.seed + g * 5) % 4) * 0.1,
        phase: line.seed * 0.17 + g * 0.91,
        colorHex: garmentPalette[(line.seed + g * 3) % garmentPalette.length],
      };
      if ((line.seed + g) % 2 === 0) {
        shirtItems.push(item);
      } else {
        pantsItems.push(item);
      }
    }
  }

  const ropeGeo = new THREE.BufferGeometry();
  ropeGeo.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
  const ropeMat = new THREE.LineBasicMaterial({ color: 0x161c26, transparent: true, opacity: 0.85 });
  disposableGeos.push(ropeGeo);
  disposableMats.push(ropeMat);
  const ropeLines = new THREE.LineSegments(ropeGeo, ropeMat);
  ropeLines.userData.isStageProp = true;
  group.add(ropeLines);

  const createLaundryInstancedMesh = (tex: THREE.CanvasTexture, items: LaundryItem[]) => {
    // Gently billowed multi-segment cloth plane so hanging garments drape instead of looking cardboard-flat
    const geo = new THREE.PlaneGeometry(1, 1, 2, 4);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v); // +0.5 (top) -> -0.5 (bottom)
      const x = pos.getX(v);
      const t = 0.5 - y; // 0 at top -> 1 at bottom hem
      pos.setZ(v, Math.sin(t * Math.PI) * 0.095 + Math.cos(x * Math.PI) * 0.025 * t);
    }
    geo.computeVertexNormals();
    geo.translate(0, -0.46, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.42,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    disposableGeos.push(geo);
    disposableMats.push(mat);
    opaqueMaterials.push(mat);
    const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length));
    mesh.userData.isStageProp = true;
    const col = new THREE.Color();
    for (let i = 0; i < items.length; i++) {
      col.setHex(items[i].colorHex);
      mesh.setColorAt(i, col);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
    return mesh;
  };

  const laundryShirtTex = makeLaundryShirtTexture();
  const laundryPantsTex = makeLaundryPantsTowelTexture();
  disposableTexs.push(laundryShirtTex, laundryPantsTex);
  const shirtMesh = createLaundryInstancedMesh(laundryShirtTex, shirtItems);
  const pantsMesh = createLaundryInstancedMesh(laundryPantsTex, pantsItems);

  // =========================================================================
  // 5. POLISHED PARKED STREET BICYCLES, DELIVERY MOPEDS & SLATTED HANDCARTS
  // =========================================================================
  for (const pk of AME_PARKED_BIKES_AND_CARTS) {
    const gy = groundAt(pk.x, pk.z);
    if (pk.kind === 'handcart') {
      // Slatted wooden flatbed riyaka handcart with open side rails, spoked iron wheels & strapped cargo
      pushLocalBox(timberGeos, 0.96, 0.08, 1.5, 0, 0.4, 0, pk.x, gy, pk.z, pk.rotY);
      // Corner stakes + slatted side rails
      for (const sx of [-0.46, 0.46]) {
        for (const sz of [-0.7, 0, 0.7]) {
          pushLocalBox(darkMetalGeos, 0.04, 0.44, 0.04, sx, 0.62, sz, pk.x, gy, pk.z, pk.rotY);
        }
        pushLocalBox(timberGeos, 0.04, 0.08, 1.48, sx, 0.58, 0, pk.x, gy, pk.z, pk.rotY);
        pushLocalBox(timberGeos, 0.04, 0.08, 1.48, sx, 0.78, 0, pk.x, gy, pk.z, pk.rotY);
      }
      pushLocalBox(timberGeos, 0.94, 0.36, 0.05, 0, 0.62, -0.72, pk.x, gy, pk.z, pk.rotY);
      // Cargo crates loaded inside bed + twin pull shafts + crossbar handle + front rest stand
      pushLocalBox(timberGeos, 0.72, 0.46, 0.64, -0.04, 0.68, -0.26, pk.x, gy, pk.z, pk.rotY);
      pushColoredBox(colorPropGeos, pk.colorHex, 0.44, 0.32, 0.38, 0.14, 0.6, 0.34, pk.x, gy, pk.z, pk.rotY, 0.16);
      pushLocalCyl(darkMetalGeos, 0.024, 0.024, 0.96, 5, -0.36, 0.56, 1.1, pk.x, gy, pk.z, pk.rotY, Math.PI * 0.42, 0);
      pushLocalCyl(darkMetalGeos, 0.024, 0.024, 0.96, 5, 0.36, 0.56, 1.1, pk.x, gy, pk.z, pk.rotY, Math.PI * 0.42, 0);
      pushLocalCyl(darkMetalGeos, 0.024, 0.024, 0.74, 5, 0, 0.68, 1.54, pk.x, gy, pk.z, pk.rotY, 0, Math.PI * 0.5);
      pushLocalCyl(darkMetalGeos, 0.02, 0.02, 0.38, 5, -0.36, 0.2, 0.58, pk.x, gy, pk.z, pk.rotY);
      pushLocalCyl(darkMetalGeos, 0.02, 0.02, 0.38, 5, 0.36, 0.2, 0.58, pk.x, gy, pk.z, pk.rotY);
      // Axle + spoked iron wheels
      pushLocalCyl(darkMetalGeos, 0.028, 0.028, 1.18, 6, 0, 0.34, -0.05, pk.x, gy, pk.z, pk.rotY, 0, Math.PI * 0.5);
      for (const sx of [-0.55, 0.55]) {
        const wheel = new THREE.TorusGeometry(0.32, 0.042, 6, 14);
        wheel.rotateY(Math.PI * 0.5);
        wheel.translate(sx, 0.34, -0.05);
        if (pk.rotY !== 0) wheel.rotateY(pk.rotY);
        wheel.translate(pk.x, gy, pk.z);
        darkMetalGeos.push(wheel);
        pushLocalBox(lightMetalGeos, 0.02, 0.6, 0.02, sx, 0.34, -0.05, pk.x, gy, pk.z, pk.rotY);
        pushLocalBox(lightMetalGeos, 0.02, 0.02, 0.6, sx, 0.34, -0.05, pk.x, gy, pk.z, pk.rotY);
      }
    } else if (pk.kind === 'moped') {
      // Sculpted Japanese step-through delivery scooter (Super Cub silhouette) + rear aluminum okamochi box
      for (const wz of [-0.56, 0.58]) {
        const wheel = new THREE.TorusGeometry(0.25, 0.055, 6, 12);
        wheel.rotateY(Math.PI * 0.5);
        wheel.translate(0, 0.28, wz);
        if (pk.rotY !== 0) wheel.rotateY(pk.rotY);
        wheel.translate(pk.x, gy, pk.z);
        darkMetalGeos.push(wheel);
        pushLocalCyl(lightMetalGeos, 0.14, 0.14, 0.06, 8, 0, 0.28, wz, pk.x, gy, pk.z, pk.rotY, 0, Math.PI * 0.5);
      }
      // Step-through spine + front leg-shield fairing + rear body cowling
      pushColoredBox(colorPropGeos, pk.colorHex, 0.32, 0.18, 0.92, 0, 0.38, -0.04, pk.x, gy, pk.z, pk.rotY);
      pushColoredBox(colorPropGeos, pk.colorHex, 0.42, 0.56, 0.16, 0, 0.62, 0.44, pk.x, gy, pk.z, pk.rotY);
      pushColoredBox(colorPropGeos, pk.colorHex, 0.36, 0.32, 0.56, 0, 0.56, -0.34, pk.x, gy, pk.z, pk.rotY);
      // Padded leather seat + aluminum delivery cargo box + muffler + headlight + handlebars
      pushLocalBox(matteTrashGeos, 0.28, 0.12, 0.48, 0, 0.74, -0.18, pk.x, gy, pk.z, pk.rotY);
      pushLocalBox(lightMetalGeos, 0.44, 0.38, 0.48, 0, 0.92, -0.5, pk.x, gy, pk.z, pk.rotY);
      pushLocalBox(darkMetalGeos, 0.46, 0.05, 0.5, 0, 1.12, -0.5, pk.x, gy, pk.z, pk.rotY);
      pushLocalCyl(lightMetalGeos, 0.036, 0.045, 0.72, 6, 0.2, 0.28, -0.32, pk.x, gy, pk.z, pk.rotY, Math.PI * 0.46, 0);
      pushLocalCyl(darkMetalGeos, 0.035, 0.035, 0.54, 6, 0, 0.74, 0.52, pk.x, gy, pk.z, pk.rotY, -0.22, 0);
      pushLocalBox(darkMetalGeos, 0.58, 0.045, 0.045, 0, 1.0, 0.44, pk.x, gy, pk.z, pk.rotY);
      pushLocalCyl(warmLanternGeos, 0.075, 0.075, 0.08, 8, 0, 0.96, 0.55, pk.x, gy, pk.z, pk.rotY, Math.PI * 0.5, 0);
    } else {
      // True tubular diamond-frame mamachari street bicycle (no blocky slab frame!)
      for (const wz of [-0.54, 0.54]) {
        const wheel = new THREE.TorusGeometry(0.31, 0.028, 6, 14);
        wheel.rotateY(Math.PI * 0.5);
        wheel.translate(0, 0.33, wz);
        if (pk.rotY !== 0) wheel.rotateY(pk.rotY);
        wheel.translate(pk.x, gy, pk.z);
        darkMetalGeos.push(wheel);
        // Wheel hub + crossed wire spokes
        pushLocalCyl(lightMetalGeos, 0.03, 0.03, 0.09, 6, 0, 0.33, wz, pk.x, gy, pk.z, pk.rotY, 0, Math.PI * 0.5);
        pushLocalBox(lightMetalGeos, 0.012, 0.56, 0.012, 0, 0.33, wz, pk.x, gy, pk.z, pk.rotY);
        pushLocalBox(lightMetalGeos, 0.012, 0.012, 0.56, 0, 0.33, wz, pk.x, gy, pk.z, pk.rotY);
      }
      // Tubular colored diamond frame: down tube, seat tube, top tube, chainstays & front fork
      pushColoredCyl(colorPropGeos, pk.colorHex, 0.02, 0.02, 0.68, 5, 0, 0.56, 0.16, pk.x, gy, pk.z, pk.rotY, 0.78, 0);
      pushColoredCyl(colorPropGeos, pk.colorHex, 0.02, 0.02, 0.56, 5, 0, 0.58, -0.14, pk.x, gy, pk.z, pk.rotY, -0.26, 0);
      pushColoredCyl(colorPropGeos, pk.colorHex, 0.018, 0.018, 0.58, 5, 0, 0.72, 0.14, pk.x, gy, pk.z, pk.rotY, Math.PI * 0.48, 0);
      pushColoredCyl(colorPropGeos, pk.colorHex, 0.016, 0.016, 0.48, 5, 0, 0.42, -0.34, pk.x, gy, pk.z, pk.rotY, 1.38, 0);
      pushColoredCyl(colorPropGeos, pk.colorHex, 0.02, 0.02, 0.64, 5, 0, 0.62, 0.47, pk.x, gy, pk.z, pk.rotY, -0.24, 0);
      // Saddle, rear steel luggage rack, handlebars, kickstand & open front mesh basket
      pushLocalBox(matteTrashGeos, 0.14, 0.05, 0.24, 0, 0.88, -0.2, pk.x, gy, pk.z, pk.rotY);
      pushLocalBox(lightMetalGeos, 0.16, 0.025, 0.36, 0, 0.68, -0.52, pk.x, gy, pk.z, pk.rotY);
      pushLocalBox(lightMetalGeos, 0.52, 0.026, 0.026, 0, 0.94, 0.4, pk.x, gy, pk.z, pk.rotY);
      pushLocalBox(darkMetalGeos, 0.3, 0.22, 0.24, 0, 0.8, 0.56, pk.x, gy, pk.z, pk.rotY);
      pushLocalCyl(darkMetalGeos, 0.012, 0.012, 0.34, 4, 0.12, 0.17, -0.42, pk.x, gy, pk.z, pk.rotY, 0, 0.35);
    }
  }

  // Helper: normalizes indexed/non-indexed geometries so mergeGeometries never fails
  const mergeNormalized = (geos: THREE.BufferGeometry[]): THREE.BufferGeometry | null => {
    if (geos.length === 0) return null;
    const normalized = geos.map((g) => {
      const ng = g.index ? g.toNonIndexed() : g;
      if (ng !== g) g.dispose();
      if (!ng.attributes.normal) ng.computeVertexNormals();
      if (!ng.attributes.uv) {
        const count = ng.attributes.position.count;
        ng.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }
      return ng;
    });
    const merged = mergeGeometries(normalized, false);
    normalized.forEach((g) => g.dispose());
    return merged;
  };

  // Merge all static micro-architecture buckets with weathered PBR textures & bump maps
  const addMergedBucket = (
    geos: THREE.BufferGeometry[],
    mat: THREE.MeshStandardMaterial,
    name: string,
    isEmissiveBase?: number,
  ) => {
    if (geos.length === 0) return;
    const merged = mergeNormalized(geos);
    if (!merged) return;
    disposableGeos.push(merged);
    disposableMats.push(mat);
    if (isEmissiveBase !== undefined) {
      emissiveMaterials.push({ mat, baseIntensity: isEmissiveBase });
    } else {
      opaqueMaterials.push(mat);
    }
    const mesh = new THREE.Mesh(merged, mat);
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.userData.isStageProp = true;
    group.add(mesh);
  };

  const timberTex = makeWeatheredTimberTexture();
  const corrTex = makeCorrugatedSheetTexture();
  const ironTex = makeWeatheredIronTexture();
  const planterTex = makeConcretePlanterTexture();
  const propDetailTex = makeColoredPropDetailTexture();
  disposableTexs.push(
    timberTex.map,
    timberTex.bumpMap,
    corrTex.map,
    corrTex.bumpMap,
    ironTex,
    planterTex,
    propDetailTex,
  );

  addMergedBucket(
    timberGeos,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: timberTex.map,
      bumpMap: timberTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.78,
      metalness: 0.06,
    }),
    'AmeStreet_TimberStalls',
  );
  addMergedBucket(
    darkMetalGeos,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: ironTex,
      roughness: 0.44,
      metalness: 0.62,
    }),
    'AmeStreet_IronFrames',
  );
  addMergedBucket(
    lightMetalGeos,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: corrTex.map,
      bumpMap: corrTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.46,
      metalness: 0.52,
    }),
    'AmeStreet_SheetMetalVents',
  );
  addMergedBucket(
    concretePlanterGeos,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: planterTex,
      roughness: 0.86,
      metalness: 0.08,
    }),
    'AmeStreet_PlanterBeds',
  );
  addMergedBucket(
    foliageGeos,
    new THREE.MeshStandardMaterial({ color: 0x2c563d, roughness: 0.66, metalness: 0.05 }),
    'AmeStreet_RainBotanicals',
  );
  addMergedBucket(
    matteTrashGeos,
    new THREE.MeshStandardMaterial({ color: 0x151b22, roughness: 0.34, metalness: 0.16 }),
    'AmeStreet_TrashAndMats',
  );
  addMergedBucket(
    ceramicBowlGeos,
    new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.28, metalness: 0.06 }),
    'AmeStreet_RamenBowls',
  );
  addMergedBucket(
    warmLanternGeos,
    new THREE.MeshStandardMaterial({
      color: 0xffc688,
      emissive: 0xff6e2e,
      emissiveIntensity: 1.95,
      roughness: 0.3,
      metalness: 0.04,
    }),
    'AmeStreet_WarmLanterns',
    1.95,
  );
  addMergedBucket(
    cyanBeaconGeos,
    new THREE.MeshStandardMaterial({
      color: 0xbaf0ff,
      emissive: 0x3ecae8,
      emissiveIntensity: 1.55,
      roughness: 0.25,
      metalness: 0.08,
    }),
    'AmeStreet_KioskWindows',
    1.55,
  );

  const awningPalettes: Array<[string, string, string]> = [
    ['#8d2d2d', '#d8cbb4', '#4a1818'],
    ['#274059', '#496882', '#172636'],
    ['#6b593c', '#3c434a', '#24292e'],
    ['#2e5c5a', '#7c968e', '#1a3635'],
  ];
  awningPaletteGeos.forEach((geos, idx) => {
    const [p, s, t] = awningPalettes[idx];
    const tex = makeAwningStripeTexture(p, s, t);
    disposableTexs.push(tex);
    addMergedBucket(
      geos,
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.72, metalness: 0.08 }),
      `AmeStreet_Awnings_${idx}`,
    );
  });

  if (colorPropGeos.length > 0) {
    const tmpCol = new THREE.Color();
    const coloredGeos = colorPropGeos.map(({ hex, geo }) => {
      const nonIdx = geo.index ? geo.toNonIndexed() : geo;
      if (nonIdx !== geo) geo.dispose();
      tmpCol.setHex(hex);
      const count = nonIdx.attributes.position.count;
      const colors = new Float32Array(count * 3);
      for (let v = 0; v < count; v++) {
        colors[v * 3 + 0] = tmpCol.r;
        colors[v * 3 + 1] = tmpCol.g;
        colors[v * 3 + 2] = tmpCol.b;
      }
      nonIdx.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      return nonIdx;
    });
    addMergedBucket(
      coloredGeos,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: propDetailTex,
        vertexColors: true,
        roughness: 0.56,
        metalness: 0.16,
      }),
      'AmeStreet_ColoredProps',
    );
  }

  // =========================================================================
  // 6. POLISHED UNMANNED LANTERN-LIT CANAL CARGO SAMPANS (ZERO HUMAN BOATMEN!)
  // =========================================================================
  const tarpTex = makeTarpCanvasTexture();
  disposableTexs.push(tarpTex.map, tarpTex.bumpMap);

  const boatHullMat = new THREE.MeshStandardMaterial({
    color: 0xa68970,
    map: timberTex.map,
    bumpMap: timberTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.68,
    metalness: 0.08,
  });
  const boatTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ironTex,
    roughness: 0.48,
    metalness: 0.54,
  });
  const boatLanternMat = new THREE.MeshStandardMaterial({
    color: 0xffd188,
    emissive: 0xff8c32,
    emissiveIntensity: 2.05,
    roughness: 0.25,
    metalness: 0.05,
  });
  const boatWakeCanvas = document.createElement('canvas');
  boatWakeCanvas.width = 128;
  boatWakeCanvas.height = 256;
  const wCtx = boatWakeCanvas.getContext('2d');
  if (wCtx) {
    wCtx.clearRect(0, 0, 128, 256);
    // Soft tapered stern foam V-wake (top y=0 is near stern, bottom y=256 trails behind)
    const centerGrad = wCtx.createLinearGradient(0, 0, 0, 256);
    centerGrad.addColorStop(0.0, 'rgba(205, 228, 245, 0.55)');
    centerGrad.addColorStop(0.35, 'rgba(182, 214, 238, 0.28)');
    centerGrad.addColorStop(0.8, 'rgba(160, 198, 228, 0.06)');
    centerGrad.addColorStop(1.0, 'rgba(160, 198, 228, 0.0)');

    // Twin Kelvin V-wake arms expanding cleanly from stern corners
    for (const side of [-1, 1]) {
      wCtx.save();
      wCtx.strokeStyle = centerGrad;
      wCtx.lineCap = 'round';
      for (const [w, a, off] of [
        [14, 0.42, 0],
        [6, 0.72, 3],
      ]) {
        wCtx.globalAlpha = a;
        wCtx.lineWidth = w;
        wCtx.beginPath();
        wCtx.moveTo(64 + side * (16 + off), 10);
        wCtx.quadraticCurveTo(64 + side * (36 + off), 110, 64 + side * (54 + off), 238);
        wCtx.stroke();
      }
      wCtx.restore();
    }

    // Soft central turbulent stern wash fading to transparent
    const washGrad = wCtx.createRadialGradient(64, 22, 4, 64, 95, 86);
    washGrad.addColorStop(0.0, 'rgba(215, 236, 250, 0.42)');
    washGrad.addColorStop(0.45, 'rgba(184, 216, 240, 0.16)');
    washGrad.addColorStop(1.0, 'rgba(165, 204, 234, 0.0)');
    wCtx.fillStyle = washGrad;
    wCtx.fillRect(14, 0, 100, 220);

    // Subtle transverse ripple arcs inside the V
    wCtx.strokeStyle = 'rgba(220, 238, 252, 0.28)';
    wCtx.lineWidth = 2;
    for (let ry = 28; ry <= 190; ry += 24) {
      const spread = 14 + (ry / 256) * 34;
      wCtx.globalAlpha = Math.max(0.04, 0.42 - ry / 240);
      wCtx.beginPath();
      wCtx.arc(64, ry - 10, spread, 0.25 * Math.PI, 0.75 * Math.PI);
      wCtx.stroke();
    }
  }
  const boatWakeTex = new THREE.CanvasTexture(boatWakeCanvas);
  boatWakeTex.colorSpace = THREE.SRGBColorSpace;
  disposableTexs.push(boatWakeTex);

  const boatWakeMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: boatWakeTex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  disposableMats.push(boatHullMat, boatTrimMat, boatLanternMat, boatWakeMat);
  opaqueMaterials.push(boatHullMat, boatTrimMat);
  emissiveMaterials.push({ mat: boatLanternMat, baseIntensity: 2.05 });

  // Sculpted plank-hulled cargo sampan with raised gunwales, bow stem post, thwarts & strapped crates
  const boatHullParts: THREE.BufferGeometry[] = [];
  const hullMid = new THREE.BoxGeometry(1.52, 0.44, 4.35);
  hullMid.translate(0, 0.22, 0);
  boatHullParts.push(hullMid);
  for (const gx of [-0.74, 0.74]) {
    const gunwale = new THREE.BoxGeometry(0.09, 0.24, 4.45);
    gunwale.translate(gx, 0.5, 0);
    boatHullParts.push(gunwale);
  }
  const sternTransom = new THREE.BoxGeometry(1.56, 0.28, 0.1);
  sternTransom.translate(0, 0.52, -2.18);
  boatHullParts.push(sternTransom);
  const bowCone = new THREE.ConeGeometry(0.96, 1.52, 4);
  bowCone.rotateY(Math.PI * 0.25);
  bowCone.rotateX(Math.PI * 0.5);
  bowCone.scale(1.0, 0.44, 1.0);
  bowCone.translate(0, 0.36, 2.86);
  boatHullParts.push(bowCone);
  // Cargo boxes stowed neatly fore & aft of the arched canopy
  const cargo1 = new THREE.BoxGeometry(0.68, 0.42, 0.68);
  cargo1.rotateY(0.12);
  cargo1.translate(-0.18, 0.64, 1.38);
  boatHullParts.push(cargo1);
  const cargo2 = new THREE.BoxGeometry(0.62, 0.36, 0.58);
  cargo2.rotateY(-0.22);
  cargo2.translate(0.16, 0.62, -1.52);
  boatHullParts.push(cargo2);
  const sharedBoatHullGeo = mergeNormalized(boatHullParts)!;

  // Dark iron/bamboo canopy structural ribs, bow lantern pole & moored cargo barrels
  const boatTrimParts: THREE.BufferGeometry[] = [];
  for (const hz of [-1.1, -0.38, 0.35, 1.08]) {
    const hoop = new THREE.TorusGeometry(0.84, 0.035, 5, 12, Math.PI);
    hoop.translate(0, 0.62, hz);
    boatTrimParts.push(hoop);
  }
  const bowPost = new THREE.CylinderGeometry(0.045, 0.055, 0.72, 6);
  bowPost.translate(0, 0.74, 2.52);
  boatTrimParts.push(bowPost);
  const lanPole = new THREE.CylinderGeometry(0.025, 0.028, 1.12, 5);
  lanPole.rotateX(0.24);
  lanPole.translate(0, 1.02, 2.28);
  boatTrimParts.push(lanPole);
  const barrel = new THREE.CylinderGeometry(0.22, 0.24, 0.54, 8);
  barrel.translate(-0.28, 0.7, -1.58);
  boatTrimParts.push(barrel);
  const sharedBoatTrimGeo = mergeNormalized(boatTrimParts)!;

  const sharedBoatCanopyGeo = new THREE.CylinderGeometry(0.84, 0.84, 2.28, 10, 1, true, 0, Math.PI);
  sharedBoatCanopyGeo.rotateZ(Math.PI * 0.5);
  sharedBoatCanopyGeo.rotateY(Math.PI * 0.5);
  sharedBoatCanopyGeo.translate(0, 0.62, -0.02);

  const sharedBoatLanternGeo = new THREE.CylinderGeometry(0.14, 0.13, 0.34, 8);
  sharedBoatLanternGeo.translate(0, 1.32, 2.48);

  const sharedBoatWakeGeo = new THREE.PlaneGeometry(2.35, 5.1);
  sharedBoatWakeGeo.rotateX(-Math.PI * 0.5);
  sharedBoatWakeGeo.rotateY(Math.PI);
  sharedBoatWakeGeo.translate(0, 0.08, -4.35);

  disposableGeos.push(
    sharedBoatHullGeo,
    sharedBoatTrimGeo,
    sharedBoatCanopyGeo,
    sharedBoatLanternGeo,
    sharedBoatWakeGeo,
  );

  const canalBoatRigs: Array<{
    root: THREE.Group;
    route: (typeof AME_CANAL_BOAT_ROUTES)[number];
  }> = [];

  for (const route of AME_CANAL_BOAT_ROUTES) {
    const canMat = new THREE.MeshStandardMaterial({
      color: route.canopyHex,
      map: tarpTex.map,
      bumpMap: tarpTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.78,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    disposableMats.push(canMat);
    opaqueMaterials.push(canMat);

    const boatRoot = new THREE.Group();
    boatRoot.userData.isStageProp = true;
    boatRoot.add(
      new THREE.Mesh(sharedBoatHullGeo, boatHullMat),
      new THREE.Mesh(sharedBoatTrimGeo, boatTrimMat),
      new THREE.Mesh(sharedBoatCanopyGeo, canMat),
      new THREE.Mesh(sharedBoatLanternGeo, boatLanternMat),
      new THREE.Mesh(sharedBoatWakeGeo, boatWakeMat),
    );
    group.add(boatRoot);
    canalBoatRigs.push({ root: boatRoot, route });
  }

  // =========================================================================
  // 7. POLISHED CROOKEDLY PARKED 3-WHEEL DELIVERY TRUCKS (NO GHOST DRIVERS!)
  // =========================================================================
  const truckBodyTex = makeTruckBodyTexture();
  const windshieldTex = makeWindshieldGlassTexture();
  const contactShadowTex = makeContactShadowTexture();
  const headlightPoolTex = makeHeadlightPoolTexture();
  disposableTexs.push(truckBodyTex, windshieldTex, contactShadowTex, headlightPoolTex);

  const vehWheelMat = new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.86, metalness: 0.12 });
  const vehRimMat = new THREE.MeshStandardMaterial({ color: 0x7b8894, roughness: 0.36, metalness: 0.78 });
  const vehTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ironTex,
    roughness: 0.44,
    metalness: 0.62,
  });
  const vehGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: windshieldTex,
    roughness: 0.14,
    metalness: 0.65,
  });
  const vehCargoMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: timberTex.map,
    bumpMap: timberTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.8,
    metalness: 0.06,
  });
  const vehHeadlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: 0xffcf70,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.05,
  });
  const vehTailMat = new THREE.MeshStandardMaterial({
    color: 0xff4040,
    emissive: 0xff1e2d,
    emissiveIntensity: 1.55,
    roughness: 0.2,
    metalness: 0.05,
  });
  const vehLightPoolMat = new THREE.MeshBasicMaterial({
    map: headlightPoolTex,
    color: 0xffd080,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const vehShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  disposableMats.push(
    vehWheelMat,
    vehRimMat,
    vehTrimMat,
    vehGlassMat,
    vehCargoMat,
    vehHeadlightMat,
    vehTailMat,
    vehLightPoolMat,
    vehShadowMat,
  );
  opaqueMaterials.push(vehWheelMat, vehRimMat, vehTrimMat, vehGlassMat, vehCargoMat);
  emissiveMaterials.push({ mat: vehHeadlightMat, baseIntensity: 0.95 }, { mat: vehTailMat, baseIntensity: 1.55 });

  // Painted metal cab, nose, wheel fenders & open-back cargo bed walls
  const vehCabParts: THREE.BufferGeometry[] = [];
  const chassis = new THREE.BoxGeometry(1.46, 0.22, 3.24);
  chassis.translate(0, 0.46, 0);
  vehCabParts.push(chassis);
  const nose = new THREE.BoxGeometry(1.36, 0.54, 0.58);
  nose.translate(0, 0.86, 1.24);
  vehCabParts.push(nose);
  const frontFender = new THREE.CylinderGeometry(0.36, 0.36, 0.34, 8, 1, false, 0, Math.PI);
  frontFender.rotateZ(Math.PI * 0.5);
  frontFender.translate(0, 0.38, 1.26);
  vehCabParts.push(frontFender);
  const cabBody = new THREE.BoxGeometry(1.42, 0.68, 1.12);
  cabBody.translate(0, 0.94, 0.86);
  vehCabParts.push(cabBody);
  const cabUpper = new THREE.BoxGeometry(1.32, 0.56, 0.94);
  cabUpper.translate(0, 1.54, 0.78);
  vehCabParts.push(cabUpper);
  const cabVisor = new THREE.BoxGeometry(1.38, 0.08, 1.08);
  cabVisor.translate(0, 1.83, 0.85);
  vehCabParts.push(cabVisor);
  const bedFloor = new THREE.BoxGeometry(1.56, 0.14, 1.98);
  bedFloor.translate(0, 0.64, -0.72);
  vehCabParts.push(bedFloor);
  for (const sx of [-0.74, 0.74]) {
    const sideWall = new THREE.BoxGeometry(0.08, 0.54, 1.98);
    sideWall.translate(sx, 0.95, -0.72);
    vehCabParts.push(sideWall);
  }
  const tailgate = new THREE.BoxGeometry(1.56, 0.44, 0.08);
  tailgate.translate(0, 0.89, -1.68);
  vehCabParts.push(tailgate);
  const sharedVehBodyGeo = mergeNormalized(vehCabParts)!;

  // Dark forged iron trim: bumpers, grille slats, tarp structural hoop ribs, mudflaps, wipers, mirrors, exhaust
  const trimParts: THREE.BufferGeometry[] = [];
  const fBumper = new THREE.BoxGeometry(1.52, 0.12, 0.14);
  fBumper.translate(0, 0.44, 1.62);
  trimParts.push(fBumper);
  const rBumper = new THREE.BoxGeometry(1.54, 0.12, 0.12);
  rBumper.translate(0, 0.44, -1.72);
  trimParts.push(rBumper);
  // Slotted front radiator grille + license plate backplate
  const grilleFrame = new THREE.BoxGeometry(0.64, 0.34, 0.05);
  grilleFrame.translate(0, 0.82, 1.55);
  trimParts.push(grilleFrame);
  for (const sy of [0.72, 0.79, 0.86, 0.93]) {
    const slat = new THREE.BoxGeometry(0.56, 0.024, 0.08);
    slat.translate(0, sy, 1.56);
    trimParts.push(slat);
  }
  // Windshield wipers + side mirror stalks + mirror housings
  for (const wx of [-0.24, 0.24]) {
    const wiper = new THREE.BoxGeometry(0.26, 0.022, 0.02);
    wiper.rotateZ(0.28);
    wiper.translate(wx, 1.38, 1.32);
    trimParts.push(wiper);
  }
  for (const mx of [-0.82, 0.82]) {
    const stalk = new THREE.BoxGeometry(0.14, 0.03, 0.03);
    stalk.translate(mx * 0.9, 1.44, 1.2);
    trimParts.push(stalk);
    const mirror = new THREE.BoxGeometry(0.11, 0.2, 0.05);
    mirror.translate(mx, 1.48, 1.2);
    trimParts.push(mirror);
  }
  for (const hx of [-0.48, 0.48]) {
    const bezel = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 8);
    bezel.rotateX(Math.PI * 0.5);
    bezel.translate(hx, 0.86, 1.56);
    trimParts.push(bezel);
  }
  // Exterior iron rib hoops arching over the canvas cargo tarp + rear mudflaps + exhaust pipe
  for (const hz of [-1.62, -1.04, -0.44, 0.16]) {
    const hoop = new THREE.TorusGeometry(0.77, 0.028, 5, 12, Math.PI);
    hoop.translate(0, 1.18, hz);
    trimParts.push(hoop);
  }
  for (const fx of [-0.74, 0.74]) {
    const mudflap = new THREE.BoxGeometry(0.24, 0.28, 0.03);
    mudflap.translate(fx, 0.28, -1.32);
    trimParts.push(mudflap);
  }
  const exhaust = new THREE.CylinderGeometry(0.035, 0.035, 0.52, 6);
  exhaust.rotateX(Math.PI * 0.5);
  exhaust.translate(-0.46, 0.36, -1.55);
  trimParts.push(exhaust);
  const sharedVehTrimGeo = mergeNormalized(trimParts)!;

  // Tinted rain-streaked glass windshield + side cab door windows
  const glassParts: THREE.BufferGeometry[] = [];
  const windshield = new THREE.BoxGeometry(1.18, 0.42, 0.06);
  windshield.rotateX(-0.16);
  windshield.translate(0, 1.54, 1.26);
  glassParts.push(windshield);
  for (const gx of [-0.67, 0.67]) {
    const sideWin = new THREE.BoxGeometry(0.05, 0.38, 0.68);
    sideWin.translate(gx, 1.54, 0.78);
    glassParts.push(sideWin);
  }
  const sharedVehGlassGeo = mergeNormalized(glassParts)!;

  // Open-ended waterproof ribbed canvas canopy so interior stacked delivery crates peek out the rear!
  const sharedVehTarpGeo = new THREE.CylinderGeometry(0.755, 0.77, 1.88, 10, 1, true, 0, Math.PI);
  sharedVehTarpGeo.rotateZ(Math.PI * 0.5);
  sharedVehTarpGeo.rotateY(Math.PI * 0.5);
  sharedVehTarpGeo.translate(0, 1.18, -0.72);

  // Stacked timber delivery crates visibly tucked inside the rear bed under the tarp
  const cargoParts: THREE.BufferGeometry[] = [];
  const cBox1 = new THREE.BoxGeometry(0.62, 0.46, 0.56);
  cBox1.translate(-0.28, 0.94, -1.16);
  cargoParts.push(cBox1);
  const cBox2 = new THREE.BoxGeometry(0.56, 0.42, 0.52);
  cBox2.rotateY(0.18);
  cBox2.translate(0.32, 0.92, -1.1);
  cargoParts.push(cBox2);
  const cBox3 = new THREE.BoxGeometry(0.54, 0.38, 0.48);
  cBox3.rotateY(-0.14);
  cBox3.translate(-0.16, 1.34, -1.04);
  cargoParts.push(cBox3);
  const sharedVehCargoGeo = mergeNormalized(cargoParts)!;

  // Rubber tires + metallic recessed steel wheel rims/hubcaps + license plates
  const wheelParts: THREE.BufferGeometry[] = [];
  const rimParts: THREE.BufferGeometry[] = [];
  for (const [wx, wz] of [[0, 1.24], [-0.76, -0.95], [0.76, -0.95]] as const) {
    const w = new THREE.CylinderGeometry(0.31, 0.31, 0.21, 12);
    w.rotateZ(Math.PI * 0.5);
    w.translate(wx, 0.31, wz);
    wheelParts.push(w);
    const rim = new THREE.CylinderGeometry(0.17, 0.17, 0.23, 10);
    rim.rotateZ(Math.PI * 0.5);
    rim.translate(wx, 0.31, wz);
    rimParts.push(rim);
  }
  const fPlate = new THREE.BoxGeometry(0.36, 0.14, 0.03);
  fPlate.translate(0, 0.56, 1.59);
  rimParts.push(fPlate);
  const rPlate = new THREE.BoxGeometry(0.36, 0.14, 0.03);
  rPlate.translate(0, 0.58, -1.73);
  rimParts.push(rPlate);
  const sharedVehWheelGeo = mergeNormalized(wheelParts)!;
  const sharedVehRimGeo = mergeNormalized(rimParts)!;

  const hlParts: THREE.BufferGeometry[] = [];
  for (const hx of [-0.48, 0.48]) {
    const h = new THREE.CylinderGeometry(0.085, 0.085, 0.06, 8);
    h.rotateX(Math.PI * 0.5);
    h.translate(hx, 0.86, 1.6);
    hlParts.push(h);
  }
  const sharedVehHeadlightGeo = mergeNormalized(hlParts)!;

  const tlParts: THREE.BufferGeometry[] = [];
  for (const tx of [-0.56, 0.56]) {
    const t = new THREE.BoxGeometry(0.16, 0.09, 0.06);
    t.translate(tx, 0.66, -1.72);
    tlParts.push(t);
  }
  const sharedVehTailGeo = mergeNormalized(tlParts)!;

  const sharedHeadlightPoolGeo = new THREE.PlaneGeometry(2.4, 3.6);
  sharedHeadlightPoolGeo.rotateX(-Math.PI * 0.5);
  sharedHeadlightPoolGeo.translate(0, 0.04, 3.2);

  const sharedContactShadowGeo = new THREE.PlaneGeometry(2.35, 4.15);
  sharedContactShadowGeo.rotateX(-Math.PI * 0.5);
  sharedContactShadowGeo.translate(0, 0.025, -0.05);

  disposableGeos.push(
    sharedVehBodyGeo,
    sharedVehTrimGeo,
    sharedVehGlassGeo,
    sharedVehTarpGeo,
    sharedVehCargoGeo,
    sharedVehWheelGeo,
    sharedVehRimGeo,
    sharedVehHeadlightGeo,
    sharedVehTailGeo,
    sharedHeadlightPoolGeo,
    sharedContactShadowGeo,
  );

  for (const trk of AME_PARKED_DELIVERY_TRUCKS) {
    const tMat = new THREE.MeshStandardMaterial({
      color: trk.bodyHex,
      map: truckBodyTex,
      roughness: 0.46,
      metalness: 0.42,
    });
    const pMat = new THREE.MeshStandardMaterial({
      color: trk.tarpHex,
      map: tarpTex.map,
      bumpMap: tarpTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.84,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    disposableMats.push(tMat, pMat);
    opaqueMaterials.push(tMat, pMat);

    const vRoot = new THREE.Group();
    vRoot.position.set(trk.x, groundAt(trk.x, trk.z), trk.z);
    vRoot.rotation.y = trk.rotY;
    vRoot.userData.isStageProp = true;
    vRoot.add(
      new THREE.Mesh(sharedVehBodyGeo, tMat),
      new THREE.Mesh(sharedVehTrimGeo, vehTrimMat),
      new THREE.Mesh(sharedVehGlassGeo, vehGlassMat),
      new THREE.Mesh(sharedVehTarpGeo, pMat),
      new THREE.Mesh(sharedVehCargoGeo, vehCargoMat),
      new THREE.Mesh(sharedVehWheelGeo, vehWheelMat),
      new THREE.Mesh(sharedVehRimGeo, vehRimMat),
      new THREE.Mesh(sharedVehHeadlightGeo, vehHeadlightMat),
      new THREE.Mesh(sharedVehTailGeo, vehTailMat),
      new THREE.Mesh(sharedHeadlightPoolGeo, vehLightPoolMat),
      new THREE.Mesh(sharedContactShadowGeo, vehShadowMat),
    );
    group.add(vRoot);
  }

  // =========================================================================
  // 8. THICK BILLOWING GROUND-LEVEL STREET, MANHOLE & RAMEN STEAM PLUMES
  // =========================================================================
  const puffsPerVent = 10;
  const totalSteamPuffs = AME_STREET_STEAM_VENTS.length * puffsPerVent;
  const steamData = new Float32Array(totalSteamPuffs * 5);
  const steamPositions = new Float32Array(totalSteamPuffs * 3);
  const steamColors = new Float32Array(totalSteamPuffs * 3);

  for (let v = 0; v < AME_STREET_STEAM_VENTS.length; v++) {
    const vent = AME_STREET_STEAM_VENTS[v];
    const baseY = groundAt(vent.x, vent.z) + vent.heightOffset;
    for (let p = 0; p < puffsPerVent; p++) {
      const idx = v * puffsPerVent + p;
      const hash1 = Math.abs(Math.sin(v * 31.7 + p * 17.3));
      const hash2 = Math.abs(Math.cos(v * 19.1 + p * 43.7));
      steamData[idx * 5 + 0] = vent.x + (hash1 - 0.5) * 0.72;
      steamData[idx * 5 + 1] = baseY;
      steamData[idx * 5 + 2] = vent.z + (hash2 - 0.5) * 0.72;
      steamData[idx * 5 + 3] = (p / puffsPerVent + hash1 * 0.1) % 1;
      steamData[idx * 5 + 4] = vent.intensity;

      steamPositions[idx * 3 + 0] = steamData[idx * 5 + 0];
      steamPositions[idx * 3 + 1] = baseY;
      steamPositions[idx * 3 + 2] = steamData[idx * 5 + 2];

      if (vent.warm) {
        steamColors[idx * 3 + 0] = 0.96;
        steamColors[idx * 3 + 1] = 0.89;
        steamColors[idx * 3 + 2] = 0.82;
      } else {
        steamColors[idx * 3 + 0] = 0.82;
        steamColors[idx * 3 + 1] = 0.89;
        steamColors[idx * 3 + 2] = 0.96;
      }
    }
  }

  const streetSteamTex = makeStreetSteamPuffTexture();
  disposableTexs.push(streetSteamTex);
  const streetSteamGeo = new THREE.BufferGeometry();
  streetSteamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
  streetSteamGeo.setAttribute('color', new THREE.BufferAttribute(steamColors, 3));
  const streetSteamMat = new THREE.PointsMaterial({
    map: streetSteamTex,
    vertexColors: true,
    size: 4.5,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  disposableGeos.push(streetSteamGeo);
  disposableMats.push(streetSteamMat);
  const streetSteamPoints = new THREE.Points(streetSteamGeo, streetSteamMat);
  streetSteamPoints.frustumCulled = false;
  streetSteamPoints.userData.isStageProp = true;
  group.add(streetSteamPoints);

  // =========================================================================
  // 9. SPARKLING ANIMATED EAVE, AWNING & OVERHEAD PIPE WATER-DRIP CURTAINS
  // =========================================================================
  const dripCount = dripAnchors.length;
  const dripPositions = new Float32Array(dripCount * 2 * 3);
  const dripGeo = new THREE.BufferGeometry();
  dripGeo.setAttribute('position', new THREE.BufferAttribute(dripPositions, 3));
  const dripMat = new THREE.LineBasicMaterial({
    color: 0xdcf0ff,
    transparent: true,
    opacity: 0.74,
    depthWrite: false,
  });
  disposableGeos.push(dripGeo);
  disposableMats.push(dripMat);
  const dripLines = new THREE.LineSegments(dripGeo, dripMat);
  dripLines.frustumCulled = false;
  dripLines.userData.isStageProp = true;
  group.add(dripLines);

  // Pre-allocated scratch math objects (ZERO per-frame GC allocations!)
  const _m = new THREE.Matrix4();
  const _p = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _s = new THREE.Vector3();
  const _e = new THREE.Euler();

  const updateLaundryBatch = (
    mesh: THREE.InstancedMesh,
    items: LaundryItem[],
    elapsedSec: number,
  ) => {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const swingX = 0.14 + Math.sin(elapsedSec * 2.3 + item.phase) * 0.18;
      const swingZ = Math.cos(elapsedSec * 1.8 + item.phase * 1.3) * 0.07;
      _p.set(item.x, item.y, item.z);
      _e.set(swingX, item.rotY, swingZ, 'YXZ');
      _q.setFromEuler(_e);
      _s.set(item.width, item.height, 1);
      _m.compose(_p, _q, _s);
      mesh.setMatrixAt(i, _m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    group,
    opaqueMaterials,
    emissiveMaterials,
    update(elapsedSec: number, cameraPos: THREE.Vector3) {
      // 1. Gently bob & drift 8 unmanned lantern-lit canal cargo sampans
      const waterY = terrain.waterLevel;
      for (let i = 0; i < canalBoatRigs.length; i++) {
        const { root, route } = canalBoatRigs[i];
        const dx = route.x1 - route.x0;
        const dz = route.z1 - route.z0;
        const dist = Math.max(1, Math.hypot(dx, dz));
        const t = (((elapsedSec * route.speedMps) / dist + route.phase) % 1 + 1) % 1;
        const bx = route.x0 + dx * t;
        const bz = route.z0 + dz * t;
        const bobY = Math.sin(elapsedSec * 2.2 + i * 1.4) * 0.055;
        root.position.set(bx, waterY + 0.04 + bobY, bz);
        root.rotation.set(
          Math.sin(elapsedSec * 1.7 + i) * 0.025,
          Math.atan2(dx, dz),
          Math.cos(elapsedSec * 2.0 + i * 1.1) * 0.038,
        );
      }

      // 2. Sway hanging shirts, trousers/towels & storefront noren curtains in rain breeze
      updateLaundryBatch(shirtMesh, shirtItems, elapsedSec);
      updateLaundryBatch(pantsMesh, pantsItems, elapsedSec);

      for (let i = 0; i < norenRigList.length; i++) {
        const nr = norenRigList[i];
        nr.mesh.rotation.x = nr.baseRotX + Math.sin(elapsedSec * 2.7 + nr.phase) * 0.12;
      }

      // 3. Update billowing street & ramen steam plumes
      const steamAttr = streetSteamGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < totalSteamPuffs; i++) {
        const bx = steamData[i * 5 + 0];
        const by = steamData[i * 5 + 1];
        const bz = steamData[i * 5 + 2];
        const phase = steamData[i * 5 + 3];
        const intensity = steamData[i * 5 + 4];
        const t = (phase + elapsedSec * 0.24) % 1;
        const rise = t * 5.2 * intensity;
        const curlX = Math.sin(elapsedSec * 1.2 + i * 0.7) * 0.48 * t - 0.55 * t;
        const curlZ = Math.cos(elapsedSec * 0.95 + i * 0.9) * 0.42 * t;
        steamAttr.setXYZ(i, bx + curlX, by + rise, bz + curlZ);
      }
      steamAttr.needsUpdate = true;

      // 4. Update sparkling animated eave, awning & pipe water-drip curtains
      const showDrips = cameraPos.y < 42;
      dripLines.visible = showDrips;
      if (showDrips) {
        const dripAttr = dripGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < dripCount; i++) {
          const d = dripAnchors[i];
          const fallSpan = Math.max(0.5, d.topY - d.bottomY);
          const cycle = (elapsedSec * d.speed + d.phase) % 1;
          const dropT = Math.pow(cycle, 1.45);
          const headY = d.topY - dropT * fallSpan;
          const tailY = Math.min(d.topY, headY + 0.34 + dropT * 0.38);
          dripAttr.setXYZ(i * 2, d.x, headY, d.z);
          dripAttr.setXYZ(i * 2 + 1, d.x - 0.03, tailY, d.z);
        }
        dripAttr.needsUpdate = true;
      }
    },
    setDuskBlend(duskBlend: number) {
      const b = Math.max(0, Math.min(1, duskBlend));
      streetSteamMat.opacity = 0.46 + 0.14 * b;
      dripMat.opacity = 0.56 + 0.16 * b;
      vehLightPoolMat.opacity = 0.22 + 0.2 * b;
    },
    dispose() {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}
