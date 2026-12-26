import * as THREE from 'three';
import { NarutoPieceId } from './narutoKitSpecs';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import { BuiltNarutoPiece } from './buildHiddenCloudPieces';
import {
  createBeveledSteelBlockMesh,
  createBeveledSteelDrumMesh,
  createSteelHBeamColumn,
  createSupplyCrate,
  makeKumoMesh,
} from './kumoGeometryHelpers';
import {
  createBeveledAdobeMesh,
  createBeveledDrumMesh,
  createSunaBanner,
  createSunaLantern,
  createSunaShadeCanopy,
  createSunaUtilityPole,
  createSunaWaterJar,
  createSunaWindTurbine,
  makeSunaMesh,
} from './sunaGeometryHelpers';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createChiseledRockMesh,
  createKonohaHipRoof,
  createKonohaLantern,
  createKonohaPipeCluster,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import {
  createBeveledKiriBlockMesh,
  createBeveledKiriDrumMesh,
  createKiriBanner,
  createKiriLantern,
  createMistPlumeCluster,
  makeKiriMesh,
} from './kiriGeometryHelpers';
import {
  createBeveledIwaBlockMesh,
  createBeveledIwaDrumMesh,
  createEarthCrestMedallion,
  createIwaBanner,
  createIwaLantern,
  createIwaShrubCluster,
  makeIwaMesh,
} from './iwaGeometryHelpers';
import {
  buildAAABambooStalk,
  buildAAABroadleafTree,
  buildAAABush,
  buildAAACanalReedTussock,
  buildAAACanyonJuniper,
  buildAAADatePalm,
  buildAAADesertAgave,
  buildAAAGrassCluster,
  buildAAALilyPadWithLotus,
  buildAAAMushroomCluster,
  buildAAANiwakiPine,
  buildAAAPebbleCluster,
  buildAAARainforestFern,
  buildAAARock,
  createFoliageCloudGeo,
  getFoliageMaterials,
  RockBiomeStyle,
} from './narutoFoliageEngine';

// ============================================================================
// SHARED PROCEDURAL PROP & BOTANICAL MICRO-HELPERS
// ============================================================================

function addPropEdges(
  mesh: THREE.Mesh,
  inkLine: THREE.LineBasicMaterial,
  threshold = 28,
): void {
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), inkLine);
  edges.name = 'Ink_Edges';
  edges.renderOrder = 2;
  mesh.add(edges);
}

function makePropMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial | null,
  name: string,
  threshold = 30,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  if (inkLine) addPropEdges(m, inkLine, threshold);
  return m;
}

/** Sculpted chiseled Voronoi-faceted geological rock (replaces round blobby potatoes!). */
function createSculptedRock(
  rx: number,
  ry: number,
  rz: number,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  seed: number,
  name = 'Sculpted_Rock',
  style: RockBiomeStyle = 'granite',
): THREE.Group {
  return buildAAARock({
    rx,
    ry: ry * 0.62,
    rz,
    style,
    mat,
    inkLine,
    seed,
    name,
  });
}

/** Spoked wooden handcart / yatai / ore-cart wheel with metal tire band. */
function createSpokedWheel(
  radius: number,
  width: number,
  woodMat: THREE.Material,
  ironMat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  spokes = 6,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Spoked_Wheel';

  const rim = makePropMesh(
    new THREE.TorusGeometry(radius, width * 0.38, 8, 18),
    woodMat,
    inkLine,
    'Wheel_Rim',
    35,
  );
  g.add(rim);

  const tire = makePropMesh(
    new THREE.TorusGeometry(radius + width * 0.16, width * 0.18, 6, 18),
    ironMat,
    null,
    'Wheel_Tire',
  );
  g.add(tire);

  const hub = makePropMesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width * 1.35, 10),
    ironMat,
    inkLine,
    'Wheel_Hub',
  );
  hub.rotation.x = Math.PI / 2;
  g.add(hub);

  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI;
    const spoke = makePropMesh(
      new THREE.CylinderGeometry(width * 0.16, width * 0.16, radius * 1.88, 6),
      woodMat,
      null,
      'Wheel_Spoke',
    );
    spoke.rotation.z = a;
    g.add(spoke);
  }
  return g;
}

/** Tapered stave barrel with raised iron or rope hoops. */
function createHoopBarrel(
  radius: number,
  height: number,
  bodyMat: THREE.Material,
  hoopMat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  name = 'Hoop_Barrel',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(radius * 0.82, 0),
    new THREE.Vector2(radius * 0.96, height * 0.28),
    new THREE.Vector2(radius, height * 0.5),
    new THREE.Vector2(radius * 0.96, height * 0.72),
    new THREE.Vector2(radius * 0.82, height),
    new THREE.Vector2(0.01, height),
  ];
  const body = makePropMesh(new THREE.LatheGeometry(pts, 14), bodyMat, inkLine, `${name}_Body`, 32);
  g.add(body);

  for (const frac of [0.22, 0.5, 0.78]) {
    const rBand = frac === 0.5 ? radius * 1.02 : radius * 0.94;
    const band = makePropMesh(
      new THREE.CylinderGeometry(rBand, rBand, height * 0.075, 14, 1, true),
      hoopMat,
      null,
      `${name}_Hoop`,
    );
    band.position.y = height * frac;
    g.add(band);
  }
  return g;
}



/** Stacked stone trail cairn. */
function createStoneCairn(
  scale: number,
  rockMat: THREE.Material,
  darkMat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  seed = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Trail_Stone_Cairn';
  let y = 0;
  const tiers = [0.34, 0.26, 0.2, 0.14];
  tiers.forEach((r, idx) => {
    const h = r * 0.72 * scale;
    const stone = createSculptedRock(
      r * scale,
      h,
      r * 0.88 * scale,
      idx % 2 === 0 ? rockMat : darkMat,
      inkLine,
      seed + idx * 2.1,
      `Cairn_Stone_${idx}`,
    );
    stone.position.set((idx % 2 === 0 ? 1 : -1) * 0.015 * scale, y, 0);
    g.add(stone);
    y += h * 0.78;
  });
  return g;
}

// ============================================================================
// AAA PROP CRAFTSMANSHIP MICRO-HELPERS (FLAMES, BLADES, TORO, CABLES, CLAY)
// ============================================================================

interface PropDetailMaterials {
  flameOuter: THREE.MeshStandardMaterial;
  flameInner: THREE.MeshStandardMaterial;
  charcoalEmber: THREE.MeshStandardMaterial;
  charcoalDark: THREE.MeshStandardMaterial;
  terracottaClay: THREE.MeshStandardMaterial;
  stonewareClay: THREE.MeshStandardMaterial;
  clayBandCrimson: THREE.MeshStandardMaterial;
  clayBandOchre: THREE.MeshStandardMaterial;
  shimenawaRope: THREE.MeshStandardMaterial;
  shidePaper: THREE.MeshStandardMaterial;
  leatherStrap: THREE.MeshStandardMaterial;
  inkText: THREE.MeshStandardMaterial;
  waxSealRed: THREE.MeshStandardMaterial;
  kumoCloudBanner: THREE.MeshStandardMaterial;
}

let cachedPropMats: PropDetailMaterials | null = null;

function createKumoBannerCanvasMat(): THREE.MeshStandardMaterial {
  if (typeof document === 'undefined') {
    return new THREE.MeshStandardMaterial({ color: 0xf4f3ee, roughness: 0.85, metalness: 0.02 });
  }
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (!ctx) {
    return new THREE.MeshStandardMaterial({ color: 0xf4f3ee, roughness: 0.85, metalness: 0.02 });
  }
  // Crisp ivory ceremonial cloth
  ctx.fillStyle = '#f3f1ea';
  ctx.fillRect(0, 0, c.width, c.height);

  // Steel-blue & Raikage gold border trim
  ctx.strokeStyle = '#385772';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 12, c.width - 20, c.height - 24);
  ctx.strokeStyle = '#d9b44a';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 22, c.width - 40, c.height - 44);

  // Upper & lower Kumogakure header bands
  ctx.fillStyle = '#2d4760';
  ctx.fillRect(22, 46, c.width - 44, 24);
  ctx.fillRect(22, c.height - 76, c.width - 44, 24);

  // Central Kumogakure Cloud Emblem medallion
  const cx = c.width / 2;
  const cy = c.height * 0.44;
  ctx.fillStyle = '#2d4760';
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e2be56';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Stylized three-lobe cloud silhouette inside medallion
  ctx.fillStyle = '#f6f5f0';
  ctx.beginPath();
  ctx.arc(cx - 20, cy + 6, 18, 0, Math.PI * 2);
  ctx.arc(cx + 2, cy - 6, 22, 0, Math.PI * 2);
  ctx.arc(cx + 22, cy + 8, 16, 0, Math.PI * 2);
  ctx.fillRect(cx - 22, cy + 6, 44, 18);
  ctx.fill();

  // Subtle lightning bar under cloud
  ctx.fillStyle = '#e2be56';
  ctx.fillRect(cx - 28, cy + 32, 56, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.84,
    metalness: 0.02,
  });
}

function getPropDetailMaterials(): PropDetailMaterials {
  if (cachedPropMats) return cachedPropMats;
  cachedPropMats = {
    flameOuter: new THREE.MeshStandardMaterial({
      color: 0xff6a1a,
      emissive: 0xe84b0c,
      emissiveIntensity: 0.95,
      roughness: 0.4,
      metalness: 0.0,
    }),
    flameInner: new THREE.MeshStandardMaterial({
      color: 0xffe27a,
      emissive: 0xffb830,
      emissiveIntensity: 1.25,
      roughness: 0.3,
      metalness: 0.0,
    }),
    charcoalEmber: new THREE.MeshStandardMaterial({
      color: 0xd94414,
      emissive: 0xc93008,
      emissiveIntensity: 0.9,
      roughness: 0.85,
      metalness: 0.02,
    }),
    charcoalDark: new THREE.MeshStandardMaterial({
      color: 0x262120,
      roughness: 0.95,
      metalness: 0.04,
    }),
    terracottaClay: new THREE.MeshStandardMaterial({
      color: 0xb95f3c,
      roughness: 0.78,
      metalness: 0.03,
    }),
    stonewareClay: new THREE.MeshStandardMaterial({
      color: 0xd1c5b0,
      roughness: 0.72,
      metalness: 0.04,
    }),
    clayBandCrimson: new THREE.MeshStandardMaterial({
      color: 0x873228,
      roughness: 0.76,
      metalness: 0.02,
    }),
    clayBandOchre: new THREE.MeshStandardMaterial({
      color: 0xd19449,
      roughness: 0.74,
      metalness: 0.03,
    }),
    shimenawaRope: new THREE.MeshStandardMaterial({
      color: 0xc8ae74,
      roughness: 0.94,
      metalness: 0.01,
    }),
    shidePaper: new THREE.MeshStandardMaterial({
      color: 0xf7f5ee,
      roughness: 0.78,
      metalness: 0.01,
      side: THREE.DoubleSide,
    }),
    leatherStrap: new THREE.MeshStandardMaterial({
      color: 0x452d1d,
      roughness: 0.82,
      metalness: 0.05,
    }),
    inkText: new THREE.MeshStandardMaterial({
      color: 0x2a2522,
      roughness: 0.9,
      metalness: 0.0,
    }),
    waxSealRed: new THREE.MeshStandardMaterial({
      color: 0xc4342d,
      roughness: 0.6,
      metalness: 0.04,
    }),
    kumoCloudBanner: createKumoBannerCanvasMat(),
  };
  return cachedPropMats;
}

/** Multi-tongue glowing stylized anime fire over a bed of sculpted glowing coals. */
function createStylizedFlame(
  scale = 1.0,
  seed = 1,
): { group: THREE.Group; beaconMesh: THREE.Mesh } {
  const m = getPropDetailMaterials();
  const g = new THREE.Group();
  g.name = 'Stylized_Brazier_Fire';

  // Mound of dark charcoal & glowing embers at base
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed;
    const dist = i === 0 ? 0 : 0.14 * scale;
    const coal = new THREE.Mesh(
      new THREE.DodecahedronGeometry((0.085 + (i % 2) * 0.02) * scale, 0),
      i % 2 === 0 ? m.charcoalEmber : m.charcoalDark,
    );
    coal.scale.set(1.1, 0.58, 1.0);
    coal.position.set(Math.cos(a) * dist, 0.04 * scale, Math.sin(a) * dist);
    g.add(coal);
  }

  // Outer sweeping amber-orange flame tongues
  const makeTongueGeo = (r: number, h: number, bendX: number, bendZ: number) => {
    const geo = new THREE.ConeGeometry(r, h, 7, 4);
    geo.translate(0, h * 0.5, 0);
    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = Math.max(0, Math.min(1, y / h));
      const swell = Math.sin(t * Math.PI * 0.85) * 0.35 + (1 - t);
      pos.setX(i, pos.getX(i) * swell + Math.pow(t, 1.7) * bendX);
      pos.setZ(i, pos.getZ(i) * swell + Math.pow(t, 1.7) * bendZ);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const mainFlame = new THREE.Mesh(
    makeTongueGeo(0.22 * scale, 0.66 * scale, 0.05 * scale, -0.03 * scale),
    m.flameOuter,
  );
  mainFlame.name = 'Flame_Core_Outer';
  mainFlame.position.y = 0.03 * scale;
  g.add(mainFlame);

  for (let t = 0; t < 4; t++) {
    const a = (t / 4) * Math.PI * 2 + seed * 0.7;
    const sub = new THREE.Mesh(
      makeTongueGeo(0.13 * scale, (0.42 + (t % 2) * 0.12) * scale, Math.cos(a) * 0.09 * scale, Math.sin(a) * 0.09 * scale),
      m.flameOuter,
    );
    sub.position.set(Math.cos(a) * 0.09 * scale, 0.04 * scale, Math.sin(a) * 0.09 * scale);
    g.add(sub);
  }

  // Bright golden-yellow inner flame heart (pulsed as beaconMesh)
  const innerCore = new THREE.Mesh(
    makeTongueGeo(0.13 * scale, 0.44 * scale, -0.02 * scale, 0.02 * scale),
    m.flameInner,
  );
  innerCore.name = 'Flame_Core_Inner';
  innerCore.position.y = 0.06 * scale;
  g.add(innerCore);

  return { group: g, beaconMesh: innerCore };
}

/** Authentic forged shinobi blade (curved Kumogakure katana or notched Kirigakure broadblade). */
function createShinobiSword(
  style: 'kumo' | 'kiri',
  length: number,
  steelMat: THREE.Material,
  accentMat: THREE.Material,
  wrapMat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
): THREE.Group {
  const g = new THREE.Group();
  g.name = style === 'kumo' ? 'Kumo_Shinobi_Blade' : 'Kiri_Greatblade';

  const shape = new THREE.Shape();
  if (style === 'kumo') {
    // Sleek slightly curved shinobi katana blade with diagonal kissaki tip
    const bl = length * 0.76;
    shape.moveTo(0, -0.032);
    shape.lineTo(bl * 0.86, -0.026);
    shape.lineTo(bl, 0.046);
    shape.lineTo(bl * 0.72, 0.042);
    shape.lineTo(0, 0.036);
    shape.closePath();
  } else {
    // Iconic Seven-Swordsmen broad executioner greatblade with semicircular upper notch & pointed nose
    const bl = length * 0.74;
    shape.moveTo(0, -0.095);
    shape.lineTo(bl * 0.82, -0.105);
    shape.lineTo(bl, 0.015);
    shape.lineTo(bl * 0.86, 0.115);
    shape.lineTo(bl * 0.56, 0.11);
    shape.quadraticCurveTo(bl * 0.48, 0.025, bl * 0.38, 0.108);
    shape.lineTo(0, 0.095);
    shape.closePath();
  }

  const bladeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: style === 'kumo' ? 0.022 : 0.03,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  bladeGeo.translate(-length * 0.24, 0, style === 'kumo' ? -0.011 : -0.015);
  const bladeMesh = makePropMesh(bladeGeo, steelMat, inkLine, 'Forged_Blade', 36);
  g.add(bladeMesh);

  // Forged oval tsuba crossguard
  const tsuba = makePropMesh(
    new THREE.CylinderGeometry(style === 'kumo' ? 0.072 : 0.125, style === 'kumo' ? 0.072 : 0.125, 0.026, 10),
    accentMat,
    inkLine,
    'Sword_Tsuba',
    35,
  );
  tsuba.rotation.z = Math.PI / 2;
  tsuba.position.set(-length * 0.25, 0, 0);
  g.add(tsuba);

  // Wrapped hilt + pommel cap
  const hiltLen = length * 0.24;
  const hilt = makePropMesh(
    new THREE.CylinderGeometry(0.028, 0.032, hiltLen, 8),
    wrapMat,
    null,
    'Sword_Hilt',
  );
  hilt.rotation.z = Math.PI / 2;
  hilt.position.set(-length * 0.25 - hiltLen * 0.52, 0, 0);
  g.add(hilt);

  for (let w = 0; w < 3; w++) {
    const band = makePropMesh(
      new THREE.TorusGeometry(0.031, 0.008, 5, 8),
      accentMat,
      null,
      'Hilt_Wrap',
    );
    band.rotation.y = Math.PI / 2;
    band.position.set(-length * 0.25 - (w + 0.7) * (hiltLen * 0.28), 0, 0);
    g.add(band);
  }

  const pommel = makePropMesh(
    new THREE.SphereGeometry(0.038, 8, 6),
    accentMat,
    null,
    'Sword_Pommel',
  );
  pommel.position.set(-length * 0.25 - hiltLen - 0.01, 0, 0);
  g.add(pommel);

  return g;
}

/** Graceful sagging catenary wire/cable between two 3D points. */
function createCatenaryCable(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  sag: number,
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const mid = p0.clone().lerp(p1, 0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
  const geo = new THREE.TubeGeometry(curve, 12, radius, 5, false);
  const m = new THREE.Mesh(geo, mat);
  m.name = 'Catenary_Power_Cable';
  m.castShadow = false;
  return m;
}

/** Authentic carved Japanese Ishidoro / Toro stone lantern with open 4-pillar firebox & Hoju lotus spire. */
function createDetailedStoneLantern(
  scale: number,
  stoneMat: THREE.Material,
  darkMat: THREE.Material,
  glowMat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  withMoss = false,
  seed = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Detailed_Stone_Lantern';

  // Hexagonal base plinth (Kiso)
  const base = makePropMesh(new THREE.CylinderGeometry(0.28 * scale, 0.37 * scale, 0.24 * scale, 6), darkMat, inkLine, 'Lantern_Kiso', 32);
  base.position.y = 0.12 * scale;
  g.add(base);

  // Carved shaft (Sao) with subtle waist ring
  const shaft = makePropMesh(new THREE.CylinderGeometry(0.115 * scale, 0.145 * scale, 0.82 * scale, 6), stoneMat, inkLine, 'Lantern_Sao', 32);
  shaft.position.y = 0.65 * scale;
  g.add(shaft);

  const ring = makePropMesh(new THREE.CylinderGeometry(0.155 * scale, 0.155 * scale, 0.08 * scale, 6), darkMat, inkLine, 'Lantern_Waist', 32);
  ring.position.y = 0.65 * scale;
  g.add(ring);

  // Flared middle platform (Chudai)
  const chudai = makePropMesh(new THREE.CylinderGeometry(0.29 * scale, 0.16 * scale, 0.14 * scale, 6), darkMat, inkLine, 'Lantern_Chudai', 32);
  chudai.position.y = 1.12 * scale;
  g.add(chudai);

  // Open firebox (Hibukuro): warm glowing inner paper core framed by 4 corner stone mullions
  const core = makePropMesh(new THREE.CylinderGeometry(0.135 * scale, 0.135 * scale, 0.3 * scale, 6), glowMat, null, 'Lantern_Firebox_Core');
  core.position.y = 1.34 * scale;
  g.add(core);

  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
    const mullion = makePropMesh(
      new THREE.BoxGeometry(0.055 * scale, 0.34 * scale, 0.055 * scale),
      stoneMat,
      inkLine,
      'Lantern_Mullion',
      38,
    );
    mullion.position.set(Math.cos(a) * 0.18 * scale, 1.35 * scale, Math.sin(a) * 0.18 * scale);
    g.add(mullion);
  }

  // Overhanging hexagonal umbrella roof (Kasa) + lotus-bud finial (Hoju)
  const kasa = makePropMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.46 * scale, -0.14 * scale),
        new THREE.Vector2(0.42 * scale, -0.08 * scale),
        new THREE.Vector2(0.28 * scale, 0.02 * scale),
        new THREE.Vector2(0.12 * scale, 0.12 * scale),
        new THREE.Vector2(0, 0.14 * scale),
      ],
      6,
    ),
    darkMat,
    inkLine,
    'Lantern_Kasa',
    30,
  );
  kasa.position.y = 1.66 * scale;
  g.add(kasa);

  const hojuBase = makePropMesh(new THREE.CylinderGeometry(0.1 * scale, 0.13 * scale, 0.06 * scale, 6), stoneMat, null, 'Lantern_Hoju_Base');
  hojuBase.position.y = 1.81 * scale;
  g.add(hojuBase);

  const hojuOrb = makePropMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.08 * scale),
        new THREE.Vector2(0.068 * scale, -0.04 * scale),
        new THREE.Vector2(0.078 * scale, 0.01 * scale),
        new THREE.Vector2(0.044 * scale, 0.05 * scale),
        new THREE.Vector2(0, 0.08 * scale),
      ],
      10,
    ),
    stoneMat,
    inkLine,
    'Lantern_Hoju_Finial',
    35,
  );
  hojuOrb.position.y = 1.91 * scale;
  g.add(hojuOrb);

  if (withMoss) {
    const kiriTone = getFoliageMaterials().species.kiriPine;
    for (const [mx, my, mz, mr, mat] of [
      [0.14 * scale, 1.66 * scale, 0.12 * scale, 0.17 * scale, kiriTone.mid],
      [-0.16 * scale, 1.64 * scale, -0.06 * scale, 0.14 * scale, kiriTone.shadow],
      [0.16 * scale, 1.16 * scale, -0.1 * scale, 0.1 * scale, kiriTone.highlight],
    ] as const) {
      const mossGeo = createFoliageCloudGeo(mr * 1.15, mr * 0.45, mr, seed * 7 + mx * 19, 1, 0.44);
      const moss = new THREE.Mesh(mossGeo, mat);
      moss.position.set(mx, my, mz);
      moss.castShadow = true;
      moss.receiveShadow = true;
      g.add(moss);
    }
  }
  return g;
}

/** Handcrafted smooth clay amphora with painted accent collar bands & twin arched loop handles. */
function createClayAmphora(
  scale: number,
  clayMat: THREE.Material,
  bandMat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  withHandles = true,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Crafted_Clay_Amphora';

  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.19 * scale, 0),
    new THREE.Vector2(0.32 * scale, 0.24 * scale),
    new THREE.Vector2(0.36 * scale, 0.52 * scale),
    new THREE.Vector2(0.28 * scale, 0.76 * scale),
    new THREE.Vector2(0.13 * scale, 0.92 * scale),
    new THREE.Vector2(0.145 * scale, 1.02 * scale),
    new THREE.Vector2(0.2 * scale, 1.08 * scale),
    new THREE.Vector2(0.16 * scale, 1.1 * scale),
  ];
  const body = makePropMesh(new THREE.LatheGeometry(pts, 18), clayMat, inkLine, 'Amphora_Body', 38);
  g.add(body);

  // Decorative painted clay shoulder bands
  for (const [by, br] of [
    [0.52 * scale, 0.366 * scale],
    [0.72 * scale, 0.302 * scale],
  ] as const) {
    const band = makePropMesh(
      new THREE.CylinderGeometry(br, br * 1.01, 0.055 * scale, 18, 1, true),
      bandMat,
      null,
      'Amphora_Band',
    );
    band.position.y = by;
    g.add(band);
  }

  if (withHandles) {
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.14 * scale, 0.98 * scale, 0),
        new THREE.Vector3(side * 0.36 * scale, 0.96 * scale, 0),
        new THREE.Vector3(side * 0.38 * scale, 0.74 * scale, 0),
        new THREE.Vector3(side * 0.29 * scale, 0.66 * scale, 0),
      ]);
      const handle = makePropMesh(new THREE.TubeGeometry(curve, 10, 0.026 * scale, 6, false), clayMat, null, 'Amphora_Handle');
      g.add(handle);
    }
  }
  return g;
}

// ============================================================================
// HIDDEN CLOUD (KUMOGAKURE) — 4 NEW PROP & FOLIAGE PACKS
// ============================================================================

function buildKumoAlpinePineGrove(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kumo;
  const root = new THREE.Group();
  root.name = 'Kumo_27_Alpine_Pine_Grove';

  // Grounded granite alpine base pad
  const pad = createBeveledSteelDrumMesh(1.62, 1.76, 0.22, p.canyonDirt, p, {
    name: 'Alpine_Ground_Pad',
    radialSegs: 12,
    bevel: 0.04,
  });
  pad.position.y = 0.11;
  root.add(pad);

  // Fractured chiseled alpine granite crag boulders
  const rocks = [
    { x: -0.68, z: -0.58, rx: 0.84, ry: 0.68, rz: 0.72, s: 1.2, moss: true },
    { x: 0.78, z: -0.42, rx: 0.7, ry: 0.54, rz: 0.64, s: 3.7, moss: false },
    { x: -0.15, z: 0.72, rx: 0.58, ry: 0.34, rz: 0.48, s: 5.4, moss: true },
    { x: 0.96, z: 0.64, rx: 0.46, ry: 0.3, rz: 0.4, s: 7.1, moss: false },
  ];
  for (const r of rocks) {
    const boulder = buildAAARock({
      rx: r.rx,
      ry: r.ry,
      rz: r.rz,
      style: 'granite',
      inkLine: p.inkLineSubtle,
      seed: r.s,
      name: 'Alpine_Granite_Crag',
      withMossCap: r.moss,
      mossSpecies: 'kumoPine',
    });
    boulder.position.set(r.x, 0.16, r.z);
    root.add(boulder);
  }

  // Trio of AAA Kumogakure Alpine Highland Cedars (distinct spire silhouettes framing granite crags!)
  const pines = [
    { x: -0.54, y: 0.2, z: -0.42, s: 1.42, dark: false, seed: 11, rotY: 0.6 },
    { x: 0.74, y: 0.2, z: -0.22, s: 1.04, dark: true, seed: 29, rotY: 2.8 },
    { x: -0.96, y: 0.18, z: 0.58, s: 0.78, dark: true, seed: 47, rotY: 4.5 },
  ];
  for (const t of pines) {
    const pine = buildAAANiwakiPine({
      species: 'kumoPine',
      scale: t.s,
      darkVariant: t.dark,
      seed: t.seed,
      highDetail: true,
    });
    pine.position.set(t.x, t.y, t.z);
    pine.rotation.y = t.rotY;
    root.add(pine);
  }

  // Multi-stem hardy Alpine Juniper & white-blossom mountain heather shrubs
  for (const [bx, bz, s, sd, bl] of [
    [0.24, 0.58, 0.5, 3, 'cream'],
    [-1.12, -0.1, 0.44, 7, 'none'],
    [0.18, -0.96, 0.52, 11, 'cream'],
  ] as const) {
    const bush = buildAAABush({ species: 'kumoPine', radius: s, seed: sd, blossoms: bl });
    bush.position.set(bx, 0.2, bz);
    root.add(bush);
  }

  // Alpine stone trail cairn with golden survey marker pin + alpine scree pebbles
  const cairn = createStoneCairn(0.95, p.alpineRock, p.plazaStone, p.inkLineSubtle, 4.2);
  cairn.position.set(0.84, 0.18, 0.72);
  root.add(cairn);

  const kumoPebbles = buildAAAPebbleCluster({
    style: 'granite',
    count: 7,
    spread: 0.62,
    scale: 0.82,
    seed: 19,
    name: 'Alpine_Grove_Pebbles',
  });
  kumoPebbles.position.set(-0.42, 0.21, 0.96);
  root.add(kumoPebbles);

  const markerPole = makeKumoMesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.82, 6),
    p.steelDark,
    p,
    { noEdges: true },
  );
  markerPole.position.set(0.84, 0.92, 0.72);
  root.add(markerPole);

  const pennant = makeKumoMesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.02),
    p.raikageGold,
    p,
    { name: 'Trail_Survey_Flag' },
  );
  pennant.position.set(0.99, 1.22, 0.72);
  root.add(pennant);

  // Curved alpine ribbon grass clusters grounding the granite crags
  for (const [gx, gz, sc, sd] of [
    [-0.12, 0.98, 1.15, 2],
    [0.54, 0.9, 1.0, 5],
    [-1.14, 0.36, 1.05, 9],
    [1.08, -0.05, 0.95, 13],
  ] as const) {
    const tuft = buildAAAGrassCluster(sc, 'kumoPine', sd);
    tuft.position.set(gx, 0.21, gz);
    root.add(tuft);
  }

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKumoLightningRodCluster(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kumo;
  const root = new THREE.Group();
  root.name = 'Kumo_28_Lightning_Arrester_Array';
  const animatedBeacons: THREE.Mesh[] = [];

  // Stepped octagonal granite & bolted steel equipment plinth
  const base = createBeveledSteelDrumMesh(1.72, 1.86, 0.28, p.plazaStone, p, {
    name: 'Arrester_Pad',
    radialSegs: 8,
    bevel: 0.04,
  });
  base.position.y = 0.14;
  root.add(base);

  const steelRim = createBeveledSteelDrumMesh(1.56, 1.62, 0.09, p.steelDark, p, {
    radialSegs: 8,
    bevel: 0.018,
  });
  steelRim.position.y = 0.32;
  root.add(steelRim);

  // Corner anchor gusset bolts around the steel rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const bolt = createBeveledSteelDrumMesh(0.055, 0.065, 0.07, p.steelTrim, p, {
      radialSegs: 6,
      bevel: 0.01,
      noEdges: true,
    });
    bolt.position.set(Math.cos(a) * 1.48, 0.37, Math.sin(a) * 1.48);
    root.add(bolt);
  }

  // Sculpted alpine granite talus boulders & mountain grass hugging the outer plinth
  for (const [rx, rz, sx, sy, sz, seed] of [
    [-1.48, -1.02, 0.56, 0.38, 0.48, 31],
    [-1.58, 0.72, 0.42, 0.28, 0.38, 47],
    [1.36, -1.16, 0.46, 0.32, 0.42, 61],
  ] as const) {
    const rock = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      style: 'granite',
      seed,
      withMossCap: true,
      mossSpecies: 'kumoPine',
    });
    rock.position.set(rx, sy * 0.42, rz);
    root.add(rock);
  }

  for (const [gx, gz, sc, seed] of [
    [-1.42, -0.35, 0.85, 11],
    [1.46, -0.42, 0.78, 19],
    [-0.95, 1.42, 0.72, 23],
  ] as const) {
    const grass = buildAAAGrassCluster(sc, 'kumoPine', seed);
    grass.position.set(gx, 0.02, gz);
    root.add(grass);
  }

  // Tripod steel lightning arrester mast with base shoes, truss collar rings & diagonal lattice X-bracing
  const mx = -0.38;
  const mz = -0.26;
  const mastH = 5.45;
  const legAngles = [0.3, 0.3 + (Math.PI * 2) / 3, 0.3 + (Math.PI * 4) / 3];

  const legPoint = (a: number, t: number): THREE.Vector3 => {
    const rad = THREE.MathUtils.lerp(0.68, 0.14, t);
    return new THREE.Vector3(mx + Math.cos(a) * rad, 0.35 + t * mastH, mz + Math.sin(a) * rad);
  };

  for (let i = 0; i < 3; i++) {
    const a = legAngles[i];
    const p0 = legPoint(a, 0);
    const p1 = legPoint(a, 1);
    const len = p0.distanceTo(p1);
    const leg = makeKumoMesh(
      new THREE.CylinderGeometry(0.052, 0.095, len, 10),
      p.steelHull,
      p,
      { name: `Tripod_Leg_${i}` },
    );
    leg.position.copy(p0).lerp(p1, 0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
    root.add(leg);

    // Bolted steel foot shoe for each tripod leg
    const foot = createBeveledSteelBlockMesh(0.24, 0.16, 0.24, p.steelDark, p, {
      cornerRadius: 0.025,
      bevelSize: 0.015,
    });
    foot.position.set(p0.x, 0.42, p0.z);
    foot.rotation.y = -a;
    root.add(foot);
  }

  // Horizontal steel truss collar rings & diagonal X-lattice braces between tripod legs
  const ringTs = [0.22, 0.5, 0.78];
  for (let rIdx = 0; rIdx < ringTs.length; rIdx++) {
    const t = ringTs[rIdx];
    const ry = 0.35 + t * mastH;
    const rRad = THREE.MathUtils.lerp(0.68, 0.14, t) + 0.04;
    const ring = makeKumoMesh(
      new THREE.TorusGeometry(rRad, 0.044, 8, 18),
      p.steelDark,
      p,
      { name: `Truss_Ring_${rIdx}` },
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(mx, ry, mz);
    root.add(ring);

    const prevT = rIdx === 0 ? 0.03 : ringTs[rIdx - 1];
    for (let i = 0; i < 3; i++) {
      const a0 = legAngles[i];
      const a1 = legAngles[(i + 1) % 3];
      for (const [ta, tb] of [
        [prevT, t],
        [t, prevT],
      ] as const) {
        const s0 = legPoint(a0, ta);
        const s1 = legPoint(a1, tb);
        const bLen = s0.distanceTo(s1);
        const brace = makeKumoMesh(
          new THREE.CylinderGeometry(0.02, 0.02, bLen, 6),
          p.steelTrim,
          p,
          { noEdges: true },
        );
        brace.position.copy(s0).lerp(s1, 0.5);
        brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), s1.clone().sub(s0).normalize());
        root.add(brace);
      }
    }
  }

  // Tensioned steel guy-wires anchoring the mast truss down to bolted turnbuckle pad shoes
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 1.35;
    const anchorX = mx + Math.cos(a) * 1.16;
    const anchorZ = mz + Math.sin(a) * 1.16;
    const shoe = createBeveledSteelBlockMesh(0.18, 0.14, 0.18, p.steelDark, p, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
    });
    shoe.position.set(anchorX, 0.4, anchorZ);
    shoe.rotation.y = -a;
    root.add(shoe);

    const pTop = new THREE.Vector3(mx + Math.cos(a) * 0.45, 3.1, mz + Math.sin(a) * 0.45);
    const pBot = new THREE.Vector3(anchorX, 0.46, anchorZ);
    const wireLen = pTop.distanceTo(pBot);
    const wire = makeKumoMesh(
      new THREE.CylinderGeometry(0.018, 0.018, wireLen, 6),
      p.steelTrim,
      p,
      { name: `Mast_Guy_Wire_${i}`, noEdges: true },
    );
    wire.position.copy(pTop).lerp(pBot, 0.5);
    wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pTop.clone().sub(pBot).normalize());
    root.add(wire);

    // Turnbuckle tensioner sleeve near base of each guy-wire
    const buckle = makeKumoMesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.28, 8),
      p.raikageGold,
      p,
      { noEdges: true },
    );
    buckle.position.copy(pBot).lerp(pTop, 0.16);
    buckle.quaternion.copy(wire.quaternion);
    root.add(buckle);
  }

  // Central conductive core rod, ceramic ribbed bell insulators, and 3-prong gold storm-capture crown
  const coreRod = makeKumoMesh(
    new THREE.CylinderGeometry(0.058, 0.088, 6.45, 12),
    p.steelTrim,
    p,
    { name: 'Lightning_Core_Rod' },
  );
  coreRod.position.set(mx, 0.34 + 3.225, mz);
  root.add(coreRod);

  const coreBaseHub = createBeveledSteelDrumMesh(0.24, 0.3, 0.28, p.steelDark, p, {
    radialSegs: 12,
    bevel: 0.03,
  });
  coreBaseHub.position.set(mx, 0.48, mz);
  root.add(coreBaseHub);

  // Stacked alternating gold flange & white porcelain bell insulator skirts
  for (let i = 0; i < 4; i++) {
    const iy = 5.05 + i * 0.36;
    const bell = createBeveledSteelDrumMesh(
      0.24 - i * 0.02,
      0.35 - i * 0.025,
      0.13,
      i % 2 === 0 ? p.raikageGold : p.bannerWhite,
      p,
      {
        name: `Insulator_Bell_${i}`,
        radialSegs: 16,
        bevel: 0.022,
      },
    );
    bell.position.set(mx, iy, mz);
    root.add(bell);

    const neck = createBeveledSteelDrumMesh(0.14, 0.15, 0.18, p.steelDark, p, {
      radialSegs: 12,
      bevel: 0.015,
      noEdges: true,
    });
    neck.position.set(mx, iy + 0.16, mz);
    root.add(neck);
  }

  // 3-prong golden lightning collector needles flaring around the summit orb
  const collectorCollar = createBeveledSteelDrumMesh(0.2, 0.22, 0.14, p.steelDark, p, {
    radialSegs: 12,
    bevel: 0.02,
  });
  collectorCollar.position.set(mx, 6.48, mz);
  root.add(collectorCollar);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const prong = makeKumoMesh(
      new THREE.ConeGeometry(0.035, 0.62, 8),
      p.raikageGold,
      p,
      { noEdges: true },
    );
    prong.position.set(mx + Math.cos(a) * 0.22, 6.72, mz + Math.sin(a) * 0.22);
    prong.rotation.order = 'YXZ';
    prong.rotation.y = -a;
    prong.rotation.z = -0.34;
    root.add(prong);
  }

  // Pulsing summit storm beacon orb
  const beacon = makeKumoMesh(
    new THREE.OctahedronGeometry(0.24, 1),
    p.beaconGlow,
    p,
    { name: 'Lightning_Arrester_Beacon', noEdges: true },
  );
  beacon.position.set(mx, 6.86, mz);
  root.add(beacon);
  animatedBeacons.push(beacon);

  // Armored Kumogakure high-voltage transformer cabinet on front-right with cooling fins, meter box & status lamp
  const tx = 0.72;
  const tz = 0.44;
  const cabPlinth = createBeveledSteelBlockMesh(1.24, 0.14, 1.06, p.steelDark, p, {
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  cabPlinth.position.set(tx, 0.42, tz);
  root.add(cabPlinth);

  const cabinet = createBeveledSteelBlockMesh(1.12, 1.54, 0.92, p.steelHull, p, {
    name: 'Transformer_Cabinet',
    cornerRadius: 0.05,
    bevelSize: 0.035,
  });
  cabinet.position.set(tx, 0.48 + 0.77, tz);
  root.add(cabinet);

  // Sloped rain-shedding steel hood cap atop transformer cabinet
  const cabCap = createBeveledSteelBlockMesh(1.22, 0.12, 1.02, p.steelDark, p, {
    cornerRadius: 0.035,
    bevelSize: 0.02,
  });
  cabCap.position.set(tx, 2.04, tz);
  root.add(cabCap);

  // Gold Kumogakure warning band + recessed vent louvers + bolted inspection hatch
  const goldBand = createBeveledSteelBlockMesh(1.16, 0.16, 0.96, p.raikageGold, p, {
    cornerRadius: 0.03,
    bevelSize: 0.015,
  });
  goldBand.position.set(tx, 1.78, tz);
  root.add(goldBand);

  for (let i = 0; i < 4; i++) {
    const fin = makeKumoMesh(
      new THREE.BoxGeometry(0.68, 0.052, 0.08),
      p.steelDark,
      p,
      { noEdges: true },
    );
    fin.position.set(tx - 0.1, 0.78 + i * 0.15, tz + 0.46);
    root.add(fin);
  }

  // Front analog voltage meter bezel & amber status pilot beacon
  const meterBox = createBeveledSteelBlockMesh(0.28, 0.34, 0.1, p.steelDark, p, {
    cornerRadius: 0.02,
    bevelSize: 0.012,
  });
  meterBox.position.set(tx + 0.34, 1.38, tz + 0.47);
  root.add(meterBox);

  const dial = makeKumoMesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.03, 12),
    p.bannerWhite,
    p,
    { noEdges: true },
  );
  dial.rotation.x = Math.PI / 2;
  dial.position.set(tx + 0.34, 1.43, tz + 0.52);
  root.add(dial);

  const pilotLamp = makeKumoMesh(
    new THREE.SphereGeometry(0.052, 10, 8),
    p.beaconGlow,
    p,
    { noEdges: true },
  );
  pilotLamp.position.set(tx + 0.34, 1.26, tz + 0.52);
  root.add(pilotLamp);
  animatedBeacons.push(pilotLamp);

  // Side transformer oil cooling radiator fins (left & right flanks)
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const radFin = createBeveledSteelBlockMesh(0.14, 0.92, 0.05, p.steelDark, p, {
        cornerRadius: 0.01,
        bevelSize: 0.008,
        noEdges: true,
      });
      radFin.position.set(tx + sx * 0.6, 1.12, tz - 0.3 + i * 0.15);
      root.add(radFin);
    }
  }

  // Twin ribbed ceramic HV bushings atop transformer + curved braided high-voltage bus cables linking to mast!
  for (const [bIdx, bx] of [
    [0, -0.28],
    [1, 0.28],
  ] as const) {
    const bushing = createBeveledSteelDrumMesh(0.085, 0.115, 0.46, p.bannerWhite, p, {
      radialSegs: 12,
      bevel: 0.02,
    });
    bushing.position.set(tx + bx, 2.3, tz);
    root.add(bushing);

    for (const ry of [2.2, 2.32, 2.44]) {
      const skirt = createBeveledSteelDrumMesh(0.135, 0.15, 0.045, p.raikageGold, p, {
        radialSegs: 12,
        bevel: 0.008,
        noEdges: true,
      });
      skirt.position.set(tx + bx, ry, tz);
      root.add(skirt);
    }

    // Sweeping curved HV bus-bar cable connecting each transformer bushing to the mast truss
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(tx + bx, 2.54, tz),
      new THREE.Vector3((tx + bx + mx) * 0.5 + bIdx * 0.14, 3.05 + bIdx * 0.18, (tz + mz) * 0.5),
      new THREE.Vector3(mx + 0.16 * (bIdx === 0 ? -1 : 1), 3.12 + bIdx * 0.14, mz + 0.12),
    ]);
    const cable = makeKumoMesh(
      new THREE.TubeGeometry(cableCurve, 14, 0.032, 8, false),
      p.steelDark,
      p,
      { name: `HV_Bus_Cable_${bIdx}`, noEdges: true },
    );
    root.add(cable);
  }

  // Armored floor cable conduit trench + copper earthing rod junction box
  const conduit = createBeveledSteelBlockMesh(1.18, 0.16, 0.3, p.steelDark, p, {
    name: 'Cable_Conduit_Trench',
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  conduit.position.set(0.16, 0.42, 0.12);
  conduit.rotation.y = -0.58;
  root.add(conduit);

  // Protective safety bollards with yellow-gold warning caps framing the transformer front corner
  const bollardCoords: Array<[number, number]> = [
    [0.12, 1.24],
    [1.24, 1.18],
    [1.46, 0.32],
  ];
  for (let i = 0; i < bollardCoords.length; i++) {
    const [bx, bz] = bollardCoords[i];
    const post = createBeveledSteelDrumMesh(0.06, 0.072, 0.68, p.steelDark, p, {
      radialSegs: 10,
      bevel: 0.015,
    });
    post.position.set(bx, 0.34 + 0.34, bz);
    root.add(post);

    const cap = createBeveledSteelDrumMesh(0.068, 0.068, 0.12, p.raikageGold, p, {
      radialSegs: 10,
      bevel: 0.012,
      noEdges: true,
    });
    cap.position.set(bx, 0.98, bz);
    root.add(cap);

    if (i < bollardCoords.length - 1) {
      const [nx, nz] = bollardCoords[i + 1];
      const chainCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx, 0.86, bz),
        new THREE.Vector3((bx + nx) * 0.5, 0.72, (bz + nz) * 0.5),
        new THREE.Vector3(nx, 0.86, nz),
      ]);
      root.add(
        makeKumoMesh(new THREE.TubeGeometry(chainCurve, 10, 0.018, 6, false), p.raikageGold, p, {
          noEdges: true,
        }),
      );
    }
  }

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons };
}

function buildKumoMountainBrazierWalk(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kumo;
  const root = new THREE.Group();
  root.name = 'Kumo_29_Alpine_Lamps_Barricade';
  const animatedBeacons: THREE.Mesh[] = [];

  // Two-tier stepped Kumogakure flagstone street curb plinth with chamfered granite border
  const baseOuter = createBeveledSteelBlockMesh(3.64, 0.14, 2.86, p.steelDark, p, {
    name: 'Walkway_Curb_Footing',
    cornerRadius: 0.09,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  baseOuter.position.y = 0.07;
  root.add(baseOuter);

  const base = createBeveledSteelBlockMesh(3.45, 0.22, 2.7, p.plazaStone, p, {
    name: 'Walkway_Curb',
    cornerRadius: 0.08,
    bevelSize: 0.03,
  });
  base.position.y = 0.15;
  root.add(base);

  // Twin H-beam Kumogakure mountain streetlamps with bolted baseplates, lightning-rod finials, gussets & protective globe cages
  for (const sx of [-1.25, 1.25]) {
    const basePlate = createBeveledSteelBlockMesh(0.46, 0.12, 0.46, p.steelDark, p, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      subtleEdges: true,
    });
    basePlate.position.set(sx, 0.3, -0.78);
    root.add(basePlate);

    // 4 corner anchor bolts on each streetlamp baseplate
    for (const bx of [-0.15, 0.15]) {
      for (const bz of [-0.15, 0.15]) {
        const bolt = makeKumoMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 6), p.raikageGold, p, { noEdges: true });
        bolt.position.set(sx + bx, 0.37, -0.78 + bz);
        root.add(bolt);
      }
    }

    const col = createSteelHBeamColumn(p, 3.35, 0.22, 0.24, p.steelHull);
    col.position.set(sx, 0.26 + 3.35 * 0.5, -0.78);
    root.add(col);

    // Golden Kumogakure lightning-rod finial & ceramic insulator ring crowning each streetlamp column
    const crownCap = createBeveledSteelDrumMesh(0.12, 0.16, 0.14, p.steelDark, p, { radialSegs: 8, bevel: 0.015 });
    crownCap.position.set(sx, 3.66, -0.78);
    root.add(crownCap);

    const spire = makeKumoMesh(new THREE.CylinderGeometry(0.012, 0.032, 0.52, 8), p.raikageGold, p, { noEdges: true });
    spire.position.set(sx, 3.96, -0.78);
    root.add(spire);

    for (const iy of [3.82, 3.96]) {
      const ins = makeKumoMesh(new THREE.TorusGeometry(0.055, 0.016, 6, 10), p.steelTrim, p, { noEdges: true });
      ins.rotation.x = Math.PI / 2;
      ins.position.set(sx, iy, -0.78);
      root.add(ins);
    }

    const dir = sx < 0 ? 1 : -1;
    // Cantilevered lamp arm + angled gusset bracket
    const arm = createBeveledSteelBlockMesh(0.75, 0.12, 0.14, p.steelDark, p, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
    });
    arm.position.set(sx + dir * 0.34, 3.45, -0.78);
    root.add(arm);

    const gusset = createBeveledSteelBlockMesh(0.46, 0.07, 0.08, p.steelDark, p);
    gusset.position.set(sx + dir * 0.22, 3.24, -0.78);
    gusset.rotation.z = dir * 0.72;
    root.add(gusset);

    const lampX = sx + dir * 0.62;
    const hood = createBeveledSteelDrumMesh(0.16, 0.32, 0.16, p.raikageGold, p, {
      radialSegs: 8,
      bevel: 0.02,
    });
    hood.position.set(lampX, 3.34, -0.78);
    root.add(hood);

    const bulb = makeKumoMesh(
      new THREE.CylinderGeometry(0.13, 0.105, 0.24, 8),
      p.emberGlow,
      p,
      { name: 'Streetlamp_Glow', noEdges: true },
    );
    bulb.position.set(lampX, 3.16, -0.78);
    root.add(bulb);
    animatedBeacons.push(bulb);

    // Lower iron cage ring & vertical lantern guard bars
    const cageRing = makeKumoMesh(new THREE.TorusGeometry(0.13, 0.016, 6, 10), p.steelDark, p, { noEdges: true });
    cageRing.rotation.x = Math.PI / 2;
    cageRing.position.set(lampX, 3.04, -0.78);
    root.add(cageRing);
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2;
      const bar = makeKumoMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 5), p.steelDark, p, { noEdges: true });
      bar.position.set(lampX + Math.cos(a) * 0.145, 3.16, -0.78 + Math.sin(a) * 0.145);
      root.add(bar);
    }
  }

  // Carved alpine stone & steel rest bench centered between the lamps
  const seat = createBeveledSteelBlockMesh(1.52, 0.14, 0.56, p.plazaStone, p, {
    name: 'Stone_Bench_Seat',
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  seat.position.set(0, 0.72, -0.58);
  root.add(seat);

  const benchBack = createBeveledSteelBlockMesh(1.48, 0.34, 0.09, p.woodTimber, p, {
    cornerRadius: 0.02,
    bevelSize: 0.015,
  });
  benchBack.position.set(0, 1.04, -0.82);
  benchBack.rotation.x = -0.14;
  root.add(benchBack);

  for (const lx of [-0.56, 0.56]) {
    const leg = createBeveledSteelBlockMesh(0.16, 0.48, 0.48, p.steelDark, p, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
    });
    leg.position.set(lx, 0.48, -0.58);
    root.add(leg);

    const armRest = createBeveledSteelBlockMesh(0.08, 0.28, 0.44, p.steelDark, p);
    armRest.position.set(lx * 1.18, 0.88, -0.6);
    root.add(armRest);
  }

  // Foreground bolted steel-and-gold Kumogakure checkpoint barricade with glowing warning beacons
  const barX = -0.22;
  const barZ = 0.68;
  for (const px of [-0.72, 0.72]) {
    const aLeg1 = createBeveledSteelBlockMesh(0.12, 0.96, 0.12, p.steelDark, p);
    aLeg1.position.set(barX + px, 0.66, barZ - 0.16);
    aLeg1.rotation.x = 0.22;
    root.add(aLeg1);

    const aLeg2 = createBeveledSteelBlockMesh(0.12, 0.96, 0.12, p.steelDark, p);
    aLeg2.position.set(barX + px, 0.66, barZ + 0.16);
    aLeg2.rotation.x = -0.22;
    root.add(aLeg2);

    const flashBase = createBeveledSteelDrumMesh(0.06, 0.08, 0.08, p.steelDark, p, { radialSegs: 8, bevel: 0.01 });
    flashBase.position.set(barX + px, 1.14, barZ);
    root.add(flashBase);
    const flashLamp = makeKumoMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 8), p.emberGlow, p, { noEdges: true });
    flashLamp.position.set(barX + px, 1.22, barZ);
    root.add(flashLamp);
    animatedBeacons.push(flashLamp);
  }
  const rail = createBeveledSteelBlockMesh(1.86, 0.28, 0.1, p.steelHull, p, {
    name: 'Security_Barricade_Rail',
    cornerRadius: 0.02,
    bevelSize: 0.015,
  });
  rail.position.set(barX, 0.92, barZ);
  root.add(rail);

  for (let i = -2; i <= 2; i++) {
    const stripe = createBeveledSteelBlockMesh(
      0.18,
      0.29,
      0.115,
      i % 2 === 0 ? p.raikageGold : p.steelDark,
      p,
      { noEdges: true, cornerRadius: 0.01, bevelSize: 0.008 },
    );
    stripe.position.set(barX + i * 0.34, 0.92, barZ);
    root.add(stripe);
  }

  // Stacked defensive sandbags & iron-bound checkpoint supply crate flanking the barricade
  const bagOffsets: readonly [number, number, number, number][] = [
    [-0.78, 0.34, 0.28, 0.12],
    [-0.36, 0.34, 0.26, -0.08],
    [0.08, 0.34, 0.3, 0.06],
    [-0.56, 0.49, 0.27, -0.05],
    [-0.14, 0.49, 0.28, 0.09],
  ];
  for (const [sbx, sby, sbz, rotY] of bagOffsets) {
    const bag = makeKumoMesh(new THREE.SphereGeometry(0.24, 10, 8), p.canyonDirt, p, { subtleEdges: true });
    bag.scale.set(1.12, 0.46, 0.68);
    bag.position.set(sbx, sby, sbz);
    bag.rotation.y = rotY;
    root.add(bag);
  }

  const checkpointCrate = createSupplyCrate(p, 0.56, 0.46, 0.52);
  checkpointCrate.position.set(1.12, 0.26 + 0.23, 0.66);
  checkpointCrate.rotation.y = -0.24;
  root.add(checkpointCrate);

  // Corner steel perimeter bollards linked by a draped catenary security chain along the front curb
  for (const bollX of [-1.44, 1.44]) {
    const bollBase = createBeveledSteelDrumMesh(0.11, 0.13, 0.08, p.steelDark, p, { radialSegs: 8, bevel: 0.012 });
    bollBase.position.set(bollX, 0.3, 1.12);
    root.add(bollBase);

    const bollPost = createBeveledSteelDrumMesh(0.068, 0.075, 0.68, p.steelHull, p, { radialSegs: 10, bevel: 0.015 });
    bollPost.position.set(bollX, 0.66, 1.12);
    root.add(bollPost);

    const bollCap = makeKumoMesh(new THREE.SphereGeometry(0.072, 10, 8), p.raikageGold, p, { noEdges: true });
    bollCap.position.set(bollX, 1.01, 1.12);
    root.add(bollCap);
  }

  const chainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.44, 0.9, 1.12),
    new THREE.Vector3(-0.72, 0.64, 1.16),
    new THREE.Vector3(0, 0.56, 1.18),
    new THREE.Vector3(0.72, 0.64, 1.16),
    new THREE.Vector3(1.44, 0.9, 1.12),
  ]);
  const safetyChain = makeKumoMesh(new THREE.TubeGeometry(chainCurve, 22, 0.022, 6, false), p.steelDark, p, { noEdges: true });
  root.add(safetyChain);

  // Sculpted alpine border boulders & grass tufts framing the curb corners
  for (const [rx, rz, sx, sy, sz, seed] of [
    [-1.48, -0.05, 0.26, 0.22, 0.24, 31],
    [1.46, -0.18, 0.28, 0.24, 0.22, 57],
  ] as const) {
    const rock = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      seed,
      mat: p.alpineRock,
      inkLine: p.inkLineSubtle,
      style: 'granite',
    });
    rock.position.set(rx, 0.24 + sy * 0.82, rz);
    root.add(rock);

    const grass = buildAAAGrassCluster(0.62, 'kumoPine', seed + 5);
    grass.position.set(rx + (rx < 0 ? 0.16 : -0.16), 0.26, rz + 0.18);
    root.add(grass);
  }

  // Tall Kumogakure ceremonial cloud-emblem banner centered cleanly behind the bench
  const propMats = getPropDetailMaterials();
  const bx = 0.0;
  const bz = -1.16;
  const poleBase = createBeveledSteelDrumMesh(0.12, 0.16, 0.18, p.steelDark, p, { radialSegs: 8, bevel: 0.02 });
  poleBase.position.set(bx, 0.35, bz);
  root.add(poleBase);

  const pole = makeKumoMesh(
    new THREE.CylinderGeometry(0.045, 0.06, 4.05, 8),
    p.steelDark,
    p,
    { name: 'Kumo_Banner_Pole' },
  );
  pole.position.set(bx, 2.28, bz);
  root.add(pole);

  const finial = makeKumoMesh(new THREE.SphereGeometry(0.08, 8, 6), p.raikageGold, p, { noEdges: true });
  finial.position.set(bx, 4.32, bz);
  root.add(finial);

  const crossBar = makeKumoMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.92, 8),
    p.raikageGold,
    p,
    { noEdges: true },
  );
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(bx, 3.96, bz + 0.05);
  root.add(crossBar);

  const bannerCloth = makePropMesh(
    new THREE.BoxGeometry(0.76, 2.15, 0.03),
    propMats.kumoCloudBanner,
    p.inkLineSubtle,
    'Kumo_Cloud_Banner_Cloth',
    35,
  );
  bannerCloth.position.set(bx, 2.86, bz + 0.06);
  root.add(bannerCloth);

  const bottomRod = makeKumoMesh(new THREE.CylinderGeometry(0.024, 0.024, 0.84, 8), p.raikageGold, p, { noEdges: true });
  bottomRod.rotation.z = Math.PI / 2;
  bottomRod.position.set(bx, 1.78, bz + 0.06);
  root.add(bottomRod);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons };
}

function buildKumoCargoDepotProps(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kumo;
  const root = new THREE.Group();
  root.name = 'Kumo_30_Cargo_Weapon_Rack';

  // Gravel pad & wooden pallet deck
  const pad = createBeveledSteelBlockMesh(3.4, 0.16, 3.2, p.canyonDirt, p, {
    name: 'Depot_Gravel_Pad',
    cornerRadius: 0.12,
    bevelSize: 0.03,
  });
  pad.position.y = 0.08;
  root.add(pad);

  // Slatted timber pallet with lower skid runners
  for (const rz of [-0.52, 0, 0.52]) {
    const skid = createBeveledSteelBlockMesh(1.84, 0.07, 0.14, p.steelDark, p);
    skid.position.set(-0.62, 0.195, 0.42 + rz);
    root.add(skid);
  }
  const pallet = createBeveledSteelBlockMesh(1.9, 0.08, 1.5, p.woodTimber, p, {
    name: 'Timber_Cargo_Pallet',
    cornerRadius: 0.03,
    bevelSize: 0.015,
  });
  pallet.position.set(-0.62, 0.25, 0.42);
  root.add(pallet);

  // Stacked cross-braced supply crates
  const c1 = createSupplyCrate(p, 0.92, 0.72, 0.78);
  c1.position.set(-0.98, 0.29 + 0.36, 0.42);
  root.add(c1);

  const c2 = createSupplyCrate(p, 0.78, 0.66, 0.72);
  c2.position.set(-0.14, 0.29 + 0.33, 0.56);
  c2.rotation.y = 0.22;
  root.add(c2);

  const c3 = createSupplyCrate(p, 0.74, 0.6, 0.68);
  c3.position.set(-0.74, 0.29 + 0.72 + 0.3, 0.44);
  c3.rotation.y = -0.18;
  root.add(c3);

  // Twin steel-hooped barrels & leather-strapped rolled canvas tarps
  const propMats = getPropDetailMaterials();
  const b1 = createHoopBarrel(0.32, 0.86, p.woodTimber, p.steelDark, p.inkLineSubtle, 'Kumo_Barrel_1');
  b1.position.set(0.86, 0.16, 0.62);
  root.add(b1);

  const b2 = createHoopBarrel(0.3, 0.82, p.woodCrate, p.steelDark, p.inkLineSubtle, 'Kumo_Barrel_2');
  b2.position.set(1.22, 0.16, 0.05);
  root.add(b2);

  for (const [rx, ry, rz, mat] of [
    [0.52, 0.3, 1.02, p.tentOlive],
    [0.52, 0.52, 0.98, p.tentSkyBlue],
  ] as const) {
    const tarpG = new THREE.Group();
    tarpG.position.set(rx, ry, rz);
    tarpG.rotation.y = 0.24;
    const tarp = makeKumoMesh(
      new THREE.CylinderGeometry(0.14, 0.14, 1.05, 10),
      mat,
      p,
      { name: 'Rolled_Canvas_Tarp' },
    );
    tarp.rotation.z = Math.PI / 2;
    tarpG.add(tarp);

    for (const sx of [-0.32, 0.32]) {
      const strap = makePropMesh(new THREE.TorusGeometry(0.142, 0.018, 6, 12), propMats.leatherStrap, null, 'Tarp_Strap');
      strap.rotation.y = Math.PI / 2;
      strap.position.x = sx;
      tarpG.add(strap);
    }
    root.add(tarpG);
  }

  // Roofed Kumogakure shinobi blade & scroll rack at back
  const rackG = new THREE.Group();
  rackG.position.set(0.12, 0.16, -0.82);
  for (const px of [-0.95, 0.95]) {
    const post = createBeveledSteelBlockMesh(0.14, 2.35, 0.14, p.steelDark, p);
    post.position.set(px, 1.175, 0);
    rackG.add(post);

    // Diagonal canopy knee-brace
    const brace = createBeveledSteelBlockMesh(0.08, 0.52, 0.08, p.steelDark, p);
    brace.position.set(px + (px < 0 ? 0.2 : -0.2), 2.18, 0);
    brace.rotation.z = px < 0 ? -0.78 : 0.78;
    rackG.add(brace);
  }
  // Slanted blue corrugated shelter roof
  const canopy = createBeveledSteelBlockMesh(2.35, 0.14, 1.05, p.corrugatedRoof, p, {
    name: 'Weapon_Rack_Roof',
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  canopy.position.set(0, 2.46, 0.05);
  canopy.rotation.x = 0.18;
  rackG.add(canopy);

  const fascia = makeKumoMesh(
    new THREE.BoxGeometry(2.36, 0.12, 0.06),
    p.raikageGold,
    p,
    { noEdges: true },
  );
  fascia.position.set(0, 2.34, 0.55);
  rackG.add(fascia);

  // Horizontal sword shelf rails + 3 forged Kumogakure shinobi katana blades with tsuba & wrapped hilts
  for (let i = 0; i < 3; i++) {
    const sy = 0.72 + i * 0.48;
    const shelf = createBeveledSteelBlockMesh(1.8, 0.08, 0.2, p.woodTimber, p);
    shelf.position.set(0, sy, 0);
    rackG.add(shelf);

    for (const pegX of [-0.46, 0.46]) {
      const peg = createBeveledSteelBlockMesh(0.06, 0.12, 0.08, p.steelDark, p);
      peg.position.set(pegX, sy + 0.08, 0.06);
      rackG.add(peg);
    }

    const sword = createShinobiSword(
      'kumo',
      1.58,
      p.brushedDeskSteel,
      p.raikageGold,
      propMats.leatherStrap,
      p.inkLineSubtle,
    );
    sword.position.set(0.04, sy + 0.15, 0.07);
    rackG.add(sword);
  }
  root.add(rackG);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// HIDDEN SAND (SUNAGAKURE) — 4 NEW PROP & FOLIAGE PACKS
// ============================================================================

function buildSunaOasisPalmGrove(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.suna;
  const root = new THREE.Group();
  root.name = 'Suna_27_Oasis_Palm_Grove';

  // Sculpted rippled dune sand mound
  const dune = createBeveledDrumMesh(1.52, 1.78, 0.28, p.duneSand, p, {
    name: 'Oasis_Dune_Base',
    radialSegs: 14,
    bevel: 0.06,
  });
  dune.position.y = 0.14;
  root.add(dune);

  // Recessed turquoise desert spring pool
  const poolRim = createBeveledDrumMesh(0.86, 0.96, 0.18, p.sandstoneMesa, p, {
    name: 'Oasis_Spring_Rim',
    radialSegs: 14,
    bevel: 0.03,
  });
  poolRim.position.set(0.24, 0.26, 0.32);
  root.add(poolRim);

  const water = makeSunaMesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.06, 16),
    p.oasisWater,
    p,
    { name: 'Oasis_Spring_Water', noEdges: true },
  );
  water.position.set(0.24, 0.35, 0.32);
  root.add(water);

  // Chiseled wind-scoured stratified sandstone boulders bordering the spring
  const rocks = [
    { x: -0.78, z: -0.64, rx: 0.72, ry: 0.48, rz: 0.58, s: 1.4 },
    { x: 0.92, z: -0.52, rx: 0.58, ry: 0.36, rz: 0.5, s: 3.1 },
    { x: -0.74, z: 0.7, rx: 0.52, ry: 0.32, rz: 0.44, s: 5.8 },
    { x: 0.94, z: 0.62, rx: 0.34, ry: 0.22, rz: 0.3, s: 8.2 },
  ];
  for (const r of rocks) {
    const rock = buildAAARock({
      rx: r.rx,
      ry: r.ry,
      rz: r.rz,
      style: 'sandstone',
      inkLine: p.subtleInkLine,
      seed: r.s,
      name: 'Oasis_Sandstone_Crag',
    });
    rock.position.set(r.x, 0.22, r.z);
    root.add(rock);
  }

  // Three AAA curved Sunagakure date palms with lush 20-leaflet arching pinnate fronds & golden dates
  const palms = [
    { x: -0.45, z: -0.35, h: 4.85, seed: 3.2 },
    { x: 0.56, z: -0.4, h: 3.85, seed: 8.7 },
    { x: -0.62, z: 0.34, h: 3.05, seed: 13.5 },
  ];
  for (const palm of palms) {
    const tree = buildAAADatePalm({ height: palm.h, seed: palm.seed });
    tree.position.set(palm.x, 0.22, palm.z);
    root.add(tree);
  }

  // Curved fleshy desert agave rosettes + oasis sagebrush & water-edge sedge reeds
  for (const [ax, az, sc, s] of [
    [-0.18, -0.95, 0.96, 1],
    [1.04, 0.34, 0.84, 3],
    [-0.95, 0.12, 0.78, 5],
    [0.25, 1.1, 0.74, 7],
  ] as const) {
    const agave = buildAAADesertAgave(sc, s);
    agave.position.set(ax, 0.24, az);
    root.add(agave);
  }

  const desertBush = buildAAABush({ species: 'sunaPalm', radius: 0.44, seed: 19, blossoms: 'cream' });
  desertBush.position.set(0.32, 0.24, -1.04);
  root.add(desertBush);

  for (const [gx, gz, sc, sd] of [
    [-0.36, 0.86, 1.25, 3],
    [0.82, 0.86, 1.15, 7],
    [0.98, -0.04, 1.1, 11],
  ] as const) {
    const sedge = buildAAAGrassCluster(sc, 'sunaPalm', sd);
    sedge.position.set(gx, 0.24, gz);
    root.add(sedge);
  }

  const sunaPebbles = buildAAAPebbleCluster({
    style: 'sandstone',
    count: 7,
    spread: 0.58,
    scale: 0.78,
    seed: 29,
    name: 'Oasis_Sandstone_Pebbles',
  });
  sunaPebbles.position.set(-0.48, 0.25, 1.04);
  root.add(sunaPebbles);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildSunaWindScoopProps(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.suna;
  const root = new THREE.Group();
  root.name = 'Suna_28_Wind_Turbine_Pole_Kit';
  const animatedBeacons: THREE.Mesh[] = [];

  // Packed desert stone utility plinth
  const base = createBeveledAdobeMesh(3.4, 0.22, 3.2, p.sandPlaza, p, {
    name: 'Wind_Kit_Plinth',
    cornerRadius: 0.12,
    bevelSize: 0.03,
  });
  base.position.y = 0.11;
  root.add(base);

  // Sunagakure cedar utility pole with cross-arms & insulators
  const pole = createSunaUtilityPole(p, 5.65, 'Suna_Prop_Utility_Pole');
  pole.position.set(-0.92, 0.22, -0.58);
  root.add(pole);

  // Hanging brass beacon lantern on pole cross-arm
  const lantern = createSunaLantern(p, 1.15);
  lantern.position.set(-0.42, 4.18, -0.58);
  root.add(lantern);

  const beaconOrb = makeSunaMesh(
    new THREE.OctahedronGeometry(0.16, 1),
    p.lanternGlow,
    p,
    { name: 'Suna_Wind_Beacon', noEdges: true },
  );
  beaconOrb.position.set(-0.42, 4.12, -0.58);
  root.add(beaconOrb);
  animatedBeacons.push(beaconOrb);

  // Tapered adobe pedestal + multi-sail courtyard desert wind turbine
  const tower = createBeveledDrumMesh(0.42, 0.68, 3.25, p.adobeDome, p, {
    name: 'Wind_Turbine_Pedestal',
    radialSegs: 14,
    bevel: 0.05,
  });
  tower.position.set(0.62, 0.22 + 1.625, -0.18);
  root.add(tower);

  const collar = createBeveledDrumMesh(0.52, 0.56, 0.22, p.emeraldAccent, p, {
    radialSegs: 14,
    bevel: 0.03,
  });
  collar.position.set(0.62, 3.52, -0.18);
  root.add(collar);

  const turbine = createSunaWindTurbine(p, 1.32, 'Courtyard_Wind_Turbine');
  turbine.position.set(0.62, 3.72, 0.36);
  root.add(turbine);

  // Brass junction box on turbine pedestal + sagging catenary power cables from utility pole
  const jBox = createBeveledAdobeMesh(0.28, 0.34, 0.22, p.ironDark, p, { cornerRadius: 0.02, bevelSize: 0.015 });
  jBox.position.set(0.16, 2.95, -0.34);
  root.add(jBox);

  root.add(
    createCatenaryCable(
      new THREE.Vector3(-0.62, 5.25, -0.58),
      new THREE.Vector3(0.16, 3.12, -0.34),
      0.42,
      0.018,
      p.ironDark,
    ),
  );
  root.add(
    createCatenaryCable(
      new THREE.Vector3(-0.92, 4.92, -0.58),
      new THREE.Vector3(0.08, 3.04, -0.38),
      0.34,
      0.015,
      p.ironDark,
    ),
  );

  // Ground-level adobe sand-trap ventilation louver box with hood cornice
  const vent = createBeveledAdobeMesh(1.18, 0.92, 0.84, p.adobeLight, p, {
    name: 'Sand_Trap_Vent_Box',
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  vent.position.set(-0.68, 0.22 + 0.46, 0.68);
  root.add(vent);

  const ventCap = createBeveledAdobeMesh(1.28, 0.12, 0.96, p.adobeDome, p, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  ventCap.position.set(-0.68, 1.18, 0.7);
  root.add(ventCap);

  for (let i = 0; i < 4; i++) {
    const slat = makeSunaMesh(
      new THREE.BoxGeometry(0.86, 0.07, 0.12),
      p.ironDark,
      p,
      { noEdges: true },
    );
    slat.position.set(-0.68, 0.46 + i * 0.16, 1.09);
    slat.rotation.x = 0.28;
    root.add(slat);
  }

  // Pair of glazed terracotta water jars beside the pedestal
  const jar1 = createSunaWaterJar(p, 1.15);
  jar1.position.set(0.32, 0.22, 0.92);
  root.add(jar1);

  const jar2 = createSunaWaterJar(p, 0.85);
  jar2.position.set(0.92, 0.22, 0.84);
  root.add(jar2);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons };
}

function buildSunaBazaarCartStall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.suna;
  const root = new THREE.Group();
  root.name = 'Suna_29_Caravan_Cart_Spice_Stall';

  // Sandstone bazaar pad
  const pad = createBeveledAdobeMesh(3.45, 0.18, 3.25, p.sandPlaza, p, {
    name: 'Bazaar_Cobble_Pad',
    cornerRadius: 0.1,
    bevelSize: 0.03,
  });
  pad.position.y = 0.09;
  root.add(pad);

  // Striped desert cloth sun-canopy over rear display + scalloped hanging front valance
  const canopy = createSunaShadeCanopy(p, 2.85, 1.85, 2.55, p.awningStripe);
  canopy.position.set(0, 0.18, -0.42);
  root.add(canopy);

  for (let s = -4; s <= 4; s++) {
    const tab = makeSunaMesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.03, 8, 1, false, 0, Math.PI),
      s % 2 === 0 ? p.crimsonCloth : p.saffronCloth,
      p,
      { noEdges: true },
    );
    tab.rotation.x = Math.PI / 2;
    tab.rotation.z = Math.PI;
    tab.position.set(s * 0.3, 2.52, 0.52);
    root.add(tab);
  }

  // Hanging brass bazaar lantern beneath canopy
  const lamp = createSunaLantern(p, 1.05);
  lamp.position.set(0.88, 2.28, 0.25);
  root.add(lamp);

  // Handcrafted two-wheeled cedar caravan handcart with iron axle & kickstand
  const cart = new THREE.Group();
  cart.name = 'Desert_Caravan_Handcart';
  cart.position.set(-0.28, 0.18, 0.22);
  cart.rotation.y = 0.18;

  const wL = createSpokedWheel(0.44, 0.08, p.cedarWood, p.ironDark, p.subtleInkLine, 6);
  wL.position.set(-0.68, 0.44, 0);
  wL.rotation.y = Math.PI / 2;
  cart.add(wL);

  const wR = createSpokedWheel(0.44, 0.08, p.cedarWood, p.ironDark, p.subtleInkLine, 6);
  wR.position.set(0.68, 0.44, 0);
  wR.rotation.y = Math.PI / 2;
  cart.add(wR);

  const axle = makeSunaMesh(new THREE.CylinderGeometry(0.038, 0.038, 1.44, 8), p.ironDark, p, { noEdges: true });
  axle.rotation.z = Math.PI / 2;
  axle.position.y = 0.44;
  cart.add(axle);

  for (const kx of [-0.44, 0.44]) {
    const kick = createBeveledAdobeMesh(0.07, 0.48, 0.07, p.cedarWood, p);
    kick.position.set(kx, 0.24, 0.62);
    cart.add(kick);
  }

  const bed = createBeveledAdobeMesh(1.22, 0.14, 1.48, p.cedarWood, p, {
    cornerRadius: 0.02,
    bevelSize: 0.015,
  });
  bed.position.y = 0.56;
  cart.add(bed);

  // Slatted wooden side rails
  for (const sx of [-0.58, 0.58]) {
    const side = createBeveledAdobeMesh(0.08, 0.42, 1.42, p.cedarWood, p);
    side.position.set(sx, 0.82, 0);
    cart.add(side);
  }
  const backBoard = createBeveledAdobeMesh(1.22, 0.46, 0.08, p.cedarWood, p);
  backBoard.position.set(0, 0.84, -0.7);
  cart.add(backBoard);

  // Pulling shafts extending forward
  for (const sx of [-0.46, 0.46]) {
    const shaft = createBeveledAdobeMesh(0.08, 0.08, 0.95, p.cedarWood, p);
    shaft.position.set(sx, 0.54, 1.05);
    shaft.rotation.x = 0.16;
    cart.add(shaft);
  }

  // Colorful spice baskets with woven lip rims & wooden spice scoops
  const sacks = [
    { x: -0.26, z: -0.24, r: 0.24, mat: p.saffronCloth },
    { x: 0.24, z: -0.18, r: 0.23, mat: p.crimsonCloth },
    { x: -0.05, z: 0.26, r: 0.25, mat: p.tealCloth },
  ];
  for (const s of sacks) {
    const basket = createBeveledDrumMesh(s.r, s.r * 0.84, 0.34, p.adobeDark, p, {
      radialSegs: 12,
      bevel: 0.02,
    });
    basket.position.set(s.x, 0.8, s.z);
    cart.add(basket);

    const rim = makeSunaMesh(new THREE.TorusGeometry(s.r * 0.98, 0.024, 6, 14), p.cedarWood, p, { noEdges: true });
    rim.rotation.x = Math.PI / 2;
    rim.position.set(s.x, 0.96, s.z);
    cart.add(rim);

    const spicePile = makeSunaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(s.r * 0.9, -0.11),
          new THREE.Vector2(s.r * 0.72, -0.02),
          new THREE.Vector2(s.r * 0.42, 0.06),
          new THREE.Vector2(s.r * 0.16, 0.1),
          new THREE.Vector2(0, 0.11),
        ],
        14,
      ),
      s.mat,
      p,
      { name: 'Spice_Mound', noEdges: true },
    );
    spicePile.position.set(s.x, 1.04, s.z);
    cart.add(spicePile);

    const scoop = makeSunaMesh(new THREE.CylinderGeometry(0.015, 0.012, 0.26, 6), p.cedarWood, p, { noEdges: true });
    scoop.position.set(s.x + 0.06, 1.12, s.z + 0.04);
    scoop.rotation.z = -0.45;
    cart.add(scoop);
  }
  root.add(cart);

  // Rolled crimson, saffron & teal desert carpets with dark leather binding straps
  const propMats = getPropDetailMaterials();
  const carpets = [
    { x: 1.02, z: -0.58, h: 1.38, mat: p.crimsonCloth, rz: 0.14 },
    { x: 1.24, z: -0.32, h: 1.22, mat: p.tealCloth, rz: 0.18 },
    { x: 1.1, z: -0.06, h: 1.08, mat: p.saffronCloth, rz: 0.1 },
  ];
  for (const c of carpets) {
    const rollG = new THREE.Group();
    rollG.position.set(c.x, 0.18 + c.h * 0.49, c.z);
    rollG.rotation.z = c.rz;
    const roll = makeSunaMesh(
      new THREE.CylinderGeometry(0.12, 0.12, c.h, 12),
      c.mat,
      p,
      { name: 'Rolled_Desert_Carpet' },
    );
    rollG.add(roll);
    for (const sy of [-c.h * 0.26, c.h * 0.26]) {
      const strap = makePropMesh(new THREE.TorusGeometry(0.124, 0.014, 5, 12), propMats.leatherStrap, null, 'Carpet_Strap');
      strap.rotation.x = Math.PI / 2;
      strap.position.y = sy;
      rollG.add(strap);
    }
    root.add(rollG);
  }

  // Foreground amphora water jars
  const jar = createSunaWaterJar(p, 1.12);
  jar.position.set(1.06, 0.18, 0.78);
  root.add(jar);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildSunaSandstoneCairnShrine(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.suna;
  const root = new THREE.Group();
  root.name = 'Suna_30_Sandstone_Hoodoo_Barrier';

  // Swept desert dune base
  const base = createBeveledDrumMesh(1.58, 1.78, 0.22, p.duneSand, p, {
    radialSegs: 12,
    bevel: 0.05,
  });
  base.position.y = 0.11;
  root.add(base);

  // Asymmetric wind-carved stratified sandstone desert hoodoo (crisp faceted mesa slabs!)
  const hoodooSlabs = [
    { x: -0.62, y: 0.14, z: -0.45, rx: 0.92, ry: 0.74, rz: 0.76, mat: p.sandstoneMesa, s: 1.3 },
    { x: -0.56, y: 1.1, z: -0.42, rx: 0.54, ry: 0.66, rz: 0.48, mat: p.adobeDark, s: 3.9 },
    { x: -0.66, y: 1.98, z: -0.48, rx: 0.86, ry: 0.5, rz: 0.72, mat: p.sandstoneMesa, s: 6.4 },
    { x: -0.58, y: 2.64, z: -0.42, rx: 0.98, ry: 0.42, rz: 0.84, mat: p.adobeDome, s: 9.1 },
    { x: -0.64, y: 3.16, z: -0.46, rx: 0.62, ry: 0.38, rz: 0.54, mat: p.sandstoneMesa, s: 12.6 },
  ];
  for (const sl of hoodooSlabs) {
    const slab = buildAAARock({
      rx: sl.rx,
      ry: sl.ry,
      rz: sl.rz,
      style: 'sandstone',
      mat: sl.mat,
      inkLine: p.subtleInkLine,
      seed: sl.s,
      name: 'Sandstone_Hoodoo_Slab',
    });
    slab.position.set(sl.x, sl.y, sl.z);
    root.add(slab);
  }

  // Secondary wind-carved hoodoo rock & angular desert talus rubble
  const subRock = buildAAARock({
    rx: 0.62,
    ry: 0.82,
    rz: 0.54,
    style: 'sandstone',
    inkLine: p.subtleInkLine,
    seed: 2.7,
    name: 'Hoodoo_Sub_Spire',
  });
  subRock.position.set(-1.12, 0.16, 0.42);
  root.add(subRock);

  for (const [rx, rz, sc, sd] of [
    [-0.14, -0.88, 0.28, 4.1],
    [-0.95, 0.92, 0.24, 8.3],
    [0.08, 0.42, 0.22, 11.7],
  ] as const) {
    const pebble = buildAAARock({
      rx: sc,
      ry: sc * 0.5,
      rz: sc * 0.85,
      style: 'sandstone',
      inkLine: p.subtleInkLine,
      seed: sd,
      name: 'Desert_Talus',
    });
    pebble.position.set(rx, 0.16, rz);
    root.add(pebble);
  }

  // Angled cedar sand-break wind fence
  const fence = new THREE.Group();
  fence.position.set(0.55, 0.18, 0.52);
  fence.rotation.y = -0.35;
  for (let i = -3; i <= 3; i++) {
    const slat = createBeveledAdobeMesh(0.16, 1.25 + (Math.abs(i) % 2) * 0.14, 0.08, p.cedarWood, p);
    slat.position.set(i * 0.24, 0.65, 0);
    slat.rotation.x = -0.18;
    fence.add(slat);
  }
  for (const ry of [0.42, 0.92]) {
    const cross = createBeveledAdobeMesh(1.78, 0.09, 0.09, p.ironDark, p);
    cross.position.set(0, ry, 0.06);
    fence.add(cross);
  }
  root.add(fence);

  // Sunagakure ceremonial banner mounted on a grounded cedar flagpole & hooked brass trail lantern
  const bPole = makeSunaMesh(
    new THREE.CylinderGeometry(0.045, 0.06, 4.15, 8),
    p.cedarWood,
    p,
    { name: 'Suna_Banner_Pole' },
  );
  bPole.position.set(0.95, 0.18 + 2.075, -0.68);
  root.add(bPole);
  const banner = createSunaBanner(p, 0.62, 2.2, 'Suna_Outpost_Banner');
  banner.position.set(0.95, 2.85, -0.62);
  root.add(banner);

  const post = makeSunaMesh(
    new THREE.CylinderGeometry(0.055, 0.075, 2.4, 8),
    p.cedarWood,
    p,
    { name: 'Trail_Lantern_Post' },
  );
  post.position.set(0.28, 1.38, -0.12);
  root.add(post);

  const arm = makeSunaMesh(
    new THREE.BoxGeometry(0.42, 0.07, 0.07),
    p.ironDark,
    p,
    { noEdges: true },
  );
  arm.position.set(0.46, 2.48, -0.12);
  root.add(arm);

  const lantern = createSunaLantern(p, 1.0);
  lantern.position.set(0.62, 2.28, -0.12);
  root.add(lantern);

  // Curved desert agave rosette
  const agave = buildAAADesertAgave(0.88, 9);
  agave.position.set(-0.22, 0.2, 0.95);
  root.add(agave);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// HIDDEN LEAF (KONOHAGAKURE) — 4 NEW PROP & FOLIAGE PACKS
// ============================================================================

function buildKonohaSakuraMapleGrove(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_35_Sakura_Maple_Grove';

  // 2x1 Park stone curb & verdant grass lawn strip (fits cleanly inside 12m x 6m Unity grid)
  const curb = createBeveledKonohaBlockMesh(9.8, 0.22, 4.65, p.stoneLight, p, {
    name: 'Park_Stone_Curb',
    cornerRadius: 0.14,
    bevel: 0.035,
    skipArchTrim: true,
  });
  curb.position.y = 0.11;
  root.add(curb);

  const lawn = createBeveledKonohaBlockMesh(9.25, 0.1, 4.1, p.foliageDeep, p, {
    name: 'Park_Moss_Lawn',
    cornerRadius: 0.09,
    bevel: 0.02,
    skipArchTrim: true,
  });
  lawn.position.y = 0.25;
  root.add(lawn);

  // Chiseled stepping flagstone garden path & river pebble accents across the foreground
  for (let i = -4; i <= 4; i++) {
    const step = createChiseledRockMesh(p, {
      rx: 0.42,
      ry: 0.1,
      rz: 0.34,
      seed: 231 + (i + 4) * 9,
      profile: 'flagstone',
      mat: p.cobbleStreet,
      detail: 1,
      noEdges: true,
      name: `Park_Stepping_Flagstone_${i + 4}`,
    });
    step.position.set(i * 1.0, 0.26, 1.38 + (i % 2) * 0.16);
    step.rotation.y = i * 0.24;
    root.add(step);
  }

  const parkPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 7,
    spread: 0.72,
    scale: 0.86,
    seed: 263,
    name: 'Park_Path_Pebbles',
  });
  parkPebbles.position.set(1.38, 0.29, 1.28);
  root.add(parkPebbles);

  const foliageMats = getFoliageMaterials();

  // Centerpiece AAA mature blossoming cherry-blossom Sakura tree (natural ~7.6m height next to 1.83m character!)
  const sakura = buildAAABroadleafTree({
    species: 'sakura',
    radius: 1.78,
    height: 7.4,
    seed: 17,
    highDetail: true,
  });
  sakura.position.set(0.0, 0.26, -0.35);
  root.add(sakura);

  // Left vibrant Land of Fire mature emerald deciduous tree (~6.8m)
  const emeraldTree = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 1.56,
    height: 6.6,
    seed: 31,
    highDetail: true,
  });
  emeraldTree.position.set(-3.05, 0.26, -0.45);
  root.add(emeraldTree);

  // Right ornamental autumn crimson-amber Konoha maple tree (~6.4m)
  const mapleTree = buildAAABroadleafTree({
    species: 'maple',
    radius: 1.48,
    height: 6.2,
    seed: 43,
    highDetail: true,
  });
  mapleTree.position.set(3.08, 0.26, -0.4);
  root.add(mapleTree);

  // Fallen autumn maple leaf drifts under the maple tree
  for (const [mx, mz, r, mat] of [
    [2.02, 0.36, 0.36, foliageMats.species.maple.mid],
    [2.54, 0.18, 0.3, foliageMats.species.maple.highlight],
    [1.82, -0.68, 0.26, foliageMats.species.maple.shadow],
  ] as const) {
    const mDrift = makeKonohaMesh(
      new THREE.CylinderGeometry(r, r * 1.08, 0.025, 10),
      mat,
      p,
      { name: 'Maple_Leaf_Drift', noEdges: true },
    );
    mDrift.position.set(mx, 0.31, mz);
    root.add(mDrift);
  }

  // Fallen pink sakura petal drifts on lawn
  for (const [px, pz, r, isLight] of [
    [-0.7, 0.35, 0.36, false],
    [0.58, 0.42, 0.42, true],
    [0.12, 0.68, 0.32, true],
    [-0.32, -0.82, 0.34, false],
  ] as const) {
    const drift = makeKonohaMesh(
      new THREE.CylinderGeometry(r, r * 1.08, 0.025, 10),
      isLight ? foliageMats.species.sakura.highlight : foliageMats.species.sakura.mid,
      p,
      { name: 'Sakura_Petal_Drift', noEdges: true },
    );
    drift.position.set(px, 0.31, pz);
    root.add(drift);
  }

  // Traditional wooden Konoha park bench (true 1:1 human scale: seat 0.45m, width 1.65m!)
  const bench = new THREE.Group();
  bench.name = 'Konoha_Park_Bench';
  bench.position.set(-1.55, 0.3, 0.62);
  const bSeat = createBeveledKonohaBlockMesh(1.65, 0.1, 0.5, p.woodTimber, p, {
    cornerRadius: 0.02,
    bevel: 0.015,
    skipArchTrim: true,
  });
  bSeat.position.y = 0.45;
  bench.add(bSeat);
  const bBack = createBeveledKonohaBlockMesh(1.65, 0.38, 0.08, p.woodTimber, p, {
    cornerRadius: 0.02,
    bevel: 0.015,
    skipArchTrim: true,
  });
  bBack.position.set(0, 0.74, -0.21);
  bBack.rotation.x = -0.14;
  bench.add(bBack);
  for (const lx of [-0.62, 0.62]) {
    const leg = createBeveledKonohaBlockMesh(0.1, 0.45, 0.46, p.pipeIron, p, { skipArchTrim: true });
    leg.position.set(lx, 0.225, 0);
    bench.add(leg);
  }
  root.add(bench);

  // Detailed carved stone Toro Japanese park lantern (~2.0m human-scale garden landmark)
  const toro = createDetailedStoneLantern(1.12, p.stoneLight, p.stoneDark, p.lanternGlow, p.subtleInkLine, false, 14);
  toro.position.set(1.65, 0.3, 0.68);
  root.add(toro);

  // Mossy river boulders, blooming pink & white Konoha Azalea park bushes & lush meadow grass clusters
  for (const [rx, rz, s, sd] of [
    [-2.78, 0.52, 0.52, 6.2],
    [2.85, -0.78, 0.44, 14.5],
  ] as const) {
    const gRock = buildAAARock({
      rx: s,
      ry: s * 0.66,
      rz: s * 0.88,
      style: 'river',
      inkLine: p.subtleInkLine,
      seed: sd,
      name: 'Park_Mossy_Boulder',
      withMossCap: true,
      mossSpecies: 'konohaGreen',
    });
    gRock.position.set(rx, 0.26, rz);
    root.add(gRock);
  }

  for (const [bx, bz, rad, sd, bl] of [
    [-2.85, -0.58, 0.52, 5, 'pink'],
    [-1.25, -0.85, 0.46, 11, 'cream'],
    [1.18, -0.82, 0.48, 17, 'pink'],
    [2.86, 0.48, 0.44, 23, 'cream'],
  ] as const) {
    const azalea = buildAAABush({ species: 'konohaGreen', radius: rad, seed: sd, blossoms: bl });
    azalea.position.set(bx, 0.28, bz);
    root.add(azalea);
  }

  const parkShroom = buildAAAMushroomCluster(0.85, 19);
  parkShroom.position.set(-2.35, 0.29, 0.32);
  root.add(parkShroom);

  for (const [gx, gz, sc, sd] of [
    [-2.35, 0.82, 1.05, 1],
    [-1.48, -0.92, 1.1, 4],
    [0.86, -0.96, 1.05, 7],
    [2.65, 0.84, 1.0, 11],
  ] as const) {
    const tuft = buildAAAGrassCluster(sc, 'konohaGreen', sd);
    tuft.position.set(gx, 0.29, gz);
    root.add(tuft);
  }

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKonohaBambooGardenSet(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_36_Bamboo_Grove_Well';

  // Mossy stone courtyard tile (fits cleanly inside 6m x 6m Unity grid)
  const base = createBeveledKonohaBlockMesh(4.4, 0.2, 4.4, p.cobbleStreet, p, {
    name: 'Garden_Stone_Base',
    cornerRadius: 0.12,
    bevel: 0.03,
    skipArchTrim: true,
  });
  base.position.y = 0.1;
  root.add(base);

  // Iconic Konoha village stone water well (Ido) — true 1:1 human scale (0.86m curb, 2.25m roof clearance!)
  const well = new THREE.Group();
  well.name = 'Konoha_Village_Well';
  well.position.set(0.45, 0.2, 0.38);

  const wellDrum = createBeveledKonohaDrumMesh(0.72, 0.78, 0.84, p.stoneLight, p, {
    name: 'Well_Stone_Curb',
    radialSegments: 14,
    bevel: 0.035,
  });
  wellDrum.position.y = 0.42;
  well.add(wellDrum);

  const wellLip = makeKonohaMesh(
    new THREE.TorusGeometry(0.65, 0.095, 8, 18),
    p.stoneDark,
    p,
    { name: 'Well_Coping_Rim', subtleEdges: true },
  );
  wellLip.rotation.x = Math.PI / 2;
  wellLip.position.y = 0.86;
  well.add(wellLip);

  const wellWater = makeKonohaMesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.05, 16),
    p.riverWater,
    p,
    { name: 'Well_Water_Surface', noEdges: true },
  );
  wellWater.position.y = 0.845;
  well.add(wellWater);

  for (const sx of [-0.66, 0.66]) {
    const post = createBeveledKonohaBlockMesh(0.12, 2.25, 0.12, p.woodTimber, p, { skipArchTrim: true });
    post.position.set(sx, 1.125, 0);
    well.add(post);
  }
  const roller = makeKonohaMesh(
    new THREE.CylinderGeometry(0.06, 0.06, 1.32, 8),
    p.pipeIron,
    p,
    { noEdges: true },
  );
  roller.rotation.z = Math.PI / 2;
  roller.position.y = 1.92;
  well.add(roller);

  const hoistRope = makeKonohaMesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.54, 6),
    p.plasterWall,
    p,
    { noEdges: true },
  );
  hoistRope.position.set(0, 1.65, 0);
  well.add(hoistRope);

  const bucket = createHoopBarrel(0.18, 0.3, p.woodTimber, p.pipeIron, p.subtleInkLine, 'Well_Bucket');
  bucket.position.set(0.0, 1.15, 0.0);
  well.add(bucket);

  const wellRoof = createKonohaHipRoof(p, 1.88, 1.52, 0.72, p.greenRoof, 'Well_Tile_Roof');
  wellRoof.position.y = 2.22;
  well.add(wellRoof);
  root.add(well);

  // Tall realistic arching emerald bamboo culms (5.0m – 7.2m natural mature bamboo grove!)
  const stalks = [
    { x: -1.48, z: -1.32, h: 6.4, r: 0.072, bx: 0.32, bz: 0.22, seed: 11 },
    { x: -1.04, z: -1.48, h: 7.0, r: 0.076, bx: -0.22, bz: 0.34, seed: 23 },
    { x: -0.54, z: -1.38, h: 5.8, r: 0.066, bx: 0.28, bz: -0.15, seed: 37 },
    { x: -1.56, z: -0.72, h: 5.5, r: 0.062, bx: -0.22, bz: 0.26, seed: 41 },
    { x: -1.16, z: -0.9, h: 6.2, r: 0.07, bx: 0.2, bz: 0.28, seed: 53 },
    { x: 0.12, z: -1.46, h: 5.3, r: 0.06, bx: 0.24, bz: 0.16, seed: 67 },
    { x: -1.58, z: -0.1, h: 4.8, r: 0.058, bx: -0.18, bz: 0.28, seed: 79 },
    { x: -1.2, z: 0.32, h: 4.4, r: 0.054, bx: 0.22, bz: 0.24, seed: 89 },
    { x: 0.72, z: -1.4, h: 6.0, r: 0.068, bx: -0.18, bz: 0.26, seed: 97 },
  ];
  for (const s of stalks) {
    const culm = buildAAABambooStalk({
      height: s.h,
      radius: s.r,
      bendX: s.bx,
      bendZ: s.bz,
      seed: s.seed,
    });
    culm.position.set(s.x, 0.2, s.z);
    root.add(culm);
  }

  // Mossy river boulders, shade ferns & woodland mushrooms nestled along the bamboo garden base
  const bRock1 = buildAAARock({
    rx: 0.44,
    ry: 0.3,
    rz: 0.38,
    style: 'river',
    inkLine: p.subtleInkLine,
    seed: 17,
    name: 'Bamboo_Moss_Stone_1',
    withMossCap: true,
    mossSpecies: 'konohaGreen',
  });
  bRock1.position.set(-1.18, 0.19, 0.56);
  root.add(bRock1);

  const bRock2 = buildAAARock({
    rx: 0.34,
    ry: 0.24,
    rz: 0.32,
    style: 'river',
    inkLine: p.subtleInkLine,
    seed: 31,
    name: 'Bamboo_Moss_Stone_2',
    withMossCap: true,
    mossSpecies: 'konohaGreen',
  });
  bRock2.position.set(0.82, 0.19, -1.04);
  root.add(bRock2);

  for (const [fx, fz, sc, sd] of [
    [-1.12, -0.35, 0.68, 4],
    [-0.45, -0.98, 0.64, 12],
  ] as const) {
    const fern = buildAAARainforestFern(sc, sd);
    fern.position.set(fx, 0.2, fz);
    root.add(fern);
  }

  const bShroom = buildAAAMushroomCluster(0.75, 5);
  bShroom.position.set(-0.78, 0.2, 0.58);
  root.add(bShroom);

  // Traditional woven bamboo fence (Takegaki) on right edge
  const fence = new THREE.Group();
  fence.position.set(1.36, 0.2, -0.32);
  for (let i = -3; i <= 3; i++) {
    const slat = makeKonohaMesh(
      new THREE.CylinderGeometry(0.045, 0.045, 1.48, 6),
      i % 2 === 0 ? p.woodTimber : p.foliageDeep,
      p,
      { noEdges: true },
    );
    slat.position.set(0, 0.74, i * 0.22);
    fence.add(slat);
  }
  for (const ry of [0.38, 1.18]) {
    const bar = createBeveledKonohaBlockMesh(0.1, 0.08, 1.56, p.woodTimber, p, { skipArchTrim: true });
    bar.position.set(0, ry, 0);
    fence.add(bar);
  }
  root.add(fence);

  // Carved stone water basin (Tsukubai) & bamboo spout in front-left
  const basin = createBeveledKonohaDrumMesh(0.32, 0.28, 0.38, p.stoneDark, p, { radialSegments: 10, bevel: 0.025 });
  basin.position.set(-0.92, 0.39, 0.96);
  root.add(basin);

  const basinWater = makeKonohaMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 10), p.riverWater, p, { noEdges: true });
  basinWater.position.set(-0.92, 0.57, 0.96);
  root.add(basinWater);

  const spout = makeKonohaMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.62, 6), p.foliageBright, p, { noEdges: true });
  spout.position.set(-1.12, 0.72, 0.84);
  spout.rotation.z = -1.15;
  root.add(spout);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKonohaStreetUtilityProps(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_37_Street_Pole_Notice_Board';

  // Cobblestone street sidewalk pad
  const pad = createBeveledKonohaBlockMesh(3.45, 0.2, 3.2, p.cobbleStreet, p, {
    name: 'Sidewalk_Cobble_Pad',
    cornerRadius: 0.08,
    bevel: 0.03,
    skipArchTrim: true,
  });
  pad.position.y = 0.1;
  root.add(pad);

  // Iconic Konoha cedar utility pole with transformer drum & ceramic insulators
  const poleX = -0.98;
  const poleZ = -0.68;
  const pole = createBeveledKonohaDrumMesh(0.11, 0.16, 5.95, p.woodTimber, p, {
    name: 'Konoha_Utility_Pole',
    radialSegments: 10,
    bevel: 0.015,
  });
  pole.position.set(poleX, 0.2 + 2.975, poleZ);
  root.add(pole);

  for (const cy of [4.85, 5.65]) {
    const cross = createBeveledKonohaBlockMesh(1.48, 0.1, 0.1, p.woodTimber, p, { skipArchTrim: true });
    cross.position.set(poleX, cy, poleZ);
    root.add(cross);

    // Diagonal iron K-braces supporting the cross-arms
    for (const dir of [-1, 1]) {
      const brace = makeKonohaMesh(new THREE.BoxGeometry(0.48, 0.04, 0.04), p.pipeIron, p, { noEdges: true });
      brace.position.set(poleX + dir * 0.26, cy - 0.18, poleZ);
      brace.rotation.z = dir * 0.66;
      root.add(brace);
    }

    for (const ix of [-0.58, -0.24, 0.24, 0.58]) {
      const ins = makeKonohaMesh(new THREE.CylinderGeometry(0.04, 0.055, 0.12, 8), p.plasterWall, p, { noEdges: true });
      ins.position.set(poleX + ix, cy + 0.1, poleZ);
      root.add(ins);
    }
  }

  // Iron pole climbing pegs alternating up the utility pole
  for (let s = 0; s < 5; s++) {
    const side = s % 2 === 0 ? -1 : 1;
    const peg = makeKonohaMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6), p.pipeIron, p, { noEdges: true });
    peg.rotation.z = Math.PI / 2;
    peg.position.set(poleX + side * 0.18, 1.85 + s * 0.42, poleZ);
    root.add(peg);
  }

  // Pole-mounted iron transformer drum with bolted mounting straps, brackets & drop cables!
  const trans = createBeveledKonohaDrumMesh(0.24, 0.24, 0.68, p.pipeIron, p, {
    name: 'Street_Transformer_Drum',
    radialSegments: 12,
    bevel: 0.025,
  });
  trans.position.set(poleX + 0.34, 4.15, poleZ);
  root.add(trans);

  // Twin steel strap rings + mounting brackets clamping transformer securely onto the pole
  for (const by of [3.95, 4.35]) {
    const poleRing = makeKonohaMesh(new THREE.TorusGeometry(0.135, 0.022, 6, 12), p.stoneDark, p, { noEdges: true });
    poleRing.rotation.x = Math.PI / 2;
    poleRing.position.set(poleX, by, poleZ);
    root.add(poleRing);

    const bracket = makeKonohaMesh(new THREE.BoxGeometry(0.26, 0.06, 0.09), p.stoneDark, p, { noEdges: true });
    bracket.position.set(poleX + 0.14, by, poleZ);
    root.add(bracket);
  }
  // Ceramic bushings atop transformer + sagging power drop wires from cross-arm insulators
  for (const bx of [-0.09, 0.09]) {
    const bush = makeKonohaMesh(new THREE.CylinderGeometry(0.028, 0.036, 0.14, 8), p.plasterWall, p, { noEdges: true });
    bush.position.set(poleX + 0.34 + bx, 4.54, poleZ);
    root.add(bush);
  }
  root.add(
    createCatenaryCable(
      new THREE.Vector3(poleX + 0.24, 4.95, poleZ),
      new THREE.Vector3(poleX + 0.25, 4.58, poleZ),
      0.08,
      0.015,
      p.pipeIron,
    ),
  );
  root.add(
    createCatenaryCable(
      new THREE.Vector3(poleX + 0.58, 4.95, poleZ),
      new THREE.Vector3(poleX + 0.43, 4.58, poleZ),
      0.1,
      0.015,
      p.pipeIron,
    ),
  );

  // Iconic Konoha bundled dark-iron street utility pipe stand
  const pipePlinth = createBeveledKonohaBlockMesh(0.86, 0.34, 0.72, p.stoneDark, p, {
    cornerRadius: 0.04,
    bevel: 0.02,
    skipArchTrim: true,
  });
  pipePlinth.position.set(0.98, 0.37, -0.78);
  root.add(pipePlinth);

  const pipes = createKonohaPipeCluster(p, 3.2, 0.11, 3, 0.24);
  pipes.position.set(0.98, 0.52, -0.78);
  root.add(pipes);

  // Roofed wooden mission notice board (Keijiban) with framed trim & calligraphy notices
  const propMats = getPropDetailMaterials();
  const board = new THREE.Group();
  board.name = 'Konoha_Notice_Board';
  board.position.set(0.18, 0.2, 0.42);
  for (const px of [-0.74, 0.74]) {
    const bp = createBeveledKonohaBlockMesh(0.11, 2.25, 0.11, p.woodTimber, p, { skipArchTrim: true });
    bp.position.set(px, 1.125, 0);
    board.add(bp);
  }
  const panel = createBeveledKonohaBlockMesh(1.42, 0.96, 0.09, p.woodTimber, p, {
    name: 'Notice_Board_Backing',
    cornerRadius: 0.02,
    bevel: 0.015,
    skipArchTrim: true,
  });
  panel.position.set(0, 1.44, 0);
  board.add(panel);

  // Horizontal sill ledge & header molding framing the notices
  for (const my of [0.96, 1.92]) {
    const trim = createBeveledKonohaBlockMesh(1.52, 0.07, 0.14, p.stoneDark, p, { skipArchTrim: true });
    trim.position.set(0, my, 0.02);
    board.add(trim);
  }

  // Pinned shinobi mission notices with ink calligraphy bars & red wax seals
  const flyers = [
    { x: -0.44, y: 1.56, w: 0.3, h: 0.38, mat: p.plasterWall },
    { x: -0.02, y: 1.54, w: 0.34, h: 0.42, mat: p.orangeWall },
    { x: 0.42, y: 1.58, w: 0.28, h: 0.34, mat: p.plasterWall },
    { x: -0.26, y: 1.16, w: 0.32, h: 0.24, mat: p.blossomPink },
    { x: 0.24, y: 1.18, w: 0.36, h: 0.26, mat: p.plasterWall },
  ];
  for (const f of flyers) {
    const fl = makeKonohaMesh(new THREE.BoxGeometry(f.w, f.h, 0.025), f.mat, p, { noEdges: true });
    fl.position.set(f.x, f.y, 0.055);
    board.add(fl);

    // Push-pin / wax seal dot at top center
    const seal = makePropMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 8), propMats.waxSealRed, null, 'Notice_Seal');
    seal.rotation.x = Math.PI / 2;
    seal.position.set(f.x, f.y + f.h * 0.38, 0.07);
    board.add(seal);

    // Subtle dark ink text stripes
    for (let ln = 0; ln < 3; ln++) {
      const bar = makePropMesh(
        new THREE.BoxGeometry(f.w * (ln === 0 ? 0.65 : 0.76), 0.02, 0.008),
        propMats.inkText,
        null,
        'Notice_Ink',
      );
      bar.position.set(f.x, f.y + f.h * 0.14 - ln * 0.065, 0.07);
      board.add(bar);
    }
  }

  const boardRoof = createKonohaHipRoof(p, 1.88, 0.86, 0.46, p.vermilionRoof, 'Notice_Board_Roof');
  boardRoof.position.y = 2.22;
  board.add(boardRoof);
  root.add(board);

  // Red Chochin street lantern post on front-left
  const lPost = createBeveledKonohaBlockMesh(0.11, 2.55, 0.11, p.woodTimber, p, { skipArchTrim: true });
  lPost.position.set(-1.12, 1.475, 0.72);
  root.add(lPost);

  const lArm = createBeveledKonohaBlockMesh(0.45, 0.08, 0.08, p.woodTimber, p, { skipArchTrim: true });
  lArm.position.set(-0.92, 2.66, 0.72);
  root.add(lArm);

  const chochin = createKonohaLantern(p, 1.15);
  chochin.position.set(-0.74, 2.42, 0.72);
  root.add(chochin);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKonohaFestivalStallProps(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_38_Market_Cart_Lanterns';

  // Cobblestone plaza tile
  const pad = createBeveledKonohaBlockMesh(3.45, 0.18, 3.35, p.cobbleStreet, p, {
    name: 'Market_Cobble_Base',
    cornerRadius: 0.08,
    bevel: 0.03,
    skipArchTrim: true,
  });
  pad.position.y = 0.09;
  root.add(pad);

  // Iconic Konoha wooden Yatai street vendor cart
  const cart = new THREE.Group();
  cart.name = 'Konoha_Yatai_Cart';
  cart.position.set(-0.34, 0.18, -0.05);

  const wL = createSpokedWheel(0.42, 0.075, p.woodTimber, p.pipeIron, p.subtleInkLine, 8);
  wL.position.set(-0.78, 0.42, 0);
  wL.rotation.y = Math.PI / 2;
  cart.add(wL);

  const wR = createSpokedWheel(0.42, 0.075, p.woodTimber, p.pipeIron, p.subtleInkLine, 8);
  wR.position.set(0.78, 0.42, 0);
  wR.rotation.y = Math.PI / 2;
  cart.add(wR);

  // Cart counter box & serving shelf
  const counter = createBeveledKonohaBlockMesh(1.42, 0.72, 1.38, p.woodTimber, p, {
    name: 'Yatai_Counter_Box',
    cornerRadius: 0.03,
    bevel: 0.02,
    skipArchTrim: true,
  });
  counter.position.y = 0.82;
  cart.add(counter);

  const counterTop = createBeveledKonohaBlockMesh(1.58, 0.09, 1.52, p.plasterWall, p, {
    cornerRadius: 0.02,
    bevel: 0.015,
    skipArchTrim: true,
  });
  counterTop.position.y = 1.22;
  cart.add(counterTop);

  // Serving bowls, steaming iron ramen stockpot, wooden ladle & chopstick stand on counter
  for (const bx of [-0.36, 0.0, 0.36]) {
    const bowl = makeKonohaMesh(new THREE.CylinderGeometry(0.11, 0.06, 0.09, 10), p.vermilionWall, p, { noEdges: true });
    bowl.position.set(bx, 1.31, 0.46);
    cart.add(bowl);
  }
  const stockPot = createBeveledKonohaDrumMesh(0.22, 0.2, 0.24, p.pipeIron, p, {
    name: 'Ramen_Stockpot',
    radialSegments: 12,
    bevel: 0.015,
  });
  stockPot.position.set(-0.34, 1.38, -0.18);
  cart.add(stockPot);

  const potRim = makeKonohaMesh(new THREE.TorusGeometry(0.21, 0.022, 6, 14), p.stoneLight, p, { noEdges: true });
  potRim.rotation.x = Math.PI / 2;
  potRim.position.set(-0.34, 1.5, -0.18);
  cart.add(potRim);

  const ladle = makeKonohaMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 6), p.woodTimber, p, { noEdges: true });
  ladle.position.set(-0.24, 1.58, -0.14);
  ladle.rotation.z = -0.35;
  cart.add(ladle);

  const chopstickCup = makeKonohaMesh(new THREE.CylinderGeometry(0.045, 0.04, 0.14, 8), p.woodTimber, p, { noEdges: true });
  chopstickCup.position.set(0.52, 1.33, 0.42);
  cart.add(chopstickCup);

  // Wooden pushing shafts extending from rear of Yatai cart + hanging menu plaque
  for (const sx of [-0.46, 0.46]) {
    const handle = createBeveledKonohaBlockMesh(0.07, 0.07, 0.56, p.woodTimber, p, { skipArchTrim: true });
    handle.position.set(sx, 0.92, -0.94);
    handle.rotation.x = -0.14;
    cart.add(handle);
  }
  const menuBoard = createBeveledKonohaBlockMesh(0.24, 0.54, 0.04, p.plasterWall, p, {
    name: 'Yatai_Menu_Plaque',
    cornerRadius: 0.015,
    bevel: 0.01,
    skipArchTrim: true,
  });
  menuBoard.position.set(0.66, 1.72, 0.66);
  cart.add(menuBoard);

  // Four corner canopy posts + pitched Konoha tile canopy roof
  for (const [cx, cz] of [
    [-0.64, -0.62],
    [0.64, -0.62],
    [-0.64, 0.62],
    [0.64, 0.62],
  ] as const) {
    const post = createBeveledKonohaBlockMesh(0.09, 1.38, 0.09, p.woodTimber, p, { skipArchTrim: true });
    post.position.set(cx, 1.88, cz);
    cart.add(post);
  }

  const cartRoof = createKonohaHipRoof(p, 1.98, 1.84, 0.66, p.vermilionRoof, 'Yatai_Canopy_Roof');
  cartRoof.position.y = 2.52;
  cart.add(cartRoof);

  // Split crimson noren curtains along front eaves
  for (let i = -1; i <= 1; i++) {
    const flap = makeKonohaMesh(new THREE.BoxGeometry(0.38, 0.42, 0.03), p.vermilionWall, p, { noEdges: true });
    flap.position.set(i * 0.43, 2.26, 0.66);
    cart.add(flap);
  }

  // Twin glowing chochin lanterns hanging from front eaves
  for (const lx of [-0.72, 0.72]) {
    const lamp = createKonohaLantern(p, 0.95);
    lamp.position.set(lx, 2.18, 0.72);
    cart.add(lamp);
  }
  root.add(cart);

  // Stacked pyramid of 3 traditional straw-bound Komodaru sake barrels
  const barrels = [
    { x: 1.02, y: 0.18, z: -0.68 },
    { x: 1.02, y: 0.18, z: 0.04 },
    { x: 1.02, y: 0.84, z: -0.32 },
  ];
  for (const b of barrels) {
    const cask = createHoopBarrel(0.31, 0.66, p.plasterWall, p.vermilionWall, p.subtleInkLine, 'Komodaru_Sake_Barrel');
    cask.position.set(b.x, b.y, b.z);
    root.add(cask);
  }

  // Wooden produce crate + potted Konoha bonsai planter in front-right
  const crate = createBeveledKonohaBlockMesh(0.74, 0.42, 0.56, p.woodTimber, p, {
    cornerRadius: 0.02,
    bevel: 0.015,
    skipArchTrim: true,
  });
  crate.position.set(0.92, 0.39, 0.88);
  root.add(crate);

  for (const [fx, fz, mat] of [
    [0.76, 0.84, p.foliageBright],
    [1.04, 0.82, p.vermilionWall],
    [0.92, 0.96, p.orangeWall],
  ] as const) {
    const produce = makeKonohaMesh(new THREE.SphereGeometry(0.13, 12, 10), mat, p, { noEdges: true });
    produce.position.set(fx, 0.64, fz);
    root.add(produce);
  }

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// HIDDEN MIST (KIRIGAKURE) — 4 NEW PROP & FOLIAGE PACKS
// ============================================================================

function buildKiriMistyPineGrove(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kiri;
  const root = new THREE.Group();
  root.name = 'Kiri_27_Misty_Pine_Fern_Grove';

  // Damp karst stone base pad
  const pad = createBeveledKiriDrumMesh(1.56, 1.74, 0.22, p.stonePath, p, {
    name: 'Karst_Grove_Pad',
    radialSegs: 12,
    bevel: 0.04,
  });
  pad.position.y = 0.11;
  root.add(pad);

  // Jagged vertical coastal karst limestone crag boulders with draped moss cushions
  const boulders = [
    { x: -0.62, z: -0.52, rx: 0.78, ry: 0.74, rz: 0.68, s: 1.8 },
    { x: 0.74, z: -0.35, rx: 0.64, ry: 0.58, rz: 0.58, s: 4.1 },
    { x: -0.18, z: 0.68, rx: 0.54, ry: 0.36, rz: 0.48, s: 6.5 },
  ];
  for (const b of boulders) {
    const rock = buildAAARock({
      rx: b.rx,
      ry: b.ry,
      rz: b.rz,
      style: 'karst',
      inkLine: p.inkLineSubtle,
      seed: b.s,
      name: 'Coastal_Karst_Crag',
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    rock.position.set(b.x, 0.16, b.z);
    root.add(rock);
  }

  // Three AAA windswept Kirigakure Coastal Mist Pines balanced around the grove center with Spanish moss!
  const pineCluster = new THREE.Group();
  pineCluster.name = 'Kiri_Misty_Pine_Cluster';
  pineCluster.position.set(0.45, 0, -0.72);
  const pines = [
    { x: -0.22, y: 0.32, z: 0.48, s: 1.38, dark: false, seed: 19, rotY: 2.35 },
    { x: 0.78, y: 0.28, z: 0.24, s: 1.12, dark: true, seed: 37, rotY: 4.55 },
    { x: -0.58, y: 0.2, z: -0.22, s: 0.88, dark: true, seed: 59, rotY: 0.55 },
  ];
  for (const pt of pines) {
    const tree = buildAAANiwakiPine({
      species: 'kiriPine',
      scale: pt.s,
      darkVariant: pt.dark,
      windswept: true,
      seed: pt.seed,
      highDetail: true,
    });
    tree.position.set(pt.x, pt.y, pt.z);
    tree.rotation.y = pt.rotY;
    pineCluster.add(tree);
  }
  root.add(pineCluster);

  // Lush coastal bog shrubs, arching feathered rainforest ferns & damp woodland mushrooms
  for (const [bx, bz, rad, sd] of [
    [-1.08, -0.08, 0.44, 9],
    [0.18, -0.96, 0.48, 15],
  ] as const) {
    const bogBush = buildAAABush({ species: 'kiriPine', radius: rad, seed: sd, blossoms: 'none' });
    bogBush.position.set(bx, 0.2, bz);
    root.add(bogBush);
  }

  for (const [fx, fz, sc, s] of [
    [0.24, 0.84, 0.98, 1],
    [-0.96, 0.62, 0.82, 3],
    [1.04, 0.46, 0.88, 5],
  ] as const) {
    const fern = buildAAARainforestFern(sc, s);
    fern.position.set(fx, 0.2, fz);
    root.add(fern);
  }

  const mistShroom = buildAAAMushroomCluster(0.95, 11);
  mistShroom.position.set(-0.62, 0.2, 0.88);
  root.add(mistShroom);

  const kiriPebbles = buildAAAPebbleCluster({
    style: 'karst',
    count: 7,
    spread: 0.56,
    scale: 0.78,
    seed: 43,
    name: 'Kiri_Karst_Pebbles',
  });
  kiriPebbles.position.set(0.62, 0.21, 0.88);
  root.add(kiriPebbles);

  // Low clinging coastal sea-fog wisps around boulder bases
  const mist = createMistPlumeCluster(p, 1.42, 1.32, 0.65, 5);
  mist.position.set(0, 0.16, 0.15);
  root.add(mist);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKiriCanalReedDockProps(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kiri;
  const root = new THREE.Group();
  root.name = 'Kiri_28_Canal_Reeds_Mooring_Props';

  // Canal water basin on front half + wet stone quay wall on rear half
  const waterBed = createBeveledKiriBlockMesh(3.45, 0.16, 1.85, p.canalWater, p, {
    name: 'Canal_Water_Edge',
    cornerRadius: 0.06,
    bevel: 0.02,
    noEdges: true,
  });
  waterBed.position.set(0, 0.08, 0.78);
  root.add(waterBed);

  const quay = createBeveledKiriBlockMesh(3.45, 0.42, 1.65, p.stonePath, p, {
    name: 'Canal_Stone_Quay',
    cornerRadius: 0.06,
    bevel: 0.03,
  });
  quay.position.set(0, 0.21, -0.82);
  root.add(quay);

  // Swaying AAA canal cattail reed tussocks along both banks
  const reedTussocks: Array<[number, number, number, number]> = [
    [-1.24, 0.34, 1.05, 11],
    [-1.18, 0.92, 0.92, 23],
    [1.18, 0.44, 1.08, 37],
    [1.12, 0.98, 0.9, 53],
  ];
  for (const [rx, rz, sc, sd] of reedTussocks) {
    const tussock = buildAAACanalReedTussock(sc, sd);
    tussock.position.set(rx, 0.14, rz);
    root.add(tussock);
  }

  // Authentic V-notched emerald lily pads with blooming pink & cream canal lotuses
  for (const [lx, lz, lr, hasLotus, sd] of [
    [-0.45, 0.86, 0.28, true, 1],
    [0.14, 1.15, 0.24, false, 3],
    [0.52, 0.78, 0.3, true, 5],
    [-0.78, 1.24, 0.22, false, 7],
    [0.74, 1.22, 0.25, true, 9],
  ] as const) {
    const pad = buildAAALilyPadWithLotus(lr, hasLotus, sd);
    pad.position.set(lx, 0.165, lz);
    root.add(pad);
  }

  // Coiled hemp mooring rope resting neatly on the stone quay edge
  for (let c = 0; c < 3; c++) {
    const coil = makeKiriMesh(
      new THREE.TorusGeometry(0.18 - c * 0.035, 0.026, 6, 16),
      p.steelTrim,
      p,
      { name: 'Quay_Coiled_Rope', noEdges: true },
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.set(-0.08, 0.44 + c * 0.032, -0.32);
    root.add(coil);
  }

  // Trio of rope-bound cedar harbor mooring pilings
  for (const [px, pz, ph] of [
    [-0.32, 0.22, 1.25],
    [-0.02, 0.36, 1.05],
    [-0.24, 0.54, 0.88],
  ] as const) {
    const piling = createBeveledKiriDrumMesh(0.11, 0.13, ph, p.woodTimber, p, { radialSegs: 8, bevel: 0.02 });
    piling.position.set(px, 0.12 + ph * 0.5, pz);
    root.add(piling);
  }
  const ropeTie = makeKiriMesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), p.steelTrim, p, { noEdges: true });
  ropeTie.rotation.x = Math.PI / 2;
  ropeTie.position.set(-0.18, 0.76, 0.36);
  root.add(ropeTie);

  // Quay harbor fish barrels, damp timber crate & iron harbor lantern post
  const b1 = createHoopBarrel(0.3, 0.82, p.woodTimber, p.steelDark, p.inkLineSubtle, 'Harbor_Fish_Barrel_1');
  b1.position.set(-0.96, 0.42, -0.78);
  root.add(b1);

  const b2 = createHoopBarrel(0.27, 0.74, p.woodTimber, p.steelDark, p.inkLineSubtle, 'Harbor_Fish_Barrel_2');
  b2.position.set(-0.42, 0.42, -1.04);
  root.add(b2);

  const crate = createBeveledKiriBlockMesh(0.84, 0.62, 0.68, p.woodTimber, p, {
    name: 'Harbor_Cargo_Crate',
    cornerRadius: 0.03,
    bevel: 0.02,
  });
  crate.position.set(0.42, 0.42 + 0.31, -0.82);
  crate.rotation.y = -0.14;
  root.add(crate);

  // Hooked harbor lantern post
  const lPost = createBeveledKiriDrumMesh(0.055, 0.075, 2.95, p.steelDark, p, { radialSegs: 8, bevel: 0.01 });
  lPost.position.set(1.16, 0.42 + 1.475, -0.62);
  root.add(lPost);

  const lArm = createBeveledKiriBlockMesh(0.48, 0.07, 0.07, p.steelDark, p);
  lArm.position.set(0.94, 3.24, -0.62);
  root.add(lArm);

  const lantern = createKiriLantern(p, 1.15);
  lantern.position.set(0.74, 2.94, -0.62);
  root.add(lantern);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKiriMossStoneLanterns(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kiri;
  const root = new THREE.Group();
  root.name = 'Kiri_29_Mossy_Torii_Lanterns';

  // Wet stone shrine courtyard terrace
  const base = createBeveledKiriBlockMesh(3.45, 0.22, 3.2, p.stonePath, p, {
    name: 'Shrine_Flagstone_Base',
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  base.position.y = 0.11;
  root.add(base);

  // Weathered moss-draped Kirigakure Myojin stone torii arch with curved upturned Kasagi & Shimenawa rope!
  const propMats = getPropDetailMaterials();
  const kiriTone = getFoliageMaterials().species.kiriPine;
  const archZ = -0.45;
  for (const sx of [-1.02, 1.02]) {
    const plinth = createBeveledKiriDrumMesh(0.28, 0.34, 0.42, p.concreteDark, p, { radialSegs: 10, bevel: 0.03 });
    plinth.position.set(sx, 0.22 + 0.21, archZ);
    root.add(plinth);

    const col = createBeveledKiriDrumMesh(0.18, 0.22, 3.15, p.concreteTower, p, {
      name: 'Stone_Torii_Column',
      radialSegs: 10,
      bevel: 0.025,
    });
    col.position.set(sx, 0.62 + 1.575, archZ);
    root.add(col);

    // Carved wedge block (Kusabi) at Nuki tie-beam joint
    const kusabi = createBeveledKiriBlockMesh(0.48, 0.28, 0.32, p.concreteDark, p);
    kusabi.position.set(sx, 3.18, archZ);
    root.add(kusabi);
  }

  // Tie beam (Nuki) + central keystone tablet (Gakuzuka)
  const nuki = createBeveledKiriBlockMesh(2.78, 0.2, 0.24, p.concreteLight, p, {
    cornerRadius: 0.03,
    bevel: 0.02,
  });
  nuki.position.set(0, 3.18, archZ);
  root.add(nuki);

  const gakuzuka = createBeveledKiriBlockMesh(0.42, 0.56, 0.26, p.concreteDark, p, {
    name: 'Torii_Gakuzuka_Tablet',
    cornerRadius: 0.03,
    bevel: 0.02,
  });
  gakuzuka.position.set(0, 3.46, archZ);
  root.add(gakuzuka);

  // Authentic curved Myojin-style upturned Kasagi & Shimaki top lintels
  const kasagiShape = new THREE.Shape();
  kasagiShape.moveTo(-1.72, 0.28);
  kasagiShape.quadraticCurveTo(0, -0.02, 1.72, 0.28);
  kasagiShape.lineTo(1.64, 0.02);
  kasagiShape.quadraticCurveTo(0, -0.2, -1.64, 0.02);
  kasagiShape.closePath();

  const kasagiGeo = new THREE.ExtrudeGeometry(kasagiShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  kasagiGeo.translate(0, 0, -0.22);
  const kasagi = makeKiriMesh(kasagiGeo, p.concreteDark, p, { name: 'Curved_Stone_Kasagi' });
  kasagi.position.set(0, 3.88, archZ);
  root.add(kasagi);

  // Braided sacred Shimenawa rope draped beneath Nuki with 5 white zig-zag Shide paper charms
  const ropeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92, 3.08, archZ + 0.14),
    new THREE.Vector3(-0.46, 2.94, archZ + 0.16),
    new THREE.Vector3(0, 2.88, archZ + 0.16),
    new THREE.Vector3(0.46, 2.94, archZ + 0.16),
    new THREE.Vector3(0.92, 3.08, archZ + 0.14),
  ]);
  const ropeMesh = makePropMesh(new THREE.TubeGeometry(ropeCurve, 18, 0.068, 8, false), propMats.shimenawaRope, null, 'Torii_Shimenawa_Rope');
  root.add(ropeMesh);

  for (let i = 0; i < 5; i++) {
    const t = 0.18 + (i / 4) * 0.64;
    const pt = ropeCurve.getPoint(t);
    const shide = new THREE.Group();
    shide.position.set(pt.x, pt.y - 0.06, pt.z);
    for (let seg = 0; seg < 3; seg++) {
      const strip = makePropMesh(new THREE.BoxGeometry(0.065, 0.09, 0.012), propMats.shidePaper, null, 'Shide_Paper');
      strip.position.set((seg % 2 === 0 ? -1 : 1) * 0.022, -seg * 0.075 - 0.04, 0);
      strip.rotation.z = (seg % 2 === 0 ? 1 : -1) * 0.28;
      shide.add(strip);
    }
    root.add(shide);
  }

  // Soft painterly organic moss pillows draping visibly atop the curved Kasagi lintel (ZERO watermelon rocks!)
  for (const [mx, my, mr, mat] of [
    [-1.02, 4.13, 0.28, kiriTone.mid],
    [-0.28, 4.03, 0.34, kiriTone.shadow],
    [0.44, 4.05, 0.3, kiriTone.mid],
    [1.1, 4.16, 0.24, kiriTone.highlight],
  ] as const) {
    const mossGeo = createFoliageCloudGeo(mr * 1.35, mr * 0.38, 0.24, mx * 9 + 5, 2, 0.45);
    const moss = new THREE.Mesh(mossGeo, mat);
    moss.name = 'Torii_Moss_Pillow';
    moss.position.set(mx, my, archZ);
    moss.castShadow = true;
    moss.receiveShadow = true;
    root.add(moss);
  }

  // Twin carved mossy Ishidoro stone lanterns with open 4-pillar fireboxes & Hoju lotus finials
  for (const sx of [-1.05, 1.05]) {
    const lanG = createDetailedStoneLantern(
      1.05,
      p.concreteTower,
      p.concreteDark,
      p.lanternGlow,
      p.inkLineSubtle,
      true,
      sx < 0 ? 3 : 11,
    );
    lanG.position.set(sx, 0.22, 0.78);
    root.add(lanG);
  }

  // Arching rainforest fern tufts at the torii column bases
  const f1 = buildAAARainforestFern(0.76, 2);
  f1.position.set(-1.32, 0.22, -0.15);
  root.add(f1);

  const f2 = buildAAARainforestFern(0.72, 6);
  f2.position.set(1.3, 0.22, -0.08);
  root.add(f2);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildKiriMistShrineBrazier(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.kiri;
  const root = new THREE.Group();
  root.name = 'Kiri_30_Weapon_Rack_Mist_Beacon';
  const animatedBeacons: THREE.Mesh[] = [];

  // Two-tier octagonal wet karst stone watch pad with carved stepped outer rim
  const outerRim = createBeveledKiriDrumMesh(1.82, 1.94, 0.14, p.concreteDark, p, {
    name: 'Beacon_Stone_Step',
    radialSegs: 8,
    bevel: 0.03,
    subtleEdges: true,
  });
  outerRim.position.y = 0.07;
  root.add(outerRim);

  const pad = createBeveledKiriDrumMesh(1.62, 1.78, 0.24, p.stonePath, p, {
    name: 'Beacon_Stone_Pad',
    radialSegs: 8,
    bevel: 0.04,
  });
  pad.position.y = 0.16;
  root.add(pad);

  // Forged iron Kirigakure coastal fog-beacon brazier tower on left
  const bx = -0.68;
  const bz = 0.18;
  const plinth = createBeveledKiriDrumMesh(0.56, 0.68, 0.56, p.concreteDark, p, { radialSegs: 8, bevel: 0.03 });
  plinth.position.set(bx, 0.28 + 0.28, bz);
  root.add(plinth);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = makeKiriMesh(new THREE.CylinderGeometry(0.05, 0.07, 2.35, 6), p.steelDark, p);
    strut.position.set(bx + Math.cos(a) * 0.28, 0.84 + 1.15, bz + Math.sin(a) * 0.28);
    strut.rotation.order = 'YXZ';
    strut.rotation.y = -a;
    strut.rotation.z = 0.08;
    root.add(strut);
  }

  const bowl = createBeveledKiriDrumMesh(0.48, 0.28, 0.34, p.steelDark, p, {
    name: 'Coastal_Brazier_Bowl',
    radialSegs: 12,
    bevel: 0.025,
  });
  bowl.position.set(bx, 3.16, bz);
  root.add(bowl);

  // Mid-height & upper iron truss collars binding the 4 brazier legs
  for (const [ry, rr] of [
    [1.48, 0.36],
    [2.16, 0.31],
  ] as const) {
    const legRing = makeKiriMesh(new THREE.TorusGeometry(rr, 0.03, 6, 12), p.steelDark, p, { noEdges: true });
    legRing.rotation.x = Math.PI / 2;
    legRing.position.set(bx, ry, bz);
    root.add(legRing);
  }

  // Glowing ember bed + multi-tongue anime fire rising inside the brazier bowl!
  const emberBed = makeKiriMesh(new THREE.SphereGeometry(0.32, 10, 6), p.lanternGlow, p, { noEdges: true });
  emberBed.scale.set(1, 0.35, 1);
  emberBed.position.set(bx, 3.3, bz);
  root.add(emberBed);

  const { group: flameGrp, beaconMesh } = createStylizedFlame(1.12, 5);
  flameGrp.position.set(bx, 3.32, bz);
  root.add(flameGrp);
  animatedBeacons.push(beaconMesh);

  // 4 forged iron canopy support posts connecting brazier bowl cleanly up to pagoda rain cowl
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const cowlStrut = makeKiriMesh(new THREE.CylinderGeometry(0.024, 0.03, 0.94, 6), p.steelDark, p, { noEdges: true });
    cowlStrut.position.set(bx + Math.cos(a) * 0.42, 3.74, bz + Math.sin(a) * 0.42);
    root.add(cowlStrut);
  }

  const cowl = makeKiriMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.64, -0.21),
        new THREE.Vector2(0.58, -0.12),
        new THREE.Vector2(0.38, 0.04),
        new THREE.Vector2(0.16, 0.16),
        new THREE.Vector2(0, 0.21),
      ],
      8,
    ),
    p.plumRoof,
    p,
    { subtleEdges: true },
  );
  cowl.position.set(bx, 4.34, bz);
  root.add(cowl);

  const cowlFinial = makeKiriMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.06, -0.12),
        new THREE.Vector2(0.068, -0.05),
        new THREE.Vector2(0.038, 0.03),
        new THREE.Vector2(0.015, 0.09),
        new THREE.Vector2(0, 0.12),
      ],
      8,
    ),
    p.steelDark,
    p,
    { noEdges: true },
  );
  cowlFinial.position.set(bx, 4.62, bz);
  root.add(cowlFinial);

  // Roofed cedar shinobi great-blade rack on right with diagonal knee braces, hanging lantern & notched broadblades
  const rack = new THREE.Group();
  rack.name = 'Kiri_Greatblade_Rack';
  rack.position.set(0.66, 0.28, -0.32);
  for (const px of [-0.68, 0.68]) {
    const postFoot = createBeveledKiriBlockMesh(0.18, 0.14, 0.18, p.concreteDark, p, { bevel: 0.015 });
    postFoot.position.set(px, 0.07, 0);
    rack.add(postFoot);

    const post = createBeveledKiriBlockMesh(0.11, 2.15, 0.11, p.woodTimber, p);
    post.position.set(px, 1.075, 0);
    rack.add(post);

    const brace = createBeveledKiriBlockMesh(0.07, 0.44, 0.07, p.woodTimber, p);
    brace.position.set(px + (px < 0 ? 0.16 : -0.16), 1.96, 0);
    brace.rotation.z = px < 0 ? -0.78 : 0.78;
    rack.add(brace);
  }
  const roof = createBeveledKiriBlockMesh(1.78, 0.14, 0.9, p.indigoRoof, p, {
    cornerRadius: 0.03,
    bevel: 0.02,
  });
  roof.position.set(0, 2.22, 0.04);
  roof.rotation.x = 0.18;
  rack.add(roof);

  const ridgeBeam = createBeveledKiriBlockMesh(1.86, 0.09, 0.14, p.steelDark, p, { bevel: 0.015 });
  ridgeBeam.position.set(0, 2.34, -0.14);
  rack.add(ridgeBeam);

  // Small oil-paper lantern suspended cleanly from the right rack eave
  const rackLant = createKiriLantern(p, 0.56);
  rackLant.position.set(0.56, 1.88, 0.36);
  rack.add(rackLant);

  // Twin Seven-Swordsmen-inspired notched great-blades resting on wooden peg cradles
  for (let i = 0; i < 2; i++) {
    const sy = 0.82 + i * 0.64;
    const bar = createBeveledKiriBlockMesh(1.36, 0.07, 0.14, p.woodTimber, p);
    bar.position.set(0, sy, 0);
    rack.add(bar);

    for (const pegX of [-0.36, 0.36]) {
      const peg = createBeveledKiriBlockMesh(0.06, 0.12, 0.08, p.steelDark, p);
      peg.position.set(pegX, sy + 0.08, 0.06);
      rack.add(peg);
    }

    const greatblade = createShinobiSword(
      'kiri',
      1.42,
      p.steelTrim,
      p.steelDark,
      p.norenTeal,
      p.inkLineSubtle,
    );
    greatblade.position.set(0.06, sy + 0.18, 0.07);
    rack.add(greatblade);
  }
  root.add(rack);

  // Carved mossy Kirigakure shrine stone lantern (Tōrō) balancing the front-right corner
  const toro = new THREE.Group();
  toro.position.set(1.12, 0.28, 0.72);
  const toroBase = createBeveledKiriDrumMesh(0.24, 0.3, 0.18, p.concreteDark, p, { radialSegs: 6, bevel: 0.02 });
  toroBase.position.y = 0.09;
  toro.add(toroBase);
  const toroShaft = createBeveledKiriDrumMesh(0.11, 0.14, 0.62, p.concreteLight, p, { radialSegs: 8, bevel: 0.015 });
  toroShaft.position.y = 0.48;
  toro.add(toroShaft);
  const toroTray = createBeveledKiriDrumMesh(0.26, 0.18, 0.12, p.concreteDark, p, { radialSegs: 6, bevel: 0.015 });
  toroTray.position.y = 0.84;
  toro.add(toroTray);
  const toroGlow = makeKiriMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 6), p.lanternGlow, p, { noEdges: true });
  toroGlow.position.y = 1.02;
  toro.add(toroGlow);
  const toroCap = makeKiriMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.34, -0.12),
        new THREE.Vector2(0.28, -0.05),
        new THREE.Vector2(0.18, 0.04),
        new THREE.Vector2(0, 0.12),
      ],
      6,
    ),
    p.plumRoof,
    p,
    { subtleEdges: true },
  );
  toroCap.position.y = 1.24;
  toro.add(toroCap);
  root.add(toro);

  // Coopered rain barrel + carved stone water basin & coastal mossy karst rocks, ferns, reeds & mist
  const barrel = createHoopBarrel(0.28, 0.78, p.woodTimber, p.steelDark, p.inkLineSubtle, 'Kiri_Rain_Barrel');
  barrel.position.set(0.32, 0.28, 0.96);
  root.add(barrel);

  for (const [rx, rz, sx, sy, sz, seed] of [
    [-1.32, 0.88, 0.34, 0.26, 0.3, 41],
    [-0.12, 1.32, 0.28, 0.2, 0.24, 73],
    [1.42, -0.58, 0.32, 0.26, 0.28, 97],
  ] as const) {
    const rock = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      seed,
      mat: p.karstRock,
      inkLine: p.inkLineSubtle,
      style: 'karst',
    });
    rock.position.set(rx, 0.24 + sy * 0.85, rz);
    root.add(rock);
  }

  for (const [fx, fz, sc, seed] of [
    [-1.28, -0.56, 0.62, 19],
    [1.36, 0.18, 0.56, 53],
  ] as const) {
    const fern = buildAAARainforestFern(sc, seed);
    fern.position.set(fx, 0.28, fz);
    root.add(fern);
  }

  const reeds = buildAAACanalReedTussock(0.88, 83);
  reeds.position.set(-1.38, 0.22, 0.26);
  root.add(reeds);

  const mistWisp = createMistPlumeCluster(p, 1.35, 0.95, 0.34, 21);
  mistWisp.position.set(-0.42, 0.32, 1.18);
  root.add(mistWisp);

  // Tall silver Kirigakure outpost banner anchored with bolted base collar
  const bBase = createBeveledKiriDrumMesh(0.11, 0.15, 0.14, p.concreteDark, p, { radialSegs: 8, bevel: 0.015 });
  bBase.position.set(-0.78, 0.34, -0.95);
  root.add(bBase);

  const bPole = makeKiriMesh(
    new THREE.CylinderGeometry(0.045, 0.06, 4.2, 8),
    p.steelDark,
    p,
    { name: 'Kiri_Banner_Pole' },
  );
  bPole.position.set(-0.78, 0.28 + 2.1, -0.95);
  root.add(bPole);
  const banner = createKiriBanner(p, 0.62, 2.25, 'Kiri_Outpost_Banner');
  banner.position.set(-0.78, 2.98, -0.89);
  root.add(banner);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons };
}

// ============================================================================
// HIDDEN STONE (IWAGAKURE) — 4 NEW PROP & FOLIAGE PACKS
// ============================================================================

function buildIwaCanyonPineScrub(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.iwa;
  const root = new THREE.Group();
  root.name = 'Iwa_27_Canyon_Scrub_Pines_Boulders';

  // Terraced stratified sandstone outcrop pad
  const pad = createBeveledIwaDrumMesh(1.56, 1.76, 0.24, p.canyonCrag, p, {
    name: 'Canyon_Outcrop_Base',
    radialSegments: 10,
    bevel: 0.05,
  });
  pad.position.y = 0.12;
  root.add(pad);

  // Stepped sedimentary canyon cliff rock outcrops & angular scree talus
  const rocks = [
    { x: -0.68, z: -0.52, rx: 0.86, ry: 0.72, rz: 0.72, s: 1.5 },
    { x: 0.76, z: -0.38, rx: 0.68, ry: 0.52, rz: 0.62, s: 3.9 },
    { x: -0.22, z: 0.76, rx: 0.56, ry: 0.34, rz: 0.48, s: 6.1 },
    { x: -1.16, z: 0.56, rx: 0.3, ry: 0.22, rz: 0.28, s: 9.7 },
  ];
  for (const r of rocks) {
    const rock = buildAAARock({
      rx: r.rx,
      ry: r.ry,
      rz: r.rz,
      style: 'canyon',
      inkLine: p.subtleInkLine,
      seed: r.s,
      name: 'Canyon_Sedimentary_Crag',
    });
    rock.position.set(r.x, 0.18, r.z);
    root.add(rock);
  }

  // Pair of AAA ancient gnarled Shinpaku Canyon Junipers with twin jin deadwood & needle-card clouds
  const j1 = buildAAACanyonJuniper({ scale: 1.28, seed: 23, highDetail: true });
  j1.position.set(-0.42, 0.36, -0.32);
  root.add(j1);

  const j2 = buildAAACanyonJuniper({ scale: 0.94, seed: 71, highDetail: true });
  j2.position.set(0.66, 0.28, -0.16);
  j2.rotation.y = 2.1;
  root.add(j2);

  // Hardy crimson-berried canyon scrub bushes (multi-stem + leaf cards!)
  for (const [sx, sz, rad, sd] of [
    [0.24, 0.72, 0.52, 4],
    [-1.06, 0.18, 0.46, 9],
    [0.12, -0.96, 0.5, 15],
  ] as const) {
    const scrub = createIwaShrubCluster(p, rad, sd);
    scrub.position.set(sx, 0.22, sz);
    root.add(scrub);
  }

  // Stacked sedimentary trail cairn + curved canyon grass clusters grounding the rock outcrop
  const cairn = createStoneCairn(1.05, p.strataStone, p.terracottaRoof, p.subtleInkLine, 8.4);
  cairn.position.set(0.92, 0.22, 0.72);
  root.add(cairn);

  for (const [gx, gz, sc, sd] of [
    [-0.65, 0.96, 1.05, 2],
    [0.52, 0.92, 0.96, 6],
    [1.12, 0.12, 1.0, 10],
  ] as const) {
    const tuft = buildAAAGrassCluster(sc, 'iwaJuniper', sd);
    tuft.position.set(gx, 0.23, gz);
    root.add(tuft);
  }

  const canyonPebbles = buildAAAPebbleCluster({
    style: 'canyon',
    count: 8,
    spread: 0.62,
    scale: 0.84,
    seed: 51,
    name: 'Canyon_Scree_Pebbles',
  });
  canyonPebbles.position.set(-0.18, 0.23, 1.06);
  root.add(canyonPebbles);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildIwaQuarryCraneCart(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.iwa;
  const root = new THREE.Group();
  root.name = 'Iwa_28_Quarry_Hoist_Ore_Cart';

  // Quarry stone work pad
  const pad = createBeveledIwaBlockMesh(3.45, 0.2, 3.25, p.cobblePlaza, p, {
    name: 'Quarry_Work_Pad',
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  pad.position.y = 0.1;
  root.add(pad);

  // Heavy timber-and-iron A-frame quarry pulley hoist on left-back
  const hoist = new THREE.Group();
  hoist.name = 'Iwa_Quarry_Pulley_Hoist';
  hoist.position.set(-0.42, 0.2, -0.42);

  for (const sx of [-0.95, 0.95]) {
    const legF = createBeveledIwaBlockMesh(0.14, 3.85, 0.14, p.woodTimber, p);
    legF.position.set(sx, 1.88, 0.42);
    legF.rotation.x = -0.22;
    hoist.add(legF);

    const legB = createBeveledIwaBlockMesh(0.14, 3.85, 0.14, p.woodTimber, p);
    legB.position.set(sx, 1.88, -0.42);
    legB.rotation.x = 0.22;
    hoist.add(legB);
  }
  const topBeam = createBeveledIwaBlockMesh(2.45, 0.2, 0.24, p.woodTimber, p, {
    name: 'Hoist_Crossbeam',
    cornerRadius: 0.02,
    bevel: 0.02,
  });
  topBeam.position.set(0, 3.74, 0);
  hoist.add(topBeam);

  // Diagonal timber knee-braces stiffening the A-frame + side hand-crank winch drum
  for (const sx of [-0.62, 0.62]) {
    const brace = createBeveledIwaBlockMesh(0.1, 0.88, 0.1, p.woodTimber, p);
    brace.position.set(sx, 3.36, 0);
    brace.rotation.z = sx < 0 ? -0.78 : 0.78;
    hoist.add(brace);
  }
  const winchDrum = createBeveledIwaDrumMesh(0.14, 0.14, 0.68, p.ironDark, p, {
    name: 'Hoist_Winch_Drum',
    radialSegments: 10,
    bevel: 0.015,
  });
  winchDrum.rotation.x = Math.PI / 2;
  winchDrum.position.set(-0.96, 1.24, 0);
  hoist.add(winchDrum);

  const crankArm = createBeveledIwaBlockMesh(0.06, 0.34, 0.06, p.ironDark, p);
  crankArm.position.set(-0.96, 1.38, 0.39);
  hoist.add(crankArm);

  const crankHandle = makeIwaMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8), p.woodTimber, p, { noEdges: true });
  crankHandle.rotation.x = Math.PI / 2;
  crankHandle.position.set(-0.96, 1.52, 0.49);
  hoist.add(crankHandle);

  // Pulley wheel, cable & mid-lift dressed sandstone block
  const pulley = makeIwaMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), p.ironDark, p);
  pulley.rotation.x = Math.PI / 2;
  pulley.position.set(0, 3.44, 0);
  hoist.add(pulley);

  const cable = makeIwaMesh(new THREE.CylinderGeometry(0.025, 0.025, 1.82, 6), p.ironDark, p, { noEdges: true });
  cable.position.set(0, 2.52, 0);
  hoist.add(cable);

  const stoneBlock = createBeveledIwaBlockMesh(0.92, 0.72, 0.78, p.beehiveStone, p, {
    name: 'Hoisted_Sandstone_Block',
    cornerRadius: 0.04,
    bevel: 0.03,
  });
  stoneBlock.position.set(0, 1.32, 0);
  hoist.add(stoneBlock);

  const sling = makeIwaMesh(new THREE.BoxGeometry(0.96, 0.76, 0.14), p.ironDark, p, { noEdges: true });
  sling.position.set(0, 1.32, 0);
  hoist.add(sling);
  root.add(hoist);

  // Heavy wooden quarry ore cart loaded with raw rock chunks on front-right
  const cart = new THREE.Group();
  cart.name = 'Quarry_Ore_Cart';
  cart.position.set(0.68, 0.2, 0.56);
  cart.rotation.y = -0.32;

  for (const [wx, wz] of [
    [-0.56, -0.38],
    [0.56, -0.38],
    [-0.56, 0.38],
    [0.56, 0.38],
  ] as const) {
    const wheel = createSpokedWheel(0.28, 0.07, p.woodTimber, p.ironDark, p.subtleInkLine, 6);
    wheel.position.set(wx, 0.28, wz);
    wheel.rotation.y = Math.PI / 2;
    cart.add(wheel);
  }

  const tub = createBeveledIwaBlockMesh(1.05, 0.56, 1.24, p.woodTimber, p, {
    name: 'Ore_Cart_Tub',
    cornerRadius: 0.03,
    bevel: 0.02,
  });
  tub.position.y = 0.62;
  cart.add(tub);

  for (const [ox, oz, sc, mat] of [
    [-0.18, -0.18, 0.32, p.canyonCrag],
    [0.2, 0.14, 0.28, p.terracottaRoof],
    [0.02, -0.02, 0.36, p.strataStone],
  ] as const) {
    const ore = createSculptedRock(sc, sc * 0.9, sc * 0.85, mat, p.subtleInkLine, ox * 9, 'Quarry_Ore_Rock');
    ore.position.set(ox, 0.86, oz);
    cart.add(ore);
  }
  root.add(cart);

  // Canyon lantern post on rear-right
  const lPost = createBeveledIwaBlockMesh(0.12, 2.55, 0.12, p.ironDark, p);
  lPost.position.set(1.18, 0.2 + 1.275, -0.85);
  root.add(lPost);

  const lamp = createIwaLantern(p, 1.05);
  lamp.position.set(1.18, 2.86, -0.85);
  root.add(lamp);

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildIwaClayPotteryStall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.iwa;
  const root = new THREE.Group();
  root.name = 'Iwa_29_Clay_Amphora_Kiln_Props';

  // Flagstone potter's pad
  const pad = createBeveledIwaBlockMesh(3.45, 0.18, 3.25, p.cobblePlaza, p, {
    name: 'Pottery_Yard_Pad',
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  pad.position.y = 0.09;
  root.add(pad);

  // Crimson shade canopy on 4 timber poles with cross-rafters & scalloped cloth valance
  const propMats = getPropDetailMaterials();
  for (const [px, pz, h] of [
    [-1.24, -1.05, 2.65],
    [1.24, -1.05, 2.65],
    [-1.24, 0.45, 2.25],
    [1.24, 0.45, 2.25],
  ] as const) {
    const post = createBeveledIwaBlockMesh(0.1, h, 0.1, p.woodTimber, p);
    post.position.set(px, 0.18 + h * 0.5, pz);
    root.add(post);
  }
  // Horizontal timber canopy beams supporting the sloped tarp
  const backRail = createBeveledIwaBlockMesh(2.62, 0.09, 0.09, p.woodTimber, p);
  backRail.position.set(0, 2.76, -1.05);
  root.add(backRail);
  const frontRail = createBeveledIwaBlockMesh(2.62, 0.09, 0.09, p.woodTimber, p);
  frontRail.position.set(0, 2.38, 0.45);
  root.add(frontRail);

  const tarp = createBeveledIwaBlockMesh(2.86, 0.07, 1.85, p.crimsonTrim, p, {
    name: 'Kiln_Shade_Tarp',
    cornerRadius: 0.03,
    bevel: 0.015,
  });
  tarp.position.set(0, 2.62, -0.3);
  tarp.rotation.x = 0.24;
  root.add(tarp);

  // Scalloped hanging cloth valance along front eave (hanging cleanly downward along -Y)
  for (let s = -4; s <= 4; s++) {
    const flap = makeIwaMesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.028, 8, 1, false, Math.PI / 2, Math.PI),
      s % 2 === 0 ? p.crimsonTrim : propMats.clayBandOchre,
      p,
      { noEdges: true },
    );
    flap.rotation.x = Math.PI / 2;
    flap.position.set(s * 0.3, 2.38, 0.59);
    root.add(flap);
  }

  // Two-tier cedar pottery drying rack with 4 grounded corner legs & rear cross-brace (NO FLOATING SHELVES!)
  const rack = new THREE.Group();
  rack.name = 'Pottery_Drying_Rack';
  rack.position.set(-0.18, 0.18, -0.82);

  for (const [lx, lz] of [
    [-0.92, -0.24],
    [0.92, -0.24],
    [-0.92, 0.24],
    [0.92, 0.24],
  ] as const) {
    const leg = createBeveledIwaBlockMesh(0.08, 1.54, 0.08, p.woodTimber, p);
    leg.position.set(lx, 0.77, lz);
    rack.add(leg);
  }
  const rackBrace = createBeveledIwaBlockMesh(1.9, 0.06, 0.05, p.woodTimber, p);
  rackBrace.position.set(0, 1.02, -0.24);
  rackBrace.rotation.z = 0.34;
  rack.add(rackBrace);

  for (const sy of [0.68, 1.36]) {
    const shelf = createBeveledIwaBlockMesh(1.98, 0.08, 0.56, p.woodTimber, p);
    shelf.position.y = sy;
    rack.add(shelf);

    for (let i = -2; i <= 2; i++) {
      const miniPot = createClayAmphora(
        0.34,
        i % 2 === 0 ? propMats.terracottaClay : propMats.stonewareClay,
        i % 2 === 0 ? propMats.clayBandOchre : propMats.clayBandCrimson,
        p.subtleInkLine,
        false,
      );
      miniPot.position.set(i * 0.36, sy + 0.04, 0);
      rack.add(miniPot);
    }
  }
  root.add(rack);

  // Oversized handcrafted smooth clay Iwagakure firing amphorae with painted bands & twin arched handles
  const amphorae = [
    { x: -0.92, z: 0.45, s: 1.18, mat: propMats.terracottaClay, band: propMats.clayBandOchre },
    { x: -0.32, z: 0.78, s: 0.92, mat: propMats.stonewareClay, band: propMats.clayBandCrimson },
    { x: 0.92, z: -0.12, s: 1.06, mat: propMats.terracottaClay, band: propMats.clayBandCrimson },
  ];
  for (const a of amphorae) {
    const vase = createClayAmphora(a.s, a.mat, a.band, p.subtleInkLine, true);
    vase.position.set(a.x, 0.18, a.z);
    vase.rotation.y = a.x * 1.4;
    root.add(vase);
  }

  // Carved stone charcoal drying brazier with glowing sculpted ember bed
  const brazier = createBeveledIwaDrumMesh(0.46, 0.38, 0.58, p.stoneDark, p, {
    name: 'Kiln_Charcoal_Brazier',
    radialSegments: 10,
    bevel: 0.03,
  });
  brazier.position.set(0.68, 0.18 + 0.29, 0.78);
  root.add(brazier);

  const brazierRim = makeIwaMesh(new THREE.TorusGeometry(0.42, 0.055, 6, 12), p.stoneDark, p, { noEdges: true });
  brazierRim.rotation.x = Math.PI / 2;
  brazierRim.position.set(0.68, 0.76, 0.78);
  root.add(brazierRim);

  for (let c = 0; c < 9; c++) {
    const ang = (c / 9) * Math.PI * 2;
    const rad = c === 0 ? 0 : 0.14 + (c % 2) * 0.11;
    const coalRadius = 0.085 + (c % 3) * 0.015;
    const coal = new THREE.Mesh(
      createFoliageCloudGeo(coalRadius * 1.1, coalRadius * 0.65, coalRadius, c * 13 + 7, 1, 0.44),
      c % 3 === 0 ? propMats.charcoalDark : propMats.charcoalEmber,
    );
    coal.position.set(0.68 + Math.cos(ang) * rad, 0.78, 0.78 + Math.sin(ang) * rad);
    root.add(coal);
  }

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons: [] };
}

function buildIwaCanyonLanternWall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.iwa;
  const root = new THREE.Group();
  root.name = 'Iwa_30_Canyon_Waystone_Braziers';
  const animatedBeacons: THREE.Mesh[] = [];

  // Stepped stone ceremonial curb plinth
  const base = createBeveledIwaBlockMesh(3.45, 0.24, 2.85, p.cobblePlaza, p, {
    name: 'Waystone_Plinth',
    cornerRadius: 0.1,
    bevel: 0.035,
  });
  base.position.y = 0.12;
  root.add(base);

  // Carved stratified Iwagakure boundary waystone stele centered
  const steleBase = createBeveledIwaBlockMesh(1.42, 0.45, 0.86, p.stoneDark, p, {
    cornerRadius: 0.06,
    bevel: 0.03,
  });
  steleBase.position.set(0, 0.24 + 0.225, -0.32);
  root.add(steleBase);

  const stele = createBeveledIwaBlockMesh(1.16, 2.45, 0.56, p.strataStone, p, {
    name: 'Iwa_Waystone_Stele',
    cornerRadius: 0.08,
    bevel: 0.04,
  });
  stele.position.set(0, 0.68 + 1.225, -0.32);
  root.add(stele);

  // Carved side stone pilasters + double-tier terracotta roof cornice on the stele
  for (const sx of [-0.62, 0.62]) {
    const pilaster = createBeveledIwaBlockMesh(0.18, 2.38, 0.62, p.beehiveStone, p, {
      cornerRadius: 0.03,
      bevel: 0.02,
    });
    pilaster.position.set(sx, 1.88, -0.32);
    root.add(pilaster);
  }

  const cap = createBeveledIwaBlockMesh(1.52, 0.22, 0.84, p.terracottaRoof, p, {
    cornerRadius: 0.05,
    bevel: 0.03,
  });
  cap.position.set(0, 3.22, -0.32);
  root.add(cap);

  const capRidge = createBeveledIwaBlockMesh(1.12, 0.18, 0.42, p.crimsonTrim, p, {
    cornerRadius: 0.04,
    bevel: 0.025,
  });
  capRidge.position.set(0, 3.42, -0.32);
  root.add(capRidge);

  // Prominent inset crimson 土 Earth crest medallion on front face
  const crest = createEarthCrestMedallion(p, 0.48, 'Waystone_Earth_Crest');
  crest.position.set(0, 2.15, -0.02);
  root.add(crest);

  // Twin forged wrought-iron canyon flame braziers with 4 rib-buttresses & sculpted multi-tongue fire!
  for (const sx of [-1.14, 1.14]) {
    const pedestal = createBeveledIwaDrumMesh(0.24, 0.34, 1.18, p.ironDark, p, {
      name: 'Canyon_Brazier_Stand',
      radialSegments: 8,
      bevel: 0.025,
    });
    pedestal.position.set(sx, 0.24 + 0.59, 0.46);
    root.add(pedestal);

    // Forged iron collar band + 4 flared bowl cage ribs
    const collar = makeIwaMesh(new THREE.TorusGeometry(0.29, 0.032, 6, 10), p.stoneDark, p, { noEdges: true });
    collar.rotation.x = Math.PI / 2;
    collar.position.set(sx, 1.38, 0.46);
    root.add(collar);

    const bowl = createBeveledIwaDrumMesh(0.44, 0.24, 0.3, p.ironDark, p, {
      radialSegments: 10,
      bevel: 0.02,
    });
    bowl.position.set(sx, 1.54, 0.46);
    root.add(bowl);

    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2 + Math.PI / 4;
      const prong = makeIwaMesh(new THREE.BoxGeometry(0.05, 0.26, 0.05), p.ironDark, p, { noEdges: true });
      prong.position.set(sx + Math.cos(a) * 0.4, 1.72, 0.46 + Math.sin(a) * 0.4);
      root.add(prong);
    }

    const { group: fireGrp, beaconMesh } = createStylizedFlame(0.95, sx < 0 ? 3 : 9);
    fireGrp.position.set(sx, 1.66, 0.46);
    root.add(fireGrp);
    animatedBeacons.push(beaconMesh);
  }

  // Tall Iwagakure garrison banner mounted on grounded iron flagpole + corner stone bollards
  const bPole = makeIwaMesh(
    new THREE.CylinderGeometry(0.045, 0.06, 4.3, 8),
    p.ironDark,
    p,
    { name: 'Iwa_Banner_Pole' },
  );
  bPole.position.set(1.18, 0.24 + 2.15, -0.82);
  root.add(bPole);
  const banner = createIwaBanner(p, 0.64, 2.35, 'Iwa_Waystone_Banner');
  banner.position.set(1.18, 3.05, -0.76);
  root.add(banner);

  for (const bx of [-1.35, 1.35]) {
    const bollard = createBeveledIwaDrumMesh(0.14, 0.18, 0.62, p.beehiveStone, p, {
      radialSegments: 8,
      bevel: 0.02,
    });
    bollard.position.set(bx, 0.24 + 0.31, 1.05);
    root.add(bollard);
  }

  return { root, explodeLayers: [], animatedGates: [], animatedBeacons };
}

// ============================================================================
// UNIFIED DISPATCHER FOR ALL 20 VILLAGE ENVIRONMENT PROPS & FOLIAGE PACKS
// ============================================================================

export function buildVillageEnvPropPackPiece(
  pieceId: NarutoPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    // Hidden Cloud (Kumogakure)
    case 'kumoAlpinePineGrove':
      return buildKumoAlpinePineGrove(palettes);
    case 'kumoLightningRodCluster':
      return buildKumoLightningRodCluster(palettes);
    case 'kumoMountainBrazierWalk':
      return buildKumoMountainBrazierWalk(palettes);
    case 'kumoCargoDepotProps':
      return buildKumoCargoDepotProps(palettes);

    // Hidden Sand (Sunagakure)
    case 'sunaOasisPalmGrove':
      return buildSunaOasisPalmGrove(palettes);
    case 'sunaWindScoopProps':
      return buildSunaWindScoopProps(palettes);
    case 'sunaBazaarCartStall':
      return buildSunaBazaarCartStall(palettes);
    case 'sunaSandstoneCairnShrine':
      return buildSunaSandstoneCairnShrine(palettes);

    // Hidden Leaf (Konohagakure)
    case 'konohaSakuraMapleGrove':
      return buildKonohaSakuraMapleGrove(palettes);
    case 'konohaBambooGardenSet':
      return buildKonohaBambooGardenSet(palettes);
    case 'konohaStreetUtilityProps':
      return buildKonohaStreetUtilityProps(palettes);
    case 'konohaFestivalStallProps':
      return buildKonohaFestivalStallProps(palettes);

    // Hidden Mist (Kirigakure)
    case 'kiriMistyPineGrove':
      return buildKiriMistyPineGrove(palettes);
    case 'kiriCanalReedDockProps':
      return buildKiriCanalReedDockProps(palettes);
    case 'kiriMossStoneLanterns':
      return buildKiriMossStoneLanterns(palettes);
    case 'kiriMistShrineBrazier':
      return buildKiriMistShrineBrazier(palettes);

    // Hidden Stone (Iwagakure)
    case 'iwaCanyonPineScrub':
      return buildIwaCanyonPineScrub(palettes);
    case 'iwaQuarryCraneCart':
      return buildIwaQuarryCraneCart(palettes);
    case 'iwaClayPotteryStall':
      return buildIwaClayPotteryStall(palettes);
    case 'iwaCanyonLanternWall':
      return buildIwaCanyonLanternWall(palettes);

    default:
      return null;
  }
}
