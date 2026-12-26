import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AME_CITY_BOUNDS } from './hiddenRainWorld';
import type { OpenWorldTerrain } from './openWorldModel';
import { sampleAmegakureWalkSurfaceY } from './ameWalkPhysics';

export interface AmegakureAtmosphereHandle {
  group: THREE.Group;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  opaqueMaterials: THREE.MeshStandardMaterial[];
  update(elapsedSec: number, cameraPos: THREE.Vector3, terrain?: OpenWorldTerrain): void;
  setSkyBlend(
    duskBlend: number,
    rainColorRgb: { r: number; g: number; b: number },
    skyTintRgb?: { r: number; g: number; b: number },
  ): void;
  dispose(): void;
}

/**
 * High-resolution layered anime storm sky texture:
 * - Day: brooding slate-steel cloud ceiling with silver-grey horizon haze (Refs 1, 2, 6)
 * - Dusk: signature Amegakure royal purple-violet clouds with pale lavender-lilac horizon break & crepuscular shafts (Ref 5)
 * NOTE: SphereGeometry uses flipY=true so canvasY/512 = 0.50 sits right on the globe equator (Y = 40m).
 * Visible sky above the cityscape horizon spans stop 0.14..0.51; stop > 0.54 lies below terrain.
 */
function makeStormSkyTexture(mode: 'day' | 'dusk'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    if (mode === 'day') {
      grad.addColorStop(0.0, '#131a24');
      grad.addColorStop(0.18, '#202b3a');
      grad.addColorStop(0.35, '#344254');
      grad.addColorStop(0.45, '#556478');
      grad.addColorStop(0.51, '#798899');
      grad.addColorStop(0.58, '#4a586b');
      grad.addColorStop(1.0, '#1a222d');
    } else {
      // Iconic Amegakure violet twilight (Ref 5: deep indigo-violet zenith -> vivid royal purple clouds -> glowing lilac horizon break right at equator!)
      grad.addColorStop(0.0, '#120b28');
      grad.addColorStop(0.16, '#271754');
      grad.addColorStop(0.32, '#4f3088');
      grad.addColorStop(0.42, '#7b55b8');
      grad.addColorStop(0.485, '#c7b0ef');
      grad.addColorStop(0.515, '#e2d2fb');
      grad.addColorStop(0.57, '#5a3f90');
      grad.addColorStop(0.74, '#271d48');
      grad.addColorStop(1.0, '#120e24');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Sweeping anime storm cloud decks positioned strictly across visible sky hemisphere (y = 24..252)
    let seed = mode === 'day' ? 1337 : 4242;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 135; i++) {
      const cx = rand() * 1024;
      const cy = 22 + rand() * 228;
      const rx = 58 + rand() * 175;
      const ry = 10 + rand() * 30;
      const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      if (mode === 'day') {
        const bright = i % 3 === 0 ? 'rgba(166, 180, 198, 0.25)' : 'rgba(14, 19, 28, 0.42)';
        cloudGrad.addColorStop(0, bright);
        cloudGrad.addColorStop(1, 'rgba(28, 36, 48, 0)');
      } else {
        const bright =
          i % 4 === 0
            ? 'rgba(232, 212, 255, 0.34)'
            : i % 2 === 0
              ? 'rgba(138, 96, 204, 0.28)'
              : 'rgba(18, 11, 44, 0.46)';
        cloudGrad.addColorStop(0, bright);
        cloudGrad.addColorStop(1, 'rgba(34, 20, 68, 0)');
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Clean smooth cloud decks with zero low-alpha Canvas2D Bayer dithering artifacts
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Weathered anime kanji rooftop signboards & Frog Cottage ("フロッグ") signage texture atlas (Refs 4, 5, 7)
 */
function makeKanjiSignTexture(text: string, bgHex: string, fgHex: string, borderHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 118, 54);
    ctx.fillStyle = fgHex;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Vertical hanging anime kanji skyscraper billboard texture (Ref 4: "死神", "幻想", "花咲悲", "隠", "世界")
 */
function makeVerticalKanjiSignTexture(
  chars: string[],
  bgHex: string,
  fgHex: string,
  borderHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 64, 192);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 56, 184);
    ctx.fillStyle = fgHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const count = chars.length;
    const fontSize = count >= 3 ? 34 : 42;
    ctx.font = `bold ${fontSize}px sans-serif`;
    const step = 160 / count;
    for (let i = 0; i < count; i++) {
      ctx.fillText(chars[i], 32, 18 + step * (i + 0.5));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Weathered steel Amegakure Eye / Four-Slash Rain Crest Plaque (Ref 04 facade motif).
 */
function makeEyeCrestSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4a5562';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#202630';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 120, 120);
    // Stylized geometric eye + 4 vertical Amegakure rain slashes
    ctx.strokeStyle = '#c8d6e4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(18, 56);
    ctx.quadraticCurveTo(64, 24, 110, 56);
    ctx.quadraticCurveTo(64, 88, 18, 56);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 56, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1b2129';
    for (const sx of [38, 55, 73, 90]) {
      ctx.fillRect(sx - 2, 84, 5, 24);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Weathered industrial ochre/olive & charcoal diagonal hazard-striped rain-drip awning texture (Ref 04 right facade).
 */
function makeHazardStripedAwningTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#6c6345';
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = '#262b32';
    for (let x = -64; x < 160; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 14, 0);
      ctx.lineTo(x - 10, 64);
      ctx.lineTo(x - 24, 64);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(20, 26, 34, 0.32)';
    ctx.fillRect(0, 0, 128, 8);
    ctx.fillRect(0, 56, 128, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeAmegakureConcreteWallTexture(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  let seed = 8821;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (cCtx && bCtx) {
    // Base wet slate-concrete masonry
    cCtx.fillStyle = '#384350';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#888888';
    bCtx.fillRect(0, 0, size, size);

    // 4 courses of heavy ashlar concrete blocks (3.2m world tile -> 0.8m per course)
    const rows = 4;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 3;
      const colW = size / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset;
        const by = r * rowH;
        const shade = Math.floor((rand() - 0.5) * 18);
        const rr = Math.max(36, Math.min(82, 58 + shade));
        const gg = Math.max(44, Math.min(94, 69 + shade));
        const bb = Math.max(54, Math.min(108, 82 + shade));
        cCtx.fillStyle = `rgb(${rr},${gg},${bb})`;
        cCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

        const bVal = Math.max(105, Math.min(185, 146 + shade * 2));
        bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
        bCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

        // Top chamfer highlight & bottom shadow bevel on each block
        cCtx.fillStyle = 'rgba(130, 150, 174, 0.14)';
        cCtx.fillRect(bx + 2, by + 2, colW - 4, 3);
        cCtx.fillStyle = 'rgba(14, 19, 26, 0.24)';
        cCtx.fillRect(bx + 2, by + rowH - 5, colW - 4, 3);

        // Formwork tie-rod holes on concrete blocks
        cCtx.fillStyle = 'rgba(20, 26, 34, 0.45)';
        cCtx.fillRect(bx + colW * 0.25, by + rowH * 0.48, 3, 3);
        cCtx.fillRect(bx + colW * 0.75, by + rowH * 0.48, 3, 3);
      }
      // Deep horizontal mortar joint
      cCtx.fillStyle = '#1b222c';
      cCtx.fillRect(0, r * rowH, size, 3);
      bCtx.fillStyle = '#242424';
      bCtx.fillRect(0, r * rowH, size, 3);
    }

    // Vertical mortar joints
    for (let r = 0; r < rows; r++) {
      const cols = 3;
      const colW = size / cols;
      const offset = (r % 2) * (colW * 0.5);
      for (let c = 0; c <= cols; c++) {
        const vx = Math.floor((c * colW + offset) % size);
        cCtx.fillStyle = '#1e2630';
        cCtx.fillRect(vx, r * rowH, 3, rowH);
        bCtx.fillStyle = '#2c2c2c';
        bCtx.fillRect(vx, r * rowH, 3, rowH);
      }
    }

    // Fine pitted stone grain & damp moss-slate mineral mottling
    for (let i = 0; i < 650; i++) {
      const px = rand() * size;
      const py = rand() * size;
      const ps = 1 + rand() * 2.5;
      const dark = rand() > 0.45;
      cCtx.fillStyle = dark ? 'rgba(16, 22, 30, 0.22)' : 'rgba(116, 134, 152, 0.12)';
      cCtx.fillRect(px, py, ps, ps);
      bCtx.fillStyle = dark ? 'rgba(55, 55, 55, 0.35)' : 'rgba(205, 205, 205, 0.25)';
      bCtx.fillRect(px, py, ps, ps);
    }

    // Vertical rain runoff grime & subtle damp green-slate streaks
    for (let i = 0; i < 42; i++) {
      const sx = rand() * size;
      const sw = 2 + rand() * 8;
      const sh = 35 + rand() * 140;
      const sy = rand() * (size - sh);
      const isMoss = rand() < 0.32;
      cCtx.fillStyle = isMoss ? 'rgba(34, 58, 52, 0.18)' : 'rgba(14, 19, 26, 0.22)';
      cCtx.fillRect(sx, sy, sw, sh);
    }
  }

  const color = new THREE.CanvasTexture(cCanvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return { color, bump };
}

function makeAmegakureIndustrialSteelTexture(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  let seed = 4419;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#3c4856';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // 2x2 riveted structural iron plates
    const half = size / 2;
    for (let py = 0; py < 2; py++) {
      for (let px = 0; px < 2; px++) {
        const ox = px * half;
        const oy = py * half;
        const delta = Math.floor((rand() - 0.5) * 14);
        cCtx.fillStyle = `rgb(${58 + delta},${70 + delta},${84 + delta})`;
        cCtx.fillRect(ox + 2, oy + 2, half - 4, half - 4);
        bCtx.fillStyle = `rgb(${132 + delta},${132 + delta},${132 + delta})`;
        bCtx.fillRect(ox + 2, oy + 2, half - 4, half - 4);

        // Panel weld seams
        cCtx.strokeStyle = '#1c232c';
        cCtx.lineWidth = 3;
        cCtx.strokeRect(ox + 1.5, oy + 1.5, half - 3, half - 3);
        bCtx.strokeStyle = '#303030';
        bCtx.lineWidth = 3;
        bCtx.strokeRect(ox + 1.5, oy + 1.5, half - 3, half - 3);

        // Rivets along plate perimeter
        for (let r = 12; r < half - 8; r += 20) {
          for (const [rx, ry] of [
            [ox + r, oy + 8],
            [ox + r, oy + half - 8],
            [ox + 8, oy + r],
            [ox + half - 8, oy + r],
          ]) {
            cCtx.fillStyle = '#5a6a7c';
            cCtx.fillRect(rx - 1, ry - 1, 3, 3);
            bCtx.fillStyle = '#d8d8d8';
            bCtx.fillRect(rx - 1, ry - 1, 3, 3);
          }
        }
      }
    }

    // Brushed streaks + subtle rain-rust stains
    for (let i = 0; i < 120; i++) {
      const sx = rand() * size;
      const sy = rand() * size;
      cCtx.fillStyle = rand() < 0.25 ? 'rgba(92, 58, 42, 0.20)' : 'rgba(20, 26, 34, 0.16)';
      cCtx.fillRect(sx, sy, 1 + rand() * 3, 12 + rand() * 44);
    }
  }

  const color = new THREE.CanvasTexture(cCanvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = THREE.RepeatWrapping;
  color.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return { color, bump };
}

function makeAmegakurePipeTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c7874';
    ctx.fillRect(0, 0, size, size);
    // Subtle flange bands & oxidized verdigris streaks
    for (let y = 0; y < size; y += 32) {
      ctx.fillStyle = 'rgba(28, 42, 42, 0.35)';
      ctx.fillRect(0, y, size, 3);
      ctx.fillStyle = 'rgba(136, 174, 166, 0.22)';
      ctx.fillRect(0, y + 3, size, 2);
    }
    for (let x = 0; x < size; x += 9) {
      ctx.fillStyle = x % 18 === 0 ? 'rgba(34, 52, 50, 0.18)' : 'rgba(132, 168, 160, 0.12)';
      ctx.fillRect(x, 0, 3, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function mergeNormalized(
  geos: THREE.BufferGeometry[],
  worldTileSize?: number,
): THREE.BufferGeometry | null {
  if (geos.length === 0) return null;
  const normalized: THREE.BufferGeometry[] = [];
  for (const raw of geos) {
    const g = raw.index ? raw.toNonIndexed() : raw.clone();
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const pos = g.getAttribute('position');
    const norm = g.getAttribute('normal');
    if (worldTileSize && pos && norm) {
      const invTile = 1 / worldTileSize;
      const uvs = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        const nz = Math.abs(norm.getZ(i));
        if (ny > 0.72) {
          uvs[i * 2] = x * invTile;
          uvs[i * 2 + 1] = z * invTile;
        } else if (nx > nz) {
          uvs[i * 2] = z * invTile;
          uvs[i * 2 + 1] = y * invTile;
        } else {
          uvs[i * 2] = x * invTile;
          uvs[i * 2 + 1] = y * invTile;
        }
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    } else if (!g.getAttribute('uv') && pos) {
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2));
    }
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') {
        g.deleteAttribute(key);
      }
    }
    normalized.push(g);
  }
  const merged = mergeGeometries(normalized, false);
  normalized.forEach((g) => g.dispose());
  return merged;
}

function pushBox(
  list: THREE.BufferGeometry[],
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotY !== 0) g.rotateY(rotY);
  g.translate(x, y, z);
  list.push(g);
}

function pushCylinder(
  list: THREE.BufferGeometry[],
  rTop: number,
  rBot: number,
  h: number,
  segs: number,
  x: number,
  y: number,
  z: number,
  rotX = 0,
  rotZ = 0,
  rotY = 0,
): void {
  const raw = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  const g = segs <= 4 ? raw.toNonIndexed() : raw;
  if (segs <= 4) {
    raw.dispose();
    g.computeVertexNormals();
  }
  if (rotY !== 0) g.rotateY(rotY);
  if (rotX !== 0) g.rotateX(rotX);
  if (rotZ !== 0) g.rotateZ(rotZ);
  g.translate(x, y, z);
  list.push(g);
}

function pushBeaconBulb(
  list: THREE.BufferGeometry[],
  radius: number,
  x: number,
  y: number,
  z: number,
): void {
  const g = new THREE.SphereGeometry(radius, 6, 5);
  g.translate(x, y, z);
  list.push(g);
}

/**
 * Builds the merged, ultra-low-draw-call 1:1 Amegakure Open World atmospheric & infrastructure layer:
 * 1. High-Res Storm / Royal Purple-Violet Twilight Sky Dome (Refs 1, 2, 5, 6)
 * 2. Multi-Tier 360° Jagged Pipe-Organ Skyline Silhouette Ring + Radio Cross-Arms + Red/Green Beacons (Refs 2, 5)
 * 3. Engineered Concrete Seawalls with Buttress Pilasters, Steel Quay Railings & Verdigris Trunk Pipelines (Refs 1, 4)
 * 4. Elevated Industrial Pipe Runs & Lower-Deck Mega-Pillar Arcade + Toad Cottage ("フロッグ") Nook (Ref 7)
 * 5. Flooded Rain-Lake Outskirts Corroded Steel Dome & Rebar-Spiked Ruptured Pipe Piers (Ref 6)
 * 6. Dense Crisscrossing Overhead Catenary Utility Cable Network (Refs 4 & 5)
 * 7. Camera-Tracking Animated Diagonal Falling Rain Curtain (Refs 1, 2, 6)
 */
export function buildAmegakureAtmosphere(): AmegakureAtmosphereHandle {
  const group = new THREE.Group();
  group.name = 'Amegakure_OpenWorld_Atmosphere';
  group.userData.isStageProp = true;

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const opaqueMaterials: THREE.MeshStandardMaterial[] = [];

  // -------------------------------------------------------------------------
  // 1. Storm Sky Dome (Smooth GLSL Crossfade: Storm Slate Day <-> Royal Purple Dusk)
  // -------------------------------------------------------------------------
  const skyDayTex = makeStormSkyTexture('day');
  const skyDuskTex = makeStormSkyTexture('dusk');
  disposableTexs.push(skyDayTex, skyDuskTex);

  const skyDuskUniform = { value: 0 };
  const skyGeo = new THREE.SphereGeometry(1320, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyDayTex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  skyMat.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyDuskTex = { value: skyDuskTex };
    shader.uniforms.uSkyDuskMix = skyDuskUniform;
    shader.fragmentShader =
      `uniform sampler2D uSkyDuskTex;\nuniform float uSkyDuskMix;\n` +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
          vec4 daySkySample = texture2D( map, vMapUv );
          vec4 duskSkySample = texture2D( uSkyDuskTex, vMapUv );
          diffuseColor *= mix( daySkySample, duskSkySample, clamp( uSkyDuskMix, 0.0, 1.0 ) );
        #endif`,
      );
  };
  skyMat.customProgramCacheKey = () => 'ameStormSkyDome_v2';
  disposableGeos.push(skyGeo);
  disposableMats.push(skyMat);
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.position.y = 40;
  skyMesh.userData.isStageProp = true;
  group.add(skyMesh);

  // -------------------------------------------------------------------------
  // 2. Multi-Tier 360° Jagged Amegakure Skyline Silhouette Ring + Cross-Arms + Beacons
  // -------------------------------------------------------------------------
  const silGeos: THREE.BufferGeometry[] = [];
  const redBeaconGeos: THREE.BufferGeometry[] = [];
  const greenBeaconGeos: THREE.BufferGeometry[] = [];

  let seed = 8801;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Two concentric silhouette rings: dense jagged Amegakure wall with slender needle masts + mid-tier beacons (Refs 2 & 5)
  const spireCount = 196;
  for (let i = 0; i < spireCount; i++) {
    const isOuter = i % 2 === 1;
    const angle = (i / spireCount) * Math.PI * 2 + (rand() - 0.5) * 0.022;
    const radius = isOuter ? 455 + rand() * 78 : 372 + rand() * 58;
    const sx = Math.cos(angle) * radius;
    const sz = Math.sin(angle) * radius;

    const baseW = (isOuter ? 8.8 : 6.8) + rand() * 9.5;
    const baseD = (isOuter ? 8.2 : 6.2) + rand() * 8.5;
    const towerH = (isOuter ? 34 : 23) + rand() * (isOuter ? 48 : 32);
    const yBase = -6;

    // Lower monolithic shaft
    pushBox(silGeos, baseW, towerH, baseD, sx, yBase + towerH * 0.5, sz, angle);
    // Asymmetric side pipe stack / cantilevered machinery pod (signature Amegakure silhouette!)
    const sideOff = baseW * 0.5;
    const podH = towerH * (0.42 + rand() * 0.34);
    pushBox(
      silGeos,
      baseW * 0.34,
      podH,
      baseD * 0.44,
      sx + Math.cos(angle + Math.PI * 0.5) * sideOff,
      yBase + podH * 0.5 + towerH * 0.1,
      sz + Math.sin(angle + Math.PI * 0.5) * sideOff,
      angle,
    );
    // Tapered upper pipe-organ crown
    const topH = 12 + rand() * 21;
    pushBox(silGeos, baseW * 0.42, topH, baseD * 0.42, sx, yBase + towerH + topH * 0.5, sz, angle);
    // Slender needle antenna mast + horizontal radio cross-bar (Refs 1 & 5)
    const mastH = 11 + rand() * 20;
    const mastBaseY = yBase + towerH + topH;
    pushCylinder(silGeos, 0.16, 0.55, mastH, 5, sx, mastBaseY + mastH * 0.5, sz);
    if (i % 2 === 0) {
      pushBox(silGeos, 5.4 + rand() * 4.0, 0.44, 0.44, sx, mastBaseY + mastH * 0.58, sz, angle);
    }
    // Signature Ref 04 splayed diagonal lattice/ladder antenna brackets jutting off tower peaks
    if (i % 3 === 0) {
      const diagLen = 7.5 + rand() * 5.0;
      const sideSign = i % 6 === 0 ? 1 : -1;
      const lat = angle + Math.PI * 0.5;
      const diagY = mastBaseY + 2.2;
      const dX = sx + Math.cos(lat) * sideSign * (baseW * 0.36 + diagLen * 0.28);
      const dZ = sz + Math.sin(lat) * sideSign * (baseW * 0.36 + diagLen * 0.28);
      const diagBoom = new THREE.CylinderGeometry(0.18, 0.24, diagLen, 4);
      diagBoom.rotateZ(sideSign * -0.68);
      diagBoom.rotateY(-angle);
      diagBoom.translate(dX, diagY, dZ);
      silGeos.push(diagBoom);
      for (const rFrac of [0.35, 0.65, 0.9]) {
        const rx = sx + Math.cos(lat) * sideSign * (baseW * 0.32 + diagLen * 0.52 * rFrac);
        const rz = sz + Math.sin(lat) * sideSign * (baseW * 0.32 + diagLen * 0.52 * rFrac);
        const ry = diagY - diagLen * 0.36 + diagLen * 0.72 * rFrac;
        pushBox(silGeos, 2.2, 0.28, 0.28, rx, ry, rz, angle);
      }
    }

    // Pinpoint crimson / emerald distant skyline lights on mast tips AND lower tower bays (Ref 2)
    if (i % 3 === 0) {
      const beaconY = mastBaseY + mastH * 0.55;
      const bList = i % 9 === 0 ? greenBeaconGeos : redBeaconGeos;
      pushBeaconBulb(bList, 0.44, sx, beaconY, sz);
    }
    if (i % 2 === 0) {
      const bayY = 8 + rand() * Math.max(10, towerH * 0.65);
      const bayList = i % 6 === 0 ? greenBeaconGeos : redBeaconGeos;
      const offA = angle + (i % 4 === 0 ? 0.35 : -0.35);
      pushBeaconBulb(
        bayList,
        0.38,
        sx - Math.cos(offA) * (baseW * 0.48),
        bayY,
        sz - Math.sin(offA) * (baseD * 0.48),
      );
    }
  }

  const mergedSilGeo = mergeGeometries(silGeos, false);
  silGeos.forEach((g) => g.dispose());
  const silMat = new THREE.MeshStandardMaterial({
    color: 0x1e2734,
    roughness: 0.94,
    metalness: 0.14,
  });
  if (mergedSilGeo) {
    disposableGeos.push(mergedSilGeo);
    disposableMats.push(silMat);
    opaqueMaterials.push(silMat);
    const silMesh = new THREE.Mesh(mergedSilGeo, silMat);
    silMesh.userData.isStageProp = true;
    group.add(silMesh);
  }

  // -------------------------------------------------------------------------
  // 3. Engineered Concrete Seawalls, Buttress Pilasters, Verdigris Trunk Pipes & Steel Railings
  // -------------------------------------------------------------------------
  const wallGeos: THREE.BufferGeometry[] = [];
  const metalGeos: THREE.BufferGeometry[] = [];
  const pipeGeos: THREE.BufferGeometry[] = [];
  const b = AME_CITY_BOUNDS;

  const islandW = b.maxX - b.minX;
  // North seawall
  pushBox(wallGeos, islandW + 6, 4.6, 4.4, 0, 1.3, b.minZ - 1.5);
  // West & East outer seawalls (split at Cross-City Canal)
  pushBox(wallGeos, 4.4, 4.6, b.crossCanalMinZ - b.minZ, b.minX - 1.5, 1.3, (b.minZ + b.crossCanalMinZ) * 0.5);
  pushBox(wallGeos, 4.4, 4.6, b.maxZ - b.crossCanalMaxZ, b.minX - 1.5, 1.1, (b.crossCanalMaxZ + b.maxZ) * 0.5);
  pushBox(wallGeos, 4.4, 4.6, b.crossCanalMinZ - b.minZ, b.maxX + 1.5, 1.3, (b.minZ + b.crossCanalMinZ) * 0.5);
  pushBox(wallGeos, 4.4, 4.6, b.maxZ - b.crossCanalMaxZ, b.maxX + 1.5, 1.1, (b.crossCanalMaxZ + b.maxZ) * 0.5);
  // South seawall segments flanking the canals
  pushBox(wallGeos, 108, 4.2, 4.4, -180, 0.95, b.maxZ + 1.5);
  pushBox(wallGeos, 82, 4.2, 4.4, -60, 0.95, b.maxZ + 1.5);
  pushBox(wallGeos, 82, 4.2, 4.4, 60, 0.95, b.maxZ + 1.5);
  pushBox(wallGeos, 108, 4.2, 4.4, 180, 0.95, b.maxZ + 1.5);

  // Grand Central Canal lined concrete quay walls (x = ±16.5, z ∈ [28, 198])
  pushBox(wallGeos, 3.2, 4.2, b.maxZ - b.crossCanalMaxZ, -b.grandCanalHalfW - 1.2, 0.95, (b.crossCanalMaxZ + b.maxZ) * 0.5);
  pushBox(wallGeos, 3.2, 4.2, b.maxZ - b.crossCanalMaxZ, b.grandCanalHalfW + 1.2, 0.95, (b.crossCanalMaxZ + b.maxZ) * 0.5);

  // Cross-City Sluice Canal quay walls (z = 5 and z = 29)
  pushBox(wallGeos, islandW, 4.4, 3.0, 0, 1.35, b.crossCanalMinZ - 1.0);
  pushBox(wallGeos, 108, 4.0, 3.0, -180, 0.95, b.crossCanalMaxZ + 1.0);
  pushBox(wallGeos, 82, 4.0, 3.0, -60, 0.95, b.crossCanalMaxZ + 1.0);
  pushBox(wallGeos, 82, 4.0, 3.0, 60, 0.95, b.crossCanalMaxZ + 1.0);
  pushBox(wallGeos, 108, 4.0, 3.0, 180, 0.95, b.crossCanalMaxZ + 1.0);

  // Citadel Crown elevated terrace retaining wall (x ∈ [-56, 56], z ∈ [-184, -74])
  pushBox(wallGeos, 114, 3.8, 3.4, 0, 4.3, -184);
  pushBox(wallGeos, 3.4, 3.8, 110, -56, 4.3, -129);
  pushBox(wallGeos, 3.4, 3.8, 110, 56, 4.3, -129);
  pushBox(wallGeos, 44, 3.8, 3.4, -34, 4.3, -74);
  pushBox(wallGeos, 44, 3.8, 3.4, 34, 4.3, -74);

  // Heavy concrete buttress pilasters & drainage pipe outfalls lining the South Seawall & Grand Canal
  for (let x = -220; x <= 220; x += 22) {
    if (Math.abs(x) < 22 || Math.abs(Math.abs(x) - 112) < 16) continue;
    // Seawall pilaster + drainage pipe outfall over the lake
    pushBox(wallGeos, 2.4, 4.8, 2.2, x, 1.1, b.maxZ + 3.6);
    pushCylinder(pipeGeos, 0.9, 0.9, 3.8, 8, x, 1.2, b.maxZ + 4.2, Math.PI * 0.5, 0);
    // Steel waterfront guardrail post + top rail
    pushBox(metalGeos, 0.3, 1.2, 0.3, x, 3.55, b.maxZ + 1.5);
  }
  // Continuous top steel guardrail bars along south seawall & Grand Canal quays
  pushBox(metalGeos, 104, 0.22, 0.22, -180, 4.05, b.maxZ + 1.5);
  pushBox(metalGeos, 78, 0.22, 0.22, -60, 4.05, b.maxZ + 1.5);
  pushBox(metalGeos, 78, 0.22, 0.22, 60, 4.05, b.maxZ + 1.5);
  pushBox(metalGeos, 104, 0.22, 0.22, 180, 4.05, b.maxZ + 1.5);
  pushBox(metalGeos, 0.22, 0.22, 168, -b.grandCanalHalfW - 0.6, 3.85, 113);
  pushBox(metalGeos, 0.22, 0.22, 168, b.grandCanalHalfW + 0.6, 3.85, 113);

  // Monumental Verdigris Horizontal Trunk Pipelines running along Citadel Terrace, Canals & Boulevards (Refs 1, 4)
  // Twin giant trunk pipes framing the Citadel Terrace retaining walls
  for (const ty of [3.9, 5.4]) {
    pushCylinder(pipeGeos, 0.85, 0.85, 110, 8, -58.2, ty, -129, Math.PI * 0.5, 0);
    pushCylinder(pipeGeos, 0.85, 0.85, 110, 8, 58.2, ty, -129, Math.PI * 0.5, 0);
    pushCylinder(pipeGeos, 0.85, 0.85, 42, 8, -34, ty, -71.8, 0, Math.PI * 0.5);
    pushCylinder(pipeGeos, 0.85, 0.85, 42, 8, 34, ty, -71.8, 0, Math.PI * 0.5);
  }
  // Submerged Masonry & Steel Caisson Piers grounding EVERY canal bridge down to canal bed (y = -3.8m -> +2.55m)!
  // Placed directly beneath the kit bridge pads/towers (x = ±6.4), leaving a clean central boat lane (x ∈ [-3.7, +3.7]).
  for (const bz of [42, 66, 84, 102, 162]) {
    const isWalkableBridge = bz === 66 || bz === 102;
    const isArchBridge = bz === 102;
    const padCenterX = bz === 66 ? 6.05 : 6.42;
    const padW = bz === 84 ? 5.15 : bz === 66 ? 4.85 : 4.25;
    const padD = 7.7;
    const pierTopY = isArchBridge ? 2.38 : bz === 66 ? 2.35 : 2.52;
    const pierH = pierTopY + 3.8;
    const pierCy = -3.8 + pierH * 0.5;

    for (const sx of [-1, 1]) {
      const px = sx * padCenterX;
      // Stepped underwater plinth footing seated on canal bed up through the waterline
      pushBox(wallGeos, padW + 0.65, 4.24, padD + 0.72, px, -1.68, bz);
      // Main submerged concrete caisson pier seated flush under the bridge tower pad
      pushBox(wallGeos, padW, pierH, padD, px, pierCy, bz);
      // Waterline steel cutwater band & upper corbel coping collar
      pushBox(metalGeos, padW + 0.28, 0.38, padD + 0.28, px, 0.42, bz);
      pushBox(metalGeos, padW + 0.28, 0.36, padD + 0.28, px, pierTopY - 0.14, bz);
      // Corner stone pilaster buttresses for deep architectural shadow relief
      for (const dz of [-1, 1]) {
        pushBox(wallGeos, 0.48, pierH - 0.3, 0.48, px - sx * (padW * 0.48), pierCy, bz + dz * (padD * 0.42));
      }

      // Sculpted V-shaped prow cutwaters facing upstream (-Z) and downstream (+Z) with armored steel nose strips
      const prowH = pierTopY + 3.35;
      const prowCy = -3.8 + prowH * 0.5;
      const prowR = Math.min(2.1, padW * 0.46);
      for (const dirZ of [-1, 1]) {
        const prowZ = bz + dirZ * (padD * 0.5 + prowR * 0.36);
        // 3-sided prism rotated so a sharp V vertex points straight along +Z or -Z
        pushCylinder(wallGeos, prowR * 0.92, prowR * 1.02, prowH, 3, px, prowCy, prowZ, 0, 0, dirZ > 0 ? 0 : Math.PI);
        // Sloped steel cutwater cap & vertical nose armor strip
        pushCylinder(metalGeos, prowR * 0.68, prowR * 0.98, 0.42, 3, px, pierTopY - 0.22, prowZ, 0, 0, dirZ > 0 ? 0 : Math.PI);
        pushBox(metalGeos, 0.24, prowH + 0.15, 0.28, px, prowCy, prowZ + dirZ * (prowR * 0.96));
      }

      // Inner boat-lane timber/steel fender rub rails protecting passing cargo sampans
      const innerFaceX = px - sx * (padW * 0.5 + 0.14);
      for (const fy of [0.22, 0.92, 1.62]) {
        pushBox(metalGeos, 0.18, 0.2, padD - 0.7, innerFaceX, fy, bz);
      }
      for (const fz of [-2.8, -1.0, 1.0, 2.8]) {
        pushBox(metalGeos, 0.22, 2.1, 0.22, innerFaceX, 0.92, bz + fz);
      }

      // Twin vertical verdigris storm-drain risers tucked along the inner pier corners
      pushCylinder(pipeGeos, 0.32, 0.32, pierH - 0.2, 7, px - sx * (padW * 0.44), pierCy, bz - 2.65);
      pushCylinder(pipeGeos, 0.32, 0.32, pierH - 0.2, 7, px - sx * (padW * 0.44), pierCy, bz + 2.65);
      // Pipe clamp collars
      for (const cy of [0.65, 1.65]) {
        pushCylinder(metalGeos, 0.38, 0.38, 0.14, 7, px - sx * (padW * 0.44), cy, bz - 2.65);
        pushCylinder(metalGeos, 0.38, 0.38, 0.14, 7, px - sx * (padW * 0.44), cy, bz + 2.65);
      }

      // Bank-to-bridge stone approach abutments sealing walkable canal bridges flush to the x = ±15 quay walls
      if (isWalkableBridge) {
        const approachTop = bz === 66 ? 2.62 : 2.68;
        const appH = approachTop + 3.8;
        const appCx = sx * 12.1;
        pushBox(wallGeos, 7.6, appH, 8.1, appCx, -3.8 + appH * 0.5, bz);
        // Stepped masonry waterline plinth + coping cornice
        pushBox(wallGeos, 7.9, 4.2, 8.5, appCx, -1.7, bz);
        pushBox(metalGeos, 7.85, 0.3, 8.35, appCx, approachTop - 0.12, bz);
        // Heavy iron approach parapet curbs with vertical stanchion posts
        for (const dz of [-3.9, 3.9]) {
          pushBox(metalGeos, 7.6, 0.68, 0.26, appCx, approachTop + 0.34, bz + dz);
          for (const pxOff of [-3.2, -1.1, 1.1, 3.2]) {
            pushBox(metalGeos, 0.32, 0.86, 0.36, appCx + pxOff, approachTop + 0.42, bz + dz);
          }
          // Drainage scupper spouts projecting from the abutment flank above the waterline
          pushCylinder(pipeGeos, 0.22, 0.24, 0.8, 7, appCx - sx * 1.4, 1.35, bz + dz + (dz > 0 ? 0.35 : -0.35), Math.PI * 0.5, 0);
          pushCylinder(metalGeos, 0.28, 0.28, 0.16, 7, appCx - sx * 1.4, 1.35, bz + dz + (dz > 0 ? 0.14 : -0.14), Math.PI * 0.5, 0);
        }
        // Vertical iron canal-maintenance ladder descending down the south flank of the approach abutment
        const ladX = appCx - sx * 2.55;
        const ladZ = bz + 4.18;
        pushBox(metalGeos, 0.08, 2.75, 0.08, ladX - 0.26, 1.3, ladZ);
        pushBox(metalGeos, 0.08, 2.75, 0.08, ladX + 0.26, 1.3, ladZ);
        for (let ry = 0.22; ry <= 2.48; ry += 0.34) {
          pushBox(metalGeos, 0.54, 0.06, 0.06, ladX, ry, ladZ);
        }
      }
    }
  }
  // Cross-City E-W Canal bridge piers (z = 17, boat lanes at z = 12.2 & 21.8 -> bank abutments at z = 6.2 & 27.8 + mid pier at z = 17)
  for (const cx of [-186, -134, -64, 64, 134, 186]) {
    for (const az of [6.4, 17.0, 27.6]) {
      pushBox(wallGeos, 8.2, 4.1, 3.0, cx, -1.75, az);
      pushBox(wallGeos, 7.8, 6.55, 2.5, cx, -0.525, az);
      pushBox(metalGeos, 8.1, 0.42, 2.8, cx, 0.38, az);
      pushBox(metalGeos, 8.1, 0.42, 2.8, cx, 2.55, az);
      if (az === 17.0) {
        // E-W V-prow cutwaters on central pier
        for (const dirX of [-1, 1]) {
          pushCylinder(wallGeos, 1.12, 1.24, 6.1, 3, cx + dirX * 4.25, -0.65, az, 0, 0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          pushCylinder(metalGeos, 0.9, 1.18, 0.36, 3, cx + dirX * 4.25, 2.45, az, 0, 0, dirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
        }
      }
    }
  }
  // Twin Side Canal bridge piers (x = ±112, z = 76, 114, 152)
  for (const sx of [-112, 112]) {
    for (const sz of [76, 114, 152]) {
      for (const side of [-1, 1]) {
        pushBox(wallGeos, 3.1, 4.1, 7.9, sx + side * 9.4, -1.75, sz);
        pushBox(wallGeos, 2.6, 6.45, 7.4, sx + side * 9.4, -0.575, sz);
        pushBox(metalGeos, 2.9, 0.42, 7.7, sx + side * 9.4, 0.36, sz);
        pushBox(metalGeos, 2.9, 0.42, 7.7, sx + side * 9.4, 2.48, sz);
      }
    }
  }

  // Overhead & quay-side verdigris pipe aqueducts spanning the Grand Central Canal and Cross-City Canal
  for (const pz of [36, 78, 122, 166]) {
    // Span ends squarely inside colX = ±17.5 bracket collars (zero bare ends poking into open air!)
    pushCylinder(pipeGeos, 0.72, 0.72, 35.6, 8, 0, 12.6, pz, 0, Math.PI * 0.5);
    pushCylinder(pipeGeos, 0.55, 0.55, 35.6, 8, 0, 14.2, pz + 1.5, 0, Math.PI * 0.5);
    // Steel pipe bracket collars + solid vertical H-column support stanchions & vertical drop risers down into canal quay walls
    for (const sx of [-1, 1]) {
      const colX = sx * 17.5;
      pushBox(metalGeos, 1.25, 3.2, 3.4, colX, 13.4, pz + 0.7);
      // Twin vertical stanchion legs resting on quay coping (y = 2.8) up to bracket collar (y = 12.0)
      pushBox(metalGeos, 0.42, 9.4, 0.42, colX, 7.4, pz - 0.15);
      pushBox(metalGeos, 0.42, 9.4, 0.42, colX, 7.4, pz + 1.55);
      // Vertical verdigris drop-riser conduit descending straight from the main overhead pipe into quay manifold block
      pushCylinder(pipeGeos, 0.52, 0.56, 9.8, 8, colX, 7.8, pz);
      pushCylinder(metalGeos, 0.76, 0.76, 0.42, 8, colX, 12.6, pz);
      pushCylinder(metalGeos, 0.62, 0.62, 0.42, 8, colX, 14.2, pz + 1.5);
      // Horizontal quay base plate & mid-height steel cross-ties
      pushBox(metalGeos, 1.5, 0.55, 2.9, colX, 3.05, pz + 0.7);
      pushBox(metalGeos, 0.42, 0.32, 1.9, colX, 6.2, pz + 0.7);
      pushBox(metalGeos, 0.42, 0.32, 1.9, colX, 9.4, pz + 0.7);
    }
  }
  // Surface conduit trunk pipes running down both Grand Canal embankments + Cross Canal banks
  pushCylinder(pipeGeos, 0.75, 0.75, 164, 8, -19.2, 3.2, 112, Math.PI * 0.5, 0);
  pushCylinder(pipeGeos, 0.75, 0.75, 164, 8, 19.2, 3.2, 112, Math.PI * 0.5, 0);
  pushCylinder(pipeGeos, 0.85, 0.85, 440, 8, 0, 4.1, 3.2, 0, Math.PI * 0.5);

  // Flanged pipe collar rings along Citadel & Canal trunks for crisp industrial silhouette
  for (let z = -176; z <= -80; z += 16) {
    pushCylinder(metalGeos, 1.05, 1.05, 0.55, 8, -58.2, 5.4, z, Math.PI * 0.5, 0);
    pushCylinder(metalGeos, 1.05, 1.05, 0.55, 8, 58.2, 5.4, z, Math.PI * 0.5, 0);
  }
  for (let z = 42; z <= 186; z += 18) {
    pushCylinder(metalGeos, 0.96, 0.96, 0.5, 8, -19.2, 3.2, z, Math.PI * 0.5, 0);
    pushCylinder(metalGeos, 0.96, 0.96, 0.5, 8, 19.2, 3.2, z, Math.PI * 0.5, 0);
    // Canal drainage outfall spouts every 18m + iron runoff splash sill plates
    pushCylinder(pipeGeos, 0.65, 0.65, 2.6, 8, -16.8, 1.2, z, 0, Math.PI * 0.5);
    pushCylinder(pipeGeos, 0.65, 0.65, 2.6, 8, 16.8, 1.2, z, 0, Math.PI * 0.5);
    pushBox(metalGeos, 1.5, 0.12, 1.8, -15.9, 0.38, z);
    pushBox(metalGeos, 1.5, 0.12, 1.8, 15.9, 0.38, z);

    // Every 36m along Grand Canal quays: vertical steel maintenance ladder descending to water + mooring cleats + pipe valve wheel
    if ((z - 42) % 36 === 0) {
      for (const sx of [-1, 1]) {
        const wallX = sx * (b.grandCanalHalfW - 0.12);
        // Side rails from quay top down to waterline
        pushBox(metalGeos, 0.09, 3.4, 0.09, wallX, 1.65, z - 0.36);
        pushBox(metalGeos, 0.09, 3.4, 0.09, wallX, 1.65, z + 0.36);
        for (let rung = 0; rung < 7; rung++) {
          pushBox(metalGeos, 0.07, 0.07, 0.72, wallX, 0.32 + rung * 0.44, z);
        }
        // Cast-iron T-mooring cleat on quay coping
        const cleatX = sx * (b.grandCanalHalfW + 0.55);
        pushCylinder(metalGeos, 0.12, 0.15, 0.34, 6, cleatX, 3.2, z + 2.6);
        pushBox(metalGeos, 0.16, 0.12, 0.68, cleatX, 3.36, z + 2.6);
        // Valve riser & iron handwheel on canal surface pipe trunk
        const pipeX = sx * 19.2;
        pushCylinder(metalGeos, 0.12, 0.12, 0.75, 6, pipeX, 3.9, z + 4.5);
        const wheel = new THREE.TorusGeometry(0.32, 0.055, 6, 12);
        wheel.rotateX(Math.PI * 0.5);
        wheel.translate(pipeX, 4.28, z + 4.5);
        metalGeos.push(wheel);
      }
    }
  }

  // Citadel Terrace trunk pipeline handwheel valves along x = ±58.2
  for (let z = -168; z <= -88; z += 40) {
    for (const sx of [-1, 1]) {
      const vx = sx * 59.1;
      pushCylinder(metalGeos, 0.12, 0.12, 0.75, 6, vx, 5.4, z, 0, Math.PI * 0.5);
      const wheel = new THREE.TorusGeometry(0.34, 0.06, 6, 12);
      wheel.rotateY(Math.PI * 0.5);
      wheel.translate(vx + sx * 0.38, 5.4, z);
      metalGeos.push(wheel);
    }
  }

  // High-Altitude Cross-Canyon Verdigris Pipe Viaducts & Legless Aerial Steel-Truss Skybridges (Refs 1 & 4!)
  // Staggered asymmetrical elevations & Z positions so west/east canyons never read as mirror twins.
  const highPipeBridges: Array<[number, number, number, number]> = [
    // East Spire Canyon multi-tier pipe spans (x = 64, span = 40m embeds into x=44 & x=84 towers!)
    [64, 18.2, 54, 40],
    [64, 29.0, 99, 40],
    [64, 21.0, 129, 40],
    [64, 25.5, 169, 40],
    // Central Citadel Spire Canyons (asymmetric West vs East elevations & Z positions)
    [-64, 20.5, -108, 40],
    [64, 24.5, -98, 40],
    [-64, 29.5, -154, 40],
    [64, 26.0, -146, 40],
    [-64, 19.5, -44, 40],
    [64, 23.8, -36, 40],
  ];
  for (const [bx, by, bz, span] of highPipeBridges) {
    pushCylinder(pipeGeos, 0.78, 0.78, span, 8, bx, by, bz, 0, Math.PI * 0.5);
    pushCylinder(pipeGeos, 0.56, 0.56, span, 8, bx, by + 1.65, bz + 1.1, 0, Math.PI * 0.5);
    pushBox(metalGeos, span, 0.45, 2.2, bx, by - 0.95, bz + 0.45);
    // Steel collar brackets along the elevated pipe bridge
    for (const frac of [-0.32, 0, 0.32]) {
      pushBox(metalGeos, 0.65, 3.1, 2.5, bx + span * frac, by + 0.55, bz + 0.5);
    }
  }

  // Legless Wall-to-Wall Enclosed Aerial Steel-Truss Skybridges (Ref 4 signature upper-canyon walkways!)
  // Asymmetric heights & Z offsets across West & East canyons.
  const aerialSkybridges: Array<[number, number, number, number]> = [
    [64, 25.5, 61, 40],
    [64, 21.5, 92, 40],
    [64, 27.5, 136, 40],
    [-64, 26.0, -100, 40],
    [64, 28.5, -110, 40],
    [-64, 22.0, -148, 40],
  ];
  for (const [sx, sy, sz, span] of aerialSkybridges) {
    // Deck floor & roof slab
    pushBox(metalGeos, span, 0.55, 3.4, sx, sy, sz);
    pushBox(metalGeos, span, 0.42, 3.6, sx, sy + 3.25, sz);
    // Solid steel waist parapet railings on north & south sides
    pushBox(wallGeos, span, 1.15, 0.28, sx, sy + 0.85, sz - 1.56);
    pushBox(wallGeos, span, 1.15, 0.28, sx, sy + 0.85, sz + 1.56);
    // Structural steel truss ribs framing open rain-swept window bays
    const ribCount = 8;
    for (let r = 0; r <= ribCount; r++) {
      const rx = sx - span * 0.46 + (span * 0.92 * r) / ribCount;
      pushBox(metalGeos, 0.32, 3.2, 0.32, rx, sy + 1.6, sz - 1.58);
      pushBox(metalGeos, 0.32, 3.2, 0.32, rx, sy + 1.6, sz + 1.58);
    }
    // Under-slung verdigris utility pipe bolted beneath the skybridge deck
    pushCylinder(pipeGeos, 0.48, 0.48, span, 8, sx, sy - 0.72, sz, 0, Math.PI * 0.5);
  }

  // -------------------------------------------------------------------------
  // 4. Lower-Deck Giant Aqueduct Pillars & Toad Cottage ("フロッグ") Nook (Ref 7!)
  // Placed cleanly along the West Sacred Spire Plaza (x ≈ -112, z ≈ -68)
  // -------------------------------------------------------------------------
  const pillarCoords: Array<[number, number]> = [
    [-124, -72],
    [-116, -72],
    [-108, -72],
    [-100, -72],
    [-124, -64],
    [-100, -64],
  ];
  for (const [px, pz] of pillarCoords) {
    pushCylinder(wallGeos, 2.1, 2.25, 24, 10, px, 15.0, pz);
    // Pipe bands wrapped around each mega-pillar (Ref 7)
    pushCylinder(pipeGeos, 2.28, 2.28, 0.6, 10, px, 7.5, pz);
    pushCylinder(pipeGeos, 2.28, 2.28, 0.6, 10, px, 16.5, pz);
  }
  // Overhead steel viaduct beam capping the mega-pillars
  pushBox(metalGeos, 32, 3.2, 13, -112, 27.6, -68);

  // Cute stylized Toad Cottage ("フロッグ") nestled beneath the mega-pillars (Ref 7!)
  const frogX = -112;
  const frogZ = -65.5;
  const frogY = 3.2;
  const cottageBodyGeo = new THREE.BoxGeometry(7.2, 3.8, 5.2);
  cottageBodyGeo.translate(frogX, frogY + 2.1, frogZ);
  const cottageMat = new THREE.MeshStandardMaterial({
    color: 0xc2b69c,
    roughness: 0.82,
    metalness: 0.05,
  });
  disposableGeos.push(cottageBodyGeo);
  disposableMats.push(cottageMat);
  opaqueMaterials.push(cottageMat);
  const cottageBodyMesh = new THREE.Mesh(cottageBodyGeo, cottageMat);
  cottageBodyMesh.userData.isStageProp = true;
  group.add(cottageBodyMesh);

  // Sloped blue-slate Toad roof + twin frog-eye dormer windows + side curved pipe legs
  pushBox(metalGeos, 9.4, 0.6, 6.2, frogX, frogY + 0.3, frogZ);
  const roofGeo = new THREE.ConeGeometry(5.6, 2.8, 4);
  roofGeo.rotateY(Math.PI * 0.25);
  roofGeo.scale(1.15, 1, 0.82);
  roofGeo.translate(frogX, frogY + 5.1, frogZ);
  metalGeos.push(roofGeo);
  // Twin frog-eye dormers
  pushBox(wallGeos, 1.5, 1.6, 1.4, frogX - 2.1, frogY + 5.6, frogZ + 1.4);
  pushBox(wallGeos, 1.5, 1.6, 1.4, frogX + 2.1, frogY + 5.6, frogZ + 1.4);
  // Side pipe legs framing the cottage (Ref 7)
  pushCylinder(pipeGeos, 0.72, 0.78, 3.4, 8, frogX - 4.4, frogY + 1.8, frogZ);
  pushCylinder(pipeGeos, 0.72, 0.78, 3.4, 8, frogX + 4.4, frogY + 1.8, frogZ);

  // Frog Cottage Signboard ("フロッグ") + Structurally Anchored Industrial Kanji Billboards ("忍", "雨", "甲", "世界") (Refs 4, 5, 7)
  // Every elevated billboard has a solid steel backing frame + twin steel mounting struts anchored into walls/aqueducts
  // so no sign ever floats in mid-air or shows mirrored text from behind.
  const signSpecs: Array<{
    text: string;
    bg: string;
    fg: string;
    border: string;
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    rotY: number;
    anchorBaseY?: number;
  }> = [
    // Flush against the Toad Cottage facade
    { text: 'フロッグ', bg: '#6e2e2e', fg: '#f3e7d3', border: '#2a1818', x: frogX, y: frogY + 3.15, z: frogZ + 2.68, w: 2.8, h: 1.15, rotY: 0 },
    // Anchored onto the Citadel Terrace south retaining parapets (yBase = 6.0)
    { text: '忍', bg: '#4e5561', fg: '#1e2229', border: '#272c35', x: -34, y: 9.2, z: -72.8, w: 4.2, h: 2.4, rotY: 0, anchorBaseY: 5.8 },
    { text: '雨', bg: '#5a4e68', fg: '#e5dcf5', border: '#282133', x: 34, y: 9.2, z: -72.8, w: 4.2, h: 2.4, rotY: 0, anchorBaseY: 5.8 },
    // Mounted directly atop the overhead Grand Canal pipe aqueduct spans (y = 14.2)
    { text: '甲', bg: '#534c66', fg: '#e2dbf0', border: '#221e2e', x: 0, y: 16.4, z: 78.6, w: 4.6, h: 2.5, rotY: 0, anchorBaseY: 13.8 },
    { text: '世界', bg: '#4a5666', fg: '#d8e3f0', border: '#242c36', x: 0, y: 16.4, z: 122.6, w: 4.6, h: 2.5, rotY: 0, anchorBaseY: 13.8 },
  ];
  for (const s of signSpecs) {
    const tex = makeKanjiSignTexture(s.text, s.bg, s.fg, s.border);
    disposableTexs.push(tex);
    // Front-only sign face (never mirrored from behind) + solid steel billboard backing box
    const geo = new THREE.PlaneGeometry(s.w, s.h);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.72,
      metalness: 0.12,
      side: THREE.FrontSide,
    });
    disposableGeos.push(geo);
    disposableMats.push(mat);
    opaqueMaterials.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    const fwdX = Math.sin(s.rotY);
    const fwdZ = Math.cos(s.rotY);
    mesh.position.set(s.x + fwdX * 0.22, s.y, s.z + fwdZ * 0.22);
    mesh.rotation.y = s.rotY;
    mesh.userData.isStageProp = true;
    group.add(mesh);

    if (s.anchorBaseY !== undefined) {
      // Solid steel billboard housing behind the text face
      pushBox(metalGeos, s.w + 0.35, s.h + 0.35, 0.38, s.x, s.y, s.z, s.rotY);
      // Twin structural steel support legs down to the wall/aqueduct top
      const strutH = Math.max(0.8, (s.y - s.h * 0.5) - s.anchorBaseY);
      const strutY = s.anchorBaseY + strutH * 0.5;
      const rightX = Math.cos(s.rotY) * (s.w * 0.34);
      const rightZ = -Math.sin(s.rotY) * (s.w * 0.34);
      pushBox(metalGeos, 0.32, strutH, 0.32, s.x - rightX, strutY, s.z - rightZ, s.rotY);
      pushBox(metalGeos, 0.32, strutH, 0.32, s.x + rightX, strutY, s.z + rightZ, s.rotY);
    }
  }

  // Vertical Hanging Anime Kanji Skyscraper Billboards mounted onto high-density canyon towers (Ref 4!)
  const verticalBillboardSpecs: Array<{
    chars: string[];
    bg: string;
    fg: string;
    border: string;
    x: number;
    y: number;
    z: number;
    rotY: number;
    bracketDirX: number;
  }> = [
    // East Spire Canyon (x = 64 boulevard sides, anchored flush into exact xSpan wall faces & safe below roof H)
    { chars: ['雨', '隠'], bg: '#5a4e6b', fg: '#e5dcf7', border: '#282034', x: 52.0, y: 24.0, z: 57, rotY: 0, bracketDirX: -1 },
    { chars: ['忍', '界'], bg: '#59534c', fg: '#ebe1d0', border: '#2a2621', x: 76.1, y: 28.0, z: 57, rotY: 0, bracketDirX: 1 },
    { chars: ['花', '咲', '悲'], bg: '#6e5252', fg: '#f0dfd6', border: '#2d1e1e', x: 49.4, y: 16.5, z: 95, rotY: 0, bracketDirX: -1 },
    { chars: ['世', '界'], bg: '#4d5c66', fg: '#d6e5ee', border: '#222b33', x: 78.6, y: 22.0, z: 95, rotY: 0, bracketDirX: 1 },
    { chars: ['死', '神'], bg: '#5a505d', fg: '#1c1820', border: '#27232c', x: 49.4, y: 9.8, z: 133, rotY: 0, bracketDirX: -1 },
    { chars: ['幻', '想'], bg: '#4e5866', fg: '#dce4ef', border: '#252b34', x: 78.5, y: 20.0, z: 133, rotY: 0, bracketDirX: 1 },
    { chars: ['水', '門'], bg: '#475563', fg: '#dce8f2', border: '#1f272f', x: 78.7, y: 16.5, z: 169, rotY: 0, bracketDirX: 1 },
    // Citadel & Akatsuki Perch Skyscraper Canyon signs (Ref 4!) anchored onto inner x = ±38.3 walls
    { chars: ['隠', '里'], bg: '#664a54', fg: '#efe0e5', border: '#2c1e24', x: -36.0, y: 24.0, z: -42, rotY: 0, bracketDirX: -1 },
    { chars: ['天', '道'], bg: '#4c5268', fg: '#dde2f4', border: '#222634', x: 36.0, y: 26.0, z: -42, rotY: 0, bracketDirX: 1 },
    // Neon Market Canyon signs anchored onto (-44, 95) [H=20.9] & (-84, 133) [H=17.3]
    { chars: ['雨', '油'], bg: '#5d4b4a', fg: '#f2e4d5', border: '#2a1e1d', x: -49.7, y: 13.8, z: 95, rotY: 0, bracketDirX: 1 },
    { chars: ['警', '戒'], bg: '#5a5846', fg: '#eae4ce', border: '#28261c', x: -78.3, y: 11.4, z: 133, rotY: 0, bracketDirX: -1 },
  ];
  for (const vb of verticalBillboardSpecs) {
    const tex = makeVerticalKanjiSignTexture(vb.chars, vb.bg, vb.fg, vb.border);
    disposableTexs.push(tex);
    const w = 2.6;
    const h = 7.4;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.68,
      metalness: 0.14,
      side: THREE.FrontSide,
    });
    const geo = new THREE.PlaneGeometry(w, h);
    disposableGeos.push(geo);
    disposableMats.push(mat);
    opaqueMaterials.push(mat);
    // Double-faced on front & back of a solid steel frame box so text reads forward from both north & south!
    const frontMesh = new THREE.Mesh(geo, mat);
    frontMesh.position.set(vb.x, vb.y, vb.z + 0.24);
    frontMesh.rotation.y = vb.rotY;
    frontMesh.userData.isStageProp = true;
    group.add(frontMesh);

    const backMesh = new THREE.Mesh(geo, mat);
    backMesh.position.set(vb.x, vb.y, vb.z - 0.24);
    backMesh.rotation.y = vb.rotY + Math.PI;
    backMesh.userData.isStageProp = true;
    group.add(backMesh);

    // Solid steel housing + twin horizontal wall-anchoring brackets embedded cleanly into adjacent building shaft
    pushBox(metalGeos, w + 0.3, h + 0.3, 0.42, vb.x, vb.y, vb.z);
    const armLen = 4.2;
    const armX = vb.x + vb.bracketDirX * (w * 0.5 + armLen * 0.5);
    pushBox(metalGeos, armLen, 0.34, 0.34, armX, vb.y + 2.4, vb.z);
    pushBox(metalGeos, armLen, 0.34, 0.34, armX, vb.y - 2.4, vb.z);
    // Steel top rain hood lip over each vertical billboard
    pushBox(metalGeos, w + 0.55, 0.18, 0.85, vb.x, vb.y + h * 0.5 + 0.22, vb.z);

    // Ref 04 signature vertical steel ladder truss frame right along the wall bracket
    const ladX = vb.x + vb.bracketDirX * (w * 0.5 + 0.95);
    pushBox(metalGeos, 0.14, h * 0.92, 0.14, ladX - 0.32, vb.y - 0.3, vb.z);
    pushBox(metalGeos, 0.14, h * 0.92, 0.14, ladX + 0.32, vb.y - 0.3, vb.z);
    for (let r = -3; r <= 3; r++) {
      pushBox(metalGeos, 0.68, 0.1, 0.1, ladX, vb.y - 0.3 + r * 0.9, vb.z);
    }
  }

  // Hidden Rain Eye-Crest Facade Plaques bolted flush onto tower walls (Ref 04 signature eye + rain-slash motif)
  const eyeCrestTex = makeEyeCrestSignTexture();
  disposableTexs.push(eyeCrestTex);
  const eyeCrestMat = new THREE.MeshStandardMaterial({
    map: eyeCrestTex,
    roughness: 0.64,
    metalness: 0.22,
    side: THREE.FrontSide,
  });
  const eyeCrestGeo = new THREE.PlaneGeometry(2.6, 2.6);
  disposableGeos.push(eyeCrestGeo);
  disposableMats.push(eyeCrestMat);
  opaqueMaterials.push(eyeCrestMat);
  const eyeCrestSpots: Array<[number, number, number, number]> = [
    [49.85, 31.5, 57, Math.PI * 0.5],
    [80.75, 29.0, 95, -Math.PI * 0.5],
    [-44.0, 31.0, -36.15, 0],
    [44.0, 32.0, -36.15, 0],
    [-80.45, 14.5, 57, Math.PI * 0.5],
  ];
  for (const [ex, ey, ez, ery] of eyeCrestSpots) {
    const m = new THREE.Mesh(eyeCrestGeo, eyeCrestMat);
    m.position.set(ex + Math.sin(ery) * 0.22, ey, ez + Math.cos(ery) * 0.22);
    m.rotation.y = ery;
    m.userData.isStageProp = true;
    group.add(m);
    pushBox(metalGeos, 2.85, 2.85, 0.34, ex, ey, ez, ery);
  }

  // Striped Hazard Rain-Drip Awnings bolted squarely onto real canyon building walls (Ref 04 right facade)
  const hazardTex = makeHazardStripedAwningTexture();
  disposableTexs.push(hazardTex);
  const hazardMat = new THREE.MeshStandardMaterial({
    map: hazardTex,
    roughness: 0.66,
    metalness: 0.24,
  });
  const hazardGeos: THREE.BufferGeometry[] = [];
  disposableMats.push(hazardMat);
  opaqueMaterials.push(hazardMat);
  const hazardAwningSpecs: Array<[number, number, number, number]> = [
    [49.7, 13.5, 57, Math.PI * 0.5],
    [47.1, 11.8, 95, Math.PI * 0.5],
    [80.8, 14.8, 133, -Math.PI * 0.5],
    [-47.4, 11.2, 95, -Math.PI * 0.5],
    [-80.6, 9.8, 133, Math.PI * 0.5],
    [44.0, 16.0, -36.3, 0],
    [-44.0, 16.0, -36.3, 0],
  ];
  for (const [wallX, ay, wallZ, aRotY] of hazardAwningSpecs) {
    // Outward normal unit vector from local +Z rotated by aRotY
    const outX = Math.sin(aRotY);
    const outZ = Math.cos(aRotY);
    const tanX = Math.cos(aRotY);
    const tanZ = -Math.sin(aRotY);
    const ax = wallX + outX * 0.78;
    const az = wallZ + outZ * 0.78;
    const aw = new THREE.BoxGeometry(3.8, 0.18, 2.2);
    aw.rotateX(0.32);
    if (aRotY !== 0) aw.rotateY(aRotY);
    aw.translate(ax, ay, az);
    hazardGeos.push(aw);
    // Wall ledger rail flush against building wall + two structural under-struts into facade
    pushBox(metalGeos, 3.9, 0.18, 0.28, wallX + outX * 0.05, ay + 0.34, wallZ + outZ * 0.05, aRotY);
    for (const side of [-1.4, 1.4]) {
      const sx = wallX + outX * 0.62 + tanX * side;
      const sz = wallZ + outZ * 0.62 + tanZ * side;
      pushBox(metalGeos, 0.22, 0.22, 1.65, sx, ay - 0.34, sz, aRotY);
    }
  }
  const mergedHazardGeo = mergeGeometries(hazardGeos, false);
  hazardGeos.forEach((g) => g.dispose());
  if (mergedHazardGeo) {
    disposableGeos.push(mergedHazardGeo);
    const hazMesh = new THREE.Mesh(mergedHazardGeo, hazardMat);
    hazMesh.userData.isStageProp = true;
    group.add(hazMesh);
  }

  // Ref 04 Splayed Diagonal Lattice Antenna Brackets bolted directly onto upper skyscraper walls
  // [wallX, baseY, wallZ, outDirX (+1 = east, -1 = west)]
  const canyonAntennas: Array<[number, number, number, number]> = [
    [49.5, 39.0, 57, 1],
    [81.1, 33.5, 95, -1],
    [78.6, 40.5, 57, -1],
    [81.0, 26.5, 133, -1],
    [46.9, 20.5, 95, 1],
    [-38.5, 39.0, -42, 1],
    [38.5, 39.0, -42, -1],
    [-28.8, 46.0, -152, 1],
    [28.8, 46.0, -152, -1],
  ];
  const antAngle = 0.56;
  const antLen = 7.6;
  const antDx = antLen * Math.sin(antAngle); // 4.03
  const antDy = antLen * Math.cos(antAngle); // 6.45
  for (const [wallX, baseY, cz, outDirX] of canyonAntennas) {
    const midX = wallX + outDirX * antDx * 0.5;
    const midY = baseY + antDy * 0.5;
    // Twin diagonal side rails forming a clean wall-anchored ladder antenna
    for (const dz of [-0.38, 0.38]) {
      const pole = new THREE.CylinderGeometry(0.1, 0.14, antLen, 6);
      pole.rotateZ(-outDirX * antAngle);
      pole.translate(midX, midY, cz + dz);
      metalGeos.push(pole);
    }
    // Ladder rungs along exact diagonal spine
    for (const frac of [0.24, 0.48, 0.72, 0.92]) {
      pushBox(metalGeos, 0.11, 0.11, 0.92, wallX + outDirX * antDx * frac, baseY + antDy * frac, cz);
    }
    // Wall mounting bracket collar & facade utility louver housing anchored at base
    pushBox(metalGeos, 0.9, 1.4, 1.4, wallX, baseY, cz);
    // Red aircraft obstruction bulb at exact diagonal mast tip
    pushBeaconBulb(redBeaconGeos, 0.24, wallX + outDirX * antDx, baseY + antDy, cz);
  }

  // -------------------------------------------------------------------------
  // 5. Flooded Lake Outskirts Ruins (Ref 6: Corroded Steel Dome & Rebar-Spiked Broken Pipes!)
  // Framed right in the dramatic foreground of the Flooded Outskirts viewpoint.
  // -------------------------------------------------------------------------
  const domeGeo = new THREE.SphereGeometry(13.4, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
  domeGeo.translate(-108, -1.2, 304);
  metalGeos.push(domeGeo);
  // Corroded steel collar ring around the submerged dome base
  pushCylinder(pipeGeos, 13.6, 13.9, 1.1, 18, -108, 0.35, 304);

  const domeGeo2 = new THREE.SphereGeometry(8.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.54);
  domeGeo2.translate(-93, -1.5, 294);
  metalGeos.push(domeGeo2);

  // Ruptured vertical concrete pipe piers protruding from the southern lake with jagged bent rebar spikes (Ref 6!)
  const lakePiers: Array<[number, number, number, number]> = [
    [-86, 286, 3.8, 10.6],
    [-68, 274, 3.1, 8.8],
    [-116, 280, 3.2, 8.4],
    [-46, 260, 3.4, 9.2],
    [-22, 268, 3.0, 7.6],
    [28, 278, 3.8, 9.4],
    [58, 296, 3.0, 7.4],
    [82, 268, 3.2, 8.0],
  ];
  for (const [px, pz, pr, ph] of lakePiers) {
    pushCylinder(wallGeos, pr, pr * 1.08, ph, 12, px, ph * 0.5 - 1.8, pz);
    // Steel rim collar + jagged outward-curling ruptured rebar rods (Ref 6 signature silhouette!)
    pushCylinder(metalGeos, pr * 1.04, pr * 1.04, 0.85, 12, px, ph - 2.1, pz);
    const rebarCount = 12;
    for (let r = 0; r < rebarCount; r++) {
      const ang = (r / rebarCount) * Math.PI * 2 + px * 0.13;
      const rx = px + Math.cos(ang) * (pr * 0.96);
      const rz = pz + Math.sin(ang) * (pr * 0.96);
      const rodH = 1.8 + (r % 3) * 0.65;
      pushCylinder(
        metalGeos,
        0.11,
        0.15,
        rodH,
        5,
        rx + Math.cos(ang) * 0.42,
        ph - 1.55 + rodH * 0.42,
        rz + Math.sin(ang) * 0.42,
        Math.sin(ang) * 0.68,
        -Math.cos(ang) * 0.68,
      );
    }
  }

  // Single pinpoint crimson apex light mounted directly atop Pain's elevated Citadel needle tip
  pushBeaconBulb(redBeaconGeos, 0.36, 0, 91.5, -138);

  const mergedWallGeo = mergeNormalized(wallGeos, 3.2);
  wallGeos.forEach((g) => g.dispose());
  if (mergedWallGeo) {
    const wallTex = makeAmegakureConcreteWallTexture();
    disposableTexs.push(wallTex.color, wallTex.bump);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: wallTex.color,
      bumpMap: wallTex.bump,
      bumpScale: 0.055,
      roughness: 0.76,
      metalness: 0.16,
    });
    disposableGeos.push(mergedWallGeo);
    disposableMats.push(wallMat);
    opaqueMaterials.push(wallMat);
    const wallMesh = new THREE.Mesh(mergedWallGeo, wallMat);
    wallMesh.receiveShadow = true;
    wallMesh.userData.isStageProp = true;
    group.add(wallMesh);
  }

  const mergedMetalGeo = mergeNormalized(metalGeos, 2.4);
  metalGeos.forEach((g) => g.dispose());
  if (mergedMetalGeo) {
    const steelTex = makeAmegakureIndustrialSteelTexture();
    disposableTexs.push(steelTex.color, steelTex.bump);
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: steelTex.color,
      bumpMap: steelTex.bump,
      bumpScale: 0.035,
      roughness: 0.48,
      metalness: 0.56,
    });
    disposableGeos.push(mergedMetalGeo);
    disposableMats.push(metalMat);
    opaqueMaterials.push(metalMat);
    const metalMesh = new THREE.Mesh(mergedMetalGeo, metalMat);
    metalMesh.receiveShadow = true;
    metalMesh.userData.isStageProp = true;
    group.add(metalMesh);
  }

  // Signature pale oxidized verdigris-green exterior industrial pipelines (Ref 1 & Ref 3!)
  const mergedPipeGeo = mergeNormalized(pipeGeos, 2.6);
  pipeGeos.forEach((g) => g.dispose());
  if (mergedPipeGeo) {
    const pipeTex = makeAmegakurePipeTexture();
    disposableTexs.push(pipeTex);
    const pipeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pipeTex,
      roughness: 0.5,
      metalness: 0.44,
    });
    disposableGeos.push(mergedPipeGeo);
    disposableMats.push(pipeMat);
    opaqueMaterials.push(pipeMat);
    const pipeMesh = new THREE.Mesh(mergedPipeGeo, pipeMat);
    pipeMesh.receiveShadow = true;
    pipeMesh.userData.isStageProp = true;
    group.add(pipeMesh);
  }

  const mergedRedGeo = mergeGeometries(redBeaconGeos, false);
  redBeaconGeos.forEach((g) => g.dispose());
  if (mergedRedGeo) {
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xdc143c,
      emissive: 0xff1e38,
      emissiveIntensity: 1.45,
      roughness: 0.25,
      metalness: 0.1,
    });
    emissiveMaterials.push(redMat);
    disposableGeos.push(mergedRedGeo);
    disposableMats.push(redMat);
    const redMesh = new THREE.Mesh(mergedRedGeo, redMat);
    redMesh.userData.isStageProp = true;
    group.add(redMesh);
  }

  const mergedGreenGeo = mergeGeometries(greenBeaconGeos, false);
  greenBeaconGeos.forEach((g) => g.dispose());
  if (mergedGreenGeo) {
    const greenMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.3,
      roughness: 0.25,
      metalness: 0.1,
    });
    emissiveMaterials.push(greenMat);
    disposableGeos.push(mergedGreenGeo);
    disposableMats.push(greenMat);
    const greenMesh = new THREE.Mesh(mergedGreenGeo, greenMat);
    greenMesh.userData.isStageProp = true;
    group.add(greenMesh);
  }

  // -------------------------------------------------------------------------
  // 6. Dense Crisscrossing Overhead Catenary Utility Cable Web (Refs 4 & 5!)
  // -------------------------------------------------------------------------
  const cableSpans: Array<[[number, number, number], [number, number, number], number]> = [
    // Citadel Crown high-tension web
    [[0, 44, -138], [-34, 35, -152], 3.5],
    [[0, 44, -138], [34, 35, -152], 3.5],
    [[0, 38, -138], [-36, 31, -116], 3.8],
    [[0, 38, -138], [36, 31, -116], 3.8],
    [[-34, 36, -152], [34, 36, -152], 4.6],
    [[-36, 30, -116], [-112, 26, -112], 5.0],
    [[36, 30, -116], [112, 26, -112], 5.0],
    [[-36, 26, -116], [36, 26, -116], 4.2],
    [[-34, 32, -102], [34, 32, -102], 4.4],
    [[-48, 28, -92], [-28, 26, -62], 3.2],
    [[48, 28, -92], [28, 26, -62], 3.2],
    [[-28, 28, -62], [28, 28, -62], 3.6],
    [[-46, 24, -44], [46, 24, -44], 4.8],
    [[-46, 30, -44], [-82, 28, -46], 3.0],
    [[46, 30, -44], [82, 28, -46], 3.0],
    [[-44, 21, -16], [44, 21, -16], 4.0],
    [[-60, 26, -4], [-26, 26, 40], 4.2],
    [[60, 26, -4], [26, 26, 40], 4.2],
    [[-96, 27, -4], [-60, 26, 48], 4.4],
    [[96, 27, -4], [60, 26, 48], 4.4],
    // Neon Market & Canal Tenement crisscrossed rooftop cables
    [[-84, 17, 52], [-36, 17, 52], 2.4],
    [[-84, 22, 52], [-24, 24, 64], 3.0],
    [[-84, 17, 78], [-36, 17, 78], 2.4],
    [[-84, 21, 78], [-36, 21, 104], 3.2],
    [[-84, 16, 104], [-36, 16, 104], 2.2],
    [[-84, 18, 130], [-24, 20, 142], 2.8],
    [[-36, 20, 52], [36, 22, 52], 4.2],
    [[-24, 24, 64], [24, 24, 64], 3.6],
    [[-24, 22, 92], [24, 22, 92], 3.5],
    [[-36, 18, 104], [36, 20, 108], 4.5],
    [[-24, 23, 142], [24, 23, 142], 3.8],
    [[-24, 25, 166], [24, 25, 166], 3.6],
    [[36, 22, 52], [84, 22, 52], 2.6],
    [[36, 24, 82], [84, 24, 108], 3.2],
    [[36, 20, 108], [84, 20, 108], 2.6],
    [[36, 21, 132], [84, 22, 154], 3.0],
    // Outer Industrial & Waterfront skyline cables (visible from Rain Lake Skyline!)
    [[-152, 25, 54], [-84, 19, 52], 4.2],
    [[152, 22, 54], [84, 22, 52], 4.0],
    [[-162, 32, 190], [-94, 30, 190], 4.6],
    [[-94, 30, 190], [-46, 32, 188], 3.8],
    [[-46, 32, 188], [0, 24, 192], 3.4],
    [[0, 24, 192], [46, 32, 188], 3.4],
    [[46, 32, 188], [94, 30, 190], 3.8],
    [[94, 30, 190], [162, 32, 190], 4.6],
    [[-28, 19, 192], [28, 19, 192], 3.0],
    [[-112, 29, -112], [-154, 26, -112], 3.2],
    [[112, 29, -112], [156, 26, -112], 3.2],
    // High-altitude skyscraper-to-skyscraper catenary web (strictly bounded to actual tower heights!)
    [[44, 42, 57], [84, 44, 57], 3.4],
    [[44, 24, 95], [84, 34, 95], 3.2],
    [[44, 15.5, 133], [84, 28, 133], 2.8],
    [[44, 13.5, 169], [84, 22, 169], 2.5],
    [[44, 43, 57], [84, 30, 133], 4.6],
    [[84, 36, 95], [44, 14, 169], 4.2],
    [[0, 68, -138], [-34, 58, -152], 4.2],
    [[0, 68, -138], [34, 58, -152], 4.2],
    [[-46, 56, -174], [46, 58, -174], 6.4],
    [[-48, 50, -92], [48, 52, -92], 5.8],
    [[-46, 46, -44], [46, 46, -44], 5.4],
    [[-82, 48, -156], [-34, 58, -152], 4.2],
    [[82, 48, -156], [34, 58, -152], 4.2],
    [[-82, 44, -46], [82, 44, -46], 7.0],
    [[-162, 52, 190], [-70, 54, 190], 5.5],
    [[-70, 54, 190], [46, 56, 188], 6.0],
    [[46, 56, 188], [162, 52, 190], 5.5],
    // Guy-wire spans anchoring canyon diagonal antenna brackets (Ref 04 overhead web density)
    [[53.53, 45.45, 57], [77.07, 39.95, 95], 3.1],
    [[74.57, 46.95, 57], [50.93, 26.95, 95], 2.8],
    [[50.93, 26.95, 95], [76.97, 32.95, 133], 2.6],
    [[-24.77, 52.45, -152], [0, 56, -138], 2.4],
    [[24.77, 52.45, -152], [0, 56, -138], 2.4],
    [[-34.47, 45.45, -42], [34.47, 45.45, -42], 4.8],
  ];

  const cableSegsPerSpan = 10;
  const cablePositions = new Float32Array(cableSpans.length * cableSegsPerSpan * 2 * 3);
  let ci = 0;
  for (const [a, c, sag] of cableSpans) {
    for (let s = 0; s < cableSegsPerSpan; s++) {
      const t0 = s / cableSegsPerSpan;
      const t1 = (s + 1) / cableSegsPerSpan;
      const x0 = a[0] + (c[0] - a[0]) * t0;
      const y0 = a[1] + (c[1] - a[1]) * t0 - Math.sin(t0 * Math.PI) * sag;
      const z0 = a[2] + (c[2] - a[2]) * t0;
      const x1 = a[0] + (c[0] - a[0]) * t1;
      const y1 = a[1] + (c[1] - a[1]) * t1 - Math.sin(t1 * Math.PI) * sag;
      const z1 = a[2] + (c[2] - a[2]) * t1;
      cablePositions[ci++] = x0;
      cablePositions[ci++] = y0;
      cablePositions[ci++] = z0;
      cablePositions[ci++] = x1;
      cablePositions[ci++] = y1;
      cablePositions[ci++] = z1;
    }
  }
  const cableGeo = new THREE.BufferGeometry();
  cableGeo.setAttribute('position', new THREE.BufferAttribute(cablePositions, 3));
  const cableMat = new THREE.LineBasicMaterial({
    color: 0x0d121c,
    transparent: true,
    opacity: 0.82,
  });
  disposableGeos.push(cableGeo);
  disposableMats.push(cableMat);
  const cablesObj = new THREE.LineSegments(cableGeo, cableMat);
  cablesObj.userData.isStageProp = true;
  group.add(cablesObj);

  // -------------------------------------------------------------------------
  // 7. Camera-Tracking Animated Diagonal Falling Rain Curtain (Refs 1, 2, 6)
  // -------------------------------------------------------------------------
  const rainCount = 2100;
  const rainSpanXZ = 175;
  const rainHeight = 96;
  const rainSeeds = new Float32Array(rainCount * 4);
  const rainPos = new Float32Array(rainCount * 2 * 3);

  for (let i = 0; i < rainCount; i++) {
    const rx = (rand() - 0.5) * rainSpanXZ;
    const ry = rand() * rainHeight;
    const rz = (rand() - 0.5) * rainSpanXZ;
    const len = 3.2 + rand() * 4.2;
    rainSeeds[i * 4 + 0] = rx;
    rainSeeds[i * 4 + 1] = ry;
    rainSeeds[i * 4 + 2] = rz;
    rainSeeds[i * 4 + 3] = len;

    rainPos[i * 6 + 0] = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.65;
    rainPos[i * 6 + 4] = ry + len;
    rainPos[i * 6 + 5] = rz - 0.2;
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xd0e2f6,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  disposableGeos.push(rainGeo);
  disposableMats.push(rainMat);
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.userData.isStageProp = true;
  group.add(rainLines);

  // -------------------------------------------------------------------------
  // 8. Rising Industrial Alley & Ramen-Stall Steam Plumes (living street atmosphere!)
  // Soft radial mist puffs drifting gently upward from Neon Market stalls, Bathhouse,
  // Spire Canyon pipe manifolds, West Pipeworks, and Citadel forecourt grates.
  // -------------------------------------------------------------------------
  const makeSteamPuffTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
    g.addColorStop(0, 'rgba(232, 240, 248, 0.55)');
    g.addColorStop(0.45, 'rgba(205, 220, 236, 0.24)');
    g.addColorStop(1, 'rgba(180, 200, 220, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const steamVentAnchors: Array<[number, number, number]> = [
    // Neon Market ramen stalls, izakayas & Steam Boiler Bathhouse
    [-74, 3.2, 65],
    [-54, 3.2, 103],
    [-74, 3.2, 103],
    [-51, 3.4, 133],
    [-64, 2.8, 76],
    [-64, 2.8, 114],
    [-64, 2.8, 152],
    [-35, 3.2, 125],
    // East Spire Canyon & Tenement pipe vents
    [64, 2.8, 76],
    [64, 2.8, 114],
    [64, 2.8, 152],
    [53, 3.4, 57],
    [75, 3.4, 95],
    [53, 3.4, 141],
    // Grand Canal sluice & harbor waterfront grates
    [-22, 2.8, 76],
    [22, 2.8, 76],
    [-22, 2.8, 134],
    [22, 2.8, 134],
    // Citadel Processional Forecourt & North Wards
    [-22, 3.6, -42],
    [22, 3.6, -42],
    [-108, 3.6, -48],
    [106, 3.6, -34],
    // West Pipeworks & East Harbor industrial manifolds
    [-172, 3.4, 65],
    [-172, 3.4, 103],
    [-172, 3.4, 141],
    [172, 3.4, 103],
    [172, 3.4, 141],
  ];

  const puffsPerVent = 6;
  const steamTotal = steamVentAnchors.length * puffsPerVent;
  const steamBase = new Float32Array(steamTotal * 4); // x, y, z, phase
  const steamPos = new Float32Array(steamTotal * 3);
  for (let v = 0; v < steamVentAnchors.length; v++) {
    const [vx, vy, vz] = steamVentAnchors[v];
    for (let p = 0; p < puffsPerVent; p++) {
      const idx = v * puffsPerVent + p;
      const phase = (p / puffsPerVent) + rand() * 0.14;
      steamBase[idx * 4 + 0] = vx + (rand() - 0.5) * 1.6;
      steamBase[idx * 4 + 1] = vy;
      steamBase[idx * 4 + 2] = vz + (rand() - 0.5) * 1.6;
      steamBase[idx * 4 + 3] = phase;
      steamPos[idx * 3 + 0] = steamBase[idx * 4 + 0];
      steamPos[idx * 3 + 1] = vy + (phase % 1) * 12;
      steamPos[idx * 3 + 2] = steamBase[idx * 4 + 2];
    }
  }
  const steamTex = makeSteamPuffTexture();
  disposableTexs.push(steamTex);
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamMat = new THREE.PointsMaterial({
    map: steamTex,
    color: 0xdce7f3,
    size: 7.5,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  disposableGeos.push(steamGeo);
  disposableMats.push(steamMat);
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  steamPoints.userData.isStageProp = true;
  group.add(steamPoints);

  // -------------------------------------------------------------------------
  // 9. Lakefront & Valley Low Mist Bank Ribbons (Ref 2 Jiraiya Lake Skyline mist pooling)
  // -------------------------------------------------------------------------
  const makeHorizonMistTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 86, 12, 128, 76, 120);
    g.addColorStop(0.0, 'rgba(218, 226, 236, 0.52)');
    g.addColorStop(0.55, 'rgba(182, 196, 212, 0.24)');
    g.addColorStop(1.0, 'rgba(160, 176, 194, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const harborMistTex = makeHorizonMistTexture();
  disposableTexs.push(harborMistTex);
  const harborMistMat = new THREE.MeshBasicMaterial({
    map: harborMistTex,
    color: 0x7b8b9e,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(harborMistMat);
  const mistRibbonPlaneGeo = new THREE.PlaneGeometry(140, 24);
  disposableGeos.push(mistRibbonPlaneGeo);
  const mistRibbonConfigs: Array<[number, number, number, number]> = [
    [-130, 8.2, 206, 0.04],
    [0, 8.6, 210, 0],
    [130, 8.2, 206, -0.04],
    [-85, 7.0, 236, 0.08],
    [78, 7.0, 236, -0.08],
    [0, 9.8, 32, 0],
    [-110, 10.2, 18, 0.05],
    [110, 10.2, 18, -0.05],
  ];
  for (const [mx, my, mz, ry] of mistRibbonConfigs) {
    const mMesh = new THREE.Mesh(mistRibbonPlaneGeo, harborMistMat);
    mMesh.position.set(mx, my, mz);
    mMesh.rotation.y = ry;
    mMesh.userData.isStageProp = true;
    group.add(mMesh);
  }

  // -------------------------------------------------------------------------
  // 10. World-Locked Ground Rain-Splash Rings (Street-Level Immersion!)
  // Pops concentric expanding splash rings across wet sidewalks, roads, bridges,
  // and canal surfaces within 28m of the player camera (auto-hidden at altitude).
  // -------------------------------------------------------------------------
  const makeRainSplashTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 64, 64);
    // Crisp outer splash ripple ring
    ctx.strokeStyle = 'rgba(218, 236, 255, 0.88)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(32, 32, 23, 0, Math.PI * 2);
    ctx.stroke();
    // Soft secondary inner ring
    ctx.strokeStyle = 'rgba(182, 214, 246, 0.45)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(32, 32, 13.5, 0, Math.PI * 2);
    ctx.stroke();
    // Subtle central impact droplet highlight
    const g = ctx.createRadialGradient(32, 32, 0.5, 32, 32, 7.5);
    g.addColorStop(0, 'rgba(235, 246, 255, 0.72)');
    g.addColorStop(1, 'rgba(200, 224, 250, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(22, 22, 20, 20);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const splashTex = makeRainSplashTexture();
  disposableTexs.push(splashTex);
  const splashGeo = new THREE.PlaneGeometry(1, 1);
  splashGeo.rotateX(-Math.PI * 0.5);
  const splashMat = new THREE.MeshBasicMaterial({
    map: splashTex,
    color: 0xd0e6ff,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  disposableGeos.push(splashGeo);
  disposableMats.push(splashMat);

  const splashGridN = 12;
  const splashCount = splashGridN * splashGridN;
  const splashCellSize = 4.4;
  const splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, splashCount);
  splashMesh.frustumCulled = false;
  splashMesh.userData.isStageProp = true;
  group.add(splashMesh);

  // Pre-allocated scratch transforms for zero per-frame GC allocations
  const _splashMat4 = new THREE.Matrix4();
  const _splashPos = new THREE.Vector3();
  const _splashQuat = new THREE.Quaternion();
  const _splashScale = new THREE.Vector3();
  const _splashColor = new THREE.Color();
  const _splashBaseColor = new THREE.Color(0xcde4ff);
  const _splashDuskColor = new THREE.Color(0xd2c4f6);
  let _splashDuskBlend = 0;

  // Deterministic 2D integer hash in [0, 1)
  const hashCell = (ix: number, iz: number, salt: number): number => {
    const n = Math.sin(ix * 127.1 + iz * 311.7 + salt * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  const silDayColor = new THREE.Color(0x2b3646);
  const silDuskColor = new THREE.Color(0x261d46);
  const mistDayColor = new THREE.Color(0x7b8b9e);
  const mistDuskColor = new THREE.Color(0x6b519c);

  return {
    group,
    emissiveMaterials,
    opaqueMaterials,
    update(elapsedSec: number, cameraPos: THREE.Vector3, terrain?: OpenWorldTerrain) {
      const lowStreetCam = cameraPos.y < 14;
      rainLines.position.set(
        cameraPos.x,
        Math.max(0, cameraPos.y - (lowStreetCam ? 10 : 36)),
        cameraPos.z,
      );
      rainMat.opacity = lowStreetCam ? 0.54 : 0.45;

      const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const fallOffset = elapsedSec * 50.0;
      for (let i = 0; i < rainCount; i++) {
        const rx = rainSeeds[i * 4 + 0];
        const baseY = rainSeeds[i * 4 + 1];
        const rz = rainSeeds[i * 4 + 2];
        const len = rainSeeds[i * 4 + 3];
        const y = ((baseY - fallOffset) % rainHeight + rainHeight) % rainHeight;
        posAttr.setXYZ(i * 2, rx, y, rz);
        posAttr.setXYZ(i * 2 + 1, rx - 0.65, y + len, rz - 0.2);
      }
      posAttr.needsUpdate = true;

      // Gently animate rising industrial steam plumes drifting with the rain breeze
      const steamAttr = steamGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < steamTotal; i++) {
        const bx = steamBase[i * 4 + 0];
        const by = steamBase[i * 4 + 1];
        const bz = steamBase[i * 4 + 2];
        const phase = steamBase[i * 4 + 3];
        const t = (phase + elapsedSec * 0.14) % 1;
        const driftX = Math.sin(elapsedSec * 0.7 + i * 0.6) * 0.9 * t - 1.1 * t;
        const driftZ = Math.cos(elapsedSec * 0.55 + i * 0.9) * 0.7 * t;
        steamAttr.setXYZ(i, bx + driftX, by + t * 13.5, bz + driftZ);
      }
      steamAttr.needsUpdate = true;

      // World-locked ground rain-splash rings when near street level (cameraPos.y < 32m)
      const showSplashes = cameraPos.y < 32;
      splashMesh.visible = showSplashes;
      if (showSplashes) {
        const baseCellX = Math.floor(cameraPos.x / splashCellSize);
        const baseCellZ = Math.floor(cameraPos.z / splashCellSize);
        const halfN = splashGridN >> 1;
        const waterY = terrain ? terrain.waterLevel + 0.05 : 0.05;
        let idx = 0;
        for (let gx = -halfN; gx < halfN; gx++) {
          const cx = baseCellX + gx;
          for (let gz = -halfN; gz < halfN; gz++) {
            const cz = baseCellZ + gz;
            const speed = 1.9 + hashCell(cx, cz, 1) * 1.1;
            const phase = hashCell(cx, cz, 2);
            const rawCycle = elapsedSec * speed + phase;
            const epoch = Math.floor(rawCycle);
            const cycle = rawCycle - epoch;
            // Re-jitter drop landing spot inside the cell on each splash epoch!
            const wx = (cx + 0.15 + hashCell(cx + epoch * 13, cz - epoch * 7, 3) * 0.7) * splashCellSize;
            const wz = (cz + 0.15 + hashCell(cx - epoch * 11, cz + epoch * 17, 4) * 0.7) * splashCellSize;
            const dx = wx - cameraPos.x;
            const dz = wz - cameraPos.z;
            const distSq = dx * dx + dz * dz;
            const distFade = Math.max(0, 1 - distSq / (28 * 28));
            const surfaceY = terrain ? sampleAmegakureWalkSurfaceY(terrain, wx, wz) : 2.65;
            const splashY = Math.max(waterY, surfaceY + 0.055);
            const radius = 0.18 + cycle * 0.56;
            const fade = Math.sin(cycle * Math.PI) * (1 - cycle * 0.45) * distFade;
            _splashPos.set(wx, splashY, wz);
            _splashScale.set(radius, 1, radius);
            _splashMat4.compose(_splashPos, _splashQuat, _splashScale);
            splashMesh.setMatrixAt(idx, _splashMat4);
            _splashColor
              .copy(_splashBaseColor)
              .lerp(_splashDuskColor, _splashDuskBlend)
              .multiplyScalar(fade);
            splashMesh.setColorAt(idx, _splashColor);
            idx++;
          }
        }
        splashMesh.instanceMatrix.needsUpdate = true;
        if (splashMesh.instanceColor) splashMesh.instanceColor.needsUpdate = true;
      }
    },
    setSkyBlend(
      duskBlend: number,
      rainColorRgb: { r: number; g: number; b: number },
      skyTintRgb?: { r: number; g: number; b: number },
    ) {
      const b = Math.max(0, Math.min(1, duskBlend));
      _splashDuskBlend = b;
      skyDuskUniform.value = b;
      if (skyTintRgb) {
        skyMat.color.setRGB(skyTintRgb.r, skyTintRgb.g, skyTintRgb.b, THREE.SRGBColorSpace);
      } else {
        skyMat.color.setHex(0xffffff);
      }
      silMat.color.copy(silDayColor).lerp(silDuskColor, b);
      harborMistMat.color.copy(mistDayColor).lerp(mistDuskColor, b);
      harborMistMat.opacity = 0.36 + 0.08 * b;
      rainMat.color.setRGB(rainColorRgb.r, rainColorRgb.g, rainColorRgb.b, THREE.SRGBColorSpace);
      steamMat.color.setHex(b >= 0.4 ? 0xc8bbd8 : 0xdce7f3);
      steamMat.opacity = b >= 0.4 ? 0.38 : 0.3;
    },
    dispose() {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}
