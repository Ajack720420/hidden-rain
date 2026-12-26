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
  createFireCrestMedallion,
  createKonohaPortal,
  createKonohaPipeCluster,
  createKonohaTree,
  createKonohaLantern,
  createKonohaBanner,
  createKonohaSignboard,
} from './konohaGeometryHelpers';
import {
  buildAAABush,
  buildAAAForestOfDeathGiant,
  buildAAAGrassCluster,
  buildAAAMushroomCluster,
  buildAAARainforestFern,
  buildAAARock,
} from './narutoFoliageEngine';

// ============================================================================
// 19. KONOHA GENERAL HOSPITAL (konohaHospitalBuilding, 2x2, H 10.6m)
// ============================================================================
function buildHospitalBuilding(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Stepped stone foundation plaza
  const base = createBeveledKonohaBlockMesh(15.2, 0.7, 15.2, palette.stoneLight, palette, {
    cornerRadius: 0.35,
    bevel: 0.08,
  });
  base.position.y = 0.35;
  g.add(base);

  // Main 3-story central medical block
  const mainBody = createBeveledKonohaBlockMesh(11.6, 6.2, 7.6, palette.plasterWall, palette, {
    cornerRadius: 0.25,
    bevel: 0.07,
  });
  mainBody.position.set(0, 3.8, -1.2);
  g.add(mainBody);

  // Forward East & West inpatient wings (L/U-shaped courtyard layout)
  for (const sx of [-1, 1]) {
    const wing = createBeveledKonohaBlockMesh(3.8, 5.2, 6.4, palette.plasterWall, palette, {
      cornerRadius: 0.2,
      bevel: 0.06,
    });
    wing.position.set(sx * 4.4, 3.3, 2.6);
    g.add(wing);

    const wingRoof = createKonohaHipRoof(
      palette,
      4.4,
      7.0,
      1.35,
      palette.greenRoof,
      `Hospital_Wing_Roof_${sx}`,
    );
    wingRoof.position.set(sx * 4.4, 5.9, 2.6);
    g.add(wingRoof);
  }

  // Green hospital band & window rows across main facade
  for (const wy of [2.2, 3.8, 5.3]) {
    const trim = createBeveledKonohaBlockMesh(11.8, 0.22, 7.8, palette.greenRoof, palette, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.03,
    });
    trim.position.set(0, wy - 0.55, -1.2);
    g.add(trim);

    for (const wx of [-4.0, -2.0, 0, 2.0, 4.0]) {
      const win = createBeveledKonohaBlockMesh(1.15, 0.78, 0.14, palette.shojiWindow, palette, {
        noEdges: true,
        cornerRadius: 0.04,
        bevel: 0.02,
      });
      win.position.set(wx, wy, 2.62);
      g.add(win);
    }
  }

  // Rooftop fenced terrace deck (iconic rooftop where Naruto & Sasuke clashed by the water tanks!)
  const roofParapet = createBeveledKonohaBlockMesh(12.0, 0.55, 8.0, palette.stoneLight, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
    skipArchTrim: true,
  });
  roofParapet.position.set(0, 7.1, -1.2);
  g.add(roofParapet);

  // Perimeter rooftop safety railing fence & corner posts around the Hospital roof arena
  for (const [fx, fz, fw, fd] of [
    [0, 2.68, 11.6, 0.12],
    [0, -5.08, 11.6, 0.12],
    [-5.78, -1.2, 0.12, 7.6],
    [5.78, -1.2, 0.12, 7.6],
  ] as const) {
    const fenceRail = createBeveledKonohaBlockMesh(fw, 0.72, fd, palette.pipeIron, palette, {
      subtleEdges: true,
      skipArchTrim: true,
    });
    fenceRail.position.set(fx, 7.72, fz);
    g.add(fenceRail);
  }

  // Central penthouse elevator/stairwell bulkhead with green hipped roof
  const penthouse = createBeveledKonohaBlockMesh(4.4, 2.2, 3.6, palette.plasterWall, palette, {
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  penthouse.position.set(0, 8.4, -2.5);
  g.add(penthouse);

  const pentRoof = createKonohaHipRoof(
    palette,
    5.2,
    4.3,
    1.25,
    palette.greenRoof,
    'Hospital_Penthouse_Roof',
  );
  pentRoof.position.set(0, 9.5, -2.5);
  g.add(pentRoof);

  // Twin elevated cylindrical steel water tanks on cross-braced steel legs + connecting pipe bridge!
  for (const sx of [-1, 1]) {
    const tankX = sx * 3.85;
    const tankZ = -0.35;
    for (const lx of [-0.62, 0.62]) {
      for (const lz of [-0.62, 0.62]) {
        const leg = createBeveledKonohaBlockMesh(0.16, 1.35, 0.16, palette.pipeIron, palette, {
          noEdges: true,
          skipArchTrim: true,
        });
        leg.position.set(tankX + lx, 7.98, tankZ + lz);
        g.add(leg);
      }
    }
    const tankPlatform = createBeveledKonohaDrumMesh(1.32, 1.28, 0.18, palette.pipeIron, palette, {
      radialSegments: 20,
      noEdges: true,
      skipArchTrim: true,
    });
    tankPlatform.position.set(tankX, 8.68, tankZ);
    g.add(tankPlatform);

    const tank = createBeveledKonohaDrumMesh(1.18, 1.18, 2.15, palette.stoneLight, palette, {
      radialSegments: 24,
      subtleEdges: true,
      bevel: 0.06,
      skipArchTrim: true,
    });
    tank.position.set(tankX, 9.8, tankZ);
    g.add(tank);

    // Steel hoop bands around each cylindrical water tank
    for (const hy of [9.25, 9.8, 10.35]) {
      const hoop = makeKonohaMesh(
        new THREE.TorusGeometry(1.2, 0.045, 8, 24),
        palette.pipeIron,
        palette,
        { noEdges: true },
      );
      hoop.rotation.x = Math.PI * 0.5;
      hoop.position.set(tankX, hy, tankZ);
      g.add(hoop);
    }

    const tankCap = createKonohaConicalRoof(palette, 1.28, 0.62, palette.pipeIron, {
      withFinial: false,
      radialSegments: 24,
    });
    tankCap.position.set(tankX, 10.85, tankZ);
    g.add(tankCap);
  }

  // Horizontal feeder water conduit pipe linking the twin rooftop water tanks
  const bridgePipe = createBeveledKonohaDrumMesh(0.14, 0.14, 5.4, palette.pipeIron, palette, {
    radialSegments: 12,
    noEdges: true,
    skipArchTrim: true,
  });
  bridgePipe.rotation.z = Math.PI * 0.5;
  bridgePipe.position.set(0, 8.85, -0.35);
  g.add(bridgePipe);

  // Front emergency entrance canopy & Fire/Medical medallion
  const entrance = createKonohaPortal(palette, 2.4, 2.4, 0.65, 'Hospital_Entrance', {
    withTiledHood: true,
    withSteps: true,
  });
  entrance.position.set(0, 0.7, 2.75);
  g.add(entrance);

  const crest = createFireCrestMedallion(palette, 0.85, 'Hospital_Crest');
  crest.position.set(0, 8.45, -0.62);
  g.add(crest);

  // Animated rooftop emergency beacon
  const beacon = makeKonohaMesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    palette.lanternGlow,
    palette,
    { noEdges: true, castShadow: false },
  );
  beacon.position.set(0, 10.95, -2.5);
  g.add(beacon);
  out.animatedBeacons.push(beacon);
  out.explodeLayers.push({ obj: pentRoof, baseY: pentRoof.position.y, lift: 1.8 });
}

// ============================================================================
// 20. TRADITIONAL DANGO & SWEET TEA SHOP (konohaDangoTeahouse, 1x1, H 6.0m)
// ============================================================================
function buildDangoTeahouse(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.4, 0.45, 7.4, palette.cobbleStreet, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.225;
  g.add(base);

  // Cozy single-story timber-and-plaster teahouse
  const body = createBeveledKonohaBlockMesh(5.6, 3.2, 4.4, palette.plasterWall, palette, {
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  body.position.set(0, 2.05, -0.8);
  g.add(body);

  // Swooping green tiled hipped roof
  const roof = createKonohaHipRoof(
    palette,
    6.4,
    5.2,
    1.75,
    palette.greenRoof,
    'Dango_Teahouse_Roof',
  );
  roof.position.set(0, 3.65, -0.8);
  g.add(roof);

  // Slanted front timber veranda awning over outdoor tea seating
  const awning = createBeveledKonohaBlockMesh(5.8, 0.18, 2.1, palette.vermilionRoof, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  awning.position.set(0, 2.95, 1.95);
  awning.rotation.x = 0.24;
  g.add(awning);

  for (const sx of [-2.4, 0, 2.4]) {
    const post = createBeveledKonohaBlockMesh(0.18, 2.4, 0.18, palette.woodTimber, palette, {
      noEdges: true,
    });
    post.position.set(sx, 1.6, 2.75);
    g.add(post);
  }

  // Noren doorway + Red-cloth outdoor dango tea benches (engawa)
  const portal = createKonohaPortal(palette, 1.7, 2.2, 0.5, 'Dango_Portal', {
    norenMat: palette.vermilionWall,
  });
  portal.position.set(0, 0.45, 1.45);
  g.add(portal);

  for (const sx of [-1.75, 1.75]) {
    const bench = createBeveledKonohaBlockMesh(1.45, 0.48, 0.65, palette.vermilionWall, palette, {
      subtleEdges: true,
      cornerRadius: 0.05,
      bevel: 0.025,
    });
    bench.position.set(sx, 0.69, 2.15);
    g.add(bench);
  }

  // Giant decorative 3-color Hanami Dango Skewer display sign by the door (pink, white, green spheres!)
  const skewerPole = createBeveledKonohaDrumMesh(0.05, 0.06, 2.1, palette.woodTimber, palette, {
    radialSegments: 10,
    noEdges: true,
  });
  skewerPole.position.set(2.75, 1.5, 2.65);
  skewerPole.rotation.z = -0.15;
  g.add(skewerPole);

  const dangoMats = [palette.foliageBright, palette.stoneLight, palette.blossomPink];
  for (let i = 0; i < 3; i++) {
    const ball = makeKonohaMesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      dangoMats[i],
      palette,
      { noEdges: true },
    );
    ball.position.set(2.75 + (i - 1) * 0.06, 1.25 + i * 0.44, 2.65);
    g.add(ball);
  }

  // Framed Dango Shop Signboard + Lantern cleanly mounted forward of front eave
  for (const bx of [-0.95, 0.95]) {
    const bracket = createBeveledKonohaBlockMesh(0.12, 0.14, 0.54, palette.woodTimber, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    bracket.position.set(bx, 3.88, 2.02);
    g.add(bracket);
  }
  const sign = createKonohaSignboard(palette, palette.signDango, 2.4, 0.82, 'Dango_Sign');
  sign.position.set(0, 3.92, 2.32);
  g.add(sign);

  const lantern = createKonohaLantern(palette, 1.1);
  lantern.position.set(-2.4, 2.45, 2.95);
  g.add(lantern);
}

// ============================================================================
// 21. YAKINIKU Q BBQ RESTAURANT (konohaYakinikuRestaurant, 2x1, H 7.0m)
// ============================================================================
function buildYakinikuRestaurant(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(15.0, 0.5, 7.4, palette.stoneLight, palette, {
    cornerRadius: 0.25,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // Wide 2-story warm vermilion-and-timber dining hall (Choji's favorite restaurant!)
  const lowerHall = createBeveledKonohaBlockMesh(13.2, 3.1, 5.6, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  lowerHall.position.set(0, 2.05, -0.2);
  g.add(lowerHall);

  const upperHall = createBeveledKonohaBlockMesh(11.4, 2.2, 4.6, palette.vermilionWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  upperHall.position.set(0, 4.6, -0.3);
  g.add(upperHall);

  // Lower skirt eave + Main hipped roof
  const skirtEave = createBeveledKonohaBlockMesh(14.0, 0.28, 6.4, palette.vermilionRoof, palette, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  skirtEave.position.set(0, 3.6, -0.2);
  g.add(skirtEave);

  const topRoof = createKonohaHipRoof(
    palette,
    12.4,
    5.4,
    1.6,
    palette.vermilionRoof,
    'Yakiniku_Roof',
  );
  topRoof.position.set(0, 5.65, -0.3);
  g.add(topRoof);

  // Twin BBQ smoke extraction ducts & rooftop chimneys
  for (const sx of [-3.6, 3.6]) {
    const flue = createBeveledKonohaDrumMesh(0.32, 0.38, 2.4, palette.pipeIron, palette, {
      radialSegments: 14,
      subtleEdges: true,
    });
    flue.position.set(sx, 6.1, -1.6);
    g.add(flue);

    const smokePuff = makeKonohaMesh(
      new THREE.DodecahedronGeometry(0.45, 1),
      palette.cloudMist,
      palette,
      { noEdges: true, castShadow: false },
    );
    smokePuff.position.set(sx, 7.45, -1.6);
    g.add(smokePuff);
  }

  // Glowing shoji dining booths across the front
  for (const wx of [-4.4, -2.4, 2.4, 4.4]) {
    const win = createBeveledKonohaBlockMesh(1.4, 1.2, 0.16, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win.position.set(wx, 2.1, 2.62);
    g.add(win);
  }

  const portal = createKonohaPortal(palette, 2.2, 2.3, 0.55, 'Yakiniku_Portal', {
    withTiledHood: true,
    norenMat: palette.vermilionRoof,
  });
  portal.position.set(0, 0.5, 2.65);
  g.add(portal);

  const sign = createKonohaSignboard(palette, palette.signYakiniku, 3.1, 0.95, 'Yakiniku_Sign');
  sign.position.set(0, 4.55, 2.12);
  g.add(sign);

  for (const lx of [-1.6, 1.6]) {
    const lantern = createKonohaLantern(palette, 1.05);
    lantern.position.set(lx, 2.65, 3.05);
    g.add(lantern);
  }
}

// ============================================================================
// 22. TENTEN'S NINJA TOOL & SCROLL ARMORY (konohaNinjaToolShop, 2x1, H 7.2m)
// ============================================================================
function buildNinjaToolShop(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(14.8, 0.5, 7.4, palette.stoneDark, palette, {
    cornerRadius: 0.24,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // Heavy timber-and-plaster armory hall with dark slate roof
  const mainBody = createBeveledKonohaBlockMesh(12.6, 4.4, 5.4, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  mainBody.position.set(0, 2.7, -0.3);
  g.add(mainBody);

  // Reinforced iron vertical corner bands
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const brace = createBeveledKonohaBlockMesh(0.36, 4.5, 0.36, palette.pipeIron, palette, {
        noEdges: true,
      });
      brace.position.set(sx * 6.18, 2.7, -0.3 + sz * 2.58);
      g.add(brace);
    }
  }

  const roof = createKonohaHipRoof(
    palette,
    13.6,
    6.4,
    1.95,
    palette.slateRoof,
    'Ninja_Tool_Shop_Roof',
  );
  roof.position.set(0, 4.9, -0.3);
  g.add(roof);

  // Giant Decorative Summoning Scroll mounted over the roof ridge!
  const scrollBody = createBeveledKonohaDrumMesh(0.48, 0.48, 4.2, palette.vermilionWall, palette, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.04,
  });
  scrollBody.rotation.z = Math.PI * 0.5;
  scrollBody.position.set(0, 6.75, 0.4);
  g.add(scrollBody);

  for (const sx of [-1, 1]) {
    const roller = createBeveledKonohaDrumMesh(0.22, 0.22, 0.6, palette.woodTimber, palette, {
      radialSegments: 12,
      noEdges: true,
    });
    roller.rotation.z = Math.PI * 0.5;
    roller.position.set(sx * 2.25, 6.75, 0.4);
    g.add(roller);
  }

  // Outdoor Shuriken Target Display & Weapon Racks on front porch
  for (const sx of [-3.8, 3.8]) {
    const targetPost = createBeveledKonohaBlockMesh(0.24, 1.8, 0.24, palette.woodTimber, palette, {
      noEdges: true,
    });
    targetPost.position.set(sx, 1.4, 2.85);
    g.add(targetPost);

    const bullseye = createFireCrestMedallion(palette, 0.55, `Target_${sx}`);
    bullseye.position.set(sx, 1.85, 2.95);
    g.add(bullseye);
  }

  const portal = createKonohaPortal(palette, 2.2, 2.3, 0.55, 'ToolShop_Portal', {
    withTiledHood: true,
    norenMat: palette.blueRoof,
  });
  portal.position.set(0, 0.5, 2.45);
  g.add(portal);

  for (const bx of [-1.25, 1.25]) {
    const cleat = createBeveledKonohaBlockMesh(0.14, 0.22, 0.24, palette.woodTimber, palette, {
      noEdges: true,
      skipArchTrim: true,
    });
    cleat.position.set(bx, 4.15, 2.54);
    g.add(cleat);
  }
  const sign = createKonohaSignboard(palette, palette.signToolShop, 3.2, 0.9, 'ToolShop_Sign');
  sign.position.set(0, 4.15, 2.68);
  g.add(sign);
}

// ============================================================================
// 23. YAMANAKA FLOWER SHOP (konohaYamanakaFlowers, 1x1, H 6.4m)
// ============================================================================
function buildYamanakaFlowers(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.4, 0.45, 7.4, palette.cobbleStreet, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.225;
  g.add(base);

  // Charming 2-story floral boutique (Ino Yamanaka's family shop!)
  const mainBody = createBeveledKonohaBlockMesh(5.2, 4.2, 4.4, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  mainBody.position.set(-0.4, 2.55, -0.7);
  g.add(mainBody);

  const roof = createKonohaHipRoof(
    palette,
    6.0,
    5.2,
    1.65,
    palette.greenRoof,
    'Yamanaka_Roof',
  );
  roof.position.set(-0.4, 4.65, -0.7);
  g.add(roof);

  // Side illuminated glass/shoji greenhouse conservatory wing
  const greenhouse = createBeveledKonohaBlockMesh(2.2, 2.6, 3.8, palette.shojiWindow, palette, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  greenhouse.position.set(2.3, 1.75, 0.1);
  g.add(greenhouse);

  // Tiered wooden flower display stands outside with pink & green floral clusters
  for (const sx of [-1.8, 1.9]) {
    for (let tier = 0; tier < 2; tier++) {
      const stand = createBeveledKonohaBlockMesh(
        1.5,
        0.35 + tier * 0.32,
        0.48,
        palette.woodTimber,
        palette,
        { noEdges: true, cornerRadius: 0.04, bevel: 0.02 },
      );
      stand.position.set(sx, 0.62 + tier * 0.16, 2.35 - tier * 0.48);
      g.add(stand);

      const bloomLeft = buildAAABush({
        species: tier % 2 === 0 ? 'sakura' : 'konohaGreen',
        radius: 0.34,
        seed: 71 + tier * 17 + (sx > 0 ? 5 : 0),
        blossoms: tier % 2 === 0 ? 'pink' : 'cream',
      });
      bloomLeft.position.set(sx - 0.32, 0.78 + tier * 0.32, 2.35 - tier * 0.48);
      g.add(bloomLeft);

      const bloomRight = buildAAABush({
        species: tier % 2 === 0 ? 'konohaGreen' : 'sakura',
        radius: 0.32,
        seed: 89 + tier * 19 + (sx > 0 ? 3 : 0),
        blossoms: tier % 2 === 0 ? 'cream' : 'pink',
      });
      bloomRight.position.set(sx + 0.32, 0.78 + tier * 0.32, 2.35 - tier * 0.48);
      g.add(bloomRight);
    }
  }

  const portal = createKonohaPortal(palette, 1.6, 2.1, 0.48, 'FlowerShop_Portal', {
    withTiledHood: true,
    norenMat: palette.greenRoof,
  });
  portal.position.set(-0.4, 0.45, 1.55);
  g.add(portal);

  const sign = createKonohaSignboard(palette, palette.signFlowerShop, 2.3, 0.82, 'FlowerShop_Sign');
  sign.position.set(-0.4, 3.8, 1.62);
  g.add(sign);
}

// ============================================================================
// 24. NAKA SHRINE & VERMILION TORII SANCTUM (konohaNakaShrine, 2x1, H 7.6m)
// ============================================================================
function buildNakaShrine(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Raised sacred stone podium concealing the secret Uchiha stone tablet hall beneath
  const lowerPlinth = createBeveledKonohaBlockMesh(14.8, 0.65, 7.4, palette.stoneDark, palette, {
    cornerRadius: 0.28,
    bevel: 0.07,
  });
  lowerPlinth.position.y = 0.325;
  g.add(lowerPlinth);

  const upperPlinth = createBeveledKonohaBlockMesh(11.6, 0.75, 5.4, palette.stoneLight, palette, {
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  upperPlinth.position.set(-1.1, 1.02, 0);
  g.add(upperPlinth);

  // Main timber-and-plaster Shrine Hall (Haiden)
  const shrineHall = createBeveledKonohaBlockMesh(8.8, 3.6, 4.2, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  shrineHall.position.set(-1.1, 3.2, 0);
  g.add(shrineHall);

  // Heavy dark-slate sacred hipped roof with overhanging eaves
  const shrineRoof = createKonohaHipRoof(
    palette,
    10.4,
    5.4,
    2.4,
    palette.slateRoof,
    'Naka_Shrine_Roof',
  );
  shrineRoof.position.set(-1.1, 5.0, 0);
  g.add(shrineRoof);

  const portal = createKonohaPortal(palette, 2.1, 2.4, 0.55, 'Naka_Shrine_Portal', {
    withSteps: true,
  });
  portal.position.set(-1.1, 1.4, 2.15);
  g.add(portal);

  // Freestanding Vermilion Shinto Torii Gate on the East approach (+X)
  const toriiX = 5.2;
  for (const sz of [-1.45, 1.45]) {
    const pillar = createBeveledKonohaDrumMesh(0.24, 0.28, 4.4, palette.vermilionWall, palette, {
      radialSegments: 16,
      subtleEdges: true,
      bevel: 0.03,
    });
    pillar.position.set(toriiX, 2.85, sz);
    g.add(pillar);

    const plinth = createBeveledKonohaDrumMesh(0.36, 0.4, 0.4, palette.stoneDark, palette, {
      radialSegments: 14,
      noEdges: true,
    });
    plinth.position.set(toriiX, 0.85, sz);
    g.add(plinth);
  }

  // Lower tie beam (Nuki) + Upper lintel (Kasagi) with dark slate cap
  const nuki = createBeveledKonohaBlockMesh(0.28, 0.3, 3.8, palette.vermilionWall, palette, {
    subtleEdges: true,
    cornerRadius: 0.04,
    bevel: 0.02,
  });
  nuki.position.set(toriiX, 4.15, 0);
  g.add(nuki);

  const kasagi = createBeveledKonohaBlockMesh(0.44, 0.34, 4.5, palette.slateRoof, palette, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.03,
  });
  kasagi.position.set(toriiX, 5.05, 0);
  g.add(kasagi);

  // Twin stone guardian lanterns
  for (const sx of [-3.6, 1.4]) {
    const lantern = createKonohaLantern(palette, 1.25);
    lantern.position.set(sx, 1.65, 2.45);
    g.add(lantern);
  }
}

// ============================================================================
// 25. ELEVATED STREET OVERPASS & PIPE ARCH (konohaUtilityOverpass, 2x1, H 6.6m)
// ============================================================================
function buildUtilityOverpass(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Left & Right masonry street bridge towers with internal stairs
  for (const sx of [-1, 1]) {
    const pier = createBeveledKonohaBlockMesh(3.4, 4.6, 5.4, palette.plasterWall, palette, {
      cornerRadius: 0.2,
      bevel: 0.06,
    });
    pier.position.set(sx * 5.6, 2.3, 0);
    g.add(pier);

    const pierRoof = createKonohaHipRoof(
      palette,
      4.0,
      6.0,
      1.35,
      palette.vermilionRoof,
      `Overpass_Pier_Roof_${sx}`,
    );
    pierRoof.position.set(sx * 5.6, 4.6, 0);
    g.add(pierRoof);

    const pipes = createKonohaPipeCluster(palette, 4.5, 0.13, 2, 0.34);
    pipes.position.set(sx * 5.6, 0, 2.85);
    g.add(pipes);
  }

  // Elevated covered wooden pedestrian skybridge spanning 8m clear road opening
  const deck = createBeveledKonohaBlockMesh(8.4, 0.45, 2.8, palette.woodTimber, palette, {
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  deck.position.set(0, 3.6, 0);
  g.add(deck);

  for (const sz of [-1.25, 1.25]) {
    const rail = createBeveledKonohaBlockMesh(8.2, 0.75, 0.16, palette.vermilionWall, palette, {
      subtleEdges: true,
      cornerRadius: 0.03,
      bevel: 0.015,
    });
    rail.position.set(0, 4.15, sz);
    g.add(rail);
  }

  // Twin overhead industrial steam/water pipes spanning alongside the overpass!
  for (const py of [4.85, 5.25]) {
    const pipe = createBeveledKonohaDrumMesh(0.14, 0.14, 11.4, palette.pipeIron, palette, {
      radialSegments: 14,
      noEdges: true,
    });
    pipe.rotation.z = Math.PI * 0.5;
    pipe.position.set(0, py, -1.35);
    g.add(pipe);
  }

  for (const lx of [-2.4, 2.4]) {
    const lantern = createKonohaLantern(palette, 0.95);
    lantern.position.set(lx, 3.25, 1.45);
    g.add(lantern);
  }
}

// ============================================================================
// 26. GIANT FOREST OF DEATH TREE & GATE (konohaForestOfDeathTree, 2x2, H 15.2m)
// ============================================================================
function buildForestOfDeathTree(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  // Sculpted organic mossy forest floor mound
  const mound = createBeveledKonohaDrumMesh(6.8, 7.5, 0.72, palette.foliageDeep, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.14,
  });
  mound.position.y = 0.36;
  g.add(mound);

  // Colossal AAA gnarled ancient Forest of Death giant tree (fluted mossy trunk, 6 arched roots, leaping bough, vines & leaf cards!)
  const giantTree = buildAAAForestOfDeathGiant(44);
  giantTree.position.set(0, 0.65, 0);
  g.add(giantTree);

  // Chiseled mossy woodland boulders framing the giant roots
  const rocks = [
    { x: -3.45, z: 2.35, rx: 1.25, ry: 0.92, rz: 1.05, s: 11 },
    { x: 3.35, z: -2.4, rx: 1.38, ry: 1.05, rz: 1.12, s: 27 },
    { x: -3.2, z: -2.95, rx: 1.15, ry: 0.85, rz: 0.96, s: 43 },
    { x: 3.75, z: 2.05, rx: 0.95, ry: 0.72, rz: 0.88, s: 61 },
  ];
  for (const r of rocks) {
    const rock = buildAAARock({
      rx: r.rx,
      ry: r.ry,
      rz: r.rz,
      style: 'river',
      inkLine: palette.subtleInkLine,
      seed: r.s,
      name: 'FOD_Mossy_Boulder',
      withMossCap: true,
      mossSpecies: 'konohaGreen',
    });
    rock.position.set(r.x, 0.62, r.z);
    g.add(rock);
  }

  // Lush understory: rainforest ferns, leafy forest bushes, mushrooms & arching grass clusters
  for (const [fx, fz, sc, sd] of [
    [-2.4, 3.35, 1.35, 3],
    [2.55, 3.1, 1.25, 9],
    [-4.1, 0.4, 1.2, 15],
    [4.2, -0.35, 1.3, 21],
    [0.2, -4.1, 1.25, 29],
  ] as const) {
    const fern = buildAAARainforestFern(sc, sd);
    fern.position.set(fx, 0.68, fz);
    g.add(fern);
  }

  for (const [bx, bz, rad, sd, bl] of [
    [-4.25, -1.65, 0.95, 5, 'none'],
    [4.15, 0.95, 0.88, 13, 'cream'],
    [1.85, -3.95, 0.92, 23, 'none'],
  ] as const) {
    const bush = buildAAABush({ species: 'konohaGreen', radius: rad, seed: sd, blossoms: bl });
    bush.position.set(bx, 0.66, bz);
    g.add(bush);
  }

  const shrooms = buildAAAMushroomCluster(1.45, 7);
  shrooms.position.set(-2.25, 0.68, 1.95);
  g.add(shrooms);

  for (const [gx, gz, sc, sd] of [
    [-1.1, 4.3, 1.4, 2],
    [1.2, 4.2, 1.35, 8],
    [-3.1, 3.8, 1.25, 14],
    [3.2, 3.6, 1.3, 19],
  ] as const) {
    const grass = buildAAAGrassCluster(sc, 'konohaGreen', sd);
    grass.position.set(gx, 0.68, gz);
    g.add(grass);
  }

  // Training Ground 44 (Forest of Death) perimeter security gate posts, chain-link frame & warning sign
  for (const sx of [-1.85, 1.85]) {
    const post = createBeveledKonohaBlockMesh(0.32, 3.4, 0.32, palette.pipeIron, palette, {
      noEdges: true,
    });
    post.position.set(sx, 2.25, 5.35);
    g.add(post);

    // Side fence wings with wire-mesh cross-rails
    const wingPost = createBeveledKonohaBlockMesh(0.22, 2.75, 0.22, palette.pipeIron, palette, {
      noEdges: true,
    });
    wingPost.position.set(sx + (sx < 0 ? -1.45 : 1.45), 1.92, 4.95);
    g.add(wingPost);

    for (const ry of [1.25, 2.15, 3.0]) {
      const rail = createBeveledKonohaBlockMesh(1.5, 0.1, 0.1, palette.pipeIron, palette, { noEdges: true });
      rail.position.set(sx + (sx < 0 ? -0.72 : 0.72), ry, 5.15);
      rail.rotation.y = sx < 0 ? -0.26 : 0.26;
      g.add(rail);
    }
  }
  const gateHeader = createBeveledKonohaBlockMesh(4.25, 0.34, 0.34, palette.pipeIron, palette, {
    noEdges: true,
  });
  gateHeader.position.set(0, 3.85, 5.35);
  g.add(gateHeader);

  const warningPlaque = createKonohaSignboard(
    palette,
    palette.gatePlaque,
    2.5,
    0.76,
    'Forest_Of_Death_Sign',
  );
  warningPlaque.position.set(0, 3.25, 5.52);
  g.add(warningPlaque);
}

// ============================================================================
// 27. KONOHA NIGHT-LANTERN IZAKAYA TAVERN (konohaIzakayaTavern, 2x1, H 7.6m)
//     Two-story timber-and-plaster shinobi tavern with 5 glowing red chochin
//     paper lanterns under the eaves, stacked straw-bound sake barrels (komodaru),
//     outdoor wooden drinking tables, and '居酒屋・木ノ葉' signboard.
// ============================================================================
function buildIzakayaTavern(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(15.0, 0.5, 7.4, palette.cobbleStreet, palette, {
    cornerRadius: 0.25,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // Ground floor timber-and-plaster tavern hall
  const lowerHall = createBeveledKonohaBlockMesh(12.8, 3.2, 5.2, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  lowerHall.position.set(0, 2.1, -0.4);
  g.add(lowerHall);

  // Slanted street eave awning over the lantern row
  const streetAwning = createBeveledKonohaBlockMesh(
    13.6,
    0.24,
    1.8,
    palette.slateRoof,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.03 },
  );
  streetAwning.position.set(0, 3.55, 2.45);
  streetAwning.rotation.x = 0.2;
  g.add(streetAwning);

  // 2nd floor private tatami banquet loft with warm wood balcony
  const upperLoft = createBeveledKonohaBlockMesh(10.8, 2.3, 4.4, palette.vermilionWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  upperLoft.position.set(0, 4.75, -0.45);
  g.add(upperLoft);

  const mainRoof = createKonohaHipRoof(
    palette,
    12.0,
    5.4,
    1.75,
    palette.slateRoof,
    'Izakaya_Main_Roof',
  );
  mainRoof.position.set(0, 5.85, -0.45);
  g.add(mainRoof);

  // 5 Glowing Chochin Lanterns hanging along the front eaves!
  for (const lx of [-4.8, -2.4, 0, 2.4, 4.8]) {
    const lantern = createKonohaLantern(palette, 1.05);
    lantern.position.set(lx, 2.95, 3.12);
    g.add(lantern);
  }

  // Stacked Sake Barrels (Komodaru) on a timber rack on the West side (-X)
  const barrelRack = createBeveledKonohaBlockMesh(2.6, 0.35, 1.1, palette.woodTimber, palette, {
    noEdges: true,
    cornerRadius: 0.05,
    bevel: 0.02,
  });
  barrelRack.position.set(-4.2, 0.68, 2.55);
  g.add(barrelRack);

  for (let row = 0; row < 2; row++) {
    const count = row === 0 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const bx = -4.2 + (i - (count - 1) * 0.5) * 0.78;
      const by = 1.2 + row * 0.68;
      const barrel = createBeveledKonohaDrumMesh(
        0.34,
        0.34,
        0.72,
        palette.stoneLight,
        palette,
        { radialSegments: 14, subtleEdges: true, bevel: 0.04 },
      );
      barrel.rotation.x = Math.PI * 0.5;
      barrel.position.set(bx, by, 2.55);
      g.add(barrel);
    }
  }

  // Outdoor round wooden tavern table & stools on the East side (+X)
  const tableTop = createBeveledKonohaDrumMesh(0.75, 0.72, 0.14, palette.woodTimber, palette, {
    radialSegments: 16,
    subtleEdges: true,
  });
  tableTop.position.set(4.1, 1.22, 2.65);
  g.add(tableTop);

  const tablePost = createBeveledKonohaDrumMesh(0.16, 0.22, 0.7, palette.woodTimber, palette, {
    radialSegments: 12,
    noEdges: true,
  });
  tablePost.position.set(4.1, 0.85, 2.65);
  g.add(tablePost);

  for (const wx of [-3.6, 0, 3.6]) {
    const win = createBeveledKonohaBlockMesh(1.6, 1.0, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win.position.set(wx, 4.75, 1.78);
    g.add(win);
  }

  const portal = createKonohaPortal(palette, 2.2, 2.3, 0.55, 'Izakaya_Portal', {
    norenMat: palette.vermilionRoof,
  });
  portal.position.set(0, 0.5, 2.25);
  g.add(portal);

  const sign = createKonohaSignboard(palette, palette.signIzakaya, 3.2, 0.92, 'Izakaya_Sign');
  sign.position.set(0, 4.55, 2.02);
  g.add(sign);
}

// ============================================================================
// 28. KONOHA BOOKSTORE & ICHA-ICHA SCROLL SHOP (konohaBookstoreScrollShop, 1x1, H 6.8m)
// ============================================================================
function buildBookstoreScrollShop(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.4, 0.45, 7.4, palette.cobbleStreet, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.225;
  g.add(base);

  const body = createBeveledKonohaBlockMesh(5.6, 4.5, 4.6, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  body.position.set(0, 2.7, -0.6);
  g.add(body);

  const roof = createKonohaHipRoof(
    palette,
    6.4,
    5.4,
    1.85,
    palette.blueRoof,
    'Bookstore_Blue_Roof',
  );
  roof.position.set(0, 4.95, -0.6);
  g.add(roof);

  // Slanted blue-tiled street awning over the outdoor book & scroll racks
  const awning = createBeveledKonohaBlockMesh(5.8, 0.18, 1.75, palette.blueRoof, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  awning.position.set(0, 3.05, 2.05);
  awning.rotation.x = 0.22;
  g.add(awning);

  // Outdoor slanted wooden book display shelves & ceramic scroll barrel on porch
  for (const sx of [-1.75, 1.75]) {
    const bookcase = createBeveledKonohaBlockMesh(
      1.35,
      1.3,
      0.55,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    bookcase.position.set(sx, 1.1, 2.05);
    g.add(bookcase);

    // Colorful book spine rows (orange Icha-Icha volumes + green/red scrolls!)
    for (const [ry, mat] of [
      [1.38, palette.orangeWall],
      [0.95, palette.vermilionWall],
    ] as const) {
      const books = createBeveledKonohaBlockMesh(1.15, 0.28, 0.35, mat, palette, {
        noEdges: true,
      });
      books.position.set(sx, ry, 2.18);
      g.add(books);
    }
  }

  // Ceramic scroll stand with upright jutsu scrolls by the doorway
  const scrollJar = createBeveledKonohaDrumMesh(0.28, 0.24, 0.72, palette.blueRoof, palette, {
    radialSegments: 14,
    subtleEdges: true,
  });
  scrollJar.position.set(2.65, 0.81, 2.35);
  g.add(scrollJar);

  for (const [dx, dz, mat] of [
    [-0.08, 0.04, palette.vermilionRoof],
    [0.09, -0.05, palette.greenRoof],
  ] as const) {
    const scrollTube = createBeveledKonohaDrumMesh(0.08, 0.08, 0.95, mat, palette, {
      radialSegments: 10,
      noEdges: true,
    });
    scrollTube.position.set(2.65 + dx, 1.25, 2.35 + dz);
    scrollTube.rotation.z = dx * 1.4;
    g.add(scrollTube);
  }

  for (const wx of [-1.45, 1.45]) {
    const win = createBeveledKonohaBlockMesh(1.15, 0.95, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win.position.set(wx, 4.1, 1.72);
    g.add(win);
  }

  const portal = createKonohaPortal(palette, 1.55, 2.1, 0.48, 'Bookstore_Portal', {
    norenMat: palette.blueRoof,
  });
  portal.position.set(0, 0.45, 1.72);
  g.add(portal);

  const sign = createKonohaSignboard(palette, palette.signBookstore, 2.5, 0.86, 'Bookstore_Sign');
  sign.position.set(0, 4.15, 1.92);
  g.add(sign);
}

// ============================================================================
// 29. KONOHA GROCER & CORNER GENERAL STORE (konohaGeneralStoreMarket, 2x1, H 7.2m)
// ============================================================================
function buildGeneralStoreMarket(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(14.8, 0.5, 7.4, palette.cobbleStreet, palette, {
    cornerRadius: 0.24,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // Two-wing market store: main 2-story grocer hall + 1-story open produce pavilion
  const mainStore = createBeveledKonohaBlockMesh(8.4, 4.6, 5.2, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  mainStore.position.set(-2.2, 2.8, -0.4);
  g.add(mainStore);

  const mainRoof = createKonohaHipRoof(
    palette,
    9.4,
    6.0,
    1.85,
    palette.greenRoof,
    'General_Store_Roof',
  );
  mainRoof.position.set(-2.2, 5.1, -0.4);
  g.add(mainRoof);

  // East-side open-air produce arcade pavilion (+X)
  const sideWing = createBeveledKonohaBlockMesh(4.6, 3.1, 4.8, palette.orangeWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  sideWing.position.set(4.1, 2.05, -0.4);
  g.add(sideWing);

  const sideRoof = createKonohaHipRoof(
    palette,
    5.4,
    5.6,
    1.45,
    palette.vermilionRoof,
    'General_Store_Side_Roof',
  );
  sideRoof.position.set(4.1, 3.6, -0.4);
  g.add(sideRoof);

  // Slanted market sunshade canopy across the entire front sidewalk
  const canopy = createBeveledKonohaBlockMesh(12.6, 0.2, 1.9, palette.vermilionRoof, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  canopy.position.set(0.4, 3.0, 2.35);
  canopy.rotation.x = 0.24;
  g.add(canopy);

  // Stepped wooden produce crates overflowing with cabbages (green), apples (red) & grain sacks!
  const cratePositions: Array<[number, THREE.Material]> = [
    [-5.0, palette.foliageBright],
    [-3.4, palette.vermilionRoof],
    [1.8, palette.foliageBright],
    [3.4, palette.orangeWall],
    [5.0, palette.vermilionRoof],
  ];
  for (const [cx, itemMat] of cratePositions) {
    const crate = createBeveledKonohaBlockMesh(1.3, 0.68, 0.95, palette.woodTimber, palette, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    crate.position.set(cx, 0.84, 2.45);
    g.add(crate);

    for (const dx of [-0.32, 0, 0.32]) {
      const fruit = makeKonohaMesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        itemMat,
        palette,
        { noEdges: true },
      );
      fruit.position.set(cx + dx, 1.28, 2.45);
      g.add(fruit);
    }
  }

  const portal = createKonohaPortal(palette, 2.0, 2.2, 0.52, 'General_Store_Portal', {
    norenMat: palette.greenRoof,
  });
  portal.position.set(-1.2, 0.5, 2.25);
  g.add(portal);

  const sign = createKonohaSignboard(
    palette,
    palette.signGeneralStore,
    3.1,
    0.9,
    'General_Store_Sign',
  );
  sign.position.set(-1.8, 4.25, 2.38);
  g.add(sign);

  const pipes = createKonohaPipeCluster(palette, 4.8, 0.12, 2, 0.3);
  pipes.position.set(-6.5, 0.5, 0);
  pipes.rotation.y = -Math.PI * 0.5;
  g.add(pipes);
}

// ============================================================================
// 30. KONOHA GRAND MERCHANT ARCADE & TEA GUILDHALL (konohaTattooTeaParlor, 2x2, H 9.4m)
// ============================================================================
function buildMerchantArcadeGuildhall(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(15.2, 0.55, 15.2, palette.cobbleStreet, palette, {
    cornerRadius: 0.3,
    bevel: 0.06,
  });
  base.position.y = 0.275;
  g.add(base);

  // Grand U-shaped 2-story Merchant Guild & Tea Arcade wrapping a central market courtyard
  const backHall = createBeveledKonohaBlockMesh(13.4, 5.6, 5.8, palette.plasterWall, palette, {
    cornerRadius: 0.24,
    bevel: 0.07,
  });
  backHall.position.set(0, 3.35, -3.2);
  g.add(backHall);

  const backRoof = createKonohaHipRoof(
    palette,
    14.6,
    6.8,
    2.2,
    palette.vermilionRoof,
    'Arcade_Back_Roof',
  );
  backRoof.position.set(0, 6.15, -3.2);
  g.add(backRoof);

  // Central octagonal/cylindrical guild cupola crowning the roof ridge
  const cupola = createBeveledKonohaDrumMesh(1.95, 2.15, 1.6, palette.vermilionWall, palette, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.05,
  });
  cupola.position.set(0, 7.6, -3.2);
  g.add(cupola);

  const cupolaRoof = createKonohaConicalRoof(palette, 2.45, 1.55, palette.greenRoof, {
    withFinial: true,
    radialSegments: 20,
    name: 'Arcade_Cupola_Roof',
  });
  cupolaRoof.position.set(0, 8.35, -3.2);
  g.add(cupolaRoof);

  // Left & Right 2-story arcade market wings with green hipped roofs
  for (const sx of [-1, 1]) {
    const wing = createBeveledKonohaBlockMesh(3.8, 4.4, 6.8, palette.plasterWall, palette, {
      cornerRadius: 0.18,
      bevel: 0.05,
    });
    wing.position.set(sx * 4.8, 2.75, 2.2);
    g.add(wing);

    const wingRoof = createKonohaHipRoof(
      palette,
      4.5,
      7.6,
      1.55,
      palette.greenRoof,
      `Arcade_Wing_Roof_${sx}`,
    );
    wingRoof.position.set(sx * 4.8, 4.95, 2.2);
    g.add(wingRoof);

    const banner = createKonohaBanner(palette, 0.68, 2.2, `Arcade_Banner_${sx}`);
    banner.position.set(sx * 4.8, 3.4, 5.7);
    g.add(banner);
  }

  // Wrap-around 2nd floor vermilion-railed timber balcony inside the courtyard
  const gallery = createBeveledKonohaBlockMesh(6.2, 0.35, 1.4, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  gallery.position.set(0, 3.35, 0.25);
  g.add(gallery);

  const rail = createBeveledKonohaBlockMesh(6.0, 0.68, 0.16, palette.vermilionWall, palette, {
    subtleEdges: true,
  });
  rail.position.set(0, 3.82, 0.85);
  g.add(rail);

  const mainPortal = createKonohaPortal(palette, 2.4, 2.5, 0.6, 'Arcade_Main_Portal', {
    withTiledHood: true,
    norenMat: palette.vermilionRoof,
  });
  mainPortal.position.set(0, 0.55, -0.2);
  g.add(mainPortal);

  const sign = createKonohaSignboard(
    palette,
    palette.signMerchantArcade,
    3.6,
    1.0,
    'Arcade_Guild_Sign',
  );
  sign.position.set(0, 5.1, 0.15);
  g.add(sign);
}

// ============================================================================
// 31. CORNER WRAP-AROUND BALCONY TOWNHOUSE (konohaCornerBalconyHouse, 1x1, H 7.6m)
// ============================================================================
function buildCornerBalconyHouse(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.4, 0.5, 7.4, palette.stoneLight, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.25;
  g.add(base);

  // Two-story Konoha corner townhouse with cantilevered L-shaped wrap-around balcony
  const groundBody = createBeveledKonohaBlockMesh(5.6, 2.7, 5.6, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  groundBody.position.set(-0.3, 1.85, -0.3);
  g.add(groundBody);

  const upperBody = createBeveledKonohaBlockMesh(5.0, 2.4, 5.0, palette.plasterWall, palette, {
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  upperBody.position.set(-0.45, 4.35, -0.45);
  g.add(upperBody);

  // L-shaped wrap-around wooden balcony along the South (+Z) and East (+X) faces!
  const southDeck = createBeveledKonohaBlockMesh(6.2, 0.28, 1.35, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  southDeck.position.set(-0.1, 3.2, 2.45);
  g.add(southDeck);

  const eastDeck = createBeveledKonohaBlockMesh(1.35, 0.28, 6.2, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  eastDeck.position.set(2.45, 3.2, -0.1);
  g.add(eastDeck);

  const southRail = createBeveledKonohaBlockMesh(6.1, 0.62, 0.14, palette.woodTimber, palette, {
    subtleEdges: true,
  });
  southRail.position.set(-0.1, 3.62, 3.02);
  g.add(southRail);

  const eastRail = createBeveledKonohaBlockMesh(0.14, 0.62, 6.1, palette.woodTimber, palette, {
    subtleEdges: true,
  });
  eastRail.position.set(3.02, 3.62, -0.1);
  g.add(eastRail);

  const mainRoof = createKonohaHipRoof(
    palette,
    6.2,
    6.2,
    1.85,
    palette.greenRoof,
    'Corner_House_Roof',
  );
  mainRoof.position.set(-0.35, 5.5, -0.35);
  g.add(mainRoof);

  for (const wx of [-1.6, 0.7]) {
    const win = createBeveledKonohaBlockMesh(1.1, 0.95, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win.position.set(wx, 4.4, 2.08);
    g.add(win);
  }

  const portal = createKonohaPortal(palette, 1.55, 2.1, 0.48, 'Corner_House_Portal', {
    withTiledHood: true,
  });
  portal.position.set(-0.4, 0.5, 2.52);
  g.add(portal);

  const bonsai = createKonohaTree(palette, 0.55, 1.75, 9);
  bonsai.position.set(2.35, 0.5, 2.55);
  g.add(bonsai);
}

// ============================================================================
// 32. ROOFTOP-TERRACE & PERGOLA SHINOBI HOUSE (konohaRoofGardenTownhouse, 2x1, H 7.8m)
// ============================================================================
function buildRoofGardenTownhouse(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(14.8, 0.5, 7.2, palette.stoneLight, palette, {
    cornerRadius: 0.24,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // West 2-story gabled living wing (-X) with vermilion kawara-tile hipped roof
  const mainWing = createBeveledKonohaBlockMesh(7.4, 5.1, 5.4, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  mainWing.position.set(-2.6, 3.05, -0.2);
  g.add(mainWing);

  const mainRoof = createKonohaHipRoof(
    palette,
    8.4,
    6.2,
    1.95,
    palette.vermilionRoof,
    'RoofGarden_Main_Roof',
  );
  mainRoof.position.set(-2.6, 5.6, -0.2);
  g.add(mainRoof);

  // East 1-story living room wing (+X) topped by a fenced wooden rooftop garden & pergola trellis!
  const terraceWing = createBeveledKonohaBlockMesh(5.8, 2.9, 5.2, palette.orangeWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  terraceWing.position.set(3.6, 1.95, -0.2);
  g.add(terraceWing);

  const roofDeck = createBeveledKonohaBlockMesh(6.2, 0.32, 5.6, palette.woodTimber, palette, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.03,
  });
  roofDeck.position.set(3.6, 3.52, -0.2);
  g.add(roofDeck);

  // Timber Pergola Trellis & Potted Rooftop Trees on the sun deck!
  for (const px of [1.4, 5.8]) {
    for (const pz of [-2.2, 1.8]) {
      const post = createBeveledKonohaBlockMesh(0.22, 2.1, 0.22, palette.woodTimber, palette, {
        noEdges: true,
      });
      post.position.set(px, 4.7, pz);
      g.add(post);
    }
  }
  for (const pz of [-2.0, -0.7, 0.5, 1.7]) {
    const rafter = createBeveledKonohaBlockMesh(4.9, 0.16, 0.18, palette.woodTimber, palette, {
      noEdges: true,
    });
    rafter.position.set(3.6, 5.75, pz);
    g.add(rafter);
  }

  const roofTree = createKonohaTree(palette, 0.72, 2.2, 16, true);
  roofTree.position.set(4.6, 3.68, 0.4);
  g.add(roofTree);

  for (const wx of [-4.4, -1.2, 2.2, 5.0]) {
    const win = createBeveledKonohaBlockMesh(1.3, 1.05, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    win.position.set(wx, 2.1, 2.48);
    g.add(win);
  }

  const portal = createKonohaPortal(palette, 1.8, 2.2, 0.5, 'RoofGarden_Portal', {
    withTiledHood: true,
  });
  portal.position.set(-2.6, 0.5, 2.55);
  g.add(portal);
}

// ============================================================================
// 33. KONOHA CYLINDRICAL TURRET LOFT HOUSE (konohaCylindricalLoftHouse, 1x1, H 9.2m)
//     Signature Konoha anime background house combining a rectangular 2-story
//     plaster house with an attached cylindrical conical-roofed turret loft!
// ============================================================================
function buildCylindricalLoftHouse(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(7.4, 0.5, 7.4, palette.stoneLight, palette, {
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  base.position.y = 0.25;
  g.add(base);

  // Rectangular 2-story residential wing on the West side (-X)
  const houseWing = createBeveledKonohaBlockMesh(4.4, 4.4, 5.2, palette.plasterWall, palette, {
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  houseWing.position.set(-1.1, 2.7, 0.1);
  g.add(houseWing);

  const wingRoof = createKonohaHipRoof(
    palette,
    5.2,
    6.0,
    1.55,
    palette.blueRoof,
    'Turret_House_Blue_Roof',
  );
  wingRoof.position.set(-1.1, 4.9, 0.1);
  g.add(wingRoof);

  // Attached 3-story Cylindrical Watch-Turret Bedroom Loft on the North-East corner (+X, -Z)
  const turretDrum = createBeveledKonohaDrumMesh(1.85, 2.05, 6.4, palette.orangeWall, palette, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.06,
  });
  turretDrum.position.set(1.55, 3.7, -0.75);
  g.add(turretDrum);

  const turretBalcony = createBeveledKonohaDrumMesh(
    2.25,
    2.1,
    0.42,
    palette.woodTimber,
    palette,
    { radialSegments: 24, subtleEdges: true },
  );
  turretBalcony.position.set(1.55, 6.8, -0.75);
  g.add(turretBalcony);

  const turretCone = createKonohaConicalRoof(palette, 2.55, 2.15, palette.vermilionRoof, {
    withFinial: true,
    radialSegments: 24,
    name: 'Turret_House_Conical_Roof',
  });
  turretCone.position.set(1.55, 7.0, -0.75);
  g.add(turretCone);

  const win1 = createBeveledKonohaBlockMesh(1.25, 0.95, 0.14, palette.shojiWindow, palette, {
    noEdges: true,
  });
  win1.position.set(-1.2, 3.85, 2.72);
  g.add(win1);

  const win2 = createBeveledKonohaBlockMesh(0.95, 0.95, 0.18, palette.shojiWindow, palette, {
    noEdges: true,
  });
  win2.position.set(1.55, 5.4, 1.18);
  g.add(win2);

  const portal = createKonohaPortal(palette, 1.6, 2.1, 0.48, 'Turret_House_Portal', {
    withTiledHood: true,
  });
  portal.position.set(-1.1, 0.5, 2.75);
  g.add(portal);

  const pipes = createKonohaPipeCluster(palette, 5.8, 0.11, 2, 0.28);
  pipes.position.set(3.45, 0.5, -0.75);
  pipes.rotation.y = Math.PI * 0.5;
  g.add(pipes);
}

// ============================================================================
// 34. SHOIN-STYLE COURTYARD GARDEN VILLA (konohaCourtyardGardenVilla, 2x2, H 8.4m)
// ============================================================================
function buildCourtyardGardenVilla(palette: KonohaMaterialPalette, out: BuiltNarutoPiece): void {
  const g = out.root;

  const base = createBeveledKonohaBlockMesh(15.2, 0.5, 15.2, palette.cobbleStreet, palette, {
    cornerRadius: 0.3,
    bevel: 0.06,
  });
  base.position.y = 0.25;
  g.add(base);

  // L-shaped aristocratic 2-story Konoha Jonin Villa with cobalt-blue kawara-tile roofs
  const northHall = createBeveledKonohaBlockMesh(12.8, 5.0, 5.4, palette.plasterWall, palette, {
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  northHall.position.set(0, 3.0, -3.6);
  g.add(northHall);

  const northRoof = createKonohaHipRoof(
    palette,
    13.8,
    6.4,
    2.1,
    palette.blueRoof,
    'Villa_North_Blue_Roof',
  );
  northRoof.position.set(0, 5.5, -3.6);
  g.add(northRoof);

  const westWing = createBeveledKonohaBlockMesh(5.2, 4.2, 6.8, palette.plasterWall, palette, {
    cornerRadius: 0.2,
    bevel: 0.06,
  });
  westWing.position.set(-3.8, 2.6, 2.1);
  g.add(westWing);

  const westRoof = createKonohaHipRoof(
    palette,
    6.0,
    7.6,
    1.65,
    palette.blueRoof,
    'Villa_West_Blue_Roof',
  );
  westRoof.position.set(-3.8, 4.7, 2.1);
  g.add(westRoof);

  // Garden koi pond with miniature arched red wooden footbridge in the South-East courtyard!
  const pondRim = createBeveledKonohaBlockMesh(5.6, 0.42, 4.8, palette.stoneDark, palette, {
    cornerRadius: 0.4,
    bevel: 0.06,
  });
  pondRim.position.set(3.2, 0.71, 2.8);
  g.add(pondRim);

  const pondWater = createBeveledKonohaBlockMesh(4.8, 0.18, 4.0, palette.riverWater, palette, {
    noEdges: true,
    cornerRadius: 0.3,
  });
  pondWater.position.set(3.2, 0.92, 2.8);
  g.add(pondWater);

  const footbridge = createBeveledKonohaBlockMesh(1.4, 0.35, 4.6, palette.vermilionWall, palette, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.03,
  });
  footbridge.position.set(3.2, 1.15, 2.8);
  g.add(footbridge);

  // Blossoming Sakura tree & Stone Lantern beside the garden pond
  const sakura = createKonohaTree(palette, 1.35, 4.4, 21, true);
  sakura.position.set(5.6, 0.5, -0.2);
  g.add(sakura);

  const lantern = createKonohaLantern(palette, 1.3);
  lantern.position.set(0.2, 1.2, 3.8);
  g.add(lantern);

  for (const wx of [-3.6, 0, 3.6]) {
    const shoji = createBeveledKonohaBlockMesh(2.2, 2.0, 0.14, palette.shojiWindow, palette, {
      noEdges: true,
    });
    shoji.position.set(wx, 1.85, -0.88);
    g.add(shoji);
  }

  const portal = createKonohaPortal(palette, 2.1, 2.3, 0.55, 'Villa_Portal', {
    withTiledHood: true,
  });
  portal.position.set(1.2, 0.5, -0.85);
  g.add(portal);
}

export function buildHiddenLeafDistrictPiece(
  pieceId: KonohaPieceId,
  palette: KonohaMaterialPalette,
  out: BuiltNarutoPiece,
): boolean {
  switch (pieceId) {
    case 'konohaHospitalBuilding':
      buildHospitalBuilding(palette, out);
      return true;
    case 'konohaDangoTeahouse':
      buildDangoTeahouse(palette, out);
      return true;
    case 'konohaYakinikuRestaurant':
      buildYakinikuRestaurant(palette, out);
      return true;
    case 'konohaNinjaToolShop':
      buildNinjaToolShop(palette, out);
      return true;
    case 'konohaYamanakaFlowers':
      buildYamanakaFlowers(palette, out);
      return true;
    case 'konohaNakaShrine':
      buildNakaShrine(palette, out);
      return true;
    case 'konohaUtilityOverpass':
      buildUtilityOverpass(palette, out);
      return true;
    case 'konohaForestOfDeathTree':
      buildForestOfDeathTree(palette, out);
      return true;
    case 'konohaIzakayaTavern':
      buildIzakayaTavern(palette, out);
      return true;
    case 'konohaBookstoreScrollShop':
      buildBookstoreScrollShop(palette, out);
      return true;
    case 'konohaGeneralStoreMarket':
      buildGeneralStoreMarket(palette, out);
      return true;
    case 'konohaTattooTeaParlor':
      buildMerchantArcadeGuildhall(palette, out);
      return true;
    case 'konohaCornerBalconyHouse':
      buildCornerBalconyHouse(palette, out);
      return true;
    case 'konohaRoofGardenTownhouse':
      buildRoofGardenTownhouse(palette, out);
      return true;
    case 'konohaCylindricalLoftHouse':
      buildCylindricalLoftHouse(palette, out);
      return true;
    case 'konohaCourtyardGardenVilla':
      buildCourtyardGardenVilla(palette, out);
      return true;
    default:
      return false;
  }
}
