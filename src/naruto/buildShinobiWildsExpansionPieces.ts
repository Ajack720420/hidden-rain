import * as THREE from 'three';
import { WildsPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createChiseledRockMesh,
  createFittedGrassCapMesh,
  createKonohaCliffCrag,
  createKonohaConicalRoof,
  createKonohaHipRoof,
  createKonohaLantern,
  createKonohaPortal,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import {
  buildAAABambooStalk,
  buildAAABroadleafTree,
  buildAAABush,
  buildAAAFoliageTuftCluster,
  buildAAAGrassCluster,
  buildAAANiwakiPine,
  buildAAAPebbleCluster,
  buildAAARainforestFern,
  buildAAARock,
} from './narutoFoliageEngine';

const CHAKRA_SEAL_CYAN = new THREE.MeshStandardMaterial({
  color: 0x38e8ff,
  emissive: 0x0ea5e9,
  emissiveIntensity: 0.95,
  roughness: 0.16,
  metalness: 0.12,
});

const FORGE_EMBER_MAT = new THREE.MeshStandardMaterial({
  color: 0xff6b1a,
  emissive: 0xea580c,
  emissiveIntensity: 1.1,
  roughness: 0.25,
  metalness: 0.05,
});

const ONSEN_MINERAL_WATER = new THREE.MeshStandardMaterial({
  color: 0x3ec6d8,
  emissive: 0x0891b2,
  emissiveIntensity: 0.22,
  roughness: 0.18,
  metalness: 0.08,
});

const CENOTAPH_OBSIDIAN_MAT = new THREE.MeshStandardMaterial({
  color: 0x1e242d,
  roughness: 0.36,
  metalness: 0.22,
});

function addExplode(list: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  list.push({ obj, baseY: obj.position.y, lift });
}

/**
 * 25. Tailed-Beast Sealing Altar & Monoliths (2x2 = 12m x 12m, H 13.4m)
 * Ancient circular ritual sealing sanctuary ringed by 5 carved faceted barrier obelisks with
 * tiered stone pagoda caps, engraved chakra glyphs, braided shimenawa & ofuda talismans,
 * curved energy tethers, and an animated rotating sealing crystal core.
 */
function buildJinchurikiSealAltar(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Ancient_Tailed_Beast_Altar';
  const stage = new THREE.Group();
  stage.name = 'Sealing_Altar_Stage';
  root.add(stage);
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  const carvedStoneMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4ac,
    roughness: 0.84,
    metalness: 0.04,
  });
  const slateTrimMat = new THREE.MeshStandardMaterial({
    color: 0x5c6875,
    roughness: 0.78,
    metalness: 0.08,
  });
  const amberSealMat = new THREE.MeshStandardMaterial({
    color: 0xf7b944,
    emissive: 0xd97706,
    emissiveIntensity: 0.78,
    roughness: 0.24,
    metalness: 0.14,
  });
  const shimenawaRopeMat = new THREE.MeshStandardMaterial({
    color: 0xd4b47c,
    roughness: 0.88,
    metalness: 0.02,
  });
  const ofudaPaperMat = new THREE.MeshStandardMaterial({
    color: 0xfbf4e4,
    roughness: 0.72,
    metalness: 0.02,
  });
  const chakraBeamMat = new THREE.MeshStandardMaterial({
    color: 0x5beaff,
    emissive: 0x0284c7,
    emissiveIntensity: 0.75,
    roughness: 0.16,
    metalness: 0.06,
    transparent: true,
    opacity: 0.62,
  });
  const mossGrassMat = new THREE.MeshStandardMaterial({
    color: 0x67a85c,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Grounded mossy perimeter rim + stepped circular ritual sanctuary dais (11.2m diameter)
  const mossRing = createBeveledKonohaDrumMesh(5.65, 5.85, 0.34, mossGrassMat, p, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.06,
  });
  mossRing.position.y = 0.17;
  stage.add(mossRing);

  const outerPlinth = createBeveledKonohaDrumMesh(5.25, 5.45, 0.44, slateTrimMat, p, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.06,
  });
  outerPlinth.position.y = 0.46;
  stage.add(outerPlinth);

  const midDais = createBeveledKonohaDrumMesh(3.85, 4.12, 0.52, carvedStoneMat, p, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.05,
  });
  midDais.position.y = 0.9;
  stage.add(midDais);

  // 4 cardinal carved ritual stairways ascending the stepped dais
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const stair = new THREE.Group();
    stair.rotation.y = a;
    for (let s = 0; s < 3; s++) {
      const step = createBeveledKonohaBlockMesh(1.48 - s * 0.14, 0.24, 0.46, p.stoneLight, p, {
        subtleEdges: true,
        cornerRadius: 0.03,
      });
      step.position.set(0, 0.48 + s * 0.24, 4.95 - s * 0.44);
      stair.add(step);
    }
    stage.add(stair);
  }

  const innerAltar = createBeveledKonohaDrumMesh(2.22, 2.48, 0.66, slateTrimMat, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.05,
  });
  innerAltar.position.y = 1.46;
  stage.add(innerAltar);

  // Concentric engraved Uzumaki / Eight-Trigrams sealing rings inlaid on top of the inner altar
  for (const [r, mat] of [
    [1.92, CHAKRA_SEAL_CYAN],
    [1.36, amberSealMat],
    [0.82, CHAKRA_SEAL_CYAN],
  ] as const) {
    const ring = makeKonohaMesh(
      new THREE.TorusGeometry(r, 0.06, 8, 28),
      mat,
      p,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 1.81;
    stage.add(ring);
  }

  // Carved Lotus Pedestal Column + Vertical Chakra Pillar connecting solidly to the Animated Sealing Core
  const lotusBase = createBeveledKonohaDrumMesh(0.88, 1.08, 0.48, carvedStoneMat, p, {
    radialSegments: 12,
    subtleEdges: true,
    bevel: 0.04,
  });
  lotusBase.position.y = 2.02;
  stage.add(lotusBase);

  const centralPillar = createBeveledKonohaDrumMesh(0.56, 0.72, 2.05, slateTrimMat, p, {
    radialSegments: 8,
    subtleEdges: true,
    bevel: 0.04,
  });
  centralPillar.position.y = 3.22;
  stage.add(centralPillar);

  const pedestalCrown = createBeveledKonohaDrumMesh(0.78, 0.58, 0.34, amberSealMat, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  pedestalCrown.position.y = 4.35;
  stage.add(pedestalCrown);

  // Translucent cyan chakra conduit column connecting pedestal crown smoothly through the crystal core
  const chakraConduit = createBeveledKonohaDrumMesh(0.28, 0.38, 2.45, chakraBeamMat, p, {
    radialSegments: 12,
    noEdges: true,
  });
  chakraConduit.position.y = 5.45;
  stage.add(chakraConduit);

  // Animated Central Sealing Crystal & Dual Counter-Rotating Chakra Rune Rings
  const sealCorePivot = new THREE.Group();
  sealCorePivot.position.set(0, 5.45, 0);

  const sealOrb = makeKonohaMesh(
    new THREE.OctahedronGeometry(0.68, 1),
    CHAKRA_SEAL_CYAN,
    p,
    { subtleEdges: true },
  );
  sealOrb.scale.set(0.88, 1.32, 0.88);
  sealCorePivot.add(sealOrb);

  const outerRuneRing = makeKonohaMesh(
    new THREE.TorusGeometry(1.18, 0.065, 8, 28),
    amberSealMat,
    p,
    { noEdges: true },
  );
  outerRuneRing.rotation.x = Math.PI * 0.38;
  sealCorePivot.add(outerRuneRing);

  const innerRuneRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.92, 0.055, 8, 24),
    CHAKRA_SEAL_CYAN,
    p,
    { noEdges: true },
  );
  innerRuneRing.rotation.y = Math.PI * 0.25;
  innerRuneRing.rotation.x = -Math.PI * 0.32;
  sealCorePivot.add(innerRuneRing);

  stage.add(sealCorePivot);

  // 5 Sculpted Faceted Sealing Obelisks with Tiered Stone Pagoda Caps, Shimenawa & Curved Chakra Tethers
  const monolithGroup = new THREE.Group();
  monolithGroup.name = 'Five_Seal_Barrier_Monoliths';

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI * 0.5;
    const dist = 3.92;
    const mx = Math.cos(a) * dist;
    const mz = Math.sin(a) * dist;
    const mh = 8.4 + (i % 2) * 1.15;

    const obelisk = new THREE.Group();
    obelisk.position.set(mx, 0.62, mz);
    obelisk.rotation.y = -a + Math.PI * 0.5;

    // Stepped beveled granite base plinth with corner buttresses
    const sockel = createBeveledKonohaBlockMesh(1.56, 1.05, 1.56, slateTrimMat, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.05,
    });
    sockel.position.y = 0.52;
    obelisk.add(sockel);

    const midSockel = createBeveledKonohaBlockMesh(1.28, 0.56, 1.28, carvedStoneMat, p, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.04,
    });
    midSockel.position.y = 1.26;
    obelisk.add(midSockel);

    // Tapered Faceted Square-Beveled Obelisk Shaft (replaces smooth plain cylinder!)
    const lowerShaft = createBeveledKonohaBlockMesh(1.06, mh * 0.54, 1.06, p.hokageRock, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.05,
    });
    lowerShaft.position.y = 1.48 + mh * 0.27;
    obelisk.add(lowerShaft);

    const upperShaft = createBeveledKonohaBlockMesh(0.86, mh * 0.48, 0.86, carvedStoneMat, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevel: 0.04,
    });
    upperShaft.position.y = 1.48 + mh * 0.76;
    obelisk.add(upperShaft);

    // Carved stone vertical corner flange ribs + recessed glowing cyan & amber seal glyphs
    for (const side of [-0.48, 0.48]) {
      const rib = createBeveledKonohaBlockMesh(0.18, mh * 0.88, 0.22, slateTrimMat, p, {
        subtleEdges: true,
        cornerRadius: 0.03,
      });
      rib.position.set(side, 1.48 + mh * 0.46, -0.42);
      obelisk.add(rib);
    }

    for (let s = 0; s < 3; s++) {
      const runeMat = s === 1 ? amberSealMat : CHAKRA_SEAL_CYAN;
      const rune = createBeveledKonohaBlockMesh(0.24, 1.18, 0.14, runeMat, p, {
        noEdges: true,
        cornerRadius: 0.04,
      });
      rune.position.set(0, 2.75 + s * 2.1, -0.5);
      obelisk.add(rune);

      // Crossbar glyph bar for authentic shinobi kanji/seal rhythm
      const glyphBar = createBeveledKonohaBlockMesh(0.46, 0.16, 0.14, runeMat, p, {
        noEdges: true,
      });
      glyphBar.position.set(0, 3.05 + s * 2.1, -0.51);
      obelisk.add(glyphBar);
    }

    // Thick Braided Shimenawa Sacred Rope Collar (twisted torus segments + knots)
    const collarY = 1.48 + mh * 0.78;
    const shimenawaRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.58, 0.12, 8, 16),
      shimenawaRopeMat,
      p,
      { subtleEdges: true },
    );
    shimenawaRing.rotation.x = Math.PI * 0.5;
    shimenawaRing.position.y = collarY;
    obelisk.add(shimenawaRing);

    // Hanging paper Shide & red-stamped Ofuda sealing talismans
    for (const ox of [-0.36, 0, 0.36]) {
      const ofuda = createBeveledKonohaBlockMesh(0.18, 0.52, 0.05, ofudaPaperMat, p, {
        noEdges: true,
        skipArchTrim: true,
      });
      ofuda.position.set(ox, collarY - 0.36, -0.56);
      obelisk.add(ofuda);

      const redStamp = createBeveledKonohaBlockMesh(0.08, 0.24, 0.06, p.vermilionRoof, p, {
        noEdges: true,
        skipArchTrim: true,
      });
      redStamp.position.set(ox, collarY - 0.36, -0.57);
      obelisk.add(redStamp);
    }

    // Sculpted Tiered Stone Pagoda-Lantern Cap (Kasa eaves + lotus finial — NO wizard hat!)
    const capY = 1.48 + mh;
    const capNeck = createBeveledKonohaBlockMesh(0.72, 0.36, 0.72, slateTrimMat, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
    });
    capNeck.position.y = capY + 0.12;
    obelisk.add(capNeck);

    const kasaLowerEave = createBeveledKonohaBlockMesh(1.44, 0.32, 1.44, slateTrimMat, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.05,
    });
    kasaLowerEave.position.y = capY + 0.42;
    obelisk.add(kasaLowerEave);

    const kasaUpperTier = createBeveledKonohaBlockMesh(0.96, 0.36, 0.96, carvedStoneMat, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevel: 0.04,
    });
    kasaUpperTier.position.y = capY + 0.72;
    obelisk.add(kasaUpperTier);

    // Sculpted Bronze-Pronged Faceted Sealing Crystal Finial (replaces plain yellow cone!)
    const bronzeProngMat = new THREE.MeshStandardMaterial({
      color: 0xc59a45,
      roughness: 0.34,
      metalness: 0.56,
    });
    const finialCradle = createBeveledKonohaDrumMesh(0.32, 0.42, 0.22, bronzeProngMat, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    finialCradle.position.y = capY + 0.96;
    obelisk.add(finialCradle);

    for (let pr = 0; pr < 4; pr++) {
      const pa = (pr / 4) * Math.PI * 2 + Math.PI * 0.25;
      const prong = createBeveledKonohaBlockMesh(0.11, 0.52, 0.11, bronzeProngMat, p, {
        bevel: 0.015,
        subtleEdges: true,
      });
      prong.position.set(Math.cos(pa) * 0.28, capY + 1.18, Math.sin(pa) * 0.28);
      prong.rotation.z = Math.cos(pa) * -0.22;
      prong.rotation.x = Math.sin(pa) * 0.22;
      obelisk.add(prong);
    }

    const finialCrystalGeo = new THREE.OctahedronGeometry(0.28, 0);
    finialCrystalGeo.scale(0.86, 1.38, 0.86);
    const lotusFinial = makeKonohaMesh(
      finialCrystalGeo,
      i % 2 === 0 ? amberSealMat : CHAKRA_SEAL_CYAN,
      p,
      { noEdges: true },
    );
    lotusFinial.position.y = capY + 1.24;
    obelisk.add(lotusFinial);

    // Subtle hanging bronze wind-chime seal pendants beneath the pagoda kasa corners
    for (const [cx, cz] of [
      [-0.64, -0.64],
      [0.64, -0.64],
    ] as const) {
      const chime = createBeveledKonohaDrumMesh(0.04, 0.06, 0.28, bronzeProngMat, p, {
        radialSegments: 6,
        noEdges: true,
      });
      chime.position.set(cx, capY + 0.16, cz);
      obelisk.add(chime);
    }

    // Lush moss tuft clinging to alternating ancient monolith plinth bases
    if (i % 2 === 0) {
      const sockelMoss = buildAAAFoliageTuftCluster({
        species: 'konohaGreen',
        rx: 0.48,
        ry: 0.22,
        rz: 0.44,
        seed: 310 + i * 11,
        cardsPerPuff: 7,
        name: `Monolith_Plinth_Moss_${i + 1}`,
      });
      sockelMoss.position.set(0.56, 1.04, -0.52);
      obelisk.add(sockelMoss);
    }

    monolithGroup.add(obelisk);

    // Graceful Curved Chakra Energy Tether linking monolith collar down into the central sealing core
    const pMono = new THREE.Vector3(mx * 0.86, 0.62 + collarY, mz * 0.86);
    const pMid = new THREE.Vector3(mx * 0.44, 4.9 + (mh - 8.4) * 0.4, mz * 0.44);
    const pCent = new THREE.Vector3(Math.cos(a) * 0.42, 5.35, Math.sin(a) * 0.42);
    const tetherCurve = new THREE.CatmullRomCurve3([pMono, pMid, pCent]);
    const tetherGeo = new THREE.TubeGeometry(tetherCurve, 14, 0.065, 6, false);
    const tetherMesh = makeKonohaMesh(
      tetherGeo,
      i % 2 === 0 ? CHAKRA_SEAL_CYAN : amberSealMat,
      p,
      { noEdges: true },
    );
    monolithGroup.add(tetherMesh);
  }
  stage.add(monolithGroup);
  addExplode(explodeLayers, monolithGroup, 1.25);

  // Mossy perimeter boulders, ritual stone lanterns, gravel pebbles, grass tufts, ferns & highland pines
  for (const [bx, bz, rx, ry, rz, seed] of [
    [-4.65, 1.35, 0.86, 0.64, 0.76, 21],
    [4.65, 1.35, 0.84, 0.6, 0.78, 33],
    [-3.15, -4.45, 0.94, 0.68, 0.82, 47],
    [3.15, -4.45, 0.88, 0.64, 0.76, 59],
  ] as const) {
    const rock = buildAAARock({
      rx,
      ry,
      rz,
      style: 'granite',
      withMossCap: true,
      seed,
    });
    rock.position.set(bx, 0.34, bz);
    stage.add(rock);
  }

  for (const lx of [-1.42, 1.42]) {
    const ritualLantern = createKonohaLantern(p);
    ritualLantern.scale.setScalar(0.88);
    ritualLantern.position.set(lx, 0.36, 4.78);
    stage.add(ritualLantern);
  }

  for (const [px, pz, seed] of [
    [-4.35, 3.35, 41],
    [4.35, 3.35, 67],
  ] as const) {
    const pine = buildAAANiwakiPine({
      species: 'kumoPine',
      scale: 1.08,
      windswept: true,
      seed,
    });
    pine.position.set(px, 0.36, pz);
    stage.add(pine);
  }

  for (const [fx, fz, seed] of [
    [-4.85, 2.35, 71],
    [4.85, 2.35, 79],
    [-2.15, 4.75, 83],
    [2.15, 4.75, 89],
  ] as const) {
    const fern = buildAAARainforestFern(0.88, seed);
    fern.position.set(fx, 0.34, fz);
    stage.add(fern);
  }

  for (const [gx, gz, seed] of [
    [-3.55, 4.15, 91],
    [3.55, 4.15, 93],
    [-4.65, -2.55, 95],
    [4.65, -2.55, 97],
  ] as const) {
    const pebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 6,
      spread: 0.68,
      scale: 0.92,
      seed,
      withGrassWisp: true,
    });
    pebbles.position.set(gx, 0.34, gz);
    stage.add(pebbles);

    const grass = buildAAAGrassCluster(0.92, 'konohaGreen', seed + 1);
    grass.position.set(gx * 0.94, 0.34, gz * 1.04);
    stage.add(grass);
  }

  // Live animation: counter-rotating sealing chakra rings + softly breathing crystal core
  animatedHooks.push((elapsedSec) => {
    sealOrb.rotation.y = elapsedSec * 0.95;
    const pulse = 1 + Math.sin(elapsedSec * 2.6) * 0.06;
    sealOrb.scale.set(0.88 * pulse, 1.32 * pulse, 0.88 * pulse);
    outerRuneRing.rotation.z = elapsedSec * 0.72;
    outerRuneRing.rotation.y = elapsedSec * 0.35;
    innerRuneRing.rotation.z = -elapsedSec * 1.15;
    innerRuneRing.rotation.x = -Math.PI * 0.32 + Math.sin(elapsedSec * 1.4) * 0.16;
  });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [sealOrb], animatedHooks };
}

/**
 * 26. Wilderness Hot Spring & Steam Grotto (2x2 = 12m x 12m, H 10.2m)
 * Secluded anime-pastel mountain onsen featuring a sculpted 3-tier mossy cliffside grotto,
 * pouring bamboo kakehi mineral spout, translucent rising steam plumes, mossy chiseled bath
 * boulders, hinoki wooden buckets, bamboo privacy fence, warm shōji bathhouse & crimson maple.
 */
function buildHotSpringGrottoOnset(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Wilderness_Hot_Spring_Grotto';
  const stage = new THREE.Group();
  stage.name = 'Onsen_Grotto_Stage';
  root.add(stage);
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  const mossGardenMat = new THREE.MeshStandardMaterial({
    color: 0x67a85c,
    roughness: 0.88,
    metalness: 0.02,
  });
  const warmStoneMat = new THREE.MeshStandardMaterial({
    color: 0x8f887d,
    roughness: 0.84,
    metalness: 0.03,
  });
  const mossyBoulderMat = new THREE.MeshStandardMaterial({
    color: 0x6c7c71,
    roughness: 0.86,
    metalness: 0.04,
  });
  const deepOnsenMat = new THREE.MeshStandardMaterial({
    color: 0x1d7a8e,
    roughness: 0.22,
    metalness: 0.08,
  });
  const mineralSurfaceMat = new THREE.MeshStandardMaterial({
    color: 0x4fd1e0,
    emissive: 0x0e7490,
    emissiveIntensity: 0.2,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.7,
  });
  const softSteamMat = new THREE.MeshStandardMaterial({
    color: 0xf4fcff,
    emissive: 0xbae6fd,
    emissiveIntensity: 0.15,
    roughness: 0.45,
    metalness: 0.0,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const hinokiWoodMat = new THREE.MeshStandardMaterial({
    color: 0xd9b078,
    roughness: 0.72,
    metalness: 0.04,
  });
  const bambooGreenMat = new THREE.MeshStandardMaterial({
    color: 0x6c9c50,
    roughness: 0.56,
    metalness: 0.05,
  });
  const towelWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xfaf7ef,
    roughness: 0.86,
    metalness: 0.01,
  });

  // Natural mossy garden terrace with warm stone curb (replaces stark grey concrete rectangle)
  const stoneSubBase = createBeveledKonohaBlockMesh(11.35, 0.38, 11.35, warmStoneMat, p, {
    subtleEdges: true,
    cornerRadius: 0.55,
    bevel: 0.07,
  });
  stoneSubBase.position.y = 0.19;
  stage.add(stoneSubBase);

  const gardenLawn = createBeveledKonohaBlockMesh(10.95, 0.24, 10.95, mossGardenMat, p, {
    subtleEdges: true,
    cornerRadius: 0.5,
    bevel: 0.06,
  });
  gardenLawn.position.y = 0.44;
  stage.add(gardenLawn);

  // Flagstone garden path linking the bathhouse wooden deck to the hot-spring entry steps
  for (const [fx, fz, rot] of [
    [-1.95, 1.35, 0.15],
    [-1.15, 1.65, -0.22],
    [-0.25, 1.55, 0.12],
  ] as const) {
    const flag = createChiseledRockMesh(p, {
      rx: 0.56,
      ry: 0.16,
      rz: 0.44,
      mat: p.stoneLight,
      profile: 'flagstone',
      seed: Math.round(Math.abs(fx * 23 + fz * 31)),
      subtleEdges: true,
    });
    flag.position.set(fx, 0.5, fz);
    flag.rotation.y = rot;
    stage.add(flag);
  }

  // Steaming Turquoise Mineral Hot-Spring Basin on the East/Front (+X, +Z)
  const poolRim = createBeveledKonohaDrumMesh(3.48, 3.76, 0.48, warmStoneMat, p, {
    radialSegments: 22,
    subtleEdges: true,
    bevel: 0.06,
  });
  poolRim.position.set(1.45, 0.62, 0.95);
  stage.add(poolRim);

  const deepPoolBed = createBeveledKonohaDrumMesh(3.08, 3.2, 0.24, deepOnsenMat, p, {
    radialSegments: 22,
    noEdges: true,
  });
  deepPoolBed.position.set(1.45, 0.74, 0.95);
  stage.add(deepPoolBed);

  const thermalWater = createBeveledKonohaDrumMesh(3.04, 3.14, 0.14, mineralSurfaceMat, p, {
    radialSegments: 22,
    noEdges: true,
  });
  thermalWater.position.set(1.45, 0.86, 0.95);
  stage.add(thermalWater);

  // Sculpted ring of 12 varied mossy chiseled river boulders embracing the natural rock bath
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.12;
    const bx = 1.45 + Math.cos(a) * 3.12;
    const bz = 0.95 + Math.sin(a) * 3.12;
    // Leave stepping entry open facing the pavilion
    if (bx < -1.1 && bz > 0.6 && bz < 2.2) continue;
    const rock = createChiseledRockMesh(p, {
      rx: 0.64 + (i % 3) * 0.22,
      ry: 0.46 + (i % 3) * 0.26,
      rz: 0.62 + (i % 2) * 0.18,
      mat: i % 2 === 0 ? mossyBoulderMat : p.stoneDark,
      profile: 'boulder',
      seed: 23 + i * 11,
      subtleEdges: true,
    });
    rock.position.set(bx, 0.56, bz);
    stage.add(rock);
  }

  // Translucent Wispy Rising Steam Plumes anchored on the thermal surface (NO opaque snowballs!)
  const steamWisps: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
  for (const [sx, sz, phase] of [
    [0.72, 0.55, 0.0],
    [2.12, 1.38, 2.1],
    [1.45, -0.25, 4.2],
    [1.25, 1.85, 1.1],
  ] as const) {
    const wispGroup = new THREE.Group();
    wispGroup.position.set(sx, 0.88, sz);
    for (let k = 0; k < 3; k++) {
      const puff = makeKonohaMesh(
        new THREE.TorusGeometry(0.46 - k * 0.08, 0.2 - k * 0.02, 8, 16),
        softSteamMat,
        p,
        { noEdges: true },
      );
      puff.rotation.x = Math.PI * 0.5;
      puff.scale.set(1.15, 0.92, 0.85);
      puff.position.set((k % 2 === 0 ? 1 : -1) * 0.12 * k, 0.08 + k * 0.28, 0);
      wispGroup.add(puff);
    }
    stage.add(wispGroup);
    steamWisps.push({ group: wispGroup, baseY: 0.88, phase });
  }

  // Sculpted 3-Tier Stratified Mossy Cliff Grotto behind the bath (broad organic rock terraces + fitted moss crown!)
  const mainCrag = createChiseledRockMesh(p, {
    rx: 2.85,
    ry: 5.15,
    rz: 2.35,
    topRatio: 0.76,
    mat: p.hokageRock,
    profile: 'crag',
    seed: 83,
    subtleEdges: true,
  });
  mainCrag.position.set(2.45, 0.44, -2.95);
  stage.add(mainCrag);

  const leftCragShoulder = createChiseledRockMesh(p, {
    rx: 2.15,
    ry: 3.65,
    rz: 1.95,
    topRatio: 0.72,
    mat: mossyBoulderMat,
    profile: 'buttress',
    seed: 91,
    subtleEdges: true,
  });
  leftCragShoulder.position.set(0.55, 0.44, -3.25);
  stage.add(leftCragShoulder);

  const rightCragShoulder = createChiseledRockMesh(p, {
    rx: 1.95,
    ry: 3.15,
    rz: 2.05,
    topRatio: 0.7,
    mat: p.stoneDark,
    profile: 'buttress',
    seed: 97,
    subtleEdges: true,
  });
  rightCragShoulder.position.set(3.95, 0.44, -1.75);
  stage.add(rightCragShoulder);

  // Sculpted organic fitted moss sod caps hugging the grotto rock crowns seamlessly
  const cragMossTop = createFittedGrassCapMesh(
    2.02,
    0.68,
    1.72,
    107,
    mossGardenMat,
    p,
    'Onsen_Grotto_Moss_Crown',
  );
  cragMossTop.position.set(2.45, 5.12, -2.95);
  stage.add(cragMossTop);

  const leftMossLedge = createFittedGrassCapMesh(
    1.38,
    0.48,
    1.28,
    113,
    mossGardenMat,
    p,
    'Onsen_Left_Ledge_Moss',
  );
  leftMossLedge.position.set(0.55, 3.72, -3.25);
  stage.add(leftMossLedge);

  const grottoPine = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 1.12,
    windswept: true,
    seed: 109,
  });
  grottoPine.position.set(2.38, 5.52, -2.95);
  stage.add(grottoPine);

  // Bamboo Kakehi Hot-Water Spout & Animated Pouring Mineral Waterfall Stream
  const spoutPost = createBeveledKonohaDrumMesh(0.14, 0.16, 1.85, bambooGreenMat, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  spoutPost.position.set(1.95, 1.48, -1.85);
  stage.add(spoutPost);

  const spoutPipe = createBeveledKonohaDrumMesh(0.13, 0.14, 1.65, bambooGreenMat, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  spoutPipe.rotation.x = Math.PI * 0.44;
  spoutPipe.position.set(1.95, 2.12, -1.35);
  stage.add(spoutPipe);

  const pouringStream = createBeveledKonohaDrumMesh(0.08, 0.14, 1.25, ONSEN_MINERAL_WATER, p, {
    radialSegments: 10,
    noEdges: true,
  });
  pouringStream.position.set(1.95, 1.42, -0.62);
  stage.add(pouringStream);

  const spoutSplashRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.45, 0.04, 8, 18),
    softSteamMat,
    p,
    { noEdges: true },
  );
  spoutSplashRing.rotation.x = Math.PI * 0.5;
  spoutSplashRing.position.set(1.95, 0.94, -0.62);
  stage.add(spoutSplashRing);

  // Authentic Onsen Props: Bamboo Privacy Fence (Takegaki), Hinoki Cedar Buckets, Bath Stool & Folded Towel
  for (let i = 0; i < 6; i++) {
    const fz = -0.35 + i * 0.72;
    const stalk = createBeveledKonohaDrumMesh(0.08, 0.09, 2.25, bambooGreenMat, p, {
      radialSegments: 8,
      noEdges: true,
    });
    stalk.position.set(4.88, 1.62, fz);
    stage.add(stalk);
  }
  for (const ry of [1.12, 2.18]) {
    const rail = createBeveledKonohaDrumMesh(0.06, 0.06, 3.85, p.woodTimber, p, {
      radialSegments: 8,
      noEdges: true,
    });
    rail.rotation.x = Math.PI * 0.5;
    rail.position.set(4.82, ry, 1.45);
    stage.add(rail);
  }

  // Twin Hinoki wooden bath buckets, cedar bath stool & folded white towel perched on the stool
  for (const [bx, bz] of [
    [-0.58, 3.05],
    [0.05, 3.28],
  ] as const) {
    const bucket = createBeveledKonohaDrumMesh(0.24, 0.2, 0.34, hinokiWoodMat, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    bucket.position.set(bx, 0.72, bz);
    stage.add(bucket);
  }
  const bathStool = createBeveledKonohaBlockMesh(0.68, 0.32, 0.46, hinokiWoodMat, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  bathStool.position.set(-0.32, 0.72, 2.52);
  stage.add(bathStool);

  const foldedTowel = createBeveledKonohaBlockMesh(0.52, 0.14, 0.34, towelWhiteMat, p, {
    subtleEdges: true,
    cornerRadius: 0.05,
  });
  foldedTowel.position.set(-0.32, 0.94, 2.52);
  stage.add(foldedTowel);

  // Vermilion-Roofed Timber Onsen Bathhouse & Changing Pavilion on the left (-X, -Z)
  const pavilionGroup = new THREE.Group();
  pavilionGroup.name = 'Onsen_Changing_Pavilion';
  pavilionGroup.position.set(-2.75, 0.54, -1.75);

  const deck = createBeveledKonohaBlockMesh(4.5, 0.38, 4.85, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.04,
  });
  deck.position.y = 0.19;
  pavilionGroup.add(deck);

  const hall = createBeveledKonohaBlockMesh(3.65, 3.45, 3.85, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  hall.position.y = 1.98;
  pavilionGroup.add(hall);

  // Glowing warm shōji paper screen window facing the hot spring (+X wall)
  const shojiFrame = createBeveledKonohaBlockMesh(0.14, 1.55, 1.95, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.03,
  });
  shojiFrame.position.set(1.84, 2.15, 0);
  pavilionGroup.add(shojiFrame);

  const shojiGlow = createBeveledKonohaBlockMesh(0.18, 1.32, 1.72, p.lanternGlow, p, {
    noEdges: true,
  });
  shojiGlow.position.set(1.85, 2.15, 0);
  pavilionGroup.add(shojiGlow);

  const portal = createKonohaPortal(p, 1.48, 2.25, 0.34, 'Onsen_Noren_Door', {
    withTiledHood: true,
    norenMat: p.vermilionRoof,
  });
  portal.position.set(0, 0.38, 1.94);
  pavilionGroup.add(portal);

  const roof = createKonohaHipRoof(p, 4.55, 4.75, 2.15, p.vermilionRoof);
  roof.position.y = 3.62;
  pavilionGroup.add(roof);
  addExplode(explodeLayers, roof, 1.1);

  stage.add(pavilionGroup);

  // Crimson Autumn Maple Tree overhanging the hot spring, lush ferns & warm stone Tōrō lantern
  const maple = buildAAABroadleafTree({
    species: 'maple',
    radius: 2.15,
    height: 6.75,
    seed: 53,
    highDetail: true,
  });
  maple.position.set(-3.35, 0.54, 2.75);
  stage.add(maple);

  for (const [fx, fz, sc, seed] of [
    [-4.65, 1.85, 0.95, 121],
    [-1.85, 3.85, 0.9, 127],
    [4.45, 3.45, 0.92, 131],
    [0.25, -3.95, 0.88, 137],
  ] as const) {
    const fern = buildAAARainforestFern(sc, seed);
    fern.position.set(fx, 0.54, fz);
    stage.add(fern);
  }

  const lanternPost = createBeveledKonohaDrumMesh(0.16, 0.22, 0.85, p.stoneLight, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  lanternPost.position.set(-1.15, 0.84, 3.25);
  stage.add(lanternPost);
  const lantern = createKonohaLantern(p, 1.2);
  lantern.position.set(-1.15, 1.38, 3.25);
  stage.add(lantern);

  // Live animation: softly rising undulating steam wisps & pulsing mineral spout splash
  animatedHooks.push((elapsedSec) => {
    for (const w of steamWisps) {
      const drift = Math.sin(elapsedSec * 1.45 + w.phase);
      w.group.position.y = w.baseY + (drift * 0.5 + 0.5) * 0.28;
      w.group.rotation.y = elapsedSec * 0.35 + w.phase;
      const sx = 1 + Math.sin(elapsedSec * 1.1 + w.phase) * 0.14;
      w.group.scale.set(sx, 1 + drift * 0.12, sx);
    }
    const splashCycle = (elapsedSec * 0.75) % 1;
    const rs = 0.7 + splashCycle * 0.65;
    spoutSplashRing.scale.set(rs, rs, 1);
    const streamPulse = 1 + Math.sin(elapsedSec * 6.0) * 0.08;
    pouringStream.scale.set(streamPulse, 1, streamPulse);
  });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

/**
 * 27. Canyon Zipline & Wire-Slide Relay Spire (2x1 = 12m x 6m, H 15.2m)
 * Twin cliffside verticality relay towers linked by taut high-tension shinobi wire-slide cables,
 * iron pulley wheels, cantilevered timber launch decks, and wind-direction banners.
 */
function buildCanyonZiplineTower(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Canyon_Zipline_Relay_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // High Upper Launch Crag on West (-X) and Lower Catch Crag on East (+X)
  for (const [cx, rBase, rTop, cragH, towerH, seed] of [
    [-3.35, 2.25, 1.75, 6.8, 5.4, 29],
    [3.35, 2.05, 1.55, 4.2, 4.6, 61],
  ] as const) {
    const crag = createKonohaCliffCrag(p, {
      baseRadius: rBase,
      topRadius: rTop,
      height: cragH,
      radialSegs: 12,
      heightSegs: 6,
      seed,
      withGrassCap: true,
    });
    crag.position.set(cx, 0, 0);
    root.add(crag);

    // Timber-and-stone relay tower rising from the crag summit
    const towerGroup = new THREE.Group();
    towerGroup.position.set(cx, cragH - 0.15, 0);

    const deck = createBeveledKonohaBlockMesh(3.2, 0.36, 3.2, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.04,
    });
    deck.position.y = 0.18;
    towerGroup.add(deck);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const post = createBeveledKonohaBlockMesh(0.28, towerH, 0.28, p.woodTimber, p, {
          subtleEdges: true,
          cornerRadius: 0.04,
          bevel: 0.02,
        });
        post.position.set(sx * 1.15, towerH * 0.5, sz * 1.15);
        towerGroup.add(post);
      }

      // Diagonal timber X-bracing struts & upper safety railings on the relay tower
      const brace = createBeveledKonohaBlockMesh(0.16, 2.95, 0.16, p.woodTimber, p, {
        noEdges: true,
        skipArchTrim: true,
      });
      brace.position.set(0, towerH * 0.38, sx * 1.15);
      brace.rotation.z = sx * 0.64;
      towerGroup.add(brace);

      const rail = createBeveledKonohaBlockMesh(3.2, 0.16, 0.16, p.woodTimber, p, {
        noEdges: true,
        skipArchTrim: true,
      });
      rail.position.set(0, towerH - 0.55, sx * 1.48);
      towerGroup.add(rail);
    }

    const upperDeck = createBeveledKonohaBlockMesh(3.4, 0.34, 3.4, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.04,
    });
    upperDeck.position.y = towerH - 1.25;
    towerGroup.add(upperDeck);

    // Cantilevered launch tongue jutting toward center canyon
    const dir = cx < 0 ? 1 : -1;
    const launchTongue = createBeveledKonohaBlockMesh(1.65, 0.28, 1.45, p.stoneLight, p, {
      subtleEdges: true,
    });
    launchTongue.position.set(dir * 1.75, towerH - 1.22, 0);
    towerGroup.add(launchTongue);

    // Iron pulley wheel assembly under the tower roof eave
    const pulleyWheel = makeKonohaMesh(
      new THREE.TorusGeometry(0.34, 0.08, 8, 16),
      p.pipeIron,
      p,
      { subtleEdges: true },
    );
    pulleyWheel.position.set(dir * 0.95, towerH - 0.35, 0);
    towerGroup.add(pulleyWheel);

    const roof = createKonohaConicalRoof(p, 2.05, 2.15, p.vermilionRoof, {
      withFinial: true,
    });
    roof.position.y = towerH - 0.05;
    towerGroup.add(roof);

    root.add(towerGroup);
    addExplode(explodeLayers, towerGroup, 1.2);
  }

  // Twin taut high-tension shinobi wire-slide cables linking West upper tower (y=11.6) to East catch tower (y=8.2)
  const pStart = new THREE.Vector3(-2.35, 11.55, 0);
  const pEnd = new THREE.Vector3(2.35, 8.15, 0);
  const cableLen = pStart.distanceTo(pEnd) + 0.35;
  const cableMid = new THREE.Vector3().addVectors(pStart, pEnd).multiplyScalar(0.5);

  for (const sz of [-0.48, 0.48]) {
    const cable = createBeveledKonohaDrumMesh(0.055, 0.055, cableLen, p.pipeIron, p, {
      radialSegments: 8,
      noEdges: true,
    });
    cable.position.set(cableMid.x, cableMid.y, sz);
    cable.rotation.z = Math.PI * 0.5 + Math.atan2(pEnd.y - pStart.y, pEnd.x - pStart.x);
    root.add(cable);

    // Sliding iron handle trolley mounted on the zipline cable
    const trolley = createBeveledKonohaBlockMesh(0.38, 0.42, 0.24, palettes.kumo.raikageGold, p, {
      subtleEdges: true,
    });
    trolley.position.set(cableMid.x - 0.65, cableMid.y + 0.32, sz);
    root.add(trolley);
  }

  // Valley floor boulder & pine tree between the two relay spires
  const valleyPine = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 0.95,
    windswept: true,
    seed: 73,
  });
  valleyPine.position.set(0, 0, -1.25);
  root.add(valleyPine);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 28. Giant Bamboo Forest & Leaping Ravine (2x2 = 12m x 12m, H 11.4m)
 * Dense moso-bamboo forest pass flanking a sunken flagstone trail with elevated bamboo leaping cross-beams.
 */
function buildBambooThicketRavine(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Giant_Bamboo_Forest_Pass';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Sunken flagstone ravine trail base (11.2m x 11.2m)
  const ravineFloor = createBeveledKonohaBlockMesh(11.3, 0.42, 11.3, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.35,
    bevel: 0.05,
  });
  ravineFloor.position.y = 0.21;
  root.add(ravineFloor);

  // Winding stone trail stepping slabs along the central N-S pass
  for (let i = -4; i <= 4; i++) {
    const slab = createBeveledKonohaBlockMesh(2.4, 0.18, 1.05, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.03,
    });
    slab.position.set(Math.sin(i * 0.7) * 0.45, 0.46, i * 1.15);
    root.add(slab);
  }

  // Raised mossy earthen embankments on Left (-X) and Right (+X) of the ravine
  for (const sx of [-1, 1]) {
    const bank = createBeveledKonohaBlockMesh(3.85, 0.95, 10.8, p.foliageDeep, p, {
      subtleEdges: true,
      cornerRadius: 0.28,
      bevel: 0.06,
    });
    bank.position.set(sx * 3.45, 0.72, 0);
    root.add(bank);
  }

  // 14 Towering Giant Moso-Bamboo Stalks along both embankments
  const bambooPositions: Array<[number, number, number, number, number]> = [
    [-4.1, -3.8, 10.2, 0.22, 11],
    [-2.8, -2.4, 9.4, 0.2, 17],
    [-4.3, -0.8, 10.6, 0.24, 23],
    [-2.6, 0.9, 9.1, 0.19, 29],
    [-4.0, 2.5, 10.0, 0.22, 37],
    [-2.9, 4.0, 8.8, 0.18, 43],
    [-3.6, 0.1, 9.6, 0.21, 47],
    [4.1, -3.8, 10.4, 0.23, 53],
    [2.8, -2.2, 9.2, 0.19, 59],
    [4.2, -0.5, 10.8, 0.24, 67],
    [2.6, 1.1, 9.3, 0.2, 71],
    [4.0, 2.7, 9.9, 0.22, 79],
    [2.9, 4.1, 8.9, 0.19, 83],
    [3.6, -1.2, 9.7, 0.21, 89],
  ];

  for (const [bx, bz, bh, br, seed] of bambooPositions) {
    const stalk = buildAAABambooStalk({
      height: bh,
      radius: br,
      bendX: bx < 0 ? 0.35 : -0.35,
      bendZ: ((seed % 3) - 1) * 0.22,
      seed,
    });
    stalk.position.set(bx, 1.1, bz);
    root.add(stalk);
  }

  // Two horizontal shinobi leaping bamboo cross-poles lashed across the ravine at y = 4.6m & y = 6.2m
  const leapGroup = new THREE.Group();
  for (const [lz, ly] of [
    [-1.65, 4.6],
    [1.45, 6.1],
  ] as const) {
    const crossBeam = createBeveledKonohaDrumMesh(0.18, 0.2, 7.6, p.greenRoof, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    crossBeam.rotation.z = Math.PI * 0.5;
    crossBeam.position.set(0, ly, lz);
    leapGroup.add(crossBeam);

    // Vertical support bamboo posts anchoring the crossBeam into the banks so zero floating mesh!
    for (const sx of [-1, 1]) {
      const support = createBeveledKonohaDrumMesh(0.16, 0.18, ly - 0.8, p.greenRoof, p, {
        radialSegments: 10,
        noEdges: true,
      });
      support.position.set(sx * 2.85, 0.9 + (ly - 0.8) * 0.5, lz);
      leapGroup.add(support);
    }
  }
  root.add(leapGroup);
  addExplode(explodeLayers, leapGroup, 1.1);

  // Wayside mossy stone lantern & rainforest ferns
  for (const [fx, fz, seed] of [
    [-2.1, -3.5, 14],
    [2.1, 3.5, 28],
    [-2.2, 2.2, 42],
    [2.2, -2.2, 56],
  ] as const) {
    const fern = buildAAARainforestFern(1.15, seed);
    fern.position.set(fx, 1.15, fz);
    root.add(fern);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 29. Ancient Battlefield Ruins & Cenotaph (2x2 = 12m x 12m, H 9.6m)
 * Weathered Great Shinobi War battlefield plaza centered on a carved black-granite Memorial Stone (Irei-hi),
 * shattered fortress arches, half-buried giant kunai relics, and wildflower turf.
 */
function buildSunkenRuinsBattlefield(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Ancient_Shinobi_Battlefield_Ruins';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Cratered stone & turf battlefield base (11.2m x 11.2m)
  const fieldBase = createBeveledKonohaBlockMesh(11.3, 0.45, 11.3, p.foliageDeep, p, {
    subtleEdges: true,
    cornerRadius: 0.35,
    bevel: 0.05,
  });
  fieldBase.position.y = 0.225;
  root.add(fieldBase);

  const stonePlaza = createBeveledKonohaDrumMesh(4.4, 4.75, 0.36, p.stoneDark, p, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.05,
  });
  stonePlaza.position.y = 0.52;
  root.add(stonePlaza);

  // Central Black-Granite Shinobi Memorial Cenotaph (Irei-hi / 慰霊碑) on a 2-tier white stone altar
  const cenotaphGroup = new THREE.Group();
  cenotaphGroup.name = 'Shinobi_Memorial_Cenotaph';
  cenotaphGroup.position.set(0, 0.68, 0);

  const pedestal1 = createBeveledKonohaDrumMesh(1.85, 2.05, 0.42, p.stoneLight, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  pedestal1.position.y = 0.21;
  cenotaphGroup.add(pedestal1);

  const pedestal2 = createBeveledKonohaBlockMesh(2.1, 0.48, 1.45, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  pedestal2.position.y = 0.62;
  cenotaphGroup.add(pedestal2);

  // Faceted black obsidian memorial blade-monolith
  const cenotaphBlade = createBeveledKonohaDrumMesh(0.32, 0.78, 3.85, CENOTAPH_OBSIDIAN_MAT, p, {
    radialSegments: 6,
    subtleEdges: true,
    bevel: 0.05,
  });
  cenotaphBlade.position.y = 2.68;
  cenotaphGroup.add(cenotaphBlade);

  // Offering flowers at the base of the Memorial Stone
  const offeringBush = buildAAABush({
    species: 'sakura',
    radius: 0.58,
    seed: 19,
    blossoms: 'pink',
  });
  offeringBush.position.set(0, 0.85, 0.82);
  cenotaphGroup.add(offeringBush);

  root.add(cenotaphGroup);
  addExplode(explodeLayers, cenotaphGroup, 1.0);

  // Twin Shattered Stone Fortress Arches & Diamond-Blade Giant War Kunai Relics framing the battlefield
  for (const sx of [-1, 1]) {
    const ruinGroup = new THREE.Group();
    ruinGroup.position.set(sx * 3.65, 0.42, -1.55);
    ruinGroup.rotation.y = sx * 0.22;

    const ruinPlinth = createBeveledKonohaBlockMesh(1.85, 1.15, 3.85, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.05,
    });
    ruinPlinth.position.y = 0.58;
    ruinGroup.add(ruinPlinth);

    const ruinPillar = createBeveledKonohaBlockMesh(1.42, 4.85, 2.65, p.hokageRock, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.05,
    });
    ruinPillar.position.set(0, 3.25, -0.35);
    ruinGroup.add(ruinPillar);

    // Stepped broken arch haunch & cantilevered keystone lintel
    const archCorbel = createBeveledKonohaBlockMesh(1.95, 0.95, 1.65, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.04,
    });
    archCorbel.position.set(-sx * 0.45, 5.15, -0.35);
    archCorbel.rotation.z = -sx * 0.18;
    ruinGroup.add(archCorbel);

    const brokenLintel = createBeveledKonohaBlockMesh(2.45, 0.92, 1.48, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.04,
    });
    brokenLintel.position.set(-sx * 0.95, 5.75, -0.35);
    brokenLintel.rotation.z = -sx * 0.28;
    ruinGroup.add(brokenLintel);

    // Fallen fluted column drum resting against the ruin base
    const fallenDrum = createBeveledKonohaDrumMesh(0.48, 0.52, 1.35, p.stoneLight, p, {
      radialSegments: 12,
      subtleEdges: true,
      bevel: 0.04,
    });
    fallenDrum.rotation.z = Math.PI * 0.5;
    fallenDrum.rotation.y = sx * 0.45;
    fallenDrum.position.set(-sx * 0.65, 0.48, 1.35);
    ruinGroup.add(fallenDrum);

    root.add(ruinGroup);

    // Half-buried Forged Diamond-Blade Giant War Kunai Relic embedded at an angle in the battlefield turf
    const kunaiGroup = new THREE.Group();
    kunaiGroup.position.set(sx * 2.85, 0.45, 2.45);
    kunaiGroup.rotation.z = sx * 0.32;
    kunaiGroup.rotation.x = -0.18;

    // Lower diamond-cross-section kunai blade body + fuller ridge + forged bolster collar
    const bladeLower = createBeveledKonohaBlockMesh(0.76, 1.65, 0.24, p.pipeIron, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.03,
      skipArchTrim: true,
    });
    bladeLower.position.y = 0.85;
    bladeLower.rotation.y = Math.PI * 0.25;
    kunaiGroup.add(bladeLower);

    const bladeShoulder = createBeveledKonohaDrumMesh(0.18, 0.52, 0.82, p.pipeIron, p, {
      radialSegments: 4,
      subtleEdges: true,
      bevel: 0.03,
    });
    bladeShoulder.position.y = 1.88;
    bladeShoulder.rotation.y = Math.PI * 0.25;
    kunaiGroup.add(bladeShoulder);

    const bolster = createBeveledKonohaDrumMesh(0.22, 0.24, 0.26, palettes.kumo.raikageGold, p, {
      radialSegments: 12,
      noEdges: true,
    });
    bolster.position.y = 2.28;
    kunaiGroup.add(bolster);

    const hilt = createBeveledKonohaDrumMesh(0.15, 0.16, 1.18, p.vermilionRoof, p, {
      radialSegments: 14,
      subtleEdges: true,
      bevel: 0.02,
    });
    hilt.position.y = 2.92;
    kunaiGroup.add(hilt);

    const pommelRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.32, 0.075, 10, 20),
      p.pipeIron,
      p,
      { noEdges: true },
    );
    pommelRing.position.y = 3.72;
    kunaiGroup.add(pommelRing);

    root.add(kunaiGroup);
  }

  // Ancient weeping sakura tree & battlefield grass tufts
  const sakura = buildAAABroadleafTree({
    species: 'sakura',
    radius: 2.35,
    height: 7.4,
    seed: 91,
    highDetail: true,
  });
  sakura.position.set(0, 0.45, -3.55);
  root.add(sakura);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 30. Forest Herbalist & Antidote Cottage (1x1 = 6m x 6m, H 7.8m)
 * Woodland medicinal apothecary lodge with a mossy green hipped roof, timber herb-drying racks,
 * mortar-and-pestle stone counter, glazed antidote jars, and raised herb garden beds.
 */
function buildHerbalistApothecaryHut(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Forest_Herbalist_Apothecary';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKonohaBlockMesh(5.5, 0.42, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevel: 0.04,
  });
  plinth.position.y = 0.21;
  root.add(plinth);

  const cottage = createBeveledKonohaBlockMesh(3.85, 3.8, 3.35, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  cottage.position.set(-0.35, 2.25, -0.45);
  root.add(cottage);

  const door = createKonohaPortal(p, 1.35, 2.2, 0.34, 'Herbalist_Door', {
    withTiledHood: true,
    norenMat: p.greenRoof,
  });
  door.position.set(-0.35, 0.42, 1.24);
  root.add(door);

  // Upper attic herb-drying loft & mossy green hipped roof
  const atticLoft = createBeveledKonohaBlockMesh(2.65, 1.65, 2.35, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  atticLoft.position.set(-0.35, 4.75, -0.45);
  root.add(atticLoft);

  const mainRoof = createKonohaHipRoof(p, 4.55, 4.05, 1.95, p.greenRoof);
  mainRoof.position.set(-0.35, 4.05, -0.45);
  root.add(mainRoof);

  const upperRoof = createKonohaHipRoof(p, 3.25, 2.95, 1.65, p.greenRoof);
  upperRoof.position.set(-0.35, 5.48, -0.45);
  root.add(upperRoof);
  addExplode(explodeLayers, upperRoof, 1.2);

  // Outdoor Timber Herb-Drying Frame & Hanging Medicinal Bundles on +X side
  const rackGroup = new THREE.Group();
  rackGroup.position.set(1.95, 0.42, 0.25);

  for (const sz of [-0.85, 0.85]) {
    const post = createBeveledKonohaBlockMesh(0.18, 2.45, 0.18, p.woodTimber, p, {
      subtleEdges: true,
    });
    post.position.set(0, 1.22, sz);
    rackGroup.add(post);
  }

  const crossbar = createBeveledKonohaBlockMesh(0.22, 0.2, 2.1, p.woodTimber, p, {
    subtleEdges: true,
  });
  crossbar.position.set(0, 2.35, 0);
  rackGroup.add(crossbar);

  for (const [idx, sz] of [-0.45, 0, 0.45].entries()) {
    const cord = createBeveledKonohaDrumMesh(0.025, 0.025, 0.24, p.woodTimber, p, {
      radialSegments: 6,
      noEdges: true,
    });
    cord.position.set(0, 2.22, sz);
    rackGroup.add(cord);

    const herbSprig = buildAAAGrassCluster(1.25, 'konohaGreen', 141 + idx * 11);
    herbSprig.rotation.x = Math.PI;
    herbSprig.position.set(0, 2.18, sz);
    rackGroup.add(herbSprig);

    const herbCluster = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: 0.16,
      ry: 0.24,
      rz: 0.16,
      seed: 151 + idx * 13,
      cardsPerPuff: 3,
      name: `Drying_Herb_Bundle_${idx}`,
    });
    herbCluster.position.set(0, 1.92, sz);
    rackGroup.add(herbCluster);
  }

  // Stone apothecary counter with glazed ceramic antidote jars
  const counter = createBeveledKonohaBlockMesh(0.75, 0.92, 1.65, p.stoneLight, p, {
    subtleEdges: true,
  });
  counter.position.set(0, 0.46, 0);
  rackGroup.add(counter);

  for (const sz of [-0.42, 0.42]) {
    const jar = createBeveledKonohaDrumMesh(0.16, 0.2, 0.42, p.vermilionRoof, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    jar.position.set(0, 1.1, sz);
    rackGroup.add(jar);
  }
  root.add(rackGroup);

  // Medicinal herb bush & trail pebbles in front corner
  const herbBush = buildAAABush({
    species: 'konohaGreen',
    radius: 0.62,
    seed: 29,
    blossoms: 'berries',
  });
  herbBush.position.set(-1.95, 0.42, 1.85);
  root.add(herbBush);

  const herbPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 7,
    spread: 0.68,
    scale: 0.92,
    seed: 163,
    name: 'Herb_Camp_Pebbles',
  });
  herbPebbles.position.set(1.65, 0.41, 1.75);
  root.add(herbPebbles);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 31. River Ferryman Boathouse & Skiff Pier (2x1 = 12m x 6m, H 8.0m)
 * Stilted riverside ferryman lodge and timber dock jutting over turquoise river shallows
 * with a moored wooden shinobi river skiff, dual oars, hemp mooring bollards, and dock lanterns.
 */
function buildFerrymanPierBoathouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_River_Ferryman_Boathouse_Pier';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stone bank & turquoise river water base (11.5m x 5.5m)
  const riverBed = createBeveledKonohaBlockMesh(11.5, 0.36, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.25,
    bevel: 0.04,
  });
  riverBed.position.y = 0.18;
  root.add(riverBed);

  const waterSurface = createBeveledKonohaBlockMesh(11.1, 0.24, 5.1, p.riverWater, p, {
    noEdges: true,
    cornerRadius: 0.2,
    bevel: 0.03,
  });
  waterSurface.position.y = 0.32;
  root.add(waterSurface);

  // Stilted Timber Pier & Boathouse Deck at y = 1.35m (leaving open water slip on +X/+Z for the moored skiff!)
  const pierGroup = new THREE.Group();
  for (const px of [-4.6, -2.4, -0.2, 2.0, 4.2]) {
    for (const pz of [-1.75, 0.85]) {
      const piling = createBeveledKonohaDrumMesh(0.24, 0.28, 1.55, p.woodTimber, p, {
        radialSegments: 12,
        subtleEdges: true,
        bevel: 0.03,
      });
      piling.position.set(px, 0.78, pz);
      pierGroup.add(piling);
    }
  }

  const pierDeck = createBeveledKonohaBlockMesh(9.8, 0.34, 3.35, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  pierDeck.position.set(-0.35, 1.42, -0.45);
  pierGroup.add(pierDeck);

  // Ferryman's Two-Story Boathouse Lodge on the West side (-X) of the pier
  const lodgeBody = createBeveledKonohaBlockMesh(4.6, 3.8, 3.1, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  lodgeBody.position.set(-2.65, 3.4, -0.45);
  pierGroup.add(lodgeBody);

  const lodgeDoor = createKonohaPortal(p, 1.4, 2.25, 0.34, 'Boathouse_Door', {
    withTiledHood: true,
    norenMat: p.blueRoof,
  });
  lodgeDoor.position.set(-2.65, 1.58, 1.12);
  pierGroup.add(lodgeDoor);

  const lodgeRoof = createKonohaHipRoof(p, 5.35, 3.85, 2.25, p.blueRoof);
  lodgeRoof.position.set(-2.65, 5.22, -0.45);
  pierGroup.add(lodgeRoof);
  addExplode(explodeLayers, lodgeRoof, 1.1);

  // Moored Wooden Shinobi River Skiff (Kawabune) floating cleanly in the open water slip alongside the front-east pier!
  const skiffGroup = new THREE.Group();
  skiffGroup.name = 'Shinobi_River_Skiff';
  skiffGroup.position.set(2.25, 0.38, 1.55);

  const hullBottom = createBeveledKonohaBlockMesh(3.45, 0.32, 1.28, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.24,
    bevel: 0.05,
  });
  hullBottom.position.y = 0.16;
  skiffGroup.add(hullBottom);

  // Port & Starboard raised wooden gunwale walls + upturned bow & stern prows
  for (const sz of [-0.54, 0.54]) {
    const gunwale = createBeveledKonohaBlockMesh(3.65, 0.32, 0.16, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
      skipArchTrim: true,
    });
    gunwale.position.set(0, 0.42, sz);
    skiffGroup.add(gunwale);
  }

  for (const sx of [-1, 1]) {
    const prow = createBeveledKonohaBlockMesh(0.95, 0.36, 0.92, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.22,
      bevel: 0.04,
      skipArchTrim: true,
    });
    prow.position.set(sx * 1.88, 0.42, 0);
    prow.rotation.z = sx * 0.28;
    prow.rotation.y = Math.PI * 0.25;
    skiffGroup.add(prow);
  }

  for (const bx of [-0.95, 0, 0.95]) {
    const thwart = createBeveledKonohaBlockMesh(0.34, 0.12, 1.12, p.stoneLight, p, {
      subtleEdges: true,
      skipArchTrim: true,
    });
    thwart.position.set(bx, 0.44, 0);
    skiffGroup.add(thwart);
  }

  // Twin wooden sculling oars resting across the skiff gunwales
  for (const sz of [-0.42, 0.42]) {
    const oar = createBeveledKonohaBlockMesh(2.25, 0.08, 0.16, p.stoneLight, p, {
      noEdges: true,
      skipArchTrim: true,
    });
    oar.position.set(-0.25, 0.58, sz);
    oar.rotation.y = sz * 0.22;
    skiffGroup.add(oar);
  }

  // Banded Cargo Crates, Mooring Bollard & Dock Lantern on the pier beside the skiff
  const cargoCrate = createBeveledKonohaBlockMesh(1.15, 0.95, 0.95, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.03,
  });
  cargoCrate.position.set(1.85, 2.02, -0.85);
  pierGroup.add(cargoCrate);

  const bollard = createBeveledKonohaDrumMesh(0.22, 0.26, 0.85, p.pipeIron, p, {
    radialSegments: 12,
    subtleEdges: true,
    bevel: 0.03,
  });
  bollard.position.set(3.65, 1.95, 0.65);
  pierGroup.add(bollard);

  const dockLantern = createKonohaLantern(p, 1.05);
  dockLantern.position.set(3.65, 2.55, 0.65);
  pierGroup.add(dockLantern);

  root.add(pierGroup);
  root.add(skiffGroup);
  addExplode(explodeLayers, skiffGroup, 0.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 32. Roadside Kunai & Blade Blacksmith Forge (1x1 = 6m x 6m, H 7.6m)
 * Open-front frontier weapon smithy with a stone furnace chimney, glowing ember forge hearth,
 * iron anvil on an oak block, quenching barrel, and timber racks of forged kunai and tanto blades.
 */
function buildBlacksmithForgeOutpost(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Roadside_Kunai_Blacksmith_Forge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKonohaBlockMesh(5.5, 0.45, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevel: 0.04,
  });
  plinth.position.y = 0.225;
  root.add(plinth);

  // Rear smithy workshop hall & tall stone furnace chimney
  const workshop = createBeveledKonohaBlockMesh(4.4, 3.6, 2.8, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  workshop.position.set(-0.25, 2.15, -0.85);
  root.add(workshop);

  const chimney = createBeveledKonohaBlockMesh(1.35, 6.8, 1.35, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  chimney.position.set(1.65, 3.75, -1.15);
  root.add(chimney);

  const chimneyCap = createBeveledKonohaBlockMesh(1.65, 0.36, 1.65, p.pipeIron, p, {
    subtleEdges: true,
  });
  chimneyCap.position.set(1.65, 7.25, -1.15);
  root.add(chimneyCap);

  const roof = createKonohaHipRoof(p, 5.1, 3.55, 2.05, p.slateRoof);
  roof.position.set(-0.25, 3.88, -0.85);
  root.add(roof);
  addExplode(explodeLayers, roof, 1.1);

  // Glowing Ember Brick Forge Hearth, Iron Anvil & Quenching Barrel in the open front workyard
  const forgeHearth = createBeveledKonohaBlockMesh(1.65, 1.15, 1.25, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  forgeHearth.position.set(1.35, 0.95, 0.75);
  root.add(forgeHearth);

  const emberBed = createBeveledKonohaBlockMesh(1.15, 0.32, 0.85, FORGE_EMBER_MAT, p, {
    noEdges: true,
  });
  emberBed.position.set(1.35, 1.55, 0.75);
  root.add(emberBed);

  // Oak stump + 3-Part Forged Iron Blacksmith Anvil (stepped foot, face & tapered conical horn)
  const anvilStump = createBeveledKonohaDrumMesh(0.42, 0.46, 0.68, p.woodTimber, p, {
    radialSegments: 14,
    subtleEdges: true,
    bevel: 0.03,
  });
  anvilStump.position.set(-0.25, 0.76, 1.25);
  root.add(anvilStump);

  const anvilFoot = createBeveledKonohaBlockMesh(0.68, 0.22, 0.42, p.pipeIron, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
    bevel: 0.02,
    skipArchTrim: true,
  });
  anvilFoot.position.set(-0.25, 1.18, 1.25);
  root.add(anvilFoot);

  const anvilFace = createBeveledKonohaBlockMesh(0.86, 0.28, 0.38, p.pipeIron, p, {
    subtleEdges: true,
    cornerRadius: 0.05,
    bevel: 0.025,
    skipArchTrim: true,
  });
  anvilFace.position.set(-0.25, 1.38, 1.25);
  root.add(anvilFace);

  const anvilHorn = createBeveledKonohaDrumMesh(0.04, 0.16, 0.48, p.pipeIron, p, {
    radialSegments: 12,
    noEdges: true,
  });
  anvilHorn.rotation.z = -Math.PI * 0.5;
  anvilHorn.position.set(0.32, 1.38, 1.25);
  root.add(anvilHorn);

  // Weapon Display Rack on left (-X) with forged kunai/katana blades
  const weaponRack = createBeveledKonohaBlockMesh(1.45, 1.65, 0.48, p.woodTimber, p, {
    subtleEdges: true,
  });
  weaponRack.position.set(-1.75, 1.25, 1.15);
  root.add(weaponRack);

  for (const bx of [-2.15, -1.75, -1.35]) {
    const blade = createBeveledKonohaBlockMesh(0.14, 1.25, 0.56, p.pipeIron, p, {
      noEdges: true,
    });
    blade.position.set(bx, 1.45, 1.15);
    root.add(blade);
  }

  // Quenching water barrel & shade pine tree
  const quenchBarrel = createBeveledKonohaDrumMesh(0.36, 0.38, 0.88, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  quenchBarrel.position.set(0.55, 0.86, 1.45);
  root.add(quenchBarrel);

  const forgeBush = buildAAABush({
    species: 'konohaGreen',
    radius: 0.58,
    seed: 41,
  });
  forgeBush.position.set(-2.05, 0.45, 1.85);
  root.add(forgeBush);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 33. Messenger Hawk Aviary & Courier Post (2x1 = 12m x 6m, H 10.4m)
 * Two-story inter-village intelligence & scroll relay post crowned by an octagonal timber
 * hawk-roost dovecote tower with wooden flight perches, scroll pigeonholes, and blue kawara eaves.
 */
function buildScrollCourierRelayStation(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Hawk_Messenger_Courier_Post';
  const stage = new THREE.Group();
  stage.name = 'Hawk_Aviary_Stage';
  root.add(stage);
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  const hawkFeatherMat = new THREE.MeshStandardMaterial({
    color: 0x6b4730,
    roughness: 0.72,
    metalness: 0.04,
  });
  const hawkBreastMat = new THREE.MeshStandardMaterial({
    color: 0xf4ead8,
    roughness: 0.76,
    metalness: 0.02,
  });
  const hawkWingTipMat = new THREE.MeshStandardMaterial({
    color: 0x3b271c,
    roughness: 0.68,
    metalness: 0.06,
  });
  const hawkBeakMat = new THREE.MeshStandardMaterial({
    color: 0xf0b840,
    roughness: 0.42,
    metalness: 0.14,
  });
  const scrollTubeRedMat = new THREE.MeshStandardMaterial({
    color: 0xc9483b,
    roughness: 0.56,
    metalness: 0.06,
  });
  const scrollTubeGoldMat = new THREE.MeshStandardMaterial({
    color: 0xdba84b,
    roughness: 0.52,
    metalness: 0.12,
  });
  const mossYardMat = new THREE.MeshStandardMaterial({
    color: 0x67a85c,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Helper: Sculpted Multi-Part Anime Messenger Hawk (Taka) with head & wing animation pivots
  const buildMessengerHawk = (
    scale: number,
    wingsRaised: boolean,
  ): { group: THREE.Group; headPivot: THREE.Group; leftWing: THREE.Group; rightWing: THREE.Group } => {
    const hawk = new THREE.Group();
    hawk.scale.setScalar(scale);

    // Perched talons gripping perch bar
    for (const tx of [-0.09, 0.09]) {
      const leg = createBeveledKonohaDrumMesh(0.032, 0.036, 0.16, hawkBeakMat, p, {
        radialSegments: 6,
        noEdges: true,
      });
      leg.position.set(tx, 0.08, 0.04);
      hawk.add(leg);
    }

    // Plump feathered chest + tapered chestnut back torso
    const torso = makeKonohaMesh(new THREE.SphereGeometry(0.24, 12, 10), hawkFeatherMat, p, {
      noEdges: true,
    });
    torso.scale.set(0.92, 1.25, 1.18);
    torso.position.set(0, 0.34, 0);
    torso.rotation.x = 0.28;
    hawk.add(torso);

    const breast = makeKonohaMesh(new THREE.SphereGeometry(0.19, 10, 8), hawkBreastMat, p, {
      noEdges: true,
    });
    breast.scale.set(0.95, 1.15, 0.88);
    breast.position.set(0, 0.34, 0.12);
    hawk.add(breast);

    // Tiny strapped crimson message scroll canister on left leg
    const scrollTube = createBeveledKonohaDrumMesh(0.035, 0.035, 0.18, scrollTubeRedMat, p, {
      radialSegments: 8,
      noEdges: true,
    });
    scrollTube.rotation.x = Math.PI * 0.5;
    scrollTube.position.set(-0.14, 0.14, 0.05);
    hawk.add(scrollTube);

    // Fanned tail feathers sweeping downward behind perch
    const tail = createBeveledKonohaBlockMesh(0.26, 0.08, 0.42, hawkWingTipMat, p, {
      noEdges: true,
      cornerRadius: 0.04,
    });
    tail.position.set(0, 0.16, -0.34);
    tail.rotation.x = 0.48;
    hawk.add(tail);

    // Articulated Left & Right Feathered Wings
    const makeWing = (side: -1 | 1): THREE.Group => {
      const wp = new THREE.Group();
      wp.position.set(side * 0.19, 0.42, 0.02);
      const upper = createBeveledKonohaBlockMesh(0.1, 0.38, 0.46, hawkFeatherMat, p, {
        noEdges: true,
        cornerRadius: 0.04,
      });
      upper.position.set(side * 0.04, -0.1, -0.06);
      upper.rotation.x = 0.25;
      wp.add(upper);

      const primary = createBeveledKonohaBlockMesh(0.08, 0.32, 0.36, hawkWingTipMat, p, {
        noEdges: true,
        cornerRadius: 0.03,
      });
      primary.position.set(side * 0.07, -0.22, -0.22);
      primary.rotation.x = 0.36;
      wp.add(primary);

      if (wingsRaised) {
        wp.rotation.z = side * 0.88;
      }
      return wp;
    };

    const leftWing = makeWing(-1);
    const rightWing = makeWing(1);
    hawk.add(leftWing, rightWing);

    // Articulated Hawk Head with white crown, fierce brow & curved golden beak
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.62, 0.12);

    const skull = makeKonohaMesh(new THREE.SphereGeometry(0.15, 10, 8), hawkBreastMat, p, {
      noEdges: true,
    });
    skull.scale.set(0.95, 0.92, 1.15);
    headPivot.add(skull);

    const crownCrest = createBeveledKonohaBlockMesh(0.14, 0.1, 0.24, hawkFeatherMat, p, {
      noEdges: true,
      cornerRadius: 0.04,
    });
    crownCrest.position.set(0, 0.09, -0.06);
    headPivot.add(crownCrest);

    const beak = makeKonohaMesh(new THREE.ConeGeometry(0.058, 0.18, 6), hawkBeakMat, p, {
      noEdges: true,
    });
    beak.rotation.x = Math.PI * 0.58;
    beak.position.set(0, -0.02, 0.18);
    headPivot.add(beak);

    hawk.add(headPivot);
    return { group: hawk, headPivot, leftWing, rightWing };
  };

  // Stone courtyard plinth + mossy East garden border
  const plinth = createBeveledKonohaBlockMesh(11.4, 0.46, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  plinth.position.y = 0.23;
  stage.add(plinth);

  const gardenPatch = createBeveledKonohaBlockMesh(3.4, 0.18, 4.8, mossYardMat, p, {
    subtleEdges: true,
    cornerRadius: 0.24,
  });
  gardenPatch.position.set(3.85, 0.48, 0);
  stage.add(gardenPatch);

  // Ground-floor Half-Timbered Courier Dispatch Hall
  const dispatchHall = createBeveledKonohaBlockMesh(7.6, 4.2, 3.9, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  dispatchHall.position.set(-1.15, 2.5, -0.2);
  stage.add(dispatchHall);

  // Corner timber columns & warm glowing dispatch counter windows
  for (const cx of [-4.9, -3.05, 0.75, 2.6]) {
    const col = createBeveledKonohaBlockMesh(0.24, 4.25, 0.24, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    col.position.set(cx, 2.52, 1.72);
    stage.add(col);
  }
  for (const wx of [-3.95, 1.65]) {
    const winFrame = createBeveledKonohaBlockMesh(1.18, 1.24, 0.16, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    winFrame.position.set(wx, 2.55, 1.74);
    stage.add(winFrame);

    const winPane = createBeveledKonohaBlockMesh(0.96, 1.0, 0.18, p.lanternGlow, p, {
      noEdges: true,
    });
    winPane.position.set(wx, 2.55, 1.75);
    stage.add(winPane);
  }

  const portal = createKonohaPortal(p, 1.65, 2.4, 0.36, 'Courier_Post_Door', {
    withTiledHood: true,
    norenMat: p.blueRoof,
  });
  portal.position.set(-1.15, 0.46, 1.78);
  stage.add(portal);

  const lowerRoof = createKonohaHipRoof(p, 8.55, 4.75, 2.15, p.blueRoof);
  lowerRoof.position.set(-1.15, 4.52, -0.2);
  stage.add(lowerRoof);

  // Octagonal Upper Messenger-Hawk Aviary Tower with Sculpted Timber Perch Brackets & Animated Hawks!
  const aviaryGroup = new THREE.Group();
  aviaryGroup.name = 'Messenger_Hawk_Aviary_Tower';
  aviaryGroup.position.set(-1.15, 5.85, -0.2);

  const aviaryCollar = createBeveledKonohaDrumMesh(2.28, 2.38, 0.38, p.stoneDark, p, {
    radialSegments: 8,
    subtleEdges: true,
    bevel: 0.04,
  });
  aviaryCollar.position.y = 0.19;
  aviaryGroup.add(aviaryCollar);

  const aviaryDrum = createBeveledKonohaDrumMesh(1.86, 2.02, 2.88, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
    bevel: 0.05,
  });
  aviaryDrum.position.y = 1.5;
  aviaryGroup.add(aviaryDrum);

  const animatedHawks: Array<{
    headPivot: THREE.Group;
    leftWing: THREE.Group;
    rightWing: THREE.Group;
    raised: boolean;
    phase: number;
  }> = [];

  // 4 Sculpted Timber Landing Perch Brackets + Arched Dovecote Alcoves + Perched Messenger Hawks
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const perchSlot = new THREE.Group();
    perchSlot.rotation.y = a;

    // Dark recessed roost alcove framed with timber trim
    const alcoveFrame = createBeveledKonohaBlockMesh(0.76, 1.02, 0.24, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      skipArchTrim: true,
    });
    alcoveFrame.position.set(0, 1.92, 1.88);
    perchSlot.add(alcoveFrame);

    const alcoveVoid = createBeveledKonohaBlockMesh(0.54, 0.82, 0.28, p.portalVoid, p, {
      noEdges: true,
      skipArchTrim: true,
    });
    alcoveVoid.position.set(0, 1.88, 1.9);
    perchSlot.add(alcoveVoid);

    // Sculpted Cedar Perch Bracket: horizontal landing bar + twin diagonal knee struts (NO white block!)
    const perchBar = createBeveledKonohaDrumMesh(0.075, 0.075, 0.96, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    perchBar.rotation.z = Math.PI * 0.5;
    perchBar.position.set(0, 1.38, 2.48);
    perchSlot.add(perchBar);

    for (const sx of [-0.34, 0.34]) {
      const armBeam = createBeveledKonohaBlockMesh(0.11, 0.12, 0.82, p.woodTimber, p, {
        subtleEdges: true,
        cornerRadius: 0.02,
      });
      armBeam.position.set(sx, 1.36, 2.15);
      perchSlot.add(armBeam);

      const kneeBrace = createBeveledKonohaBlockMesh(0.09, 0.62, 0.09, p.woodTimber, p, {
        noEdges: true,
      });
      kneeBrace.position.set(sx, 1.12, 2.08);
      kneeBrace.rotation.x = 0.68;
      perchSlot.add(kneeBrace);
    }

    // Perched Messenger Hawk on front, right, and left perches!
    if (i !== 2) {
      const hawk = buildMessengerHawk(0.95, false);
      hawk.group.position.set(i === 0 ? 0.08 : 0, 1.44, 2.48);
      perchSlot.add(hawk.group);
      animatedHawks.push({ ...hawk, raised: false, phase: i * 1.9 });
    }

    aviaryGroup.add(perchSlot);
  }

  const aviaryRoof = createKonohaConicalRoof(p, 2.52, 2.45, p.blueRoof, {
    withFinial: true,
  });
  aviaryRoof.position.y = 2.86;
  aviaryGroup.add(aviaryRoof);

  // Hero Sentinel Messenger Hawk perched on a carved cedar roof perch bracket spreading its wings for launch!
  const roofPerchPost = createBeveledKonohaDrumMesh(0.065, 0.08, 0.65, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  roofPerchPost.position.set(1.42, 3.05, 1.42);
  aviaryGroup.add(roofPerchPost);

  const roofPerchBar = createBeveledKonohaDrumMesh(0.055, 0.055, 0.62, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  roofPerchBar.rotation.z = Math.PI * 0.5;
  roofPerchBar.rotation.y = 0.68;
  roofPerchBar.position.set(1.42, 3.36, 1.42);
  aviaryGroup.add(roofPerchBar);

  const launchHawk = buildMessengerHawk(1.06, true);
  launchHawk.group.position.set(1.42, 3.38, 1.42);
  launchHawk.group.rotation.y = 0.68;
  aviaryGroup.add(launchHawk.group);
  animatedHawks.push({ ...launchHawk, raised: true, phase: 0.7 });

  stage.add(aviaryGroup);
  addExplode(explodeLayers, aviaryGroup, 1.25);

  // East Courtyard: Roofed Scroll Pigeonhole & Courier Notice Kiosk filled with Rolled Dispatch Scrolls
  const kioskGroup = new THREE.Group();
  kioskGroup.position.set(3.85, 0.56, -0.82);

  for (const px of [-0.95, 0.95]) {
    const kPost = createBeveledKonohaBlockMesh(0.18, 2.35, 0.18, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    kPost.position.set(px, 1.18, 0);
    kioskGroup.add(kPost);
  }
  const boardBack = createBeveledKonohaBlockMesh(1.88, 1.42, 0.14, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  boardBack.position.set(0, 1.48, -0.04);
  kioskGroup.add(boardBack);

  const scrollShelf = createBeveledKonohaBlockMesh(1.94, 0.16, 0.58, p.woodTimber, p, {
    subtleEdges: true,
  });
  scrollShelf.position.set(0, 0.82, 0.12);
  kioskGroup.add(scrollShelf);

  // Colorful rolled shinobi dispatch scrolls stacked in the courier kiosk
  const scrollMats = [scrollTubeRedMat, scrollTubeGoldMat, p.blueRoof, p.greenRoof];
  for (let s = 0; s < 4; s++) {
    const scroll = createBeveledKonohaDrumMesh(0.11, 0.11, 0.52, scrollMats[s], p, {
      radialSegments: 10,
      noEdges: true,
    });
    scroll.rotation.x = Math.PI * 0.5;
    scroll.position.set(-0.54 + s * 0.36, 1.0, 0.12);
    kioskGroup.add(scroll);
  }

  const kioskRoof = createKonohaHipRoof(p, 2.45, 1.25, 0.68, p.blueRoof);
  kioskRoof.position.set(0, 2.32, 0.04);
  kioskGroup.add(kioskRoof);
  stage.add(kioskGroup);

  // Warm courier yard stone lantern, mossy rocks, ferns & Konoha broadleaf tree
  const yardLanternPost = createBeveledKonohaDrumMesh(0.13, 0.17, 0.78, p.stoneLight, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  yardLanternPost.position.set(2.85, 0.88, 1.85);
  stage.add(yardLanternPost);
  const yardLantern = createKonohaLantern(p, 0.85);
  yardLantern.position.set(2.85, 1.38, 1.85);
  stage.add(yardLantern);

  for (const [bx, bz, sc, seed] of [
    [4.95, 0.45, 0.58, 31],
    [4.75, 2.05, 0.48, 43],
  ] as const) {
    const rock = createChiseledRockMesh(p, {
      rx: sc,
      ry: sc * 0.72,
      rz: sc * 0.85,
      mat: p.stoneDark,
      profile: 'boulder',
      seed,
      subtleEdges: true,
    });
    rock.position.set(bx, 0.52, bz);
    stage.add(rock);
  }

  const tree = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 1.65,
    height: 5.4,
    seed: 39,
  });
  tree.position.set(4.15, 0.52, 1.35);
  stage.add(tree);

  const fern = buildAAARainforestFern(0.86, 51);
  fern.position.set(3.25, 0.54, 0.95);
  stage.add(fern);

  // Live animation: perched messenger hawks alertly scanning heads & sentinel hawk gently flapping wings!
  animatedHooks.push((elapsedSec) => {
    for (const h of animatedHawks) {
      h.headPivot.rotation.y = Math.sin(elapsedSec * 1.8 + h.phase) * 0.42;
      h.headPivot.rotation.x = Math.sin(elapsedSec * 2.5 + h.phase) * 0.12;
      if (h.raised) {
        const flap = Math.sin(elapsedSec * 3.6 + h.phase) * 0.28;
        h.leftWing.rotation.z = -0.88 - flap;
        h.rightWing.rotation.z = 0.88 + flap;
      } else {
        const ruffle = Math.max(0, Math.sin(elapsedSec * 1.4 + h.phase)) * 0.12;
        h.leftWing.rotation.z = -ruffle;
        h.rightWing.rotation.z = ruffle;
      }
    }
  });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

/**
 * 34. Camouflaged ANBU Cliffside Recon Bunker (2x1 = 12m x 6m, H 8.6m)
 * Hollowed sandstone cliff crag concealing a reinforced dark-iron and timber ANBU Black Ops
 * field bunker with armored observation slits, concealed rock door, and rooftop signal mast.
 */
function buildAnbuFieldHideout(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Camouflaged_Anbu_Rock_Bunker';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const basePad = createBeveledKonohaBlockMesh(11.4, 0.45, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  basePad.position.y = 0.225;
  root.add(basePad);

  // Twin camouflaged sandstone cliff crags enveloping the armored central bunker
  for (const [cx, rB, rT, h, seed] of [
    [-3.45, 2.25, 1.55, 7.8, 31],
    [3.45, 2.15, 1.45, 7.2, 57],
  ] as const) {
    const crag = createKonohaCliffCrag(p, {
      baseRadius: rB,
      topRadius: rT,
      height: h,
      radialSegs: 12,
      heightSegs: 6,
      seed,
      withGrassCap: true,
    });
    crag.position.set(cx, 0.35, -0.2);
    root.add(crag);
  }

  // Armored Dark-Iron & Stone ANBU Bunker Casemate embedded between the two cliff crags
  const casemate = createBeveledKonohaBlockMesh(5.8, 4.8, 4.1, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevel: 0.06,
  });
  casemate.position.set(0, 2.75, -0.15);
  root.add(casemate);

  const armorVisor = createBeveledKonohaBlockMesh(5.4, 1.15, 0.46, p.pipeIron, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  armorVisor.position.set(0, 3.85, 1.95);
  root.add(armorVisor);

  // Glowing cyan ANBU recon slit windows inside the armored visor
  for (const sx of [-1.45, 0, 1.45]) {
    const slit = createBeveledKonohaBlockMesh(0.95, 0.24, 0.54, CHAKRA_SEAL_CYAN, p, {
      noEdges: true,
    });
    slit.position.set(sx, 3.85, 1.98);
    root.add(slit);
  }

  const bunkerDoor = createKonohaPortal(p, 1.55, 2.35, 0.38, 'Anbu_Vault_Door', {
    withTiledHood: false,
  });
  bunkerDoor.position.set(0, 0.45, 1.92);
  root.add(bunkerDoor);

  // Camouflaged turf roof cap & ANBU rooftop signal mast
  const turfRoof = createBeveledKonohaBlockMesh(5.6, 0.55, 3.9, p.foliageDeep, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  turfRoof.position.set(0, 5.28, -0.15);
  root.add(turfRoof);
  addExplode(explodeLayers, turfRoof, 1.1);

  const signalMast = createBeveledKonohaDrumMesh(0.12, 0.16, 3.1, p.pipeIron, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  signalMast.position.set(0, 6.85, -0.15);
  root.add(signalMast);

  const crossbar = createBeveledKonohaBlockMesh(1.45, 0.14, 0.14, p.pipeIron, p, {
    noEdges: true,
  });
  crossbar.position.set(0, 7.95, -0.15);
  root.add(crossbar);

  // Camouflage pine tree on top of the West crag & perimeter sensor posts
  const cragPine = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 0.85,
    windswept: true,
    seed: 79,
  });
  cragPine.position.set(-3.45, 7.85, -0.2);
  root.add(cragPine);

  for (const sx of [-2.35, 2.35]) {
    const sensorPost = createBeveledKonohaDrumMesh(0.16, 0.2, 1.45, p.pipeIron, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    sensorPost.position.set(sx, 1.15, 1.85);
    root.add(sensorPost);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 35. Rogue-Ninja Bandit Ambush Stockade (2x1 = 12m x 6m, H 9.4m)
 * Open-world enemy camp fortified with sharpened cedar-log palisades, angled timber spikes,
 * elevated archer lookout tower, bronze alarm gong, and looted supply chests.
 */
function buildBanditAmbushStockade(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Rogue_Ninja_Bandit_Stockade';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const yardBase = createBeveledKonohaBlockMesh(11.4, 0.44, 5.5, p.hokageRock, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  yardBase.position.y = 0.22;
  root.add(yardBase);

  // Row of Sharpened Cedar Palisade Logs (with conical points & horizontal tie-rails) & Angled Chevaux-de-Frise Spikes
  const palisadeGroup = new THREE.Group();
  for (let i = -5; i <= 5; i++) {
    if (i === 0 || i === 1) continue; // Gate opening
    const lx = i * 0.92;
    const lh = 3.15 + (Math.abs(i) % 2) * 0.35;
    const log = createBeveledKonohaDrumMesh(0.18, 0.24, lh, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
      bevel: 0.02,
    });
    log.position.set(lx, 0.44 + lh * 0.5, 1.55);
    palisadeGroup.add(log);

    // Sharpened conical palisade stake point on top of each log
    const stakeTip = createBeveledKonohaDrumMesh(0.02, 0.18, 0.52, p.stoneLight, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    stakeTip.position.set(lx, 0.44 + lh + 0.22, 1.55);
    palisadeGroup.add(stakeTip);

    // Outward-angled defense spike at base of palisade
    if (i % 2 !== 0) {
      const spike = createBeveledKonohaDrumMesh(0.03, 0.16, 1.65, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      spike.position.set(lx, 1.15, 2.05);
      spike.rotation.x = 0.72;
      palisadeGroup.add(spike);
    }
  }
  root.add(palisadeGroup);

  // Elevated Timber Bandit Watchtower & Sniper Deck on West side (-X) with Diagonal Cross-Bracing
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-2.85, 0.44, -0.45);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = createBeveledKonohaBlockMesh(0.32, 5.6, 0.32, p.woodTimber, p, {
        subtleEdges: true,
        cornerRadius: 0.04,
        bevel: 0.02,
      });
      leg.position.set(sx * 1.45, 2.8, sz * 1.35);
      towerGroup.add(leg);
    }

    const crossBrace = createBeveledKonohaBlockMesh(0.18, 3.85, 0.18, p.woodTimber, p, {
      noEdges: true,
      skipArchTrim: true,
    });
    crossBrace.position.set(0, 2.25, sx * 1.35);
    crossBrace.rotation.z = sx * 0.65;
    towerGroup.add(crossBrace);
  }

  const sniperDeck = createBeveledKonohaBlockMesh(3.6, 0.36, 3.4, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  sniperDeck.position.y = 4.65;
  towerGroup.add(sniperDeck);

  const parapet = createBeveledKonohaBlockMesh(3.6, 0.95, 0.28, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  parapet.position.set(0, 5.22, 1.56);
  towerGroup.add(parapet);

  const towerRoof = createKonohaHipRoof(p, 4.15, 3.95, 2.05, p.vermilionRoof);
  towerRoof.position.y = 5.55;
  towerGroup.add(towerRoof);
  addExplode(explodeLayers, towerRoof, 1.2);

  root.add(towerGroup);

  // Bronze Alarm Gong Frame & Looted Caravan Treasure Chests on East side (+X)
  const gongGroup = new THREE.Group();
  gongGroup.position.set(3.25, 0.44, -0.55);

  for (const sx of [-0.85, 0.85]) {
    const post = createBeveledKonohaBlockMesh(0.22, 2.85, 0.22, p.woodTimber, p, {
      subtleEdges: true,
    });
    post.position.set(sx, 1.42, 0);
    gongGroup.add(post);
  }
  const gongBeam = createBeveledKonohaBlockMesh(2.15, 0.24, 0.26, p.woodTimber, p, {
    subtleEdges: true,
  });
  gongBeam.position.set(0, 2.75, 0);
  gongGroup.add(gongBeam);

  const gongDisc = createBeveledKonohaDrumMesh(0.68, 0.68, 0.16, palettes.kumo.raikageGold, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  gongDisc.rotation.x = Math.PI * 0.5;
  gongDisc.position.set(0, 1.75, 0);
  gongGroup.add(gongDisc);

  // Hanging strap connecting gongDisc to gongBeam so zero floating mesh!
  const gongStrap = createBeveledKonohaBlockMesh(0.24, 0.65, 0.12, p.pipeIron, p, {
    noEdges: true,
  });
  gongStrap.position.set(0, 2.45, 0);
  gongGroup.add(gongStrap);

  const lootChest = createBeveledKonohaBlockMesh(1.35, 0.92, 0.88, p.vermilionRoof, p, {
    subtleEdges: true,
  });
  lootChest.position.set(-1.35, 0.46, 0.65);
  gongGroup.add(lootChest);

  root.add(gongGroup);

  const stockadeTree = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 0.95,
    windswept: true,
    seed: 51,
  });
  stockadeTree.position.set(4.15, 0.44, -1.25);
  root.add(stockadeTree);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 36. High-Altitude Rope & Plank Bridge (2x1 = 12m x 6m, H 7.8m)
 * Swaying canyon suspension bridge strung between twin stone-and-timber cliffside anchor pylons
 * with catenary hemp main cables, vertical rope hangers, weathered timber deck planks, and wind streamers.
 */
function buildRopeSuspensionBridge(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_High_Altitude_Rope_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Twin cliffside stone-and-timber anchor abutments at X = -4.35 and X = +4.35
  for (const sx of [-1, 1]) {
    const crag = createKonohaCliffCrag(p, {
      baseRadius: 2.15,
      topRadius: 1.75,
      height: 3.4,
      radialSegs: 12,
      heightSegs: 5,
      seed: sx < 0 ? 31 : 67,
      withGrassCap: true,
    });
    crag.position.set(sx * 4.25, 0, 0);
    root.add(crag);

    // Twin timber suspension pylons rising from each abutment
    for (const sz of [-1.15, 1.15]) {
      const pylon = createBeveledKonohaBlockMesh(0.36, 4.4, 0.36, p.woodTimber, p, {
        subtleEdges: true,
      });
      pylon.position.set(sx * 4.15, 3.4 + 2.1, sz);
      root.add(pylon);
    }

    const crosshead = createBeveledKonohaBlockMesh(0.45, 0.38, 2.85, p.woodTimber, p, {
      subtleEdges: true,
    });
    crosshead.position.set(sx * 4.15, 7.45, 0);
    root.add(crosshead);
  }

  // Suspended Plank Walkway Deck & Catenary Handrail Cables spanning X = -4.15 to +4.15
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'Rope_Suspension_Span';

  const runnerDeck = createBeveledKonohaBlockMesh(8.8, 0.24, 2.15, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  runnerDeck.position.set(0, 3.25, 0);
  bridgeGroup.add(runnerDeck);

  // Individual cross-planks & vertical rope hangers along both sides
  for (let i = -4; i <= 4; i++) {
    const px = i * 0.96;
    const sag = (1 - (i / 4) * (i / 4)) * 0.32;
    const plank = createBeveledKonohaBlockMesh(0.68, 0.16, 2.38, p.stoneLight, p, {
      subtleEdges: true,
    });
    plank.position.set(px, 3.42 - sag * 0.35, 0);
    bridgeGroup.add(plank);

    for (const sz of [-1.12, 1.12]) {
      const hangerH = 2.65 - sag;
      const hanger = createBeveledKonohaDrumMesh(0.045, 0.045, hangerH, palettes.kumo.raikageGold, p, {
        radialSegments: 8,
        noEdges: true,
      });
      hanger.position.set(px, 3.35 + hangerH * 0.5, sz);
      bridgeGroup.add(hanger);
    }
  }

  // Main upper suspension cables linking the West and East pylons
  for (const sz of [-1.12, 1.12]) {
    const mainCable = createBeveledKonohaDrumMesh(0.075, 0.075, 8.6, palettes.kumo.raikageGold, p, {
      radialSegments: 10,
      noEdges: true,
    });
    mainCable.rotation.z = Math.PI * 0.5;
    mainCable.position.set(0, 5.85, sz);
    bridgeGroup.add(mainCable);
  }

  root.add(bridgeGroup);
  addExplode(explodeLayers, bridgeGroup, 1.2);

  // Cliffside pine tree rooted on the West abutment
  const bridgePine = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 0.85,
    windswept: true,
    seed: 37,
  });
  bridgePine.position.set(-4.35, 3.35, -1.25);
  root.add(bridgePine);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 37. Wilderness Kunai Target & Training Posts (1x1 = 6m x 6m, H 5.4m)
 * Roadside shinobi training clearing featuring three rope-bound cedar striking posts (makiwara)
 * with painted bullseye targets, a pivoting wooden sparring dummy, and a weapon rack.
 */
function buildKunaiTargetTrainingClearing(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Wilderness_Training_Target_Post';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const clearingBase = createBeveledKonohaDrumMesh(2.65, 2.82, 0.38, p.hokageRock, p, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.04,
  });
  clearingBase.position.y = 0.19;
  root.add(clearingBase);

  // 3 Rope-Wrapped Cedar Kunai Target Posts (Makiwara) with Bullseye Targets
  const postConfigs: Array<[number, number, number]> = [
    [-1.35, -0.85, 3.2],
    [0.0, -1.15, 3.65],
    [1.35, -0.85, 3.0],
  ];

  for (const [px, pz, ph] of postConfigs) {
    const postGroup = new THREE.Group();
    postGroup.position.set(px, 0.36, pz);

    const log = createBeveledKonohaDrumMesh(0.28, 0.32, ph, p.woodTimber, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    log.position.y = ph * 0.5;
    postGroup.add(log);

    const ropeWrap = createBeveledKonohaDrumMesh(0.32, 0.32, 0.85, palettes.kumo.raikageGold, p, {
      radialSegments: 12,
      noEdges: true,
    });
    ropeWrap.position.y = ph * 0.45;
    postGroup.add(ropeWrap);

    // Bullseye target disc mounted on front of post
    const targetOuter = createBeveledKonohaDrumMesh(0.42, 0.42, 0.12, p.plasterWall, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    targetOuter.rotation.x = Math.PI * 0.5;
    targetOuter.position.set(0, ph * 0.72, 0.32);
    postGroup.add(targetOuter);

    const targetBull = createBeveledKonohaDrumMesh(0.2, 0.2, 0.16, p.vermilionRoof, p, {
      radialSegments: 12,
      noEdges: true,
    });
    targetBull.rotation.x = Math.PI * 0.5;
    targetBull.position.set(0, ph * 0.72, 0.34);
    postGroup.add(targetBull);

    root.add(postGroup);
    addExplode(explodeLayers, postGroup, 0.7);
  }

  // Pivoting Wooden Taijutsu Sparring Dummy on +X foreground
  const dummyGroup = new THREE.Group();
  dummyGroup.position.set(1.25, 0.36, 1.15);

  const trunk = createBeveledKonohaDrumMesh(0.24, 0.28, 2.35, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  trunk.position.y = 1.18;
  dummyGroup.add(trunk);

  const crossArms = createBeveledKonohaBlockMesh(1.35, 0.16, 0.16, p.stoneLight, p, {
    subtleEdges: true,
  });
  crossArms.position.set(0, 1.65, 0);
  dummyGroup.add(crossArms);

  const strikeArm = createBeveledKonohaBlockMesh(0.16, 0.16, 0.95, p.stoneLight, p, {
    subtleEdges: true,
  });
  strikeArm.position.set(0, 1.25, 0.35);
  dummyGroup.add(strikeArm);

  root.add(dummyGroup);

  // Trailside Pine & Shrub on -X foreground
  const pine = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 0.9,
    windswept: true,
    seed: 49,
  });
  pine.position.set(-1.45, 0.36, 1.15);
  root.add(pine);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 38. Wayside Jizō Statues & Milepost Shrine (1x1 = 6m x 6m, H 5.6m)
 * Traditional country-roadside traveler shrine housing three carved stone Jizō guardian statues
 * wearing red bibs under a mossy timber shelter roof, paired with an engraved distance milepost and stone lantern.
 */
function buildWaysideJizoShrinePack(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Wayside_Jizo_Statues_Milepost';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const mossyBase = createBeveledKonohaDrumMesh(2.6, 2.78, 0.38, p.foliageDeep, p, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.04,
  });
  mossyBase.position.y = 0.19;
  root.add(mossyBase);

  // Moss-Roofed Wayside Jizō Shelter Pavilion & 3 Red-Bibbed Stone Jizō Statues
  const shrineGroup = new THREE.Group();
  shrineGroup.name = 'Wayside_Jizo_Shelter';
  shrineGroup.position.set(-0.45, 0.36, -0.25);

  const dais = createBeveledKonohaBlockMesh(3.2, 0.42, 1.65, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.03,
  });
  dais.position.y = 0.21;
  shrineGroup.add(dais);

  for (const sx of [-1.35, 1.35]) {
    for (const sz of [-0.58, 0.58]) {
      const post = createBeveledKonohaBlockMesh(0.18, 2.35, 0.18, p.woodTimber, p, {
        subtleEdges: true,
      });
      post.position.set(sx, 1.35, sz);
      shrineGroup.add(post);
    }
    // Side tie-beam & diagonal knee brace under the shelter eaves
    const sideBeam = createBeveledKonohaBlockMesh(0.14, 0.16, 1.28, p.woodTimber, p, {
      noEdges: true,
    });
    sideBeam.position.set(sx, 2.32, 0);
    shrineGroup.add(sideBeam);
  }
  for (const sz of [-0.58, 0.58]) {
    const headerBeam = createBeveledKonohaBlockMesh(2.92, 0.16, 0.14, p.woodTimber, p, {
      noEdges: true,
    });
    headerBeam.position.set(0, 2.34, sz);
    shrineGroup.add(headerBeam);
  }

  const roof = createKonohaHipRoof(p, 3.65, 2.15, 1.25, p.greenRoof);
  roof.position.y = 2.45;
  shrineGroup.add(roof);
  addExplode(explodeLayers, roof, 0.9);

  // Sculpted LatheGeometry robed Jizō monk body profile (flared robe hem -> cinched waist -> rounded shoulders -> neck)
  const jizoRobePts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.29, 0.02),
    new THREE.Vector2(0.27, 0.22),
    new THREE.Vector2(0.22, 0.48),
    new THREE.Vector2(0.25, 0.68),
    new THREE.Vector2(0.23, 0.82),
    new THREE.Vector2(0.13, 0.92),
    new THREE.Vector2(0.01, 0.94),
  ];
  const jizoRobeGeo = new THREE.LatheGeometry(jizoRobePts, 16);

  // Pointed arched boat-halo (Funagata Kōhai) behind each Jizō Bosatsu statue
  const haloShape = new THREE.Shape();
  haloShape.moveTo(0, 0.52);
  haloShape.quadraticCurveTo(0.38, 0.28, 0.34, -0.32);
  haloShape.lineTo(-0.34, -0.32);
  haloShape.quadraticCurveTo(-0.38, 0.28, 0, 0.52);
  const haloGeo = new THREE.ExtrudeGeometry(haloShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });

  // Scalloped draped front red votive bib (Yodarekake) hanging cleanly down the chest front
  const bibShape = new THREE.Shape();
  bibShape.moveTo(-0.18, 0.0);
  bibShape.lineTo(0.18, 0.0);
  bibShape.quadraticCurveTo(0.24, -0.22, 0.0, -0.36);
  bibShape.quadraticCurveTo(-0.24, -0.22, -0.18, 0.0);
  const bibGeo = new THREE.ExtrudeGeometry(bibShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });

  // 3 Sculpted Stone Jizō Bosatsu Statues with Lotus Pedestals, Praying Hands, Red Bibs & Knitted Red Caps
  for (const [idx, jx] of [-0.92, 0, 0.92].entries()) {
    const jizo = new THREE.Group();
    jizo.position.set(jx, 0.42, -0.05);
    const scaleY = idx === 1 ? 1.06 : 0.96;
    jizo.scale.set(1, scaleY, 1);

    // 8-petal carved stone lotus pedestal (Rengeza)
    const lotusCore = createBeveledKonohaDrumMesh(0.28, 0.34, 0.18, p.stoneDark, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    lotusCore.position.y = 0.09;
    jizo.add(lotusCore);

    for (let pt = 0; pt < 8; pt++) {
      const a = (pt / 8) * Math.PI * 2;
      const petal = makeKonohaMesh(
        new THREE.SphereGeometry(0.11, 8, 6),
        p.stoneLight,
        p,
        { noEdges: true },
      );
      petal.scale.set(0.95, 0.65, 1.25);
      petal.position.set(Math.cos(a) * 0.25, 0.14, Math.sin(a) * 0.25);
      petal.rotation.y = -a;
      jizo.add(petal);
    }

    // Contoured LatheGeometry robed monk body
    const robeBody = makeKonohaMesh(jizoRobeGeo, p.stoneLight, p, { noEdges: true });
    robeBody.position.y = 0.16;
    jizo.add(robeBody);

    // Sculpted draped sleeves & folded praying hands (Gasshō) pressed gently at the chest
    for (const sx of [-1, 1]) {
      const sleeve = makeKonohaMesh(
        new THREE.SphereGeometry(0.12, 10, 8),
        p.stoneLight,
        p,
        { noEdges: true },
      );
      sleeve.scale.set(0.85, 1.45, 1.05);
      sleeve.position.set(sx * 0.18, 0.72, 0.11);
      sleeve.rotation.z = sx * 0.42;
      jizo.add(sleeve);
    }
    const prayingHands = createBeveledKonohaBlockMesh(0.11, 0.16, 0.12, p.stoneLight, p, {
      noEdges: true,
      cornerRadius: 0.04,
    });
    prayingHands.position.set(0, 0.78, 0.24);
    jizo.add(prayingHands);

    // Draped red votive bib (Yodarekake) with collar cord — NOT a thick rubber-band drum!
    const collarCord = makeKonohaMesh(
      new THREE.TorusGeometry(0.155, 0.024, 6, 14),
      p.vermilionRoof,
      p,
      { noEdges: true },
    );
    collarCord.rotation.x = Math.PI * 0.5;
    collarCord.position.set(0, 1.05, 0.0);
    jizo.add(collarCord);

    const bibFront = makeKonohaMesh(bibGeo, p.vermilionRoof, p, { noEdges: true });
    bibFront.position.set(0, 1.04, 0.18);
    bibFront.rotation.x = -0.26;
    jizo.add(bibFront);

    // Serene carved stone head with brow, nose ridge & elongated Buddhist earlobes
    const head = makeKonohaMesh(
      new THREE.SphereGeometry(0.19, 14, 12),
      p.stoneLight,
      p,
      { noEdges: true },
    );
    head.scale.set(0.95, 1.08, 0.96);
    head.position.set(0, 1.24, 0.01);
    jizo.add(head);

    const nose = createBeveledKonohaBlockMesh(0.04, 0.075, 0.05, p.stoneLight, p, {
      noEdges: true,
      cornerRadius: 0.015,
    });
    nose.position.set(0, 1.22, 0.19);
    jizo.add(nose);

    for (const sx of [-1, 1]) {
      const ear = makeKonohaMesh(
        new THREE.SphereGeometry(0.048, 8, 6),
        p.stoneLight,
        p,
        { noEdges: true },
      );
      ear.scale.set(0.55, 1.45, 0.75);
      ear.position.set(sx * 0.18, 1.22, 0.0);
      jizo.add(ear);
    }

    // Traditional knitted red conical Jizō cap (Bōshi) resting gently atop the stone head
    const capRim = makeKonohaMesh(
      new THREE.TorusGeometry(0.168, 0.036, 8, 16),
      p.vermilionRoof,
      p,
      { noEdges: true },
    );
    capRim.rotation.x = Math.PI * 0.5 - 0.18;
    capRim.position.set(0, 1.33, -0.02);
    jizo.add(capRim);

    const capDome = makeKonohaMesh(
      new THREE.ConeGeometry(0.175, 0.24, 12),
      p.vermilionRoof,
      p,
      { noEdges: true },
    );
    capDome.position.set(0, 1.44, -0.04);
    capDome.rotation.x = -0.18;
    jizo.add(capDome);

    // Carved boat-shaped stone halo (Funagata Kōhai) behind the Jizō statue
    const halo = makeKonohaMesh(haloGeo, p.stoneDark, p, { subtleEdges: true });
    halo.position.set(0, 1.02, -0.22);
    jizo.add(halo);

    // Tiny carved stone water/incense offering bowl in front of each statue
    const offeringCup = createBeveledKonohaDrumMesh(0.095, 0.07, 0.11, p.stoneDark, p, {
      radialSegments: 10,
      noEdges: true,
    });
    offeringCup.position.set(0, 0.055, 0.52);
    jizo.add(offeringCup);

    shrineGroup.add(jizo);
  }
  root.add(shrineGroup);

  // Carved Stone Ichirizuka Distance Milepost Obelisk with engraved kanji stripes & Standing Stone Tōrō Lantern
  const milepostBase = createBeveledKonohaBlockMesh(0.84, 0.42, 0.84, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  milepostBase.position.set(1.65, 0.55, 0.65);
  root.add(milepostBase);

  const milepost = createBeveledKonohaBlockMesh(0.56, 2.45, 0.56, p.stoneLight, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  milepost.position.set(1.65, 1.85, 0.65);
  root.add(milepost);

  for (const ky of [2.35, 1.95, 1.55]) {
    const kanji = createBeveledKonohaBlockMesh(0.24, 0.14, 0.04, p.stoneDark, p, {
      noEdges: true,
    });
    kanji.position.set(1.65, ky, 0.94);
    root.add(kanji);
  }

  const mileCap = createKonohaConicalRoof(p, 0.48, 0.56, p.stoneDark, {
    withFinial: true,
    radialSegments: 16,
  });
  mileCap.position.set(1.65, 3.02, 0.65);
  root.add(mileCap);

  // Standing mossy carved stone wayside lantern (Tōrō) flanking the left front corner
  const lanternPost = createBeveledKonohaDrumMesh(0.14, 0.22, 1.25, p.stoneDark, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  lanternPost.position.set(-1.72, 0.92, 1.15);
  root.add(lanternPost);
  const stoneLantern = createKonohaLantern(p, 0.86);
  stoneLantern.position.set(-1.72, 1.78, 1.15);
  root.add(stoneLantern);

  // Blooming Sakura / Camellia tree behind the Jizō shrine
  const tree = buildAAABroadleafTree({
    species: 'sakura',
    radius: 1.45,
    height: 4.8,
    seed: 63,
  });
  tree.position.set(1.35, 0.36, -1.15);
  root.add(tree);

  const grass = buildAAAGrassCluster(1.15, 'konohaGreen', 19);
  grass.position.set(-1.35, 0.36, 1.35);
  root.add(grass);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

export function buildShinobiWildsExpansionPiece(
  pieceId: WildsPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'wildsJinchurikiSealAltar':
      return buildJinchurikiSealAltar(palettes);
    case 'wildsHotSpringGrottoOnset':
      return buildHotSpringGrottoOnset(palettes);
    case 'wildsCanyonZiplineTower':
      return buildCanyonZiplineTower(palettes);
    case 'wildsBambooThicketRavine':
      return buildBambooThicketRavine(palettes);
    case 'wildsSunkenRuinsBattlefield':
      return buildSunkenRuinsBattlefield(palettes);
    case 'wildsHerbalistApothecaryHut':
      return buildHerbalistApothecaryHut(palettes);
    case 'wildsFerrymanPierBoathouse':
      return buildFerrymanPierBoathouse(palettes);
    case 'wildsBlacksmithForgeOutpost':
      return buildBlacksmithForgeOutpost(palettes);
    case 'wildsScrollCourierRelayStation':
      return buildScrollCourierRelayStation(palettes);
    case 'wildsAnbuFieldHideout':
      return buildAnbuFieldHideout(palettes);
    case 'wildsBanditAmbushStockade':
      return buildBanditAmbushStockade(palettes);
    case 'wildsRopeSuspensionBridge':
      return buildRopeSuspensionBridge(palettes);
    case 'wildsKunaiTargetTrainingClearing':
      return buildKunaiTargetTrainingClearing(palettes);
    case 'wildsWaysideJizoShrinePack':
      return buildWaysideJizoShrinePack(palettes);
    default:
      return null;
  }
}
