import * as THREE from 'three';
import { KonohaPieceId } from './narutoKitSpecs';
import { KonohaMaterialPalette } from './konohaMaterials';
import { BuiltNarutoPiece } from './buildHiddenCloudPieces';
import {
  makeKonohaMesh,
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createKonohaHipRoof,
  createKonohaConicalRoof,
  createKonohaConicalSkirtRoof,
  createKonohaCliffCrag,
  createFireCrestMedallion,
  createKonohaPortal,
  createKonohaPipeCluster,
  createKonohaTree,
  createKonohaLantern,
  createKonohaBanner,
  createKonohaSignboard,
} from './konohaGeometryHelpers';
import { buildHiddenLeafDistrictPiece } from './buildHiddenLeafDistrictPieces';

// ============================================================================
// 1. HOKAGE RESIDENCE MANSION (konohaHokageMansion, 3x3, H 18.2m)
//    1:1 Anime Silhouette (image_87e80f67.png & image_5f243f08.png):
//    - Wide circular vermilion fortress rotunda with THREE frustum kawara-tile
//      eave skirt rings (createKonohaConicalSkirtRoof), NOT a wizard cone!
//    - Flat circular rooftop battle/observation arena deck ringed by a segmented
//      white parapet balustrade, a raised front '火' (Hi / Fire) kanji gable
//      shield at the upper roof crown, and a compact rear-center skylight cupola.
//    - Sweeping East & West 2-story hipped-roof administrative wings + twin
//      multi-tier cylindrical flanking watch turrets.
//    - Grand 2-tier front ceremonial entrance portico & walled forecourt compound.
// ============================================================================
function buildHokageMansion(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // 1. Stepped stone citadel podium & walled front forecourt plaza
  const basePad = createBeveledKonohaBlockMesh(22.4, 0.7, 22.0, palette.cobbleStreet, palette, {
    cornerRadius: 0.65,
    bevel: 0.1,
    skipArchTrim: true,
  });
  basePad.position.y = 0.35;
  g.add(basePad);

  const rotundaPodium = createBeveledKonohaDrumMesh(9.4, 9.9, 1.15, palette.stoneDark, palette, {
    radialSegments: 36,
    subtleEdges: true,
    bevel: 0.09,
    skipArchTrim: true,
  });
  rotundaPodium.position.set(0, 1.25, -0.7);
  g.add(rotundaPodium);

  // Enclosing red-and-white forecourt compound walls around the front plaza (+Z)
  for (const sx of [-1, 1]) {
    const frontWall = createBeveledKonohaBlockMesh(6.2, 2.1, 0.72, palette.vermilionWall, palette, {
      cornerRadius: 0.12,
      bevel: 0.04,
      skipArchTrim: true,
    });
    frontWall.position.set(sx * 6.5, 1.75, 9.5);
    g.add(frontWall);

    const frontWallCoping = createBeveledKonohaBlockMesh(
      6.5,
      0.34,
      0.98,
      palette.vermilionRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.1, bevel: 0.03, skipArchTrim: true },
    );
    frontWallCoping.position.set(sx * 6.5, 2.92, 9.5);
    g.add(frontWallCoping);

    const sideWall = createBeveledKonohaBlockMesh(0.72, 2.1, 7.6, palette.vermilionWall, palette, {
      cornerRadius: 0.12,
      bevel: 0.04,
      skipArchTrim: true,
    });
    sideWall.position.set(sx * 9.5, 1.75, 5.9);
    g.add(sideWall);

    const sideWallCoping = createBeveledKonohaBlockMesh(
      0.98,
      0.34,
      7.9,
      palette.vermilionRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.1, bevel: 0.03, skipArchTrim: true },
    );
    sideWallCoping.position.set(sx * 9.5, 2.92, 5.9);
    g.add(sideWallCoping);

    // Forecourt gate pillars flanking the central approach
    const gatePier = createBeveledKonohaBlockMesh(1.15, 2.8, 1.15, palette.stoneLight, palette, {
      cornerRadius: 0.14,
      bevel: 0.05,
      skipArchTrim: true,
    });
    gatePier.position.set(sx * 3.3, 2.1, 9.5);
    g.add(gatePier);

    const pierCap = createKonohaHipRoof(
      palette,
      1.55,
      1.55,
      0.65,
      palette.vermilionRoof,
      `Hokage_Forecourt_Pier_Cap_${sx}`,
    );
    pierCap.position.set(sx * 3.3, 3.5, 9.5);
    g.add(pierCap);
  }

  // 2. Sweeping East & West 2-Story Administrative Side Wings (as seen in image_5f243f08.png!)
  for (const sx of [-1, 1]) {
    const wingLow = createBeveledKonohaBlockMesh(5.2, 3.8, 6.4, palette.vermilionWall, palette, {
      cornerRadius: 0.22,
      bevel: 0.06,
    });
    wingLow.position.set(sx * 7.6, 3.6, 0.8);
    g.add(wingLow);

    const wingMidSkirt = createKonohaHipRoof(
      palette,
      6.0,
      7.2,
      1.15,
      palette.vermilionRoof,
      `Hokage_SideWing_LowerRoof_${sx}`,
    );
    wingMidSkirt.position.set(sx * 7.6, 5.45, 0.8);
    g.add(wingMidSkirt);

    const wingHigh = createBeveledKonohaBlockMesh(4.2, 2.8, 5.2, palette.plasterWall, palette, {
      cornerRadius: 0.18,
      bevel: 0.05,
    });
    wingHigh.position.set(sx * 7.5, 7.4, 0.8);
    g.add(wingHigh);

    // White perimeter railing around the 2nd floor of each administrative side wing
    const wingRail = createBeveledKonohaBlockMesh(4.9, 0.55, 5.9, palette.stoneLight, palette, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevel: 0.03,
      skipArchTrim: true,
    });
    wingRail.position.set(sx * 7.5, 6.45, 0.8);
    g.add(wingRail);

    const wingTopRoof = createKonohaHipRoof(
      palette,
      5.2,
      6.2,
      1.55,
      palette.vermilionRoof,
      `Hokage_SideWing_TopRoof_${sx}`,
    );
    wingTopRoof.position.set(sx * 7.5, 8.8, 0.8);
    g.add(wingTopRoof);

    // Side wing shoji windows
    for (const wz of [-1.0, 0.8, 2.6]) {
      const wWin = createBeveledKonohaBlockMesh(0.22, 1.1, 1.05, palette.shojiWindow, palette, {
        noEdges: true,
      });
      wWin.position.set(sx * 9.62, 7.5, wz);
      g.add(wWin);
    }
  }

  // 3. Twin Multi-Tier Cylindrical Flanking Watch Turrets (East & West rear flanks)
  for (const sx of [-1, 1]) {
    const tx = sx * 7.75;
    const tz = -4.2;
    const turretLower = createBeveledKonohaDrumMesh(
      2.35,
      2.55,
      7.2,
      palette.vermilionWall,
      palette,
      { radialSegments: 28, subtleEdges: true, bevel: 0.07 },
    );
    turretLower.position.set(tx, 5.3, tz);
    g.add(turretLower);

    const turretMidSkirt = createKonohaConicalSkirtRoof(
      palette,
      3.05,
      1.95,
      1.05,
      palette.vermilionRoof,
      { radialSegments: 28, studCount: 12, name: `Hokage_Turret_MidSkirt_${sx}` },
    );
    turretMidSkirt.position.set(tx, 8.75, tz);
    g.add(turretMidSkirt);

    const turretUpper = createBeveledKonohaDrumMesh(
      1.95,
      2.05,
      3.4,
      palette.vermilionWall,
      palette,
      { radialSegments: 28, subtleEdges: true, bevel: 0.06 },
    );
    turretUpper.position.set(tx, 11.1, tz);
    g.add(turretUpper);

    const turretBalcony = createBeveledKonohaDrumMesh(
      2.38,
      2.22,
      0.52,
      palette.stoneLight,
      palette,
      { radialSegments: 28, noEdges: true, skipArchTrim: true },
    );
    turretBalcony.position.set(tx, 12.75, tz);
    g.add(turretBalcony);

    const turretRoof = createKonohaConicalRoof(palette, 2.75, 2.35, palette.vermilionRoof, {
      withFinial: true,
      radialSegments: 28,
      name: `Hokage_Turret_Roof_${sx}`,
    });
    turretRoof.position.set(tx, 12.95, tz);
    g.add(turretRoof);
  }

  // 4. Broad Central Circular Vermilion Palace Rotunda — TIER 1 (Lower Drum + Frustum Skirt Roof)
  const rotZ = -0.7;
  const lowerDrum = createBeveledKonohaDrumMesh(7.6, 7.95, 4.4, palette.vermilionWall, palette, {
    radialSegments: 36,
    subtleEdges: true,
    bevel: 0.09,
  });
  lowerDrum.position.set(0, 4.0, rotZ);
  g.add(lowerDrum);

  const lowerSkirtRoof = createKonohaConicalSkirtRoof(
    palette,
    8.85,
    6.45,
    1.45,
    palette.vermilionRoof,
    { radialSegments: 36, studCount: 24, name: 'Hokage_Lower_Skirt_Roof' },
  );
  lowerSkirtRoof.position.set(0, 6.05, rotZ);
  g.add(lowerSkirtRoof);

  // 5. TIER 2 (Middle Rotunda Drum + White Perimeter Balcony Rail + Middle Frustum Skirt Roof)
  const midBalconyRing = makeKonohaMesh(
    new THREE.TorusGeometry(6.85, 0.14, 10, 36),
    palette.stoneLight,
    palette,
    { noEdges: true },
  );
  midBalconyRing.rotation.x = Math.PI * 0.5;
  midBalconyRing.position.set(0, 7.75, rotZ);
  g.add(midBalconyRing);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const post = createBeveledKonohaDrumMesh(0.09, 0.1, 0.62, palette.stoneLight, palette, {
      radialSegments: 10,
      noEdges: true,
      skipArchTrim: true,
    });
    post.position.set(Math.sin(a) * 6.85, 7.45, rotZ + Math.cos(a) * 6.85);
    g.add(post);
  }

  const midDrum = createBeveledKonohaDrumMesh(6.25, 6.5, 3.7, palette.vermilionWall, palette, {
    radialSegments: 36,
    subtleEdges: true,
    bevel: 0.08,
  });
  midDrum.position.set(0, 9.1, rotZ);
  g.add(midDrum);

  const midSkirtRoof = createKonohaConicalSkirtRoof(
    palette,
    7.45,
    5.25,
    1.35,
    palette.vermilionRoof,
    { radialSegments: 36, studCount: 22, name: 'Hokage_Mid_Skirt_Roof' },
  );
  midSkirtRoof.position.set(0, 10.8, rotZ);
  g.add(midSkirtRoof);

  // 6. TIER 3 (Upper Hokage Office Drum + Upper Crown Frustum Skirt Roof)
  const upperDrum = createBeveledKonohaDrumMesh(5.15, 5.4, 3.3, palette.vermilionWall, palette, {
    radialSegments: 36,
    subtleEdges: true,
    bevel: 0.08,
  });
  upperDrum.position.set(0, 13.0, rotZ);
  g.add(upperDrum);

  // Illuminated shoji window rings across all 3 circular tiers (including the Hokage's panoramic office bay!)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);

    if ( !(Math.abs(sinA) < 0.35 && cosA > 0) ) {
      const win1 = createBeveledKonohaBlockMesh(1.15, 1.15, 0.26, palette.shojiWindow, palette, {
        noEdges: true,
      });
      win1.position.set(sinA * 7.62, 4.1, rotZ + cosA * 7.62);
      win1.rotation.y = a;
      g.add(win1);
    }

    const win2 = createBeveledKonohaBlockMesh(1.05, 1.1, 0.26, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win2.position.set(sinA * 6.26, 9.15, rotZ + cosA * 6.26);
    win2.rotation.y = a;
    g.add(win2);

    const win3 = createBeveledKonohaBlockMesh(0.98, 1.1, 0.26, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win3.position.set(sinA * 5.16, 13.05, rotZ + cosA * 5.16);
    win3.rotation.y = a;
    g.add(win3);
  }

  // Upper Crown Conical Skirt Roof surrounding the flat circular rooftop battle/observation arena!
  const crownSkirtRoof = createKonohaConicalSkirtRoof(
    palette,
    6.35,
    4.35,
    1.35,
    palette.vermilionRoof,
    { radialSegments: 36, studCount: 20, name: 'Hokage_Crown_Skirt_Roof' },
  );
  crownSkirtRoof.position.set(0, 14.5, rotZ);
  g.add(crownSkirtRoof);

  // 7. THE ICONIC FLAT CIRCULAR ROOFTOP OBSERVATION / BATTLE ARENA DECK!
  //    (Where Hiruzen fought Orochimaru and where the Hokage overlooks the village!)
  const rooftopArenaDeck = createBeveledKonohaDrumMesh(
    4.65,
    4.55,
    0.45,
    palette.stoneLight,
    palette,
    { radialSegments: 36, subtleEdges: true, bevel: 0.06, skipArchTrim: true },
  );
  rooftopArenaDeck.position.set(0, 15.85, rotZ);
  g.add(rooftopArenaDeck);

  const rooftopTiledFloor = createBeveledKonohaDrumMesh(
    4.35,
    4.35,
    0.14,
    palette.cobbleStreet,
    palette,
    { radialSegments: 36, noEdges: true, skipArchTrim: true },
  );
  rooftopTiledFloor.position.set(0, 16.12, rotZ);
  g.add(rooftopTiledFloor);

  // Segmented white rooftop perimeter parapet railing & stone pillars (1:1 to image_5f243f08.png!)
  const topRailRing = makeKonohaMesh(
    new THREE.TorusGeometry(4.5, 0.14, 10, 36),
    palette.stoneLight,
    palette,
    { noEdges: true },
  );
  topRailRing.rotation.x = Math.PI * 0.5;
  topRailRing.position.set(0, 16.82, rotZ);
  g.add(topRailRing);

  const lowerParapetWall = makeKonohaMesh(
    new THREE.CylinderGeometry(4.52, 4.52, 0.42, 32, 1, true),
    palette.stoneLight,
    palette,
    { noEdges: true },
  );
  lowerParapetWall.position.set(0, 16.28, rotZ);
  g.add(lowerParapetWall);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const pillar = createBeveledKonohaBlockMesh(0.28, 0.88, 0.28, palette.stoneLight, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    pillar.position.set(Math.sin(a) * 4.5, 16.48, rotZ + Math.cos(a) * 4.5);
    pillar.rotation.y = a;
    g.add(pillar);
  }

  // Raised Front Rooftop Parapet Gable Shield + Giant Circular '火' (Hi / Fire) Kanji Medallion!
  const fireShieldWall = createBeveledKonohaBlockMesh(
    4.4,
    3.1,
    0.85,
    palette.vermilionWall,
    palette,
    { cornerRadius: 0.2, bevel: 0.06, skipArchTrim: true },
  );
  fireShieldWall.position.set(0, 16.92, rotZ + 4.45);
  g.add(fireShieldWall);

  const fireShieldHood = createKonohaHipRoof(
    palette,
    5.1,
    1.55,
    0.85,
    palette.vermilionRoof,
    'Hokage_Fire_Shield_Hood',
  );
  fireShieldHood.position.set(0, 18.38, rotZ + 4.45);
  g.add(fireShieldHood);

  const fireMedallion = createFireCrestMedallion(palette, 1.48, 'Hokage_Fire_Medallion');
  fireMedallion.position.set(0, 16.96, rotZ + 4.94);
  g.add(fireMedallion);

  // Compact rear-center rooftop command cupola / skylight rotunda on the flat arena deck
  const roofCupola = createBeveledKonohaDrumMesh(1.75, 1.9, 1.55, palette.plasterWall, palette, {
    radialSegments: 28,
    subtleEdges: true,
    bevel: 0.05,
  });
  roofCupola.position.set(0, 16.85, rotZ - 0.85);
  g.add(roofCupola);

  const roofCupolaCap = createKonohaConicalRoof(palette, 2.25, 1.45, palette.vermilionRoof, {
    withFinial: true,
    radialSegments: 28,
    name: 'Hokage_Rooftop_Cupola_Cap',
  });
  roofCupolaCap.position.set(0, 17.55, rotZ - 0.85);
  g.add(roofCupolaCap);

  // 8. Two-Tier Grand Front Ceremonial Entrance Portico (+Z)
  const frontPorticoLow = createBeveledKonohaBlockMesh(
    6.4,
    4.2,
    3.6,
    palette.vermilionWall,
    palette,
    { cornerRadius: 0.22, bevel: 0.06 },
  );
  frontPorticoLow.position.set(0, 3.8, 6.4);
  g.add(frontPorticoLow);

  const frontPorticoMidRoof = createKonohaHipRoof(
    palette,
    7.4,
    4.4,
    1.35,
    palette.vermilionRoof,
    'Hokage_Portico_Lower_Roof',
  );
  frontPorticoMidRoof.position.set(0, 5.85, 6.4);
  g.add(frontPorticoMidRoof);

  const frontPorticoHigh = createBeveledKonohaBlockMesh(
    4.8,
    2.6,
    2.8,
    palette.plasterWall,
    palette,
    { cornerRadius: 0.18, bevel: 0.05 },
  );
  frontPorticoHigh.position.set(0, 7.6, 6.1);
  g.add(frontPorticoHigh);

  const frontPorticoTopRoof = createKonohaHipRoof(
    palette,
    5.8,
    3.6,
    1.45,
    palette.vermilionRoof,
    'Hokage_Portico_Top_Roof',
  );
  frontPorticoTopRoof.position.set(0, 8.85, 6.1);
  g.add(frontPorticoTopRoof);

  const mainPortal = createKonohaPortal(palette, 2.8, 2.9, 0.85, 'Hokage_Main_Portal', {
    withTiledHood: true,
    withSteps: true,
  });
  mainPortal.position.set(0, 1.7, 8.25);
  g.add(mainPortal);

  for (const sx of [-2.4, 2.4]) {
    const banner = createKonohaBanner(palette, 0.75, 2.5, `Hokage_Banner_${sx}`);
    banner.position.set(sx, 3.6, 8.35);
    g.add(banner);
  }

  // Animated summit beacon
  const beacon = makeKonohaMesh(
    new THREE.SphereGeometry(0.26, 12, 10),
    palette.lanternGlow,
    palette,
    { noEdges: true, castShadow: false },
  );
  beacon.position.set(0, 19.35, rotZ - 0.85);
  g.add(beacon);
  out.animatedBeacons.push(beacon);
  out.explodeLayers.push(
    { obj: midDrum, baseY: midDrum.position.y, lift: 1.6 },
    { obj: upperDrum, baseY: upperDrum.position.y, lift: 3.0 },
    { obj: rooftopArenaDeck, baseY: rooftopArenaDeck.position.y, lift: 4.4 },
  );
}

// ============================================================================
// 2. HOKAGE MONUMENT ROCK FACES (konohaHokageMonument, 3x2, H 17.5m)
//    1:1 Anime Silhouette (image_87e80f67.png & image_5f243f08.png):
//    Jagged, craggy multi-faceted sandstone mountain cliff escarpment (NOT a
//    rectangular box!) carved with 4 LARGE, deep-relief chiseled 3D stone faces
//    of the First through Fourth Hokage (Hashirama, Tobirama, Hiruzen, Minato)
//    at natural cliff-face angles and crowned with a lush Land of Fire forest!
// ============================================================================
function buildHokageMonument(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // 1. Craggy lower canyon talus base & jagged lateral rock spurs (NO rectangular box columns!)
  const talusSpurs: Array<[number, number, number, number, number, number]> = [
    [-7.4, 0.7, 3.8, 2.9, 8.8, 101],
    [-2.5, 1.0, 4.2, 3.3, 9.4, 113],
    [2.5, 1.0, 4.2, 3.3, 9.2, 127],
    [7.4, 0.7, 3.8, 2.9, 8.6, 139],
    [-9.1, -0.1, 2.6, 1.9, 13.8, 151],
    [9.1, -0.1, 2.6, 1.9, 13.6, 163],
  ];
  for (let i = 0; i < talusSpurs.length; i++) {
    const [cx, cz, baseR, topR, h, seed] = talusSpurs[i];
    const spur = createKonohaCliffCrag(palette, {
      baseRadius: baseR,
      topRadius: topR,
      height: h,
      radialSegs: 12,
      heightSegs: 6,
      seed,
      withGrassCap: false,
      name: `Hokage_Talus_Spur_${i + 1}`,
    });
    spur.position.set(cx, 0, cz);
    spur.scale.set(0.84, 1.0, 0.78);
    g.add(spur);
  }

  // 2. 5 Towering Overlapping Faceted Sandstone Cliff Crags forming the rugged mountain wall!
  const cliffCrags: Array<[number, number, number, number, number, number]> = [
    [-7.1, -0.3, 3.8, 2.8, 17.8, 11],
    [-2.5, -0.1, 4.2, 3.2, 18.8, 23],
    [2.5, -0.1, 4.2, 3.2, 18.6, 37],
    [7.1, -0.3, 3.8, 2.8, 17.6, 53],
    [0.0, -0.8, 5.1, 3.8, 19.4, 71],
  ];
  for (let i = 0; i < cliffCrags.length; i++) {
    const [cx, cz, baseR, topR, h, seed] = cliffCrags[i];
    const crag = createKonohaCliffCrag(palette, {
      baseRadius: baseR,
      topRadius: topR,
      height: h,
      radialSegs: 14,
      heightSegs: 8,
      seed,
      withGrassCap: true,
      name: `Hokage_Monument_Crag_${i + 1}`,
    });
    crag.position.set(cx, 0, cz);
    crag.scale.set(0.85, 1.0, 0.86);
    g.add(crag);
  }

  // 3. 4 LARGE Sculpted 3D Hokage Stone Faces carved in bold high relief across the cliff face (+Z)!
  //    Carved entirely out of monolithic sandstone (`palette.hokageRock`) with deep shadow cuts (`palette.stoneDark`)
  const faceConfigs: Array<{ x: number; y: number; z: number; rotY: number }> = [
    { x: -7.1, y: 11.8, z: 2.45, rotY: 0.14 },
    { x: -2.4, y: 12.3, z: 2.75, rotY: -0.07 },
    { x: 2.4, y: 12.0, z: 2.65, rotY: 0.08 },
    { x: 7.1, y: 11.6, z: 2.45, rotY: -0.15 },
  ];

  for (let idx = 0; idx < 4; idx++) {
    const cfg = faceConfigs[idx];
    const headGroup = new THREE.Group();
    headGroup.name = `Hokage_Carved_Face_${idx + 1}`;
    headGroup.position.set(cfg.x, cfg.y, cfg.z);
    headGroup.rotation.order = 'YXZ';
    headGroup.rotation.y = cfg.rotY;
    headGroup.rotation.x = 0.07;

    // Monumental chiseled cranium & face block
    const cranium = createBeveledKonohaBlockMesh(3.55, 4.1, 2.45, palette.hokageRock, palette, {
      cornerRadius: 0.52,
      bevel: 0.18,
      skipArchTrim: true,
    });
    headGroup.add(cranium);

    // Sculpted left & right cheekbone planes for bold anime shadow relief
    for (const sx of [-1, 1]) {
      const cheek = createBeveledKonohaBlockMesh(1.02, 1.48, 0.58, palette.hokageRock, palette, {
        cornerRadius: 0.2,
        bevel: 0.08,
        noEdges: true,
        skipArchTrim: true,
      });
      cheek.position.set(sx * 1.12, -0.35, 1.08);
      cheek.rotation.y = sx * 0.22;
      headGroup.add(cheek);
    }

    // Chiseled jawline & chin
    const jaw = createBeveledKonohaBlockMesh(2.65, 1.65, 2.15, palette.hokageRock, palette, {
      cornerRadius: 0.42,
      bevel: 0.14,
      skipArchTrim: true,
    });
    jaw.position.set(0, -1.95, 0.22);
    headGroup.add(jaw);

    // Shinobi forehead protector band (Hitai-ate) chiseled out of sandstone rock + dark engraved plate
    const headband = createBeveledKonohaBlockMesh(3.75, 0.72, 2.55, palette.hokageRock, palette, {
      subtleEdges: true,
      cornerRadius: 0.22,
      bevel: 0.07,
      skipArchTrim: true,
    });
    headband.position.set(0, 0.96, 0.12);
    headGroup.add(headband);

    const metalPlate = createBeveledKonohaBlockMesh(1.48, 0.48, 0.32, palette.stoneDark, palette, {
      noEdges: true,
      cornerRadius: 0.08,
      bevel: 0.03,
      skipArchTrim: true,
    });
    metalPlate.position.set(0, 0.96, 1.32);
    headGroup.add(metalPlate);

    // Heavy chiseled brow ridge casting deep shadow over eye sockets
    const brow = createBeveledKonohaBlockMesh(3.05, 0.46, 0.74, palette.hokageRock, palette, {
      cornerRadius: 0.12,
      bevel: 0.05,
      skipArchTrim: true,
    });
    brow.position.set(0, 0.46, 1.14);
    brow.rotation.x = 0.16;
    headGroup.add(brow);

    // Deep-set shadow eye sockets, strong angular nose bridge, and stern mouth line
    for (const ex of [-0.72, 0.72]) {
      const eyeSocket = createBeveledKonohaBlockMesh(0.76, 0.3, 0.28, palette.stoneDark, palette, {
        noEdges: true,
        skipArchTrim: true,
      });
      eyeSocket.position.set(ex, 0.15, 1.18);
      headGroup.add(eyeSocket);
    }

    const nose = createBeveledKonohaBlockMesh(0.62, 1.28, 0.88, palette.hokageRock, palette, {
      cornerRadius: 0.14,
      bevel: 0.06,
      skipArchTrim: true,
    });
    nose.position.set(0, -0.28, 1.26);
    nose.rotation.x = -0.18;
    headGroup.add(nose);

    const mouthLine = createBeveledKonohaBlockMesh(1.22, 0.2, 0.28, palette.stoneDark, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    mouthLine.position.set(0, -1.22, 1.18);
    headGroup.add(mouthLine);

    // Character-specific 1:1 hair, face-guards, and beard silhouettes!
    if (idx === 0) {
      // 1st Hokage Hashirama: Long thick center-parted hair slabs hanging down both shoulders
      for (const sx of [-1, 1]) {
        const longHair = createBeveledKonohaBlockMesh(
          0.92,
          4.2,
          1.95,
          palette.hokageRock,
          palette,
          { cornerRadius: 0.22, bevel: 0.08, skipArchTrim: true },
        );
        longHair.position.set(sx * 1.88, -0.45, 0.18);
        longHair.rotation.z = sx * 0.08;
        headGroup.add(longHair);
      }
    } else if (idx === 1) {
      // 2nd Hokage Tobirama: Happuri armored cheek/chin guard straps carved in stone + wild upward spiky hair!
      for (const sx of [-1, 1]) {
        const happuriCheek = createBeveledKonohaBlockMesh(
          0.48,
          2.25,
          1.25,
          palette.hokageRock,
          palette,
          { cornerRadius: 0.1, bevel: 0.04, skipArchTrim: true },
        );
        happuriCheek.position.set(sx * 1.62, -0.45, 0.72);
        headGroup.add(happuriCheek);
      }
      const chinGuard = createBeveledKonohaBlockMesh(
        1.65,
        0.48,
        0.85,
        palette.hokageRock,
        palette,
        { cornerRadius: 0.1, bevel: 0.04, skipArchTrim: true },
      );
      chinGuard.position.set(0, -1.92, 1.05);
      headGroup.add(chinGuard);

      for (const kx of [-1.35, -0.68, 0, 0.68, 1.35]) {
        const spike = createBeveledKonohaBlockMesh(0.82, 1.55, 1.15, palette.hokageRock, palette, {
          cornerRadius: 0.16,
          bevel: 0.06,
          skipArchTrim: true,
        });
        spike.position.set(kx, 2.65, 0.2);
        spike.rotation.z = -kx * 0.28;
        headGroup.add(spike);
      }
    } else if (idx === 2) {
      // 3rd Hokage Hiruzen: Pointed chin goatee beard + swept side hair locks
      const goatee = createBeveledKonohaBlockMesh(0.68, 1.15, 0.65, palette.hokageRock, palette, {
        cornerRadius: 0.16,
        bevel: 0.06,
        skipArchTrim: true,
      });
      goatee.position.set(0, -2.55, 1.05);
      headGroup.add(goatee);

      for (const sx of [-1, 1]) {
        const sideTuft = createBeveledKonohaBlockMesh(
          0.82,
          2.35,
          1.75,
          palette.hokageRock,
          palette,
          { cornerRadius: 0.18, bevel: 0.07, skipArchTrim: true },
        );
        sideTuft.position.set(sx * 1.85, 0.15, 0.12);
        sideTuft.rotation.z = -sx * 0.22;
        headGroup.add(sideTuft);
      }
    } else {
      // 4th Hokage Minato: Signature long bang spikes framing both sides of the jaw + zig-zag spiky crown!
      for (const sx of [-1, 1]) {
        const bangSpike = createBeveledKonohaBlockMesh(
          0.74,
          3.65,
          1.45,
          palette.hokageRock,
          palette,
          { cornerRadius: 0.18, bevel: 0.07, skipArchTrim: true },
        );
        bangSpike.position.set(sx * 1.78, -0.55, 0.62);
        bangSpike.rotation.z = sx * 0.15;
        headGroup.add(bangSpike);
      }
      for (const kx of [-1.3, -0.45, 0.45, 1.3]) {
        const spike = createBeveledKonohaBlockMesh(0.88, 1.45, 1.2, palette.hokageRock, palette, {
          cornerRadius: 0.16,
          bevel: 0.06,
          skipArchTrim: true,
        });
        spike.position.set(kx, 2.6, 0.18);
        spike.rotation.z = -kx * 0.26;
        headGroup.add(spike);
      }
    }

    const hairCrown = createBeveledKonohaBlockMesh(
      3.85,
      1.45,
      2.35,
      palette.hokageRock,
      palette,
      { cornerRadius: 0.34, bevel: 0.12, skipArchTrim: true },
    );
    hairCrown.position.set(0, 1.95, -0.02);
    headGroup.add(hairCrown);

    headGroup.scale.set(1, 0.84, 1);
    g.add(headGroup);
  }

  // Lush green Land of Fire forest canopy crowning the top ridge of the Hokage Monument!
  const treePositions: Array<[number, number, number, number]> = [
    [-8.2, 18.4, -1.6, 1.25],
    [-4.2, 19.0, -1.4, 1.35],
    [0.0, 19.4, -2.0, 1.45],
    [4.2, 18.9, -1.5, 1.3],
    [8.2, 18.3, -1.7, 1.2],
  ];
  for (let i = 0; i < treePositions.length; i++) {
    const [tx, ty, tz, sc] = treePositions[i];
    const tree = createKonohaTree(palette, 1.15 * sc, 2.8 * sc, i + 3);
    tree.position.set(tx, ty, tz);
    g.add(tree);
  }
}

// ============================================================================
// 3. KONOHA NINJA ACADEMY & SWING TREE (konohaNinjaAcademy, 2x2, H 11.4m)
//    1:1 Anime Silhouette:
//    - Stepped 2-story white-plaster & vermilion U-winged school building
//    - Prominent central cylindrical/octagonal Academy Tower with conical red
//      kawara-tile spire roof & giant circular Konoha Fire/Leaf crest plaque
//    - Exterior industrial iron utility pipe risers
//    - Front training yard with the iconic Big Tree & Naruto's Wooden Rope Swing!
// ============================================================================
function buildNinjaAcademy(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const yardBase = createBeveledKonohaBlockMesh(15.2, 0.55, 15.2, palette.cobbleStreet, palette, {
    cornerRadius: 0.3,
    bevel: 0.06,
  });
  yardBase.position.y = 0.275;
  g.add(yardBase);

  // Main 2-story Academy school hall along the north side (-Z)
  const mainHall = createBeveledKonohaBlockMesh(13.6, 5.8, 5.8, palette.plasterWall, palette, {
    cornerRadius: 0.24,
    bevel: 0.07,
  });
  mainHall.position.set(0, 3.45, -3.4);
  g.add(mainHall);

  const mainRoof = createKonohaHipRoof(
    palette,
    14.6,
    6.8,
    2.0,
    palette.vermilionRoof,
    'Academy_Main_Roof',
  );
  mainRoof.position.set(0, 6.35, -3.4);
  g.add(mainRoof);

  // East & West forward classroom wings framing the schoolyard
  for (const sx of [-1, 1]) {
    const wing = createBeveledKonohaBlockMesh(3.6, 4.4, 4.2, palette.plasterWall, palette, {
      cornerRadius: 0.18,
      bevel: 0.05,
    });
    wing.position.set(sx * 5.0, 2.75, 0.2);
    g.add(wing);

    const wingRoof = createKonohaHipRoof(
      palette,
      4.4,
      5.0,
      1.35,
      palette.vermilionRoof,
      `Academy_Wing_Roof_${sx}`,
    );
    wingRoof.position.set(sx * 5.0, 4.95, 0.2);
    g.add(wingRoof);
  }

  // Signature Central Cylindrical Academy Clock/Emblem Tower with Conical Red Roof!
  const centralTowerDrum = createBeveledKonohaDrumMesh(
    2.45,
    2.65,
    8.2,
    palette.vermilionWall,
    palette,
    { radialSegments: 28, subtleEdges: true, bevel: 0.07 },
  );
  centralTowerDrum.position.set(0, 4.65, -1.2);
  g.add(centralTowerDrum);

  const towerMidSkirt = createKonohaConicalSkirtRoof(
    palette,
    3.15,
    2.25,
    0.95,
    palette.vermilionRoof,
    { radialSegments: 28, studCount: 14, name: 'Academy_Tower_Mid_Skirt' },
  );
  towerMidSkirt.position.set(0, 5.65, -1.2);
  g.add(towerMidSkirt);

  const towerConicalRoof = createKonohaConicalRoof(
    palette,
    3.05,
    2.65,
    palette.vermilionRoof,
    { withFinial: true, radialSegments: 28, name: 'Academy_Tower_Conical_Roof' },
  );
  towerConicalRoof.position.set(0, 8.7, -1.2);
  g.add(towerConicalRoof);

  const crest = createFireCrestMedallion(palette, 0.96, 'Academy_Fire_Crest');
  crest.position.set(0, 7.64, 1.48);
  g.add(crest);

  const crestMount = createBeveledKonohaBlockMesh(0.82, 0.82, 0.34, palette.vermilionWall, palette, {
    cornerRadius: 0.06,
    bevel: 0.02,
    noEdges: true,
    skipArchTrim: true,
  });
  crestMount.position.set(0, 7.64, 1.28);
  g.add(crestMount);

  const portal = createKonohaPortal(palette, 2.4, 2.5, 0.65, 'Academy_Portal', {
    withTiledHood: true,
    withSteps: true,
  });
  portal.position.set(0, 0.55, 1.45);
  g.add(portal);

  // Exterior industrial pipe clusters along the Academy facade
  const pipes = createKonohaPipeCluster(palette, 5.6, 0.12, 2, 0.3);
  pipes.position.set(6.85, 0.55, -2.4);
  pipes.rotation.y = Math.PI * 0.5;
  g.add(pipes);

  // Classroom windows across East & West wings
  for (const wy of [2.2, 4.2]) {
    for (const wx of [-5.0, -3.4, 3.4, 5.0]) {
      const win = createBeveledKonohaBlockMesh(1.1, 0.9, 0.16, palette.shojiWindow, palette, {
        noEdges: true,
      });
      win.position.set(wx, wy, 2.32);
      g.add(win);
    }
  }

  // Iconic Academy Courtyard Tree with Naruto's Wooden Rope Swing over a worn dirt patch!
  const swingDirt = createBeveledKonohaDrumMesh(2.2, 2.4, 0.12, palette.hokageRock, palette, {
    radialSegments: 18,
    noEdges: true,
    skipArchTrim: true,
  });
  swingDirt.position.set(-4.1, 0.56, 4.3);
  g.add(swingDirt);

  const swingTree = createKonohaTree(palette, 1.75, 5.8, 19);
  swingTree.position.set(-4.8, 0.55, 4.3);
  g.add(swingTree);

  const branchArm = createBeveledKonohaBlockMesh(2.1, 0.28, 0.28, palette.woodTimber, palette, {
    noEdges: true,
  });
  branchArm.position.set(-3.8, 2.95, 4.3);
  g.add(branchArm);

  for (const rx of [-3.35, -2.95]) {
    const rope = makeKonohaMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.65, 8),
      palette.stoneLight,
      palette,
      { noEdges: true },
    );
    rope.position.set(rx, 2.1, 4.3);
    g.add(rope);
  }
  const swingSeat = createBeveledKonohaBlockMesh(0.68, 0.12, 0.32, palette.woodTimber, palette, {
    noEdges: true,
  });
  swingSeat.position.set(-3.15, 1.28, 4.3);
  g.add(swingSeat);
}

// ============================================================================
// 4. CHUNIN EXAM ARENA COLOSSEUM (konohaChuninArena, 2x2, H 11.8m)
//    1:1 Anime Silhouette:
//    - Fortified circular colosseum wall with external flying buttress piers
//    - Stepped inward-descending spectator bleacher rings inside the bowl
//    - Overhanging red kawara-tile ring canopy roof
//    - Twin fortified entrance gate towers flanking the South archway
//    - Elevated Kage VIP Observation Pavilion with '火' crest on the North rim
// ============================================================================
function buildChuninArena(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Arena combat field base & inner dirt tournament ring
  const arenaFloor = createBeveledKonohaDrumMesh(7.6, 7.9, 0.65, palette.cobbleStreet, palette, {
    radialSegments: 32,
    subtleEdges: true,
    bevel: 0.08,
  });
  arenaFloor.position.y = 0.325;
  g.add(arenaFloor);

  const combatDirt = createBeveledKonohaDrumMesh(4.8, 4.9, 0.14, palette.hokageRock, palette, {
    radialSegments: 28,
    noEdges: true,
    skipArchTrim: true,
  });
  combatDirt.position.y = 0.68;
  g.add(combatDirt);

  // Outer fortified colosseum ring wall (12 modular curved wall segments + spectator bleachers + buttresses)
  const numSegs = 12;
  const ringR = 6.55;
  for (let i = 0; i < numSegs; i++) {
    const a = (i / numSegs) * Math.PI * 2;
    const isGate = i === 0; // South entrance archway
    const wallH = isGate ? 2.6 : 6.2;
    const wallY = isGate ? 5.65 : 3.75;

    const seg = createBeveledKonohaBlockMesh(3.45, wallH, 1.35, palette.plasterWall, palette, {
      cornerRadius: 0.16,
      bevel: 0.05,
    });
    seg.position.set(Math.sin(a) * ringR, wallY, Math.cos(a) * ringR);
    seg.rotation.y = a;
    g.add(seg);

    if (!isGate) {
      // Stepped inward spectator bleacher tiers inside the stadium bowl
      for (let tier = 0; tier < 2; tier++) {
        const bR = ringR - 0.85 - tier * 0.55;
        const bleacher = createBeveledKonohaBlockMesh(
          2.9 - tier * 0.25,
          1.1 + (1 - tier) * 0.9,
          0.62,
          palette.stoneLight,
          palette,
          { noEdges: true, skipArchTrim: true },
        );
        bleacher.position.set(Math.sin(a) * bR, 1.2 + (1 - tier) * 0.45, Math.cos(a) * bR);
        bleacher.rotation.y = a;
        g.add(bleacher);
      }

      // External structural buttress pier + iron pipe riser on alternate segments
      if (i % 2 === 1) {
        const buttress = createBeveledKonohaBlockMesh(
          0.65,
          5.8,
          0.95,
          palette.stoneDark,
          palette,
          { subtleEdges: true, cornerRadius: 0.08, bevel: 0.03, skipArchTrim: true },
        );
        buttress.position.set(Math.sin(a) * (ringR + 0.72), 3.4, Math.cos(a) * (ringR + 0.72));
        buttress.rotation.y = a;
        g.add(buttress);
      }
    }

    // Slanted inward spectator roof canopy around the colosseum rim
    const rimRoof = createBeveledKonohaBlockMesh(
      3.7,
      0.36,
      2.15,
      palette.vermilionRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.08, bevel: 0.03, skipArchTrim: true },
    );
    rimRoof.position.set(Math.sin(a) * (ringR - 0.22), 7.05, Math.cos(a) * (ringR - 0.22));
    rimRoof.rotation.order = 'YXZ';
    rimRoof.rotation.y = a;
    rimRoof.rotation.x = 0.24;
    g.add(rimRoof);
  }

  // Twin Cylindrical Entrance Gate Towers flanking the South fighter tunnel (+Z)
  for (const sx of [-1, 1]) {
    const gateTower = createBeveledKonohaDrumMesh(
      1.05,
      1.18,
      7.6,
      palette.vermilionWall,
      palette,
      { radialSegments: 20, subtleEdges: true, bevel: 0.05 },
    );
    gateTower.position.set(sx * 2.25, 4.4, 6.55);
    g.add(gateTower);

    const gateCone = createKonohaConicalRoof(palette, 1.38, 1.65, palette.vermilionRoof, {
      withFinial: true,
      radialSegments: 20,
      name: `Chunin_Gate_Tower_Roof_${sx}`,
    });
    gateCone.position.set(sx * 2.25, 8.2, 6.55);
    g.add(gateCone);
  }

  // Elevated Kage VIP Observation Pavilion on the North rim (-Z)
  const kageBox = createBeveledKonohaBlockMesh(5.6, 3.2, 3.0, palette.vermilionWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  kageBox.position.set(0, 8.3, -6.1);
  g.add(kageBox);

  const kageRoof = createKonohaHipRoof(
    palette,
    6.4,
    3.8,
    1.85,
    palette.vermilionRoof,
    'Chunin_Kage_Roof',
  );
  kageRoof.position.set(0, 9.9, -6.1);
  g.add(kageRoof);

  const crest = createFireCrestMedallion(palette, 0.95, 'Chunin_Arena_Crest');
  crest.position.set(0, 8.5, -4.52);
  g.add(crest);

  // Arena floor trees (where Shikamaru used shadow possession & Sasuke used Lions Barrage)
  const arenaTree = createKonohaTree(palette, 1.15, 3.5, 7);
  arenaTree.position.set(-2.5, 0.65, -1.7);
  g.add(arenaTree);
}

// ============================================================================
// 5. MULTI-TIER BLUE-ROOF PAGODA WATCHTOWER (konohaBluePagodaTower, 1x1, H 14.6m)
//    Matches the prominent multi-tier blue-roofed pagoda in the foreground of
//    image_87e80f67.png and image_5f243f08.png!
// ============================================================================
function buildBluePagodaTower(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.2, 0.75, 7.2, palette.stoneDark, palette, {
    cornerRadius: 0.24,
    bevel: 0.06,
  });
  base.position.y = 0.375;
  g.add(base);

  const tiers: Array<{ w: number; h: number; roofW: number; roofH: number }> = [
    { w: 5.2, h: 3.1, roofW: 6.6, roofH: 1.35 },
    { w: 4.3, h: 2.7, roofW: 5.6, roofH: 1.25 },
    { w: 3.5, h: 2.4, roofW: 4.7, roofH: 1.15 },
    { w: 2.7, h: 2.1, roofW: 3.9, roofH: 1.35 },
  ];

  let curY = 0.75;
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    const body = createBeveledKonohaBlockMesh(t.w, t.h, t.w, palette.plasterWall, palette, {
      cornerRadius: 0.16,
      bevel: 0.05,
    });
    body.position.y = curY + t.h * 0.5;
    g.add(body);

    // Timber balcony rail collar around each tier
    if (i > 0) {
      const balcony = createBeveledKonohaBlockMesh(
        t.w + 0.65,
        0.38,
        t.w + 0.65,
        palette.woodTimber,
        palette,
        { subtleEdges: true, cornerRadius: 0.1, bevel: 0.03 },
      );
      balcony.position.y = curY + 0.22;
      g.add(balcony);
    }

    // Glowing shoji windows on all 4 sides
    for (const rotY of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
      const win = createBeveledKonohaBlockMesh(
        t.w * 0.38,
        t.h * 0.42,
        0.14,
        palette.shojiWindow,
        palette,
        { noEdges: true },
      );
      win.position.set(
        Math.sin(rotY) * (t.w * 0.5 + 0.04),
        curY + t.h * 0.52,
        Math.cos(rotY) * (t.w * 0.5 + 0.04),
      );
      win.rotation.y = rotY;
      g.add(win);
    }

    const roof = createKonohaHipRoof(
      palette,
      t.roofW,
      t.roofW,
      t.roofH,
      palette.blueRoof,
      `Blue_Pagoda_Roof_${i + 1}`,
    );
    roof.position.y = curY + t.h - 0.1;
    g.add(roof);

    curY += t.h + 0.65;
  }

  // Sorin bronze finial spire at summit
  const finial = createBeveledKonohaDrumMesh(0.04, 0.12, 1.85, palette.pipeIron, palette, {
    radialSegments: 12,
    noEdges: true,
  });
  finial.position.y = curY + 0.9;
  g.add(finial);

  const portal = createKonohaPortal(palette, 1.8, 2.2, 0.5, 'Blue_Pagoda_Portal', {
    withTiledHood: true,
  });
  portal.position.set(0, 0.75, 2.65);
  g.add(portal);
}

// ============================================================================
// 6. CYLINDRICAL VERMILION-ROOF WATCHTOWER (konohaRedRoofTower, 1x1, H 13.8m)
//    Matches the signature cylindrical red-conical-roof towers across Konoha
//    in image_87e80f67.png!
// ============================================================================
function buildRedRoofTower(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaDrumMesh(3.4, 3.7, 1.1, palette.stoneDark, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.07,
  });
  base.position.y = 0.55;
  g.add(base);

  const lowerShaft = createBeveledKonohaDrumMesh(2.55, 2.85, 5.4, palette.plasterWall, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.07,
  });
  lowerShaft.position.y = 3.8;
  g.add(lowerShaft);

  // Mid-tower tiled skirt collar
  const midSkirt = createKonohaConicalRoof(palette, 3.25, 1.1, palette.vermilionRoof, {
    withFinial: false,
    radialSegments: 24,
    name: 'Red_Tower_Mid_Skirt',
  });
  midSkirt.position.y = 6.25;
  g.add(midSkirt);

  const upperShaft = createBeveledKonohaDrumMesh(2.25, 2.45, 3.8, palette.plasterWall, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.06,
  });
  upperShaft.position.y = 8.4;
  g.add(upperShaft);

  // Cantilevered wooden lookout gallery
  const gallery = createBeveledKonohaDrumMesh(2.75, 2.55, 0.55, palette.woodTimber, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.04,
  });
  gallery.position.y = 10.35;
  g.add(gallery);

  // Steep conical vermilion kawara-tile roof with finial
  const coneRoof = createKonohaConicalRoof(palette, 3.15, 2.85, palette.vermilionRoof, {
    withFinial: true,
    radialSegments: 28,
    name: 'Red_Tower_Conical_Roof',
  });
  coneRoof.position.y = 10.55;
  g.add(coneRoof);

  // Exterior Konoha industrial pipe cluster running up the tower flank
  const pipes = createKonohaPipeCluster(palette, 8.8, 0.12, 2, 0.3);
  pipes.position.set(2.65, 1.1, 0);
  pipes.rotation.y = Math.PI * 0.5;
  g.add(pipes);

  const portal = createKonohaPortal(palette, 1.6, 2.1, 0.5, 'Red_Tower_Portal', {
    withTiledHood: true,
  });
  portal.position.set(0, 1.1, 2.75);
  g.add(portal);
}

// ============================================================================
// 7. KONOHA MESSENGER HAWK AVIARY SPIRE (konohaAviaryTower, 1x1, H 12.4m)
// ============================================================================
function buildAviaryTower(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaDrumMesh(3.3, 3.6, 1.0, palette.stoneLight, palette, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.06,
  });
  base.position.y = 0.5;
  g.add(base);

  const shaft = createBeveledKonohaDrumMesh(2.2, 2.5, 5.2, palette.plasterWall, palette, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.06,
  });
  shaft.position.y = 3.6;
  g.add(shaft);

  // Expanded octagonal/circular hawk-roost upper loft with arched flight openings
  const loft = createBeveledKonohaDrumMesh(2.75, 2.55, 2.8, palette.vermilionWall, palette, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.06,
  });
  loft.position.y = 7.5;
  g.add(loft);

  // 6 Wooden hawk landing perches radiating out from the aviary loft!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const perch = createBeveledKonohaBlockMesh(0.18, 0.18, 1.45, palette.woodTimber, palette, {
      noEdges: true,
    });
    perch.position.set(Math.sin(a) * 3.1, 7.2, Math.cos(a) * 3.1);
    perch.rotation.y = a;
    g.add(perch);

    const alcove = createBeveledKonohaBlockMesh(0.65, 1.05, 0.25, palette.portalVoid, palette, {
      noEdges: true,
    });
    alcove.position.set(Math.sin(a) * 2.68, 7.75, Math.cos(a) * 2.68);
    alcove.rotation.y = a;
    g.add(alcove);
  }

  const roof = createKonohaConicalRoof(palette, 3.25, 2.8, palette.greenRoof, {
    withFinial: true,
    radialSegments: 24,
    name: 'Aviary_Conical_Roof',
  });
  roof.position.y = 8.9;
  g.add(roof);
}

// ============================================================================
// 8. ANBU BLACK OPS CLIFF BUNKER (konohaAnbuWatchpost, 2x1, H 7.8m)
// ============================================================================
function buildAnbuWatchpost(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Rugged ochre sandstone rock outcrop base
  const rockMound = createBeveledKonohaBlockMesh(14.6, 3.2, 7.2, palette.hokageRock, palette, {
    cornerRadius: 0.65,
    bevel: 0.18,
  });
  rockMound.position.set(0, 1.6, -0.2);
  g.add(rockMound);

  // Armored dark-slate & plaster ANBU tactical command bunker embedded in the rock
  const bunkerBody = createBeveledKonohaBlockMesh(10.8, 3.2, 4.8, palette.stoneDark, palette, {
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  bunkerBody.position.set(0, 4.6, -0.3);
  g.add(bunkerBody);

  const bunkerRoof = createKonohaHipRoof(
    palette,
    11.8,
    5.6,
    1.6,
    palette.slateRoof,
    'Anbu_Bunker_Roof',
  );
  bunkerRoof.position.set(0, 6.2, -0.3);
  g.add(bunkerRoof);

  // Narrow armored observation slits & reinforced iron blast door
  for (const wx of [-3.4, -1.6, 1.6, 3.4]) {
    const slit = createBeveledKonohaBlockMesh(1.2, 0.35, 0.18, palette.shojiWindow, palette, {
      noEdges: true,
    });
    slit.position.set(wx, 4.9, 2.12);
    g.add(slit);
  }

  const portal = createKonohaPortal(palette, 2.0, 2.2, 0.6, 'Anbu_Blast_Door', {
    withSteps: true,
  });
  portal.position.set(0, 0.4, 3.45);
  g.add(portal);

  const pipes = createKonohaPipeCluster(palette, 5.8, 0.13, 3, 0.32);
  pipes.position.set(5.6, 0.4, 1.8);
  g.add(pipes);
}

// ============================================================================
// 9. TRAINING GROUND 3 POSTS & MEMORIAL STONE (konohaTrainingGround, 2x2, H 5.4m)
// ============================================================================
function buildTrainingGround(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Grassy clearing ringed by stone curb
  const turf = createBeveledKonohaBlockMesh(15.0, 0.45, 15.0, palette.foliageDeep, palette, {
    cornerRadius: 0.45,
    bevel: 0.08,
  });
  turf.position.y = 0.225;
  g.add(turf);

  const dirtPatch = createBeveledKonohaDrumMesh(4.6, 4.9, 0.16, palette.cobbleStreet, palette, {
    radialSegments: 24,
    noEdges: true,
  });
  dirtPatch.position.set(0, 0.48, 0.6);
  g.add(dirtPatch);

  // The Three Iconic Wooden Bell-Test Posts (where Kakashi tied Naruto to the center post!)
  const postConfigs: Array<[number, number]> = [
    [-2.1, 2.45],
    [0, 2.75],
    [2.1, 2.45],
  ];
  for (let i = 0; i < postConfigs.length; i++) {
    const [px, ph] = postConfigs[i];
    const stump = createBeveledKonohaDrumMesh(0.38, 0.42, ph, palette.woodTimber, palette, {
      radialSegments: 16,
      subtleEdges: true,
      bevel: 0.04,
    });
    stump.position.set(px, 0.45 + ph * 0.5, 0.2);
    g.add(stump);

    // Rope bindings wrapped around center post
    if (i === 1) {
      for (const ry of [1.3, 1.75, 2.2]) {
        const ropeRing = makeKonohaMesh(
          new THREE.TorusGeometry(0.41, 0.055, 8, 18),
          palette.stoneLight,
          palette,
          { noEdges: true },
        );
        ropeRing.rotation.x = Math.PI * 0.5;
        ropeRing.position.set(px, ry, 0.2);
        g.add(ropeRing);
      }
    }
  }

  // Polished KIA Shinobi Memorial Stone Cenotaph on a stepped plinth
  const cenotaphBase = createBeveledKonohaBlockMesh(1.8, 0.35, 1.4, palette.stoneDark, palette, {
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  cenotaphBase.position.set(4.2, 0.62, -3.2);
  g.add(cenotaphBase);

  const memorialCrystal = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.46, -0.975),
        new THREE.Vector2(0.58, -0.42),
        new THREE.Vector2(0.48, 0.15),
        new THREE.Vector2(0.24, 0.68),
        new THREE.Vector2(0, 0.975),
      ],
      6,
    ),
    palette.blueRoof,
    palette,
    { subtleEdges: true, edgeAngle: 24 },
  );
  memorialCrystal.position.set(4.2, 1.72, -3.2);
  g.add(memorialCrystal);

  // Lush Konoha trees framing the training ground
  const t1 = createKonohaTree(palette, 1.45, 4.8, 5);
  t1.position.set(-5.2, 0.45, -4.4);
  g.add(t1);

  const t2 = createKonohaTree(palette, 1.3, 4.4, 12, true);
  t2.position.set(5.1, 0.45, 3.8);
  g.add(t2);
}

// ============================================================================
// 10. CLASSIC KONOHA RED-ROOF TOWNHOUSE (konohaRedRoofHouse, 1x1, H 6.8m)
// ============================================================================
function buildRedRoofHouse(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.2, 0.5, 7.2, palette.stoneLight, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.25;
  g.add(base);

  const lowerFloor = createBeveledKonohaBlockMesh(5.8, 2.7, 5.4, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  lowerFloor.position.set(0, 1.85, 0);
  g.add(lowerFloor);

  const upperFloor = createBeveledKonohaBlockMesh(5.2, 2.1, 4.8, palette.plasterWall, palette, {
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  upperFloor.position.set(0, 4.2, -0.15);
  g.add(upperFloor);

  // Mid-story timber trim & balcony rail
  const midTrim = createBeveledKonohaBlockMesh(6.2, 0.24, 5.8, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.03,
  });
  midTrim.position.set(0, 3.2, 0);
  g.add(midTrim);

  const roof = createKonohaHipRoof(
    palette,
    6.2,
    5.8,
    1.65,
    palette.vermilionRoof,
    'Red_Roof_House_Roof',
  );
  roof.position.set(0, 5.2, -0.15);
  g.add(roof);

  for (const sx of [-1.45, 1.45]) {
    const win = createBeveledKonohaBlockMesh(1.1, 0.95, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win.position.set(sx, 4.25, 2.28);
    g.add(win);
  }

  const portal = createKonohaPortal(palette, 1.6, 2.1, 0.48, 'Townhouse_Portal', {
    withTiledHood: true,
  });
  portal.position.set(0, 0.5, 2.75);
  g.add(portal);

  const pipes = createKonohaPipeCluster(palette, 4.6, 0.1, 2, 0.26);
  pipes.position.set(2.98, 0.5, 0.8);
  pipes.rotation.y = Math.PI * 0.5;
  g.add(pipes);
}

// ============================================================================
// 11. TWIN-GABLE GREEN-ROOF MERCHANT DUPLEX (konohaGreenRoofDuplex, 2x1, H 7.4m)
// ============================================================================
function buildGreenRoofDuplex(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(14.8, 0.5, 7.2, palette.stoneLight, palette, {
    cornerRadius: 0.24,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // Twin asymmetrical 2-story residential/merchant bays
  for (const [sx, w, h, rx] of [
    [-3.4, 6.2, 4.6, -3.4],
    [3.4, 5.8, 5.1, 3.4],
  ] as const) {
    const body = createBeveledKonohaBlockMesh(w, h, 5.4, palette.plasterWall, palette, {
      cornerRadius: 0.18,
      bevel: 0.05,
    });
    body.position.set(sx, 0.5 + h * 0.5, -0.2);
    g.add(body);

    const roof = createKonohaHipRoof(
      palette,
      w + 1.0,
      6.2,
      1.75,
      palette.greenRoof,
      `Green_Duplex_Roof_${sx}`,
    );
    roof.position.set(rx, 0.5 + h, -0.2);
    g.add(roof);

    const portal = createKonohaPortal(palette, 1.6, 2.1, 0.48, `Duplex_Portal_${sx}`, {
      withTiledHood: true,
    });
    portal.position.set(sx, 0.5, 2.55);
    g.add(portal);

    for (const wx of [sx - 1.4, sx + 1.4]) {
      const win = createBeveledKonohaBlockMesh(1.05, 0.9, 0.14, palette.shojiWindow, palette, {
        noEdges: true,
      });
      win.position.set(wx, 3.85, 2.52);
      g.add(win);
    }
  }

  // Shared 2nd-floor wooden balcony bridge linking both duplex wings
  const balcony = createBeveledKonohaBlockMesh(11.6, 0.35, 1.15, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  balcony.position.set(0, 2.95, 2.85);
  g.add(balcony);
}

// ============================================================================
// 12. NARUTO'S ORANGE APARTMENT COMPLEX (konohaApartmentBlock, 2x1, H 8.8m)
//     1:1 Anime Silhouette:
//     - 3-story retro-industrial apricot-orange Konoha apartment block
//     - Exterior cantilevered corridor walkways with iron railings & diagonal
//       exterior stair flight
//     - Attached cylindrical corner stairwell turret with conical red roof
//     - Rooftop cylindrical steel water tank & bundled exterior iron utility pipes
// ============================================================================
function buildApartmentBlock(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(14.8, 0.55, 7.4, palette.stoneDark, palette, {
    cornerRadius: 0.24,
    bevel: 0.06,
  });
  base.position.y = 0.275;
  g.add(base);

  // Iconic 3-story warm apricot-orange Konoha apartment building with exterior walkways & pipes!
  const mainBlock = createBeveledKonohaBlockMesh(11.4, 6.8, 5.0, palette.orangeWall, palette, {
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  mainBlock.position.set(-1.1, 3.95, -0.35);
  g.add(mainBlock);

  // Tiled hipped top roof
  const roof = createKonohaHipRoof(
    palette,
    12.4,
    6.0,
    1.5,
    palette.vermilionRoof,
    'Apartment_Roof',
  );
  roof.position.set(-1.1, 7.35, -0.35);
  g.add(roof);

  // Rooftop elevated cylindrical water tank on steel legs (classic Konoha apartment skyline detail!)
  const tankX = -4.2;
  const tankZ = -1.1;
  for (const lx of [-0.45, 0.45]) {
    for (const lz of [-0.45, 0.45]) {
      const leg = createBeveledKonohaBlockMesh(0.12, 1.15, 0.12, palette.pipeIron, palette, {
        noEdges: true,
        skipArchTrim: true,
      });
      leg.position.set(tankX + lx, 8.3, tankZ + lz);
      g.add(leg);
    }
  }
  const roofTank = createBeveledKonohaDrumMesh(0.88, 0.88, 1.45, palette.stoneLight, palette, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.05,
    skipArchTrim: true,
  });
  roofTank.position.set(tankX, 9.45, tankZ);
  g.add(roofTank);

  // Exterior cantilevered walkway balconies across Floors 2 and 3
  for (const by of [2.85, 5.1]) {
    const walkway = createBeveledKonohaBlockMesh(11.6, 0.28, 1.35, palette.stoneLight, palette, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.03,
      skipArchTrim: true,
    });
    walkway.position.set(-1.1, by, 2.65);
    g.add(walkway);

    const rail = createBeveledKonohaBlockMesh(11.4, 0.58, 0.12, palette.pipeIron, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    rail.position.set(-1.1, by + 0.42, 3.22);
    g.add(rail);

    for (const wx of [-4.8, -2.3, 0.2, 2.7]) {
      const win = createBeveledKonohaBlockMesh(1.25, 1.15, 0.14, palette.shojiWindow, palette, {
        noEdges: true,
      });
      win.position.set(wx, by + 1.05, 2.22);
      g.add(win);
    }
  }

  // Grounded two-flight exterior steel staircase linking plinth (0.55m), 2nd (2.85m), and 3rd floor (5.10m) walkways
  const stairZ = 2.96;
  for (const postX of [2.12, 4.42]) {
    const stairCol = createBeveledKonohaBlockMesh(0.14, 5.12, 0.14, palette.pipeIron, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    stairCol.position.set(postX, 0.55 + 2.56, stairZ + 0.32);
    g.add(stairCol);
  }

  // Ground-level concrete entry landing pad at stair foot
  const footPad = createBeveledKonohaBlockMesh(1.05, 0.55, 0.92, palette.stoneDark, palette, {
    subtleEdges: true,
    skipArchTrim: true,
  });
  footPad.position.set(2.15, 0.275, stairZ);
  g.add(footPad);

  const flights: readonly [number, number, number, number][] = [
    [2.12, 0.55, 4.42, 2.85], // Ground plinth -> 2nd floor walkway
    [4.42, 2.85, 2.12, 5.1],  // 2nd floor walkway -> 3rd floor walkway
  ];
  for (const [x0, y0, x1, y1] of flights) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const flightLen = Math.hypot(dx, dy);
    const tiltZ = Math.atan2(dy, dx);
    const midX = (x0 + x1) * 0.5;
    const midY = (y0 + y1) * 0.5;

    // Twin side steel stringers + outer angled steel pipe handrail
    for (const sz of [-0.32, 0.32]) {
      const stringer = createBeveledKonohaBlockMesh(flightLen, 0.18, 0.08, palette.pipeIron, palette, {
        subtleEdges: true,
        skipArchTrim: true,
      });
      stringer.position.set(midX, midY, stairZ + sz);
      stringer.rotation.z = tiltZ;
      g.add(stringer);
    }

    const handrail = createBeveledKonohaBlockMesh(flightLen, 0.06, 0.06, palette.pipeIron, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    handrail.position.set(midX, midY + 0.72, stairZ + 0.32);
    handrail.rotation.z = tiltZ;
    g.add(handrail);

    // Individual horizontal steel stair treads & mid-flight rail stanchions
    const stepCount = 7;
    for (let s = 1; s <= stepCount; s++) {
      const t = s / (stepCount + 1);
      const tx = THREE.MathUtils.lerp(x0, x1, t);
      const ty = THREE.MathUtils.lerp(y0, y1, t);
      const tread = createBeveledKonohaBlockMesh(0.32, 0.065, 0.64, palette.stoneLight, palette, {
        noEdges: true,
        skipArchTrim: true,
      });
      tread.position.set(tx, ty + 0.04, stairZ);
      g.add(tread);

      if (s === 2 || s === 4 || s === 6) {
        const stanchion = createBeveledKonohaBlockMesh(0.05, 0.72, 0.05, palette.pipeIron, palette, {
          noEdges: true,
          skipArchTrim: true,
        });
        stanchion.position.set(tx, ty + 0.38, stairZ + 0.32);
        g.add(stanchion);
      }
    }
  }

  // Attached East-side Cylindrical Corner Stairwell Turret with Conical Red Roof!
  const turretDrum = createBeveledKonohaDrumMesh(1.85, 2.0, 7.4, palette.plasterWall, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.06,
  });
  turretDrum.position.set(5.2, 4.25, 0.15);
  g.add(turretDrum);

  const turretRoof = createKonohaConicalRoof(palette, 2.35, 2.1, palette.vermilionRoof, {
    withFinial: true,
    radialSegments: 24,
    name: 'Apartment_Turret_Roof',
  });
  turretRoof.position.set(5.2, 7.95, 0.15);
  g.add(turretRoof);

  const pipes = createKonohaPipeCluster(palette, 6.8, 0.14, 3, 0.34);
  pipes.position.set(-6.95, 0.55, 0.2);
  pipes.rotation.y = -Math.PI * 0.5;
  g.add(pipes);

  const portal = createKonohaPortal(palette, 1.8, 2.1, 0.5, 'Apartment_Portal', {
    withTiledHood: true,
  });
  portal.position.set(-1.1, 0.55, 2.25);
  g.add(portal);
}

// ============================================================================
// 13. WALLED TRADITIONAL CLAN COMPOUND (konohaClanCompound, 2x2, H 8.2m)
// ============================================================================
function buildClanCompound(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const ground = createBeveledKonohaBlockMesh(15.2, 0.45, 15.2, palette.cobbleStreet, palette, {
    cornerRadius: 0.3,
    bevel: 0.06,
  });
  ground.position.y = 0.225;
  g.add(ground);

  // White plaster perimeter compound walls topped with dark slate roof tiles
  const wallConfigs: Array<[number, number, number, number]> = [
    [0, -6.8, 14.2, 0.55], // North wall
    [-6.8, 0, 0.55, 14.2], // West wall
    [6.8, 0, 0.55, 14.2], // East wall
    [-4.3, 6.8, 5.5, 0.55], // South-West wall
    [4.3, 6.8, 5.5, 0.55], // South-East wall
  ];
  for (const [wx, wz, ww, wd] of wallConfigs) {
    const wall = createBeveledKonohaBlockMesh(ww, 2.2, wd, palette.plasterWall, palette, {
      cornerRadius: 0.08,
      bevel: 0.03,
    });
    wall.position.set(wx, 1.55, wz);
    g.add(wall);

    const coping = createBeveledKonohaBlockMesh(
      ww + 0.24,
      0.28,
      wd + 0.24,
      palette.slateRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.06, bevel: 0.025 },
    );
    coping.position.set(wx, 2.75, wz);
    g.add(coping);
  }

  // Roofed Clan Gatehouse (Kabukimon) at South entrance (+Z)
  const gateRoof = createKonohaHipRoof(
    palette,
    4.4,
    2.2,
    1.15,
    palette.slateRoof,
    'Clan_Gate_Roof',
  );
  gateRoof.position.set(0, 3.1, 6.8);
  g.add(gateRoof);

  const gatePortal = createKonohaPortal(palette, 2.4, 2.5, 0.65, 'Clan_Gate_Portal');
  gatePortal.position.set(0, 0.45, 6.8);
  g.add(gatePortal);

  // Inner Aristocratic Clan Manor & Dojo (Hyuga / Uchiha architecture)
  const manorBody = createBeveledKonohaBlockMesh(10.6, 4.4, 6.2, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  manorBody.position.set(0, 2.65, -2.1);
  g.add(manorBody);

  const manorRoof = createKonohaHipRoof(
    palette,
    11.8,
    7.4,
    2.45,
    palette.slateRoof,
    'Clan_Manor_Roof',
  );
  manorRoof.position.set(0, 4.85, -2.1);
  g.add(manorRoof);

  // Wrap-around wooden engawa veranda & glowing shoji screens
  const engawa = createBeveledKonohaBlockMesh(11.2, 0.35, 7.0, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  engawa.position.set(0, 0.62, -2.1);
  g.add(engawa);

  for (const wx of [-3.2, 0, 3.2]) {
    const shoji = createBeveledKonohaBlockMesh(2.1, 2.2, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    shoji.position.set(wx, 1.9, 1.02);
    g.add(shoji);
  }

  // Courtyard cherry blossom & pine garden trees
  const sakura = createKonohaTree(palette, 1.25, 4.1, 14, true);
  sakura.position.set(-4.2, 0.45, 3.4);
  g.add(sakura);

  const lantern = createKonohaLantern(palette, 1.2);
  lantern.position.set(3.8, 1.2, 3.6);
  g.add(lantern);
}

// ============================================================================
// 14. ICHIRAKU RAMEN STAND (konohaIchirakuRamen, 1x1, H 6.2m)
//     1:1 Anime Silhouette (image_87e80f67.png middle-right):
//     Iconic 一楽ラーメン shop with low-pitched timber-shingle street canopy,
//     4 split white noren curtains, red dining counter, 3 red cylindrical
//     barstools, steaming ramen bowls, elevated rooftop '一楽ラーメン'
//     billboard frame, tall front lantern post, side banner & gas tanks/pipes!
// ============================================================================
function buildIchirakuRamen(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.4, 0.45, 7.4, palette.cobbleStreet, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.225;
  g.add(base);

  // Main timber-and-plaster Ramen Stand building
  const shopBody = createBeveledKonohaBlockMesh(5.6, 3.7, 4.5, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  shopBody.position.set(0, 2.3, -0.75);
  g.add(shopBody);

  const mainRoof = createKonohaHipRoof(
    palette,
    6.4,
    5.4,
    1.65,
    palette.vermilionRoof,
    'Ichiraku_Main_Roof',
  );
  mainRoof.position.set(0, 4.15, -0.75);
  g.add(mainRoof);

  // Slanted front timber-shingle street canopy over the ramen counter + vertical support posts
  const canopy = createBeveledKonohaBlockMesh(6.0, 0.22, 2.35, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
    skipArchTrim: true,
  });
  canopy.position.set(0, 3.12, 1.98);
  canopy.rotation.x = 0.22;
  g.add(canopy);

  for (const px of [-2.75, 2.75]) {
    const canopyPost = createBeveledKonohaBlockMesh(0.2, 2.45, 0.2, palette.woodTimber, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    canopyPost.position.set(px, 1.65, 2.85);
    g.add(canopyPost);
  }

  // 4 Split White Noren Curtain Flaps hanging under the Ichiraku canopy!
  for (const nx of [-1.85, -0.62, 0.62, 1.85]) {
    const noren = createBeveledKonohaBlockMesh(1.08, 0.92, 0.06, palette.stoneLight, palette, {
      noEdges: true,
      cornerRadius: 0.02,
      bevel: 0.01,
      skipArchTrim: true,
    });
    noren.position.set(nx, 2.48, 1.72);
    g.add(noren);

    // Crimson kanji accent stripe on each noren flap
    const redAccent = createBeveledKonohaBlockMesh(0.32, 0.36, 0.07, palette.vermilionRoof, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    redAccent.position.set(nx, 2.48, 1.73);
    g.add(redAccent);
  }

  // Warm interior kitchen glow behind the counter + Red Ichiraku Dining Counter
  const kitchenGlow = createBeveledKonohaBlockMesh(4.5, 1.85, 0.16, palette.shojiWindow, palette, {
    noEdges: true,
  });
  kitchenGlow.position.set(0, 1.85, 1.48);
  g.add(kitchenGlow);

  const counter = createBeveledKonohaBlockMesh(4.7, 0.94, 0.76, palette.vermilionWall, palette, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
    skipArchTrim: true,
  });
  counter.position.set(0, 0.92, 1.85);
  g.add(counter);

  // 3 Iconic Red Cylindrical Barstools & Ramen Bowls on the counter!
  for (const sx of [-1.45, 0, 1.45]) {
    const stoolPedestal = createBeveledKonohaDrumMesh(
      0.08,
      0.16,
      0.52,
      palette.pipeIron,
      palette,
      { radialSegments: 10, noEdges: true, skipArchTrim: true },
    );
    stoolPedestal.position.set(sx, 0.71, 2.58);
    g.add(stoolPedestal);

    const stoolSeat = createBeveledKonohaDrumMesh(
      0.29,
      0.29,
      0.17,
      palette.vermilionRoof,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.03, skipArchTrim: true },
    );
    stoolSeat.position.set(sx, 1.02, 2.58);
    g.add(stoolSeat);

    const bowl = createBeveledKonohaDrumMesh(0.21, 0.13, 0.19, palette.stoneLight, palette, {
      radialSegments: 12,
      noEdges: true,
      skipArchTrim: true,
    });
    bowl.position.set(sx, 1.48, 1.85);
    g.add(bowl);
  }

  // Elevated Rooftop '一楽ラーメン' Billboard Sign + Timber Frame cleanly mounted in front of roof eave
  for (const sx of [-1.55, 1.55]) {
    const signPost = createBeveledKonohaBlockMesh(0.16, 1.42, 0.16, palette.woodTimber, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    signPost.position.set(sx, 4.32, 2.14);
    g.add(signPost);
  }
  const sign = createKonohaSignboard(palette, palette.signIchiraku, 3.4, 1.05, 'Ichiraku_Sign');
  sign.position.set(0, 4.56, 2.3);
  g.add(sign);

  // Tall wooden corner post with hanging Red Chochin Lantern + Vertical Ramen Banner
  const lanternPost = createBeveledKonohaBlockMesh(0.18, 3.2, 0.18, palette.woodTimber, palette, {
    noEdges: true,
    skipArchTrim: true,
  });
  lanternPost.position.set(-2.95, 2.05, 2.95);
  g.add(lanternPost);

  const lantern = createKonohaLantern(palette, 1.3);
  lantern.position.set(-2.95, 2.85, 3.22);
  g.add(lantern);

  const sideBanner = createKonohaBanner(palette, 0.55, 1.85, 'Ichiraku_Side_Banner');
  sideBanner.position.set(2.95, 2.45, 2.88);
  g.add(sideBanner);

  // Exterior industrial pipes + kitchen gas tanks along the East wall
  const pipes = createKonohaPipeCluster(palette, 3.9, 0.12, 2, 0.3);
  pipes.position.set(2.94, 0.45, -0.8);
  pipes.rotation.y = Math.PI * 0.5;
  g.add(pipes);

  for (const gz of [0.25, 0.78]) {
    const gasTank = createBeveledKonohaDrumMesh(0.22, 0.22, 1.15, palette.pipeIron, palette, {
      radialSegments: 12,
      subtleEdges: true,
      skipArchTrim: true,
    });
    gasTank.position.set(3.05, 1.02, gz);
    g.add(gasTank);
  }
}

// ============================================================================
// 15. KONOHA HOT SPRINGS SENTO BATHHOUSE (konohaBathhouseSento, 2x2, H 9.2m)
// ============================================================================
function buildBathhouseSento(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(15.2, 0.55, 15.2, palette.stoneLight, palette, {
    cornerRadius: 0.3,
    bevel: 0.06,
  });
  base.position.y = 0.275;
  g.add(base);

  // Grand traditional Sento bathhouse hall
  const mainHall = createBeveledKonohaBlockMesh(11.6, 5.2, 8.2, palette.plasterWall, palette, {
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  mainHall.position.set(-0.8, 3.15, -1.6);
  g.add(mainHall);

  const mainRoof = createKonohaHipRoof(
    palette,
    12.8,
    9.4,
    2.4,
    palette.greenRoof,
    'Sento_Main_Roof',
  );
  mainRoof.position.set(-0.8, 5.75, -1.6);
  g.add(mainRoof);

  // Front Karahafu-style gabled entrance vestibule with '木ノ葉湯・ゆ' signboard
  const vestibule = createBeveledKonohaBlockMesh(4.6, 3.6, 2.8, palette.vermilionWall, palette, {
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  vestibule.position.set(-0.8, 2.35, 3.4);
  g.add(vestibule);

  const vestRoof = createKonohaHipRoof(
    palette,
    5.4,
    3.6,
    1.45,
    palette.slateRoof,
    'Sento_Vestibule_Roof',
  );
  vestRoof.position.set(-0.8, 4.15, 3.4);
  g.add(vestRoof);

  const portal = createKonohaPortal(palette, 2.2, 2.3, 0.55, 'Sento_Portal', {
    norenMat: palette.blueRoof,
    withSteps: true,
  });
  portal.position.set(-0.8, 0.55, 4.85);
  g.add(portal);

  for (const bx of [-1.85, 0.25]) {
    const bracket = createBeveledKonohaBlockMesh(0.14, 0.16, 0.56, palette.woodTimber, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    bracket.position.set(bx, 4.42, 5.12);
    g.add(bracket);
  }
  const sign = createKonohaSignboard(palette, palette.signSento, 2.8, 0.92, 'Sento_Sign');
  sign.position.set(-0.8, 4.48, 5.44);
  g.add(sign);

  // Tall boiler chimney stack with rising hot-spring steam cloud puffs!
  const chimney = createBeveledKonohaDrumMesh(0.55, 0.78, 8.2, palette.vermilionWall, palette, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.05,
  });
  chimney.position.set(-5.8, 4.65, -4.6);
  g.add(chimney);

  const steamPuff = makeKonohaMesh(
    new THREE.SphereGeometry(0.75, 14, 12),
    palette.cloudMist,
    palette,
    { noEdges: true, castShadow: false },
  );
  steamPuff.position.set(-5.8, 9.15, -4.6);
  g.add(steamPuff);

  // Outdoor rock-rimmed Rotenburo hot spring bath on the East courtyard (+X)
  const poolRim = createBeveledKonohaBlockMesh(3.8, 0.65, 6.2, palette.hokageRock, palette, {
    cornerRadius: 0.35,
    bevel: 0.08,
  });
  poolRim.position.set(5.1, 0.85, 0.8);
  g.add(poolRim);

  const water = createBeveledKonohaBlockMesh(2.9, 0.22, 5.3, palette.riverWater, palette, {
    noEdges: true,
    cornerRadius: 0.25,
    bevel: 0.03,
  });
  water.position.set(5.1, 1.15, 0.8);
  g.add(water);
}

// ============================================================================
// 16. FORTIFIED KONOHA WALL & PIPE RAMPART (konohaPerimeterWall, 2x1, H 6.8m)
// ============================================================================
function buildPerimeterWall(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Heavy battered stone-and-plaster village curtain wall
  const plinth = createBeveledKonohaBlockMesh(15.6, 1.2, 4.6, palette.stoneDark, palette, {
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  plinth.position.y = 0.6;
  g.add(plinth);

  const wallBody = createBeveledKonohaBlockMesh(15.4, 4.2, 3.6, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.06,
  });
  wallBody.position.y = 3.2;
  g.add(wallBody);

  // Timber-framed sentry gallery & shingled ridge roof along the wall crest
  const parapet = createBeveledKonohaBlockMesh(15.6, 0.75, 4.0, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  parapet.position.y = 5.55;
  g.add(parapet);

  const wallRoof = createKonohaHipRoof(
    palette,
    15.8,
    4.2,
    1.15,
    palette.woodTimber,
    'Perimeter_Wall_Roof',
  );
  wallRoof.position.y = 5.85;
  g.add(wallRoof);

  // Signature bundled external iron utility pipes along the outer face (as in image_f3b23fad.png!)
  for (const sx of [-4.8, 4.8]) {
    const pipes = createKonohaPipeCluster(palette, 5.2, 0.15, 3, 0.36);
    pipes.position.set(sx, 0, 2.08);
    g.add(pipes);
  }

  // Horizontal trunk conduit pipe spanning the wall face
  const trunkPipe = createBeveledKonohaDrumMesh(0.18, 0.18, 15.2, palette.pipeIron, palette, {
    radialSegments: 14,
    noEdges: true,
  });
  trunkPipe.rotation.z = Math.PI * 0.5;
  trunkPipe.position.set(0, 2.45, 2.05);
  g.add(trunkPipe);
}

// ============================================================================
// 17. KONOHA 'あ / ん' MAIN VILLAGE GATE (konohaMainGate, 2x1, H 9.6m)
//     1:1 Anime & Theme-Park Silhouette (image_f3b23fad.png & image_87e80f67.png):
//     - Twin heavy stone-block gate bastions with stepped perimeter wing walls
//     - 3 thick dark-iron vertical utility pipes per side with 90-degree top
//       elbows arching right over the bastion wall crest
//     - Wide, low-pitched trapezoidal wooden-plank lintel roof with vertical
//       timber batten ribs (NOT a tall steep pyramid!)
//     - Overhead arched plaque reading '忍 [Konoha Leaf Spiral] 忍' flanked by
//       twin sculpted circular grey stone drum medallions
//     - Tall sage-green vertical-plank wooden double doors painted with giant
//       crimson hiragana 'あ' (Left) and 'ん' (Right) + horizontal bracing bars!
// ============================================================================
function buildMainGate(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Cobble gateway roadway pad
  const roadPad = createBeveledKonohaBlockMesh(15.4, 0.35, 7.6, palette.cobbleStreet, palette, {
    cornerRadius: 0.25,
    bevel: 0.05,
    skipArchTrim: true,
  });
  roadPad.position.y = 0.175;
  g.add(roadPad);

  // Left & Right heavy battered stone-block gate bastions & lateral perimeter wing walls
  for (const sx of [-1, 1]) {
    const bastionBase = createBeveledKonohaBlockMesh(
      4.6,
      1.5,
      5.2,
      palette.stoneDark,
      palette,
      { cornerRadius: 0.22, bevel: 0.06, skipArchTrim: true },
    );
    bastionBase.position.set(sx * 5.05, 0.75, 0);
    g.add(bastionBase);

    const bastionWall = createBeveledKonohaBlockMesh(
      4.2,
      4.9,
      4.4,
      palette.plasterWall,
      palette,
      { cornerRadius: 0.18, bevel: 0.06 },
    );
    bastionWall.position.set(sx * 5.05, 3.85, 0);
    g.add(bastionWall);

    // Stepped lateral stone wing walls connecting to the village perimeter ramparts
    const wingWall = createBeveledKonohaBlockMesh(1.4, 4.4, 3.4, palette.hokageRock, palette, {
      cornerRadius: 0.14,
      bevel: 0.05,
      skipArchTrim: true,
    });
    wingWall.position.set(sx * 7.1, 2.55, 0);
    g.add(wingWall);

    // Timber gate pillar jambs flanking the central 5.4m gateway
    const jamb = createBeveledKonohaBlockMesh(0.58, 6.4, 1.5, palette.woodTimber, palette, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.03,
      skipArchTrim: true,
    });
    jamb.position.set(sx * 2.85, 3.35, 0);
    g.add(jamb);

    // Signature 3 thick dark-iron industrial utility pipes flanking both sides of the Konoha Gate (image_f3b23fad.png!)
    const frontPipes = createKonohaPipeCluster(palette, 6.15, 0.22, 3, 0.52);
    frontPipes.position.set(sx * 5.15, 0.35, 2.48);
    g.add(frontPipes);

    const backPipes = createKonohaPipeCluster(palette, 5.85, 0.18, 2, 0.44);
    backPipes.position.set(sx * 5.15, 0.35, -2.48);
    backPipes.rotation.y = Math.PI;
    g.add(backPipes);
  }

  // Heavy stone-and-timber lintel beam spanning the gateway
  const lintelBeam = createBeveledKonohaBlockMesh(12.6, 1.45, 3.6, palette.plasterWall, palette, {
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  lintelBeam.position.set(0, 6.15, 0);
  g.add(lintelBeam);

  // Twin sculpted circular grey stone drum medallions flanking the '忍 [Leaf] 忍' plaque (1:1 to image_f3b23fad.png!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1.82, 1.82]) {
      const stoneDrum = createBeveledKonohaDrumMesh(
        0.58,
        0.62,
        0.24,
        palette.stoneLight,
        palette,
        { radialSegments: 20, subtleEdges: true, bevel: 0.03, skipArchTrim: true },
      );
      stoneDrum.rotation.x = Math.PI * 0.5;
      stoneDrum.position.set(sx * 3.15, 6.15, sz);
      g.add(stoneDrum);
    }
  }

  // Wide, low-pitched trapezoidal wooden-plank lintel roof with vertical batten ribs (1:1 to image_f3b23fad.png!)
  const gateRoofGroup = new THREE.Group();
  gateRoofGroup.name = 'Konoha_Main_Gate_Roof';
  gateRoofGroup.position.set(0, 6.82, 0);

  const lowGateRoof = createKonohaHipRoof(
    palette,
    14.4,
    4.9,
    1.35,
    palette.woodTimber,
    'Konoha_Main_Gate_Low_Roof',
  );
  gateRoofGroup.add(lowGateRoof);

  // 11 Vertical wooden batten ribs across the front and back shingle roof slopes
  for (let i = -5; i <= 5; i++) {
    const rx = i * 1.18;
    for (const sz of [-1, 1]) {
      const batten = createBeveledKonohaBlockMesh(0.12, 0.14, 2.25, palette.stoneDark, palette, {
        noEdges: true,
        skipArchTrim: true,
      });
      batten.position.set(rx, 0.68, sz * 1.18);
      batten.rotation.x = sz * 0.46;
      gateRoofGroup.add(batten);
    }
  }
  g.add(gateRoofGroup);

  // Overhead Gate Plaque: '忍 [Konoha Leaf Spiral] 忍' on both Front (+Z) and Back (-Z)
  for (const [sz, rotY] of [
    [1.82, 0],
    [-1.82, Math.PI],
  ] as const) {
    const plaque = createKonohaSignboard(
      palette,
      palette.gatePlaque,
      4.5,
      1.18,
      `Konoha_Gate_Plaque_${sz > 0 ? 'Front' : 'Back'}`,
    );
    plaque.position.set(0, 6.18, sz);
    plaque.rotation.y = rotY;
    g.add(plaque);
  }

  // Animated Sage-Green Double Wooden Gate Doors with Crimson 'あ' (Left) and 'ん' (Right)!
  const leftDoorSlider = new THREE.Group();
  leftDoorSlider.name = 'Konoha_Gate_Slider_Left';
  const leftDoorLeaf = new THREE.Group();
  leftDoorLeaf.name = 'Konoha_Gate_Door_A_Left';
  leftDoorLeaf.position.set(-1.34, 2.95, 0);

  const leftDoorFrame = createBeveledKonohaBlockMesh(
    2.62,
    5.2,
    0.36,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.02, skipArchTrim: true },
  );
  leftDoorLeaf.add(leftDoorFrame);

  for (const [sz, rotY] of [
    [0.19, 0],
    [-0.19, Math.PI],
  ] as const) {
    const faceA = makeKonohaMesh(
      new THREE.PlaneGeometry(2.46, 5.0),
      palette.gateDoorLeft,
      palette,
      { noEdges: true },
    );
    faceA.position.z = sz;
    faceA.rotation.y = rotY;
    leftDoorLeaf.add(faceA);
  }
  leftDoorSlider.add(leftDoorLeaf);
  g.add(leftDoorSlider);

  const rightDoorSlider = new THREE.Group();
  rightDoorSlider.name = 'Konoha_Gate_Slider_Right';
  const rightDoorLeaf = new THREE.Group();
  rightDoorLeaf.name = 'Konoha_Gate_Door_N_Right';
  rightDoorLeaf.position.set(1.34, 2.95, 0);

  const rightDoorFrame = createBeveledKonohaBlockMesh(
    2.62,
    5.2,
    0.36,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.02, skipArchTrim: true },
  );
  rightDoorLeaf.add(rightDoorFrame);

  for (const [sz, rotY] of [
    [0.19, 0],
    [-0.19, Math.PI],
  ] as const) {
    const faceN = makeKonohaMesh(
      new THREE.PlaneGeometry(2.46, 5.0),
      palette.gateDoorRight,
      palette,
      { noEdges: true },
    );
    faceN.position.z = sz;
    faceN.rotation.y = rotY;
    rightDoorLeaf.add(faceN);
  }
  rightDoorSlider.add(rightDoorLeaf);
  g.add(rightDoorSlider);

  out.animatedGates.push({
    left: leftDoorSlider,
    right: rightDoorSlider,
    slideDistance: 2.15,
  });

  // Gatehouse sentry lantern beacon
  const beacon = makeKonohaMesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    palette.lanternGlow,
    palette,
    { noEdges: true, castShadow: false },
  );
  beacon.position.set(0, 5.45, 1.92);
  g.add(beacon);
  out.animatedBeacons.push(beacon);
  out.explodeLayers.push({ obj: gateRoofGroup, baseY: gateRoofGroup.position.y, lift: 2.2 });
}

// ============================================================================
// 18. NAKA RIVER COVERED WOODEN BRIDGE (konohaWoodenBridge, 2x1, H 6.2m)
// ============================================================================
function buildWoodenBridge(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Flowing Naka River water channel base
  const riverBed = createBeveledKonohaBlockMesh(15.2, 0.35, 7.4, palette.stoneDark, palette, {
    cornerRadius: 0.25,
    bevel: 0.05,
  });
  riverBed.position.y = 0.175;
  g.add(riverBed);

  const water = createBeveledKonohaBlockMesh(10.6, 0.22, 7.2, palette.riverWater, palette, {
    noEdges: true,
    cornerRadius: 0.2,
    bevel: 0.03,
  });
  water.position.y = 0.38;
  g.add(water);

  // Stone abutment piers on East & West riverbanks
  for (const sx of [-1, 1]) {
    const abutment = createBeveledKonohaBlockMesh(2.6, 1.6, 5.4, palette.stoneLight, palette, {
      cornerRadius: 0.16,
      bevel: 0.05,
    });
    abutment.position.set(sx * 6.2, 0.8, 0);
    g.add(abutment);
  }

  // Gently arched timber bridge deck & vermilion balustrades
  const deck = createBeveledKonohaBlockMesh(14.6, 0.52, 4.4, palette.woodTimber, palette, {
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  deck.position.y = 1.65;
  g.add(deck);

  for (const sz of [-1.95, 1.95]) {
    const rail = createBeveledKonohaBlockMesh(14.4, 0.82, 0.18, palette.vermilionWall, palette, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    rail.position.set(0, 2.25, sz);
    g.add(rail);
  }

  // Central covered bridge pavilion with vermilion kawara-tile hipped roof
  for (const sx of [-2.4, 2.4]) {
    for (const sz of [-1.85, 1.85]) {
      const post = createBeveledKonohaBlockMesh(0.24, 2.6, 0.24, palette.woodTimber, palette, {
        noEdges: true,
      });
      post.position.set(sx, 3.15, sz);
      g.add(post);
    }
  }

  const pavRoof = createKonohaHipRoof(
    palette,
    6.4,
    5.2,
    1.65,
    palette.vermilionRoof,
    'Bridge_Pavilion_Roof',
  );
  pavRoof.position.set(0, 4.4, 0);
  g.add(pavRoof);

  for (const lx of [-2.8, 2.8]) {
    const lantern = createKonohaLantern(palette, 1.0);
    lantern.position.set(lx, 3.9, 2.05);
    g.add(lantern);
  }
}

function normalizeKonohaPieceToGrid(
  out: BuiltNarutoPiece,
  pieceId: KonohaPieceId,
): BuiltNarutoPiece {
  // True Unity 1:1 real-world meter calibration on the 6.0m modular grid
  // (doorways ~2.4m tall for 1.83m / 6ft characters; houses 7–12m; Kage landmarks 24–30m)
  const sxz = 0.78;
  const sy =
    pieceId === 'konohaMainGate'
      ? 1.44
      : pieceId === 'konohaHokageMansion' || pieceId === 'konohaHokageMonument'
        ? 1.24
        : 1.15;
  const aspectComp = sxz / sy;

  out.root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.SphereGeometry) {
      obj.scale.y *= aspectComp;
    } else if (obj.userData?.preserveVerticalCircle) {
      obj.scale.y = aspectComp;
    }
  });

  out.root.scale.set(sxz, sy, sxz);
  return out;
}

export function buildHiddenLeafPiece(
  pieceId: KonohaPieceId,
  palette: KonohaMaterialPalette,
): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = `Konoha_${pieceId}`;

  const out: BuiltNarutoPiece = {
    root,
    explodeLayers: [],
    animatedGates: [],
    animatedBeacons: [],
  };

  if (buildHiddenLeafDistrictPiece(pieceId, palette, out)) {
    return normalizeKonohaPieceToGrid(out, pieceId);
  }

  switch (pieceId) {
    case 'konohaHokageMansion':
      buildHokageMansion(palette, out);
      break;
    case 'konohaHokageMonument':
      buildHokageMonument(palette, out);
      break;
    case 'konohaNinjaAcademy':
      buildNinjaAcademy(palette, out);
      break;
    case 'konohaChuninArena':
      buildChuninArena(palette, out);
      break;
    case 'konohaBluePagodaTower':
      buildBluePagodaTower(palette, out);
      break;
    case 'konohaRedRoofTower':
      buildRedRoofTower(palette, out);
      break;
    case 'konohaAviaryTower':
      buildAviaryTower(palette, out);
      break;
    case 'konohaAnbuWatchpost':
      buildAnbuWatchpost(palette, out);
      break;
    case 'konohaTrainingGround':
      buildTrainingGround(palette, out);
      break;
    case 'konohaRedRoofHouse':
      buildRedRoofHouse(palette, out);
      break;
    case 'konohaGreenRoofDuplex':
      buildGreenRoofDuplex(palette, out);
      break;
    case 'konohaApartmentBlock':
      buildApartmentBlock(palette, out);
      break;
    case 'konohaClanCompound':
      buildClanCompound(palette, out);
      break;
    case 'konohaIchirakuRamen':
      buildIchirakuRamen(palette, out);
      break;
    case 'konohaBathhouseSento':
      buildBathhouseSento(palette, out);
      break;
    case 'konohaPerimeterWall':
      buildPerimeterWall(palette, out);
      break;
    case 'konohaMainGate':
      buildMainGate(palette, out);
      break;
    case 'konohaWoodenBridge':
      buildWoodenBridge(palette, out);
      break;
  }

  return normalizeKonohaPieceToGrid(out, pieceId);
}
