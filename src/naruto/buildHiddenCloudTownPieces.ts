import * as THREE from 'three';
import { KumoMaterialPalette } from './kumoMaterials';
import {
  createAlpinePeakMesh,
  createAlpinePine,
  createBeveledSteelBlockMesh,
  createBeveledSteelDrumMesh,
  createCircularRailing,
  createLatheHullMesh,
  createRaikageCrestAssembly,
  createRecessedKumoDoor,
  createRecessedKumoWindow,
  createSteelHBeamColumn,
  createSupplyCrate,
  makeKumoMesh,
} from './kumoGeometryHelpers';
import type { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { buildAAABush } from './narutoFoliageEngine';

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

/**
 * Reusable straight tubular steel pipe safety railing with machined base boots for balconies & terraces.
 */
function createStraightRailing(
  palette: KumoMaterialPalette,
  length: number,
  height = 0.72,
  postCount = 4,
): THREE.Group {
  const g = new THREE.Group();
  const topRail = makeKumoMesh(
    new THREE.CylinderGeometry(0.032, 0.032, length, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  topRail.rotation.z = Math.PI / 2;
  topRail.position.y = height;
  g.add(topRail);

  const midRail = makeKumoMesh(
    new THREE.CylinderGeometry(0.02, 0.02, length, 8),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  midRail.rotation.z = Math.PI / 2;
  midRail.position.y = height * 0.52;
  g.add(midRail);

  const postGeo = new THREE.CylinderGeometry(0.028, 0.032, height, 8);
  const bootGeo = new THREE.CylinderGeometry(0.052, 0.06, 0.055, 8);
  for (let i = 0; i <= postCount; i++) {
    const x = -length * 0.5 + (i / postCount) * length;
    const post = makeKumoMesh(postGeo, palette.steelDark, palette, { noEdges: true });
    post.position.set(x, height * 0.5, 0);
    g.add(post);

    const boot = makeKumoMesh(bootGeo, palette.steelTrim, palette, { noEdges: true });
    boot.position.set(x, 0.028, 0);
    g.add(boot);
  }
  return g;
}

/**
 * Reusable Kumogakure barrel-vaulted corrugated blue-steel roof span along the X axis
 * with machined bevel gable edges and chamfered fascia gutter beams.
 */
function createVaultedBlueRoof(
  palette: KumoMaterialPalette,
  spanX: number,
  spanZ: number,
  archHeight: number,
  name = 'Corrugated_Barrel_Roof',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const shape = new THREE.Shape();
  const halfZ = spanZ * 0.5;
  shape.moveTo(-halfZ, 0);
  shape.quadraticCurveTo(0, archHeight * 1.65, halfZ, 0);
  shape.lineTo(halfZ, -0.18);
  shape.quadraticCurveTo(0, archHeight * 1.65 - 0.22, -halfZ, -0.18);
  shape.closePath();

  const innerSpan = Math.max(0.24, spanX - 0.08);
  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: innerSpan,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 18,
  });
  // Orient extrude along X so spanX runs left-to-right and curve runs front-to-back (Z)
  extrude.translate(0, 0, -innerSpan * 0.5);
  extrude.rotateY(Math.PI / 2);

  const roof = makeKumoMesh(extrude, palette.corrugatedRoof, palette, {
    name: `${name}_Shell`,
    edgeAngle: 34,
    subtleEdges: true,
  });
  g.add(roof);

  // Solid recessed gable tympanum fill closing the arch cavity (inset slightly for dramatic eave overhang!)
  const tympanumShape = new THREE.Shape();
  const tympHalfZ = Math.max(0.4, halfZ - 0.14);
  tympanumShape.moveTo(-tympHalfZ, -0.18);
  tympanumShape.quadraticCurveTo(0, archHeight * 1.65 - 0.18, tympHalfZ, -0.18);
  tympanumShape.closePath();

  const tympSpan = Math.max(0.16, spanX - 0.34);
  const tympGeo = new THREE.ExtrudeGeometry(tympanumShape, {
    depth: tympSpan,
    bevelEnabled: false,
    curveSegments: 16,
  });
  tympGeo.translate(0, 0, -tympSpan * 0.5);
  tympGeo.rotateY(Math.PI / 2);
  const tympanum = makeKumoMesh(tympGeo, palette.steelHull, palette, {
    name: `${name}_Gable_Tympanum`,
    subtleEdges: true,
  });
  g.add(tympanum);

  // Subtle recessed dark-steel gable vent louvers at both ends of the vaulted arch
  const ventLen = Math.min(1.4, tympHalfZ * 0.95);
  for (const sx of [-1, 1]) {
    const louver = createBeveledSteelBlockMesh(0.06, 0.16, ventLen, palette.steelDark, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.012,
      noEdges: true,
    });
    louver.position.set(sx * (tympSpan * 0.5 + 0.015), archHeight * 0.24, 0);
    g.add(louver);
  }

  // Yellow & dark-steel beveled fascia gutter beams along front & back eaves
  for (const sz of [-1, 1]) {
    const eave = createBeveledSteelBlockMesh(spanX + 0.14, 0.15, 0.17, palette.steelDark, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    eave.position.set(0, -0.12, sz * (halfZ - 0.04));
    g.add(eave);

    const accent = createBeveledSteelBlockMesh(spanX + 0.08, 0.075, 0.085, palette.raikageGold, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    accent.position.set(0, -0.02, sz * (halfZ + 0.02));
    g.add(accent);
  }

  return g;
}

/**
 * Reusable warm glowing Kumogakure street lantern suspended on a slender dark-steel stem & brass finial.
 */
function createHangingLantern(palette: KumoMaterialPalette, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const stem = makeKumoMesh(
    new THREE.CylinderGeometry(0.018 * scale, 0.018 * scale, 0.16 * scale, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  stem.position.y = 0.31 * scale;
  g.add(stem);

  const cap = createBeveledSteelDrumMesh(
    0.1 * scale,
    0.15 * scale,
    0.09 * scale,
    palette.steelDark,
    palette,
    { radialSegs: 12, bevel: 0.018 * scale, noEdges: true },
  );
  cap.position.y = 0.22 * scale;
  g.add(cap);

  const globe = makeKumoMesh(
    new THREE.CylinderGeometry(0.13 * scale, 0.11 * scale, 0.32 * scale, 14),
    palette.beaconGlow,
    palette,
    { noEdges: true },
  );
  globe.position.y = 0.04 * scale;
  g.add(globe);

  const base = createBeveledSteelDrumMesh(
    0.1 * scale,
    0.075 * scale,
    0.075 * scale,
    palette.steelDark,
    palette,
    { radialSegs: 12, bevel: 0.015 * scale, noEdges: true },
  );
  base.position.y = -0.14 * scale;
  g.add(base);

  const finial = makeKumoMesh(
    new THREE.SphereGeometry(0.032 * scale, 8, 6),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  finial.position.y = -0.2 * scale;
  g.add(finial);
  return g;
}

/**
 * Reusable beveled gold-framed commercial signboard mounting an upright PlaneGeometry facing +Z
 * so procedural vector kanji & emblems always read crisply right-side-up with zero stretching.
 */
function createSignboardPlaque(
  palette: KumoMaterialPalette,
  signMat: THREE.Material,
  w: number,
  h: number,
  name = 'Commercial_Signboard',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const frame = createBeveledSteelBlockMesh(w + 0.24, h + 0.22, 0.18, palette.raikageGold, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  g.add(frame);

  const backing = createBeveledSteelBlockMesh(w + 0.05, h + 0.05, 0.2, palette.steelDark, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.018,
    noEdges: true,
  });
  g.add(backing);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat);
  face.position.z = 0.108;
  g.add(face);

  return g;
}

/**
 * 19. Cliffside Shinobi House (1x1 cell = 4m x 4m, H ~6.6m)
 * Two-story Hidden Cloud family home: ochre H-beam ground entry, cantilevered fluted blue-steel
 * upper story with golden-mullioned windows, steel balcony rail, arched corrugated blue roof & vent.
 */
export function buildCliffHouse(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Cliffside_Shinobi_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Grounded beveled stone plinth & entry step
  const plinth = createBeveledSteelBlockMesh(3.7, 0.34, 3.7, palette.plazaStone, palette, {
    name: 'House_Stone_Plinth',
    cornerRadius: 0.1,
    bevelSize: 0.045,
    subtleEdges: true,
  });
  plinth.position.y = 0.17;
  root.add(plinth);

  const step = createBeveledSteelBlockMesh(1.5, 0.18, 0.42, palette.plazaStone, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  step.position.set(0, 0.09, 1.92);
  root.add(step);

  // Ground story: Kumogakure ochre plaster framed by heavy 3D steel-blue H-beams (Image 1!)
  const groundCore = createBeveledSteelBlockMesh(3.05, 2.35, 2.95, palette.ochrePanel, palette, {
    name: 'House_Ground_Story',
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  groundCore.position.set(0, 0.34 + 1.175, -0.12);
  root.add(groundCore);

  // True 3D structural corner steel-blue H-beam columns
  for (const sx of [-1.52, 1.52]) {
    for (const sz of [-1.58, 1.35]) {
      const col = createSteelHBeamColumn(palette, 2.45, 0.25, 0.25, palette.steelDark);
      col.position.set(sx, 0.34 + 1.225, sz);
      root.add(col);
    }
  }

  // Recessed timber/steel front door, recessed 3D window bay & beveled entryway awning
  const frontDoor = createRecessedKumoDoor(palette, 0.96, 1.72, 0.22, palette.woodTimber);
  frontDoor.position.set(-0.45, 0.34, 1.36);
  root.add(frontDoor);

  const groundWin = createRecessedKumoWindow(palette, 0.9, 0.92, 0.2);
  groundWin.position.set(0.76, 1.52, 1.36);
  root.add(groundWin);

  const doorCanopy = createBeveledSteelBlockMesh(1.64, 0.14, 0.66, palette.steelTrim, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  doorCanopy.position.set(-0.45, 2.38, 1.65);
  doorCanopy.rotation.x = 0.18;
  root.add(doorCanopy);

  const porchLantern = createHangingLantern(palette, 0.65);
  porchLantern.position.set(0.22, 2.15, 1.62);
  root.add(porchLantern);

  // Upper Story: Outward-flaring chamfered blue-steel Kumogakure upper module + balcony!
  const upperGroup = new THREE.Group();
  upperGroup.name = 'House_Upper_Story';

  const flareBand = createBeveledSteelBlockMesh(3.48, 0.55, 3.35, palette.steelHull, palette, {
    name: 'Upper_Flare_Skirt',
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  flareBand.position.set(0, 2.94, -0.05);
  upperGroup.add(flareBand);

  const yellowBelt = createBeveledSteelBlockMesh(3.62, 0.18, 3.48, palette.raikageGold, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.03,
    noEdges: true,
  });
  yellowBelt.position.set(0, 3.28, -0.05);
  upperGroup.add(yellowBelt);

  const upperBody = createBeveledSteelBlockMesh(3.52, 1.65, 3.15, palette.steelHull, palette, {
    name: 'Upper_Steel_Cabin',
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  upperBody.position.set(0, 4.18, -0.18);
  upperGroup.add(upperBody);

  // Wrap-around golden-mullioned grid window strip on upper floor + crisp dark-steel corner mullions
  const upperWinFront = makeKumoMesh(
    new THREE.BoxGeometry(3.58, 0.96, 2.25),
    palette.windowGrid,
    palette,
    { subtleEdges: true },
  );
  upperWinFront.position.set(0, 4.15, 0.32);
  upperGroup.add(upperWinFront);

  for (const cx of [-1.77, 1.77]) {
    const cornerMullion = createBeveledSteelBlockMesh(0.13, 1.02, 0.13, palette.steelDark, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.018,
      noEdges: true,
    });
    cornerMullion.position.set(cx, 4.15, 1.43);
    upperGroup.add(cornerMullion);
  }

  // Cantilevered front steel balcony deck + diagonal steel corbel struts + safety railing + planter
  const balconyDeck = createBeveledSteelBlockMesh(2.8, 0.14, 0.72, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  balconyDeck.position.set(0, 3.24, 1.66);
  upperGroup.add(balconyDeck);

  for (const bx of [-1.05, 0, 1.05]) {
    const corbel = makeKumoMesh(
      new THREE.BoxGeometry(0.11, 0.72, 0.14),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    corbel.position.set(bx, 2.94, 1.56);
    corbel.rotation.x = 0.62;
    upperGroup.add(corbel);
  }

  // Balcony alpine shrub planter box
  const planter = createBeveledSteelBlockMesh(0.68, 0.24, 0.3, palette.woodTimber, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  planter.position.set(0.92, 3.43, 1.72);
  upperGroup.add(planter);

  for (const [idx, sx] of [-0.17, 0.17].entries()) {
    const bush = buildAAABush({
      species: 'kumoPine',
      radius: 0.21,
      seed: 41 + idx * 13,
      blossoms: idx === 0 ? 'cream' : 'none',
    });
    bush.position.set(0.92 + sx, 3.53, 1.72);
    upperGroup.add(bush);
  }

  // Side wall beveled steel heat-exchanger / ventilation housing
  const ventBox = createBeveledSteelBlockMesh(0.32, 0.62, 0.78, palette.steelTrim, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  ventBox.position.set(1.66, 1.48, -0.35);
  root.add(ventBox);

  const rail = createStraightRailing(palette, 2.72, 0.68, 5);
  rail.position.set(0, 3.31, 1.98);
  upperGroup.add(rail);

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 1.6);

  // Roof Group: Arched blue corrugated barrel roof + beveled chimney vent & lightning rod
  const roofGroup = new THREE.Group();
  roofGroup.name = 'House_Roof_Assembly';

  const barrelRoof = createVaultedBlueRoof(palette, 3.84, 3.72, 0.88, 'House_Barrel_Roof');
  barrelRoof.position.set(0, 5.18, -0.14);
  roofGroup.add(barrelRoof);

  // Rooftop cylindrical vent stack + beveled steel flashing collar + lightning arrester pin
  const ventCollar = createBeveledSteelDrumMesh(0.24, 0.28, 0.24, palette.steelTrim, palette, {
    radialSegs: 16,
    bevel: 0.025,
    noEdges: true,
  });
  ventCollar.position.set(1.15, 5.62, -0.78);
  roofGroup.add(ventCollar);

  const ventStack = createBeveledSteelDrumMesh(0.16, 0.2, 0.92, palette.steelDark, palette, {
    radialSegs: 16,
    bevel: 0.03,
    subtleEdges: true,
  });
  ventStack.position.set(1.15, 5.9, -0.78);
  roofGroup.add(ventStack);

  const rod = makeKumoMesh(
    new THREE.CylinderGeometry(0.025, 0.04, 1.05, 8),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  rod.position.set(-0.95, 6.18, -0.15);
  roofGroup.add(rod);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 3.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 20. Stepped Terrace Apartments (2x1 cells = 8m x 4m, H ~9.4m)
 * Multi-story Kumogakure residential block: ochre H-beam base with twin doors, two stacked flared
 * ribbed blue-steel tiers, continuous golden window belts, front balconies & rooftop collector domes.
 */
export function buildDuplexApartment(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Stepped_Terrace_Apartments';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Broad beveled sandstone foundation pad
  const pad = createBeveledSteelBlockMesh(7.75, 0.36, 3.75, palette.plazaStone, palette, {
    name: 'Apt_Foundation_Pad',
    cornerRadius: 0.12,
    bevelSize: 0.05,
    subtleEdges: true,
  });
  pad.position.y = 0.18;
  root.add(pad);

  // Ground Floor: Ochre plaster walls framed by true 3D blue-steel H-beams & twin recessed entries
  const groundBody = createBeveledSteelBlockMesh(7.15, 2.55, 3.05, palette.ochrePanel, palette, {
    name: 'Apt_Ground_Walls',
    cornerRadius: 0.08,
    bevelSize: 0.035,
  });
  groundBody.position.set(0, 0.36 + 1.275, -0.1);
  root.add(groundBody);

  for (const bx of [-3.58, -1.2, 1.2, 3.58]) {
    for (const bz of [-1.62, 1.42]) {
      const b = createSteelHBeamColumn(palette, 2.62, 0.25, 0.28, palette.steelDark);
      b.position.set(bx, 0.36 + 1.31, bz);
      root.add(b);
    }
  }

  for (const dx of [-2.25, 2.25]) {
    const aptDoor = createRecessedKumoDoor(palette, 0.9, 1.74, 0.22, palette.woodTimber);
    aptDoor.position.set(dx, 0.36, 1.41);
    root.add(aptDoor);

    const visor = createBeveledSteelBlockMesh(1.44, 0.12, 0.56, palette.steelTrim, palette, {
      cornerRadius: 0.035,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    visor.position.set(dx, 2.48, 1.66);
    root.add(visor);

    // Warm illuminated transom light strip above each apartment entrance
    const transomLight = makeKumoMesh(
      new THREE.BoxGeometry(0.92, 0.14, 0.08),
      palette.beaconGlow,
      palette,
      { noEdges: true },
    );
    transomLight.position.set(dx, 2.34, 1.48);
    root.add(transomLight);
  }

  // Center recessed ground utility window & timber supply crate
  const centerWin = createRecessedKumoWindow(palette, 1.72, 0.98, 0.2);
  centerWin.position.set(0, 1.72, 1.42);
  root.add(centerWin);

  const crate = createSupplyCrate(palette, 0.68, 0.56, 0.62);
  crate.position.set(0.65, 0.36 + 0.28, 1.68);
  root.add(crate);

  // Mid Tier (2nd Floor): Chamfered fluted steel-blue housing hull + continuous golden window belt
  const midTier = new THREE.Group();
  midTier.name = 'Apt_Second_Floor_Tier';

  const midHull = createBeveledSteelBlockMesh(7.42, 2.38, 3.28, palette.steelHull, palette, {
    name: 'Apt_Mid_Hull',
    cornerRadius: 0.14,
    bevelSize: 0.055,
  });
  midHull.position.set(0, 4.1, -0.06);
  midTier.add(midHull);

  // Rounded fluted corner cylinders echoing Kumogakure's curved towers
  for (const sx of [-3.48, 3.48]) {
    const c = createBeveledSteelDrumMesh(0.86, 0.72, 2.38, palette.steelHull, palette, {
      radialSegs: 20,
      bevel: 0.06,
      subtleEdges: true,
    });
    c.position.set(sx, 4.1, -0.06);
    midTier.add(c);
  }

  const midWin = makeKumoMesh(
    new THREE.BoxGeometry(6.8, 1.08, 3.36),
    palette.windowGrid,
    palette,
    { subtleEdges: true },
  );
  midWin.position.set(0, 4.18, -0.06);
  midTier.add(midWin);

  const midBelt = createBeveledSteelBlockMesh(7.6, 0.18, 3.45, palette.raikageGold, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.03,
    noEdges: true,
  });
  midBelt.position.set(0, 3.04, -0.06);
  midTier.add(midBelt);

  // Full-length cantilevered 2nd-floor steel walkway balcony + diagonal struts + railings
  const balc2 = createBeveledSteelBlockMesh(6.4, 0.14, 0.66, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  balc2.position.set(0, 3.0, 1.78);
  midTier.add(balc2);

  for (const sx of [-2.8, -1.0, 1.0, 2.8]) {
    const strut = makeKumoMesh(
      new THREE.BoxGeometry(0.11, 0.68, 0.14),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    strut.position.set(sx, 2.7, 1.66);
    strut.rotation.x = 0.62;
    midTier.add(strut);
  }

  const rail2 = createStraightRailing(palette, 6.28, 0.68, 9);
  rail2.position.set(0, 3.07, 2.06);
  midTier.add(rail2);

  root.add(midTier);
  addExplode(explodeLayers, midTier, 1.5);

  // Upper Tier (3rd Floor stepped back slightly + rooftop deck & twin collector domes)
  const topTier = new THREE.Group();
  topTier.name = 'Apt_Third_Floor_Penthouse';

  const topHull = createBeveledSteelBlockMesh(6.2, 2.25, 2.95, palette.steelHull, palette, {
    name: 'Apt_Top_Hull',
    cornerRadius: 0.12,
    bevelSize: 0.05,
  });
  topHull.position.set(0, 6.42, -0.18);
  topTier.add(topHull);

  const topWin = makeKumoMesh(
    new THREE.BoxGeometry(6.28, 1.02, 3.04),
    palette.windowGrid,
    palette,
    { subtleEdges: true },
  );
  topWin.position.set(0, 6.48, -0.18);
  topTier.add(topWin);

  const topBelt = createBeveledSteelBlockMesh(6.45, 0.18, 3.1, palette.raikageGold, palette, {
    cornerRadius: 0.08,
    bevelSize: 0.03,
    noEdges: true,
  });
  topBelt.position.set(0, 5.42, -0.18);
  topTier.add(topBelt);

  const balc3 = createBeveledSteelBlockMesh(5.6, 0.14, 0.62, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  balc3.position.set(0, 5.38, 1.48);
  topTier.add(balc3);

  for (const sx of [-2.2, 0, 2.2]) {
    const strut = makeKumoMesh(
      new THREE.BoxGeometry(0.1, 0.64, 0.13),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    strut.position.set(sx, 5.08, 1.38);
    strut.rotation.x = 0.6;
    topTier.add(strut);
  }

  const rail3 = createStraightRailing(palette, 5.5, 0.68, 8);
  rail3.position.set(0, 5.45, 1.75);
  topTier.add(rail3);

  // Roof deck + overhanging chamfered dark steel parapet + perimeter safety rail + twin collector domes
  const roofCap = createBeveledSteelBlockMesh(6.75, 0.34, 3.35, palette.steelDark, palette, {
    name: 'Apt_Roof_Slab',
    cornerRadius: 0.12,
    bevelSize: 0.055,
  });
  roofCap.position.set(0, 7.7, -0.18);
  topTier.add(roofCap);

  const roofDeck = createBeveledSteelBlockMesh(6.4, 0.08, 3.0, palette.plazaStone, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  roofDeck.position.set(0, 7.9, -0.18);
  topTier.add(roofDeck);

  const roofRailFront = createStraightRailing(palette, 6.2, 0.56, 8);
  roofRailFront.position.set(0, 7.92, 1.24);
  topTier.add(roofRailFront);

  const roofRailBack = createStraightRailing(palette, 6.2, 0.56, 8);
  roofRailBack.position.set(0, 7.92, -1.6);
  topTier.add(roofRailBack);

  for (const sx of [-1.75, 1.75]) {
    const dome = makeKumoMesh(
      new THREE.SphereGeometry(0.82, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      palette.steelTrim,
      palette,
      { subtleEdges: true },
    );
    dome.position.set(sx, 7.92, -0.2);
    topTier.add(dome);

    const ring = createBeveledSteelDrumMesh(0.86, 0.88, 0.13, palette.raikageGold, palette, {
      radialSegs: 22,
      bevel: 0.025,
      noEdges: true,
    });
    ring.position.set(sx, 7.96, -0.2);
    topTier.add(ring);
  }

  // Rooftop mast
  const antenna = makeKumoMesh(
    new THREE.CylinderGeometry(0.03, 0.055, 1.45, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  antenna.position.set(0, 8.65, -0.3);
  topTier.add(antenna);

  root.add(topTier);
  addExplode(explodeLayers, topTier, 3.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 21. Round Cloud-Tower Loft (1x1 cell = 4m x 4m, H ~8.8m)
 * Mini inverted-teardrop fluted blue-steel residential tower perched on alpine limestone crag,
 * with golden grid window ring, curved yellow balcony bay, overhanging roof & rooftop pine!
 */
export function buildCylindricalLoft(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Round_Cloud_Tower_Loft';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Grounded rocky alpine crag foundation + stone doorway pedestal
  const rockBase = createAlpinePeakMesh(palette, {
    baseRadius: 1.85,
    topRadius: 1.25,
    height: 2.3,
    radialSegs: 11,
    heightSegs: 4,
    seed: 141,
    flatTop: true,
    name: 'Loft_Alpine_Rock_Base',
  });
  root.add(rockBase);

  const entryVestibule = createBeveledSteelBlockMesh(1.34, 1.85, 0.96, palette.ochrePanel, palette, {
    name: 'Loft_Entry_Porch',
    cornerRadius: 0.06,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  entryVestibule.position.set(0, 0.925, 1.25);
  root.add(entryVestibule);

  const loftDoor = createRecessedKumoDoor(palette, 0.72, 1.44, 0.18, palette.steelHull);
  loftDoor.position.set(0, 0.02, 1.68);
  root.add(loftDoor);

  const entryLantern = createHangingLantern(palette, 0.62);
  entryLantern.position.set(0.52, 1.56, 1.82);
  root.add(entryLantern);

  // Iconic inverted-teardrop fluted blue-steel tower loft (y = 2.0 .. 6.2)
  const hullGroup = new THREE.Group();
  hullGroup.name = 'Loft_Fluted_Drum';

  const drum = createLatheHullMesh(
    palette,
    [
      [0.0, 1.95],
      [1.2, 2.02],
      [1.56, 3.05],
      [1.74, 4.15],
      [1.82, 5.45],
      [1.8, 5.96],
      [1.72, 6.06],
      [0.0, 6.06],
    ],
    palette.steelHull,
    { segments: 30, name: 'Loft_Fluted_Hull' },
  );
  hullGroup.add(drum);

  // Kumogakure hanging vertical steel tension rods around the lower flared drum rim (Image 5!)
  const tieRodGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.12, 8);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rod = makeKumoMesh(tieRodGeo, palette.steelDark, palette, {
      noEdges: true,
      castShadow: false,
    });
    rod.position.set(Math.sin(ang) * 1.52, 2.55, Math.cos(ang) * 1.52);
    hullGroup.add(rod);
  }

  // Continuous golden-mullioned wrap-around window belt
  const winBelt = makeKumoMesh(
    new THREE.CylinderGeometry(1.78, 1.66, 1.15, 30, 1, true),
    palette.windowGrid,
    palette,
    { name: 'Loft_Window_Belt', noEdges: true },
  );
  winBelt.position.y = 4.32;
  hullGroup.add(winBelt);

  // Signature Kumogakure beveled yellow structural rings above & below the window belt
  for (const [ry, rr] of [
    [3.7, 1.7],
    [4.94, 1.82],
  ]) {
    const band = createBeveledSteelDrumMesh(rr, rr, 0.16, palette.raikageGold, palette, {
      radialSegs: 30,
      bevel: 0.03,
      noEdges: true,
    });
    band.position.y = ry;
    hullGroup.add(band);
  }

  // Projecting front balcony deck + diagonal steel struts + curved steel railing
  const balc = makeKumoMesh(
    new THREE.CylinderGeometry(1.96, 1.8, 0.18, 22, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
    palette.steelDark,
    palette,
    { subtleEdges: true },
  );
  balc.position.y = 3.56;
  hullGroup.add(balc);

  for (const ang of [-0.62, 0, 0.62]) {
    const strut = makeKumoMesh(
      new THREE.BoxGeometry(0.09, 0.64, 0.11),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    strut.position.set(Math.sin(ang) * 1.66, 3.24, Math.cos(ang) * 1.66);
    strut.rotation.order = 'YXZ';
    strut.rotation.y = ang;
    strut.rotation.x = 0.56;
    hullGroup.add(strut);
  }

  hullGroup.add(createCircularRailing(palette, 1.92, 3.65, 0.65, 7, -Math.PI * 0.34, Math.PI * 0.68));

  root.add(hullGroup);
  addExplode(explodeLayers, hullGroup, 1.6);

  // Umbrella Roof Deck + Terraced Pine Planter (y = 6.0 .. 8.8)
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Loft_Umbrella_Crown';

  const eave = createBeveledSteelDrumMesh(1.92, 2.08, 0.38, palette.steelDark, palette, {
    name: 'Loft_Roof_Eave',
    radialSegs: 30,
    bevel: 0.055,
  });
  eave.position.y = 6.24;
  roofGroup.add(eave);

  const topDeck = createBeveledSteelDrumMesh(1.82, 1.82, 0.08, palette.plazaStone, palette, {
    radialSegs: 30,
    bevel: 0.02,
    subtleEdges: true,
  });
  topDeck.position.y = 6.46;
  roofGroup.add(topDeck);

  roofGroup.add(createCircularRailing(palette, 1.76, 6.5, 0.62, 14));

  // Small rooftop skylight cupola + alpine pine tree
  const cupola = createBeveledSteelDrumMesh(0.68, 0.76, 0.52, palette.steelTrim, palette, {
    radialSegs: 20,
    bevel: 0.05,
    subtleEdges: true,
  });
  cupola.position.set(-0.35, 6.76, -0.35);
  roofGroup.add(cupola);

  const pine = createAlpinePine(palette, 0.85, false);
  pine.position.set(0.65, 6.5, 0.35);
  roofGroup.add(pine);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 3.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 22. Lightning Noodle & Tea Shop (1x1 cell = 4m x 4m, H ~5.6m)
 * Kumogakure street-level eatery: ochre H-beam stall, sloped blue corrugated awning, cobalt noren
 * drapes, outdoor timber serving bar & stools, glowing warm counter interior, golden rooftop sign & steam vent!
 */
export function buildRamenShop(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Lightning_Noodle_Shop';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Beveled stone sidewalk terrace pad
  const pad = createBeveledSteelBlockMesh(3.82, 0.28, 3.82, palette.plazaStone, palette, {
    name: 'Noodle_Sidewalk_Pad',
    cornerRadius: 0.1,
    bevelSize: 0.04,
    subtleEdges: true,
  });
  pad.position.y = 0.14;
  root.add(pad);

  // Main ochre H-beam kitchen & dining enclosure (shifted slightly back for front counter!)
  const body = createBeveledSteelBlockMesh(3.3, 2.75, 2.45, palette.ochrePanel, palette, {
    name: 'Noodle_Shop_Body',
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  body.position.set(0, 0.28 + 1.375, -0.45);
  root.add(body);

  // Heavy 3D blue-steel H-beam corner posts
  for (const sx of [-1.62, 1.62]) {
    for (const sz of [-1.65, 0.76]) {
      const col = createSteelHBeamColumn(palette, 2.84, 0.23, 0.23, palette.steelDark);
      col.position.set(sx, 0.28 + 1.42, sz);
      root.add(col);
    }
  }

  // Warm glowing serving counter alcove opening on front (+Z)
  const counterBack = makeKumoMesh(
    new THREE.BoxGeometry(2.48, 1.15, 0.12),
    palette.beaconGlow,
    palette,
    { name: 'Serving_Window_Glow', noEdges: true },
  );
  counterBack.position.set(0, 1.72, 0.76);
  root.add(counterBack);

  // Chamfered timber serving bar shelf + steaming porcelain ramen bowls + spice jars
  const counterShelf = createBeveledSteelBlockMesh(2.68, 0.14, 0.62, palette.woodTimber, palette, {
    name: 'Noodle_Serving_Counter',
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  counterShelf.position.set(0, 1.12, 0.96);
  root.add(counterShelf);

  // Two porcelain ramen bowls with warm broth + tea kettle on the serving bar
  for (const bx of [-0.72, 0.18]) {
    const bowl = makeKumoMesh(
      new THREE.CylinderGeometry(0.15, 0.09, 0.13, 14),
      palette.bannerWhite,
      palette,
      { noEdges: true },
    );
    bowl.position.set(bx, 1.255, 1.0);
    root.add(bowl);

    const broth = makeKumoMesh(
      new THREE.CylinderGeometry(0.135, 0.135, 0.02, 14),
      palette.emberGlow,
      palette,
      { noEdges: true },
    );
    broth.position.set(bx, 1.315, 1.0);
    root.add(broth);
  }

  const condimentHolder = makeKumoMesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.19, 10),
    palette.crimsonLeather,
    palette,
    { noEdges: true },
  );
  condimentHolder.position.set(0.92, 1.285, 0.95);
  root.add(condimentHolder);

  const counterApron = createBeveledSteelBlockMesh(2.58, 0.84, 0.44, palette.steelTrim, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  counterApron.position.set(0, 0.7, 0.84);
  root.add(counterApron);

  for (const sx of [-0.85, 0, 0.85]) {
    const stoolTop = createBeveledSteelDrumMesh(0.21, 0.21, 0.08, palette.woodTimber, palette, {
      radialSegs: 16,
      bevel: 0.02,
      subtleEdges: true,
    });
    stoolTop.position.set(sx, 0.72, 1.52);
    root.add(stoolTop);

    const stoolLeg = makeKumoMesh(
      new THREE.CylinderGeometry(0.055, 0.075, 0.44, 10),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    stoolLeg.position.set(sx, 0.5, 1.52);
    root.add(stoolLeg);
  }

  // Sloped beveled blue corrugated front shop awning + 4 cobalt-blue hanging noren curtains + twin lanterns
  const awning = createBeveledSteelBlockMesh(3.48, 0.14, 1.18, palette.corrugatedRoof, palette, {
    name: 'Shop_Corrugated_Awning',
    cornerRadius: 0.04,
    bevelSize: 0.025,
  });
  awning.position.set(0, 2.52, 1.24);
  awning.rotation.x = 0.24;
  root.add(awning);

  for (let i = 0; i < 4; i++) {
    const nx = -1.05 + i * 0.7;
    const noren = makeKumoMesh(
      new THREE.BoxGeometry(0.58, 0.62, 0.05),
      palette.cobaltBadge,
      palette,
      { name: `Noren_Panel_${i}`, subtleEdges: true },
    );
    noren.position.set(nx, 2.08, 1.62);
    root.add(noren);

    const goldStripe = makeKumoMesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.06),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    goldStripe.position.set(nx, 2.1, 1.63);
    root.add(goldStripe);
  }

  for (const sx of [-1.52, 1.52]) {
    const lantern = createHangingLantern(palette, 0.78);
    lantern.position.set(sx, 2.12, 1.64);
    root.add(lantern);
  }

  // Side stacked ingredient crate
  const crate = createSupplyCrate(palette, 0.62, 0.52, 0.58);
  crate.position.set(1.48, 0.28 + 0.26, 1.38);
  root.add(crate);

  // Roof + Bold Kumogakure Rooftop Signboard & Kitchen Steam Vent
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Noodle_Shop_Roof_Sign';

  const roof = createVaultedBlueRoof(palette, 3.65, 2.85, 0.68, 'Noodle_Vault_Roof');
  roof.position.set(0, 3.22, -0.45);
  roofGroup.add(roof);

  // Bold gold-framed Lightning Noodle signboard mounted cleanly proud of the roof brow on steel stanchions
  const noodleSign = createSignboardPlaque(
    palette,
    palette.signNoodle,
    2.48,
    0.96,
    'Shop_Rooftop_Signboard',
  );
  noodleSign.position.set(0, 4.18, 1.08);
  roofGroup.add(noodleSign);

  for (const sx of [-0.92, 0.92]) {
    const stanchion = createBeveledSteelBlockMesh(0.1, 0.96, 0.14, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    stanchion.position.set(sx, 3.66, 0.98);
    roofGroup.add(stanchion);
  }

  // Kitchen steam chimney stack + turbine cap
  const chimney = createBeveledSteelDrumMesh(0.18, 0.22, 1.55, palette.steelDark, palette, {
    radialSegs: 16,
    bevel: 0.03,
    subtleEdges: true,
  });
  chimney.position.set(-1.15, 4.55, -1.05);
  roofGroup.add(chimney);

  const chimneyCap = makeKumoMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.34, -0.16),
        new THREE.Vector2(0.3, -0.06),
        new THREE.Vector2(0.18, 0.06),
        new THREE.Vector2(0, 0.16),
      ],
      16,
    ),
    palette.steelTrim,
    palette,
    { subtleEdges: true },
  );
  chimneyCap.position.set(-1.15, 5.42, -1.05);
  roofGroup.add(chimneyCap);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 23. Ninja Gear & Weapon Shop (2x1 cells = 8m x 4m, H ~6.8m)
 * Commercial shinobi outfitter pairing a curved fluted blue-steel showcase bay and wide display
 * windows with an arched yellow crest fascia, twin vertical white banners, and upper workshop loft.
 */
export function buildShinobiOutfitter(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Ninja_Gear_Outfitter';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Ground beveled stone sidewalk apron
  const pad = createBeveledSteelBlockMesh(7.8, 0.32, 3.8, palette.plazaStone, palette, {
    name: 'Outfitter_Base_Pad',
    cornerRadius: 0.12,
    bevelSize: 0.045,
    subtleEdges: true,
  });
  pad.position.y = 0.16;
  root.add(pad);

  // Left Wing: Curved fluted blue-steel panoramic showcase rotunda with semi-transparent display glass & weapon stand!
  const rotundaLower = createBeveledSteelDrumMesh(1.78, 1.66, 0.92, palette.steelHull, palette, {
    name: 'Outfitter_Rotunda_Base',
    radialSegs: 26,
    bevel: 0.06,
  });
  rotundaLower.position.set(-2.05, 0.32 + 0.46, -0.05);
  root.add(rotundaLower);

  const rotundaBack = makeKumoMesh(
    new THREE.CylinderGeometry(1.72, 1.72, 1.72, 26, 1, false, Math.PI * 0.45, Math.PI * 1.1),
    palette.steelHull,
    palette,
    { name: 'Outfitter_Rotunda_Back' },
  );
  rotundaBack.position.set(-2.05, 1.72, -0.05);
  root.add(rotundaBack);

  const rotundaTop = createBeveledSteelDrumMesh(1.82, 1.78, 0.98, palette.steelHull, palette, {
    name: 'Outfitter_Rotunda_Header',
    radialSegs: 26,
    bevel: 0.06,
  });
  rotundaTop.position.set(-2.05, 3.06, -0.05);
  root.add(rotundaTop);

  // Interior warm illuminated display plinth + wooden katana rack visible through curved showcase glass
  const displayPlinth = createBeveledSteelDrumMesh(1.12, 1.18, 0.28, palette.plazaStone, palette, {
    radialSegs: 20,
    bevel: 0.03,
    subtleEdges: true,
  });
  displayPlinth.position.set(-2.05, 1.24, 0.15);
  root.add(displayPlinth);

  const rackBase = makeKumoMesh(
    new THREE.BoxGeometry(1.24, 0.1, 0.32),
    palette.woodTimber,
    palette,
    { noEdges: true },
  );
  rackBase.position.set(-2.05, 1.43, 0.22);
  root.add(rackBase);

  for (const sx of [-0.46, 0.46]) {
    const rackPost = makeKumoMesh(
      new THREE.BoxGeometry(0.08, 0.72, 0.12),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    rackPost.position.set(-2.05 + sx, 1.78, 0.22);
    root.add(rackPost);
  }
  for (const ky of [1.65, 1.94]) {
    const katana = makeKumoMesh(
      new THREE.BoxGeometry(1.36, 0.055, 0.05),
      palette.brushedDeskSteel,
      palette,
      { noEdges: true },
    );
    katana.position.set(-2.05, ky, 0.26);
    root.add(katana);

    const hilt = makeKumoMesh(
      new THREE.BoxGeometry(0.28, 0.08, 0.075),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    hilt.position.set(-2.55, ky, 0.26);
    root.add(hilt);
  }

  const displayGlassMat = palette.curtainGlass.clone();
  displayGlassMat.transparent = true;
  displayGlassMat.opacity = 0.32;
  displayGlassMat.side = THREE.DoubleSide;
  const showcaseWin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.78, 1.75, 1.65, 26, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    displayGlassMat,
  );
  showcaseWin.name = 'Curved_Display_Window';
  showcaseWin.position.set(-2.05, 1.72, -0.05);
  root.add(showcaseWin);

  // Right Wing: Ochre plaster + heavy 3D blue-steel H-beam main storefront & double steel doors
  const mainWing = createBeveledSteelBlockMesh(4.85, 3.18, 3.1, palette.ochrePanel, palette, {
    name: 'Outfitter_Main_Wing',
    cornerRadius: 0.08,
    bevelSize: 0.035,
  });
  mainWing.position.set(1.22, 0.32 + 1.59, -0.14);
  root.add(mainWing);

  for (const bx of [-1.15, 1.22, 3.62]) {
    for (const bz of [-1.68, 1.42]) {
      const colH = bz > 0 ? 2.88 : 3.24;
      const col = createSteelHBeamColumn(palette, colH, 0.25, 0.25, palette.steelDark);
      col.position.set(bx, 0.32 + colH * 0.5, bz);
      root.add(col);
    }
  }

  // Recessed armored double storefront entry + recessed panoramic weapon-display window
  const entry = createRecessedKumoDoor(palette, 1.48, 2.08, 0.24, palette.steelHull);
  entry.position.set(0.12, 0.32, 1.41);
  root.add(entry);

  const displayWin = createRecessedKumoWindow(palette, 1.76, 1.44, 0.22);
  displayWin.position.set(2.38, 1.74, 1.42);
  root.add(displayWin);

  // Continuous front beveled blue-steel canopy visor + yellow edge fascia + hanging warm lanterns
  const canopy = createBeveledSteelBlockMesh(5.35, 0.18, 0.85, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  canopy.position.set(1.25, 3.12, 1.68);
  root.add(canopy);

  const yellowTrim = createBeveledSteelBlockMesh(5.42, 0.14, 0.15, palette.raikageGold, palette, {
    cornerRadius: 0.025,
    bevelSize: 0.018,
    noEdges: true,
  });
  yellowTrim.position.set(1.25, 3.2, 2.08);
  root.add(yellowTrim);

  // Diagonal steel canopy support braces anchored to storefront H-beams
  for (const bx of [-0.95, 1.22, 3.45]) {
    const brace = makeKumoMesh(
      new THREE.BoxGeometry(0.1, 0.72, 0.12),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    brace.position.set(bx, 2.84, 1.64);
    brace.rotation.x = 0.62;
    root.add(brace);
  }

  for (const lx of [-0.65, 0.9, 2.45]) {
    const l = createHangingLantern(palette, 0.72);
    l.position.set(lx, 2.86, 1.88);
    root.add(l);
  }

  // Flanking vertical white Kumogakure commercial banners + delivery crates
  for (const bx of [-3.65, 3.65]) {
    const pole = makeKumoMesh(
      new THREE.CylinderGeometry(0.035, 0.045, 3.6, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    pole.position.set(bx, 2.12, 1.56);
    root.add(pole);

    const banner = makeKumoMesh(
      new THREE.BoxGeometry(0.56, 1.95, 0.05),
      palette.bannerWhite,
      palette,
      { subtleEdges: true },
    );
    banner.position.set(bx, 2.68, 1.62);
    root.add(banner);
  }

  const c1 = createSupplyCrate(palette, 0.72, 0.58, 0.64);
  c1.position.set(3.2, 0.32 + 0.29, 1.68);
  root.add(c1);

  // Upper Workshop Loft & Arched Roof + Iconic Yellow Arched Crest Signboard
  const upperGroup = new THREE.Group();
  upperGroup.name = 'Outfitter_Upper_Loft';

  const loftHull = createBeveledSteelBlockMesh(6.65, 1.72, 2.95, palette.steelHull, palette, {
    name: 'Outfitter_Loft_Body',
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  loftHull.position.set(0.35, 4.35, -0.14);
  upperGroup.add(loftHull);

  const loftWin = makeKumoMesh(
    new THREE.BoxGeometry(6.72, 0.88, 2.65),
    palette.windowGrid,
    palette,
    { subtleEdges: true },
  );
  loftWin.position.set(0.35, 4.42, -0.14);
  upperGroup.add(loftWin);

  const barrelRoof = createVaultedBlueRoof(palette, 7.15, 3.55, 0.92, 'Outfitter_Vault_Roof');
  barrelRoof.position.set(0.35, 5.4, -0.14);
  upperGroup.add(barrelRoof);

  // Signature arched yellow & cobalt Kumogakure crest + crossed-kunai Weapon Outfitter signboard!
  const crest = createRaikageCrestAssembly(palette, 0.54);
  crest.position.set(-1.35, 4.22, 1.38);
  upperGroup.add(crest);

  const weaponSign = createSignboardPlaque(
    palette,
    palette.signWeapon,
    2.25,
    0.86,
    'Outfitter_Weapon_Signboard',
  );
  weaponSign.position.set(1.55, 4.26, 1.46);
  upperGroup.add(weaponSign);

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 2.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 24. Covered Cloud Market Hall (2x1 cells = 8m x 4m, H ~6.2m)
 * Open-sided Kumogakure mountain bazaar under vaulted blue corrugated steel trusses housing
 * 4 canvas-awning merchant stalls, wooden supply crates, hanging warm lanterns & yellow crest fascia!
 */
export function buildMarketArcade(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Covered_Market_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Chamfered sandstone market floor slab
  const floor = createBeveledSteelBlockMesh(7.84, 0.3, 3.84, palette.plazaStone, palette, {
    name: 'Market_Floor_Slab',
    cornerRadius: 0.1,
    bevelSize: 0.045,
    subtleEdges: true,
  });
  floor.position.y = 0.15;
  root.add(floor);

  // True 3D heavy structural blue-steel H-beam arcade columns + diagonal overhead knee-braces
  for (const px of [-3.55, 0, 3.55]) {
    for (const pz of [-1.62, 1.62]) {
      const p = createSteelHBeamColumn(palette, 3.72, 0.28, 0.28, palette.steelDark);
      p.position.set(px, 0.3 + 1.86, pz);
      root.add(p);

      // Diagonal steel knee-brace angling up into the roof truss beam
      const knee = makeKumoMesh(
        new THREE.BoxGeometry(0.12, 0.85, 0.14),
        palette.steelTrim,
        palette,
        { noEdges: true },
      );
      knee.position.set(px, 3.68, pz - Math.sign(pz) * 0.28);
      knee.rotation.x = Math.sign(pz) * 0.65;
      root.add(knee);
    }
  }

  // Four distinct Kumogakure merchant stalls arranged inside the open arcade (2 front-facing, 2 rear-facing)
  const stallSpecs: Array<{
    x: number;
    z: number;
    awningMat: THREE.Material;
    rotY: number;
  }> = [
    { x: -1.85, z: -0.68, awningMat: palette.tentOlive, rotY: 0 },
    { x: 1.85, z: -0.68, awningMat: palette.tentSkyBlue, rotY: 0 },
    { x: -1.85, z: 0.72, awningMat: palette.crimsonLeather, rotY: Math.PI },
    { x: 1.85, z: 0.72, awningMat: palette.raikageGold, rotY: Math.PI },
  ];

  const stallsGroup = new THREE.Group();
  stallsGroup.name = 'Market_Merchant_Stalls';

  for (let i = 0; i < stallSpecs.length; i++) {
    const s = stallSpecs[i];
    const stall = new THREE.Group();
    stall.position.set(s.x, 0.3, s.z);
    stall.rotation.y = s.rotY;

    // Chamfered timber counter table + goods crate + sloped fabric awning
    const counter = createBeveledSteelBlockMesh(2.45, 0.92, 0.82, palette.woodTimber, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.025,
      subtleEdges: true,
    });
    counter.position.y = 0.46;
    stall.add(counter);

    const clothTop = createBeveledSteelBlockMesh(2.55, 0.1, 0.92, palette.ochrePanel, palette, {
      cornerRadius: 0.035,
      bevelSize: 0.02,
      noEdges: true,
    });
    clothTop.position.y = 0.95;
    stall.add(clothTop);

    for (const px of [-1.15, 1.15]) {
      const pole = makeKumoMesh(
        new THREE.CylinderGeometry(0.04, 0.045, 2.25, 8),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      pole.position.set(px, 1.12, -0.34);
      stall.add(pole);
    }

    const awning = createBeveledSteelBlockMesh(2.68, 0.1, 1.24, s.awningMat, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    awning.position.set(0, 2.18, 0.06);
    awning.rotation.x = 0.22;
    stall.add(awning);

    const goods = createSupplyCrate(palette, 0.56, 0.44, 0.52);
    goods.position.set(i % 2 === 0 ? -0.68 : 0.68, 1.0 + 0.22, 0.02);
    stall.add(goods);

    // Woven merchandise basket + rolled colorful cloth bolts on each market counter
    const basket = makeKumoMesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.26, 14),
      palette.canyonDirt,
      palette,
      { subtleEdges: true },
    );
    basket.position.set(i % 2 === 0 ? 0.42 : -0.42, 1.13, 0.08);
    stall.add(basket);

    const bolt = makeKumoMesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.54, 10),
      i % 2 === 0 ? palette.cobaltBadge : palette.crimsonLeather,
      palette,
      { noEdges: true },
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0, 1.11, -0.14);
    stall.add(bolt);

    stallsGroup.add(stall);
  }
  root.add(stallsGroup);
  addExplode(explodeLayers, stallsGroup, 1.0);

  // Vaulted Corrugated Blue-Steel Arcade Roof Truss + Hanging Market Lanterns & Village Crest
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Market_Arcade_Roof';

  const tieBeam = createBeveledSteelBlockMesh(7.45, 0.24, 3.55, palette.steelDark, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.035,
    subtleEdges: true,
  });
  tieBeam.position.y = 4.02;
  roofGroup.add(tieBeam);

  const vault = createVaultedBlueRoof(palette, 7.85, 3.85, 1.18, 'Market_Vaulted_Roof');
  vault.position.y = 4.24;
  roofGroup.add(vault);

  // Rooftop ridge ventilator monitor seated flush into the vaulted roof crest
  const monitor = createBeveledSteelBlockMesh(5.6, 0.56, 0.95, palette.steelTrim, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.035,
    subtleEdges: true,
  });
  monitor.position.y = 5.18;
  roofGroup.add(monitor);

  // Crisp gold-framed Cloud Market plaques bracket-mounted cleanly proud of the vaulted roof eaves
  for (const sz of [-1, 1]) {
    const marketPlaque = createSignboardPlaque(
      palette,
      palette.signMarket,
      2.18,
      0.82,
      'Market_Hall_Signboard',
    );
    marketPlaque.position.set(0, 4.38, sz * 2.12);
    if (sz < 0) marketPlaque.rotation.y = Math.PI;
    roofGroup.add(marketPlaque);

    for (const bx of [-0.82, 0.82]) {
      const arm = createBeveledSteelBlockMesh(0.1, 0.12, 0.34, palette.steelDark, palette, {
        cornerRadius: 0.015,
        bevelSize: 0.01,
        noEdges: true,
      });
      arm.position.set(bx, 4.32, sz * 1.94);
      roofGroup.add(arm);
    }
  }

  // Row of warm glowing market lanterns suspended down the center aisle
  for (const lx of [-2.4, -0.8, 0.8, 2.4]) {
    const lantern = createHangingLantern(palette, 0.82);
    lantern.position.set(lx, 3.62, 0);
    roofGroup.add(lantern);
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 25. Cloud-Peak Ryokan & Tavern (2x2 cells = 8m x 8m, H ~10.2m)
 * Landmark Hidden Cloud inn combining twin curved fluted blue-steel guest wings, central ochre
 * H-beam atrium, yellow-arched noren portico, wrap-around viewing galleries & rooftop bath cupola!
 */
export function buildCloudInn(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Cloud_Peak_Ryokan_Inn';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Broad stepped beveled sandstone courtyard plinth
  const basePlinth = createBeveledSteelBlockMesh(7.75, 0.42, 7.75, palette.plazaStone, palette, {
    name: 'Ryokan_Courtyard_Plinth',
    cornerRadius: 0.14,
    bevelSize: 0.055,
    subtleEdges: true,
  });
  basePlinth.position.y = 0.21;
  root.add(basePlinth);

  // Central Ground Atrium (ochre plaster + bold chamfered corners)
  const atrium = createBeveledSteelBlockMesh(4.4, 3.4, 5.4, palette.ochrePanel, palette, {
    name: 'Ryokan_Central_Atrium',
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  atrium.position.set(0, 0.42 + 1.7, -0.55);
  root.add(atrium);

  // Twin Flanking Ground Fluted Blue-Steel Curved Guest Wings (beveled drums!)
  for (const sx of [-2.45, 2.45]) {
    const wing = createBeveledSteelDrumMesh(1.68, 1.54, 3.45, palette.steelHull, palette, {
      name: 'Ryokan_Lower_Guest_Wing',
      radialSegs: 26,
      bevel: 0.06,
    });
    wing.position.set(sx, 0.42 + 1.725, -0.45);
    root.add(wing);

    const winRing = makeKumoMesh(
      new THREE.CylinderGeometry(1.69, 1.62, 1.12, 26, 1, true),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    winRing.position.set(sx, 2.25, -0.45);
    root.add(winRing);
  }

  // Dramatic Front Portico Entrance: Yellow-trimmed arch, hanging crimson noren & twin gate lanterns
  const porticoRoof = createVaultedBlueRoof(palette, 3.45, 2.05, 0.58, 'Ryokan_Entry_Portico');
  porticoRoof.position.set(0, 3.25, 2.75);
  root.add(porticoRoof);

  for (const sx of [-1.42, 1.42]) {
    const col = createSteelHBeamColumn(palette, 2.85, 0.26, 0.26, palette.steelDark);
    col.position.set(sx, 0.42 + 1.425, 3.45);
    root.add(col);

    const l = createHangingLantern(palette, 0.92);
    l.position.set(sx, 2.65, 3.55);
    root.add(l);

    // Entry courtyard chamfered stone bollard lanterns flanking the grand ryokan steps
    const bollard = createBeveledSteelBlockMesh(0.36, 0.76, 0.36, palette.plazaStone, palette, {
      cornerRadius: 0.04,
      bevelSize: 0.025,
      subtleEdges: true,
    });
    bollard.position.set(sx * 1.42, 0.42 + 0.38, 3.55);
    root.add(bollard);

    const glowTop = createBeveledSteelBlockMesh(0.24, 0.22, 0.24, palette.beaconGlow, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      noEdges: true,
    });
    glowTop.position.set(sx * 1.42, 0.42 + 0.86, 3.55);
    root.add(glowTop);
  }

  // Wide front entrance chamfered stone step landing
  const frontStep = createBeveledSteelBlockMesh(2.9, 0.22, 0.65, palette.plazaStone, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  frontStep.position.set(0, 0.11, 3.72);
  root.add(frontStep);

  // Recessed glowing tavern doorway & crimson noren curtains
  const tavernGlow = makeKumoMesh(
    new THREE.BoxGeometry(2.15, 2.15, 0.14),
    palette.beaconGlow,
    palette,
    { noEdges: true },
  );
  tavernGlow.position.set(0, 1.55, 2.18);
  root.add(tavernGlow);

  for (let i = 0; i < 3; i++) {
    const noren = makeKumoMesh(
      new THREE.BoxGeometry(0.68, 0.82, 0.06),
      palette.crimsonLeather,
      palette,
      { subtleEdges: true },
    );
    noren.position.set(-0.76 + i * 0.76, 2.48, 3.42);
    root.add(noren);
  }

  // Second Story: Expanded Fluted Blue-Steel Guest Gallery + Wrap-around Viewing Balconies
  const upperGroup = new THREE.Group();
  upperGroup.name = 'Ryokan_Upper_Guest_Floor';

  const upperDeck = createBeveledSteelBlockMesh(7.2, 0.24, 6.2, palette.steelDark, palette, {
    cornerRadius: 0.12,
    bevelSize: 0.04,
    subtleEdges: true,
  });
  upperDeck.position.set(0, 3.92, -0.45);
  upperGroup.add(upperDeck);

  const yellowGalleryRim = createBeveledSteelBlockMesh(7.35, 0.18, 6.35, palette.raikageGold, palette, {
    cornerRadius: 0.1,
    bevelSize: 0.03,
    noEdges: true,
  });
  yellowGalleryRim.position.set(0, 4.06, -0.45);
  upperGroup.add(yellowGalleryRim);

  const upperCenter = createBeveledSteelBlockMesh(4.2, 2.75, 4.8, palette.steelHull, palette, {
    name: 'Ryokan_Upper_Atrium',
    cornerRadius: 0.1,
    bevelSize: 0.045,
  });
  upperCenter.position.set(0, 5.45, -0.55);
  upperGroup.add(upperCenter);

  const upperWin = makeKumoMesh(
    new THREE.BoxGeometry(4.28, 1.24, 4.88),
    palette.windowGrid,
    palette,
    { subtleEdges: true },
  );
  upperWin.position.set(0, 5.52, -0.55);
  upperGroup.add(upperWin);

  // Twin upper outward-flaring fluted drum suites
  for (const sx of [-2.45, 2.45]) {
    const suite = createLatheHullMesh(
      palette,
      [
        [0.0, 3.95],
        [1.56, 4.05],
        [1.82, 5.1],
        [1.92, 6.45],
        [1.9, 6.76],
        [1.82, 6.86],
        [0.0, 6.86],
      ],
      palette.steelHull,
      { segments: 26, name: 'Ryokan_Upper_Suite_Drum' },
    );
    suite.position.set(sx, 0, -0.45);
    upperGroup.add(suite);

    const suiteWin = makeKumoMesh(
      new THREE.CylinderGeometry(1.9, 1.8, 1.15, 26, 1, true),
      palette.windowGrid,
      palette,
      { noEdges: true },
    );
    suiteWin.position.set(sx, 5.55, -0.45);
    upperGroup.add(suiteWin);

    // Signature hanging vertical steel tension rods under each flared drum suite
    for (let r = 0; r < 6; r++) {
      const ang = (r / 6) * Math.PI * 2;
      const tie = makeKumoMesh(
        new THREE.CylinderGeometry(0.022, 0.022, 1.05, 6),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      tie.position.set(sx + Math.sin(ang) * 1.62, 4.48, -0.45 + Math.cos(ang) * 1.62);
      upperGroup.add(tie);
    }
  }

  // Front second-story viewing balcony railing + Kumogakure crest sign + flanking white banners
  const frontRail = createStraightRailing(palette, 3.8, 0.72, 6);
  frontRail.position.set(0, 4.15, 2.52);
  upperGroup.add(frontRail);

  const innCrest = createRaikageCrestAssembly(palette, 0.58);
  innCrest.position.set(0, 5.72, 1.98);
  upperGroup.add(innCrest);

  for (const bx of [-1.25, 1.25]) {
    const banner = makeKumoMesh(
      new THREE.BoxGeometry(0.46, 1.38, 0.04),
      palette.bannerWhite,
      palette,
      { subtleEdges: true },
    );
    banner.position.set(bx, 5.65, 1.94);
    banner.rotation.z = -Math.sign(bx) * 0.16;
    upperGroup.add(banner);
  }

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 1.8);

  // Tiered Roof & Rooftop Hot-Spring Bath Cupola (y = 6.85 .. 10.2)
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Ryokan_Roof_Cupola';

  const mainRoof = createVaultedBlueRoof(palette, 5.2, 5.65, 1.15, 'Ryokan_Main_Roof');
  mainRoof.position.set(0, 7.05, -0.55);
  roofGroup.add(mainRoof);

  // Flanking wing beveled umbrella roofs
  for (const sx of [-2.45, 2.45]) {
    const cap = createBeveledSteelDrumMesh(1.75, 2.15, 0.62, palette.corrugatedRoof, palette, {
      radialSegs: 26,
      bevel: 0.06,
      subtleEdges: true,
    });
    cap.position.set(sx, 7.12, -0.45);
    roofGroup.add(cap);
  }

  // Rooftop hot-spring steam observatory cupola + glowing transom band + pinnacle
  const cupolaBase = createBeveledSteelDrumMesh(1.25, 1.42, 0.88, palette.steelHull, palette, {
    name: 'Ryokan_Bath_Cupola',
    radialSegs: 24,
    bevel: 0.06,
  });
  cupolaBase.position.set(0, 8.28, -0.55);
  roofGroup.add(cupolaBase);

  const cupolaGlow = makeKumoMesh(
    new THREE.CylinderGeometry(1.3, 1.3, 0.34, 24),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  cupolaGlow.position.set(0, 8.38, -0.55);
  roofGroup.add(cupolaGlow);

  const cupolaRoof = makeKumoMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(1.62, -0.46),
        new THREE.Vector2(1.44, -0.22),
        new THREE.Vector2(1.02, 0.08),
        new THREE.Vector2(0.48, 0.34),
        new THREE.Vector2(0, 0.46),
      ],
      24,
    ),
    palette.steelDark,
    palette,
    { subtleEdges: true },
  );
  cupolaRoof.position.set(0, 9.15, -0.55);
  roofGroup.add(cupolaRoof);

  const finial = makeKumoMesh(
    new THREE.SphereGeometry(0.18, 10, 8),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  finial.position.set(0, 9.68, -0.55);
  roofGroup.add(finial);

  // Stylized rising white hot-spring steam puffs drifting around the rooftop bath cupola
  for (const [px, py, pz, r] of [
    [1.15, 8.95, -0.25, 0.34],
    [1.45, 9.38, -0.1, 0.28],
    [-1.18, 8.85, -0.85, 0.3],
    [-1.42, 9.28, -0.95, 0.24],
  ]) {
    const puff = makeKumoMesh(
      new THREE.SphereGeometry(r, 12, 10),
      palette.cloudWhite,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    puff.scale.set(1.2, 0.85, 1.1);
    puff.position.set(px, py, pz);
    roofGroup.add(puff);
  }

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 3.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 26. Lightning-Steel Forge (2x1 cells = 8m x 4m, H ~7.6m)
 * Industrial Kumogakure weaponsmith & artisan workshop: ochre H-beam bays, wide ribbed shutter door,
 * glowing forge hearth alcove + anvil workdeck under steel canopy, clerestory roof & twin exhaust stacks!
 */
export function buildForgeWorkshop(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Lightning_Steel_Forge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Heavy industrial chamfered stone work pad
  const pad = createBeveledSteelBlockMesh(7.8, 0.34, 3.8, palette.plazaStone, palette, {
    name: 'Forge_Base_Pad',
    cornerRadius: 0.12,
    bevelSize: 0.045,
    subtleEdges: true,
  });
  pad.position.y = 0.17;
  root.add(pad);

  // Main Ochre H-Beam Forge Hall (left & center bays)
  const hall = createBeveledSteelBlockMesh(5.2, 3.55, 3.05, palette.ochrePanel, palette, {
    name: 'Forge_Workshop_Hall',
    cornerRadius: 0.08,
    bevelSize: 0.035,
  });
  hall.position.set(-1.05, 0.34 + 1.775, -0.15);
  root.add(hall);

  // True 3D heavy dark-steel structural H-beams along the workshop
  for (const bx of [-3.62, -1.05, 1.52]) {
    for (const bz of [-1.66, 1.38]) {
      const col = createSteelHBeamColumn(palette, 3.65, 0.28, 0.28, palette.steelDark);
      col.position.set(bx, 0.34 + 1.825, bz);
      root.add(col);
    }
  }

  // Wide corrugated beveled steel shutter door on left bay
  const shutter = createBeveledSteelBlockMesh(2.1, 2.45, 0.18, palette.steelHull, palette, {
    name: 'Forge_Shutter_Door',
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  shutter.position.set(-2.32, 0.34 + 1.225, 1.4);
  root.add(shutter);

  const warningBeam = createBeveledSteelBlockMesh(2.26, 0.18, 0.22, palette.raikageGold, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.02,
    noEdges: true,
  });
  warningBeam.position.set(-2.32, 2.86, 1.44);
  root.add(warningBeam);

  // Glowing orange-red ember furnace hearth + sloped heavy dark-steel chimney hood
  const furnaceFrame = createBeveledSteelBlockMesh(1.72, 1.48, 0.24, palette.steelDark, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  furnaceFrame.position.set(0.24, 1.42, 1.4);
  root.add(furnaceFrame);

  const furnaceGlow = makeKumoMesh(
    new THREE.BoxGeometry(1.38, 1.06, 0.28),
    palette.emberGlow,
    palette,
    { name: 'Forge_Furnace_Glow', noEdges: true },
  );
  furnaceGlow.position.set(0.24, 1.38, 1.43);
  root.add(furnaceGlow);

  // Heavy industrial sloped steel fume hood + vertical exhaust flue duct up into the roof eave
  const fumeHood = makeKumoMesh(
    new THREE.CylinderGeometry(0.42, 1.08, 0.72, 4),
    palette.steelDark,
    palette,
    { name: 'Forge_Fume_Hood', subtleEdges: true },
  );
  fumeHood.rotation.y = Math.PI / 4;
  fumeHood.position.set(0.24, 2.52, 1.62);
  root.add(fumeHood);

  const hoodFlue = createBeveledSteelBlockMesh(0.46, 1.15, 0.44, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  hoodFlue.position.set(0.24, 3.38, 1.56);
  root.add(hoodFlue);

  // Right Open-Air Anvil & Quenching Work Bay under heavy cantilevered steel canopy (true 3D H-beams!)
  const bayCols = [
    [3.58, -1.68],
    [3.58, 1.42],
  ];
  for (const [cx, cz] of bayCols) {
    const col = createSteelHBeamColumn(palette, 3.72, 0.26, 0.26, palette.steelDark);
    col.position.set(cx, 0.34 + 1.86, cz);
    root.add(col);
  }

  // Iron Anvil on timber stump + red-hot forged blade & smithy hammer + quenching trough & pressure tank
  const stump = createBeveledSteelDrumMesh(0.32, 0.36, 0.62, palette.woodTimber, palette, {
    radialSegs: 16,
    bevel: 0.035,
    subtleEdges: true,
  });
  stump.position.set(2.55, 0.34 + 0.31, 0.25);
  root.add(stump);

  const anvil = createBeveledSteelBlockMesh(0.86, 0.32, 0.34, palette.ironWeight, palette, {
    name: 'Smithy_Iron_Anvil',
    cornerRadius: 0.05,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  anvil.position.set(2.55, 0.34 + 0.78, 0.25);
  root.add(anvil);

  // Red-hot glowing blade resting atop the anvil + smithy hammer
  const hotBlade = makeKumoMesh(
    new THREE.BoxGeometry(0.76, 0.045, 0.11),
    palette.emberGlow,
    palette,
    { name: 'Forged_Hot_Blade', noEdges: true },
  );
  hotBlade.position.set(2.52, 0.34 + 0.965, 0.25);
  hotBlade.rotation.y = 0.28;
  root.add(hotBlade);

  const hammerHandle = makeKumoMesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8),
    palette.woodTimber,
    palette,
    { noEdges: true },
  );
  hammerHandle.rotation.z = Math.PI / 2;
  hammerHandle.rotation.y = -0.5;
  hammerHandle.position.set(2.74, 0.34 + 0.965, 0.34);
  root.add(hammerHandle);

  const hammerHead = makeKumoMesh(
    new THREE.BoxGeometry(0.14, 0.12, 0.18),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  hammerHead.position.set(2.88, 0.34 + 0.985, 0.42);
  hammerHead.rotation.y = -0.5;
  root.add(hammerHead);

  const trough = createBeveledSteelBlockMesh(0.95, 0.62, 0.68, palette.steelTrim, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  trough.position.set(2.65, 0.34 + 0.31, -0.85);
  root.add(trough);

  // Cylindrical beveled steel pressure/cooling boiler tank beside the work bay
  const boilerTank = createBeveledSteelDrumMesh(0.42, 0.42, 2.25, palette.steelHull, palette, {
    name: 'Forge_Boiler_Tank',
    radialSegs: 20,
    bevel: 0.06,
    subtleEdges: true,
  });
  boilerTank.position.set(1.92, 0.34 + 1.125, -1.18);
  root.add(boilerTank);

  const boilerBand = createBeveledSteelDrumMesh(0.45, 0.45, 0.16, palette.raikageGold, palette, {
    radialSegs: 20,
    bevel: 0.025,
    noEdges: true,
  });
  boilerBand.position.set(1.92, 0.34 + 1.55, -1.18);
  root.add(boilerBand);

  const crate = createSupplyCrate(palette, 0.78, 0.64, 0.72);
  crate.position.set(3.25, 0.34 + 0.32, 1.05);
  root.add(crate);

  // Roof & Twin Braced Steel-Blue Exhaust Smokestacks + Clerestory Monitor
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Forge_Roof_Stacks';

  const roofVault = createVaultedBlueRoof(palette, 7.65, 3.65, 0.88, 'Forge_Main_Roof');
  roofVault.position.set(0, 4.02, -0.15);
  roofGroup.add(roofVault);

  // Clerestory golden-grid vent lantern seated solidly into the roof crest
  const clerestory = makeKumoMesh(
    new THREE.BoxGeometry(4.4, 0.72, 1.08),
    palette.windowGrid,
    palette,
    { subtleEdges: true },
  );
  clerestory.position.set(-1.05, 4.86, -0.15);
  roofGroup.add(clerestory);

  const clerestoryCap = createBeveledSteelBlockMesh(4.65, 0.16, 1.32, palette.steelDark, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  clerestoryCap.position.set(-1.05, 5.28, -0.15);
  roofGroup.add(clerestoryCap);

  // Twin towering fluted beveled steel exhaust smokestacks with yellow safety bands & brace
  for (const sx of [1.85, 2.95]) {
    const stack = createBeveledSteelDrumMesh(0.32, 0.42, 3.65, palette.steelHull, palette, {
      name: 'Forge_Exhaust_Stack',
      radialSegs: 20,
      bevel: 0.04,
      subtleEdges: true,
    });
    stack.position.set(sx, 5.68, -0.78);
    roofGroup.add(stack);

    const band = createBeveledSteelDrumMesh(0.35, 0.36, 0.24, palette.raikageGold, palette, {
      radialSegs: 20,
      bevel: 0.025,
      noEdges: true,
    });
    band.position.set(sx, 6.85, -0.78);
    roofGroup.add(band);

    const lip = createBeveledSteelDrumMesh(0.4, 0.33, 0.2, palette.steelDark, palette, {
      radialSegs: 20,
      bevel: 0.03,
      noEdges: true,
    });
    lip.position.set(sx, 7.52, -0.78);
    roofGroup.add(lip);
  }

  const stackBrace = makeKumoMesh(
    new THREE.BoxGeometry(1.15, 0.14, 0.14),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  stackBrace.position.set(2.4, 6.35, -0.78);
  roofGroup.add(stackBrace);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 2.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}
