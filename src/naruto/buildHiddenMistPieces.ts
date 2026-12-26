import * as THREE from 'three';
import { KiriMaterialPalette } from './kiriMaterials';
import type { KiriPieceId } from './narutoKitSpecs';
import type {
  AnimatedGateEntry,
  BuiltNarutoPiece,
  ExplodeLayerEntry,
} from './buildHiddenCloudPieces';
import {
  addKiriHorizontalBands,
  createBeveledKiriBlockMesh,
  createBeveledKiriDrumMesh,
  createCurvedKiriGableRoof,
  createKarstPeakMesh,
  createKiriBanner,
  createKiriDomeRoof,
  createKiriLantern,
  createKiriPillarColumn,
  createKiriSignboard,
  createKiriStraightRailing,
  createMistPlumeCluster,
  createMistyPine,
  createMossRooftopCrown,
  createRainDownspout,
  createWaterCrestMedallion,
  makeKiriMesh,
} from './kiriGeometryHelpers';
import {
  buildAAABush,
  buildAAACanalReedTussock,
  buildAAAFoliageTuftCluster,
  buildAAARainforestFern,
  buildAAARock,
} from './narutoFoliageEngine';

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

/**
 * Helper to create a sculpted Kirigakure dark recessed arched tunnel doorway portal
 * with carved keystone block, recessed shadow void, stepped threshold & optional sloped rain-hood.
 */
function createArchedTunnelPortal(
  palette: KiriMaterialPalette,
  width: number,
  height: number,
  depth: number,
  name = 'Kiri_Arched_Portal',
  opts: { withCanopy?: boolean; withSteps?: boolean; withKeystone?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const halfW = width * 0.5;
  const springY = Math.max(0.4, height - halfW);

  // Outer sculpted stone arch surround
  const outerShape = new THREE.Shape();
  outerShape.moveTo(-halfW - 0.34, 0);
  outerShape.lineTo(halfW + 0.34, 0);
  outerShape.lineTo(halfW + 0.34, springY);
  outerShape.absarc(0, springY, halfW + 0.34, 0, Math.PI, false);
  outerShape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-halfW, 0);
  hole.lineTo(-halfW, springY);
  hole.absarc(0, springY, halfW, Math.PI, 0, true);
  hole.lineTo(halfW, 0);
  hole.closePath();
  outerShape.holes.push(hole);

  const innerD = Math.max(0.12, depth - 0.06);
  const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: innerD,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 22,
  });
  frameGeo.translate(0, 0, -innerD * 0.5);
  frameGeo.computeVertexNormals();
  g.add(makeKiriMesh(frameGeo, palette.concreteLight, palette, { edgeAngle: 34, subtleEdges: true }));

  // Deep shadowy recessed arch interior void
  const voidShape = new THREE.Shape();
  voidShape.moveTo(-halfW + 0.02, 0);
  voidShape.lineTo(halfW - 0.02, 0);
  voidShape.lineTo(halfW - 0.02, springY);
  voidShape.absarc(0, springY, halfW - 0.02, 0, Math.PI, false);
  voidShape.closePath();
  const voidGeo = new THREE.ExtrudeGeometry(voidShape, {
    depth: Math.max(0.18, depth * 0.72),
    bevelEnabled: false,
    curveSegments: 18,
  });
  voidGeo.translate(0, 0, -Math.max(0.18, depth * 0.72) * 0.5);
  g.add(makeKiriMesh(voidGeo, palette.portalVoid, palette, { noEdges: true }));

  if (opts.withKeystone !== false) {
    const keystone = createBeveledKiriBlockMesh(
      Math.max(0.3, width * 0.25),
      Math.max(0.34, width * 0.21),
      depth + 0.14,
      palette.concreteDark,
      palette,
      { cornerRadius: 0.04, bevelSize: 0.022, subtleEdges: true },
    );
    keystone.position.set(0, springY + halfW + 0.16, 0.02);
    g.add(keystone);
  }

  if (opts.withSteps) {
    const stepA = createBeveledKiriBlockMesh(
      width + 0.85,
      0.14,
      depth * 0.65 + 0.52,
      palette.stonePath,
      palette,
      { cornerRadius: 0.05, bevelSize: 0.022, subtleEdges: true },
    );
    stepA.position.set(0, 0.07, depth * 0.35 + 0.18);
    g.add(stepA);

    const stepB = createBeveledKiriBlockMesh(
      width + 0.55,
      0.24,
      depth * 0.55 + 0.26,
      palette.concreteLight,
      palette,
      { cornerRadius: 0.04, bevelSize: 0.02, subtleEdges: true },
    );
    stepB.position.set(0, 0.12, depth * 0.25 + 0.08);
    g.add(stepB);
  }

  if (opts.withCanopy) {
    const canopy = createBeveledKiriBlockMesh(
      width + 0.88,
      0.11,
      0.66,
      palette.steelDark,
      palette,
      { cornerRadius: 0.04, bevelSize: 0.02, subtleEdges: true },
    );
    canopy.position.set(0, height + 0.22, depth * 0.5 + 0.2);
    canopy.rotation.x = 0.24;
    g.add(canopy);

    for (const sx of [-1, 1]) {
      const strut = createBeveledKiriBlockMesh(0.065, 0.38, 0.065, palette.steelTrim, palette, {
        cornerRadius: 0.015,
        bevelSize: 0.01,
        noEdges: true,
      });
      strut.position.set(sx * (halfW + 0.26), height + 0.04, depth * 0.5 + 0.16);
      strut.rotation.x = -0.62;
      g.add(strut);
    }
  }

  return g;
}

/**
 * Helper for circular cantilevered Kirigakure steel observation catwalks on tall cylindrical towers.
 */
function createCircularCatwalkRing(
  palette: KiriMaterialPalette,
  radius: number,
  segs = 28,
): THREE.Group {
  const g = new THREE.Group();
  const deck = createBeveledKiriDrumMesh(
    radius + 0.38,
    radius + 0.28,
    0.15,
    palette.steelDark,
    palette,
    { radialSegs: segs, bevel: 0.025, subtleEdges: true },
  );
  g.add(deck);

  const topRail = makeKiriMesh(
    new THREE.TorusGeometry(radius + 0.34, 0.032, 8, segs),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  topRail.rotation.x = Math.PI / 2;
  topRail.position.y = 0.62;
  g.add(topRail);

  const midRail = makeKiriMesh(
    new THREE.TorusGeometry(radius + 0.34, 0.022, 6, segs),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  midRail.rotation.x = Math.PI / 2;
  midRail.position.y = 0.34;
  g.add(midRail);

  const postGeo = new THREE.CylinderGeometry(0.026, 0.03, 0.62, 8);
  const bootGeo = new THREE.CylinderGeometry(0.048, 0.054, 0.045, 8);
  const posts = 12;
  for (let i = 0; i < posts; i++) {
    const ang = (i / posts) * Math.PI * 2;
    const px = Math.sin(ang) * (radius + 0.34);
    const pz = Math.cos(ang) * (radius + 0.34);
    const p = makeKiriMesh(postGeo, palette.steelDark, palette, { noEdges: true });
    p.position.set(px, 0.32, pz);
    g.add(p);

    const boot = makeKiriMesh(bootGeo, palette.steelTrim, palette, { noEdges: true });
    boot.position.set(px, 0.09, pz);
    g.add(boot);
  }
  return g;
}

/**
 * 1. Mizukage Citadel Palace (3x3 cells = 18m x 18m at 1.5x Unity scale, H ~23.5m)
 * Exact 1:1 Shonen Jump / Naruto Shippuden canon centerpiece:
 * - Monumental flat-faced slightly battered warm-stone fortress bastion with huge tall
 *   semicircular dark vaulted archway framed by radial dressed stone arch voussoirs
 * - Crisp vertical side corner returns tying cleanly into sweeping flanking rampart walls
 * - Broad smooth pale-silver cylindrical Mizukage Office drum seated flush atop the bastion,
 *   centered with the circular '水' (Water) Kanji crest & a crisp lower ring of dark port windows
 * - Iconic two-tier deep eggplant-plum shingled dome crown sandwiching a continuous recessed
 *   two-row panoramic steel-mullioned blue-grey glass observatory gallery
 */
function buildMizukagePalace(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Mizukage_Citadel_Palace';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // -------------------------------------------------------------------------
  // A. MONUMENTAL FLAT-FACED STONE FORTRESS BASTION + COLOSSAL DARK ARCHWAY
  //    Local span: 12.6m W x 10.8m D x 7.4m H (fuses 1:1 flush with sweeping ramparts!)
  // -------------------------------------------------------------------------
  const bastionW = 12.6;
  const bastionH = 7.4;
  const bastionD = 10.8;
  const archW = 4.4;
  const archHalfW = archW * 0.5;
  const archSpringY = 3.55;

  const bastionShape = new THREE.Shape();
  bastionShape.moveTo(-bastionW * 0.5, 0);
  bastionShape.lineTo(-archHalfW, 0);
  bastionShape.lineTo(-archHalfW, archSpringY);
  bastionShape.absarc(0, archSpringY, archHalfW, Math.PI, 0, true);
  bastionShape.lineTo(archHalfW, 0);
  bastionShape.lineTo(bastionW * 0.5, 0);
  bastionShape.lineTo(bastionW * 0.485, bastionH);
  bastionShape.lineTo(-bastionW * 0.485, bastionH);
  bastionShape.closePath();

  const bastionGeo = new THREE.ExtrudeGeometry(bastionShape, {
    depth: bastionD,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 2,
    curveSegments: 28,
  });
  bastionGeo.translate(0, 0, -bastionD * 0.5);

  const bPos = bastionGeo.getAttribute('position');
  const bNorm = bastionGeo.getAttribute('normal');
  const bUv = bastionGeo.getAttribute('uv');
  if (bPos && bNorm && bUv) {
    for (let i = 0; i < bPos.count; i++) {
      const nx = Math.abs(bNorm.getX(i));
      const ny = Math.abs(bNorm.getY(i));
      const nz = Math.abs(bNorm.getZ(i));
      const px = bPos.getX(i);
      const py = bPos.getY(i);
      const pz = bPos.getZ(i);
      if (ny >= nx && ny >= nz) {
        bUv.setXY(i, px * 0.14 + 0.5, pz * 0.14 + 0.5);
      } else if (nx >= nz) {
        bUv.setXY(i, pz * 0.14 + 0.5, py * 0.16);
      } else {
        bUv.setXY(i, px * 0.14 + 0.5, py * 0.16);
      }
    }
    bUv.needsUpdate = true;
  }
  bastionGeo.computeVertexNormals();
  root.add(
    makeKiriMesh(bastionGeo, palette.concreteTower, palette, {
      name: 'Mizukage_Arch_Bastion_Block',
      edgeAngle: 36,
      subtleEdges: true,
    }),
  );

  // Deep shadowy recessed vault interior backing inside the colossal archway
  const voidShape = new THREE.Shape();
  voidShape.moveTo(-archHalfW + 0.03, 0);
  voidShape.lineTo(archHalfW - 0.03, 0);
  voidShape.lineTo(archHalfW - 0.03, archSpringY);
  voidShape.absarc(0, archSpringY, archHalfW - 0.03, 0, Math.PI, false);
  voidShape.closePath();
  const voidGeo = new THREE.ExtrudeGeometry(voidShape, {
    depth: bastionD * 0.72,
    bevelEnabled: false,
    curveSegments: 24,
  });
  voidGeo.translate(0, 0, -bastionD * 0.44);
  root.add(
    makeKiriMesh(voidGeo, palette.portalVoid, palette, {
      name: 'Mizukage_Arch_Shadow_Void',
      noEdges: true,
    }),
  );

  // Carved radial stone voussoir ring + projecting keystone framing the giant semicircular archway
  const voussoirCount = 15;
  const archRimR = archHalfW + 0.25;
  for (let i = 0; i < voussoirCount; i++) {
    const ang = (i / (voussoirCount - 1)) * Math.PI;
    const vx = Math.cos(ang) * archRimR;
    const vy = archSpringY + Math.sin(ang) * archRimR;
    const isKeystone = i === Math.floor(voussoirCount / 2);
    const stone = createBeveledKiriBlockMesh(
      isKeystone ? 0.56 : 0.44,
      isKeystone ? 0.74 : 0.52,
      isKeystone ? 0.44 : 0.34,
      isKeystone ? palette.concreteLight : palette.concreteTower,
      palette,
      { cornerRadius: 0.03, bevelSize: 0.02, subtleEdges: true },
    );
    stone.position.set(vx, vy, bastionD * 0.5 + 0.11);
    stone.rotation.z = ang - Math.PI * 0.5;
    root.add(stone);
  }
  for (const sx of [-1, 1]) {
    const jamb = createBeveledKiriBlockMesh(0.48, archSpringY, 0.32, palette.concreteLight, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    jamb.position.set(sx * archRimR, archSpringY * 0.5, bastionD * 0.5 + 0.09);
    root.add(jamb);
  }

  // Sculpted dark-steel & plum ceremonial lintel canopy crowning the archway entrance
  const archBrow = createBeveledKiriBlockMesh(5.6, 0.3, 0.92, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
    noEdges: true,
  });
  archBrow.position.set(0, archSpringY + archRimR + 0.46, bastionD * 0.5 + 0.34);
  root.add(archBrow);

  // Monumental battered fortress buttresses, ceremonial braziers & 4-wave Indigo Kirigakure Banners
  for (const sx of [-1, 1]) {
    const cornerPier = createBeveledKiriBlockMesh(
      sx > 0 ? 1.44 : 1.28,
      bastionH - 0.08,
      1.38,
      sx > 0 ? palette.concreteDark : palette.concreteTower,
      palette,
      { cornerRadius: 0.04, bevelSize: 0.03, subtleEdges: true },
    );
    cornerPier.position.set(sx * (bastionW * 0.48), (bastionH - 0.08) * 0.5, bastionD * 0.45);
    root.add(cornerPier);

    const buttressLower = createBeveledKiriBlockMesh(1.42, 4.45, 1.38, palette.concreteDark, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.03,
      subtleEdges: true,
    });
    buttressLower.position.set(sx * 4.3, 2.225, bastionD * 0.5 + 0.46);
    root.add(buttressLower);

    const buttressUpper = createBeveledKiriBlockMesh(1.08, 2.9, 0.96, palette.concreteTower, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.025,
      subtleEdges: true,
    });
    buttressUpper.position.set(sx * 4.3, 5.82, bastionD * 0.5 + 0.28);
    root.add(buttressUpper);

    const brazierBowl = createBeveledKiriDrumMesh(0.44, 0.28, 0.38, palette.steelDark, palette, {
      radialSegs: 12,
      bevel: 0.02,
      noEdges: true,
    });
    brazierBowl.position.set(sx * 4.3, 4.64, bastionD * 0.5 + 0.78);
    root.add(brazierBowl);

    const brazierGlow = makeKiriMesh(
      new THREE.SphereGeometry(0.25, 10, 8),
      palette.lanternGlow,
      palette,
      { name: 'Mizukage_Ceremonial_Brazier_Flame', noEdges: true },
    );
    brazierGlow.scale.set(1, 1.38, 1);
    brazierGlow.position.set(sx * 4.3, 4.94, bastionD * 0.5 + 0.78);
    root.add(brazierGlow);
    animatedBeacons.push(brazierGlow);

    const banner = createKiriBanner(palette, 0.96, 3.05, 'indigo');
    banner.position.set(sx * 3.16, 5.18, bastionD * 0.5 + 0.24);
    root.add(banner);
  }

  // Row of carved stone machicolation corbel brackets beneath the upper fortress parapet cornice
  for (let i = -5; i <= 5; i++) {
    const corbel = createBeveledKiriBlockMesh(0.32, 0.48, 0.44, palette.concreteDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    corbel.position.set(i * 1.12, bastionH - 0.16, bastionD * 0.5 + 0.18);
    root.add(corbel);
  }

  const bastionCoping = createBeveledKiriBlockMesh(
    bastionW + 0.52,
    0.4,
    bastionD + 0.58,
    palette.concreteLight,
    palette,
    { cornerRadius: 0.06, bevelSize: 0.035, subtleEdges: true },
  );
  bastionCoping.position.set(0, bastionH + 0.18, 0);
  root.add(bastionCoping);

  // -------------------------------------------------------------------------
  // A2. TWIN GUARDIAN SENTINEL FLANKING TURRETS + ELEVATED SKYBRIDGE GALLERIES
  //     Creates an unmistakable tripartite Kirigakure fortress-castle silhouette!
  //     Kept tightly inside local ±7.2m X/Z so footprint fits 3x3 Unity grid cleanly.
  // -------------------------------------------------------------------------
  const flankTurretsGroup = new THREE.Group();
  flankTurretsGroup.name = 'Mizukage_Guardian_Flank_Turrets';

  for (const sx of [-1, 1]) {
    const tx = sx * 4.82;
    const tz = -3.05;
    const tr = 1.28;

    // Grounded lower masonry pier anchoring the flanking turret cleanly to y = 0
    const turretBase = createBeveledKiriDrumMesh(tr * 1.12, tr * 1.18, 7.55, palette.concreteDark, palette, {
      radialSegs: 16,
      bevel: 0.04,
      subtleEdges: true,
    });
    turretBase.position.set(tx, 3.775, tz);
    flankTurretsGroup.add(turretBase);

    // Upper banded pale-silver sentinel turret shaft rising boldly beside the main rotunda!
    const turretShaft = createBeveledKiriDrumMesh(tr * 0.96, tr * 1.04, 7.6, palette.concreteLight, palette, {
      radialSegs: 16,
      bevel: 0.04,
      subtleEdges: true,
    });
    turretShaft.position.set(tx, 11.35, tz);
    flankTurretsGroup.add(turretShaft);

    // Mid-height dark-steel collar ring & recessed watch slits
    const turretBelt = makeKiriMesh(
      new THREE.TorusGeometry(tr * 1.06, 0.07, 8, 16),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    turretBelt.rotation.x = Math.PI / 2;
    turretBelt.position.set(tx, 11.4, tz);
    flankTurretsGroup.add(turretBelt);

    for (let row = 0; row < 2; row++) {
      const wy = 9.8 + row * 2.7;
      for (let w = 0; w < 6; w++) {
        const ang = (w / 6) * Math.PI * 2 + 0.25;
        const slit = makeKiriMesh(
          new THREE.BoxGeometry(0.32, 0.56, 0.14),
          row === 1 ? palette.windowGrid : palette.portalVoid,
          palette,
          { noEdges: true },
        );
        slit.position.set(tx + Math.sin(ang) * (tr * 0.99), wy, tz + Math.cos(ang) * (tr * 0.99));
        slit.rotation.y = ang;
        flankTurretsGroup.add(slit);
      }
    }

    // Flared upturned cobalt-blue Kirigakure pagoda helmet roof crowning each guardian turret!
    const turretRoofPts = [
      new THREE.Vector2(0.02, 0.0),
      new THREE.Vector2(tr * 1.42, 0.05),
      new THREE.Vector2(tr * 1.48, 0.16),
      new THREE.Vector2(tr * 1.15, 0.52),
      new THREE.Vector2(tr * 0.72, 1.18),
      new THREE.Vector2(tr * 0.28, 1.78),
      new THREE.Vector2(0.02, 1.95),
    ];
    const turretRoofGeo = new THREE.LatheGeometry(turretRoofPts, 16);
    turretRoofGeo.computeVertexNormals();
    const turretRoof = makeKiriMesh(turretRoofGeo, palette.indigoRoof, palette, {
      edgeAngle: 32,
      subtleEdges: true,
    });
    turretRoof.position.set(tx, 15.1, tz);
    flankTurretsGroup.add(turretRoof);

    // Tall steel lightning-rod finial on each flanking guardian turret
    const turretSpire = makeKiriMesh(
      new THREE.CylinderGeometry(0.04, 0.1, 2.05, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    turretSpire.position.set(tx, 17.95, tz);
    flankTurretsGroup.add(turretSpire);

    const turretOrb = makeKiriMesh(
      new THREE.OctahedronGeometry(0.18, 0),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    turretOrb.position.set(tx, 19.02, tz);
    flankTurretsGroup.add(turretOrb);
    animatedBeacons.push(turretOrb);

    // Elevated enclosed Kirigakure steel skybridge linking each flanking turret into the central rotunda!
    const bridge = createBeveledKiriBlockMesh(2.2, 1.12, 1.08, palette.steelDark, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.02,
      noEdges: true,
    });
    bridge.position.set(sx * 4.05, 10.65, -2.35);
    bridge.rotation.y = sx * -0.42;
    flankTurretsGroup.add(bridge);

    const bridgeRoof = createBeveledKiriBlockMesh(2.32, 0.24, 1.32, palette.plumRoof, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    bridgeRoof.position.set(sx * 4.05, 11.34, -2.35);
    bridgeRoof.rotation.y = sx * -0.42;
    flankTurretsGroup.add(bridgeRoof);
  }

  root.add(flankTurretsGroup);
  addExplode(explodeLayers, flankTurretsGroup, 1.4);

  // -------------------------------------------------------------------------
  // B. GRAND PALE-SILVER MIZUKAGE OFFICE ROTUNDA + COLONNADE BALCONY
  //    y = 7.6 .. 12.6m (elevated grander proportion with sculpted 水 crest portico!)
  // -------------------------------------------------------------------------
  const midDrumGroup = new THREE.Group();
  midDrumGroup.name = 'Mizukage_Palace_Drum';

  const drumR = 5.52;
  const drumH = 4.45;
  const drumBaseY = bastionH + 0.64; // y = 8.04

  const drumBasePlinth = createBeveledKiriDrumMesh(
    drumR + 0.44,
    drumR + 0.62,
    0.52,
    palette.concreteDark,
    palette,
    { radialSegs: 40, bevel: 0.04, subtleEdges: true },
  );
  drumBasePlinth.position.y = bastionH + 0.44;
  midDrumGroup.add(drumBasePlinth);

  // Cantilevered circular ceremonial balcony terrace railing ringing the base of the Mizukage rotunda
  const terraceCatwalk = createCircularCatwalkRing(palette, drumR + 0.32, 36);
  terraceCatwalk.position.y = bastionH + 0.72;
  midDrumGroup.add(terraceCatwalk);

  const drum = createBeveledKiriDrumMesh(
    drumR,
    drumR + 0.08,
    drumH,
    palette.concreteLight,
    palette,
    { name: 'Palace_Silver_White_Drum', radialSegs: 40, bevel: 0.06 },
  );
  drum.position.y = drumBaseY + drumH * 0.5; // y = 8.04 .. 12.49
  midDrumGroup.add(drum);

  // 16 Projecting vertical fluted stone colonnade pilasters around the pale-silver drum
  const pilasterCount = 16;
  const pilasterGeo = createBeveledKiriBlockMesh(0.26, drumH - 0.16, 0.26, palette.concreteTower, palette, {
    cornerRadius: 0.02,
    bevelSize: 0.015,
    noEdges: true,
  }).geometry;
  for (let i = 0; i < pilasterCount; i++) {
    const ang = ((i + 0.5) / pilasterCount) * Math.PI * 2;
    const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
    if (Math.abs(normAng) < 0.28) continue;
    const pil = makeKiriMesh(pilasterGeo, palette.concreteTower, palette, { noEdges: true });
    pil.position.set(Math.sin(ang) * (drumR + 0.07), drumBaseY + drumH * 0.5, Math.cos(ang) * (drumR + 0.07));
    pil.rotation.y = ang;
    midDrumGroup.add(pil);
  }

  // Crisp mid-drum architectural stringcourse + upper collar ring beneath the lower plum skirt
  for (const ry of [10.45, 12.38]) {
    const ring = makeKiriMesh(
      new THREE.TorusGeometry(drumR + 0.08, ry > 12 ? 0.085 : 0.055, 8, 40),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    midDrumGroup.add(ring);
  }

  // Two disciplined Kirigakure anime port-window bands wrapping the pale-silver drum!
  const portCount = 18;
  for (let i = 0; i < portCount; i++) {
    const ang = (i / portCount) * Math.PI * 2;
    const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
    if (Math.abs(normAng) < 0.22) continue;
    const px = Math.sin(ang) * (drumR + 0.045);
    const pz = Math.cos(ang) * (drumR + 0.045);

    // Lower signature dark port window + steel sill
    const portWin = createBeveledKiriBlockMesh(0.48, 0.4, 0.16, palette.portalVoid, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    portWin.position.set(px, 9.15, pz);
    portWin.rotation.y = ang;
    midDrumGroup.add(portWin);

    const portSill = createBeveledKiriBlockMesh(0.58, 0.07, 0.22, palette.steelDark, palette, {
      cornerRadius: 0.01,
      bevelSize: 0.008,
      noEdges: true,
    });
    portSill.position.set(px, 8.92, pz);
    portSill.rotation.y = ang;
    midDrumGroup.add(portSill);

    // Upper mezzanine narrow administrative slit window
    const upperSlit = createBeveledKiriBlockMesh(0.42, 0.54, 0.15, palette.windowGrid, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    upperSlit.position.set(px, 11.42, pz);
    upperSlit.rotation.y = ang;
    midDrumGroup.add(upperSlit);
  }

  // Monumental Framed '水' (Water / Mizukage) Crest Medallion dead-center with double steel halo & flanking pilasters!
  const crestY = 10.25;
  const crestBacking = createBeveledKiriBlockMesh(2.95, 2.75, 0.34, palette.concreteTower, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  crestBacking.position.set(0, crestY, drumR + 0.06);
  midDrumGroup.add(crestBacking);

  const crestCanopy = createBeveledKiriBlockMesh(3.25, 0.28, 0.62, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
    noEdges: true,
  });
  crestCanopy.position.set(0, crestY + 1.48, drumR + 0.18);
  midDrumGroup.add(crestCanopy);

  const crestHaloOuter = makeKiriMesh(
    new THREE.TorusGeometry(1.14, 0.095, 10, 32),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  crestHaloOuter.position.set(0, crestY, drumR + 0.28);
  midDrumGroup.add(crestHaloOuter);

  const waterCrest = createWaterCrestMedallion(palette, 1.04);
  waterCrest.position.set(0, crestY, drumR + 0.3);
  midDrumGroup.add(waterCrest);

  for (const sx of [-1, 1]) {
    const sconce = makeKiriMesh(
      new THREE.BoxGeometry(0.2, 0.42, 0.2),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    sconce.position.set(sx * 1.62, crestY, drumR + 0.28);
    midDrumGroup.add(sconce);
  }

  root.add(midDrumGroup);
  addExplode(explodeLayers, midDrumGroup, 2.0);

  // -------------------------------------------------------------------------
  // C. MONUMENTAL MULTI-TIERED ANIME CROWN, OBSERVATORY, SOARING UPPER INNER KEEP & SORIN SPIRE
  //    Local y = 12.35 .. 31.4m (reaches ~69.5m above plateau / 79m world Y — commands ALL of Kirigakure!)
  // -------------------------------------------------------------------------
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Mizukage_Plum_Dome_Crown';

  // Helper: 4 Cardinal Upturned Kirigakure Chidori-Hafu Gable Crests (breaks circular monotony!)
  const addCardinalGables = (baseY: number, radius: number, scale: number, roofMat: THREE.Material) => {
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const gHolder = new THREE.Group();
      gHolder.position.set(Math.sin(ang) * radius, baseY, Math.cos(ang) * radius);
      gHolder.rotation.y = ang;

      // Triangular gable tympanum face
      const gableFace = createBeveledKiriBlockMesh(
        1.75 * scale,
        0.92 * scale,
        0.24 * scale,
        palette.concreteLight,
        palette,
        { cornerRadius: 0.02, bevelSize: 0.015, noEdges: true },
      );
      gableFace.position.set(0, 0.48 * scale, 0.06 * scale);
      gHolder.add(gableFace);

      // Sweeping twin pitched bargeboard eaves forming a crisp anime roof crest
      for (const side of [-1, 1]) {
        const wing = createBeveledKiriBlockMesh(
          1.35 * scale,
          0.18 * scale,
          0.95 * scale,
          roofMat,
          palette,
          { cornerRadius: 0.02, bevelSize: 0.015, noEdges: true },
        );
        wing.position.set(side * 0.56 * scale, 0.94 * scale, 0.1 * scale);
        wing.rotation.z = side * -0.46;
        gHolder.add(wing);
      }

      // Dark-steel ridge ornament finial at the peak of each cardinal gable
      const gableFinial = makeKiriMesh(
        new THREE.CylinderGeometry(0.05 * scale, 0.1 * scale, 0.65 * scale, 8),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      gableFinial.position.set(0, 1.48 * scale, 0.25 * scale);
      gHolder.add(gableFinial);

      crownGroup.add(gHolder);
    }
  };

  // C1. Tier 1 — Broad Upturned Deep Eggplant-Plum Lower Shingled Collar Skirt (y = 12.36 .. 14.32)
  const lowerSkirtPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(6.55, 0.0),
    new THREE.Vector2(6.72, 0.22),
    new THREE.Vector2(6.32, 0.62),
    new THREE.Vector2(5.74, 1.24),
    new THREE.Vector2(5.22, 1.78),
    new THREE.Vector2(4.98, 1.94),
    new THREE.Vector2(0.02, 1.94),
  ];
  const lowerSkirtGeo = new THREE.LatheGeometry(lowerSkirtPts, 40);
  lowerSkirtGeo.computeVertexNormals();
  const lowerSkirt = makeKiriMesh(lowerSkirtGeo, palette.plumRoof, palette, {
    name: 'Palace_Lower_Plum_Skirt',
    edgeAngle: 34,
    subtleEdges: true,
  });
  lowerSkirt.position.y = 12.36;
  crownGroup.add(lowerSkirt);

  const lowerEaveBand = makeKiriMesh(
    new THREE.TorusGeometry(6.64, 0.1, 8, 40),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  lowerEaveBand.rotation.x = Math.PI / 2;
  lowerEaveBand.position.y = 12.54;
  crownGroup.add(lowerEaveBand);

  const lowerRibGeo = new THREE.BoxGeometry(0.11, 0.13, 2.02);
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const rib = makeKiriMesh(lowerRibGeo, palette.steelDark, palette, { noEdges: true });
    rib.position.set(Math.sin(ang) * 5.82, 13.4, Math.cos(ang) * 5.82);
    rib.rotation.y = ang;
    rib.rotation.x = 0.72;
    crownGroup.add(rib);
  }
  const eaveBracketGeo = new THREE.BoxGeometry(0.14, 0.28, 0.72);
  for (let i = 0; i < 28; i++) {
    const ang = (i / 28) * Math.PI * 2;
    const br = makeKiriMesh(eaveBracketGeo, palette.steelDark, palette, { noEdges: true });
    br.position.set(Math.sin(ang) * 6.02, 12.24, Math.cos(ang) * 6.02);
    br.rotation.y = ang;
    crownGroup.add(br);
  }
  addCardinalGables(12.6, 5.75, 1.08, palette.plumRoof);

  // C2. Tier 2 — Grand 2-Story Panoramic Steel-Mullioned Glass Observatory Gallery + Exterior Catwalk (y = 14.28 .. 16.78)
  const obsR = 5.02;
  const obsH = 2.48;
  const obsCenterY = 15.52;

  const obsGlass = makeKiriMesh(
    new THREE.CylinderGeometry(obsR, obsR, obsH, 40, 1, false),
    palette.windowGrid,
    palette,
    { name: 'Mizukage_Observatory_Gallery', noEdges: true },
  );
  obsGlass.position.y = obsCenterY;
  crownGroup.add(obsGlass);

  // Exterior steel observation catwalk balcony ringing the Mizukage Council Observatory!
  const obsCatwalk = createCircularCatwalkRing(palette, obsR + 0.34, 36);
  obsCatwalk.position.y = 14.34;
  crownGroup.add(obsCatwalk);

  for (const ry of [14.34, 15.12, 15.9, 16.7]) {
    const ring = makeKiriMesh(
      new THREE.TorusGeometry(obsR + 0.08, ry === 14.34 || ry === 16.7 ? 0.095 : 0.052, 8, 40),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    crownGroup.add(ring);
  }

  const mullionGeo = createBeveledKiriBlockMesh(0.12, obsH + 0.04, 0.18, palette.steelDark, palette, {
    cornerRadius: 0.015,
    bevelSize: 0.01,
    noEdges: true,
  }).geometry;
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    const rib = makeKiriMesh(mullionGeo, palette.steelDark, palette, { noEdges: true });
    rib.position.set(Math.sin(ang) * (obsR + 0.05), obsCenterY, Math.cos(ang) * (obsR + 0.05));
    rib.rotation.y = ang;
    crownGroup.add(rib);
  }

  // C3. Tier 3 — Broad Sweeping Second-Tier Deep-Plum Shingled Dome Roof (y = 16.68 .. 19.35)
  const upperCapPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(6.28, 0.0),
    new THREE.Vector2(6.46, 0.24),
    new THREE.Vector2(6.02, 0.78),
    new THREE.Vector2(5.42, 1.48),
    new THREE.Vector2(4.62, 2.12),
    new THREE.Vector2(3.96, 2.52),
    new THREE.Vector2(0.02, 2.62),
  ];
  const upperCapGeo = new THREE.LatheGeometry(upperCapPts, 40);
  upperCapGeo.computeVertexNormals();
  const upperDome = makeKiriMesh(upperCapGeo, palette.plumRoof, palette, {
    name: 'Palace_Upper_Plum_Dome',
    edgeAngle: 34,
    subtleEdges: true,
  });
  upperDome.position.y = 16.68;
  crownGroup.add(upperDome);

  const upperEaveBand = makeKiriMesh(
    new THREE.TorusGeometry(6.38, 0.1, 8, 40),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  upperEaveBand.rotation.x = Math.PI / 2;
  upperEaveBand.position.y = 16.86;
  crownGroup.add(upperEaveBand);

  const upperRibGeo = new THREE.BoxGeometry(0.11, 0.13, 2.95);
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2;
    const rib = makeKiriMesh(upperRibGeo, palette.steelDark, palette, { noEdges: true });
    rib.position.set(Math.sin(ang) * 5.2, 17.98, Math.cos(ang) * 5.2);
    rib.rotation.y = ang;
    rib.rotation.x = 0.72;
    crownGroup.add(rib);
  }

  const crownRidge = makeKiriMesh(
    new THREE.TorusGeometry(3.96, 0.11, 8, 36),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  crownRidge.rotation.x = Math.PI / 2;
  crownRidge.position.y = 19.24;
  crownGroup.add(crownRidge);

  // C4. TIER 4 — SOARING UPPER MIZUKAGE INNER KEEP STAGE (DRAMATIC VERTICALITY!)
  //     y = 19.2 .. 24.3m: Pale-silver upper tower keep + 8 soaring exterior buttress ribs +
  //     high-altitude sky-balcony + royal cobalt-blue Kirigakure collar eave!
  const upperKeepR = 3.45;
  const upperKeepH = 4.65;
  const upperKeepBaseY = 19.22;

  const upperKeepPlinth = createBeveledKiriDrumMesh(
    upperKeepR + 0.34,
    upperKeepR + 0.5,
    0.58,
    palette.concreteDark,
    palette,
    { radialSegs: 32, bevel: 0.04, subtleEdges: true },
  );
  upperKeepPlinth.position.y = upperKeepBaseY + 0.25;
  crownGroup.add(upperKeepPlinth);

  const upperKeepDrum = createBeveledKiriDrumMesh(
    upperKeepR * 0.94,
    upperKeepR,
    upperKeepH,
    palette.concreteLight,
    palette,
    { name: 'Mizukage_Upper_Inner_Keep_Drum', radialSegs: 32, bevel: 0.05 },
  );
  upperKeepDrum.position.y = upperKeepBaseY + 0.5 + upperKeepH * 0.5; // y = 19.72 .. 24.37
  crownGroup.add(upperKeepDrum);

  // High-altitude cantilevered circular sky-balcony ringing the upper Mizukage Keep!
  const skyCatwalk = createCircularCatwalkRing(palette, upperKeepR + 0.34, 28);
  skyCatwalk.position.y = upperKeepBaseY + 0.58;
  crownGroup.add(skyCatwalk);

  // 8 Dramatic Exterior Battered Buttress Fins climbing the entire upper keep for unmistakable vertical thrust!
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const fin = createBeveledKiriBlockMesh(0.42, upperKeepH + 0.6, 0.78, palette.concreteDark, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    fin.position.set(
      Math.sin(ang) * (upperKeepR + 0.16),
      upperKeepBaseY + 0.4 + upperKeepH * 0.5,
      Math.cos(ang) * (upperKeepR + 0.16),
    );
    fin.rotation.y = ang;
    crownGroup.add(fin);

    // Tall vertical council lancet windows between every pair of buttress fins!
    const winAng = ang + Math.PI / 8;
    const lancet = makeKiriMesh(
      new THREE.BoxGeometry(0.76, 1.85, 0.18),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    lancet.position.set(
      Math.sin(winAng) * (upperKeepR - 0.02),
      upperKeepBaseY + 2.68,
      Math.cos(winAng) * (upperKeepR - 0.02),
    );
    lancet.rotation.y = winAng;
    crownGroup.add(lancet);

    const lancetFrame = makeKiriMesh(
      new THREE.BoxGeometry(0.88, 0.12, 0.24),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    lancetFrame.position.set(
      Math.sin(winAng) * (upperKeepR + 0.02),
      upperKeepBaseY + 3.64,
      Math.cos(winAng) * (upperKeepR + 0.02),
    );
    lancetFrame.rotation.y = winAng;
    crownGroup.add(lancetFrame);
  }

  // Royal Cobalt-Blue Flared Kirigakure Intermediate Skirt Collar uniting blue & plum village motifs!
  const blueCollarPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(4.38, 0.02),
    new THREE.Vector2(4.52, 0.18),
    new THREE.Vector2(4.02, 0.62),
    new THREE.Vector2(3.42, 1.12),
    new THREE.Vector2(3.16, 1.32),
    new THREE.Vector2(0.02, 1.32),
  ];
  const blueCollarGeo = new THREE.LatheGeometry(blueCollarPts, 32);
  blueCollarGeo.computeVertexNormals();
  const blueCollar = makeKiriMesh(blueCollarGeo, palette.indigoRoof, palette, {
    name: 'Mizukage_Royal_Cobalt_Collar',
    edgeAngle: 32,
    subtleEdges: true,
  });
  blueCollar.position.y = 22.95;
  crownGroup.add(blueCollar);

  const blueEaveBand = makeKiriMesh(
    new THREE.TorusGeometry(4.46, 0.085, 8, 32),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  blueEaveBand.rotation.x = Math.PI / 2;
  blueEaveBand.position.y = 23.1;
  crownGroup.add(blueEaveBand);

  // C5. TIER 5 — SWEEPING THIRD-TIER DEEP-PLUM PAVILION ROOF + OCTAGONAL LANTERN BELVEDERE + SORIN SPIRE
  //     y = 24.2 .. 31.4m (commanding apex silhouette visible from every corner of Kirigakure!)
  const tier3RoofPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(4.78, 0.04),
    new THREE.Vector2(4.96, 0.24),
    new THREE.Vector2(4.32, 0.68),
    new THREE.Vector2(3.46, 1.38),
    new THREE.Vector2(2.62, 1.98),
    new THREE.Vector2(2.28, 2.22),
    new THREE.Vector2(0.02, 2.28),
  ];
  const tier3RoofGeo = new THREE.LatheGeometry(tier3RoofPts, 32);
  tier3RoofGeo.computeVertexNormals();
  const tier3Roof = makeKiriMesh(tier3RoofGeo, palette.plumRoof, palette, {
    name: 'Mizukage_Tier3_Pavilion_Roof',
    edgeAngle: 32,
    subtleEdges: true,
  });
  tier3Roof.position.y = 24.18;
  crownGroup.add(tier3Roof);

  const tier3EaveBand = makeKiriMesh(
    new THREE.TorusGeometry(4.88, 0.09, 8, 32),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  tier3EaveBand.rotation.x = Math.PI / 2;
  tier3EaveBand.position.y = 24.38;
  crownGroup.add(tier3EaveBand);

  const tier3RibGeo = new THREE.BoxGeometry(0.1, 0.11, 2.8);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const rib = makeKiriMesh(tier3RibGeo, palette.steelDark, palette, { noEdges: true });
    rib.position.set(Math.sin(ang) * 3.65, 25.32, Math.cos(ang) * 3.65);
    rib.rotation.y = ang;
    rib.rotation.x = 0.72;
    crownGroup.add(rib);
  }
  addCardinalGables(24.48, 3.85, 0.82, palette.indigoRoof);

  // Elevated Octagonal Glowing Mizukage Council Summit Belvedere ringed by dark-steel pillars & mullions!
  const cupolaBase = createBeveledKiriDrumMesh(2.26, 2.48, 0.42, palette.concreteLight, palette, {
    radialSegs: 16,
    bevel: 0.04,
    subtleEdges: true,
  });
  cupolaBase.position.y = 26.48;
  crownGroup.add(cupolaBase);

  const belvedereGlass = makeKiriMesh(
    new THREE.CylinderGeometry(1.78, 1.84, 1.65, 16),
    palette.lanternGlow,
    palette,
    { name: 'Mizukage_Summit_Belvedere_Glow', noEdges: true },
  );
  belvedereGlass.position.y = 27.46;
  crownGroup.add(belvedereGlass);
  animatedBeacons.push(belvedereGlass);

  const belvedereTransom = makeKiriMesh(
    new THREE.TorusGeometry(1.88, 0.065, 8, 16),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  belvedereTransom.rotation.x = Math.PI / 2;
  belvedereTransom.position.y = 27.46;
  crownGroup.add(belvedereTransom);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const col = makeKiriMesh(
      new THREE.BoxGeometry(0.22, 1.72, 0.24),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    col.position.set(Math.sin(ang) * 1.9, 27.46, Math.cos(ang) * 1.9);
    col.rotation.y = ang;
    crownGroup.add(col);
  }

  // Fourth-Tier Sweeping Upturned Pagoda Summit Crown Roof!
  const topRoofPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(3.15, 0.06),
    new THREE.Vector2(3.32, 0.24),
    new THREE.Vector2(2.65, 0.62),
    new THREE.Vector2(1.88, 1.18),
    new THREE.Vector2(1.06, 1.72),
    new THREE.Vector2(0.38, 2.08),
    new THREE.Vector2(0.02, 2.16),
  ];
  const topRoofGeo = new THREE.LatheGeometry(topRoofPts, 16);
  topRoofGeo.computeVertexNormals();
  const topRoof = makeKiriMesh(topRoofGeo, palette.plumRoof, palette, {
    name: 'Mizukage_Summit_Pavilion_Roof',
    edgeAngle: 32,
    subtleEdges: true,
  });
  topRoof.position.y = 28.24;
  crownGroup.add(topRoof);

  // Monumental 5-Ring Kirigakure Sorin Ceremonial Spire Finial with Water-Wave Crescent Horns!
  const spireBase = createBeveledKiriDrumMesh(0.38, 0.62, 0.56, palette.steelDark, palette, {
    radialSegs: 12,
    bevel: 0.02,
    noEdges: true,
  });
  spireBase.position.y = 30.48;
  crownGroup.add(spireBase);

  const spireMast = makeKiriMesh(
    new THREE.CylinderGeometry(0.065, 0.16, 3.15, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  spireMast.position.y = 32.15;
  crownGroup.add(spireMast);

  for (let r = 0; r < 5; r++) {
    const sRing = makeKiriMesh(
      new THREE.TorusGeometry(0.42 - r * 0.055, 0.045, 8, 16),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    sRing.rotation.x = Math.PI / 2;
    sRing.position.y = 31.12 + r * 0.42;
    crownGroup.add(sRing);
  }

  // Twin sweeping Kirigakure water-crest crescent horns welded to a steel crossbar collar on the spire mast
  const hornCollarBar = makeKiriMesh(
    new THREE.BoxGeometry(1.18, 0.14, 0.18),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  hornCollarBar.position.set(0, 32.36, 0);
  crownGroup.add(hornCollarBar);

  for (const sx of [-1, 1]) {
    const horn = makeKiriMesh(
      new THREE.TorusGeometry(0.56, 0.06, 8, 16, Math.PI * 0.68),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    horn.position.set(sx * 0.34, 32.52, 0);
    horn.rotation.z = sx > 0 ? -Math.PI * 0.25 : Math.PI * 0.57;
    crownGroup.add(horn);
  }

  const summitLantern = makeKiriMesh(
    new THREE.OctahedronGeometry(0.36, 1),
    palette.lanternGlow,
    palette,
    { name: 'Mizukage_Mist_Beacon', noEdges: true },
  );
  summitLantern.position.y = 33.82;
  crownGroup.add(summitLantern);
  animatedBeacons.push(summitLantern);

  root.add(crownGroup);
  addExplode(explodeLayers, crownGroup, 4.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 2. Stepped Kirigakure Residential High-Rise (1x1 cell = 4m x 4m, H ~16.2m)
 * Iconic multi-volume Kirigakure tower fusing a banded cylindrical core with a chamfered rectangular
 * stairwell & cantilevered balcony annex, wider ground podium arcade, exterior vent pipes,
 * and a terraced rooftop moss garden with cedar pergola & windswept pines!
 */
function buildTallMossTower(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Moss_Crown_Mist_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Broad chamfered stone podium base (grounds the tower solidly on wet pavement)
  const podium = createBeveledKiriBlockMesh(4.15, 2.35, 3.85, palette.concreteDark, palette, {
    bevel: 0.06,
    name: 'Tower_Ground_Podium',
  });
  podium.position.set(0, 1.175, 0);
  root.add(podium);

  const podiumLedge = createBeveledKiriBlockMesh(4.36, 0.24, 4.06, palette.concreteLight, palette, {
    bevel: 0.035,
    subtleEdges: true,
  });
  podiumLedge.position.set(0, 2.42, 0);
  root.add(podiumLedge);

  // Main banded cylindrical living core (slightly offset left)
  const shaft = createBeveledKiriDrumMesh(
    1.56,
    1.66,
    11.8,
    palette.concreteTower,
    palette,
    { name: 'Tower_Banded_Cylinder', radialSegs: 24, bevel: 0.055 },
  );
  shaft.position.set(-0.28, 2.45 + 5.9, -0.05);
  root.add(shaft);

  const bandHolder = new THREE.Group();
  bandHolder.position.set(-0.28, 0, -0.05);
  addKiriHorizontalBands(bandHolder, palette, 1.63, 3.8, 13.6, 1.85, 24);
  root.add(bandHolder);

  // Fused Chamfered Rectangular Stairwell & Apartment Annex Wing (breaks uniform tube silhouette!)
  const annex = createBeveledKiriBlockMesh(2.05, 9.4, 2.75, palette.concreteLight, palette, {
    bevel: 0.055,
    name: 'Tower_Stair_Annex_Wing',
  });
  annex.position.set(1.12, 2.45 + 4.7, 0.12);
  root.add(annex);

  const annexWin = makeKiriMesh(
    new THREE.BoxGeometry(1.45, 7.2, 2.84),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  annexWin.position.set(1.16, 7.1, 0.12);
  root.add(annexWin);

  // Sloped curved indigo roof hood capping the lower annex wing at mid-height
  const annexRoof = createCurvedKiriGableRoof(palette, 2.45, 3.2, 1.1, 'indigo', 'Tower_Annex_Roof');
  annexRoof.position.set(1.12, 11.88, 0.12);
  root.add(annexRoof);

  // Wrap-around window belts on cylindrical core + cantilevered balconies with awnings
  for (const wy of [4.8, 8.4, 12.1]) {
    const winBelt = makeKiriMesh(
      new THREE.CylinderGeometry(1.62, 1.64, 1.62, 24, 1, true),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    winBelt.position.set(-0.28, wy, -0.05);
    root.add(winBelt);
  }

  // Staggered cantilevered steel balconies along the front & annex facade
  for (const [bx, by, bz, bw] of [
    [-0.1, 6.45, 1.65, 2.65],
    [1.12, 9.55, 1.62, 2.15],
  ] as const) {
    const slab = createBeveledKiriBlockMesh(bw, 0.16, 0.82, palette.steelDark, palette, {
      bevel: 0.02,
      noEdges: true,
    });
    slab.position.set(bx, by, bz);
    root.add(slab);

    const rail = createKiriStraightRailing(palette, bw - 0.14, 0.68, 4);
    rail.position.set(bx, by + 0.08, bz + 0.34);
    root.add(rail);
  }

  // Vertical exterior rainwater downspout + utility vent duct
  const downspout = createRainDownspout(palette, 12.2);
  downspout.position.set(-1.92, 0.45, 0.48);
  downspout.rotation.y = -1.25;
  root.add(downspout);

  // Hooded arched ground entry doorway + stone stoop + warm mist lantern
  const door = createArchedTunnelPortal(palette, 1.12, 1.88, 0.48, 'Tower_Entry_Door', {
    withCanopy: true,
    withSteps: true,
  });
  door.position.set(-0.22, 0.04, 1.94);
  root.add(door);

  const lantern = createKiriLantern(palette, 0.78);
  lantern.position.set(0.75, 1.82, 2.18);
  root.add(lantern);

  // Structured rooftop garden parapet + timber pergola + lush moss & coastal pine!
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Tower_Moss_Crown';

  const rim = createBeveledKiriDrumMesh(
    1.84,
    1.62,
    0.58,
    palette.concreteLight,
    palette,
    { radialSegs: 24, bevel: 0.04, subtleEdges: true },
  );
  rim.position.set(-0.28, 14.35, -0.05);
  crownGroup.add(rim);

  const moss = createMossRooftopCrown(palette, 1.72, 1.55, 3);
  moss.position.set(-0.28, 14.55, -0.05);
  crownGroup.add(moss);

  const pineA = createMistyPine(palette, 0.85, false);
  pineA.position.set(-0.08, 15.25, -0.22);
  crownGroup.add(pineA);

  root.add(crownGroup);
  addExplode(explodeLayers, crownGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 3. Tiered Kirigakure Administrative Watch-Spire (1x1 cell = 4m x 4m, H ~15.0m)
 * Distinct octagonal/stepped Kirigakure guild & watchtower with wide battered concrete base,
 * rectangular mid-level office hall with curved intermediate eave skirt, cantilevered steel
 * lookout gallery, ceremonial hanging 4-wave banners, and sweeping plum pagoda roof!
 */
function buildPlumDomeTower(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Plum_Dome_Shinobi_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Wide battered stone plinth base
  const plinth = createBeveledKiriBlockMesh(4.25, 1.15, 4.25, palette.concreteDark, palette, {
    bevel: 0.06,
    name: 'Spire_Plinth',
  });
  plinth.position.y = 0.575;
  root.add(plinth);

  // Lower rectangular concrete administrative hall (y = 1.15 .. 6.25)
  const lowerHall = createBeveledKiriBlockMesh(3.82, 5.1, 3.82, palette.concreteTower, palette, {
    bevel: 0.065,
    name: 'Spire_Lower_Hall',
  });
  lowerHall.position.y = 1.15 + 2.55;
  root.add(lowerHall);

  const lowerWin = makeKiriMesh(
    new THREE.BoxGeometry(3.92, 1.45, 2.75),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  lowerWin.position.y = 4.2;
  root.add(lowerWin);

  const lowerWinZ = makeKiriMesh(
    new THREE.BoxGeometry(2.75, 1.45, 3.92),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  lowerWinZ.position.y = 4.2;
  root.add(lowerWinZ);

  // Mid-height flared dark-steel & plum eave skirt separating lower hall from upper watchtower!
  const midSkirt = createCurvedKiriGableRoof(palette, 4.65, 4.65, 1.15, 'plum', 'Spire_Mid_Skirt');
  midSkirt.position.y = 6.22;
  root.add(midSkirt);

  // Upper stepped chamfered watch-block (y = 6.95 .. 11.45)
  const upperBlock = createBeveledKiriBlockMesh(2.95, 4.5, 2.95, palette.concreteLight, palette, {
    bevel: 0.055,
    cornerRadius: 0.36,
    name: 'Spire_Upper_WatchBlock',
  });
  upperBlock.position.y = 6.95 + 2.25;
  root.add(upperBlock);

  const upperWin = makeKiriMesh(
    new THREE.BoxGeometry(3.04, 1.6, 2.25),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  upperWin.position.y = 9.4;
  root.add(upperWin);

  const upperWinZ = makeKiriMesh(
    new THREE.BoxGeometry(2.25, 1.6, 3.04),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  upperWinZ.position.y = 9.4;
  root.add(upperWinZ);

  // Flanking ceremonial 4-wave banners on front upper walls
  for (const sx of [-1, 1]) {
    const banner = createKiriBanner(palette, 0.48, 1.85, 'Spire_Mist_Banner');
    banner.position.set(sx * 1.12, 9.3, 1.56);
    root.add(banner);
  }

  const downspout = createRainDownspout(palette, 6.2);
  downspout.position.set(-1.92, 0.65, 1.55);
  root.add(downspout);

  const door = createArchedTunnelPortal(palette, 1.12, 1.92, 0.48, 'Spire_Entry', {
    withCanopy: true,
    withSteps: true,
  });
  door.position.set(0, 0.08, 1.95);
  root.add(door);

  const lantern = createKiriLantern(palette, 0.78);
  lantern.position.set(-0.92, 1.95, 2.22);
  root.add(lantern);

  // Cantilevered square steel observation deck + sweeping curved plum pagoda roof & finial!
  const capGroup = new THREE.Group();
  capGroup.name = 'Spire_Plum_Crown';

  const obsDeck = createBeveledKiriBlockMesh(3.85, 0.24, 3.85, palette.steelDark, palette, {
    bevel: 0.03,
    subtleEdges: true,
  });
  obsDeck.position.y = 11.45;
  capGroup.add(obsDeck);

  for (const sz of [-1.82, 1.82]) {
    const r = createKiriStraightRailing(palette, 3.55, 0.68, 4);
    r.position.set(0, 11.56, sz);
    capGroup.add(r);
  }
  for (const sx of [-1.82, 1.82]) {
    const r = createKiriStraightRailing(palette, 3.55, 0.68, 4);
    r.rotation.y = Math.PI / 2;
    r.position.set(sx, 11.56, 0);
    capGroup.add(r);
  }

  const cupola = createBeveledKiriBlockMesh(2.35, 1.4, 2.35, palette.windowGrid, palette, {
    bevel: 0.03,
    subtleEdges: true,
  });
  cupola.position.y = 12.18;
  capGroup.add(cupola);

  const roof = createCurvedKiriGableRoof(palette, 4.15, 4.25, 2.15, 'plum', 'Spire_Pagoda_Roof');
  roof.position.y = 12.82;
  capGroup.add(roof);

  root.add(capGroup);
  addExplode(explodeLayers, capGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 4. Misty Karst Sea-Stack (2x2 cells = 8m x 8m, H ~18.0m)
 * Dramatic painterly grey-green Guilin limestone spire rising out of silky silver-teal mist
 * with clinging pines, mossy crags & a perched cliffside stone watch-lantern shrine!
 */
function buildKarstSpire(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Misty_Karst_Sea_Stack';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Broad, weathered, multi-tiered Land of Water coastal crag island (NO artificial pointy cones!)
  const mainCrag = createKarstPeakMesh(palette, {
    baseRadius: 5.6,
    topRadius: 3.1,
    height: 10.6,
    radialSegs: 16,
    heightSegs: 8,
    seed: 41,
    flatTop: true,
    name: 'Main_Karst_Pillar',
  });
  root.add(mainCrag);

  const westShoulder = createKarstPeakMesh(palette, {
    baseRadius: 4.1,
    topRadius: 2.35,
    height: 6.8,
    radialSegs: 14,
    heightSegs: 6,
    seed: 57,
    flatTop: true,
    name: 'Secondary_Karst_Crag',
  });
  westShoulder.position.set(-3.1, 0, 1.85);
  westShoulder.rotation.y = 0.65;
  root.add(westShoulder);

  const eastBench = createKarstPeakMesh(palette, {
    baseRadius: 3.4,
    topRadius: 2.05,
    height: 4.9,
    radialSegs: 12,
    heightSegs: 5,
    seed: 83,
    flatTop: true,
    name: 'Tertiary_Karst_Bench',
  });
  eastBench.position.set(2.9, 0, -1.35);
  eastBench.rotation.y = -0.85;
  root.add(eastBench);

  // Lush moss caps hugging the eroded rocky terraces
  const topMoss = createMossRooftopCrown(palette, 3.0, 1.15, 41);
  topMoss.position.set(0, 9.65, 0);
  root.add(topMoss);

  const westMoss = createMossRooftopCrown(palette, 2.25, 0.9, 57);
  westMoss.position.set(-3.1, 5.85, 1.85);
  root.add(westMoss);

  const eastMoss = createMossRooftopCrown(palette, 1.95, 0.78, 83);
  eastMoss.position.set(2.9, 4.05, -1.35);
  root.add(eastMoss);

  // Securely grounded coastal mist pines perched on the broad rock benches
  for (const [x, y, z, s, dark] of [
    [-0.45, 10.35, -0.25, 1.05, false],
    [0.95, 10.15, 0.65, 0.78, true],
    [-3.15, 6.4, 1.8, 0.92, false],
    [2.85, 4.5, -1.25, 0.85, true],
  ] as const) {
    const pine = createMistyPine(palette, s, dark);
    pine.position.set(x, y, z);
    root.add(pine);
  }

  // Perched stone wayfinder lantern shrine on the front coastal bench
  const shrineLedge = createBeveledKiriBlockMesh(
    1.1,
    0.34,
    1.1,
    palette.concreteLight,
    palette,
    { cornerRadius: 0.08, bevelSize: 0.03, subtleEdges: true },
  );
  shrineLedge.position.set(2.45, 4.45, 0.35);
  root.add(shrineLedge);

  const shrineLantern = createKiriLantern(palette, 0.95);
  shrineLantern.position.set(2.45, 5.05, 0.35);
  root.add(shrineLantern);
  addExplode(explodeLayers, topMoss, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 5. Misty Stepped Cliff Terrace (2x2 cells = 8m x 8m, H ~6.8m)
 * Layered grey-green karst rock plateau buttressed with battered concrete walls, front stone steps,
 * sentinel railing, lush mossy garden outcrop & misty pines.
 */
function buildCliffTerrace(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Misty_Cliff_Terrace';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rockBase = createKarstPeakMesh(palette, {
    baseRadius: 3.92,
    topRadius: 3.28,
    height: 4.2,
    radialSegs: 18,
    heightSegs: 7,
    seed: 73,
    flatTop: true,
    name: 'Terrace_Karst_Base',
  });
  root.add(rockBase);

  const wallCollar = createBeveledKiriDrumMesh(
    3.45,
    3.68,
    1.65,
    palette.concreteTower,
    palette,
    { name: 'Terrace_Retaining_Wall', radialSegs: 28, bevel: 0.05 },
  );
  wallCollar.position.y = 4.55;
  root.add(wallCollar);

  const plaza = createBeveledKiriDrumMesh(
    3.42,
    3.42,
    0.18,
    palette.stonePath,
    palette,
    { radialSegs: 28, bevel: 0.03, subtleEdges: true },
  );
  plaza.position.y = 5.42;
  root.add(plaza);

  // Curved steel overlook parapet railing along front rim
  const railArc = makeKiriMesh(
    new THREE.TorusGeometry(3.26, 0.04, 8, 22, Math.PI * 0.72),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  railArc.rotation.x = Math.PI / 2;
  railArc.rotation.z = -Math.PI * 0.86;
  railArc.position.y = 6.12;
  root.add(railArc);

  const postGeo = new THREE.CylinderGeometry(0.032, 0.038, 0.65, 8);
  for (let i = 0; i <= 6; i++) {
    const ang = -Math.PI * 0.36 + (i / 6) * Math.PI * 0.72;
    const post = makeKiriMesh(postGeo, palette.steelDark, palette, { noEdges: true });
    post.position.set(Math.sin(ang) * 3.26, 5.8, Math.cos(ang) * 3.26);
    root.add(post);
  }

  // Raised mossy rock crest & twin misty pines on back edge
  const mound = createMossRooftopCrown(palette, 1.58, 1.32, 9);
  mound.position.set(-1.35, 5.44, -1.25);
  root.add(mound);

  const pineA = createMistyPine(palette, 0.94, false);
  pineA.position.set(1.85, 5.46, -1.45);
  root.add(pineA);

  const pineB = createMistyPine(palette, 0.66, true);
  pineB.position.set(-1.92, 5.48, -0.32);
  root.add(pineB);

  // Glowing stone sentinel lantern on plinth
  const lampPost = createBeveledKiriDrumMesh(
    0.09,
    0.13,
    0.85,
    palette.concreteDark,
    palette,
    { radialSegs: 12, bevel: 0.02, noEdges: true },
  );
  lampPost.position.set(1.72, 5.88, 2.22);
  root.add(lampPost);

  const lantern = createKiriLantern(palette, 0.88);
  lantern.position.set(1.72, 6.45, 2.22);
  root.add(lantern);

  addExplode(explodeLayers, plaza, 1.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 6. Indigo-Cap Residence Tower (1x1 cell = 4m x 4m, H ~11.4m)
 * Medium banded Kirigakure cylindrical apartment tower with cantilevered mid balcony,
 * rainwater downspout, hooded doorway, and ribbed storm-indigo dome roof with brackets!
 */
/**
 * 6. Kirigakure 4-Story Terraced Apartment Block (1x1+ cell = ~5.2m x 4.4m, H ~11.8m)
 * Authentic anime Kirigakure urban apartment combining a stepped concrete residential wing
 * fused with a rounded corner stairwell drum, stacked cantilevered steel balconies with rain hoods,
 * structural concrete pilasters, rainwater pipe, and an overhanging curved indigo gable roof!
 */
function buildBlueDomeTower(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Indigo_Cap_Residence_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Grounded wet-stone foundation pad
  const plinth = createBeveledKiriBlockMesh(5.35, 0.56, 4.35, palette.concreteDark, palette, {
    bevel: 0.05,
    subtleEdges: true,
  });
  plinth.position.y = 0.28;
  root.add(plinth);

  // Main 4-story stepped rectangular concrete apartment wing
  const mainWing = createBeveledKiriBlockMesh(3.85, 8.6, 3.65, palette.concreteTower, palette, {
    bevel: 0.06,
    name: 'Apartment_Main_Wing',
  });
  mainWing.position.set(-0.55, 0.56 + 4.3, 0);
  root.add(mainWing);

  // Vertical structural concrete pilasters framing facade bays
  for (const px of [-2.28, -0.55, 1.18]) {
    const pil = createBeveledKiriBlockMesh(0.28, 8.65, 3.82, palette.concreteLight, palette, {
      bevel: 0.025,
      noEdges: true,
    });
    pil.position.set(px, 0.56 + 4.3, 0);
    root.add(pil);
  }

  // Stacked apartment window bands + cantilevered steel balconies + rain canopies
  for (const wy of [3.55, 6.25, 8.35]) {
    const win = makeKiriMesh(
      new THREE.BoxGeometry(3.35, 1.32, 3.74),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    win.position.set(-0.55, wy, 0);
    root.add(win);
  }

  for (const by of [2.95, 5.65]) {
    const balcSlab = createBeveledKiriBlockMesh(3.65, 0.16, 0.85, palette.steelDark, palette, {
      bevel: 0.02,
      noEdges: true,
    });
    balcSlab.position.set(-0.55, by, 2.15);
    root.add(balcSlab);

    const balcRail = createKiriStraightRailing(palette, 3.45, 0.68, 4);
    balcRail.position.set(-0.55, by + 0.08, 2.52);
    root.add(balcRail);

    const rainHood = createBeveledKiriBlockMesh(3.75, 0.1, 0.62, palette.steelTrim, palette, {
      bevel: 0.015,
      noEdges: true,
    });
    rainHood.position.set(-0.55, by + 1.55, 2.08);
    rainHood.rotation.x = 0.22;
    root.add(rainHood);
  }

  // Fused Rounded Corner Stairwell Drum (+X side — unmistakable Kirigakure silhouette!)
  const stairDrum = createBeveledKiriDrumMesh(
    1.28,
    1.36,
    9.85,
    palette.concreteLight,
    palette,
    { radialSegs: 20, bevel: 0.05, name: 'Apartment_Corner_StairDrum' },
  );
  stairDrum.position.set(1.62, 0.56 + 4.925, -0.18);
  root.add(stairDrum);

  const stairCap = createKiriDomeRoof(palette, 1.48, 1.32, 'indigo', {
    withFinial: true,
    withBrackets: false,
    name: 'Apartment_Stair_Dome',
  });
  stairCap.position.set(1.62, 10.4, -0.18);
  root.add(stairCap);

  // Ground entry + rainwater downspout + lantern
  const door = createArchedTunnelPortal(palette, 1.04, 1.78, 0.45, 'Apartment_Entry', {
    withCanopy: true,
    withSteps: true,
  });
  door.position.set(-0.55, 0.08, 1.88);
  root.add(door);

  const downspout = createRainDownspout(palette, 8.7);
  downspout.position.set(-2.48, 0.45, 1.62);
  root.add(downspout);

  const lantern = createKiriLantern(palette, 0.72);
  lantern.position.set(0.32, 1.88, 2.15);
  root.add(lantern);

  // Sweeping curved indigo pagoda-gable roof crowning the main apartment block + rooftop vent cistern
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Indigo_Tower_Roof';

  const gableRoof = createCurvedKiriGableRoof(palette, 4.65, 4.45, 1.95, 'indigo', 'Apartment_Indigo_Roof');
  gableRoof.position.set(-0.55, 9.18, 0);
  roofGroup.add(gableRoof);

  const cistern = createBeveledKiriDrumMesh(0.42, 0.45, 0.85, palette.steelTrim, palette, {
    radialSegs: 14,
    bevel: 0.025,
    noEdges: true,
  });
  cistern.position.set(-1.65, 10.65, -0.85);
  roofGroup.add(cistern);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 7. Kirigakure Courtyard Moss-Eave Residence (1.5x1.2 = 5.4m x 4.4m, H ~5.4m)
 * Asymmetric lived-in Kirigakure family home: chamfered concrete main hall, timber veranda porch,
 * offset side kitchen bay, overhanging curved slate roof draped in lush moss, exterior utility unit,
 * stone entry steps, rainwater downspout & warm lantern (replaces squat primitive cylinder!).
 */
function buildLowMossHouse(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Round_Moss_Roof_Cottage';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Damp slate flagstone courtyard base pad
  const pad = createBeveledKiriBlockMesh(5.45, 0.36, 4.35, palette.stonePath, palette, {
    bevel: 0.04,
    subtleEdges: true,
  });
  pad.position.y = 0.18;
  root.add(pad);

  // Primary chamfered concrete residential living volume
  const mainHall = createBeveledKiriBlockMesh(3.65, 3.15, 3.15, palette.concreteLight, palette, {
    bevel: 0.055,
    name: 'Residence_Main_Hall',
  });
  mainHall.position.set(-0.62, 0.36 + 1.575, -0.22);
  root.add(mainHall);

  // Recessed side kitchen / garden annex bay (breaks box symmetry!)
  const sideBay = createBeveledKiriBlockMesh(1.65, 2.45, 2.45, palette.concreteTower, palette, {
    bevel: 0.045,
    name: 'Residence_Side_Bay',
  });
  sideBay.position.set(1.72, 0.36 + 1.225, -0.15);
  root.add(sideBay);

  // Framed window strips on both main hall & side bay
  const mainWin = makeKiriMesh(
    new THREE.BoxGeometry(2.85, 1.05, 3.24),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  mainWin.position.set(-0.62, 2.15, -0.22);
  root.add(mainWin);

  const bayWin = makeKiriMesh(
    new THREE.BoxGeometry(1.74, 0.92, 1.65),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  bayWin.position.set(1.72, 1.85, -0.15);
  root.add(bayWin);

  // Covered timber front veranda deck + corner support posts + entry steps
  const porchDeck = createBeveledKiriBlockMesh(3.55, 0.22, 1.05, palette.woodTimber, palette, {
    bevel: 0.025,
    subtleEdges: true,
  });
  porchDeck.position.set(-0.62, 0.45, 1.62);
  root.add(porchDeck);

  for (const px of [-2.18, 0.94]) {
    const post = createKiriPillarColumn(palette, 2.55, 0.16, 0.16, palette.woodTimber);
    post.position.set(px, 1.72, 1.98);
    root.add(post);
  }

  const porchAwning = createBeveledKiriBlockMesh(3.85, 0.14, 1.18, palette.indigoRoof, palette, {
    bevel: 0.02,
    subtleEdges: true,
  });
  porchAwning.position.set(-0.62, 3.05, 1.72);
  porchAwning.rotation.x = 0.24;
  root.add(porchAwning);

  const door = createArchedTunnelPortal(palette, 1.02, 1.74, 0.42, 'Cottage_Door', {
    withCanopy: false,
    withSteps: true,
  });
  door.position.set(-0.62, 0.34, 1.38);
  root.add(door);

  // Exterior Kirigakure AC/humidity-vent unit + rainwater downspout + warm porch lantern
  const ventBox = createBeveledKiriBlockMesh(0.72, 0.56, 0.42, palette.steelTrim, palette, {
    bevel: 0.02,
    noEdges: true,
  });
  ventBox.position.set(1.72, 0.65, 1.18);
  root.add(ventBox);

  const downspout = createRainDownspout(palette, 3.2);
  downspout.position.set(-2.46, 0.32, 1.18);
  root.add(downspout);

  const lantern = createKiriLantern(palette, 0.68);
  lantern.position.set(0.32, 2.24, 1.95);
  root.add(lantern);

  // Sweeping curved slate gable roof over main hall + cascading rooftop moss garden on side bay!
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Cottage_Moss_Roof';

  const mainRoof = createCurvedKiriGableRoof(palette, 4.35, 3.95, 1.65, 'indigo', 'Residence_Main_Roof');
  mainRoof.position.set(-0.62, 3.52, -0.22);
  roofGroup.add(mainRoof);

  const mossRoof = createMossRooftopCrown(palette, 1.25, 0.98, 7);
  mossRoof.position.set(1.72, 2.82, -0.15);
  roofGroup.add(mossRoof);

  const chimney = createBeveledKiriDrumMesh(
    0.13,
    0.16,
    0.78,
    palette.steelDark,
    palette,
    { radialSegs: 12, bevel: 0.02, noEdges: true },
  );
  chimney.position.set(-1.62, 4.78, -0.68);
  roofGroup.add(chimney);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 8. Two-Story Kirigakure Sloped-Roof Townhouse (1.4x1.2 = 5.2m x 4.4m, H ~7.8m)
 * Authentic anime Kirigakure urban townhouse with stone ground plinth, timber shophouse porch &
 * teal noren drape, cantilevered upper balcony with steel railings, sweeping curved plum-slate
 * gabled roof with wide overhanging eaves, dormer vent & exterior rainwater pipe!
 */
function buildPlumDomeHouse(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Plum_Roof_Mist_Dwelling';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(5.15, 0.36, 4.35, palette.stonePath, palette, {
    bevel: 0.04,
    subtleEdges: true,
  });
  pad.position.y = 0.18;
  root.add(pad);

  // Ground-floor sturdy stone-and-plaster body
  const groundBody = createBeveledKiriBlockMesh(4.55, 2.95, 3.55, palette.concreteTower, palette, {
    bevel: 0.055,
    name: 'Townhouse_Ground_Floor',
  });
  groundBody.position.set(0, 0.36 + 1.475, -0.12);
  root.add(groundBody);

  // Overhanging ground-floor cedar awning & hanging Kirigakure teal noren entrance curtain
  const lowerEave = createBeveledKiriBlockMesh(4.78, 0.14, 0.96, palette.steelDark, palette, {
    bevel: 0.02,
    subtleEdges: true,
  });
  lowerEave.position.set(0, 3.22, 1.88);
  lowerEave.rotation.x = 0.25;
  root.add(lowerEave);

  for (const nx of [-0.52, 0.0, 0.52]) {
    const noren = makeKiriMesh(
      new THREE.BoxGeometry(0.44, 0.62, 0.04),
      palette.norenTeal,
      palette,
      { noEdges: true },
    );
    noren.position.set(nx, 2.55, 2.02);
    root.add(noren);
  }

  // Slightly wider cantilevered second-floor living story (classic Japanese machiya/Kiri overhang!)
  const upperBody = createBeveledKiriBlockMesh(4.78, 2.75, 3.82, palette.concreteLight, palette, {
    bevel: 0.055,
    name: 'Townhouse_Upper_Floor',
  });
  upperBody.position.set(0, 3.31 + 1.375, -0.04);
  root.add(upperBody);

  // Crisp framed second-floor & ground-floor window bands
  const upperWin = makeKiriMesh(
    new THREE.BoxGeometry(3.85, 1.22, 3.92),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  upperWin.position.set(0, 4.82, -0.04);
  root.add(upperWin);

  const sideWin = makeKiriMesh(
    new THREE.BoxGeometry(4.88, 1.08, 2.45),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  sideWin.position.set(0, 4.82, -0.04);
  root.add(sideWin);

  // Second-floor cantilevered front balcony + steel railing
  const balcDeck = createBeveledKiriBlockMesh(3.45, 0.16, 0.84, palette.woodTimber, palette, {
    bevel: 0.02,
    noEdges: true,
  });
  balcDeck.position.set(0.35, 3.44, 2.15);
  root.add(balcDeck);

  const balcRail = createKiriStraightRailing(palette, 3.25, 0.68, 4);
  balcRail.position.set(0.35, 3.52, 2.5);
  root.add(balcRail);

  const door = createArchedTunnelPortal(palette, 1.08, 1.82, 0.44, 'Dwelling_Entry', {
    withCanopy: false,
    withSteps: true,
  });
  door.position.set(-0.35, 0.32, 1.66);
  root.add(door);

  const downspout = createRainDownspout(palette, 5.8);
  downspout.position.set(2.38, 0.34, 1.68);
  root.add(downspout);

  const lantern = createKiriLantern(palette, 0.72);
  lantern.position.set(-1.35, 2.42, 2.02);
  root.add(lantern);

  // Sweeping curved plum-slate gabled roof with projecting eaves & rooftop steel exhaust cowl!
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Dwelling_Plum_Roof';

  const gableRoof = createCurvedKiriGableRoof(palette, 5.55, 4.68, 2.05, 'plum', 'Townhouse_Plum_Gable');
  gableRoof.position.set(0, 6.06, -0.04);
  roofGroup.add(gableRoof);

  const vent = createBeveledKiriDrumMesh(
    0.15,
    0.19,
    0.66,
    palette.steelDark,
    palette,
    { radialSegs: 12, bevel: 0.02, noEdges: true },
  );
  vent.position.set(1.45, 7.62, -0.58);
  roofGroup.add(vent);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.7);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 9. Stepped Kirigakure Waterfront Shophouse Row (2x1 cells = 8.4m x 4.4m, H ~8.6m)
 * Asymmetric 2-to-3 story canal-side urban shophouse & residential row with staggered rectangular
 * concrete & cedar bays, overhanging curved indigo & plum gable roofs at different heights,
 * recessed mid-level open terrace balcony, weathered timber dock apron, mooring bollards & cistern!
 */
function buildCanalRowhouse(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Canal_Twin_Residence';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    8.35,
    0.38,
    4.25,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.19;
  root.add(pad);

  // Weathered cedar waterfront promenade deck + iron mooring bollards along +Z canal front
  const timberApron = createBeveledKiriBlockMesh(
    8.25,
    0.12,
    0.82,
    palette.woodTimber,
    palette,
    { bevel: 0.02, subtleEdges: true },
  );
  timberApron.position.set(0, 0.42, 1.72);
  root.add(timberApron);

  for (const bx of [-3.65, 0, 3.65]) {
    const bollard = createBeveledKiriDrumMesh(
      0.085,
      0.105,
      0.38,
      palette.steelDark,
      palette,
      { radialSegs: 10, bevel: 0.018, noEdges: true },
    );
    bollard.position.set(bx, 0.62, 1.98);
    root.add(bollard);
  }

  // Left 3-Story Stepped Waterfront Shophouse Bay (taller, curved indigo gable roof)
  const leftBay = createBeveledKiriBlockMesh(3.45, 6.25, 3.25, palette.concreteTower, palette, {
    bevel: 0.055,
    name: 'Rowhouse_West_Bay',
  });
  leftBay.position.set(-2.22, 0.38 + 3.125, -0.25);
  root.add(leftBay);

  for (const wy of [2.95, 5.25]) {
    const lWin = makeKiriMesh(
      new THREE.BoxGeometry(2.85, 1.18, 3.34),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    lWin.position.set(-2.22, wy, -0.25);
    root.add(lWin);
  }

  const leftBalc = createBeveledKiriBlockMesh(3.15, 0.14, 0.72, palette.steelDark, palette, {
    bevel: 0.02,
    noEdges: true,
  });
  leftBalc.position.set(-2.22, 3.85, 1.62);
  root.add(leftBalc);

  const leftRail = createKiriStraightRailing(palette, 2.95, 0.66, 4);
  leftRail.position.set(-2.22, 3.92, 1.94);
  root.add(leftRail);

  const leftRoof = createCurvedKiriGableRoof(palette, 4.05, 3.95, 1.72, 'indigo', 'Rowhouse_West_Roof');
  leftRoof.position.set(-2.22, 6.64, -0.25);
  root.add(leftRoof);
  addExplode(explodeLayers, leftRoof, 1.8);

  // Center Connecting 1.5-Story Covered Passage + Open Moss Terrace Balcony
  const midBay = createBeveledKiriBlockMesh(1.95, 3.55, 2.85, palette.concreteLight, palette, {
    bevel: 0.05,
    name: 'Rowhouse_Center_Gallery',
  });
  midBay.position.set(0.18, 0.38 + 1.775, -0.35);
  root.add(midBay);

  const midRail = createKiriStraightRailing(palette, 1.85, 0.68, 3);
  midRail.position.set(0.18, 3.94, 0.98);
  root.add(midRail);

  const garden = createMossRooftopCrown(palette, 0.95, 0.78, 12);
  garden.position.set(0.18, 3.92, -0.45);
  root.add(garden);

  // Right 2-Story Asymmetric Waterfront Residence Bay (wider eaves, curved plum roof)
  const rightBay = createBeveledKiriBlockMesh(3.15, 4.85, 3.15, palette.concreteLight, palette, {
    bevel: 0.055,
    name: 'Rowhouse_East_Bay',
  });
  rightBay.position.set(2.48, 0.38 + 2.425, -0.18);
  root.add(rightBay);

  const rWin = makeKiriMesh(
    new THREE.BoxGeometry(2.55, 1.24, 3.24),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  rWin.position.set(2.48, 3.65, -0.18);
  root.add(rWin);

  const rightAwning = createBeveledKiriBlockMesh(3.25, 0.12, 0.85, palette.steelDark, palette, {
    bevel: 0.02,
    subtleEdges: true,
  });
  rightAwning.position.set(2.48, 2.52, 1.65);
  rightAwning.rotation.x = 0.25;
  root.add(rightAwning);

  const rightRoof = createCurvedKiriGableRoof(palette, 3.75, 3.85, 1.55, 'plum', 'Rowhouse_East_Roof');
  rightRoof.position.set(2.48, 5.24, -0.18);
  root.add(rightRoof);
  addExplode(explodeLayers, rightRoof, 1.6);

  // Twin street/canal doorways + lanterns + rainwater pipe
  for (const [dx, dz] of [
    [-2.22, 1.38],
    [2.48, 1.4],
  ] as const) {
    const door = createArchedTunnelPortal(palette, 0.96, 1.68, 0.38, 'Rowhouse_Entry', {
      withCanopy: true,
    });
    door.position.set(dx, 0.36, dz);
    root.add(door);

    const lantern = createKiriLantern(palette, 0.66);
    lantern.position.set(dx + 0.82, 1.88, dz + 0.24);
    root.add(lantern);
  }

  const downspout = createRainDownspout(palette, 6.2);
  downspout.position.set(-3.98, 0.38, 1.25);
  root.add(downspout);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 10. Mist Tea & Seafood Izakaya (1x1 cell = 4m x 4m, H ~6.4m)
 * Street-level Kirigakure teahouse & ramen bar with steaming bowls & sake flasks on cedar bar,
 * indigo curved awning with rain gutter, teal noren drapes on rod, exhaust stack & signboard!
 */
function buildTeaIzakaya(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Mist_Tea_Izakaya';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    3.82,
    0.3,
    3.82,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.15;
  root.add(pad);

  const body = createBeveledKiriDrumMesh(
    1.62,
    1.68,
    3.05,
    palette.concreteLight,
    palette,
    { radialSegs: 26, bevel: 0.055, name: 'Izakaya_Main_Hall' },
  );
  body.position.set(0, 0.3 + 1.525, -0.22);
  root.add(body);

  // Rear stainless kitchen steam exhaust pipe
  const flue = createBeveledKiriDrumMesh(
    0.14,
    0.16,
    4.4,
    palette.steelDark,
    palette,
    { radialSegs: 12, bevel: 0.02, noEdges: true },
  );
  flue.position.set(-1.35, 2.5, -1.35);
  root.add(flue);

  // Front square timber-and-stone serving bay projecting toward +Z
  const frontBay = createBeveledKiriBlockMesh(
    2.85,
    2.68,
    1.35,
    palette.concreteTower,
    palette,
    { bevel: 0.055, subtleEdges: true },
  );
  frontBay.position.set(0, 0.3 + 1.34, 0.42);
  root.add(frontBay);

  // Warm glowing serving counter alcove + timber bar shelf + steaming bowls & stools
  const glowBack = makeKiriMesh(
    new THREE.BoxGeometry(2.25, 1.05, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  glowBack.position.set(0, 1.65, 1.06);
  root.add(glowBack);

  const counter = createBeveledKiriBlockMesh(
    2.58,
    0.14,
    0.58,
    palette.woodTimber,
    palette,
    { bevel: 0.024, subtleEdges: true },
  );
  counter.position.set(0, 1.1, 1.24);
  root.add(counter);

  for (const sx of [-0.75, 0, 0.75]) {
    const stoolTop = createBeveledKiriDrumMesh(
      0.19,
      0.19,
      0.08,
      palette.woodTimber,
      palette,
      { radialSegs: 14, bevel: 0.015, noEdges: true },
    );
    stoolTop.position.set(sx, 0.72, 1.68);
    root.add(stoolTop);

    const leg = makeKiriMesh(
      new THREE.CylinderGeometry(0.05, 0.06, 0.42, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    leg.position.set(sx, 0.51, 1.68);
    root.add(leg);

    // Ceramic ramen/tea bowl sitting on the counter
    const bowl = createBeveledKiriDrumMesh(
      0.12,
      0.075,
      0.1,
      palette.concreteLight,
      palette,
      { radialSegs: 14, bevel: 0.012, noEdges: true },
    );
    bowl.position.set(sx, 1.22, 1.32);
    root.add(bowl);
  }

  // Indigo sloped awning + iron gutter rod + 4 deep-teal hanging Kirigakure noren drapes
  const awning = createBeveledKiriBlockMesh(
    3.28,
    0.14,
    1.08,
    palette.indigoRoof,
    palette,
    { bevel: 0.025, subtleEdges: true },
  );
  awning.position.set(0, 2.48, 1.35);
  awning.rotation.x = 0.24;
  root.add(awning);

  const norenRod = makeKiriMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 2.75, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  norenRod.rotation.z = Math.PI / 2;
  norenRod.position.set(0, 2.38, 1.68);
  root.add(norenRod);

  for (let i = 0; i < 4; i++) {
    const noren = createBeveledKiriBlockMesh(
      0.55,
      0.58,
      0.05,
      palette.norenTeal,
      palette,
      { bevel: 0.01, subtleEdges: true },
    );
    noren.position.set(-0.96 + i * 0.64, 2.08, 1.68);
    root.add(noren);
  }

  for (const sx of [-1.42, 1.42]) {
    const lantern = createKiriLantern(palette, 0.76);
    lantern.position.set(sx, 2.1, 1.72);
    root.add(lantern);
  }

  // Roof Dome + Crisp Vector Kirigakure Tea/Wave Signboard
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Izakaya_Roof_Sign';

  const dome = createKiriDomeRoof(palette, 1.94, 1.88, 'indigo', {
    withFinial: true,
    withBrackets: true,
  });
  dome.position.set(0, 3.34, -0.18);
  roofGroup.add(dome);

  const sign = createKiriSignboard(palette, palette.signTea, 2.25, 0.78, 'Izakaya_Signboard');
  sign.position.set(0, 2.94, 2.02);
  roofGroup.add(sign);

  for (const bx of [-0.78, 0.78]) {
    const arm = createBeveledKiriBlockMesh(0.09, 0.11, 0.44, palette.steelDark, palette, {
      bevel: 0.015,
      noEdges: true,
    });
    arm.position.set(bx, 2.94, 1.78);
    roofGroup.add(arm);
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 11. Seven Swordsmen Armory (2x1 cells = 8m x 4m, H ~8.2m)
 * Fortified Kirigakure blade smithy with curved showcase rotunda displaying Kubikiribocho,
 * curved ribbed plum pagoda forge-hall roof, smoking stone chimney stack, steel-barred hearth,
 * 4-wave Mist banners, and crossed-blade signboard!
 */
function buildSwordsmenArmory(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Seven_Swordsmen_Armory';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    7.8,
    0.34,
    3.8,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.17;
  root.add(pad);

  // Left Circular Display Rotunda with semi-transparent showcase glass & oversized mist great-blade!
  const rotundaBase = createBeveledKiriDrumMesh(
    1.74,
    1.82,
    0.92,
    palette.concreteDark,
    palette,
    { radialSegs: 26, bevel: 0.045, subtleEdges: true },
  );
  rotundaBase.position.set(-2.05, 0.34 + 0.46, -0.05);
  root.add(rotundaBase);

  const rotundaBack = makeKiriMesh(
    new THREE.CylinderGeometry(1.68, 1.68, 2.1, 24, 1, false, Math.PI * 0.45, Math.PI * 1.1),
    palette.concreteTower,
    palette,
    { subtleEdges: true },
  );
  rotundaBack.position.set(-2.05, 2.3, -0.05);
  root.add(rotundaBack);

  const rotundaTop = createBeveledKiriDrumMesh(
    1.8,
    1.74,
    0.9,
    palette.concreteLight,
    palette,
    { radialSegs: 26, bevel: 0.045, subtleEdges: true },
  );
  rotundaTop.position.set(-2.05, 3.8, -0.05);
  root.add(rotundaTop);

  // Oversized Kubikiribocho-style Executioner's Great-Blade showcased inside the illuminated rotunda!
  const swordStand = createBeveledKiriDrumMesh(
    1.02,
    1.14,
    0.32,
    palette.steelDark,
    palette,
    { radialSegs: 20, bevel: 0.03, noEdges: true },
  );
  swordStand.position.set(-2.05, 1.38, 0.25);
  root.add(swordStand);

  const standGlowRing = makeKiriMesh(
    new THREE.TorusGeometry(0.95, 0.045, 8, 24),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  standGlowRing.rotation.x = Math.PI / 2;
  standGlowRing.position.set(-2.05, 1.56, 0.25);
  root.add(standGlowRing);

  const bladeGroup = new THREE.Group();
  bladeGroup.name = 'Mist_Executioner_GreatBlade';
  bladeGroup.position.set(-2.05, 2.52, 0.65);
  bladeGroup.rotation.z = -0.2;
  bladeGroup.rotation.y = 0.28;

  const bladeBody = createBeveledKiriBlockMesh(
    0.62,
    1.82,
    0.08,
    palette.steelTrim,
    palette,
    { bevel: 0.015, subtleEdges: true },
  );
  bladeGroup.add(bladeBody);

  const bladeEdge = createBeveledKiriBlockMesh(
    0.14,
    1.84,
    0.095,
    palette.concreteLight,
    palette,
    { bevel: 0.012, noEdges: true },
  );
  bladeEdge.position.x = 0.24;
  bladeGroup.add(bladeEdge);

  const cutoutRing = makeKiriMesh(
    new THREE.TorusGeometry(0.14, 0.032, 8, 16),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  cutoutRing.position.set(-0.04, 0.34, 0.045);
  bladeGroup.add(cutoutRing);

  const hilt = makeKiriMesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.68, 10),
    palette.plumRoof,
    palette,
    { noEdges: true },
  );
  hilt.position.set(-0.08, -1.16, 0);
  bladeGroup.add(hilt);
  root.add(bladeGroup);

  // Dark steel showcase mullions framing the curved display window
  for (const ang of [-Math.PI * 0.42, -Math.PI * 0.14, Math.PI * 0.14, Math.PI * 0.42]) {
    const mullion = createBeveledKiriBlockMesh(
      0.09,
      2.08,
      0.09,
      palette.steelDark,
      palette,
      { bevel: 0.015, noEdges: true },
    );
    mullion.position.set(-2.05 + Math.sin(ang) * 1.75, 2.3, -0.05 + Math.cos(ang) * 1.75);
    mullion.rotation.y = ang;
    root.add(mullion);
  }

  const glassMat = palette.steelTrim.clone();
  glassMat.transparent = true;
  glassMat.opacity = 0.18;
  glassMat.side = THREE.DoubleSide;
  const displayGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.74, 1.74, 2.05, 22, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    glassMat,
  );
  displayGlass.position.set(-2.05, 2.3, -0.05);
  root.add(displayGlass);

  // Right Fortified Banded Stone Armory Hall + Hooded Portal + Steel-Barred Hearth + Banners
  const mainHall = createBeveledKiriBlockMesh(
    4.75,
    4.15,
    3.1,
    palette.concreteTower,
    palette,
    { bevel: 0.065, name: 'Armory_Main_Hall' },
  );
  mainHall.position.set(1.22, 0.34 + 2.075, -0.12);
  root.add(mainHall);

  const hallDoor = createArchedTunnelPortal(palette, 1.48, 2.28, 0.44, 'Armory_Portal', {
    withCanopy: true,
    withSteps: true,
  });
  hallDoor.position.set(0.35, 0.32, 1.44);
  root.add(hallDoor);

  const winFrame = createBeveledKiriBlockMesh(
    1.88,
    1.42,
    0.16,
    palette.steelDark,
    palette,
    { bevel: 0.025, subtleEdges: true },
  );
  winFrame.position.set(2.35, 2.15, 1.44);
  root.add(winFrame);

  const winBack = makeKiriMesh(
    new THREE.BoxGeometry(1.66, 1.18, 0.1),
    palette.portalVoid,
    palette,
    { noEdges: true },
  );
  winBack.position.set(2.35, 2.15, 1.49);
  root.add(winBack);

  const forgeGlow = makeKiriMesh(
    new THREE.BoxGeometry(1.52, 0.34, 0.06),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  forgeGlow.position.set(2.35, 1.82, 1.52);
  root.add(forgeGlow);

  for (let i = -2; i <= 2; i++) {
    const bar = makeKiriMesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.24, 8),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    bar.position.set(2.35 + i * 0.32, 2.15, 1.55);
    root.add(bar);
  }

  for (const bx of [-3.65, 3.65]) {
    const banner = createKiriBanner(palette, 0.58, 2.05, 'Armory_Mist_Banner');
    banner.position.set(bx, 2.75, 1.62);
    root.add(banner);
  }

  // Water crest mounted cleanly on the vertical upper rotunda stone collar
  const crest = createWaterCrestMedallion(palette, 0.56);
  crest.position.set(-2.05, 3.82, 1.78);
  root.add(crest);

  // Roof Assembly: Plum Rotunda Dome + Curved Ribbed Pagoda Forge Hall Roof + Smoking Chimney + Signboard
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Armory_Roof_Assembly';

  const rotundaDome = createKiriDomeRoof(palette, 2.0, 2.24, 'plum', {
    withFinial: true,
    withBrackets: true,
  });
  rotundaDome.position.set(-2.05, 4.22, -0.05);
  roofGroup.add(rotundaDome);

  const hallRoof = createCurvedKiriGableRoof(
    palette,
    5.2,
    3.65,
    1.52,
    'plum',
    'Armory_Curved_Hall_Roof',
  );
  hallRoof.position.set(1.22, 4.55, -0.12);
  roofGroup.add(hallRoof);

  // Heavy stone forge chimney stack rising behind the right roof slope + rising steam/smoke puffs
  const chimney = createBeveledKiriBlockMesh(
    0.72,
    2.4,
    0.72,
    palette.concreteDark,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  chimney.position.set(2.95, 5.75, -1.05);
  roofGroup.add(chimney);

  const chimneyRim = createBeveledKiriBlockMesh(
    0.88,
    0.18,
    0.88,
    palette.steelDark,
    palette,
    { bevel: 0.025, noEdges: true },
  );
  chimneyRim.position.set(2.95, 6.96, -1.05);
  roofGroup.add(chimneyRim);

  for (const [ox, oy, oz, r] of [
    [2.95, 7.45, -1.05, 0.3],
    [3.22, 7.95, -0.95, 0.26],
  ]) {
    const puff = makeKiriMesh(new THREE.IcosahedronGeometry(r, 1), palette.mistWhite, palette, {
      noEdges: true,
      castShadow: false,
      receiveShadow: false,
    });
    puff.scale.set(1.25, 0.85, 1.15);
    puff.position.set(ox, oy, oz);
    roofGroup.add(puff);
  }

  const sign = createKiriSignboard(palette, palette.signArmory, 2.38, 0.88, 'Armory_Signboard');
  sign.position.set(1.38, 4.92, 1.96);
  roofGroup.add(sign);

  for (const sx of [0.54, 2.22]) {
    const stanchion = createBeveledKiriBlockMesh(0.1, 0.72, 0.14, palette.steelDark, palette, {
      bevel: 0.015,
      noEdges: true,
    });
    stanchion.position.set(sx, 4.52, 1.82);
    roofGroup.add(stanchion);
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 12. Misty Onsen & Harbor Inn (2x2 cells = 8m x 8m, H ~9.6m)
 * Grand circular Kirigakure bathhouse & ryokan with twin indigo guest drums, curved plum pagoda
 * entrance portico, cedar courtyard privacy screens, glowing shoji, and billowing rooftop steam!
 */
function buildMistBathhouse(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Misty_Onsen_Harbor_Inn';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKiriBlockMesh(
    7.76,
    0.42,
    7.76,
    palette.stonePath,
    palette,
    { bevel: 0.045, subtleEdges: true },
  );
  plinth.position.y = 0.21;
  root.add(plinth);

  // Central grand cylindrical bathhouse rotunda
  const mainDrum = createBeveledKiriDrumMesh(
    3.15,
    3.32,
    4.85,
    palette.concreteLight,
    palette,
    { radialSegs: 32, bevel: 0.075, name: 'Onsen_Main_Rotunda' },
  );
  mainDrum.position.set(0, 0.42 + 2.425, -0.45);
  root.add(mainDrum);

  const mainWin = makeKiriMesh(
    new THREE.CylinderGeometry(3.22, 3.26, 1.35, 32, 1, true),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  mainWin.position.set(0, 3.65, -0.45);
  root.add(mainWin);

  // Twin flanking smaller indigo-roofed guest drums + cedar privacy screens
  for (const sx of [-2.45, 2.45]) {
    const wing = createBeveledKiriDrumMesh(
      1.38,
      1.48,
      3.95,
      palette.concreteTower,
      palette,
      { radialSegs: 24, bevel: 0.05, subtleEdges: true },
    );
    wing.position.set(sx, 0.42 + 1.975, 0.85);
    root.add(wing);

    const wingDome = createKiriDomeRoof(palette, 1.56, 1.28, 'indigo', { withBrackets: true });
    wingDome.position.set(sx, 4.35, 0.85);
    root.add(wingDome);

    // Cedar bathhouse garden fence framing the front approach
    const fence = createBeveledKiriBlockMesh(
      1.65,
      1.12,
      0.14,
      palette.woodTimber,
      palette,
      { bevel: 0.024, subtleEdges: true },
    );
    fence.position.set(sx * 1.12, 0.98, 3.45);
    root.add(fence);
  }

  // Front Portico Entrance: Curved plum pagoda roof, teal noren curtains, glowing shoji & twin lanterns
  const porticoRoof = createCurvedKiriGableRoof(
    palette,
    3.35,
    1.85,
    0.85,
    'plum',
    'Onsen_Portico_Roof',
  );
  porticoRoof.position.set(0, 3.04, 2.95);
  root.add(porticoRoof);

  for (const sx of [-1.32, 1.32]) {
    const post = createKiriPillarColumn(palette, 2.6, 0.24, 0.24, 'Onsen_Portico_Post');
    post.position.set(sx, 0.42 + 1.3, 3.55);
    root.add(post);

    const lantern = createKiriLantern(palette, 0.92);
    lantern.position.set(sx, 2.55, 3.68);
    root.add(lantern);
  }

  const doorwayGlow = makeKiriMesh(
    new THREE.BoxGeometry(1.92, 2.05, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  doorwayGlow.position.set(0, 1.48, 2.68);
  root.add(doorwayGlow);

  for (let i = 0; i < 3; i++) {
    const noren = createBeveledKiriBlockMesh(
      0.64,
      0.78,
      0.05,
      palette.norenTeal,
      palette,
      { bevel: 0.012, subtleEdges: true },
    );
    noren.position.set(-0.7 + i * 0.7, 2.38, 3.52);
    root.add(noren);
  }

  // Upper Tiered Plum Roof Dome + Steam Cupola + Stylized Rising Hot-Spring Steam Plumes
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Onsen_Plum_Dome_Crown';

  const bigDome = createKiriDomeRoof(palette, 3.58, 2.48, 'plum', {
    withFinial: false,
    withBrackets: true,
    name: 'Onsen_Main_Plum_Dome',
  });
  bigDome.position.set(0, 5.24, -0.45);
  roofGroup.add(bigDome);

  const steamCupola = createBeveledKiriDrumMesh(
    1.15,
    1.28,
    0.95,
    palette.windowGrid,
    palette,
    { radialSegs: 20, bevel: 0.04, subtleEdges: true },
  );
  steamCupola.position.set(0, 7.62, -0.45);
  roofGroup.add(steamCupola);

  const cupolaCap = createKiriDomeRoof(palette, 1.44, 0.94, 'indigo', {
    withFinial: true,
    withBrackets: true,
  });
  cupolaCap.position.set(0, 8.05, -0.45);
  roofGroup.add(cupolaCap);

  // Soft translucent rising white hot-spring steam wisps drifting around the cupola
  for (const [px, py, pz, r] of [
    [1.35, 8.2, -0.2, 0.44],
    [1.82, 8.85, 0.05, 0.36],
    [-1.32, 8.1, -0.8, 0.4],
    [-1.72, 8.72, -0.95, 0.32],
    [0.22, 9.15, -0.45, 0.34],
  ]) {
    const puff = makeKiriMesh(new THREE.IcosahedronGeometry(r, 1), palette.mistWhite, palette, {
      noEdges: true,
      castShadow: false,
      receiveShadow: false,
    });
    puff.scale.set(1.35, 0.8, 1.2);
    puff.position.set(px, py, pz);
    roofGroup.add(puff);
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 13. Canal Fish & Gear Market (2x1 cells = 8m x 4m, H ~6.2m)
 * Open waterside Kirigakure bazaar under curved indigo vaulted canopy with cedar duckboard apron,
 * 3 colorful merchant stalls loaded with fish crates, cargo barrels & tea jars, plus market signs!
 */
function buildHarborMarket(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Canal_Harbor_Market';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const slab = createBeveledKiriBlockMesh(
    7.84,
    0.32,
    3.84,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  slab.position.y = 0.16;
  root.add(slab);

  // Weathered cedar waterside duckboard deck along +Z apron
  const duckboard = createBeveledKiriBlockMesh(
    7.6,
    0.08,
    0.72,
    palette.woodTimber,
    palette,
    { bevel: 0.018, subtleEdges: true },
  );
  duckboard.position.set(0, 0.36, 1.44);
  root.add(duckboard);

  // Six heavy dark-steel arcade columns with plinths/capitals + diagonal knee-braces
  for (const px of [-3.55, 0, 3.55]) {
    for (const pz of [-1.62, 1.62]) {
      const col = createKiriPillarColumn(palette, 3.72, 0.26, 0.26, 'Market_Arcade_Column');
      col.position.set(px, 0.32 + 1.86, pz);
      root.add(col);

      const brace = createBeveledKiriBlockMesh(
        0.11,
        0.82,
        0.13,
        palette.steelTrim,
        palette,
        { bevel: 0.015, noEdges: true },
      );
      brace.position.set(px, 3.68, pz - Math.sign(pz) * 0.28);
      brace.rotation.x = Math.sign(pz) * 0.65;
      root.add(brace);
    }
  }

  // Three colorful Kirigakure waterside stalls (fish, tea, shinobi scrolls) + cargo barrels
  const stallGroup = new THREE.Group();
  stallGroup.name = 'Harbor_Market_Stalls';
  const specs = [
    { x: -2.2, mat: palette.norenTeal },
    { x: 0.0, mat: palette.plumRoof },
    { x: 2.2, mat: palette.indigoRoof },
  ];
  for (const s of specs) {
    const stall = new THREE.Group();
    stall.position.set(s.x, 0.32, -0.25);

    const table = createBeveledKiriBlockMesh(
      1.78,
      0.9,
      1.15,
      palette.woodTimber,
      palette,
      { bevel: 0.032, subtleEdges: true },
    );
    table.position.y = 0.45;
    stall.add(table);

    // 4 sturdy cedar stall corner posts connecting the counter table solidly up to the sloped market awning
    for (const px of [-0.82, 0.82]) {
      for (const pz of [-0.48, 0.48]) {
        const postH = pz < 0 ? 2.26 : 2.12;
        const post = createBeveledKiriBlockMesh(0.08, postH, 0.08, palette.woodTimber, palette, {
          bevel: 0.012,
          noEdges: true,
        });
        post.position.set(px, postH * 0.5, pz);
        stall.add(post);
      }
    }

    const awning = createBeveledKiriBlockMesh(
      1.95,
      0.1,
      1.48,
      s.mat,
      palette,
      { bevel: 0.02, subtleEdges: true },
    );
    awning.position.set(0, 2.22, 0.08);
    awning.rotation.x = 0.2;
    stall.add(awning);

    // Side crates & coopered wooden harbor barrel
    const crate = createBeveledKiriBlockMesh(
      0.56,
      0.4,
      0.5,
      palette.woodTimber,
      palette,
      { bevel: 0.022, subtleEdges: true },
    );
    crate.position.set(-0.46, 1.1, 0.08);
    stall.add(crate);

    const barrel = createBeveledKiriDrumMesh(
      0.24,
      0.22,
      0.56,
      palette.woodTimber,
      palette,
      { radialSegs: 14, bevel: 0.022, subtleEdges: true },
    );
    barrel.position.set(0.48, 1.18, 0.08);
    stall.add(barrel);

    const hoop = makeKiriMesh(
      new THREE.TorusGeometry(0.245, 0.018, 6, 14),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(0.48, 1.24, 0.08);
    stall.add(hoop);

    stallGroup.add(stall);
  }
  root.add(stallGroup);
  addExplode(explodeLayers, stallGroup, 1.0);

  // Curved Indigo Vaulted Market Roof + Recessed Solid Tympanum Gable + Harbor Market Signboards
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Harbor_Market_Roof';

  const shape = new THREE.Shape();
  shape.moveTo(-1.95, 0);
  shape.quadraticCurveTo(0, 1.85, 1.95, 0);
  shape.lineTo(1.95, -0.18);
  shape.quadraticCurveTo(0, 1.62, -1.95, -0.18);
  shape.closePath();

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 7.86,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 22,
  });
  extrude.translate(0, 0, -3.93);
  extrude.rotateY(Math.PI / 2);
  const uv = extrude.getAttribute('uv');
  const pos = extrude.getAttribute('position');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) + 3.93) * 0.3, pos.getY(i) * 0.6);
  }
  uv.needsUpdate = true;

  const vault = makeKiriMesh(extrude, palette.indigoRoof, palette, { edgeAngle: 28 });
  vault.position.y = 4.18;
  roofGroup.add(vault);

  // Recessed solid gable tympanum infill + dark-steel vent louvers closing the vaulted arch ends
  const tympShape = new THREE.Shape();
  tympShape.moveTo(-1.72, -0.14);
  tympShape.quadraticCurveTo(0, 1.54, 1.72, -0.14);
  tympShape.closePath();
  const tympGeo = new THREE.ExtrudeGeometry(tympShape, {
    depth: 7.64,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 1,
    curveSegments: 18,
  });
  tympGeo.translate(0, 0, -3.82);
  tympGeo.rotateY(Math.PI / 2);
  const tympMesh = makeKiriMesh(tympGeo, palette.concreteTower, palette, { subtleEdges: true });
  tympMesh.position.y = 4.18;
  roofGroup.add(tympMesh);

  for (const sx of [-1, 1]) {
    const louver = createBeveledKiriBlockMesh(
      0.06,
      0.34,
      0.92,
      palette.steelDark,
      palette,
      { bevel: 0.012, noEdges: true },
    );
    louver.position.set(sx * 3.84, 4.54, 0);
    roofGroup.add(louver);
  }

  for (const sz of [-1, 1]) {
    const gutter = createBeveledKiriBlockMesh(
      7.94,
      0.16,
      0.18,
      palette.steelDark,
      palette,
      { bevel: 0.022, subtleEdges: true },
    );
    gutter.position.set(0, 4.08, sz * 1.92);
    roofGroup.add(gutter);
  }

  const ridge = createBeveledKiriBlockMesh(
    7.96,
    0.22,
    0.36,
    palette.steelDark,
    palette,
    { bevel: 0.03, subtleEdges: true },
  );
  ridge.position.y = 5.18;
  roofGroup.add(ridge);

  for (const sz of [-1, 1]) {
    const plaque = createKiriSignboard(palette, palette.signMarket, 2.18, 0.82, 'Market_Sign');
    plaque.position.set(0, 4.44, sz * 2.12);
    if (sz < 0) plaque.rotation.y = Math.PI;
    roofGroup.add(plaque);

    for (const bx of [-0.78, 0.78]) {
      const arm = createBeveledKiriBlockMesh(0.09, 0.11, 0.32, palette.steelDark, palette, {
        bevel: 0.015,
        noEdges: true,
      });
      arm.position.set(bx, 4.38, sz * 1.94);
      roofGroup.add(arm);
    }
  }

  for (const lx of [-2.2, 0, 2.2]) {
    // Iron ceiling rosette & vertical suspension rod anchoring each lantern cleanly into the vaulted roof
    const rosette = createBeveledKiriDrumMesh(0.08, 0.08, 0.06, palette.steelDark, palette, {
      radialSegs: 8,
      bevel: 0.01,
      noEdges: true,
    });
    rosette.position.set(lx, 4.62, 1.15);
    roofGroup.add(rosette);

    const hangRod = makeKiriMesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.06, 6),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    hangRod.position.set(lx, 4.12, 1.15);
    roofGroup.add(hangRod);

    const lantern = createKiriLantern(palette, 0.82);
    lantern.position.set(lx, 3.65, 1.15);
    roofGroup.add(lantern);
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 14. Sloped Mist Perimeter Wall (2x1 cells = 8m x 4m, H ~7.2m)
 * Iconic sweeping battered Kirigakure fortress rampart from the anime reference!
 * Features TRUE tapered trapezoidal buttress piers matching the wall batter, a recessed arched
 * drainage/sally portal, upper patrol walkway with sentinel steel railing & warm mist lamps!
 */
function buildPerimeterWall(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Sloped_Perimeter_Wall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Dressed basalt foundation plinth anchoring the battered fortress wall into wet ground
  const footing = createBeveledKiriBlockMesh(8.0, 0.36, 3.88, palette.concreteDark, palette, {
    bevel: 0.04,
    subtleEdges: true,
  });
  footing.position.y = 0.18;
  root.add(footing);

  // Trapezoidal battered cross-section extruded 8.0m along X
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-1.82, 0);
  wallShape.lineTo(1.82, 0);
  wallShape.lineTo(1.06, 6.2);
  wallShape.lineTo(-1.06, 6.2);
  wallShape.closePath();

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: 7.92,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  wallGeo.translate(0, 0, -3.96);
  wallGeo.rotateY(Math.PI / 2);
  const uv = wallGeo.getAttribute('uv');
  const pos = wallGeo.getAttribute('position');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) + 4.0) * 0.14, pos.getY(i) * 0.16);
  }
  uv.needsUpdate = true;
  root.add(makeKiriMesh(wallGeo, palette.concreteTower, palette, { name: 'Sloped_Wall_Core' }));

  // Horizontal battered concrete stringcourse ribs & steel rainwater spouts along the outer face
  for (const [ry, rz] of [
    [2.65, 1.54],
    [4.65, 1.29],
  ] as const) {
    const band = createBeveledKiriBlockMesh(7.86, 0.18, 0.16, palette.concreteLight, palette, {
      bevel: 0.025,
      subtleEdges: true,
    });
    band.position.set(0, ry, rz);
    root.add(band);
  }

  for (const sx of [-2.15, 2.15]) {
    const spout = createRainDownspout(palette, 5.2);
    spout.position.set(sx, 0.4, 1.54);
    spout.rotation.x = -0.12;
    root.add(spout);

    // Armored steel wall arrow-slit embrasure recessed in the upper wall bay
    const slitFrame = createBeveledKiriBlockMesh(0.46, 1.08, 0.18, palette.concreteLight, palette, {
      bevel: 0.02,
      subtleEdges: true,
    });
    slitFrame.position.set(sx, 4.12, 1.36);
    slitFrame.rotation.x = -0.12;
    root.add(slitFrame);

    const slitVoid = makeKiriMesh(
      new THREE.BoxGeometry(0.16, 0.84, 0.2),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    slitVoid.position.set(sx, 4.12, 1.4);
    slitVoid.rotation.x = -0.12;
    root.add(slitVoid);
  }

  // Recessed arched fortress drainage/sally portal centered in the lower battered wall + forged iron portcullis grate!
  const drainageArch = createArchedTunnelPortal(palette, 1.48, 2.42, 0.68, 'Wall_Drainage_Arch', {
    withKeystone: true,
  });
  drainageArch.position.set(0, 0.02, 1.58);
  root.add(drainageArch);

  for (const gx of [-0.46, -0.23, 0, 0.23, 0.46]) {
    const bar = makeKiriMesh(
      new THREE.CylinderGeometry(0.032, 0.032, 2.12, 6),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    bar.position.set(gx, 1.12, 1.72);
    root.add(bar);
  }
  for (const gy of [0.75, 1.48]) {
    const crossBar = createBeveledKiriBlockMesh(1.18, 0.08, 0.09, palette.steelDark, palette, {
      bevel: 0.012,
      noEdges: true,
    });
    crossBar.position.set(0, gy, 1.72);
    root.add(crossBar);
  }

  // Tapered trapezoidal structural buttress piers that follow the exact wall slope + hanging 4-wave banners!
  const pierShape = new THREE.Shape();
  pierShape.moveTo(-2.02, 0);
  pierShape.lineTo(2.02, 0);
  pierShape.lineTo(1.26, 6.55);
  pierShape.lineTo(-1.26, 6.55);
  pierShape.closePath();
  const pierGeo = new THREE.ExtrudeGeometry(pierShape, {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.028,
    bevelSegments: 2,
  });
  pierGeo.translate(0, 0, -0.34);
  pierGeo.rotateY(Math.PI / 2);

  for (const bx of [-3.62, 3.62]) {
    const pier = makeKiriMesh(pierGeo, palette.concreteLight, palette, { subtleEdges: true });
    pier.position.set(bx, 0, 0);
    root.add(pier);

    // Hanging Kirigakure 4-wave banner draped proudly from each fortress buttress pier
    const banner = createKiriBanner(palette, 0.54, 1.88, 'Wall_Bastion_Banner');
    banner.position.set(bx, 4.35, 1.66);
    root.add(banner);

    // Sentinel mist lantern atop each wall buttress pier with stepped steel cap
    const pierCap = createBeveledKiriBlockMesh(0.86, 0.16, 2.66, palette.concreteDark, palette, {
      bevel: 0.025,
      subtleEdges: true,
    });
    pierCap.position.set(bx, 6.62, 0);
    root.add(pierCap);

    const lampPost = makeKiriMesh(
      new THREE.CylinderGeometry(0.052, 0.074, 0.88, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    lampPost.position.set(bx, 7.06, 1.05);
    root.add(lampPost);

    const lamp = createKiriLantern(palette, 0.74);
    lamp.position.set(bx, 7.52, 1.05);
    root.add(lamp);
  }

  // Upper stone patrol walkway + crenellated fortress parapet + watchman shelter awning + sentinel rail
  const walkwayGroup = new THREE.Group();
  walkwayGroup.name = 'Wall_Patrol_Deck';

  const walkway = createBeveledKiriBlockMesh(
    8.0,
    0.18,
    2.24,
    palette.stonePath,
    palette,
    { bevel: 0.03, subtleEdges: true },
  );
  walkway.position.y = 6.26;
  walkwayGroup.add(walkway);

  const frontParapet = createBeveledKiriBlockMesh(
    8.0,
    0.72,
    0.34,
    palette.concreteLight,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  frontParapet.position.set(0, 6.62, 0.96);
  walkwayGroup.add(frontParapet);

  // Sculpted concrete crenellation merlons with dark-steel coping caps along the fortress battlement
  for (let i = 0; i < 5; i++) {
    const mx = -2.4 + i * 1.2;
    const merlon = createBeveledKiriBlockMesh(0.76, 0.44, 0.36, palette.concreteTower, palette, {
      bevel: 0.03,
      subtleEdges: true,
    });
    merlon.position.set(mx, 7.16, 0.96);
    walkwayGroup.add(merlon);

    const coping = createBeveledKiriBlockMesh(0.84, 0.09, 0.42, palette.steelDark, palette, {
      bevel: 0.015,
      noEdges: true,
    });
    coping.position.set(mx, 7.4, 0.96);
    walkwayGroup.add(coping);
  }

  // Patrol deck supply crate & spare lantern chest tucked against the inner wall
  const wallCrate = createBeveledKiriBlockMesh(0.68, 0.56, 0.54, palette.woodTimber, palette, {
    bevel: 0.02,
    subtleEdges: true,
  });
  wallCrate.position.set(-1.85, 6.62, 0.38);
  walkwayGroup.add(wallCrate);

  const wallBarrel = createBeveledKiriDrumMesh(0.24, 0.22, 0.64, palette.woodTimber, palette, {
    radialSegs: 12,
    bevel: 0.02,
    subtleEdges: true,
  });
  wallBarrel.position.set(-1.18, 6.66, 0.42);
  walkwayGroup.add(wallBarrel);

  const backRail = createKiriStraightRailing(palette, 7.6, 0.78, 5);
  backRail.position.set(0, 6.32, -0.96);
  walkwayGroup.add(backRail);

  root.add(walkwayGroup);
  addExplode(explodeLayers, walkwayGroup, 1.2);

  // Chiseled mossy coastal karst boulders, mist-soaked ferns & damp shrubs tucked snugly along the lower wall footing
  for (const [rx, rz, sx, sy, sz, seed] of [
    [-2.25, 1.62, 0.56, 0.38, 0.34, 17],
    [2.12, 1.6, 0.54, 0.36, 0.32, 31],
    [0.35, -1.62, 0.62, 0.4, 0.34, 47],
  ] as const) {
    const boulder = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      style: 'karst',
      seed,
      withMossCap: true,
      mossSpecies: 'kiriPine',
    });
    boulder.position.set(rx, sy * 0.95, rz);
    root.add(boulder);
  }

  for (const [bx, bz, rad, seed] of [
    [-1.48, 1.62, 0.34, 23],
    [1.48, -1.62, 0.36, 59],
  ] as const) {
    const bush = buildAAABush({
      species: 'kiriPine',
      radius: rad,
      seed,
      blossoms: 'none',
    });
    bush.position.set(bx, 0.16, bz);
    root.add(bush);
  }

  for (const [fx, fz, sc, seed] of [
    [2.56, 1.56, 0.68, 13],
    [-2.62, -1.56, 0.68, 41],
  ] as const) {
    const fern = buildAAARainforestFern(sc, seed);
    fern.position.set(fx, 0.28, fz);
    root.add(fern);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 15. Hunter-Nin Cylindrical Barracks (2x1 cells = 8m x 4m, H ~6.6m)
 * Twin fused banded Kirigakure concrete garrison drums with mossy camouflaged center bunker roof,
 * armored blast louvers, defensive bollards, hooded sally port & mist-relay antenna mast!
 */
function buildAnbuBarracks(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Hunter_Nin_Barracks';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    7.76,
    0.34,
    3.76,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.17;
  root.add(pad);

  // Connecting central fortified command bunker corridor
  const core = createBeveledKiriBlockMesh(
    4.4,
    3.45,
    2.65,
    palette.concreteDark,
    palette,
    { bevel: 0.06, name: 'Barracks_Central_Bunker' },
  );
  core.position.set(0, 0.34 + 1.725, 0);
  root.add(core);

  const portal = createArchedTunnelPortal(palette, 1.45, 2.2, 0.44, 'Barracks_Portal', {
    withCanopy: true,
    withSteps: true,
  });
  portal.position.set(0, 0.32, 1.32);
  root.add(portal);

  // Defensive stone security bollards flanking the garrison sally port
  for (const bx of [-1.25, 1.25]) {
    const bollard = createBeveledKiriDrumMesh(
      0.14,
      0.18,
      0.65,
      palette.steelDark,
      palette,
      { radialSegs: 12, bevel: 0.02, subtleEdges: true },
    );
    bollard.position.set(bx, 0.66, 1.78);
    root.add(bollard);

    const lamp = createKiriLantern(palette, 0.66);
    lamp.position.set(bx * 0.88, 2.58, 1.56);
    root.add(lamp);
  }

  // Twin flanking banded cylindrical shinobi garrison quarters
  const roofs = new THREE.Group();
  for (const sx of [-2.25, 2.25]) {
    const drumGroup = new THREE.Group();
    drumGroup.position.set(sx, 0, 0);
    root.add(drumGroup);

    const drum = createBeveledKiriDrumMesh(
      1.56,
      1.66,
      4.15,
      palette.concreteTower,
      palette,
      { radialSegs: 26, bevel: 0.055, subtleEdges: true },
    );
    drum.position.y = 0.34 + 2.075;
    drumGroup.add(drum);

    addKiriHorizontalBands(drumGroup, palette, 1.6, 1.6, 3.8, 1.4, 26);

    const win = makeKiriMesh(
      new THREE.CylinderGeometry(1.62, 1.64, 0.95, 26, 1, true),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    win.position.y = 2.95;
    drumGroup.add(win);

    const cap = createKiriDomeRoof(palette, 1.78, 1.58, 'indigo', { withBrackets: true });
    cap.position.set(sx, 4.46, 0);
    roofs.add(cap);
  }

  // Mossy camouflage rooftop mound + steel mist-relay antenna mast & crossbar
  const camoMoss = createMossRooftopCrown(palette, 1.15, 0.78, 15);
  camoMoss.position.set(0, 3.76, -0.15);
  roofs.add(camoMoss);

  const mast = makeKiriMesh(
    new THREE.CylinderGeometry(0.04, 0.08, 2.8, 6),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  mast.position.set(0, 5.15, 0);
  roofs.add(mast);

  for (const cy of [5.85, 6.25]) {
    const cross = makeKiriMesh(
      new THREE.BoxGeometry(0.95, 0.04, 0.04),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    cross.position.set(0, cy, 0);
    roofs.add(cross);
  }

  root.add(roofs);
  addExplode(explodeLayers, roofs, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 16. Hidden Mist Arched Bastion Gate (2x1 cells = 8m x 4m, H ~9.2m)
 * Monumental Kirigakure battered stone gatehouse with TRUE carved arched gateway opening,
 * curved ribbed plum pagoda bridge roof, twin moss-crowned guard turrets with 4-wave Mist banners,
 * '水' Water crest front & back, and ANIMATED sliding iron-riveted blast doors!
 */
function buildKiriMainGate(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Main_Bastion_Gate';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedGates: AnimatedGateEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  const threshold = createBeveledKiriBlockMesh(
    8.0,
    0.3,
    3.85,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  threshold.position.y = 0.15;
  root.add(threshold);

  // Twin flanking cylindrical moss-crowned Kirigakure guard towers (x = ±3.05)
  for (const sx of [-1, 1]) {
    const turret = new THREE.Group();
    turret.position.set(sx * 3.05, 0, 0);

    const shaft = createBeveledKiriDrumMesh(
      1.2,
      1.4,
      7.1,
      palette.concreteTower,
      palette,
      { radialSegs: 26, bevel: 0.055, name: 'Gate_Guard_Turret' },
    );
    shaft.position.y = 3.55;
    turret.add(shaft);

    addKiriHorizontalBands(turret, palette, 1.3, 1.8, 6.6, 1.6, 26);

    // Molded planter rim + lush cascading 3-tone moss crown
    const rim = createBeveledKiriDrumMesh(
      1.36,
      1.22,
      0.42,
      palette.concreteLight,
      palette,
      { radialSegs: 26, bevel: 0.035, subtleEdges: true },
    );
    rim.position.y = 7.18;
    turret.add(rim);

    const moss = createMossRooftopCrown(palette, 1.28, 1.38, sx < 0 ? 4 : 8);
    moss.position.y = 7.3;
    turret.add(moss);

    // Warm mist-piercing guard beacon lantern mounted on iron bracket
    const beacon = createKiriLantern(palette, 0.96);
    beacon.position.set(0, 6.28, 1.48);
    turret.add(beacon);
    animatedBeacons.push(beacon);

    // Ceremonial Kirigakure 4-wave hanging banner on turret front
    const banner = createKiriBanner(palette, 0.62, 2.35, 'Gate_Mist_Banner');
    banner.position.set(sx * 0.25, 4.35, 1.42);
    turret.add(banner);

    root.add(turret);
  }

  // Carved Stone Archway Spandrel framing the central portal opening!
  const archFrameShape = new THREE.Shape();
  archFrameShape.moveTo(-2.15, 0.3);
  archFrameShape.lineTo(2.15, 0.3);
  archFrameShape.lineTo(2.15, 5.15);
  archFrameShape.lineTo(-2.15, 5.15);
  archFrameShape.closePath();

  const portalCutout = new THREE.Path();
  portalCutout.moveTo(-1.82, 0.3);
  portalCutout.lineTo(-1.82, 3.05);
  portalCutout.absarc(0, 3.05, 1.82, Math.PI, 0, true);
  portalCutout.lineTo(1.82, 0.3);
  portalCutout.closePath();
  archFrameShape.holes.push(portalCutout);

  const spandrelGeo = new THREE.ExtrudeGeometry(archFrameShape, {
    depth: 2.35,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 24,
  });
  spandrelGeo.translate(0, 0, -1.175);
  root.add(makeKiriMesh(spandrelGeo, palette.concreteLight, palette, { edgeAngle: 28 }));

  // Animated twin heavy iron-ribbed Kirigakure sliding blast doors
  for (const dir of [-1, 1] as const) {
    const doorGroup = new THREE.Group();
    doorGroup.name = dir < 0 ? 'Kiri_Gate_Door_Left' : 'Kiri_Gate_Door_Right';

    const panel = createBeveledKiriBlockMesh(
      1.86,
      4.55,
      0.34,
      palette.steelDark,
      palette,
      { bevel: 0.035, subtleEdges: true },
    );
    panel.position.set(dir * 0.94, 2.55, 0);
    doorGroup.add(panel);

    for (const by of [1.4, 2.65, 3.85]) {
      const band = createBeveledKiriBlockMesh(
        1.86,
        0.2,
        0.42,
        by === 2.65 ? palette.plumRoof : palette.steelTrim,
        palette,
        { bevel: 0.022, noEdges: true },
      );
      band.position.set(dir * 0.94, by, 0);
      doorGroup.add(band);
    }

    root.add(doorGroup);
    if (dir < 0) {
      animatedGates.push({ left: doorGroup, right: doorGroup, slideDistance: 1.65 });
    } else {
      animatedGates[0].right = doorGroup;
    }
  }

  // Upper spanning battered stone gatehouse bridge + CURVED RIBBED PLUM PAGODA ROOF + '水' Crest
  const lintelGroup = new THREE.Group();
  lintelGroup.name = 'Kiri_Gate_Bridge_Lintel';

  const bridgeBody = createBeveledKiriBlockMesh(
    5.6,
    2.05,
    2.55,
    palette.concreteLight,
    palette,
    { bevel: 0.055, name: 'Gate_Lintel_Block' },
  );
  bridgeBody.position.y = 6.12;
  lintelGroup.add(bridgeBody);

  const guardWin = makeKiriMesh(
    new THREE.BoxGeometry(3.85, 0.78, 2.64),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  guardWin.position.y = 6.32;
  lintelGroup.add(guardWin);

  const curvedRoof = createCurvedKiriGableRoof(
    palette,
    6.45,
    3.25,
    1.55,
    'plum',
    'Kiri_Gate_Pagoda_Roof',
  );
  curvedRoof.position.y = 7.22;
  lintelGroup.add(curvedRoof);

  const frontCrest = createWaterCrestMedallion(palette, 0.94);
  frontCrest.position.set(0, 6.26, 1.38);
  lintelGroup.add(frontCrest);

  const backCrest = createWaterCrestMedallion(palette, 0.94);
  backCrest.position.set(0, 6.26, -1.38);
  backCrest.rotation.y = Math.PI;
  lintelGroup.add(backCrest);

  root.add(lintelGroup);
  addExplode(explodeLayers, lintelGroup, 2.2);

  return { root, explodeLayers, animatedGates, animatedBeacons };
}

/**
 * 17. Arched Mist Canal Bridge (2x1 cells = 8m x 4m, H ~5.6m)
 * Graceful vaulted stone Kirigakure footbridge with stepped pedestrian treads, carved keystone,
 * mossy stone pier cutwaters, rippled canal water, curved steel railings & glowing lanterns!
 */
function buildCanalBridge(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Arched_Canal_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Rippled misty canal water basin tile beneath the bridge
  const canalWater = makeKiriMesh(
    new THREE.BoxGeometry(8.0, 0.24, 3.96),
    palette.canalWater,
    palette,
    { name: 'Canal_Water_Surface', noEdges: true },
  );
  canalWater.position.y = 0.12;
  root.add(canalWater);

  // Twin mossy stone bridge abutments + angled cutwaters at x = ±3.35
  for (const sx of [-1, 1]) {
    const pier = createBeveledKiriBlockMesh(
      1.3,
      1.85,
      3.2,
      palette.concreteTower,
      palette,
      { bevel: 0.05, subtleEdges: true },
    );
    pier.position.set(sx * 3.35, 0.925, 0);
    root.add(pier);

    for (const sz of [-1, 1]) {
      const mossPatch = buildAAAFoliageTuftCluster({
        species: 'kiriPine',
        rx: 0.3,
        ry: 0.16,
        rz: 0.24,
        seed: 61 + (sx > 0 ? 11 : 0) + (sz > 0 ? 5 : 0),
        cardsPerPuff: 4,
        name: 'Bridge_Pier_Moss_Tuft',
      });
      mossPatch.position.set(sx * 3.16, 0.58, sz * 1.44);
      root.add(mossPatch);
    }
  }

  // Graceful arched pale-stone bridge span + stepped pedestrian stair treads + carved keystone
  const spanGroup = new THREE.Group();
  spanGroup.name = 'Canal_Bridge_Arch_Span';

  const archShape = new THREE.Shape();
  archShape.moveTo(-3.95, 1.5);
  archShape.quadraticCurveTo(0, 3.75, 3.95, 1.5);
  archShape.lineTo(3.95, 0.95);
  archShape.quadraticCurveTo(0, 2.75, -3.95, 0.95);
  archShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 2.65,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 24,
  });
  archGeo.translate(0, 0, -1.325);
  spanGroup.add(makeKiriMesh(archGeo, palette.concreteLight, palette, { edgeAngle: 28 }));

  // Carved stone keystones on front & back arch crown
  for (const sz of [-1, 1]) {
    const keystone = createBeveledKiriBlockMesh(
      0.55,
      0.62,
      0.16,
      palette.concreteDark,
      palette,
      { bevel: 0.024, subtleEdges: true },
    );
    keystone.position.set(0, 2.34, sz * 1.35);
    spanGroup.add(keystone);
  }

  // Stepped pedestrian flagstone treads climbing cleanly along the arch curve
  const deckCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-3.75, 1.52, 0),
    new THREE.Vector3(0, 3.78, 0),
    new THREE.Vector3(3.75, 1.52, 0),
  );
  for (let i = 1; i <= 11; i++) {
    const t = i / 12;
    const pt = deckCurve.getPoint(t);
    const tread = createBeveledKiriBlockMesh(
      0.56,
      0.08,
      2.32,
      palette.stonePath,
      palette,
      { bevel: 0.015, noEdges: true },
    );
    tread.position.set(pt.x, pt.y + 0.02, 0);
    spanGroup.add(tread);
  }

  // Curved steel railings & glowing Kirigakure bridge lanterns along both sides
  for (const sz of [-1, 1]) {
    const railCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3.7, 2.45, sz * 1.24),
      new THREE.Vector3(0, 4.65, sz * 1.24),
      new THREE.Vector3(3.7, 2.45, sz * 1.24),
    );
    spanGroup.add(
      makeKiriMesh(
        new THREE.TubeGeometry(railCurve, 22, 0.052, 8, false),
        palette.steelDark,
        palette,
        { noEdges: true },
      ),
    );

    for (const px of [-3.2, -1.6, 0, 1.6, 3.2]) {
      const t = (px + 3.7) / 7.4;
      const pt = railCurve.getPoint(t);
      const post = makeKiriMesh(
        new THREE.CylinderGeometry(0.048, 0.058, 0.96, 8),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      post.position.set(px, pt.y - 0.44, sz * 1.24);
      spanGroup.add(post);

      if (px === -1.6 || px === 1.6) {
        const lantern = createKiriLantern(palette, 0.74);
        lantern.position.set(px, pt.y + 0.24, sz * 1.24);
        spanGroup.add(lantern);
      }
    }
  }

  root.add(spanGroup);
  addExplode(explodeLayers, spanGroup, 1.5);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 18. Misty Canal Dock & Boat Pier (2x1 cells = 8m x 4m, H ~4.2m)
 * Weathered cedar-plank harbor pier on braced pilings over rippled canal water with mooring
 * bollards, coopered barrels, cargo crates, fog lamp, and a moored shinobi skiff with oar & bow light!
 */
function buildMistHarborPier(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Misty_Canal_Harbor_Pier';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Rippled Kirigakure canal water bed + dressed basalt seawall curb along rear bank (-Z)
  const water = makeKiriMesh(
    new THREE.BoxGeometry(8.0, 0.22, 3.96),
    palette.canalWater,
    palette,
    { name: 'Harbor_Water_Pad', noEdges: true },
  );
  water.position.y = 0.11;
  root.add(water);

  const quayCurb = createBeveledKiriBlockMesh(8.0, 0.96, 0.42, palette.concreteDark, palette, {
    name: 'Canal_Quay_Seawall',
    bevel: 0.035,
    subtleEdges: true,
  });
  quayCurb.position.set(0, 0.48, -1.78);
  root.add(quayCurb);

  // Heavy weathered cedar plank pier deck + longitudinal timber stringer rails & individual plank battens
  const pierDeck = createBeveledKiriBlockMesh(
    6.86,
    0.18,
    2.28,
    palette.woodTimber,
    palette,
    { bevel: 0.03, name: 'Timber_Pier_Deck', subtleEdges: true },
  );
  pierDeck.position.set(-0.4, 0.95, -0.66);
  root.add(pierDeck);

  // Exposed longitudinal dark-timber curb rails along front & back edges of the pier
  for (const ez of [-1.72, 0.42]) {
    const curbRail = createBeveledKiriBlockMesh(6.88, 0.12, 0.14, palette.concreteDark, palette, {
      bevel: 0.018,
      noEdges: true,
    });
    curbRail.position.set(-0.4, 1.04, ez);
    root.add(curbRail);
  }

  // Sturdy barnacle-ringed pilings with iron cap bands, underwater cross-bracing & coiled mooring ropes
  const pilingXs = [-3.4, -1.6, 0.2, 2.0, 2.75];
  for (let i = 0; i < pilingXs.length; i++) {
    const px = pilingXs[i];
    for (const pz of [-1.62, 0.28]) {
      const piling = createBeveledKiriDrumMesh(
        0.11,
        0.135,
        1.52,
        palette.woodTimber,
        palette,
        { radialSegs: 12, bevel: 0.018, noEdges: true },
      );
      piling.position.set(px, 0.76, pz);
      root.add(piling);

      // Forged iron piling cap band & water-line ripple collar
      const ironBand = createBeveledKiriDrumMesh(0.122, 0.122, 0.09, palette.steelDark, palette, {
        radialSegs: 12,
        bevel: 0.01,
        noEdges: true,
      });
      ironBand.position.set(px, 1.44, pz);
      root.add(ironBand);

      const waterRing = makeKiriMesh(
        new THREE.TorusGeometry(0.18, 0.024, 6, 14),
        palette.mistWhite,
        palette,
        { noEdges: true, castShadow: false },
      );
      waterRing.rotation.x = Math.PI / 2;
      waterRing.position.set(px, 0.23, pz);
      root.add(waterRing);
    }

    // Diagonal structural cross-brace timber linking front & back pilings beneath the deck
    const crossBrace = createBeveledKiriBlockMesh(0.09, 0.11, 2.05, palette.woodTimber, palette, {
      bevel: 0.012,
      noEdges: true,
    });
    crossBrace.position.set(px, 0.56, -0.68);
    crossBrace.rotation.x = 0.22 * (i % 2 === 0 ? 1 : -1);
    root.add(crossBrace);

    // Iron mooring cleat & coiled rope rings on front bollards
    if (px === -1.6 || px === 0.2 || px === 2.0) {
      const rope = makeKiriMesh(
        new THREE.TorusGeometry(0.16, 0.034, 6, 14),
        palette.concreteLight,
        palette,
        { noEdges: true },
      );
      rope.rotation.x = Math.PI / 2;
      rope.position.set(px, 1.15, 0.28);
      root.add(rope);

      const ropeUpper = makeKiriMesh(
        new THREE.TorusGeometry(0.15, 0.03, 6, 14),
        palette.concreteLight,
        palette,
        { noEdges: true },
      );
      ropeUpper.rotation.x = Math.PI / 2;
      ropeUpper.position.set(px, 1.21, 0.28);
      root.add(ropeUpper);
    }
  }

  // Mooring hawser rope draping cleanly from front pier bollard (x=2.0) down to the moored skiff bow!
  const hawserCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.0, 1.24, 0.28),
    new THREE.Vector3(2.12, 0.72, 0.72),
    new THREE.Vector3(1.94, 0.58, 1.06),
  ]);
  root.add(
    makeKiriMesh(new THREE.TubeGeometry(hawserCurve, 12, 0.024, 6, false), palette.concreteLight, palette, {
      name: 'Mooring_Hawser_Rope',
      noEdges: true,
    }),
  );

  // Harbor fog-bell & lantern beacon post at pier head with cantilevered bracket & hanging Mist banner
  const lampPost = makeKiriMesh(
    new THREE.CylinderGeometry(0.065, 0.09, 2.95, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  lampPost.position.set(2.58, 2.5, 0.14);
  root.add(lampPost);

  const lampArm = createBeveledKiriBlockMesh(0.76, 0.1, 0.1, palette.steelDark, palette, {
    bevel: 0.015,
    noEdges: true,
  });
  lampArm.position.set(2.88, 3.84, 0.14);
  root.add(lampArm);

  const harborLantern = createKiriLantern(palette, 1.06);
  harborLantern.position.set(3.16, 3.48, 0.14);
  root.add(harborLantern);
  animatedBeacons.push(harborLantern);

  // Pier-head brass harbor fog-bell suspended beneath a compact bracket
  const fogBell = makeKiriMesh(
    new THREE.CylinderGeometry(0.08, 0.16, 0.24, 12),
    palette.concreteLight,
    palette,
    { noEdges: true },
  );
  fogBell.position.set(2.58, 2.65, 0.34);
  root.add(fogBell);

  const pierBanner = createKiriBanner(palette, 0.46, 1.48, 'Harbor_Pier_Banner');
  pierBanner.position.set(-3.4, 2.38, -1.52);
  root.add(pierBanner);

  const bannerPole = makeKiriMesh(
    new THREE.CylinderGeometry(0.04, 0.052, 2.35, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  bannerPole.position.set(-3.4, 2.22, -1.62);
  root.add(bannerPole);

  // Stacked harbor fish crates with corner trim + coopered cargo barrels with forged iron hoops
  for (const [cx, cy, cz, s] of [
    [-2.42, 1.34, -0.95, 0.66],
    [-1.66, 1.3, -1.06, 0.56],
    [-2.36, 1.92, -0.92, 0.5],
  ]) {
    const crate = createBeveledKiriBlockMesh(
      s,
      s * 0.85,
      s,
      palette.woodTimber,
      palette,
      { bevel: 0.025, subtleEdges: true },
    );
    crate.position.set(cx, cy, cz);
    root.add(crate);

    const strap = createBeveledKiriBlockMesh(
      s + 0.03,
      0.07,
      s + 0.03,
      palette.steelDark,
      palette,
      { bevel: 0.008, noEdges: true },
    );
    strap.position.set(cx, cy, cz);
    root.add(strap);
  }

  for (const [bx, bz, h, r] of [
    [-0.96, -1.18, 0.74, 0.27],
    [-0.36, -1.24, 0.64, 0.23],
  ] as const) {
    const barrel = createBeveledKiriDrumMesh(r, r * 0.9, h, palette.woodTimber, palette, {
      radialSegs: 14,
      bevel: 0.024,
      subtleEdges: true,
    });
    barrel.position.set(bx, 1.04 + h * 0.5, bz);
    root.add(barrel);

    for (const oy of [-h * 0.26, h * 0.26]) {
      const hoop = makeKiriMesh(
        new THREE.TorusGeometry(r + 0.012, 0.018, 6, 16),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(bx, 1.04 + h * 0.5 + oy, bz);
      root.add(hoop);
    }
  }

  // Coastal karst corner boulder & swaying Kirigakure canal reed tussocks along the quiet bank
  const shoreRock = buildAAARock({
    rx: 0.72,
    ry: 0.48,
    rz: 0.64,
    style: 'karst',
    seed: 29,
    withMossCap: true,
    mossSpecies: 'kiriPine',
  });
  shoreRock.position.set(-3.36, 0.24, 1.28);
  root.add(shoreRock);

  for (const [rx, rz, sc, seed] of [
    [-2.75, 1.48, 0.96, 17],
    [-3.52, 0.58, 0.85, 43],
    [3.38, -1.22, 0.92, 61],
  ] as const) {
    const reeds = buildAAACanalReedTussock(sc, seed);
    reeds.position.set(rx, 0.14, rz);
    root.add(reeds);
  }

  // Detailed Moored Kirigakure Shinobi Skiff Boat with gunwale rails, bench thwarts, arched bamboo canopy ribs & bow lantern
  const boat = new THREE.Group();
  boat.name = 'Moored_Shinobi_Skiff';
  boat.position.set(0.32, 0.26, 1.18);
  boat.rotation.y = 0.08;

  const hull = createBeveledKiriBlockMesh(
    2.68,
    0.42,
    1.02,
    palette.woodTimber,
    palette,
    { bevel: 0.032, subtleEdges: true },
  );
  hull.position.y = 0.21;
  boat.add(hull);

  // Dark recessed deck interior well + 3 transverse timber seating thwart planks
  const deckWell = makeKiriMesh(
    new THREE.BoxGeometry(2.38, 0.06, 0.78),
    palette.concreteDark,
    palette,
    { noEdges: true },
  );
  deckWell.position.y = 0.4;
  boat.add(deckWell);

  for (const tx of [-0.88, 0.0, 0.86]) {
    const thwart = createBeveledKiriBlockMesh(0.24, 0.06, 0.86, palette.woodTimber, palette, {
      bevel: 0.01,
      noEdges: true,
    });
    thwart.position.set(tx, 0.44, 0);
    boat.add(thwart);
  }

  for (const sx of [-1, 1]) {
    const prow = makeKiriMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.56, -0.41),
          new THREE.Vector2(0.48, -0.15),
          new THREE.Vector2(0.28, 0.16),
          new THREE.Vector2(0, 0.41),
        ],
        4,
      ),
      palette.woodTimber,
      palette,
      { subtleEdges: true },
    );
    prow.rotation.z = -sx * Math.PI * 0.5;
    prow.rotation.x = Math.PI * 0.25;
    prow.position.set(sx * 1.66, 0.28, 0);
    boat.add(prow);
  }

  // Arched teal woven-cloth rain canopy + exposed structural bamboo arch ribs
  const canopy = makeKiriMesh(
    new THREE.CylinderGeometry(0.52, 0.52, 1.18, 18, 1, false, 0, Math.PI),
    palette.norenTeal,
    palette,
    { subtleEdges: true },
  );
  canopy.rotation.z = Math.PI / 2;
  canopy.position.set(-0.22, 0.54, 0);
  boat.add(canopy);

  for (const rx of [-0.78, -0.22, 0.34]) {
    const rib = makeKiriMesh(
      new THREE.TorusGeometry(0.535, 0.024, 6, 16, Math.PI),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    rib.rotation.y = Math.PI / 2;
    rib.position.set(rx, 0.54, 0);
    boat.add(rib);
  }

  // Wooden sculling oar with flat paddle blade resting along the gunwale + bow fog-lantern
  const oar = makeKiriMesh(
    new THREE.CylinderGeometry(0.025, 0.032, 2.28, 8),
    palette.concreteLight,
    palette,
    { noEdges: true },
  );
  oar.rotation.z = Math.PI / 2 - 0.08;
  oar.position.set(0.48, 0.48, 0.44);
  boat.add(oar);

  const blade = createBeveledKiriBlockMesh(0.56, 0.04, 0.18, palette.woodTimber, palette, {
    bevel: 0.008,
    noEdges: true,
  });
  blade.position.set(-0.62, 0.39, 0.44);
  blade.rotation.z = -0.08;
  boat.add(blade);

  const bowLamp = createKiriLantern(palette, 0.54);
  bowLamp.position.set(1.64, 0.68, 0);
  boat.add(bowLamp);

  root.add(boat);
  addExplode(explodeLayers, boat, 1.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

let cachedSoftMistBankMat: THREE.MeshStandardMaterial | null = null;

function getSoftMistBankMaterial(): THREE.MeshStandardMaterial {
  if (cachedSoftMistBankMat) return cachedSoftMistBankMat;
  let tex: THREE.CanvasTexture | null = null;
  if (typeof document !== 'undefined') {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, size, size);
      const puff = (cx: number, cy: number, r: number, a: number) => {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(222, 236, 242, ${a})`);
        g.addColorStop(0.5, `rgba(206, 224, 232, ${a * 0.45})`);
        g.addColorStop(1, 'rgba(196, 218, 228, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
      };
      puff(64, 64, 58, 0.85);
      puff(44, 54, 38, 0.52);
      puff(84, 70, 38, 0.5);
    }
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
  }
  cachedSoftMistBankMat = new THREE.MeshStandardMaterial({
    color: 0xd6e6ec,
    map: tex ?? undefined,
    roughness: 1.0,
    metalness: 0.0,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return cachedSoftMistBankMat;
}

/**
 * 19. Rolling Kirigakure Mist Bank (2x2 cells = 8m x 8m, H ~3.6m)
 * Low-lying silky translucent silver-teal anime fog veils, mossy coastal karst rocks & twisted pine!
 */
function buildDenseMistBank(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Rolling_Mist_Bank';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const mistMat = getSoftMistBankMaterial();

  // Layered feathered horizontal mist veils hugging the ground & crags (zero solid opaque blobs!)
  const veilSpecs: Array<[number, number, number, number, number, number]> = [
    [0.0, 0.34, 0.4, 8.6, 7.2, 0.15],
    [-0.75, 0.82, 0.85, 6.4, 5.4, -0.45],
    [0.95, 1.32, -0.45, 5.2, 4.4, 0.72],
  ];
  for (let i = 0; i < veilSpecs.length; i++) {
    const [vx, vy, vz, vw, vd, rot] = veilSpecs[i];
    const veilGeo = new THREE.PlaneGeometry(vw, vd);
    veilGeo.rotateX(-Math.PI * 0.5);
    const veil = makeKiriMesh(veilGeo, mistMat, palette, {
      noEdges: true,
      castShadow: false,
      receiveShadow: false,
    });
    veil.position.set(vx, vy, vz);
    veil.rotation.y = rot;
    root.add(veil);
    if (i > 0) addExplode(explodeLayers, veil, 1.2 + i * 0.4);
  }

  // Two dark mossy coastal karst rocks poking up through the swirling mist + leaning pine
  for (const [rx, rz, rad, h, seed] of [
    [-1.65, 1.05, 0.95, 1.95, 31],
    [1.65, -0.85, 0.85, 1.6, 47],
  ]) {
    const rock = createKarstPeakMesh(palette, {
      baseRadius: rad,
      topRadius: rad * 0.45,
      height: h,
      radialSegs: 16,
      heightSegs: 8,
      seed,
    });
    rock.position.set(rx, 0, rz);
    root.add(rock);
  }

  const pine = createMistyPine(palette, 0.72, true);
  pine.position.set(-1.55, 1.82, 1.0);
  pine.rotation.z = 0.12;
  root.add(pine);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 20. Canal-Stilt Fisherman's House (1x1 cell = 4m x 4m, H ~6.2m)
 * Land of Water stilt home perched on braced cedar pilings over rippled canal water
 * with elevated veranda, wooden landing stairs, banded cylindrical house, indigo dome & moss planter!
 */
function buildStiltCanalHouse(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Canal_Stilt_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const water = makeKiriMesh(
    new THREE.BoxGeometry(3.92, 0.22, 3.92),
    palette.canalWater,
    palette,
    { name: 'Stilt_Canal_Water', noEdges: true },
  );
  water.position.y = 0.11;
  root.add(water);

  // Sturdy timber pilings + diagonal cross-bracing supporting the elevated veranda deck
  for (const sx of [-1.42, 1.42]) {
    for (const sz of [-1.42, 1.42]) {
      const stilt = createBeveledKiriDrumMesh(
        0.11,
        0.14,
        1.82,
        palette.woodTimber,
        palette,
        { radialSegs: 12, bevel: 0.02, subtleEdges: true },
      );
      stilt.position.set(sx, 0.91, sz);
      root.add(stilt);
    }
    const brace = makeKiriMesh(
      new THREE.BoxGeometry(0.09, 2.2, 0.09),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    brace.position.set(sx, 0.95, 0);
    brace.rotation.x = 0.72;
    root.add(brace);
  }

  const deck = createBeveledKiriBlockMesh(
    3.56,
    0.2,
    3.56,
    palette.woodTimber,
    palette,
    { bevel: 0.032, name: 'Stilt_Veranda_Deck', subtleEdges: true },
  );
  deck.position.y = 1.82;
  root.add(deck);

  // Front wooden access stair descending toward canal bank with grounded landing pad, twin stringers & handrails
  const stairLanding = createBeveledKiriBlockMesh(
    1.26,
    0.26,
    0.58,
    palette.stonePath,
    palette,
    { bevel: 0.03, name: 'Stair_Canal_Landing', subtleEdges: true },
  );
  stairLanding.position.set(0, 0.13, 2.02);
  root.add(stairLanding);

  // Twin angled cedar stair stringers & handrail posts connecting ground landing cleanly into veranda deck
  const stringerDy = 1.62;
  const stringerDz = 0.64;
  const stringerLen = Math.hypot(stringerDy, stringerDz);
  const stringerTiltX = -Math.atan2(stringerDz, stringerDy);
  for (const sx of [-0.46, 0.46]) {
    const stringer = createBeveledKiriBlockMesh(
      0.11,
      stringerLen,
      0.18,
      palette.woodTimber,
      palette,
      { bevel: 0.016, subtleEdges: true },
    );
    stringer.position.set(sx, 0.22 + stringerDy * 0.5, 2.02 - stringerDz * 0.5);
    stringer.rotation.x = stringerTiltX;
    root.add(stringer);

    const footPost = createBeveledKiriBlockMesh(
      0.09,
      0.92,
      0.09,
      palette.woodTimber,
      palette,
      { bevel: 0.014, subtleEdges: true },
    );
    footPost.position.set(sx, 0.26 + 0.46, 2.04);
    root.add(footPost);

    const stairRail = createBeveledKiriBlockMesh(
      0.065,
      stringerLen * 0.92,
      0.065,
      palette.steelDark,
      palette,
      { bevel: 0.01, noEdges: true },
    );
    stairRail.position.set(sx, 1.02 + stringerDy * 0.42, 2.0 - stringerDz * 0.45);
    stairRail.rotation.x = stringerTiltX;
    root.add(stairRail);
  }

  for (let i = 0; i < 4; i++) {
    const step = createBeveledKiriBlockMesh(
      1.02,
      0.12,
      0.28,
      palette.woodTimber,
      palette,
      { bevel: 0.02, subtleEdges: true },
    );
    step.position.set(0, 0.48 + i * 0.34, 1.88 - i * 0.16);
    root.add(step);
  }

  for (const sx of [-1, 1]) {
    const sideRail = createKiriStraightRailing(palette, 3.2, 0.65, 3);
    sideRail.rotation.y = Math.PI / 2;
    sideRail.position.set(sx * 1.66, 1.92, 0);
    root.add(sideRail);

    const frontRail = createKiriStraightRailing(palette, 1.05, 0.65, 2);
    frontRail.position.set(sx * 1.12, 1.92, 1.66);
    root.add(frontRail);
  }

  // Elevated banded-stone cylindrical fisherman cottage body
  const cabinGroup = new THREE.Group();
  cabinGroup.name = 'Stilt_House_Cabin';

  const drum = createBeveledKiriDrumMesh(
    1.36,
    1.44,
    2.45,
    palette.concreteLight,
    palette,
    { radialSegs: 26, bevel: 0.05, name: 'Stilt_Cottage_Drum' },
  );
  drum.position.set(0, 1.92 + 1.225, -0.18);
  cabinGroup.add(drum);

  const drumBands = new THREE.Group();
  drumBands.position.set(0, 0, -0.18);
  addKiriHorizontalBands(drumBands, palette, 1.4, 2.55, 4.05, 1.2, 26);
  cabinGroup.add(drumBands);

  const winBelt = makeKiriMesh(
    new THREE.CylinderGeometry(1.42, 1.43, 0.92, 26, 1, true),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  winBelt.position.set(0, 3.32, -0.18);
  cabinGroup.add(winBelt);

  const door = createArchedTunnelPortal(palette, 0.86, 1.54, 0.38, 'Stilt_House_Door', {
    withCanopy: true,
  });
  door.position.set(0, 1.9, 1.18);
  cabinGroup.add(door);

  const downspout = createRainDownspout(palette, 2.55);
  downspout.position.set(-1.38, 1.88, 0.32);
  downspout.rotation.y = -1.2;
  cabinGroup.add(downspout);

  const lantern = createKiriLantern(palette, 0.65);
  lantern.position.set(0.66, 3.25, 1.42);
  cabinGroup.add(lantern);

  // Fisherman's wooden barrel & moss planter on the front veranda
  const barrel = createBeveledKiriDrumMesh(
    0.22,
    0.2,
    0.56,
    palette.woodTimber,
    palette,
    { radialSegs: 14, bevel: 0.02, subtleEdges: true },
  );
  barrel.position.set(-1.18, 2.2, 1.12);
  cabinGroup.add(barrel);

  const planter = createBeveledKiriBlockMesh(
    0.75,
    0.28,
    0.34,
    palette.concreteDark,
    palette,
    { bevel: 0.025, subtleEdges: true },
  );
  planter.position.set(1.12, 2.06, 1.15);
  cabinGroup.add(planter);

  const fern = buildAAARainforestFern(0.46, 37);
  fern.position.set(1.12, 2.18, 1.15);
  cabinGroup.add(fern);

  root.add(cabinGroup);

  // Ribbed storm-indigo dome roof with brackets & finial
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Stilt_House_Roof';
  const dome = createKiriDomeRoof(palette, 1.72, 1.62, 'indigo', {
    withFinial: true,
    withBrackets: true,
    name: 'Stilt_Indigo_Dome',
  });
  dome.position.set(0, 4.35, -0.18);
  roofGroup.add(dome);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 21. Misty Courtyard Clan Villa (2x2 cells = 8m x 8m, H ~7.8m)
 * Noble Kirigakure walled compound pairing a curved plum-pagoda main pavilion, moss-crowned
 * cylindrical tea turret, hooded garden gateway, wooden engawa veranda & tranquil pine courtyard!
 */
function buildCourtyardVilla(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Courtyard_Clan_Villa';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKiriBlockMesh(
    7.82,
    0.34,
    7.82,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  plinth.position.y = 0.17;
  root.add(plinth);

  // Rear Main Clan Residence Hall (y = 0.34 .. 4.2) + cedar veranda engawa
  const mainHall = createBeveledKiriBlockMesh(
    5.35,
    3.85,
    3.25,
    palette.concreteTower,
    palette,
    { bevel: 0.065, name: 'Villa_Main_Pavilion' },
  );
  mainHall.position.set(0.65, 0.34 + 1.925, -1.75);
  root.add(mainHall);

  const hallWin = makeKiriMesh(
    new THREE.BoxGeometry(4.45, 1.25, 3.34),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  hallWin.position.set(0.65, 2.85, -1.75);
  root.add(hallWin);

  const engawa = createBeveledKiriBlockMesh(
    5.1,
    0.28,
    1.12,
    palette.woodTimber,
    palette,
    { bevel: 0.032, subtleEdges: true },
  );
  engawa.position.set(0.65, 0.48, 0.34);
  root.add(engawa);

  // Sloped indigo rain eave sheltering the wooden engawa veranda
  const verandaEave = createBeveledKiriBlockMesh(
    5.18,
    0.12,
    1.05,
    palette.indigoRoof,
    palette,
    { bevel: 0.022, subtleEdges: true },
  );
  verandaEave.position.set(0.65, 2.38, 0.26);
  verandaEave.rotation.x = 0.22;
  root.add(verandaEave);

  // Cedar-framed translucent shoji sliding doors with crisp mullions along the engawa
  const shojiFrame = createBeveledKiriBlockMesh(
    3.85,
    1.72,
    0.16,
    palette.woodTimber,
    palette,
    { bevel: 0.025, subtleEdges: true },
  );
  shojiFrame.position.set(0.65, 1.46, -0.1);
  root.add(shojiFrame);

  const shojiGlow = makeKiriMesh(
    new THREE.BoxGeometry(3.56, 1.48, 0.1),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  shojiGlow.position.set(0.65, 1.46, -0.06);
  root.add(shojiGlow);

  for (let i = -3; i <= 3; i++) {
    const vBar = makeKiriMesh(
      new THREE.BoxGeometry(0.065, 1.54, 0.14),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    vBar.position.set(0.65 + i * 0.56, 1.46, -0.04);
    root.add(vBar);
  }
  for (const hy of [1.14, 1.46, 1.78]) {
    const hBar = makeKiriMesh(
      new THREE.BoxGeometry(3.64, 0.055, 0.14),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    hBar.position.set(0.65, hy, -0.04);
    root.add(hBar);
  }

  // Left Moss-Crowned Cylindrical Clan Tea & Watch Turret (x = -2.45, z = -0.35)
  const turretGroup = new THREE.Group();
  turretGroup.position.set(-2.45, 0, -0.35);
  root.add(turretGroup);

  const turretDrum = createBeveledKiriDrumMesh(
    1.36,
    1.48,
    4.85,
    palette.concreteLight,
    palette,
    { radialSegs: 26, bevel: 0.055, name: 'Villa_Tea_Turret' },
  );
  turretDrum.position.y = 0.34 + 2.425;
  turretGroup.add(turretDrum);

  addKiriHorizontalBands(turretGroup, palette, 1.42, 1.7, 4.7, 1.45, 26);

  const turretWin = makeKiriMesh(
    new THREE.CylinderGeometry(1.42, 1.44, 1.1, 26, 1, true),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  turretWin.position.y = 3.55;
  turretGroup.add(turretWin);

  const turretRim = createBeveledKiriDrumMesh(
    1.56,
    1.4,
    0.42,
    palette.concreteLight,
    palette,
    { radialSegs: 26, bevel: 0.035, subtleEdges: true },
  );
  turretRim.position.y = 5.34;
  turretGroup.add(turretRim);

  const turretMoss = createMossRooftopCrown(palette, 1.48, 1.48, 17);
  turretMoss.position.y = 5.45;
  turretGroup.add(turretMoss);

  // Enclosed garden courtyard walls (1.42m high with stone coping caps so courtyard stays visible!)
  const wallH = 1.42;
  const wallY = 0.34 + wallH * 0.5;
  const rightWall = createBeveledKiriBlockMesh(
    0.42,
    wallH,
    5.15,
    palette.concreteTower,
    palette,
    { bevel: 0.035, subtleEdges: true },
  );
  rightWall.position.set(3.55, wallY, 1.05);
  root.add(rightWall);

  const rightCap = createBeveledKiriBlockMesh(
    0.54,
    0.12,
    5.25,
    palette.indigoRoof,
    palette,
    { bevel: 0.022, subtleEdges: true },
  );
  rightCap.position.set(3.55, 0.34 + wallH + 0.06, 1.05);
  root.add(rightCap);

  const leftWall = createBeveledKiriBlockMesh(
    0.42,
    wallH,
    2.85,
    palette.concreteTower,
    palette,
    { bevel: 0.035, subtleEdges: true },
  );
  leftWall.position.set(-3.55, wallY, 2.25);
  root.add(leftWall);

  const leftCap = createBeveledKiriBlockMesh(
    0.54,
    0.12,
    2.95,
    palette.indigoRoof,
    palette,
    { bevel: 0.022, subtleEdges: true },
  );
  leftCap.position.set(-3.55, 0.34 + wallH + 0.06, 2.25);
  root.add(leftCap);

  for (const [fx, fw] of [
    [-2.05, 3.05],
    [2.55, 2.15],
  ]) {
    const fWall = createBeveledKiriBlockMesh(
      fw,
      wallH,
      0.42,
      palette.concreteTower,
      palette,
      { bevel: 0.035, subtleEdges: true },
    );
    fWall.position.set(fx, wallY, 3.52);
    root.add(fWall);

    const fCap = createBeveledKiriBlockMesh(
      fw + 0.1,
      0.12,
      0.54,
      palette.indigoRoof,
      palette,
      { bevel: 0.022, subtleEdges: true },
    );
    fCap.position.set(fx, 0.34 + wallH + 0.06, 3.52);
    root.add(fCap);
  }

  // Hooded arched clan estate front gateway + twin warm stone lanterns
  const gardenGate = createArchedTunnelPortal(palette, 1.55, 2.28, 0.62, 'Villa_Garden_Gate', {
    withCanopy: true,
    withSteps: true,
    withKeystone: true,
  });
  gardenGate.position.set(0.55, 0.32, 3.52);
  root.add(gardenGate);

  for (const sx of [-1, 1]) {
    const lamp = createKiriLantern(palette, 0.72);
    lamp.position.set(0.55 + sx * 1.18, 2.38, 3.75);
    root.add(lamp);
  }

  // Tranquil courtyard koi pond with stone rim, stepping stones, mossy corner boulder & pine
  const pondRim = createBeveledKiriDrumMesh(
    1.18,
    1.24,
    0.16,
    palette.concreteDark,
    palette,
    { radialSegs: 20, bevel: 0.022, subtleEdges: true },
  );
  pondRim.scale.set(1.2, 1, 0.85);
  pondRim.position.set(1.72, 0.42, 1.92);
  root.add(pondRim);

  const pondWater = makeKiriMesh(
    new THREE.CylinderGeometry(1.02, 1.02, 0.12, 16),
    palette.canalWater,
    palette,
    { noEdges: true },
  );
  pondWater.scale.set(1.18, 1, 0.82);
  pondWater.position.set(1.72, 0.48, 1.92);
  root.add(pondWater);

  const gardenMoss = createMossRooftopCrown(palette, 0.92, 0.58, 21);
  gardenMoss.position.set(-1.95, 0.34, 2.15);
  root.add(gardenMoss);

  const courtyardPine = createMistyPine(palette, 1.0, false);
  courtyardPine.position.set(-2.15, 0.62, 2.05);
  root.add(courtyardPine);

  const gardenLampPost = makeKiriMesh(
    new THREE.CylinderGeometry(0.08, 0.12, 0.78, 6),
    palette.concreteDark,
    palette,
    { noEdges: true },
  );
  gardenLampPost.position.set(2.68, 0.74, 1.25);
  root.add(gardenLampPost);

  const gardenLamp = createKiriLantern(palette, 0.78);
  gardenLamp.position.set(2.68, 1.3, 1.25);
  root.add(gardenLamp);

  // Sweeping curved plum pagoda main pavilion roof
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Villa_Main_Roof';
  const mainRoof = createCurvedKiriGableRoof(
    palette,
    5.95,
    3.95,
    1.85,
    'plum',
    'Villa_Plum_Pagoda_Roof',
  );
  mainRoof.position.set(0.65, 4.26, -1.75);
  roofGroup.add(mainRoof);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 22. Stepped Moss-Balcony Duplex (2x1 cells = 8m x 4m, H ~8.6m)
 * Multi-level urban Kirigakure residence pairing a wide twin-entry banded stone ground floor,
 * lush mid-level mossy terrace garden with steel railing, and an offset plum-domed upper loft drum!
 */
function buildTerraceDuplex(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Stepped_Moss_Duplex';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    7.78,
    0.34,
    3.78,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.17;
  root.add(pad);

  // Lower wide banded-concrete duplex block
  const lowerBlock = createBeveledKiriBlockMesh(
    7.36,
    3.38,
    3.08,
    palette.concreteTower,
    palette,
    { bevel: 0.065, name: 'Duplex_Lower_Block' },
  );
  lowerBlock.position.set(0, 0.34 + 1.69, -0.1);
  root.add(lowerBlock);

  const lowerWin = makeKiriMesh(
    new THREE.BoxGeometry(2.35, 1.08, 3.16),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  lowerWin.position.set(0, 2.38, -0.1);
  root.add(lowerWin);

  // Twin hooded arched street doorways + lanterns + rainwater downspouts
  for (const sx of [-2.15, 2.15]) {
    const door = createArchedTunnelPortal(palette, 1.05, 1.78, 0.42, 'Duplex_Entry', {
      withCanopy: true,
      withSteps: true,
    });
    door.position.set(sx, 0.32, 1.44);
    root.add(door);

    const lamp = createKiriLantern(palette, 0.68);
    lamp.position.set(sx + Math.sign(sx) * 0.85, 1.98, 1.68);
    root.add(lamp);
  }

  const downspout = createRainDownspout(palette, 3.45);
  downspout.position.set(3.68, 0.32, 1.44);
  root.add(downspout);

  // Mid-level terrace deck capping the lower story (y = 3.72)
  const terraceSlab = createBeveledKiriBlockMesh(
    7.62,
    0.2,
    3.36,
    palette.stonePath,
    palette,
    { bevel: 0.035, subtleEdges: true },
  );
  terraceSlab.position.set(0, 3.82, -0.1);
  root.add(terraceSlab);

  // Right-side upper mossy terrace garden + misty pine + steel sentinel railings
  const frontRail = createKiriStraightRailing(palette, 3.85, 0.72, 4);
  frontRail.position.set(1.78, 3.92, 1.48);
  root.add(frontRail);

  const sideRail = createKiriStraightRailing(palette, 3.05, 0.72, 3);
  sideRail.rotation.y = Math.PI / 2;
  sideRail.position.set(3.68, 3.92, -0.1);
  root.add(sideRail);

  const terraceGarden = createMossRooftopCrown(palette, 1.42, 1.05, 25);
  terraceGarden.position.set(2.05, 3.92, -0.35);
  root.add(terraceGarden);

  const terracePine = createMistyPine(palette, 0.82, false);
  terracePine.position.set(2.55, 4.35, -0.65);
  root.add(terracePine);

  // Offset Upper Left Stepped Kirigakure Apartment Volume + Exterior Steel Stairway + Curved Indigo Roof!
  const upperGroup = new THREE.Group();
  upperGroup.name = 'Duplex_Upper_Loft';

  const loftHall = createBeveledKiriBlockMesh(
    3.65,
    3.25,
    3.15,
    palette.concreteLight,
    palette,
    { bevel: 0.055, name: 'Duplex_Loft_Block' },
  );
  loftHall.position.set(-1.82, 3.92 + 1.625, -0.14);
  upperGroup.add(loftHall);

  const loftWin = makeKiriMesh(
    new THREE.BoxGeometry(2.95, 1.24, 3.24),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  loftWin.position.set(-1.82, 5.75, -0.14);
  upperGroup.add(loftWin);

  const loftDoor = createArchedTunnelPortal(palette, 0.88, 1.58, 0.36, 'Loft_Terrace_Door', {
    withCanopy: true,
  });
  loftDoor.rotation.y = Math.PI / 2;
  loftDoor.position.set(0.02, 3.92, 0.25);
  upperGroup.add(loftDoor);

  // Exterior steel flight of stairs connecting ground terrace up to upper balcony walkway!
  for (let s = 0; s < 7; s++) {
    const tread = createBeveledKiriBlockMesh(0.76, 0.1, 0.34, palette.steelDark, palette, {
      bevel: 0.015,
      noEdges: true,
    });
    tread.position.set(3.98, 0.52 + s * 0.52, 1.48 - s * 0.36);
    upperGroup.add(tread);
  }
  const stairStringer = createBeveledKiriBlockMesh(0.14, 0.26, 3.85, palette.steelTrim, palette, {
    bevel: 0.015,
    noEdges: true,
  });
  stairStringer.position.set(4.32, 2.05, 0.42);
  stairStringer.rotation.x = 0.88;
  upperGroup.add(stairStringer);

  const loftRoof = createCurvedKiriGableRoof(palette, 4.35, 3.85, 1.68, 'indigo', 'Duplex_Indigo_Roof');
  loftRoof.position.set(-1.82, 7.18, -0.14);
  upperGroup.add(loftRoof);

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 2.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 23. Mist-Herb Apothecary & Clinic (1x1 cell = 4m x 4m, H ~7.0m)
 * Atmospheric Kirigakure herbalist & antidote shop with glowing bottled-elixir display bay,
 * teal noren drapes, cascading medicinal herb rooftop garden + miniature glass herb cloche & signboard!
 */
function buildApothecaryShop(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Mist_Herb_Apothecary';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    3.84,
    0.32,
    3.84,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.16;
  root.add(pad);

  // Cylindrical stone apothecary core recessed cleanly behind a proud timber-framed shop bay
  const drumGroup = new THREE.Group();
  drumGroup.position.set(0, 0, -0.34);
  root.add(drumGroup);

  const body = createBeveledKiriDrumMesh(
    1.44,
    1.52,
    3.68,
    palette.concreteTower,
    palette,
    { radialSegs: 26, bevel: 0.055, name: 'Apothecary_Stone_Drum' },
  );
  body.position.y = 0.32 + 1.84;
  drumGroup.add(body);

  addKiriHorizontalBands(drumGroup, palette, 1.48, 1.5, 3.6, 1.25, 26);

  // Projecting rectangular apothecary shopfront bay (front face at z = +1.52, well clear of drum!)
  const frontBay = createBeveledKiriBlockMesh(
    2.96,
    3.16,
    1.36,
    palette.concreteLight,
    palette,
    { bevel: 0.055, subtleEdges: true },
  );
  frontBay.position.set(0, 0.32 + 1.58, 0.84);
  root.add(frontBay);

  // Glowing timber-framed apothecary window with cross-mullions & shelves of emerald elixir jars!
  const winFrame = createBeveledKiriBlockMesh(
    1.42,
    1.32,
    0.18,
    palette.woodTimber,
    palette,
    { bevel: 0.024, subtleEdges: true },
  );
  winFrame.position.set(-0.62, 1.58, 1.52);
  root.add(winFrame);

  const winGlow = makeKiriMesh(
    new THREE.BoxGeometry(1.22, 1.1, 0.1),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  winGlow.position.set(-0.62, 1.58, 1.57);
  root.add(winGlow);

  for (const mx of [-0.62]) {
    const mullionV = makeKiriMesh(
      new THREE.BoxGeometry(0.055, 1.16, 0.12),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    mullionV.position.set(mx, 1.58, 1.6);
    root.add(mullionV);
  }
  const mullionH = makeKiriMesh(
    new THREE.BoxGeometry(1.28, 0.055, 0.14),
    palette.woodTimber,
    palette,
    { noEdges: true },
  );
  mullionH.position.set(-0.62, 1.56, 1.61);
  root.add(mullionH);

  // Miniature medicinal herb jars standing on twin showcase shelves
  for (let i = 0; i < 4; i++) {
    const jar = createBeveledKiriDrumMesh(
      0.068,
      0.082,
      0.22,
      i % 2 === 0 ? palette.norenTeal : palette.mossLight,
      palette,
      { radialSegs: 12, bevel: 0.012, noEdges: true },
    );
    jar.position.set(-1.02 + i * 0.27, 1.24, 1.64);
    root.add(jar);
  }

  // Right arched clinic entry + teal noren drapes + sloped rain awning + lanterns
  const door = createArchedTunnelPortal(palette, 0.96, 1.78, 0.36, 'Apothecary_Door');
  door.position.set(0.78, 0.32, 1.5);
  root.add(door);

  const awning = createBeveledKiriBlockMesh(
    3.26,
    0.14,
    0.86,
    palette.norenTeal,
    palette,
    { bevel: 0.022, subtleEdges: true },
  );
  awning.position.set(0, 2.72, 1.66);
  awning.rotation.x = 0.24;
  root.add(awning);

  for (let i = 0; i < 2; i++) {
    const noren = createBeveledKiriBlockMesh(
      0.46,
      0.52,
      0.05,
      palette.norenTeal,
      palette,
      { bevel: 0.01, subtleEdges: true },
    );
    noren.position.set(0.54 + i * 0.5, 2.3, 1.9);
    root.add(noren);
  }

  for (const sx of [-1.42, 1.42]) {
    const lamp = createKiriLantern(palette, 0.72);
    lamp.position.set(sx, 2.32, 1.94);
    root.add(lamp);
  }

  const downspout = createRainDownspout(palette, 3.6);
  downspout.position.set(-1.48, 0.3, 1.46);
  root.add(downspout);

  // Rooftop Medicinal Herb & Moss Greenhouse Garden + Proud Unobstructed Apothecary Signboard
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Apothecary_Herb_Roof';

  const planterRim = createBeveledKiriDrumMesh(
    1.62,
    1.48,
    0.48,
    palette.concreteLight,
    palette,
    { radialSegs: 26, bevel: 0.04, subtleEdges: true },
  );
  planterRim.position.set(0, 4.14, -0.34);
  roofGroup.add(planterRim);

  const herbMoss = createMossRooftopCrown(palette, 1.56, 1.54, 33);
  herbMoss.position.set(0, 4.28, -0.34);
  roofGroup.add(herbMoss);

  // Miniature ribbed steel greenhouse cloche dome rising from the rooftop herb garden
  const cloche = createKiriDomeRoof(palette, 0.84, 0.82, 'indigo', { withFinial: true });
  cloche.position.set(0, 5.42, -0.34);
  roofGroup.add(cloche);

  // Twin steel sign bracket arms supporting the apothecary signboard cleanly forward at z = 1.62
  for (const bx of [-0.88, 0.88]) {
    const bracket = createBeveledKiriBlockMesh(
      0.08,
      0.08,
      0.65,
      palette.steelDark,
      palette,
      { bevel: 0.012, noEdges: true },
    );
    bracket.position.set(bx, 3.72, 1.32);
    roofGroup.add(bracket);
  }

  const sign = createKiriSignboard(
    palette,
    palette.signApothecary,
    2.36,
    0.92,
    'Apothecary_Signboard',
  );
  sign.position.set(0, 3.78, 1.66);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.9);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 24. Water-Style Scroll & Archive Shop (2x1 cells = 8m x 4m, H ~7.6m)
 * Two-story Kirigakure jutsu scroll emporium combining an indigo-domed reading tower with steel
 * catwalk balcony, curved indigo pagoda main bookshop, rolled-scroll display case & scroll sign!
 */
function buildScrollBookshop(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Water_Scroll_Bookshop';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKiriBlockMesh(
    7.8,
    0.34,
    3.8,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  pad.position.y = 0.17;
  root.add(pad);

  // Left Cylindrical Reading & Archive Tower (x = -2.15)
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-2.15, 0, -0.05);
  root.add(towerGroup);

  const towerDrum = createBeveledKiriDrumMesh(
    1.52,
    1.62,
    5.15,
    palette.concreteTower,
    palette,
    { radialSegs: 26, bevel: 0.055, name: 'Scroll_Archive_Drum' },
  );
  towerDrum.position.y = 0.34 + 2.575;
  towerGroup.add(towerDrum);

  addKiriHorizontalBands(towerGroup, palette, 1.56, 1.6, 5.0, 1.45, 26);

  for (const wy of [2.15, 4.35]) {
    const win = makeKiriMesh(
      new THREE.CylinderGeometry(1.58, 1.6, 1.05, 26, 1, true),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    win.position.y = wy;
    towerGroup.add(win);
  }

  const catwalk = createCircularCatwalkRing(palette, 1.54, 24);
  catwalk.position.y = 3.25;
  towerGroup.add(catwalk);

  // Right Two-Story Scroll Emporium Hall (x = 1.25)
  const shopHall = createBeveledKiriBlockMesh(
    4.58,
    4.45,
    3.16,
    palette.concreteLight,
    palette,
    { bevel: 0.065, name: 'Scroll_Bookshop_Hall' },
  );
  shopHall.position.set(1.25, 0.34 + 2.225, -0.1);
  root.add(shopHall);

  const upperWin = makeKiriMesh(
    new THREE.BoxGeometry(3.75, 1.08, 3.24),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  upperWin.position.set(1.25, 3.65, -0.1);
  root.add(upperWin);

  const shopDoor = createArchedTunnelPortal(palette, 1.25, 2.08, 0.42, 'Scroll_Shop_Entry', {
    withCanopy: true,
    withSteps: true,
  });
  shopDoor.position.set(0.25, 0.32, 1.48);
  root.add(shopDoor);

  // Illuminated Scroll Display Showcase Window packed with rolled shinobi scrolls!
  const caseFrame = createBeveledKiriBlockMesh(
    1.92,
    1.42,
    0.18,
    palette.woodTimber,
    palette,
    { bevel: 0.025, subtleEdges: true },
  );
  caseFrame.position.set(2.25, 1.62, 1.48);
  root.add(caseFrame);

  const caseGlow = makeKiriMesh(
    new THREE.BoxGeometry(1.7, 1.18, 0.1),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  caseGlow.position.set(2.25, 1.62, 1.53);
  root.add(caseGlow);

  // Rolled scrolls arrayed neatly on twin showcase shelves
  const scrollMats = [palette.indigoRoof, palette.plumRoof, palette.norenTeal];
  for (let row = 0; row < 2; row++) {
    const shelf = createBeveledKiriBlockMesh(
      1.66,
      0.06,
      0.18,
      palette.woodTimber,
      palette,
      { bevel: 0.012, noEdges: true },
    );
    shelf.position.set(2.25, 1.28 + row * 0.48, 1.56);
    root.add(shelf);

    for (let col = 0; col < 4; col++) {
      const scroll = createBeveledKiriDrumMesh(
        0.06,
        0.06,
        0.34,
        scrollMats[(row + col) % scrollMats.length],
        palette,
        { radialSegs: 12, bevel: 0.012, noEdges: true },
      );
      scroll.rotation.z = Math.PI / 2;
      scroll.position.set(1.68 + col * 0.38, 1.38 + row * 0.48, 1.58);
      root.add(scroll);
    }
  }

  for (const bx of [-3.65, 3.62]) {
    const banner = createKiriBanner(palette, 0.56, 2.0, 'Scroll_Shop_Banner');
    banner.position.set(bx, 2.7, 1.62);
    root.add(banner);
  }

  // Roof Assembly: Storm-Indigo Archive Tower Dome + Curved Indigo Pagoda Shop Roof + Signboard
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Scroll_Shop_Roof';

  const towerDome = createKiriDomeRoof(palette, 1.84, 1.92, 'indigo', {
    withFinial: true,
    withBrackets: true,
  });
  towerDome.position.set(-2.15, 5.46, -0.05);
  roofGroup.add(towerDome);

  const hallRoof = createCurvedKiriGableRoof(
    palette,
    5.05,
    3.68,
    1.55,
    'indigo',
    'Scroll_Shop_Pagoda_Roof',
  );
  hallRoof.position.set(1.25, 4.86, -0.1);
  roofGroup.add(hallRoof);

  const sign = createKiriSignboard(palette, palette.signScroll, 2.48, 0.92, 'Scroll_Signboard');
  sign.position.set(1.25, 4.92, 1.88);
  roofGroup.add(sign);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.1);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 25. Covered Mist Bazaar Arcade (2x1 cells = 8m x 4m, H ~6.8m)
 * Rain-sheltered Kirigakure commercial street gallery with twin banded-stone shop bays flanking
 * a vaulted pedestrian passage, glowing display counters, noren drapes, curved plum roof & signs!
 */
function buildMerchantArcade(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Covered_Mist_Arcade';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const slab = createBeveledKiriBlockMesh(
    7.88,
    0.32,
    3.88,
    palette.stonePath,
    palette,
    { bevel: 0.04, subtleEdges: true },
  );
  slab.position.y = 0.16;
  root.add(slab);

  // Central sheltered wooden boardwalk runner with recessed transverse deck slats
  const runner = createBeveledKiriBlockMesh(
    2.58,
    0.08,
    3.84,
    palette.woodTimber,
    palette,
    { bevel: 0.018, subtleEdges: true },
  );
  runner.position.y = 0.34;
  root.add(runner);

  // Twin symmetrical merchant storefront bays flanking the 2.6m central rain-covered passage
  for (const sx of [-1, 1]) {
    const bay = new THREE.Group();
    bay.position.set(sx * 2.58, 0, 0);
    root.add(bay);

    // Molded granite dado plinth & beveled stone shop hall
    const dado = createBeveledKiriBlockMesh(
      2.52,
      0.56,
      3.34,
      palette.concreteDark,
      palette,
      { bevel: 0.035, subtleEdges: true },
    );
    dado.position.y = 0.32 + 0.28;
    bay.add(dado);

    const hall = createBeveledKiriBlockMesh(
      2.42,
      3.92,
      3.24,
      palette.concreteTower,
      palette,
      { bevel: 0.06, name: 'Arcade_Shop_Bay' },
    );
    hall.position.y = 0.32 + 1.96;
    bay.add(hall);

    // Horizontal Kirigakure banded masonry belt & upper bevel-framed clerestory window band
    const belt = createBeveledKiriBlockMesh(2.5, 0.14, 3.32, palette.concreteLight, palette, {
      bevel: 0.018,
      noEdges: true,
    });
    belt.position.y = 2.66;
    bay.add(belt);

    const upperWin = createBeveledKiriBlockMesh(1.94, 0.92, 3.3, palette.windowGrid, palette, {
      bevel: 0.016,
      noEdges: true,
    });
    upperWin.position.y = 3.28;
    bay.add(upperWin);

    // Architectural window sill & lintel framing the upper band front & back
    for (const wz of [-1.64, 1.64]) {
      for (const wy of [2.8, 3.76]) {
        const sill = createBeveledKiriBlockMesh(2.04, 0.08, 0.12, palette.steelDark, palette, {
          bevel: 0.012,
          noEdges: true,
        });
        sill.position.set(0, wy, wz);
        bay.add(sill);
      }
    }

    // Exterior corner copper/steel rain downspout
    const downspout = createRainDownspout(palette, 3.85);
    downspout.position.set(sx * 1.24, 0.32, 1.56);
    bay.add(downspout);

    // Timber-framed warm glowing front storefront window with beveled cross-mullions, sloped rain awning & goods counter
    const shopFrame = createBeveledKiriBlockMesh(
      1.96,
      1.38,
      0.16,
      palette.woodTimber,
      palette,
      { bevel: 0.024, subtleEdges: true },
    );
    shopFrame.position.set(0, 1.54, 1.6);
    bay.add(shopFrame);

    const shopGlow = createBeveledKiriBlockMesh(1.74, 1.16, 0.1, palette.lanternGlow, palette, {
      bevel: 0.012,
      noEdges: true,
    });
    shopGlow.position.set(0, 1.54, 1.65);
    bay.add(shopGlow);

    for (const mx of [-0.42, 0.42]) {
      const bar = createBeveledKiriBlockMesh(0.06, 1.18, 0.12, palette.woodTimber, palette, {
        bevel: 0.01,
        noEdges: true,
      });
      bar.position.set(mx, 1.54, 1.68);
      bay.add(bar);
    }

    const transBar = createBeveledKiriBlockMesh(1.78, 0.06, 0.12, palette.woodTimber, palette, {
      bevel: 0.01,
      noEdges: true,
    });
    transBar.position.set(0, 1.58, 1.68);
    bay.add(transBar);

    // Sloped indigo timber rain-eave awning sheltering the storefront counter
    const eave = createBeveledKiriBlockMesh(2.14, 0.1, 0.62, palette.indigoRoof, palette, {
      bevel: 0.018,
      subtleEdges: true,
    });
    eave.position.set(0, 2.38, 1.82);
    eave.rotation.x = 0.24;
    bay.add(eave);

    const counter = createBeveledKiriBlockMesh(
      2.02,
      0.14,
      0.52,
      palette.woodTimber,
      palette,
      { bevel: 0.022, subtleEdges: true },
    );
    counter.position.set(0, 0.96, 1.76);
    bay.add(counter);

    // Counter support corbels & displayed market wares (glazed ceramic tea jars & folded textile bolts)
    for (const cx of [-0.72, 0.72]) {
      const corbel = createBeveledKiriBlockMesh(0.1, 0.34, 0.36, palette.woodTimber, palette, {
        bevel: 0.012,
        noEdges: true,
      });
      corbel.position.set(cx, 0.74, 1.72);
      bay.add(corbel);
    }

    for (let j = 0; j < 2; j++) {
      const jar = createBeveledKiriDrumMesh(0.08, 0.11, 0.24, j === 0 ? palette.norenTeal : palette.plumRoof, palette, {
        radialSegs: 12,
        bevel: 0.018,
        noEdges: true,
      });
      jar.position.set(-0.56 + j * 0.26, 1.15, 1.78);
      bay.add(jar);
    }

    const goodsBox = createBeveledKiriBlockMesh(0.56, 0.18, 0.32, palette.concreteLight, palette, {
      bevel: 0.018,
      subtleEdges: true,
    });
    goodsBox.position.set(0.42, 1.12, 1.78);
    bay.add(goodsBox);

    for (let i = 0; i < 3; i++) {
      const noren = createBeveledKiriBlockMesh(
        0.5,
        0.52,
        0.05,
        sx < 0 ? palette.norenTeal : palette.indigoRoof,
        palette,
        { bevel: 0.01, subtleEdges: true },
      );
      noren.position.set(-0.56 + i * 0.56, 2.02, 1.74);
      bay.add(noren);
    }

    // Timber-framed inner passage shopfront doorway with sliding shoji bar & hanging noren facing central walkway
    const innerFrame = createBeveledKiriBlockMesh(0.18, 1.84, 1.66, palette.woodTimber, palette, {
      bevel: 0.02,
      subtleEdges: true,
    });
    innerFrame.position.set(-sx * 1.21, 1.26, 0);
    bay.add(innerFrame);

    const innerGlow = createBeveledKiriBlockMesh(0.12, 1.66, 1.46, palette.lanternGlow, palette, {
      bevel: 0.01,
      noEdges: true,
    });
    innerGlow.position.set(-sx * 1.23, 1.26, 0);
    bay.add(innerGlow);

    // Coopered cargo barrel with forged iron hoops flanking the central passage entrance
    const barrel = createBeveledKiriDrumMesh(
      0.22,
      0.2,
      0.56,
      palette.woodTimber,
      palette,
      { radialSegs: 14, bevel: 0.02, subtleEdges: true },
    );
    barrel.position.set(-sx * 0.92, 0.6, 1.74);
    bay.add(barrel);

    for (const hy of [0.46, 0.74]) {
      const hoop = makeKiriMesh(new THREE.TorusGeometry(0.215, 0.016, 6, 14), palette.steelDark, palette, {
        noEdges: true,
      });
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(-sx * 0.92, hy, 1.74);
      bay.add(hoop);
    }

    // Bracketed hanging oil-paper lantern anchored cleanly to the passage corner wall
    const lantBracket = createBeveledKiriBlockMesh(0.26, 0.07, 0.24, palette.steelDark, palette, {
      bevel: 0.01,
      noEdges: true,
    });
    lantBracket.position.set(-sx * 1.12, 3.3, 1.64);
    bay.add(lantBracket);

    const lantern = createKiriLantern(palette, 0.78);
    lantern.position.set(-sx * 1.12, 3.05, 1.68);
    bay.add(lantern);
  }

  // Carved stone archway lintel + timber ceiling tie-beams spanning across central arcade passage
  for (const sz of [-1, 1]) {
    const beam = createBeveledKiriBlockMesh(
      2.95,
      0.65,
      0.42,
      palette.concreteLight,
      palette,
      { bevel: 0.035, subtleEdges: true },
    );
    beam.position.set(0, 3.9, sz * 1.42);
    root.add(beam);

    const keystone = createBeveledKiriBlockMesh(0.46, 0.76, 0.48, palette.concreteDark, palette, {
      bevel: 0.025,
      subtleEdges: true,
    });
    keystone.position.set(0, 3.92, sz * 1.44);
    root.add(keystone);
  }

  // Central hanging passage lantern suspended from an overhead timber cross-beam
  const midBeam = createBeveledKiriBlockMesh(2.92, 0.16, 0.18, palette.woodTimber, palette, {
    bevel: 0.018,
    subtleEdges: true,
  });
  midBeam.position.set(0, 3.96, 0);
  root.add(midBeam);

  const midLantern = createKiriLantern(palette, 0.84);
  midLantern.position.set(0, 3.6, 0);
  root.add(midLantern);

  // Continuous Sweeping Curved Plum Pagoda Arcade Roof + Mullioned Clerestory Glow Ridge + Bracketed Twin Signboards
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Arcade_Pagoda_Roof';

  const mainRoof = createCurvedKiriGableRoof(
    palette,
    8.0,
    3.92,
    1.85,
    'plum',
    'Arcade_Plum_Roof',
  );
  mainRoof.position.y = 4.32;
  roofGroup.add(mainRoof);

  const skylight = createBeveledKiriBlockMesh(4.2, 0.36, 0.42, palette.lanternGlow, palette, {
    bevel: 0.015,
    noEdges: true,
  });
  skylight.position.y = 6.26;
  roofGroup.add(skylight);

  // Clerestory skylight vertical mullions & roof ridge end finials
  for (let mx = -1.8; mx <= 1.81; mx += 0.6) {
    const mullion = createBeveledKiriBlockMesh(0.06, 0.38, 0.46, palette.steelDark, palette, {
      bevel: 0.008,
      noEdges: true,
    });
    mullion.position.set(mx, 6.26, 0);
    roofGroup.add(mullion);
  }

  const skylightCap = createBeveledKiriBlockMesh(
    4.55,
    0.14,
    0.65,
    palette.steelDark,
    palette,
    { bevel: 0.022, subtleEdges: true },
  );
  skylightCap.position.y = 6.5;
  roofGroup.add(skylightCap);

  for (const fx of [-2.22, 2.22]) {
    const finial = createBeveledKiriDrumMesh(0.04, 0.12, 0.34, palette.steelDark, palette, {
      radialSegs: 8,
      bevel: 0.015,
    });
    finial.position.set(fx, 6.72, 0);
    roofGroup.add(finial);
  }

  for (const sz of [-1, 1]) {
    const sign = createKiriSignboard(palette, palette.signArcade, 2.45, 0.88, 'Arcade_Signboard');
    sign.position.set(0, 4.44, sz * 2.1);
    if (sz < 0) sign.rotation.y = Math.PI;
    roofGroup.add(sign);

    // Twin dark-steel mounting bracket arms anchoring each signboard cleanly to the roof fascia
    for (const bx of [-0.88, 0.88]) {
      const arm = createBeveledKiriBlockMesh(0.09, 0.11, 0.44, palette.steelDark, palette, {
        bevel: 0.015,
        noEdges: true,
      });
      arm.position.set(bx, 4.42, sz * 1.88);
      roofGroup.add(arm);
    }
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 26. Kirigakure Trade & Shipping Guildhall (2x2 cells = 8m x 8m, H ~10.4m)
 * Grand commercial district centerpiece: monumental stone exchange hall with 3-bay arched colonnade,
 * curved storm-indigo pagoda roof, upper glass counting-house rotunda with steel catwalk,
 * '水' Water guild crest, 4-wave ceremonial banners, plum dome crown & glowing harbor beacon!
 */
function buildHarborGuildhall(palette: KiriMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kiri_Trade_Shipping_Guildhall';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Monumental stone terrace plinth + wide ceremonial front steps
  const plinth = createBeveledKiriBlockMesh(
    7.88,
    0.44,
    7.88,
    palette.stonePath,
    palette,
    { bevel: 0.045, subtleEdges: true },
  );
  plinth.position.y = 0.22;
  root.add(plinth);

  const frontSteps = createBeveledKiriBlockMesh(
    4.6,
    0.24,
    0.95,
    palette.concreteLight,
    palette,
    { bevel: 0.032, subtleEdges: true },
  );
  frontSteps.position.set(0, 0.34, 3.45);
  root.add(frontSteps);

  // Grand Lower Exchange Hall (y = 0.44 .. 4.68)
  const mainHall = createBeveledKiriBlockMesh(
    6.95,
    4.24,
    5.95,
    palette.concreteTower,
    palette,
    { bevel: 0.075, name: 'Guildhall_Exchange_Body' },
  );
  mainHall.position.set(0, 0.44 + 2.12, -0.35);
  root.add(mainHall);

  // Upper wrap-around horizontal office windows on left, right & back faces
  const hallWin = makeKiriMesh(
    new THREE.BoxGeometry(7.05, 1.15, 4.45),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  hallWin.position.set(0, 3.35, -0.35);
  root.add(hallWin);

  // Three-bay arched stone colonnade portico across the grand +Z street facade!
  const centralPortal = createArchedTunnelPortal(palette, 1.85, 2.95, 0.65, 'Guildhall_Main_Arch', {
    withSteps: true,
    withKeystone: true,
  });
  centralPortal.position.set(0, 0.42, 2.62);
  root.add(centralPortal);

  for (const sx of [-1, 1]) {
    const sideArch = createArchedTunnelPortal(palette, 1.18, 2.25, 0.52, 'Guildhall_Side_Arch', {
      withKeystone: true,
    });
    sideArch.position.set(sx * 2.25, 0.42, 2.62);
    root.add(sideArch);

    // Warm interior counting-house glow behind flanking side arches
    const sideGlow = makeKiriMesh(
      new THREE.BoxGeometry(0.95, 1.55, 0.12),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    sideGlow.position.set(sx * 2.25, 1.38, 2.75);
    root.add(sideGlow);

    // Ceremonial 4-wave Mist banners & harbor lanterns framing the front facade
    const banner = createKiriBanner(palette, 0.68, 2.32, 'Guildhall_Ceremonial_Banner');
    banner.position.set(sx * 3.18, 2.88, 2.86);
    root.add(banner);

    const lamp = createKiriLantern(palette, 0.92);
    lamp.position.set(sx * 1.42, 3.05, 3.08);
    root.add(lamp);
  }

  // Sweeping Curved Storm-Indigo Pagoda Main Hall Roof (y = 4.72 .. 6.75)
  const lowerRoofGroup = new THREE.Group();
  lowerRoofGroup.name = 'Guildhall_Indigo_Roof';

  const mainRoof = createCurvedKiriGableRoof(
    palette,
    7.55,
    6.55,
    1.95,
    'indigo',
    'Guildhall_Main_Pagoda_Roof',
  );
  mainRoof.position.set(0, 4.74, -0.35);
  lowerRoofGroup.add(mainRoof);

  root.add(lowerRoofGroup);
  addExplode(explodeLayers, lowerRoofGroup, 1.5);

  // Upper Guild Counting-House Cylindrical Rotunda Tower + '水' Guild Crest + Plum Dome + Beacon!
  const crownGroup = new THREE.Group();
  crownGroup.name = 'Guildhall_Counting_Rotunda';

  const rotundaBase = createBeveledKiriDrumMesh(
    1.98,
    2.12,
    2.15,
    palette.concreteLight,
    palette,
    { radialSegs: 28, bevel: 0.055, name: 'Guildhall_Rotunda_Drum' },
  );
  rotundaBase.position.set(0, 6.65, -0.35);
  crownGroup.add(rotundaBase);

  const rotundaWin = makeKiriMesh(
    new THREE.CylinderGeometry(2.04, 2.08, 1.12, 28, 1, true),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  rotundaWin.position.set(0, 6.85, -0.35);
  crownGroup.add(rotundaWin);

  const rotundaCatwalk = createCircularCatwalkRing(palette, 2.04, 28);
  rotundaCatwalk.position.set(0, 5.66, -0.35);
  crownGroup.add(rotundaCatwalk);

  // Bold circular '水' Water Trade Guild Crest mounted proudly on the front rotunda balcony clear of lower pagoda roof
  const crest = createWaterCrestMedallion(palette, 0.72);
  crest.position.set(0, 7.36, 2.04);
  crownGroup.add(crest);

  const crestStrut = createBeveledKiriBlockMesh(0.52, 0.52, 0.36, palette.steelDark, palette, {
    bevel: 0.02,
    noEdges: true,
  });
  crestStrut.position.set(0, 7.36, 1.82);
  crownGroup.add(crestStrut);

  const upperDome = createKiriDomeRoof(palette, 2.38, 2.05, 'plum', {
    withFinial: true,
    withBrackets: true,
    name: 'Guildhall_Plum_Dome',
  });
  upperDome.position.set(0, 7.72, -0.35);
  crownGroup.add(upperDome);

  const beaconOrb = makeKiriMesh(
    new THREE.SphereGeometry(0.2, 12, 10),
    palette.lanternGlow,
    palette,
    { name: 'Guildhall_Harbor_Beacon', noEdges: true },
  );
  beaconOrb.position.set(0, 10.65, -0.35);
  crownGroup.add(beaconOrb);
  animatedBeacons.push(beaconOrb);

  root.add(crownGroup);
  addExplode(explodeLayers, crownGroup, 3.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

export function buildHiddenMistPiece(
  pieceId: KiriPieceId,
  palette: KiriMaterialPalette,
): BuiltNarutoPiece {
  switch (pieceId) {
    case 'kiriMizukagePalace':
      return buildMizukagePalace(palette);
    case 'kiriTallMossTower':
      return buildTallMossTower(palette);
    case 'kiriPlumDomeTower':
      return buildPlumDomeTower(palette);
    case 'kiriKarstSpire':
      return buildKarstSpire(palette);
    case 'kiriCliffTerrace':
      return buildCliffTerrace(palette);
    case 'kiriBlueDomeTower':
      return buildBlueDomeTower(palette);
    case 'kiriLowMossHouse':
      return buildLowMossHouse(palette);
    case 'kiriPlumDomeHouse':
      return buildPlumDomeHouse(palette);
    case 'kiriCanalRowhouse':
      return buildCanalRowhouse(palette);
    case 'kiriStiltCanalHouse':
      return buildStiltCanalHouse(palette);
    case 'kiriCourtyardVilla':
      return buildCourtyardVilla(palette);
    case 'kiriTerraceDuplex':
      return buildTerraceDuplex(palette);
    case 'kiriTeaIzakaya':
      return buildTeaIzakaya(palette);
    case 'kiriSwordsmenArmory':
      return buildSwordsmenArmory(palette);
    case 'kiriMistBathhouse':
      return buildMistBathhouse(palette);
    case 'kiriHarborMarket':
      return buildHarborMarket(palette);
    case 'kiriApothecaryShop':
      return buildApothecaryShop(palette);
    case 'kiriScrollBookshop':
      return buildScrollBookshop(palette);
    case 'kiriMerchantArcade':
      return buildMerchantArcade(palette);
    case 'kiriHarborGuildhall':
      return buildHarborGuildhall(palette);
    case 'kiriPerimeterWall':
      return buildPerimeterWall(palette);
    case 'kiriAnbuBarracks':
      return buildAnbuBarracks(palette);
    case 'kiriMainGate':
      return buildKiriMainGate(palette);
    case 'kiriCanalBridge':
      return buildCanalBridge(palette);
    case 'kiriMistHarborPier':
      return buildMistHarborPier(palette);
    case 'kiriDenseMistBank':
      return buildDenseMistBank(palette);
    default:
      throw new Error(`Unhandled KiriPieceId: ${pieceId}`);
  }
}
