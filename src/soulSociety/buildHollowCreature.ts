import * as THREE from 'three';
import {
  getBoneToneSpec,
  getEyeColorSpec,
  getSkinPaletteSpec,
  HollowBackFeatureId,
  HollowDNA,
  HollowHolePositionId,
  HollowHornStyleId,
  HollowMaskMarkingId,
  HollowMaskStyleId,
  HollowTailStyleId,
  HollowWeaponLimbId,
} from './hollowDNA';
import {
  enhanceWithAnimeCreatureShader,
  enhanceWithHollowEyeShader,
  enhanceWithHollowVoidPortalShader,
  SoulSocietyMaterialPalette,
} from './mangaMaterials';
import {
  createCurvedOralCavityGeometry,
  createFlutedHornGeometry,
  createHollowMaskFaceTexture,
  createScapularSocketGeometry,
  createSculptedArachnidCarapacePlateGeometry,
  createSculptedArmorPlateGeometry,
  createSculptedBackCarapaceGeometry,
  createSculptedBoneGorgetGeometry,
  createSculptedBoneGuardGeometry,
  createSculptedBonePauldronGeometry,
  createSculptedBreastplateHalfGeometry,
  createSculptedChitinSegmentGeometry,
  createSculptedClawGeometry,
  createSculptedCraniumFleshGeometry,
  createSculptedDeltoidGeometry,
  createSculptedHollowEyeballGeometry,
  createSculptedHollowEyeSocketGeometry,
  createSculptedHollowHoleRimGeometry,
  createSculptedHollowVoidApertureGeometry,
  createSculptedJointGeometry,
  createSculptedJointSleeveGeometry,
  createSculptedLimbGeometry,
  createSculptedLoftGeometry,
  createSculptedMandibleGeometry,
  createSculptedPalmGeometry,
  createSculptedPelvisGeometry,
  createSculptedSerpentCoilGeometry,
  createSculptedSkullGeometry,
  createSculptedTatteredCapeGeometry,
  createSculptedToothGeometry,
  createSculptedTorsoGeometry,
  createSculptedUnderBustCupGeometry,
  createSculptedWaistBeltGeometry,
  createSculptedWaistTassetGeometry,
  createSculptedWeaponBladeGeometry,
  getHollowProceduralTextures,
  sampleTorsoSpineMetrics,
  SculptedLimbKind,
  SculptRingSample,
} from './hollowSculpting';
import {
  createHollowBiteAnimationClips,
  HollowJawRig,
} from './hollowJawRig';
import {
  ArticulatedArmChain,
  ArticulatedLegChain,
  ArticulatedTailChain,
  ArticulatedWingChain,
  createHollowBodyAnimationClips,
  HollowBodyRig,
  sampleHollowBodyTracks,
} from './hollowBodyRig';

export interface BuiltHollowCreature {
  root: THREE.Group;
  dna: HollowDNA;
  heightMeters: number;
  widthMeters: number;
  depthMeters: number;
  maskCenter: THREE.Vector3;
  jawRig: HollowJawRig;
  bodyRig: HollowBodyRig;
  animations: THREE.AnimationClip[];
  dispose: () => void;
}

interface HollowCreatureMaterials {
  skin: THREE.MeshStandardMaterial;
  skinSculpted: THREE.MeshStandardMaterial;
  skinDark: THREE.MeshStandardMaterial;
  skinDarkSculpted: THREE.MeshStandardMaterial;
  carapace: THREE.MeshStandardMaterial;
  carapaceSculpted: THREE.MeshStandardMaterial;
  shroudCloth: THREE.MeshStandardMaterial;
  wingMembrane: THREE.MeshStandardMaterial;
  bone: THREE.MeshStandardMaterial;
  boneSculpted: THREE.MeshStandardMaterial;
  maskFaceSculpted: THREE.MeshStandardMaterial;
  boneShade: THREE.MeshStandardMaterial;
  boneShadeSculpted: THREE.MeshStandardMaterial;
  marking: THREE.MeshStandardMaterial;
  abyss: THREE.MeshStandardMaterial;
  hollowVoid: THREE.MeshStandardMaterial;
  hollowEye: THREE.MeshStandardMaterial;
  eyeGlow: THREE.MeshStandardMaterial;
  eyeCatchlight: THREE.MeshBasicMaterial;
  crystal: THREE.MeshStandardMaterial;
  inkHull: THREE.MeshBasicMaterial;
  inkLine: THREE.LineBasicMaterial;
  inkLineSubtle: THREE.LineBasicMaterial;
  ownedMaterials: THREE.Material[];
}

function createHollowMaterials(
  dna: HollowDNA,
  palette: SoulSocietyMaterialPalette,
): HollowCreatureMaterials {
  const skinSpec = getSkinPaletteSpec(dna.skinPalette);
  const boneSpec = getBoneToneSpec(dna.boneTone);
  const eyeSpec = getEyeColorSpec(dna.eyeColor);
  const tex = getHollowProceduralTextures();

  // Organic flesh/skin: crisp anime anatomical shading, visible sinew normal relief, ZERO crosshatch in Color mode
  const makeSkinMat = (name: string, color: number, roughness: number, metalness: number, vc: boolean) =>
    enhanceWithAnimeCreatureShader(
      new THREE.MeshStandardMaterial({
        name,
        color,
        ...(tex.skinMap ? { map: tex.skinMap } : {}),
        ...(tex.skinNormal ? { normalMap: tex.skinNormal, normalScale: new THREE.Vector2(0.46, 0.46) } : {}),
        ...(tex.skinRough ? { roughnessMap: tex.skinRough } : {}),
        roughness,
        metalness,
        vertexColors: vc,
      }),
      palette.uniforms,
      { allowMonochrome: true, kind: 'skin' },
    );

  const skin = makeSkinMat(`Hollow_Skin_${dna.skinPalette}`, skinSpec.skinPrimary, 0.80, 0.05, false);
  const skinSculpted = makeSkinMat(`Hollow_SkinSculpt_${dna.skinPalette}`, skinSpec.skinPrimary, 0.80, 0.05, true);
  const skinDark = makeSkinMat(`Hollow_SkinDark_${dna.skinPalette}`, skinSpec.skinSecondary, 0.84, 0.06, false);
  const skinDarkSculpted = makeSkinMat(
    `Hollow_SkinDarkSculpt_${dna.skinPalette}`,
    skinSpec.skinSecondary,
    0.84,
    0.06,
    true,
  );

  // Hardened obsidian keratin / chitin armor & claws: sleek satin-gloss mineral sheen with crisp edge wear
  const makeCarapaceMat = (name: string, vc: boolean) =>
    enhanceWithAnimeCreatureShader(
      new THREE.MeshStandardMaterial({
        name,
        color: skinSpec.carapace,
        ...(tex.carapaceMap ? { map: tex.carapaceMap } : {}),
        ...(tex.carapaceNormal
          ? { normalMap: tex.carapaceNormal, normalScale: new THREE.Vector2(0.56, 0.56) }
          : {}),
        ...(tex.carapaceRough ? { roughnessMap: tex.carapaceRough } : {}),
        roughness: 0.42,
        metalness: 0.26,
        vertexColors: vc,
      }),
      palette.uniforms,
      { allowMonochrome: true, kind: 'chitin' },
    );

  const carapace = makeCarapaceMat(`Hollow_Carapace_${dna.skinPalette}`, false);
  const carapaceSculpted = makeCarapaceMat(`Hollow_CarapaceSculpt_${dna.skinPalette}`, true);

  // Matte woven tattered shadow-cloth for draped wraith mantles & shoulder cowls (ZERO glossy beetle stripes!)
  const shroudCloth = enhanceWithAnimeCreatureShader(
    new THREE.MeshStandardMaterial({
      name: `Hollow_ShroudCloth_${dna.skinPalette}`,
      color: new THREE.Color(skinSpec.skinSecondary).multiplyScalar(0.46),
      ...(tex.clothMap ? { map: tex.clothMap } : {}),
      ...(tex.clothNormal ? { normalMap: tex.clothNormal, normalScale: new THREE.Vector2(0.68, 0.68) } : {}),
      ...(tex.clothRough ? { roughnessMap: tex.clothRough } : {}),
      roughness: 0.94,
      metalness: 0.0,
      vertexColors: true,
    }),
    palette.uniforms,
    { allowMonochrome: true, kind: 'membrane', rimStrength: 0.24, celBlend: 0.72 },
  );

  // Leathery veined wing membrane with baked vertex AO depth along wing bones & body flanks
  const wingMembrane = enhanceWithAnimeCreatureShader(
    new THREE.MeshStandardMaterial({
      name: `Hollow_WingMembrane_${dna.skinPalette}`,
      color: new THREE.Color(skinSpec.carapace).multiplyScalar(0.88),
      ...(tex.wingMap ? { map: tex.wingMap } : {}),
      ...(tex.wingNormal ? { normalMap: tex.wingNormal, normalScale: new THREE.Vector2(0.56, 0.56) } : {}),
      ...(tex.wingRough ? { roughnessMap: tex.wingRough } : {}),
      roughness: 0.76,
      metalness: 0.05,
      vertexColors: true,
      side: THREE.DoubleSide,
    }),
    palette.uniforms,
    { allowMonochrome: true, kind: 'membrane' },
  );

  // Sleek carved Bleach anime ivory bone: weathered mineral patina, lamellar grain & hairline armor micro-fractures
  const makeBoneMat = (name: string, color: number, roughness: number, vc: boolean) =>
    enhanceWithAnimeCreatureShader(
      new THREE.MeshStandardMaterial({
        name,
        color,
        ...(tex.boneMap ? { map: tex.boneMap } : {}),
        ...(tex.boneNormal ? { normalMap: tex.boneNormal, normalScale: new THREE.Vector2(0.42, 0.42) } : {}),
        ...(tex.boneRough ? { roughnessMap: tex.boneRough } : {}),
        roughness,
        metalness: 0.06,
        vertexColors: vc,
      }),
      palette.uniforms,
      { allowMonochrome: true, kind: 'bone' },
    );

  const bone = makeBoneMat(`Hollow_MaskBone_${dna.boneTone}`, boneSpec.boneColor, 0.58, false);
  const boneSculpted = makeBoneMat(`Hollow_MaskBoneSculpt_${dna.boneTone}`, boneSpec.boneColor, 0.58, true);
  const maskFaceTex = createHollowMaskFaceTexture(dna.maskMarking, boneSpec.boneColor, skinSpec.markingColor);
  const maskFaceSculpted = enhanceWithAnimeCreatureShader(
    new THREE.MeshStandardMaterial({
      name: `Hollow_MaskFace_${dna.boneTone}_${dna.maskMarking}`,
      color: maskFaceTex ? 0xffffff : boneSpec.boneColor,
      ...(maskFaceTex ? { map: maskFaceTex } : tex.boneMap ? { map: tex.boneMap } : {}),
      ...(tex.boneNormal ? { normalMap: tex.boneNormal, normalScale: new THREE.Vector2(0.26, 0.26) } : {}),
      ...(tex.boneRough ? { roughnessMap: tex.boneRough } : {}),
      roughness: 0.56,
      metalness: 0.05,
      vertexColors: true,
    }),
    palette.uniforms,
    { allowMonochrome: true, kind: 'bone' },
  );
  const boneShade = makeBoneMat(`Hollow_BoneShade_${dna.boneTone}`, boneSpec.boneShade, 0.72, false);
  const boneShadeSculpted = makeBoneMat(
    `Hollow_BoneShadeSculpt_${dna.boneTone}`,
    boneSpec.boneShade,
    0.72,
    true,
  );

  const marking = enhanceWithAnimeCreatureShader(
    new THREE.MeshStandardMaterial({
      name: `Hollow_MaskMarking_${dna.skinPalette}`,
      color: skinSpec.markingColor,
      roughness: 0.56,
      metalness: 0.05,
    }),
    palette.uniforms,
    { allowMonochrome: false, kind: 'accent', rimStrength: 0.16 },
  );

  const abyss = new THREE.MeshStandardMaterial({
    name: 'Hollow_AbyssVoid',
    color: 0x05060b,
    roughness: 0.96,
    metalness: 0.0,
  });

  const hollowVoid = enhanceWithHollowVoidPortalShader(
    new THREE.MeshStandardMaterial({
      name: `Hollow_VoidPortal_${dna.skinPalette}`,
      color: 0x05060b,
      roughness: 0.96,
      metalness: 0.0,
    }),
    palette.uniforms,
    {
      skinVoidColor: skinSpec.skinSecondary,
      voidAccentColor: eyeSpec.emissive,
      tunnelDepth: 2.35,
    },
  );

  const hollowEye = enhanceWithHollowEyeShader(
    new THREE.MeshStandardMaterial({
      name: `Hollow_EyeCornea_${dna.eyeColor}`,
      color: eyeSpec.hex,
      emissive: new THREE.Color(eyeSpec.emissive),
      emissiveIntensity: 1.5,
      roughness: 0.08,
      metalness: 0.06,
    }),
    palette.uniforms,
    {
      eyeColor: eyeSpec.hex,
      eyeEmissive: eyeSpec.emissive,
    },
  );

  const eyeGlow = new THREE.MeshStandardMaterial({
    name: `Hollow_EyeGlow_${dna.eyeColor}`,
    color: eyeSpec.hex,
    emissive: new THREE.Color(eyeSpec.emissive),
    emissiveIntensity: 2.6,
    roughness: 0.12,
    metalness: 0.05,
  });

  const eyeCatchlight = new THREE.MeshBasicMaterial({
    name: 'Hollow_EyeCatchlight',
    color: 0xffffff,
  });

  const crystal = enhanceWithAnimeCreatureShader(
    new THREE.MeshStandardMaterial({
      name: 'Hollow_ReishiQuartz',
      color: 0x5be0eb,
      emissive: new THREE.Color(0x1bb3c8),
      emissiveIntensity: 0.52,
      roughness: 0.18,
      metalness: 0.24,
    }),
    palette.uniforms,
    { allowMonochrome: false, kind: 'chitin', rimStrength: 0.42 },
  );

  const inkHull = new THREE.MeshBasicMaterial({
    color: 0x070a12,
    side: THREE.BackSide,
  });

  return {
    skin,
    skinSculpted,
    skinDark,
    skinDarkSculpted,
    carapace,
    carapaceSculpted,
    shroudCloth,
    wingMembrane,
    bone,
    boneSculpted,
    maskFaceSculpted,
    boneShade,
    boneShadeSculpted,
    marking,
    abyss,
    hollowVoid,
    hollowEye,
    eyeGlow,
    eyeCatchlight,
    crystal,
    inkHull,
    inkLine: palette.inkLine,
    inkLineSubtle: palette.inkLineSubtle,
    ownedMaterials: [
      skin,
      skinSculpted,
      skinDark,
      skinDarkSculpted,
      carapace,
      carapaceSculpted,
      shroudCloth,
      wingMembrane,
      bone,
      boneSculpted,
      maskFaceSculpted,
      boneShade,
      boneShadeSculpted,
      marking,
      abyss,
      hollowVoid,
      hollowEye,
      eyeGlow,
      eyeCatchlight,
      crystal,
      inkHull,
    ],
  };
}

/**
 * Computes a welded, scale-compensated normal-extruded anime ink hull geometry.
 */
function createNormalHullGeometry(
  sourceGeo: THREE.BufferGeometry,
  offset: number,
  meshScale?: [number, number, number],
  taperEnds = false,
): THREE.BufferGeometry {
  const hullGeo = sourceGeo.clone();
  const srcUv = taperEnds ? sourceGeo.getAttribute('uv') : undefined;
  hullGeo.deleteAttribute('uv');
  hullGeo.deleteAttribute('color');
  if (!hullGeo.getAttribute('normal')) {
    hullGeo.computeVertexNormals();
  }
  const pos = hullGeo.getAttribute('position');
  const norm = hullGeo.getAttribute('normal');
  if (!pos || !norm) return hullGeo;

  const sx = Math.max(0.08, Math.abs(meshScale?.[0] ?? 1));
  const sy = Math.max(0.08, Math.abs(meshScale?.[1] ?? 1));
  const sz = Math.max(0.08, Math.abs(meshScale?.[2] ?? 1));

  const acc = new Map<string, [number, number, number]>();
  const keys: string[] = new Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 450)},${Math.round(pos.getY(i) * 450)},${Math.round(pos.getZ(i) * 450)}`;
    keys[i] = key;
    const entry = acc.get(key);
    const nx = norm.getX(i);
    const ny = norm.getY(i);
    const nz = norm.getZ(i);
    if (entry) {
      entry[0] += nx;
      entry[1] += ny;
      entry[2] += nz;
    } else {
      acc.set(key, [nx, ny, nz]);
    }
  }

  for (let i = 0; i < pos.count; i++) {
    const avg = acc.get(keys[i])!;
    const wx = avg[0] / sx;
    const wy = avg[1] / sy;
    const wz = avg[2] / sz;
    const wLen = Math.hypot(wx, wy, wz);
    if (wLen > 1e-5) {
      let localOffset = offset;
      if (srcUv) {
        const v = srcUv.getY(i);
        const endDist = Math.min(v, 1 - v);
        // Smoothly attenuate ink-hull inflation at limb/pelvis end-caps so joints never show black cut-rings!
        localOffset *= THREE.MathUtils.lerp(0.12, 1.0, THREE.MathUtils.smoothstep(endDist, 0.0, 0.14));
      }
      const invW = localOffset / wLen;
      pos.setXYZ(
        i,
        pos.getX(i) + (wx * invW) / sx,
        pos.getY(i) + (wy * invW) / sy,
        pos.getZ(i) + (wz * invW) / sz,
      );
    }
  }
  pos.needsUpdate = true;
  return hullGeo;
}

function addHollowMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  mats: HollowCreatureMaterials,
  options: {
    pos?: [number, number, number];
    rot?: [number, number, number];
    scale?: [number, number, number];
    outline?: 'hull' | 'crease' | 'none';
    hullOffset?: number;
    taperHullEnds?: boolean;
    creaseThreshold?: number;
    name?: string;
  } = {},
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  if (options.name) mesh.name = options.name;
  if (options.pos) mesh.position.set(...options.pos);
  if (options.rot) mesh.rotation.set(...options.rot);
  if (options.scale) mesh.scale.set(...options.scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const outlineMode = options.outline ?? 'hull';
  if (outlineMode === 'hull') {
    const offset = options.hullOffset ?? 0.017;
    const hullGeo = createNormalHullGeometry(geo, offset, options.scale, options.taperHullEnds ?? false);
    const hull = new THREE.Mesh(hullGeo, mats.inkHull);
    hull.userData.isInkOutline = true;
    hull.castShadow = false;
    hull.receiveShadow = false;
    mesh.add(hull);
  } else if (outlineMode === 'crease') {
    const edges = new THREE.EdgesGeometry(geo, options.creaseThreshold ?? 44);
    const line = new THREE.LineSegments(edges, mats.inkLine);
    line.userData.isInkOutline = true;
    mesh.add(line);
  }

  parent.add(mesh);
  return mesh;
}

function addSculptedLimb(
  parent: THREE.Object3D,
  from: THREE.Vector3,
  to: THREE.Vector3,
  rFrom: number,
  rTo: number,
  kind: SculptedLimbKind,
  mat: THREE.Material,
  mats: HollowCreatureMaterials,
  options: {
    bendDir?: THREE.Vector3;
    bendAmount?: number;
    hullOffset?: number;
    outline?: 'hull' | 'none';
    radialSegments?: number;
    taperHullEnds?: boolean;
  } = {},
): THREE.Mesh {
  const geo = createSculptedLimbGeometry(
    from,
    to,
    rFrom,
    rTo,
    kind,
    options.bendDir,
    options.bendAmount ?? 0.042,
    options.radialSegments ?? 18,
    13,
  );
  return addHollowMesh(parent, geo, mat, mats, {
    outline: options.outline ?? 'hull',
    hullOffset: options.hullOffset ?? Math.min(0.016, Math.max(0.008, (rFrom + rTo) * 0.038)),
    taperHullEnds: options.taperHullEnds ?? true,
  });
}

function addChitinSegment(
  parent: THREE.Object3D,
  from: THREE.Vector3,
  to: THREE.Vector3,
  rFrom: number,
  rTo: number,
  mat: THREE.Material,
  mats: HollowCreatureMaterials,
  options: {
    spiked?: boolean;
    bendDir?: THREE.Vector3;
    bendAmount?: number;
    hullOffset?: number;
    radialSegments?: number;
  } = {},
): THREE.Mesh {
  const geo = createSculptedChitinSegmentGeometry(from, to, rFrom, rTo, {
    spiked: options.spiked ?? true,
    bendDir: options.bendDir,
    bendAmount: options.bendAmount ?? 0.055,
    radialSegments: options.radialSegments ?? 14,
    lengthSegments: 14,
  });
  return addHollowMesh(parent, geo, mat, mats, {
    outline: 'hull',
    hullOffset: options.hullOffset ?? Math.min(0.014, Math.max(0.008, (rFrom + rTo) * 0.045)),
    taperHullEnds: true,
  });
}

function addCurvedTube(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  mats: HollowCreatureMaterials,
  options: {
    tubularSegments?: number;
    radialSegments?: number;
    taperTip?: boolean;
    taperBase?: number;
    taperEnd?: number;
    capStart?: boolean;
    capEnd?: boolean;
    outline?: 'hull' | 'none';
    hullOffset?: number;
    taperHullEnds?: boolean;
  } = {},
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const tSegs = options.tubularSegments ?? 22;
  const rSegs = options.radialSegments ?? 12;
  const geo = new THREE.TubeGeometry(curve, tSegs, radius, rSegs, false);

  const baseScale = options.taperBase ?? 1.0;
  const endScale = options.taperEnd ?? (options.taperTip ? 0.08 : 1.0);

  if (options.taperTip || options.taperBase !== undefined || options.taperEnd !== undefined) {
    const pos = geo.attributes.position;
    const ringCount = tSegs + 1;
    const vertsPerRing = rSegs + 1;
    const center = new THREE.Vector3();
    const v = new THREE.Vector3();

    for (let i = 0; i < ringCount; i++) {
      const t = i / tSegs;
      curve.getPointAt(t, center);
      const scale =
        options.taperEnd !== undefined
          ? THREE.MathUtils.lerp(baseScale, endScale, t)
          : options.taperTip
            ? THREE.MathUtils.lerp(baseScale, endScale, Math.pow(t, 1.32))
            : THREE.MathUtils.lerp(baseScale, 1.0, Math.pow(t, 0.85));
      for (let j = 0; j < vertsPerRing; j++) {
        const idx = i * vertsPerRing + j;
        v.fromBufferAttribute(pos, idx);
        v.sub(center).multiplyScalar(scale).add(center);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  const outlineMode = options.outline ?? 'hull';
  const offset = options.hullOffset ?? Math.min(0.018, Math.max(0.01, radius * 0.2));
  const tubeMesh = addHollowMesh(parent, geo, mat, mats, {
    outline: outlineMode,
    hullOffset: offset,
    taperHullEnds: options.taperHullEnds,
  });

  if (options.capStart !== false) {
    const p0 = curve.getPointAt(0);
    const r0 = Math.max(0.012, radius * baseScale);
    addHollowMesh(parent, new THREE.SphereGeometry(r0, 10, 8), mat, mats, {
      pos: [p0.x, p0.y, p0.z],
      outline: outlineMode,
      hullOffset: offset,
    });
  }
  if (options.capEnd !== false) {
    const p1 = curve.getPointAt(1);
    const r1 = Math.max(0.01, radius * endScale);
    addHollowMesh(parent, new THREE.SphereGeometry(r1, 8, 8), mat, mats, {
      pos: [p1.x, p1.y, p1.z],
      outline: outlineMode,
      hullOffset: offset,
    });
  }

  return tubeMesh;
}

function addFlutedHorn(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  baseRadius: number,
  mats: HollowCreatureMaterials,
  options: {
    flutes?: number;
    ringCount?: number;
    hullOffset?: number;
    mat?: THREE.Material;
    tubularSegments?: number;
    radialSegments?: number;
    name?: string;
    outline?: 'hull' | 'crease' | 'none';
  } = {},
): THREE.Mesh {
  const defaultTubular = baseRadius < 0.065 ? 10 : 16;
  const defaultRadial = baseRadius < 0.065 ? 9 : 12;
  const geo = createFlutedHornGeometry(points, baseRadius, {
    tubularSegments: options.tubularSegments ?? defaultTubular,
    radialSegments: options.radialSegments ?? defaultRadial,
    flutes: options.flutes ?? 5,
    ringCount: options.ringCount ?? 8,
  });
  return addHollowMesh(parent, geo, options.mat ?? mats.boneSculpted, mats, {
    name: options.name,
    outline: options.outline ?? 'hull',
    hullOffset: options.hullOffset ?? Math.min(0.015, Math.max(0.009, baseRadius * 0.15)),
  });
}

function addWeaponBlade(
  parent: THREE.Object3D,
  points: THREE.Vector3[],
  bladeWidth: number,
  bladeThickness: number,
  mats: HollowCreatureMaterials,
  options: {
    doubleEdged?: boolean;
    serrations?: number;
    serrationDepth?: number;
    bellyBoost?: number;
    tipScale?: number;
    edgeAxisHint?: THREE.Vector3;
    tubularSegments?: number;
    radialSegments?: number;
    hullOffset?: number;
    mat?: THREE.Material;
    name?: string;
    outline?: 'hull' | 'crease' | 'none';
  } = {},
): THREE.Mesh {
  const defaultTubular = bladeWidth < 0.12 ? 12 : 16;
  const defaultRadial = bladeWidth < 0.12 ? 10 : 12;
  const geo = createSculptedWeaponBladeGeometry(points, bladeWidth, bladeThickness, {
    tubularSegments: options.tubularSegments ?? defaultTubular,
    radialSegments: options.radialSegments ?? defaultRadial,
    doubleEdged: options.doubleEdged,
    serrations: options.serrations,
    serrationDepth: options.serrationDepth,
    bellyBoost: options.bellyBoost,
    tipScale: options.tipScale,
    edgeAxisHint: options.edgeAxisHint,
  });
  return addHollowMesh(parent, geo, options.mat ?? mats.boneSculpted, mats, {
    name: options.name,
    outline: options.outline ?? 'hull',
    hullOffset: options.hullOffset ?? Math.min(0.014, Math.max(0.007, bladeThickness * 0.16)),
  });
}

// ============================================================================
// 1. MULTI-ARCHITECTURE SCULPTED HOLLOW BONE MASK BUILDER (12 ICONIC STYLES)
// ============================================================================

interface SeparatedJawRigParts {
  oralCavityGroup: THREE.Group;
  upperTeethGroup: THREE.Group;
  lowerJawPivot: THREE.Group;
  lowerJawBoneGroup: THREE.Group;
  lowerTeethGroup: THREE.Group;
  upperToothMeshes: THREE.Mesh[];
  lowerToothMeshes: THREE.Mesh[];
  upperPivot: THREE.Vector3;
  hingePivot: THREE.Vector3;
}

function addSculptedFangJaw(
  maskRoot: THREE.Object3D,
  craniumGroup: THREE.Object3D,
  options: {
    width: number;
    height: number;
    zFront: number;
    yCenter: number;
    toothCount: number;
    arcDepth?: number;
    jawOpen?: number;
    prominentCanines?: boolean;
    addChinMandible?: boolean;
    splitChin?: boolean;
    addNasalAndCheekSeams?: boolean;
  },
  mats: HollowCreatureMaterials,
): SeparatedJawRigParts {
  const {
    width,
    height,
    zFront,
    yCenter,
    toothCount,
    arcDepth = 0.14,
    jawOpen = 0.03,
    prominentCanines = true,
    addChinMandible = true,
    splitChin = false,
    addNasalAndCheekSeams = true,
  } = options;

  // Static upper skull anatomical details stay on Mask_CraniumAndPlate (never mixed with weapon teeth!)
  if (addNasalAndCheekSeams) {
    // Twin carved dark inverted-heart piriform nasal slits proud of the upper maxilla bridge
    for (const side of [-1, 1]) {
      addHollowMesh(craniumGroup, new THREE.SphereGeometry(0.026, 10, 8), mats.abyss, mats, {
        name: side < 0 ? 'Mask_NasalSlit_L' : 'Mask_NasalSlit_R',
        pos: [side * 0.036, yCenter + height * 0.98, zFront + 0.015],
        rot: [0, side * 0.16, side * -0.26],
        scale: [0.54, 1.62, 0.34],
        outline: 'none',
      });
    }

    // Sleek anime Hollow grin-seam cheek fissures sweeping tightly back along the zygomatic jaw hinge!
    for (const side of [-1, 1]) {
      addCurvedTube(
        craniumGroup,
        [
          new THREE.Vector3(side * width * 0.5, yCenter + 0.064, zFront - arcDepth + 0.002),
          new THREE.Vector3(side * width * 0.6, yCenter + 0.118, zFront - arcDepth - 0.056),
          new THREE.Vector3(side * width * 0.64, yCenter + 0.168, zFront - arcDepth - 0.12),
        ],
        0.011,
        mats.abyss,
        mats,
        { tubularSegments: 8, radialSegments: 6, taperTip: true, outline: 'none' },
      );
      // Sculpted upper canine jugal bone boss seated on the maxilla above the corner fang root
      addHollowMesh(craniumGroup, createSculptedJointGeometry(0.032, 'elbow'), mats.boneShadeSculpted, mats, {
        name: side < 0 ? 'Mask_CanineBoss_L' : 'Mask_CanineBoss_R',
        pos: [side * width * 0.34, yCenter + height * 0.78, zFront - arcDepth * 0.22],
        rot: [0.18, side * 0.32, side * -0.24],
        scale: [0.76, 1.12, 0.52],
        outline: 'none',
      });
    }
  }

  // Separate Weapon-Ready Upper Teeth Group (pivoted at upper dental arch center)
  const upperPivot = new THREE.Vector3(0, yCenter + height * 0.48, zFront - arcDepth * 0.35);
  const upperTeethGroup = new THREE.Group();
  upperTeethGroup.name = 'Mask_UpperTeeth';
  upperTeethGroup.userData.weaponPart = 'upperTeeth';
  upperTeethGroup.position.copy(upperPivot);

  // Separate Articulated Lower Jaw Pivot anchored strictly at the anatomical TMJ jaw hinge!
  const hingePivot = new THREE.Vector3(0, yCenter + 0.05, zFront - arcDepth - 0.1);
  const lowerJawPivot = new THREE.Group();
  lowerJawPivot.name = 'Mask_LowerJawPivot';
  lowerJawPivot.userData.weaponPart = 'lowerJaw';
  lowerJawPivot.position.copy(hingePivot);

  const lowerJawBoneGroup = new THREE.Group();
  lowerJawBoneGroup.name = 'Mask_LowerJawBone';
  lowerJawPivot.add(lowerJawBoneGroup);

  const lowerTeethGroup = new THREE.Group();
  lowerTeethGroup.name = 'Mask_LowerTeeth';
  lowerTeethGroup.userData.weaponPart = 'lowerTeeth';
  lowerJawPivot.add(lowerTeethGroup);

  // 1. Static recessed upper palate shadow tucked strictly behind the upper teeth on craniumGroup
  //    (never stretches upward into the nostrils!)
  const upperCavGeo = createCurvedOralCavityGeometry(
    width * 0.98,
    height * 0.62,
    zFront - 0.014,
    yCenter + height * 0.16,
    arcDepth,
    0.072,
  );
  addHollowMesh(craniumGroup, upperCavGeo, mats.abyss, mats, {
    name: 'OralCavity_UpperPalate',
    outline: 'none',
  });

  // 2. Articulated lower-jaw inner mouth floor attached to lowerJawBoneGroup so it swings WITH
  //    the lower chin and provides dark contrast strictly behind the lower teeth!
  const lowerCavGeo = createCurvedOralCavityGeometry(
    width * 0.94,
    height * 0.56,
    zFront - 0.016,
    yCenter - height * 0.22 - jawOpen,
    arcDepth,
    0.068,
  );
  addHollowMesh(lowerJawBoneGroup, lowerCavGeo, mats.abyss, mats, {
    name: 'OralCavity_LowerFloor',
    pos: [-hingePivot.x, -hingePivot.y, -hingePivot.z],
    outline: 'none',
  });

  // 3. Curved obsidian throat bridge pivoted at the TMJ hinge (`Mask_OralCavity`).
  //    Rotates rigidly at half the jaw-opening angle along the exact arc between UpperPalate and
  //    LowerFloor so zero white skull bone peeks inside the open maw while every fang stays exposed!
  const oralCavityGroup = new THREE.Group();
  oralCavityGroup.name = 'Mask_OralCavity';
  oralCavityGroup.position.copy(hingePivot);
  const throatBridgeGeo = createCurvedOralCavityGeometry(
    width * 0.96,
    height * 1.0,
    zFront - 0.017,
    yCenter - height * 0.04,
    arcDepth,
    0.095,
  );
  addHollowMesh(oralCavityGroup, throatBridgeGeo, mats.abyss, mats, {
    name: 'OralCavity_ThroatBridge',
    pos: [-hingePivot.x, -hingePivot.y, -hingePivot.z],
    outline: 'none',
  });
  maskRoot.add(oralCavityGroup);

  const upperToothMeshes: THREE.Mesh[] = [];
  const lowerToothMeshes: THREE.Mesh[] = [];

  // Iconic Bleach Hollow interlocking chiseled bone fangs + protruding predator saber-canines
  const step = width / toothCount;
  for (let i = 0; i < toothCount; i++) {
    const t = (i + 0.5) / toothCount - 0.5;
    const x = t * width;
    const uSq = 4 * t * t;
    const z = zFront - uSq * arcDepth;
    const grinLift = uSq * 0.076;
    const yaw = -t * 1.15;

    const isCanine = prominentCanines && (i === 1 || i === toothCount - 2);
    const isSecondaryFang = prominentCanines && (i === 2 || i === toothCount - 3);
    const isCorner = i === 0 || i === toothCount - 1;
    const jitter = ((i * 7) % 3 - 1) * 0.05;
    const idxStr = String(i).padStart(2, '0');

    const upperH = height * (isCanine ? 1.14 : isSecondaryFang ? 0.78 : isCorner ? 0.56 : 0.70 + jitter);
    const upperR = step * (isCanine ? 0.62 : isSecondaryFang ? 0.52 : 0.50);
    const upperToothGeo = createSculptedToothGeometry(upperR, upperH, isCanine ? 0.026 : 0.014);
    const upperMesh = addHollowMesh(upperTeethGroup, upperToothGeo, mats.boneSculpted, mats, {
      name: `UpperTooth_${idxStr}`,
      pos: [x - upperPivot.x, yCenter + height * 0.49 + grinLift - upperPivot.y, z + (isCanine ? 0.040 : 0.034) - upperPivot.z],
      rot: [isCanine ? -0.05 : -0.08, yaw, isCanine ? Math.sign(t) * -0.06 : 0],
      outline: isCanine ? 'hull' : 'none',
      hullOffset: 0.0032,
    });
    upperMesh.userData.weaponPart = 'upperTooth';
    upperToothMeshes.push(upperMesh);

    // Slight half-step interlock on lower row so teeth knit together cleanly when clenched and separate sharply on bite!
    const tLow = t + (i < toothCount - 1 ? 0.24 / toothCount : -0.18 / toothCount);
    const uSqLow = 4 * tLow * tLow;
    const xLow = tLow * width * 0.98;
    const zLow = zFront - uSqLow * arcDepth;
    const lowLift = uSqLow * 0.072;
    const lowerH = height * (isCanine ? 0.92 : isSecondaryFang ? 0.66 : isCorner ? 0.48 : 0.60 - jitter * 0.35);
    const lowerR = step * (isCanine ? 0.56 : 0.47);
    const lowerToothGeo = createSculptedToothGeometry(lowerR, lowerH, isCanine ? 0.022 : 0.012);
    const lowerMesh = addHollowMesh(lowerTeethGroup, lowerToothGeo, mats.boneShadeSculpted, mats, {
      name: `LowerTooth_${idxStr}`,
      pos: [
        xLow - hingePivot.x,
        yCenter - height * 0.46 - jawOpen + lowLift * 0.78 - hingePivot.y,
        zLow + (isCanine ? 0.036 : 0.030) - hingePivot.z,
      ],
      rot: [Math.PI + (isCanine ? 0.05 : 0.08), -tLow * 1.12, isCanine ? Math.sign(tLow) * 0.05 : 0],
      outline: isCanine ? 'hull' : 'none',
      hullOffset: 0.003,
    });
    lowerMesh.userData.weaponPart = 'lowerTooth';
    lowerToothMeshes.push(lowerMesh);
  }

  // Sculpted anatomical chiseled lower bone mandible jawbone mounted on Mask_LowerJawPivot
  if (addChinMandible) {
    const mandGeo = createSculptedMandibleGeometry(width, height, zFront, yCenter, arcDepth, jawOpen, splitChin);
    addHollowMesh(lowerJawBoneGroup, mandGeo, mats.boneSculpted, mats, {
      name: 'LowerMandible_Bone',
      pos: [-hingePivot.x, -hingePivot.y, -hingePivot.z],
      hullOffset: 0.01,
    });
    // Angular gonion jaw-corner bone spurs flaring back from the mandibular ramus corners
    for (const side of [-1, 1]) {
      addFlutedHorn(
        lowerJawBoneGroup,
        [
          new THREE.Vector3(
            side * width * 0.48 - hingePivot.x,
            yCenter - height * 0.22 - jawOpen - hingePivot.y,
            zFront - arcDepth * 0.68 - hingePivot.z,
          ),
          new THREE.Vector3(
            side * width * 0.58 - hingePivot.x,
            yCenter - height * 0.34 - jawOpen - hingePivot.y,
            zFront - arcDepth * 1.02 - hingePivot.z,
          ),
        ],
        0.036,
        mats,
        {
          name: side < 0 ? 'LowerMandible_GonionSpur_L' : 'LowerMandible_GonionSpur_R',
          flutes: 3,
          ringCount: 2,
          mat: mats.boneShadeSculpted,
          outline: 'none',
        },
      );
    }
    if (splitChin) {
      for (const side of [-1, 1]) {
        addFlutedHorn(
          lowerJawBoneGroup,
          [
            new THREE.Vector3(
              side * width * 0.36 - hingePivot.x,
              yCenter - height * 0.56 - jawOpen - hingePivot.y,
              zFront - arcDepth * 0.35 + 0.02 - hingePivot.z,
            ),
            new THREE.Vector3(
              side * width * 0.14 - hingePivot.x,
              yCenter - height * 0.76 - jawOpen - hingePivot.y,
              zFront + 0.07 - hingePivot.z,
            ),
          ],
          0.058,
          mats,
          {
            name: side < 0 ? 'LowerMandible_SplitChin_L' : 'LowerMandible_SplitChin_R',
            flutes: 3,
            ringCount: 3,
            hullOffset: 0.01,
          },
        );
      }
    } else {
      // Razor-chiseled central mental symphysis chin-keel spur
      addFlutedHorn(
        lowerJawBoneGroup,
        [
          new THREE.Vector3(
            -hingePivot.x,
            yCenter - height * 0.46 - jawOpen - hingePivot.y,
            zFront + 0.008 - hingePivot.z,
          ),
          new THREE.Vector3(
            -hingePivot.x,
            yCenter - height * 0.72 - jawOpen - hingePivot.y,
            zFront + 0.046 - hingePivot.z,
          ),
        ],
        0.042,
        mats,
        {
          name: 'LowerMandible_ChinKeel',
          flutes: 3,
          ringCount: 2,
          mat: mats.boneSculpted,
          outline: 'none',
        },
      );
    }
  }

  maskRoot.add(upperTeethGroup);
  maskRoot.add(lowerJawPivot);

  return {
    oralCavityGroup,
    upperTeethGroup,
    lowerJawPivot,
    lowerJawBoneGroup,
    lowerTeethGroup,
    upperToothMeshes,
    lowerToothMeshes,
    upperPivot,
    hingePivot,
  };
}

function addSculptedEyes(
  parent: THREE.Object3D,
  positions: Array<{ x: number; y: number; z: number; sx: number; sy: number; rz: number }>,
  mats: HollowCreatureMaterials,
) {
  positions.forEach((e, idx) => {
    const side: -1 | 0 | 1 = Math.abs(e.x) <= 0.01 ? 0 : e.x < 0 ? -1 : 1;
    const sideLabel = side === 0 ? 'C' : side < 0 ? 'L' : 'R';
    const isVerticalSlit = e.sy > e.sx * 1.4;

    // +40-48% larger sculpted orbital sockets & cornea lenses so eyes command presence even from Hero/full-body range!
    const rx = (isVerticalSlit ? 0.125 : side === 0 ? 0.128 : 0.134) * e.sx;
    const ry = (isVerticalSlit ? 0.114 : side === 0 ? 0.112 : 0.116) * e.sy;
    const xPos = side === 0 || isVerticalSlit ? e.x : e.x * 1.05;

    const eyeGroup = new THREE.Group();
    eyeGroup.name = `Mask_Eye_${sideLabel}_${idx}`;
    eyeGroup.position.set(xPos, e.y, e.z + 0.004);
    eyeGroup.rotation.set(0.04, side === 0 ? 0 : side < 0 ? -0.21 : 0.21, e.rz);
    parent.add(eyeGroup);

    // 1. Carved angular Bleach bone orbital socket bezel with overhanging brow lip & deep dark throat AO
    const socketGeo = createSculptedHollowEyeSocketGeometry(rx, ry, side);
    const socketMesh = addHollowMesh(eyeGroup, socketGeo, mats.boneSculpted, mats, {
      outline: 'none',
    });
    socketMesh.name = `Mask_EyeSocket_${sideLabel}_${idx}`;

    // 2. Glossy domed almond cornea lens driven by 3D parallax fiery Hollow iris & slit pupil shader
    const eyeballGeo = createSculptedHollowEyeballGeometry(rx, ry, side);
    const eyeballMesh = addHollowMesh(eyeGroup, eyeballGeo, mats.hollowEye, mats, {
      outline: 'none',
    });
    eyeballMesh.name = `Mask_Eyeball_${sideLabel}_${idx}`;
  });
}

function addMaskMarkings(
  _parent: THREE.Object3D,
  _marking: HollowMaskMarkingId,
  _zFront: number,
  _mats: HollowCreatureMaterials,
) {
  // Mask warpaint & skull battle-fractures are now razor-painted directly onto `mats.maskFaceSculpted`
  // via `createHollowMaskFaceTexture` so they hug every 3D skull curve seamlessly with zero floating wires!
}

function addMaskHorns(
  parent: THREE.Object3D,
  hornStyle: HollowHornStyleId,
  mats: HollowCreatureMaterials,
) {
  if (hornStyle === 'none') return;

  const addHornSocketCollar = (pos: [number, number, number], radius: number, rot?: [number, number, number]) => {
    addHollowMesh(parent, createSculptedJointGeometry(radius, 'wrist'), mats.carapaceSculpted, mats, {
      name: 'Mask_HornRootSocket',
      pos,
      rot: rot ?? [0.2, 0, 0],
      scale: [1.14, 0.72, 1.14],
      outline: 'none',
    });
  };

  if (hornStyle === 'sweptBack') {
    for (const side of [-1, 1]) {
      addHornSocketCollar([side * 0.16, 0.28, 0.05], 0.105, [-0.35, side * 0.3, side * -0.4]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.16, 0.28, 0.05),
          new THREE.Vector3(side * 0.38, 0.52, -0.18),
          new THREE.Vector3(side * 0.48, 0.74, -0.54),
          new THREE.Vector3(side * 0.42, 0.88, -0.78),
        ],
        0.095,
        mats,
      );
    }
  } else if (hornStyle === 'twinVerticalSpikes') {
    for (const side of [-1, 1]) {
      addHornSocketCollar([side * 0.14, 0.3, 0.02], 0.084, [0.1, 0, side * -0.18]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.14, 0.3, 0.02),
          new THREE.Vector3(side * 0.18, 0.62, -0.02),
          new THREE.Vector3(side * 0.22, 0.94, -0.08),
        ],
        0.074,
        mats,
        { flutes: 4, ringCount: 6 },
      );
    }
  } else if (hornStyle === 'ramCurl') {
    for (const side of [-1, 1]) {
      addHornSocketCollar([side * 0.2, 0.28, 0.02], 0.112, [0, 0, side * -0.65]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.2, 0.28, 0.02),
          new THREE.Vector3(side * 0.54, 0.42, -0.08),
          new THREE.Vector3(side * 0.62, 0.06, -0.16),
          new THREE.Vector3(side * 0.48, -0.12, 0.12),
          new THREE.Vector3(side * 0.34, 0.02, 0.24),
        ],
        0.1,
        mats,
        { flutes: 6, ringCount: 12 },
      );
    }
  } else if (hornStyle === 'crownSpikes') {
    for (let i = -2; i <= 2; i++) {
      const ang = i * 0.36;
      const h = i === 0 ? 0.54 : 0.4 - Math.abs(i) * 0.04;
      const bx = Math.sin(ang) * 0.25;
      const bz = Math.cos(ang) * 0.14 - 0.04;
      addHornSocketCollar([bx, 0.28, bz], 0.064, [0.12, 0, -ang * 0.45]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(bx, 0.28, bz),
          new THREE.Vector3(bx * 1.28, 0.3 + h * 0.58, bz - 0.04),
          new THREE.Vector3(bx * 1.56, 0.3 + h, bz - 0.12),
        ],
        0.058,
        mats,
        { flutes: 4, ringCount: 5 },
      );
    }
  } else if (hornStyle === 'bullForward') {
    for (const side of [-1, 1]) {
      addHornSocketCollar([side * 0.2, 0.28, 0.04], 0.112, [0.35, side * -0.25, side * -0.45]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.2, 0.28, 0.04),
          new THREE.Vector3(side * 0.54, 0.38, 0.18),
          new THREE.Vector3(side * 0.52, 0.58, 0.5),
          new THREE.Vector3(side * 0.42, 0.74, 0.64),
        ],
        0.1,
        mats,
      );
    }
  } else if (hornStyle === 'dorsalFinCrest') {
    for (let i = 0; i < 4; i++) {
      addHornSocketCollar([0, 0.3 - i * 0.06, 0.14 - i * 0.16], 0.08 - i * 0.009, [-0.35, 0, 0]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(0, 0.3 - i * 0.06, 0.14 - i * 0.16),
          new THREE.Vector3(0, 0.56 - i * 0.08, -0.02 - i * 0.2),
          new THREE.Vector3(0, 0.72 - i * 0.1, -0.22 - i * 0.22),
        ],
        0.074 - i * 0.009,
        mats,
        { flutes: 3, ringCount: 5 },
      );
    }
  } else if (hornStyle === 'antlerFork') {
    for (const side of [-1, 1]) {
      addHornSocketCollar([side * 0.16, 0.3, 0.0], 0.078, [0.1, 0, side * -0.35]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.16, 0.3, 0.0),
          new THREE.Vector3(side * 0.44, 0.62, -0.06),
          new THREE.Vector3(side * 0.6, 0.96, 0.08),
        ],
        0.07,
        mats,
      );
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.34, 0.54, -0.02),
          new THREE.Vector3(side * 0.42, 0.72, 0.16),
          new THREE.Vector3(side * 0.44, 0.86, 0.28),
        ],
        0.044,
        mats,
        { ringCount: 4 },
      );
    }
  } else if (hornStyle === 'singleRhinoHorn') {
    addHornSocketCollar([0, 0.16, 0.24], 0.128, [0.55, 0, 0]);
    addFlutedHorn(
      parent,
      [
        new THREE.Vector3(0, 0.16, 0.24),
        new THREE.Vector3(0, 0.46, 0.46),
        new THREE.Vector3(0, 0.8, 0.52),
      ],
      0.118,
      mats,
      { flutes: 4, ringCount: 7 },
    );
  } else if (hornStyle === 'tripleBladeCrest') {
    addHornSocketCollar([0, 0.3, 0.08], 0.078, [0.15, 0, 0]);
    addFlutedHorn(
      parent,
      [
        new THREE.Vector3(0, 0.3, 0.08),
        new THREE.Vector3(0, 0.62, 0.02),
        new THREE.Vector3(0, 0.9, -0.1),
      ],
      0.07,
      mats,
      { flutes: 3, ringCount: 5 },
    );
    for (const side of [-1, 1]) {
      addHornSocketCollar([side * 0.18, 0.28, 0.02], 0.07, [0.1, 0, side * -0.35]);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(side * 0.18, 0.28, 0.02),
          new THREE.Vector3(side * 0.38, 0.56, -0.06),
          new THREE.Vector3(side * 0.5, 0.8, -0.18),
        ],
        0.062,
        mats,
        { flutes: 3, ringCount: 5 },
      );
    }
  }
}

function buildHollowMask(
  maskStyle: HollowMaskStyleId,
  hornStyle: HollowHornStyleId,
  marking: HollowMaskMarkingId,
  mats: HollowCreatureMaterials,
  isFemale = false,
): { head: THREE.Group; jawRig: HollowJawRig } {
  const head = new THREE.Group();
  head.name = `HollowMask_${maskStyle}`;

  // Static upper mask plate, fleshy occipital cranium, brow wings, eyes & horns live cleanly
  // inside `Mask_CraniumAndPlate`, completely separated from weapon teeth and articulated jaws!
  const craniumGroup = new THREE.Group();
  craniumGroup.name = 'Mask_CraniumAndPlate';
  head.add(craniumGroup);

  // Anatomically integrated fleshy occipital cranium, jaw-hinge masseter & swept bone temporal lock-plates
  // so the bone mask looks GROWN OUT OF the creature's skull from all 360° (no glued-on-egg seam!)
  addHollowMesh(craniumGroup, createSculptedCraniumFleshGeometry(1.02), mats.skinDarkSculpted, mats, {
    name: 'Mask_OccipitalCranium',
    pos: [0, 0.02, -0.04],
    hullOffset: 0.012,
  });

  // Twin fleshy jaw-hinge muscle bands + dual sweeping posterior bone temple/jaw-hinge lock-ribs locking mask into cranium
  for (const side of [-1, 1]) {
    addSculptedLimb(
      craniumGroup,
      new THREE.Vector3(side * 0.22, 0.06, -0.02),
      new THREE.Vector3(side * 0.16, -0.24, 0.05),
      0.11,
      0.088,
      'tendonNeck',
      mats.skinSculpted,
      mats,
      { hullOffset: 0.008, radialSegments: 10 },
    );
    // Upper temporal bone clamp sweeping back tightly over the fleshy cranium
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(side * 0.22, 0.16, 0.1),
        new THREE.Vector3(side * 0.28, 0.12, -0.08),
        new THREE.Vector3(side * 0.18, 0.04, -0.26),
      ],
      0.058,
      mats,
      { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
    );
    // Lower zygomatic/jaw-hinge bone clasp rooting the lower cheeks into the rear skull
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(side * 0.24, -0.08, 0.14),
        new THREE.Vector3(side * 0.27, -0.14, -0.05),
        new THREE.Vector3(side * 0.15, -0.18, -0.22),
      ],
      0.046,
      mats,
      { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.008 },
    );
    // Swept occipital Vasto-Lorde mane tresses erupting from the rear cranium flesh
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(side * 0.14, 0.16, -0.14),
        new THREE.Vector3(side * 0.26, 0.06, -0.34),
        new THREE.Vector3(side * 0.22, -0.14, -0.50),
      ],
      isFemale ? 0.068 : 0.052,
      mats,
      {
        name: `Mask_OccipitalManeTress_${side < 0 ? 'L' : 'R'}_0`,
        flutes: 3,
        ringCount: 4,
        mat: mats.skinDarkSculpted,
        hullOffset: 0.008,
      },
    );
    if (isFemale) {
      // Flowing Vasto-Lorde / Harribel-inspired rear mane tresses cascading behind the Female Hollow mask
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.10, 0.22, -0.12),
          new THREE.Vector3(side * 0.34, 0.14, -0.38),
          new THREE.Vector3(side * 0.42, -0.16, -0.64),
        ],
        0.074,
        mats,
        {
          name: `Mask_FemaleManeTress_${side < 0 ? 'L' : 'R'}_1`,
          flutes: 4,
          ringCount: 5,
          mat: mats.carapaceSculpted,
          hullOffset: 0.008,
        },
      );
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.18, 0.04, -0.16),
          new THREE.Vector3(side * 0.36, -0.12, -0.40),
          new THREE.Vector3(side * 0.30, -0.38, -0.58),
        ],
        0.062,
        mats,
        {
          name: `Mask_FemaleManeTress_${side < 0 ? 'L' : 'R'}_2`,
          flutes: 3,
          ringCount: 4,
          mat: mats.boneShadeSculpted,
          hullOffset: 0.007,
        },
      );
    }
  }

  // Central posterior occipital nuchal bone crest locking the rear cranium into the cervical spine
  addFlutedHorn(
    craniumGroup,
    [
      new THREE.Vector3(0, 0.22, -0.12),
      new THREE.Vector3(0, 0.08, -0.28),
      new THREE.Vector3(0, -0.1, -0.32),
    ],
    0.054,
    mats,
    { name: 'Mask_OccipitalCrest', flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.008 },
  );

  let markingZ = 0.42;
  let jawParts!: SeparatedJawRigParts;
  let pincerLeftPivot: THREE.Group | undefined;
  let pincerRightPivot: THREE.Group | undefined;
  let maxOpenRad = 0.56;
  let maxPincerSpreadRad = 0;

  if (maskStyle === 'wingedBrow') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'humanoid',
      width: 0.4,
      height: 0.46,
      depth: 0.4,
      browOverhang: 0.145,
      cheekFlare: 0.16,
      snoutLength: 0.15,
      jawWidth: 0.64,
      crownCrest: 0.1,
      eyeY: 0.12,
      eyeSpacing: 0.36,
      eyeDepth: 0.17,
      crackSeed: 1.2,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.06, 0.06],
      hullOffset: 0.016,
    });
    // Central nasal-brow keel ridge accentuating the sharp Bleach death-mask glare
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.06, 0.42),
        new THREE.Vector3(0, 0.26, 0.4),
        new THREE.Vector3(0, 0.44, 0.24),
      ],
      0.03,
      mats,
      { flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.008 },
    );
    for (const side of [-1, 1]) {
      // Iconic sweeping dual-tier winged bone brow blades flaring dramatically upward & back
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.18, 0.2, 0.22),
          new THREE.Vector3(side * 0.52, 0.3, 0.06),
          new THREE.Vector3(side * 0.84, 0.42, -0.14),
        ],
        0.118,
        mats,
        { flutes: 3, ringCount: 5, hullOffset: 0.014 },
      );
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.24, 0.14, 0.14),
          new THREE.Vector3(side * 0.56, 0.18, -0.06),
          new THREE.Vector3(side * 0.72, 0.22, -0.26),
        ],
        0.062,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.01 },
      );
      // Swept predatory cheekbone blade-fin curving back tightly into the cranium
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.24, -0.02, 0.1),
          new THREE.Vector3(side * 0.39, -0.05, -0.12),
          new THREE.Vector3(side * 0.34, 0.02, -0.32),
        ],
        0.064,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.01 },
      );
      // Obsidian under-brow shadow-blade backing the ivory brow wings for crisp dual-tone Espada depth
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.17, 0.17, 0.24),
          new THREE.Vector3(side * 0.46, 0.24, 0.08),
          new THREE.Vector3(side * 0.68, 0.32, -0.1),
        ],
        0.052,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.carapaceSculpted, outline: 'none' },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.15, y: 0.115, z: 0.395, sx: 1.08, sy: 0.48, rz: -0.34 },
        { x: 0.15, y: 0.115, z: 0.395, sx: 1.08, sy: 0.48, rz: 0.34 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.45, height: 0.19, zFront: 0.465, yCenter: -0.15, toothCount: 10, arcDepth: 0.16, jawOpen: 0.03 },
      mats,
    );
    markingZ = 0.44;
  } else if (maskStyle === 'obeliskSlab') {
    const slabGeo = createSculptedSkullGeometry({
      profileMode: 'elongated',
      width: 0.31,
      height: 0.74,
      depth: 0.36,
      browOverhang: 0.115,
      cheekFlare: 0.1,
      snoutLength: 0.11,
      jawWidth: 0.68,
      crownCrest: 0.18,
      eyeY: 0.06,
      eyeSpacing: 0.34,
      eyeDepth: 0.175,
      flatFace: 0.5,
      crackSeed: 2.5,
    });
    addHollowMesh(craniumGroup, slabGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.2, 0.08],
      rot: [-0.06, 0, 0],
      hullOffset: 0.016,
    });
    // Fluted central monolithic bone keel + obsidian ceremonial forehead obelisk blade + twin stepped temple pillars
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.06, 0.4),
        new THREE.Vector3(0, 0.52, 0.38),
        new THREE.Vector3(0, 0.96, 0.22),
      ],
      0.044,
      mats,
      { flutes: 3, ringCount: 6, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
    );
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.26, 0.41),
        new THREE.Vector3(0, 0.64, 0.42),
        new THREE.Vector3(0, 1.06, 0.28),
      ],
      0.034,
      mats,
      { name: 'Mask_ObeliskCrest', flutes: 4, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.008 },
    );
    for (const side of [-1, 1]) {
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.22, -0.14, 0.26),
          new THREE.Vector3(side * 0.25, 0.32, 0.24),
          new THREE.Vector3(side * 0.18, 0.78, 0.14),
        ],
        0.048,
        mats,
        { flutes: 3, ringCount: 5, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
      );
      // Stepped ceremonial lateral cheek-wing flanges locking the monolith slab
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.24, 0.04, 0.24),
          new THREE.Vector3(side * 0.38, 0.18, 0.12),
          new THREE.Vector3(side * 0.34, 0.48, -0.02),
        ],
        0.052,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.009 },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.115, y: 0.18, z: 0.38, sx: 0.44, sy: 1.82, rz: 0.06 },
        { x: 0.115, y: 0.18, z: 0.38, sx: 0.44, sy: 1.82, rz: -0.06 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.33, height: 0.17, zFront: 0.41, yCenter: -0.25, toothCount: 8, arcDepth: 0.11, jawOpen: 0.025 },
      mats,
    );
    maxOpenRad = 0.52;
    markingZ = 0.41;
  } else if (maskStyle === 'beakedAvian') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'avian',
      width: 0.35,
      height: 0.42,
      depth: 0.43,
      browOverhang: 0.145,
      cheekFlare: 0.12,
      snoutLength: 0.19,
      jawWidth: 0.48,
      crownCrest: 0.13,
      eyeY: 0.14,
      eyeSpacing: 0.38,
      eyeDepth: 0.165,
      crackSeed: 3.1,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.1, 0.06],
      hullOffset: 0.016,
    });
    // Hooked predatory upper bone raptor beak + sculpted bone cere nasal shield + carved dark nostril slits
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.05, 0.3),
        new THREE.Vector3(0, -0.14, 0.59),
        new THREE.Vector3(0, -0.49, 0.5),
      ],
      0.17,
      mats,
      { name: 'Mask_UpperBeak', flutes: 3, ringCount: 4, hullOffset: 0.015 },
    );
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.08, 0.38),
        new THREE.Vector3(0, 0.28, 0.41),
        new THREE.Vector3(0, 0.52, 0.24),
      ],
      0.052,
      mats,
      { name: 'Mask_BeakCereCrest', flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
    );
    for (const side of [-1, 1]) {
      addHollowMesh(craniumGroup, new THREE.SphereGeometry(0.024, 8, 6), mats.abyss, mats, {
        name: side < 0 ? 'Mask_BeakNostril_L' : 'Mask_BeakNostril_R',
        pos: [side * 0.058, -0.02, 0.47],
        rot: [0, side * 0.45, side * -0.25],
        scale: [0.48, 0.36, 1.55],
        outline: 'none',
      });
    }
    // Separate Weapon-Ready Upper Serrated Raptor Beak-Teeth (`Mask_UpperTeeth`)
    const upperPivot = new THREE.Vector3(0, -0.12, 0.42);
    const upperTeethGroup = new THREE.Group();
    upperTeethGroup.name = 'Mask_UpperTeeth';
    upperTeethGroup.userData.weaponPart = 'upperTeeth';
    upperTeethGroup.position.copy(upperPivot);

    // Articulated Lower Beak Mandible Pivot anchored at the avian quadrate/TMJ jaw hinge (`Mask_LowerJawPivot`)
    const hingePivot = new THREE.Vector3(0, -0.15, 0.15);
    const lowerJawPivot = new THREE.Group();
    lowerJawPivot.name = 'Mask_LowerJawPivot';
    lowerJawPivot.userData.weaponPart = 'lowerJaw';
    lowerJawPivot.position.copy(hingePivot);

    // Dedicated dark recessed inner beak throat pivoted at the avian jaw hinge so opening
    // reveals a shadowed gullet strictly behind the serrated beak teeth!
    const oralCavityGroup = new THREE.Group();
    oralCavityGroup.name = 'Mask_OralCavity';
    oralCavityGroup.position.copy(hingePivot);
    addHollowMesh(oralCavityGroup, new THREE.SphereGeometry(0.085, 10, 8), mats.abyss, mats, {
      name: 'OralCavity_BeakGape',
      pos: [0, -0.03, 0.14],
      scale: [0.92, 0.86, 1.35],
      outline: 'none',
    });
    head.add(oralCavityGroup);

    const lowerJawBoneGroup = new THREE.Group();
    lowerJawBoneGroup.name = 'Mask_LowerJawBone';
    lowerJawPivot.add(lowerJawBoneGroup);

    const lowerTeethGroup = new THREE.Group();
    lowerTeethGroup.name = 'Mask_LowerTeeth';
    lowerTeethGroup.userData.weaponPart = 'lowerTeeth';
    lowerJawPivot.add(lowerTeethGroup);

    addFlutedHorn(
      lowerJawBoneGroup,
      [
        new THREE.Vector3(0, -0.16 - hingePivot.y, 0.16 - hingePivot.z),
        new THREE.Vector3(0, -0.3 - hingePivot.y, 0.44 - hingePivot.z),
        new THREE.Vector3(0, -0.37 - hingePivot.y, 0.51 - hingePivot.z),
      ],
      0.095,
      mats,
      { name: 'LowerMandible_BeakBone', flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.011 },
    );
    // Razor lower-beak symphysis gular spike underneath the lower raptor mandible
    addFlutedHorn(
      lowerJawBoneGroup,
      [
        new THREE.Vector3(0, -0.26 - hingePivot.y, 0.28 - hingePivot.z),
        new THREE.Vector3(0, -0.44 - hingePivot.y, 0.36 - hingePivot.z),
      ],
      0.044,
      mats,
      { name: 'LowerMandible_BeakKeel', flutes: 3, ringCount: 2, mat: mats.boneSculpted, outline: 'none' },
    );

    // Serrated predatory tomial fangs lining both sides of the upper & lower raptor beak edges
    const upperToothMeshes: THREE.Mesh[] = [];
    const lowerToothMeshes: THREE.Mesh[] = [];
    let uIdx = 0;
    let lIdx = 0;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const frac = j / 2; // 0 = rear beak corner, 1 = front hooked edge
        const ux = side * THREE.MathUtils.lerp(0.11, 0.048, frac);
        const uy = THREE.MathUtils.lerp(-0.11, -0.21, frac);
        const uz = THREE.MathUtils.lerp(0.32, 0.5, frac);
        const uTooth = addHollowMesh(
          upperTeethGroup,
          createSculptedToothGeometry(0.025 - frac * 0.004, 0.095 - frac * 0.012, 0.012),
          mats.boneSculpted,
          mats,
          {
            name: `UpperTooth_${String(uIdx++).padStart(2, '0')}`,
            pos: [ux - upperPivot.x, uy - upperPivot.y, uz - upperPivot.z],
            rot: [-0.14, side * -0.45, side * -0.12],
            outline: 'none',
          },
        );
        uTooth.userData.weaponPart = 'upperTooth';
        upperToothMeshes.push(uTooth);

        const lx = side * THREE.MathUtils.lerp(0.088, 0.036, frac);
        const ly = THREE.MathUtils.lerp(-0.22, -0.32, frac);
        const lz = THREE.MathUtils.lerp(0.3, 0.46, frac);
        const lTooth = addHollowMesh(
          lowerTeethGroup,
          createSculptedToothGeometry(0.022 - frac * 0.004, 0.082 - frac * 0.01, 0.01),
          mats.boneShadeSculpted,
          mats,
          {
            name: `LowerTooth_${String(lIdx++).padStart(2, '0')}`,
            pos: [lx - hingePivot.x, ly - hingePivot.y, lz - hingePivot.z],
            rot: [Math.PI + 0.14, side * -0.42, side * 0.1],
            outline: 'none',
          },
        );
        lTooth.userData.weaponPart = 'lowerTooth';
        lowerToothMeshes.push(lTooth);
      }
    }

    head.add(upperTeethGroup);
    head.add(lowerJawPivot);

    jawParts = {
      oralCavityGroup,
      upperTeethGroup,
      lowerJawPivot,
      lowerJawBoneGroup,
      lowerTeethGroup,
      upperToothMeshes,
      lowerToothMeshes,
      upperPivot,
      hingePivot,
    };
    maxOpenRad = 0.6;

    // Twin-tier swept occipital raptor feather-bone crests flaring behind both cheeks & crown
    for (const side of [-1, 1]) {
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.2, 0.22, 0.1),
          new THREE.Vector3(side * 0.34, 0.26, -0.14),
          new THREE.Vector3(side * 0.28, 0.2, -0.38),
        ],
        0.072,
        mats,
        { flutes: 3, ringCount: 4, hullOffset: 0.011 },
      );
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.22, 0.06, 0.14),
          new THREE.Vector3(side * 0.36, -0.06, -0.06),
          new THREE.Vector3(side * 0.32, -0.22, -0.28),
        ],
        0.074,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.15, y: 0.13, z: 0.395, sx: 1.06, sy: 0.44, rz: -0.4 },
        { x: 0.15, y: 0.13, z: 0.395, sx: 1.06, sy: 0.44, rz: 0.4 },
      ],
      mats,
    );
    markingZ = 0.44;
  } else if (maskStyle === 'gorillaSnout') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'brute',
      width: 0.46,
      height: 0.46,
      depth: 0.45,
      browOverhang: 0.195,
      cheekFlare: 0.18,
      snoutLength: 0.23,
      jawWidth: 0.88,
      crownCrest: 0.17,
      eyeY: 0.18,
      eyeSpacing: 0.36,
      eyeDepth: 0.18,
      crackSeed: 4.4,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.08, 0.08],
      hullOffset: 0.017,
    });
    // Heavy armored supraorbital gorilla brow bar + sagittal bone crest + twin maxillary canine buttresses
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(-0.34, 0.22, 0.28),
        new THREE.Vector3(0, 0.26, 0.52),
        new THREE.Vector3(0.34, 0.22, 0.28),
      ],
      0.072,
      mats,
      { name: 'Mask_GorillaBrowBar', flutes: 4, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.011 },
    );
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.28, 0.36),
        new THREE.Vector3(0, 0.56, 0.12),
        new THREE.Vector3(0, 0.48, -0.24),
      ],
      0.068,
      mats,
      { name: 'Mask_SagittalCrest', flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.01 },
    );
    for (const side of [-1, 1]) {
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.22, 0.06, 0.42),
          new THREE.Vector3(side * 0.34, -0.08, 0.36),
          new THREE.Vector3(side * 0.38, -0.14, 0.12),
        ],
        0.056,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.165, y: 0.145, z: 0.47, sx: 0.96, sy: 0.46, rz: -0.22 },
        { x: 0.165, y: 0.145, z: 0.47, sx: 0.96, sy: 0.46, rz: 0.22 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      {
        width: 0.49,
        height: 0.225,
        zFront: 0.57,
        yCenter: -0.15,
        toothCount: 10,
        arcDepth: 0.17,
        jawOpen: 0.044,
      },
      mats,
    );
    // Twin curved lower ivory war-tusks mounted cleanly inside `Mask_LowerTeeth` so they swing with the lower jaw!
    for (const side of [-1, 1]) {
      const hp = jawParts.hingePivot;
      const tusk = addFlutedHorn(
        jawParts.lowerTeethGroup,
        [
          new THREE.Vector3(side * 0.22 - hp.x, -0.23 - hp.y, 0.45 - hp.z),
          new THREE.Vector3(side * 0.29 - hp.x, -0.12 - hp.y, 0.56 - hp.z),
          new THREE.Vector3(side * 0.25 - hp.x, 0.04 - hp.y, 0.59 - hp.z),
        ],
        0.056,
        mats,
        {
          name: side < 0 ? 'LowerWarTusk_L' : 'LowerWarTusk_R',
          flutes: 4,
          ringCount: 4,
          hullOffset: 0.011,
        },
      );
      tusk.userData.weaponPart = 'lowerTooth';
      jawParts.lowerToothMeshes.push(tusk);
    }
    maxOpenRad = 0.62;
    markingZ = 0.52;
  } else if (maskStyle === 'fangSerpent') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'predator',
      width: 0.37,
      height: 0.46,
      depth: 0.46,
      browOverhang: 0.14,
      cheekFlare: 0.16,
      snoutLength: 0.23,
      jawWidth: 0.55,
      crownCrest: 0.11,
      eyeY: 0.14,
      eyeSpacing: 0.36,
      eyeDepth: 0.17,
      crackSeed: 5.2,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.08, 0.08],
      hullOffset: 0.016,
    });
    // Central diamond serpent-crown scale crest + layered alternating bone/boneShade cobra-hood ruff ribs
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.12, 0.48),
        new THREE.Vector3(0, 0.36, 0.44),
        new THREE.Vector3(0, 0.62, 0.18),
      ],
      0.046,
      mats,
      { name: 'Mask_SerpentCrownKeel', flutes: 4, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.008 },
    );
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const isMain = i % 2 === 0;
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(Math.cos(a) * 0.23, 0.08 + Math.sin(a) * 0.24, 0.0),
          new THREE.Vector3(
            Math.cos(a) * (isMain ? 0.52 : 0.42),
            0.08 + Math.sin(a) * (isMain ? 0.49 : 0.4),
            isMain ? -0.18 : -0.12,
          ),
        ],
        isMain ? 0.074 : 0.052,
        mats,
        { flutes: 3, ringCount: 4, mat: isMain ? mats.boneSculpted : mats.boneShadeSculpted },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.148, y: 0.135, z: 0.485, sx: 1.08, sy: 0.56, rz: -0.42 },
        { x: 0.148, y: 0.135, z: 0.485, sx: 1.08, sy: 0.56, rz: 0.42 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.32, height: 0.16, zFront: 0.55, yCenter: -0.14, toothCount: 8, arcDepth: 0.15, jawOpen: 0.036 },
      mats,
    );
    // Signature twin long curved venom saber fangs + secondary rear venom needles mounted cleanly inside `Mask_UpperTeeth`!
    for (const side of [-1, 1]) {
      const up = jawParts.upperPivot;
      const saber = addFlutedHorn(
        jawParts.upperTeethGroup,
        [
          new THREE.Vector3(side * 0.115 - up.x, -0.13 - up.y, 0.44 - up.z),
          new THREE.Vector3(side * 0.125 - up.x, -0.39 - up.y, 0.5 - up.z),
          new THREE.Vector3(side * 0.105 - up.x, -0.62 - up.y, 0.42 - up.z),
        ],
        0.058,
        mats,
        {
          name: side < 0 ? 'UpperVenomFang_L' : 'UpperVenomFang_R',
          flutes: 3,
          ringCount: 3,
          hullOffset: 0.012,
        },
      );
      saber.userData.weaponPart = 'upperTooth';
      jawParts.upperToothMeshes.push(saber);

      const rearFang = addFlutedHorn(
        jawParts.upperTeethGroup,
        [
          new THREE.Vector3(side * 0.145 - up.x, -0.12 - up.y, 0.36 - up.z),
          new THREE.Vector3(side * 0.15 - up.x, -0.31 - up.y, 0.39 - up.z),
        ],
        0.036,
        mats,
        {
          name: side < 0 ? 'UpperRearVenomFang_L' : 'UpperRearVenomFang_R',
          flutes: 3,
          ringCount: 2,
          mat: mats.boneShadeSculpted,
          outline: 'none',
        },
      );
      rearFang.userData.weaponPart = 'upperTooth';
      jawParts.upperToothMeshes.push(rearFang);
    }
    maxOpenRad = 0.64;
    markingZ = 0.52;
  } else if (maskStyle === 'predatorFeline') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'predator',
      width: 0.4,
      height: 0.4,
      depth: 0.51,
      browOverhang: 0.155,
      cheekFlare: 0.16,
      snoutLength: 0.23,
      jawWidth: 0.65,
      crownCrest: 0.1,
      eyeY: 0.15,
      eyeSpacing: 0.38,
      eyeDepth: 0.165,
      crackSeed: 6.3,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.06, 0.1],
      hullOffset: 0.016,
    });
    // Central predatory nasal-to-brow bone keel ridge (Pantera-class skull chamfer)
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.02, 0.58),
        new THREE.Vector3(0, 0.22, 0.52),
        new THREE.Vector3(0, 0.4, 0.26),
      ],
      0.036,
      mats,
      { name: 'Mask_FelineNasalKeel', flutes: 3, ringCount: 3, mat: mats.boneSculpted, hullOffset: 0.008 },
    );
    for (const side of [-1, 1]) {
      // Swept predatory feline bone ear-horns + sharp zygomatic cheek blades
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.2, 0.24, 0.04),
          new THREE.Vector3(side * 0.36, 0.46, -0.15),
          new THREE.Vector3(side * 0.42, 0.58, -0.34),
        ],
        0.094,
        mats,
        { flutes: 3, ringCount: 4 },
      );
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.28, -0.02, 0.18),
          new THREE.Vector3(side * 0.46, -0.06, -0.12),
          new THREE.Vector3(side * 0.4, -0.02, -0.34),
        ],
        0.066,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.155, y: 0.125, z: 0.53, sx: 1.12, sy: 0.5, rz: -0.34 },
        { x: 0.155, y: 0.125, z: 0.53, sx: 1.12, sy: 0.5, rz: 0.34 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      {
        width: 0.41,
        height: 0.195,
        zFront: 0.62,
        yCenter: -0.13,
        toothCount: 8,
        arcDepth: 0.15,
        jawOpen: 0.044,
      },
      mats,
    );
    // Grimmjow-style articulated mandibular cheek sabre-guards sweeping upward along the lower jaw corners
    for (const side of [-1, 1]) {
      const hp = jawParts.hingePivot;
      addFlutedHorn(
        jawParts.lowerJawBoneGroup,
        [
          new THREE.Vector3(side * 0.2 - hp.x, -0.22 - hp.y, 0.46 - hp.z),
          new THREE.Vector3(side * 0.26 - hp.x, -0.08 - hp.y, 0.36 - hp.z),
          new THREE.Vector3(side * 0.28 - hp.x, 0.04 - hp.y, 0.22 - hp.z),
        ],
        0.048,
        mats,
        {
          name: side < 0 ? 'LowerMandible_SabreGuard_L' : 'LowerMandible_SabreGuard_R',
          flutes: 3,
          ringCount: 3,
          mat: mats.boneSculpted,
          hullOffset: 0.009,
        },
      );
    }
    maxOpenRad = 0.62;
    markingZ = 0.57;
  } else if (maskStyle === 'bullMinotaur') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'brute',
      width: 0.45,
      height: 0.47,
      depth: 0.51,
      browOverhang: 0.175,
      cheekFlare: 0.17,
      snoutLength: 0.25,
      jawWidth: 0.68,
      crownCrest: 0.12,
      eyeY: 0.16,
      eyeSpacing: 0.42,
      eyeDepth: 0.17,
      crackSeed: 7.4,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.06, 0.12],
      hullOffset: 0.017,
    });
    // Heavy beveled frontal bone horn-boss + armored nasal bridge spine + obsidian horn-root collars
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(-0.32, 0.28, 0.2),
        new THREE.Vector3(0, 0.31, 0.32),
        new THREE.Vector3(0.32, 0.28, 0.2),
      ],
      0.088,
      mats,
      { flutes: 4, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.012 },
    );
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.02, 0.58),
        new THREE.Vector3(0, 0.28, 0.46),
        new THREE.Vector3(0, 0.44, 0.24),
      ],
      0.054,
      mats,
      { name: 'Mask_MinotaurNasalArmor', flutes: 4, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
    );
    for (const side of [-1, 1]) {
      addHollowMesh(craniumGroup, createSculptedJointGeometry(0.118, 'wrist'), mats.carapaceSculpted, mats, {
        name: side < 0 ? 'Mask_BullHornSocket_L' : 'Mask_BullHornSocket_R',
        pos: [side * 0.24, 0.25, 0.09],
        rot: [0.2, 0, side * -0.55],
        scale: [1.1, 0.72, 1.1],
        outline: 'none',
      });
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.24, 0.25, 0.09),
          new THREE.Vector3(side * 0.66, 0.35, 0.19),
          new THREE.Vector3(side * 0.64, 0.72, 0.38),
        ],
        0.114,
        mats,
        { flutes: 6, ringCount: 10 },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.195, y: 0.125, z: 0.5, sx: 0.88, sy: 0.5, rz: -0.24 },
        { x: 0.195, y: 0.125, z: 0.5, sx: 0.88, sy: 0.5, rz: 0.24 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.4, height: 0.185, zFront: 0.66, yCenter: -0.17, toothCount: 8, arcDepth: 0.14, jawOpen: 0.036 },
      mats,
    );
    maxOpenRad = 0.58;
    markingZ = 0.55;
  } else if (maskStyle === 'insectMandible') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'insect',
      width: 0.37,
      height: 0.45,
      depth: 0.41,
      browOverhang: 0.16,
      cheekFlare: 0.16,
      snoutLength: 0.15,
      jawWidth: 0.48,
      crownCrest: 0.13,
      eyeY: 0.16,
      eyeSpacing: 0.4,
      eyeDepth: 0.155,
      crackSeed: 8.1,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.08, 0.06],
      hullOffset: 0.016,
    });
    // Armored chitin forehead visor crest sweeping down between the 4 compound eyes
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.06, 0.44),
        new THREE.Vector3(0, 0.28, 0.45),
        new THREE.Vector3(0, 0.5, 0.26),
      ],
      0.044,
      mats,
      { flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.009 },
    );

    // Inner buccal serrated fangs + articulated lower jaw tucked inside the dark oral maw
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      {
        width: 0.26,
        height: 0.145,
        zFront: 0.405,
        yCenter: -0.16,
        toothCount: 6,
        arcDepth: 0.11,
        jawOpen: 0.025,
        addChinMandible: true,
        addNasalAndCheekSeams: false,
      },
      mats,
    );

    // Articulated lateral scissoring weapon pincer mandibles pivoted right at the cheek roots!
    for (const side of [-1, 1]) {
      const px = side * 0.16;
      const py = -0.08;
      const pz = 0.27;
      const pincerPivot = new THREE.Group();
      pincerPivot.name = side < 0 ? 'Mask_PincerPivot_L' : 'Mask_PincerPivot_R';
      pincerPivot.userData.weaponPart = 'mandiblePincer';
      pincerPivot.position.set(px, py, pz);

      // Heavy outer pincer mandible
      const outerPincer = addFlutedHorn(
        pincerPivot,
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(side * 0.35 - px, -0.2 - py, 0.49 - pz),
          new THREE.Vector3(side * 0.1 - px, -0.32 - py, 0.66 - pz),
        ],
        0.068,
        mats,
        {
          name: side < 0 ? 'MandiblePincerOuter_L' : 'MandiblePincerOuter_R',
          flutes: 3,
          ringCount: 5,
        },
      );
      outerPincer.userData.weaponPart = 'mandiblePincer';

      // Inner secondary slicing mandible
      const innerPincer = addFlutedHorn(
        pincerPivot,
        [
          new THREE.Vector3(side * 0.08 - px, -0.14 - py, 0.33 - pz),
          new THREE.Vector3(side * 0.14 - px, -0.24 - py, 0.49 - pz),
          new THREE.Vector3(side * 0.04 - px, -0.3 - py, 0.55 - pz),
        ],
        0.038,
        mats,
        {
          name: side < 0 ? 'MandiblePincerInner_L' : 'MandiblePincerInner_R',
          flutes: 3,
          ringCount: 3,
          mat: mats.boneShadeSculpted,
        },
      );
      innerPincer.userData.weaponPart = 'mandiblePincer';

      // Serrated biting saw-teeth along the inner edge of the outer pincer blade
      for (let k = 0; k < 2; k++) {
        const u = 0.36 + k * 0.28;
        const tx = THREE.MathUtils.lerp(0, side * 0.22 - px, u);
        const ty = THREE.MathUtils.lerp(0, -0.25 - py, u);
        const tz = THREE.MathUtils.lerp(0, 0.56 - pz, u);
        const sawTooth = addHollowMesh(
          pincerPivot,
          createSculptedToothGeometry(0.022, 0.068, 0.008),
          mats.boneSculpted,
          mats,
          {
            name: `MandiblePincerTooth_${side < 0 ? 'L' : 'R'}_${k}`,
            pos: [tx - side * 0.035, ty, tz],
            rot: [0.15, side * 0.3, side * -1.25],
            outline: 'none',
          },
        );
        sawTooth.userData.weaponPart = 'mandiblePincer';
      }

      head.add(pincerPivot);
      if (side < 0) pincerLeftPivot = pincerPivot;
      else pincerRightPivot = pincerPivot;

      // Swept chitin antennae remain on static cranium plate
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.1, 0.34, 0.15),
          new THREE.Vector3(side * 0.29, 0.69, 0.27),
          new THREE.Vector3(side * 0.45, 0.88, 0.12),
        ],
        0.036,
        mats,
        { flutes: 4, ringCount: 6, mat: mats.boneShadeSculpted },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.176, y: 0.122, z: 0.438, sx: 1.06, sy: 0.62, rz: -0.38 },
        { x: 0.176, y: 0.122, z: 0.438, sx: 1.06, sy: 0.62, rz: 0.38 },
        { x: -0.126, y: 0.334, z: 0.428, sx: 0.58, sy: 0.46, rz: -0.24 },
        { x: 0.126, y: 0.334, z: 0.428, sx: 0.58, sy: 0.46, rz: 0.24 },
      ],
      mats,
    );
    maxOpenRad = 0.62;
    maxPincerSpreadRad = 0.52;
    markingZ = 0.44;
  } else if (maskStyle === 'oniSplitJaw') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'brute',
      width: 0.43,
      height: 0.46,
      depth: 0.41,
      browOverhang: 0.165,
      cheekFlare: 0.18,
      snoutLength: 0.17,
      jawWidth: 0.82,
      crownCrest: 0.11,
      eyeY: 0.14,
      eyeSpacing: 0.38,
      eyeDepth: 0.175,
      crackSeed: 9.2,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.08, 0.06],
      hullOffset: 0.016,
    });
    // Central Oni third-eye forehead horn-boss + twin angled temple horns + jagged lateral cheek spurs
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.24, 0.34),
        new THREE.Vector3(0, 0.38, 0.44),
        new THREE.Vector3(0, 0.52, 0.38),
      ],
      0.048,
      mats,
      { name: 'Mask_OniThirdEyeHorn', flutes: 4, ringCount: 3, mat: mats.carapaceSculpted, hullOffset: 0.009 },
    );
    for (const side of [-1, 1]) {
      // Twin short angled Oni brow horns jutting forward above the temples
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.18, 0.3, 0.22),
          new THREE.Vector3(side * 0.28, 0.48, 0.34),
          new THREE.Vector3(side * 0.25, 0.64, 0.32),
        ],
        0.066,
        mats,
        { flutes: 4, ringCount: 5, mat: mats.boneShadeSculpted },
      );
      // Jagged lateral zygomatic demon cheek-spurs
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.26, -0.02, 0.22),
          new THREE.Vector3(side * 0.44, -0.06, 0.08),
          new THREE.Vector3(side * 0.48, 0.02, -0.1),
        ],
        0.056,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.155, y: 0.125, z: 0.415, sx: 1.05, sy: 0.52, rz: -0.36 },
        { x: 0.155, y: 0.125, z: 0.415, sx: 1.05, sy: 0.52, rz: 0.36 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      {
        width: 0.45,
        height: 0.2,
        zFront: 0.49,
        yCenter: -0.16,
        toothCount: 10,
        arcDepth: 0.16,
        jawOpen: 0.048,
        splitChin: true,
      },
      mats,
    );
    // Twin fierce upward-curling Oni war-tusks mounted cleanly inside `Mask_LowerTeeth` so they swing with the split jaw!
    for (const side of [-1, 1]) {
      const hp = jawParts.hingePivot;
      const tusk = addFlutedHorn(
        jawParts.lowerTeethGroup,
        [
          new THREE.Vector3(side * 0.2 - hp.x, -0.24 - hp.y, 0.35 - hp.z),
          new THREE.Vector3(side * 0.35 - hp.x, -0.08 - hp.y, 0.5 - hp.z),
          new THREE.Vector3(side * 0.29 - hp.x, 0.18 - hp.y, 0.52 - hp.z),
        ],
        0.06,
        mats,
        {
          name: side < 0 ? 'LowerWarTusk_L' : 'LowerWarTusk_R',
          flutes: 4,
          ringCount: 5,
        },
      );
      tusk.userData.weaponPart = 'lowerTooth';
      jawParts.lowerToothMeshes.push(tusk);
    }
    maxOpenRad = 0.62;
    markingZ = 0.46;
  } else if (maskStyle === 'crownedSkull') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'humanoid',
      width: 0.39,
      height: 0.48,
      depth: 0.4,
      browOverhang: 0.155,
      cheekFlare: 0.18,
      snoutLength: 0.14,
      jawWidth: 0.62,
      crownCrest: 0.11,
      eyeY: 0.12,
      eyeSpacing: 0.35,
      eyeDepth: 0.185,
      crackSeed: 10.6,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.06, 0.06],
      hullOffset: 0.016,
    });
    // Sculpted dual-tone ivory & obsidian gothic bone diadem circlet wrapping cleanly above the forehead!
    addCurvedTube(
      craniumGroup,
      [
        new THREE.Vector3(-0.34, 0.3, -0.05),
        new THREE.Vector3(-0.24, 0.34, 0.28),
        new THREE.Vector3(0, 0.37, 0.41),
        new THREE.Vector3(0.24, 0.34, 0.28),
        new THREE.Vector3(0.34, 0.3, -0.05),
      ],
      0.042,
      mats.bone,
      mats,
      { tubularSegments: 18, radialSegments: 8, hullOffset: 0.009 },
    );
    addCurvedTube(
      craniumGroup,
      [
        new THREE.Vector3(-0.32, 0.27, -0.04),
        new THREE.Vector3(-0.22, 0.31, 0.27),
        new THREE.Vector3(0, 0.33, 0.39),
        new THREE.Vector3(0.22, 0.31, 0.27),
        new THREE.Vector3(0.32, 0.27, -0.04),
      ],
      0.026,
      mats.carapaceSculpted,
      mats,
      { tubularSegments: 14, radialSegments: 6, outline: 'none' },
    );
    // Central obsidian & bone diamond diadem crest jewel anchoring the front of the crown
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.24, 0.41),
        new THREE.Vector3(0, 0.38, 0.46),
        new THREE.Vector3(0, 0.52, 0.41),
      ],
      0.048,
      mats,
      { name: 'Mask_CrownForeheadCrest', flutes: 4, ringCount: 3, mat: mats.carapaceSculpted, hullOffset: 0.008 },
    );
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.35;
      const h = i === 0 ? 0.54 : 0.4 - Math.abs(i) * 0.042;
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(Math.sin(a) * 0.29, 0.32, Math.cos(a) * 0.26 + 0.05),
          new THREE.Vector3(Math.sin(a) * 0.37, 0.36 + h, Math.cos(a) * 0.32 + 0.03),
        ],
        i === 0 ? 0.066 : 0.052,
        mats,
        { flutes: 4, ringCount: 4, mat: i % 2 === 0 ? mats.boneSculpted : mats.boneShadeSculpted },
      );
    }
    // Swept regal zygomatic cheek-fins framing the Barragan-class sovereign skull
    for (const side of [-1, 1]) {
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.24, 0.02, 0.18),
          new THREE.Vector3(side * 0.42, 0.06, -0.02),
          new THREE.Vector3(side * 0.38, 0.14, -0.24),
        ],
        0.054,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.145, y: 0.115, z: 0.4, sx: 1.04, sy: 0.68, rz: -0.22 },
        { x: 0.145, y: 0.115, z: 0.4, sx: 1.04, sy: 0.68, rz: 0.22 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.39, height: 0.19, zFront: 0.46, yCenter: -0.16, toothCount: 10, arcDepth: 0.14, jawOpen: 0.032 },
      mats,
    );
    markingZ = 0.44;
  } else if (maskStyle === 'cyclopsVisor') {
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'elongated',
      width: 0.41,
      height: 0.48,
      depth: 0.4,
      browOverhang: 0.175,
      cheekFlare: 0.15,
      snoutLength: 0.15,
      jawWidth: 0.64,
      crownCrest: 0.14,
      eyeY: 0.14,
      eyeSpacing: 0.0,
      eyeDepth: 0.19,
      crackSeed: 11.4,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.08, 0.06],
      hullOffset: 0.016,
    });
    // Beveled overhanging bone visor brow hood + lower visor sill + central forehead blade + lateral ear-fins
    addCurvedTube(
      craniumGroup,
      [
        new THREE.Vector3(-0.32, 0.22, 0.24),
        new THREE.Vector3(-0.14, 0.26, 0.44),
        new THREE.Vector3(0, 0.25, 0.49),
        new THREE.Vector3(0.14, 0.26, 0.44),
        new THREE.Vector3(0.32, 0.22, 0.24),
      ],
      0.044,
      mats.bone,
      mats,
      { tubularSegments: 16, radialSegments: 8, hullOffset: 0.009 },
    );
    addCurvedTube(
      craniumGroup,
      [
        new THREE.Vector3(-0.20, 0.14, 0.36),
        new THREE.Vector3(0, 0.14, 0.425),
        new THREE.Vector3(0.20, 0.14, 0.36),
      ],
      0.036,
      mats.abyss,
      mats,
      { tubularSegments: 16, radialSegments: 8, outline: 'none' },
    );
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.24, 0.46),
        new THREE.Vector3(0, 0.48, 0.36),
        new THREE.Vector3(0, 0.64, 0.14),
      ],
      0.044,
      mats,
      { name: 'Mask_VisorCrest', flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.009 },
    );
    for (const side of [-1, 1]) {
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.26, 0.14, 0.22),
          new THREE.Vector3(side * 0.48, 0.22, 0.02),
          new THREE.Vector3(side * 0.44, 0.28, -0.22),
        ],
        0.056,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.009 },
      );
    }
    addSculptedEyes(craniumGroup, [{ x: 0, y: 0.138, z: 0.476, sx: 1.62, sy: 0.72, rz: 0 }], mats);
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.39, height: 0.17, zFront: 0.465, yCenter: -0.15, toothCount: 8, arcDepth: 0.14, jawOpen: 0.03 },
      mats,
    );
    markingZ = 0.45;
  } else {
    // 'tricornPlate'
    const skullGeo = createSculptedSkullGeometry({
      profileMode: 'insect',
      width: 0.45,
      height: 0.48,
      depth: 0.4,
      browOverhang: 0.165,
      cheekFlare: 0.19,
      snoutLength: 0.16,
      jawWidth: 0.56,
      crownCrest: 0.15,
      eyeY: 0.14,
      eyeSpacing: 0.38,
      eyeDepth: 0.17,
      flatFace: 0.38,
      crackSeed: 12.8,
    });
    addHollowMesh(craniumGroup, skullGeo, mats.maskFaceSculpted, mats, {
      name: 'Mask_FacePlate',
      pos: [0, 0.08, 0.07],
      hullOffset: 0.017,
    });
    // Dramatic central kabuto bone V-crest blade + obsidian backing crest + twin flaring brow & cheek armor wings!
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.24, 0.36),
        new THREE.Vector3(0, 0.52, 0.4),
        new THREE.Vector3(0, 0.76, 0.26),
      ],
      0.068,
      mats,
      { flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.011 },
    );
    addFlutedHorn(
      craniumGroup,
      [
        new THREE.Vector3(0, 0.22, 0.32),
        new THREE.Vector3(0, 0.46, 0.34),
        new THREE.Vector3(0, 0.66, 0.2),
      ],
      0.048,
      mats,
      { name: 'Mask_KabutoShadowCrest', flutes: 3, ringCount: 3, mat: mats.carapaceSculpted, outline: 'none' },
    );
    for (const side of [-1, 1]) {
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.22, 0.24, 0.14),
          new THREE.Vector3(side * 0.5, 0.44, 0.09),
          new THREE.Vector3(side * 0.68, 0.64, -0.04),
        ],
        0.098,
        mats,
        { flutes: 3, ringCount: 4 },
      );
      addFlutedHorn(
        craniumGroup,
        [
          new THREE.Vector3(side * 0.26, -0.02, 0.16),
          new THREE.Vector3(side * 0.44, -0.08, 0.0),
          new THREE.Vector3(side * 0.42, -0.14, -0.2),
        ],
        0.064,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted },
      );
    }
    addSculptedEyes(
      craniumGroup,
      [
        { x: -0.155, y: 0.125, z: 0.405, sx: 1.02, sy: 0.46, rz: -0.28 },
        { x: 0.155, y: 0.125, z: 0.405, sx: 1.02, sy: 0.46, rz: 0.28 },
      ],
      mats,
    );
    jawParts = addSculptedFangJaw(
      head,
      craniumGroup,
      { width: 0.38, height: 0.175, zFront: 0.455, yCenter: -0.17, toothCount: 8, arcDepth: 0.14, jawOpen: 0.032 },
      mats,
    );
    // Twin articulated kabuto mandibular mempo cheek-guards on `Mask_LowerJawBone`
    for (const side of [-1, 1]) {
      const hp = jawParts.hingePivot;
      addFlutedHorn(
        jawParts.lowerJawBoneGroup,
        [
          new THREE.Vector3(side * 0.16 - hp.x, -0.24 - hp.y, 0.38 - hp.z),
          new THREE.Vector3(side * 0.26 - hp.x, -0.14 - hp.y, 0.26 - hp.z),
        ],
        0.044,
        mats,
        {
          name: side < 0 ? 'LowerMandible_MempoGuard_L' : 'LowerMandible_MempoGuard_R',
          flutes: 3,
          ringCount: 2,
          mat: mats.boneShadeSculpted,
          outline: 'none',
        },
      );
    }
    markingZ = 0.44;
  }

  addMaskMarkings(craniumGroup, marking, markingZ, mats);
  addMaskHorns(craniumGroup, hornStyle, mats);

  const jawRig: HollowJawRig = {
    maskRoot: head,
    craniumGroup,
    oralCavityGroup: jawParts.oralCavityGroup,
    upperTeethGroup: jawParts.upperTeethGroup,
    lowerJawPivot: jawParts.lowerJawPivot,
    lowerJawBoneGroup: jawParts.lowerJawBoneGroup,
    lowerTeethGroup: jawParts.lowerTeethGroup,
    pincerLeftPivot,
    pincerRightPivot,
    upperToothMeshes: jawParts.upperToothMeshes,
    lowerToothMeshes: jawParts.lowerToothMeshes,
    maxOpenRad,
    maxPincerSpreadRad,
    baseHeadRotX: 0,
    baseHeadRotY: 0,
    restUpperTeethPosY: jawParts.upperTeethGroup.position.y,
    restOralScaleY: jawParts.oralCavityGroup.scale.y,
  };

  return { head, jawRig };
}

// ============================================================================
// 2. SIGNATURE HOLLOW FEATURES (CRATERED HOLE, HANDS, WEAPONS, WINGS, TAILS)
// ============================================================================

function buildHoleBasis(normalDir: THREE.Vector3): {
  right: THREE.Vector3;
  up: THREE.Vector3;
  normal: THREE.Vector3;
} {
  const normal = normalDir.clone().normalize();
  const refUp = Math.abs(normal.y) > 0.92 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(refUp, normal).normalize();
  const up = new THREE.Vector3().crossVectors(normal, right).normalize();
  return { right, up, normal };
}

function addHollowHole(
  parent: THREE.Object3D,
  pos: THREE.Vector3,
  normalDir: THREE.Vector3,
  radius: number,
  mats: HollowCreatureMaterials,
  options: { curveX?: number; curveY?: number; isExit?: boolean } = {},
) {
  const curveX = options.curveX ?? 0.14;
  const curveY = options.curveY ?? 0.08;
  const isExit = options.isExit ?? false;
  const { right, up, normal } = buildHoleBasis(normalDir);

  const holeGroup = new THREE.Group();
  holeGroup.name = isExit ? 'HollowHole_Exit' : 'HollowHole';
  holeGroup.position.copy(pos);
  holeGroup.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));

  // 1. Sleek torso-conformed rolled necrotic torn-flesh crater collar melting seamlessly into chest/back skin
  addHollowMesh(
    holeGroup,
    createSculptedHollowHoleRimGeometry(radius, { curveX, curveY, layer: 'outerFlesh' }),
    mats.skinDarkSculpted,
    mats,
    {
      name: isExit ? 'HollowHole_ExitFleshRim' : 'HollowHole_FleshRim',
      hullOffset: 0.005,
    },
  );

  // 2. Recessed fractured sternum-bone inner bevel collar tucked cleanly inside the torn flesh lip
  addHollowMesh(
    holeGroup,
    createSculptedHollowHoleRimGeometry(radius, { curveX, curveY, layer: 'innerBoneCollar' }),
    mats.boneShadeSculpted,
    mats,
    {
      name: isExit ? 'HollowHole_ExitBoneCollar' : 'HollowHole_BoneCollar',
      outline: 'none',
    },
  );

  // 3. Watertight conformed elliptical aperture core driving the 3D ray-cylinder parallax through-body portal shader!
  //    Built at unit radius and uniformly scaled by [radius, radius, radius] so shader local coordinates stay exact.
  addHollowMesh(
    holeGroup,
    createSculptedHollowVoidApertureGeometry(1.0, { curveX, curveY }),
    mats.hollowVoid,
    mats,
    {
      name: isExit ? 'HollowHole_VoidExit' : 'HollowHole_VoidCore',
      scale: [radius, radius, radius],
      outline: 'none',
    },
  );

  parent.add(holeGroup);
}

function collectTorsoHoleTargetMeshes(parent: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  const visit = (obj: THREE.Object3D) => {
    if (
      obj.name === 'Head_NeckPivot' ||
      obj.name.startsWith('HollowMask_') ||
      obj.name.startsWith('HollowHole')
    ) {
      return;
    }
    if (obj instanceof THREE.Mesh && !obj.userData?.isInkOutline && obj.geometry) {
      meshes.push(obj);
    }
    for (const child of obj.children) {
      visit(child);
    }
  };
  visit(parent);
  return meshes;
}

function sampleTorsoSurfaceForHole(
  parent: THREE.Object3D,
  meshes: THREE.Mesh[],
  anchorLocal: THREE.Vector3,
  desiredDirLocal: THREE.Vector3,
  radius: number,
  fallbackDepthOffset: number,
): { pos: THREE.Vector3; normal: THREE.Vector3; curveX: number; curveY: number; hit: boolean } {
  const dir = desiredDirLocal.clone().normalize();
  parent.updateMatrixWorld(true);
  const parentMat = parent.matrixWorld;
  const invParent = parentMat.clone().invert();
  const invParentNorm = new THREE.Matrix3().getNormalMatrix(invParent);

  const raycaster = new THREE.Raycaster();
  const toWorldPoint = (p: THREE.Vector3) => p.clone().applyMatrix4(parentMat);
  const toWorldDir = (v: THREE.Vector3) => v.clone().transformDirection(parentMat).normalize();

  const startLocal = anchorLocal.clone().addScaledVector(dir, 2.6);
  raycaster.set(toWorldPoint(startLocal), toWorldDir(dir.clone().negate()));
  const hits = raycaster.intersectObjects(meshes, false);

  if (hits.length === 0) {
    return {
      pos: anchorLocal.clone().addScaledVector(dir, fallbackDepthOffset),
      normal: dir,
      curveX: 0.14,
      curveY: 0.08,
      hit: false,
    };
  }

  const first = hits[0];
  const hitLocal = first.point.clone().applyMatrix4(invParent);
  const hitNormalLocal = dir.clone();
  if (first.face) {
    const meshNormMat = new THREE.Matrix3().getNormalMatrix(first.object.matrixWorld);
    const worldNorm = first.face.normal.clone().applyMatrix3(meshNormMat).normalize();
    hitNormalLocal.copy(worldNorm).applyMatrix3(invParentNorm).normalize();
    if (hitNormalLocal.dot(dir) < 0) hitNormalLocal.negate();
  }

  // Keep centerline sternum/abdomen/throat/spine holes bilaterally symmetric so one pectoral/lat edge never tilts the hole!
  if (Math.abs(dir.x) < 0.05) {
    hitNormalLocal.x *= 0.12;
    hitNormalLocal.normalize();
  }
  const blendedNormal = hitNormalLocal.clone().multiplyScalar(0.55).addScaledVector(dir, 0.45).normalize();
  const { right, up, normal } = buildHoleBasis(blendedNormal);

  // Sample 12 points (8 outer perimeter + 4 mid-ring) to guarantee ZERO pectoral/lat clipping anywhere across the aperture!
  const probeDrop = (offsetLocal: THREE.Vector3): number | null => {
    const pStart = hitLocal.clone().add(offsetLocal).addScaledVector(normal, 1.35);
    raycaster.set(toWorldPoint(pStart), toWorldDir(normal.clone().negate()));
    const pHits = raycaster.intersectObjects(meshes, false);
    if (pHits.length === 0) return null;
    const pLocal = pHits[0].point.clone().applyMatrix4(invParent);
    return pLocal.sub(hitLocal).dot(normal);
  };

  const rxOuter = radius * 0.90;
  const ryOuter = radius * 1.12;
  const dPosX = probeDrop(right.clone().multiplyScalar(rxOuter));
  const dNegX = probeDrop(right.clone().multiplyScalar(-rxOuter));
  const dPosY = probeDrop(up.clone().multiplyScalar(ryOuter));
  const dNegY = probeDrop(up.clone().multiplyScalar(-ryOuter));
  const diagSamples = [
    probeDrop(right.clone().multiplyScalar(rxOuter * 0.72).addScaledVector(up, ryOuter * 0.72)),
    probeDrop(right.clone().multiplyScalar(-rxOuter * 0.72).addScaledVector(up, ryOuter * 0.72)),
    probeDrop(right.clone().multiplyScalar(rxOuter * 0.72).addScaledVector(up, -ryOuter * 0.72)),
    probeDrop(right.clone().multiplyScalar(-rxOuter * 0.72).addScaledVector(up, -ryOuter * 0.72)),
    probeDrop(right.clone().multiplyScalar(rxOuter * 0.45)),
    probeDrop(right.clone().multiplyScalar(-rxOuter * 0.45)),
    probeDrop(up.clone().multiplyScalar(ryOuter * 0.45)),
    probeDrop(up.clone().multiplyScalar(-ryOuter * 0.45)),
  ];

  // Lift aperture anchor cleanly ahead of ANY bulging pectoral, sternum ridge, or dorsal muscle across the full footprint
  let maxProtrusion = 0;
  for (const d of [dPosX, dNegX, dPosY, dNegY, ...diagSamples]) {
    if (d !== null && d > maxProtrusion) maxProtrusion = d;
  }
  const lift = maxProtrusion > 0.002 ? Math.min(maxProtrusion + 0.012, radius * 0.62) : 0.006;
  const finalPos = hitLocal.clone().addScaledVector(normal, lift);

  // Measure actual curvature drop relative to finalPos, using the *minimum* drop on each axis so neither side ever clips!
  const safeAxisDrop = (a: number | null, b: number | null, defaultDrop: number) => {
    const drops: number[] = [];
    if (a !== null) drops.push(lift - a);
    if (b !== null) drops.push(lift - b);
    if (drops.length === 0) return defaultDrop;
    // Use the tighter (smaller) drop so the more-protruding side (e.g. convex pec flank) is NEVER clipped!
    return Math.min(...drops);
  };

  const dropX = safeAxisDrop(dPosX, dNegX, radius * 0.10);
  const dropY = safeAxisDrop(dPosY, dNegY, radius * 0.06);
  const curveX = THREE.MathUtils.clamp(dropX / Math.max(1e-4, radius), 0.0, 0.28);
  const curveY = THREE.MathUtils.clamp(dropY / Math.max(1e-4, radius), 0.0, 0.20);

  return { pos: finalPos, normal, curveX, curveY, hit: true };
}

function placeHoleByPosition(
  parent: THREE.Object3D,
  holePosition: HollowHolePositionId,
  chestCenter: THREE.Vector3,
  chestWidth: number,
  chestHeight: number,
  mats: HollowCreatureMaterials,
  isFemale = false,
) {
  const r = THREE.MathUtils.clamp(chestWidth * 0.148, 0.18, 0.275);
  const torsoMeshes = collectTorsoHoleTargetMeshes(parent);

  let anchorLocal: THREE.Vector3;
  let desiredDir: THREE.Vector3;
  let holeRadius: number;
  let fallbackZ: number;
  let allowBackExit = true;

  if (holePosition === 'chestCenter') {
    // On female torsos, anchor chestCenter cleanly at the solar plexus right beneath the under-bust cleavage arch!
    const yOff = isFemale ? -chestHeight * 0.17 : chestHeight * 0.02;
    anchorLocal = new THREE.Vector3(chestCenter.x, chestCenter.y + yOff, chestCenter.z);
    desiredDir = new THREE.Vector3(0, isFemale ? -0.02 : 0.04, 1);
    holeRadius = r * (isFemale ? 1.02 : 1.12);
    fallbackZ = chestWidth * 0.22;
  } else if (holePosition === 'chestLeft') {
    const yOff = isFemale ? chestHeight * 0.14 : chestHeight * 0.01;
    anchorLocal = new THREE.Vector3(chestCenter.x - chestWidth * 0.16, chestCenter.y + yOff, chestCenter.z);
    desiredDir = new THREE.Vector3(-0.28, isFemale ? 0.12 : 0.03, 0.96);
    holeRadius = r * (isFemale ? 0.92 : 1.0);
    fallbackZ = chestWidth * 0.21;
  } else if (holePosition === 'chestRight') {
    const yOff = isFemale ? chestHeight * 0.14 : chestHeight * 0.01;
    anchorLocal = new THREE.Vector3(chestCenter.x + chestWidth * 0.16, chestCenter.y + yOff, chestCenter.z);
    desiredDir = new THREE.Vector3(0.28, isFemale ? 0.12 : 0.03, 0.96);
    holeRadius = r * (isFemale ? 0.92 : 1.0);
    fallbackZ = chestWidth * 0.21;
  } else if (holePosition === 'abdomen') {
    anchorLocal = new THREE.Vector3(chestCenter.x, chestCenter.y - chestHeight * 0.28, chestCenter.z);
    desiredDir = new THREE.Vector3(0, -0.04, 1);
    holeRadius = r * 0.98;
    fallbackZ = chestWidth * 0.16;
  } else if (holePosition === 'throatNeck') {
    anchorLocal = new THREE.Vector3(chestCenter.x, chestCenter.y + chestHeight * 0.3, chestCenter.z);
    desiredDir = new THREE.Vector3(0, 0.18, 0.98);
    holeRadius = r * 0.78;
    fallbackZ = chestWidth * 0.16;
  } else {
    anchorLocal = new THREE.Vector3(chestCenter.x + chestWidth * 0.31, chestCenter.y + chestHeight * 0.14, chestCenter.z);
    desiredDir = new THREE.Vector3(0.48, 0.14, 0.86);
    holeRadius = r * 0.88;
    fallbackZ = chestWidth * 0.15;
    allowBackExit = false;
  }

  const frontSample = sampleTorsoSurfaceForHole(
    parent,
    torsoMeshes,
    anchorLocal,
    desiredDir,
    holeRadius,
    fallbackZ,
  );

  addHollowHole(parent, frontSample.pos, frontSample.normal, holeRadius, mats, {
    curveX: frontSample.curveX,
    curveY: frontSample.curveY,
    isExit: false,
  });

  // Coaxial through-body exit crater on the opposite side of the torso so spinning to Back view reveals the true through-hole!
  if (allowBackExit && frontSample.hit) {
    const backDir = frontSample.normal.clone().negate();
    const backSample = sampleTorsoSurfaceForHole(
      parent,
      torsoMeshes,
      frontSample.pos.clone().addScaledVector(backDir, 0.35),
      backDir,
      holeRadius * 0.88,
      0.4,
    );
    const torsoThickness = frontSample.pos.clone().sub(backSample.pos).dot(frontSample.normal);
    if (backSample.hit && torsoThickness > 0.26 && torsoThickness < 2.8 && backSample.normal.dot(frontSample.normal) < -0.2) {
      addHollowHole(parent, backSample.pos, backSample.normal, holeRadius * 0.88, mats, {
        curveX: backSample.curveX,
        curveY: backSample.curveY,
        isExit: true,
      });
    }
  }
}

/**
 * Adds iconic Bleach-style ossified anatomical body accents (swept clavicle bone collar crests
 * & curved lateral rib-flank bone arches) embedded seamlessly into the torso so the ivory Hollow mask
 * connects organically with the sculpted muscular body!
 */
function addBleachTorsoBoneAccents(
  parent: THREE.Object3D,
  chestY: number,
  chestZ: number,
  chestHalfDepth: number,
  shX: number,
  hipY: number,
  pelvisZ: number,
  bulk: number,
  mats: HollowCreatureMaterials,
  options: {
    includeHipCrests?: boolean;
    includeDorsalSpine?: boolean;
    includeGorget?: boolean;
    includeWaistTassets?: boolean;
    includeChestHarness?: boolean;
    isFemale?: boolean;
    bustScale?: number;
  } = {},
) {
  const isFemale = Boolean(options.isFemale);
  const bustScale = options.bustScale ?? 1.2;

  // 0. High-backed fluted ossified bone cervical gorget framing the clavicle-to-neck yoke
  if (options.includeGorget !== false) {
    addHollowMesh(
      parent,
      createSculptedBoneGorgetGeometry(0.32 * bulk, 0.25 * bulk, 0.08 * bulk),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Torso_BoneGorget',
        pos: [0, chestY + 0.28 * bulk, chestZ + 0.01 * bulk],
        rot: [0.06, 0, 0],
        hullOffset: 0.006,
      },
    );
  }

  // 0b. Iconic Bleach Vasto-Lorde / Harribel-style sculpted under-bust bone demi-cups & cradle arches for Female Hollows
  if (isFemale) {
    const underY = chestY - 0.36 * bulk;
    const underFrontZ = chestZ + chestHalfDepth * (0.96 + 0.09 * bustScale);
    for (const s of [-1, 1] as const) {
      const sideTag = s < 0 ? 'L' : 'R';
      // Dual-tone obsidian under-cup backing + sculpted crescent bone demi-cup cradling the lower & outer breast contour
      addHollowMesh(
        parent,
        createSculptedUnderBustCupGeometry(0.44 * bulk, 0.26 * bulk, 0.16 * bulk, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Torso_UnderBustCupBacking_${sideTag}`,
          pos: [s * shX * 0.32, underY + 0.03 * bulk, underFrontZ - 0.04 * bulk],
          rot: [0.18, s * -0.16, s * 0.08],
          hullOffset: 0.005,
        },
      );
      addHollowMesh(
        parent,
        createSculptedUnderBustCupGeometry(0.41 * bulk, 0.24 * bulk, 0.165 * bulk, s),
        mats.boneSculpted,
        mats,
        {
          name: `Torso_UnderBustCup_${sideTag}`,
          pos: [s * shX * 0.33, underY + 0.025 * bulk, underFrontZ - 0.015 * bulk],
          rot: [0.18, s * -0.16, s * 0.08],
          hullOffset: 0.006,
        },
      );
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(s * 0.06 * bulk, underY + 0.05 * bulk, underFrontZ - 0.04 * bulk),
          new THREE.Vector3(s * shX * 0.35, underY - 0.05 * bulk, underFrontZ + 0.04 * bulk),
          new THREE.Vector3(s * shX * 0.64, underY + 0.08 * bulk, chestZ + chestHalfDepth * 0.26),
        ],
        0.048 * bulk,
        mats,
        {
          name: `Torso_UnderBustBoneArch_${sideTag}`,
          flutes: 3,
          ringCount: 4,
          mat: mats.boneShadeSculpted,
          hullOffset: 0.006,
        },
      );
      // Swept upper-collarbone Vasto-Lorde bone halter-arch framing the upper bust slope while leaving cleavage open
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(s * 0.14 * bulk, chestY + 0.16 * bulk, chestZ + chestHalfDepth * 0.72),
          new THREE.Vector3(s * shX * 0.46, chestY + 0.06 * bulk, chestZ + chestHalfDepth * 0.84),
          new THREE.Vector3(s * shX * 0.62, underY + 0.12 * bulk, chestZ + chestHalfDepth * 0.32),
        ],
        0.040 * bulk,
        mats,
        {
          name: `Torso_UpperBustCollar_${sideTag}`,
          flutes: 3,
          ringCount: 4,
          mat: mats.boneSculpted,
          hullOffset: 0.005,
        },
      );
    }
    addHollowMesh(
      parent,
      createSculptedBoneGuardGeometry(0.14 * bulk, 0.20 * bulk, 0.08 * bulk, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Torso_UnderBustSternumClasp',
        pos: [0, underY + 0.04 * bulk, underFrontZ - 0.02 * bulk],
        rot: [0.1, 0, Math.PI],
        hullOffset: 0.005,
      },
    );
  }

  for (const s of [-1, 1] as const) {
    // 1. Dual-tone obsidian clavicle-to-deltoid armor collar strap backing the ivory bone clavicle crest
    addFlutedHorn(
      parent,
      [
        new THREE.Vector3(s * 0.12 * bulk, chestY + 0.18 * bulk, chestZ + chestHalfDepth * 0.68),
        new THREE.Vector3(s * shX * 0.54, chestY + 0.23 * bulk, chestZ + chestHalfDepth * 0.44),
        new THREE.Vector3(s * shX * 0.88, chestY + 0.15 * bulk, chestZ - 0.04 * bulk),
      ],
      0.064 * bulk,
      mats,
      {
        name: `Torso_ObsidianCollarStrap_${s < 0 ? 'L' : 'R'}`,
        flutes: 3,
        ringCount: 4,
        mat: mats.carapaceSculpted,
        hullOffset: 0.006,
      },
    );
    // 1b. Swept skeletal clavicle bone collar hugging the upper pectoral-to-trapezius yoke
    addFlutedHorn(
      parent,
      [
        new THREE.Vector3(s * 0.14 * bulk, chestY + 0.24 * bulk, chestZ + chestHalfDepth * 0.64),
        new THREE.Vector3(s * shX * 0.56, chestY + 0.30 * bulk, chestZ + chestHalfDepth * 0.40),
        new THREE.Vector3(s * shX * 0.90, chestY + 0.22 * bulk, chestZ - 0.08 * bulk),
      ],
      0.058 * bulk,
      mats,
      { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.007 },
    );

    // 2. Twin sculpted lateral costal rib-armor ridges emerging organically from the lower pectoral flank
    for (let r = 0; r < 2; r++) {
      const ry = chestY - ((isFemale ? 0.38 : 0.24) + r * 0.18) * bulk;
      const ribSpan = shX * (0.76 - r * 0.10);
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(s * ribSpan * 0.54, ry + 0.02 * bulk, chestZ - chestHalfDepth * 0.26),
          new THREE.Vector3(s * ribSpan * 0.88, ry - 0.02 * bulk, chestZ + chestHalfDepth * 0.12),
          new THREE.Vector3(s * ribSpan * 0.62, ry - 0.08 * bulk, chestZ + chestHalfDepth * 0.48),
        ],
        (0.044 - r * 0.005) * bulk,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
      );
    }

    if (options.includeHipCrests !== false) {
      // 3. Sculpted lateral oblique/iliac bone flank crest wrapping smoothly around the waist-hip ridge
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(s * 0.20 * bulk, hipY + 0.09 * bulk, pelvisZ + 0.22 * bulk),
          new THREE.Vector3(s * 0.42 * bulk, hipY + 0.18 * bulk, pelvisZ + 0.05 * bulk),
          new THREE.Vector3(s * 0.34 * bulk, hipY + 0.22 * bulk, pelvisZ - 0.14 * bulk),
        ],
        0.050 * bulk,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.006 },
      );
    }

    // 3b. Sleek dual-tone 3-lame Bleach skeletal lateral hip-tasset fauld + dark obsidian anchor strap
    if (options.includeWaistTassets ?? options.includeHipCrests !== false) {
      const hipXMult = isFemale ? 1.12 : 1.0;
      addHollowMesh(
        parent,
        createSculptedWaistTassetGeometry(0.14 * bulk, 0.50 * bulk, 0.38 * bulk, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Waist_HipTassetBacking_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.45 * hipXMult * bulk, hipY + 0.02 * bulk, pelvisZ],
          rot: [0.04, 0, s * -0.14],
          hullOffset: 0.005,
        },
      );
      addHollowMesh(
        parent,
        createSculptedWaistTassetGeometry(0.12 * bulk, 0.52 * bulk, 0.34 * bulk, s),
        mats.boneShadeSculpted,
        mats,
        {
          name: `Waist_HipTasset_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.48 * hipXMult * bulk, hipY - 0.04 * bulk, pelvisZ],
          rot: [0.05, 0, s * -0.17],
          hullOffset: 0.006,
        },
      );
    }
  }

  // 3c. Wrapping obsidian-chitin iliac waist girdle belt + carved bone diamond belt-clasp + pointed chevron apron
  if (options.includeWaistTassets ?? options.includeHipCrests !== false) {
    addHollowMesh(
      parent,
      createSculptedWaistBeltGeometry((isFemale ? 0.52 : 0.49) * bulk, 0.36 * bulk, 0.23 * bulk, 0.068 * bulk),
      mats.carapaceSculpted,
      mats,
      {
        name: 'Torso_WaistBelt',
        pos: [0, hipY + 0.14 * bulk, pelvisZ + 0.03 * bulk],
        hullOffset: 0.006,
      },
    );
    addHollowMesh(
      parent,
      createSculptedBoneGuardGeometry(0.24 * bulk, 0.24 * bulk, 0.11 * bulk, 'kneecap'),
      mats.boneSculpted,
      mats,
      {
        name: 'Waist_BeltClasp',
        pos: [0, hipY + 0.14 * bulk, pelvisZ + 0.41 * bulk],
        rot: [0.05, 0, 0],
        hullOffset: 0.006,
      },
    );
    addHollowMesh(
      parent,
      createSculptedWaistTassetGeometry(0.40 * bulk, 0.40 * bulk, 0.105 * bulk, 0),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Waist_PelvicChevron',
        pos: [0, hipY - 0.01 * bulk, pelvisZ + 0.35 * bulk],
        rot: [0.08, 0, 0],
        hullOffset: 0.006,
      },
    );
  }

  // 3d. Optional proud 5-point arched obsidian-chitin chest X-harness riding cleanly outside the chest + sternum clasp
  if (options.includeChestHarness) {
    const midY = THREE.MathUtils.lerp(chestY, hipY + 0.16 * bulk, 0.52);
    const midZ = Math.max(chestZ + chestHalfDepth * 1.12, pelvisZ + 0.46 * bulk);
    for (const s of [-1, 1] as const) {
      const harnessPts = isFemale
        ? [
            new THREE.Vector3(s * shX * 0.68, chestY + 0.25 * bulk, chestZ + chestHalfDepth * 0.68),
            new THREE.Vector3(s * shX * 0.64, chestY - 0.14 * bulk, chestZ + chestHalfDepth * 0.88),
            new THREE.Vector3(s * shX * 0.38, midY, midZ),
            new THREE.Vector3(s * 0.32 * bulk, THREE.MathUtils.lerp(midY, hipY + 0.18 * bulk, 0.55), pelvisZ + 0.44 * bulk),
            new THREE.Vector3(s * 0.26 * bulk, hipY + 0.16 * bulk, pelvisZ + 0.38 * bulk),
          ]
        : [
            new THREE.Vector3(s * shX * 0.68, chestY + 0.25 * bulk, chestZ + chestHalfDepth * 0.68),
            new THREE.Vector3(s * shX * 0.56, chestY + 0.04 * bulk, chestZ + chestHalfDepth * 1.14),
            new THREE.Vector3(s * shX * 0.42, midY, midZ),
            new THREE.Vector3(s * 0.34 * bulk, THREE.MathUtils.lerp(midY, hipY + 0.18 * bulk, 0.55), pelvisZ + 0.44 * bulk),
            new THREE.Vector3(s * 0.28 * bulk, hipY + 0.16 * bulk, pelvisZ + 0.38 * bulk),
          ];
      addFlutedHorn(parent, harnessPts, 0.056 * bulk, mats, {
        name: `Torso_ChestHarness_${s < 0 ? 'L' : 'R'}`,
        flutes: 3,
        ringCount: 6,
        mat: mats.carapaceSculpted,
        hullOffset: 0.005,
      });
    }
    // Carved bone sternum clasp bridging both obsidian chest harness straps proudly below the Hollow Hole
    addHollowMesh(
      parent,
      createSculptedBoneGuardGeometry(0.18 * bulk, 0.34 * bulk, 0.11 * bulk, 'kneecap'),
      mats.boneSculpted,
      mats,
      {
        name: 'Torso_HarnessSternumClasp',
        pos: [0, THREE.MathUtils.lerp(midY, hipY + 0.24 * bulk, 0.42), Math.max(midZ - 0.04 * bulk, pelvisZ + 0.48 * bulk)],
        rot: [0.12, 0, Math.PI],
        hullOffset: 0.005,
      },
    );
  }

  // 4. Articulated dorsal thoracic bone spinous processes tucked cleanly along the sculpted back valley!
  if (options.includeDorsalSpine !== false) {
    for (let v = 0; v < 5; v++) {
      const t = v / 4;
      const vy = THREE.MathUtils.lerp(chestY + 0.26 * bulk, hipY + 0.26 * bulk, t);
      const vz = THREE.MathUtils.lerp(chestZ - chestHalfDepth * 0.68, pelvisZ - 0.22 * bulk, t);
      const spineLen = (0.20 - Math.abs(t - 0.35) * 0.08) * bulk;
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(0, vy, vz + 0.14 * bulk),
          new THREE.Vector3(0, vy - 0.04 * bulk, vz - spineLen),
        ],
        (0.048 - t * 0.008) * bulk,
        mats,
        { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
      );
    }
  }
}

/**
 * Sculpts articulated Hollow hands & organic ossified weapon limbs emerging seamlessly
 * from a sculpted angular carpal wrist cuff (ZERO toy cylinders or balloon clubs!).
 */
function addForearmWeapon(
  parent: THREE.Object3D,
  wristPos: THREE.Vector3,
  dir: THREE.Vector3,
  weapon: HollowWeaponLimbId,
  scale: number,
  mats: HollowCreatureMaterials,
  side: -1 | 1 = 1,
) {
  const grp = new THREE.Group();
  grp.name = `HandWeapon_${side < 0 ? 'R' : 'L'}`;
  grp.position.copy(wristPos);
  const d = dir.clone().normalize();
  grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
  // Anatomical medial chirality: thumb sits on the inner side of each hand (-side) and splays cleanly outward
  const thumbSide: -1 | 1 = side < 0 ? 1 : -1;

  // Carved Bleach bone carpal wrist-guard cuff anchoring hand cleanly into the muscular forearm
  addHollowMesh(grp, createSculptedJointGeometry(0.132 * scale, 'wrist'), mats.boneShadeSculpted, mats, {
    pos: [0, 0.04 * scale, 0],
    hullOffset: 0.007,
  });

  if (weapon === 'razorClaws' || weapon === 'elongatedTalons') {
    const isLong = weapon === 'elongatedTalons';
    const clawLen = (isLong ? 0.78 : 0.56) * scale;
    // Sculpted arched metacarpal palm + dual-tone obsidian backing + contoured dorsal bone hand-guard shield
    addHollowMesh(
      grp,
      createSculptedPalmGeometry(0.35 * scale, 0.26 * scale, 0.15 * scale),
      mats.skinDarkSculpted,
      mats,
      {
        pos: [0, 0.01 * scale, 0.02 * scale],
        hullOffset: 0.007,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.28 * scale, 0.36 * scale, 0.08 * scale, 'kneecap'),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, -0.095 * scale, 0.082 * scale],
        rot: [0.08, 0, Math.PI],
        hullOffset: 0.005,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.24 * scale, 0.33 * scale, 0.088 * scale, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [0, -0.10 * scale, 0.10 * scale],
        rot: [0.08, 0, Math.PI],
        hullOffset: 0.006,
      },
    );
    // Swept lateral carpal bone wrist-blades flaring out from the wrist guard
    for (const s of [-1, 1]) {
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(s * 0.11 * scale, 0.02 * scale, 0.02 * scale),
          new THREE.Vector3(s * 0.24 * scale, 0.16 * scale, -0.04 * scale),
          new THREE.Vector3(s * 0.28 * scale, 0.34 * scale, -0.14 * scale),
        ],
        0.105 * scale,
        0.036 * scale,
        mats,
        {
          mat: mats.boneShadeSculpted,
          edgeAxisHint: new THREE.Vector3(s, 0.2, 0.4),
          bellyBoost: 0.18,
          hullOffset: 0.005,
        },
      );
    }
    // 4 articulated predatory fingers with obsidian keratin claw-sheaths, knuckle-spurs & blade-edged sickle reaper talons
    const lenProfile = [0.88, 1.14, 1.04, 0.80];
    for (let i = 0; i < 4; i++) {
      const fIdx = i - 1.5;
      const fingerRank = thumbSide < 0 ? i : 3 - i;
      const spread = fIdx * 0.098 * scale;
      const lenMult = lenProfile[fingerRank];
      const knuck = new THREE.Vector3(spread, -0.21 * scale, 0.05 * scale);
      const mid = new THREE.Vector3(spread * 1.26, -0.37 * scale, 0.16 * scale);
      addHollowMesh(grp, createSculptedJointGeometry(0.044 * scale, 'elbow'), mats.carapaceSculpted, mats, {
        pos: [knuck.x, knuck.y, knuck.z + 0.018 * scale],
        outline: 'none',
      });
      addFlutedHorn(
        grp,
        [
          new THREE.Vector3(knuck.x, knuck.y + 0.01 * scale, knuck.z + 0.025 * scale),
          new THREE.Vector3(knuck.x * 1.08, knuck.y - 0.04 * scale, knuck.z + 0.15 * scale),
        ],
        0.028 * scale,
        mats,
        { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.004 },
      );
      addSculptedLimb(grp, knuck, mid, 0.044 * scale, 0.033 * scale, 'raptorial', mats.skinDarkSculpted, mats, {
        hullOffset: 0.005,
        radialSegments: 10,
      });
      // Dark obsidian keratin cuticle sheath gripping the base of each razor sickle talon!
      addHollowMesh(grp, createSculptedJointGeometry(0.042 * scale, 'wrist'), mats.carapaceSculpted, mats, {
        pos: [mid.x, mid.y, mid.z],
        outline: 'none',
      });
      const talonGeo = createSculptedClawGeometry(clawLen * lenMult, (isLong ? 0.058 : 0.054) * scale, isLong ? 0.56 : 0.62);
      addHollowMesh(grp, talonGeo, mats.boneSculpted, mats, {
        name: `Hand_FingerClaw_${i}`,
        pos: [mid.x, mid.y, mid.z],
        rot: [0.24 + (fingerRank % 2) * 0.05, fIdx * 0.12, fIdx * 0.18],
        hullOffset: 0.007,
      });
    }
    // Opposable articulated 5th thumb + obsidian sheath + outward-splayed hooked dew-talon (mirrored per hand)
    const thumbBase = new THREE.Vector3(thumbSide * 0.17 * scale, -0.09 * scale, 0.055 * scale);
    const thumbMid = new THREE.Vector3(thumbSide * 0.32 * scale, -0.21 * scale, 0.145 * scale);
    addSculptedLimb(grp, thumbBase, thumbMid, 0.045 * scale, 0.035 * scale, 'raptorial', mats.skinDarkSculpted, mats, {
      hullOffset: 0.005,
      radialSegments: 10,
    });
    addHollowMesh(grp, createSculptedJointGeometry(0.042 * scale, 'wrist'), mats.carapaceSculpted, mats, {
      pos: [thumbMid.x, thumbMid.y, thumbMid.z],
      outline: 'none',
    });
    const thumbLen = (isLong ? 0.56 : 0.44) * scale;
    const thumbGeo = createSculptedClawGeometry(thumbLen, (isLong ? 0.054 : 0.050) * scale, isLong ? 0.52 : 0.56);
    addHollowMesh(grp, thumbGeo, mats.boneSculpted, mats, {
      name: 'Hand_ThumbClaw',
      pos: [thumbMid.x, thumbMid.y, thumbMid.z],
      rot: [0.22, thumbSide * 0.30, thumbSide * 0.62],
      hullOffset: 0.007,
    });
  } else if (weapon === 'boneScythes') {
    // Armored obsidian-chitin carpal housing + beveled bone wrist-shield rooting the raptorial scythe blade
    addHollowMesh(
      grp,
      createSculptedPalmGeometry(0.28 * scale, 0.24 * scale, 0.18 * scale),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, 0.02 * scale, 0.02 * scale],
        hullOffset: 0.008,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.30 * scale, 0.24 * scale, 0.12 * scale, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [0, -0.06 * scale, 0.11 * scale],
        rot: [0.16, 0, Math.PI],
        hullOffset: 0.007,
      },
    );
    // Flat-forged, serrated, fuller-grooved Bleach mantis/Nnoitra bone scythe blade!
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, 0.12 * scale, 0.01 * scale),
        new THREE.Vector3(0.03 * scale, -0.58 * scale, 0.18 * scale),
        new THREE.Vector3(0.07 * scale, -1.28 * scale, 0.58 * scale),
        new THREE.Vector3(0.10 * scale, -1.84 * scale, 1.06 * scale),
      ],
      0.34 * scale,
      0.082 * scale,
      mats,
      {
        serrations: 6,
        serrationDepth: 0.26,
        bellyBoost: 0.32,
        edgeAxisHint: new THREE.Vector3(0, 0.3, -1),
        mat: mats.boneSculpted,
        hullOffset: 0.011,
      },
    );
    // Dual-tone obsidian dorsal reinforcement spine running along the outer curve of the scythe
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, 0.06 * scale, 0.09 * scale),
        new THREE.Vector3(0.03 * scale, -0.54 * scale, 0.28 * scale),
        new THREE.Vector3(0.07 * scale, -1.18 * scale, 0.68 * scale),
      ],
      0.16 * scale,
      0.072 * scale,
      mats,
      {
        bellyBoost: 0.16,
        edgeAxisHint: new THREE.Vector3(0, -0.2, 1),
        mat: mats.carapaceSculpted,
        hullOffset: 0.007,
      },
    );
    // Proximal hooked wrist counter-scythe sweeping backward from the scythe heel
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, 0.04 * scale, -0.04 * scale),
        new THREE.Vector3(0, 0.22 * scale, -0.22 * scale),
        new THREE.Vector3(0, 0.42 * scale, -0.34 * scale),
      ],
      0.14 * scale,
      0.046 * scale,
      mats,
      {
        edgeAxisHint: new THREE.Vector3(0, -0.5, -1),
        mat: mats.boneShadeSculpted,
        hullOffset: 0.006,
      },
    );
    // 3 razor inner serrated spine fangs reinforcing the proximal bite of the scythe curve
    for (let i = 0; i < 3; i++) {
      const ty = (-0.34 - i * 0.29) * scale;
      const tz = (0.08 + i * 0.14) * scale;
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(0.02 * scale, ty, tz),
          new THREE.Vector3(0.02 * scale, ty - 0.18 * scale, tz - 0.26 * scale),
        ],
        0.092 * scale,
        0.032 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(0, 1, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.005,
        },
      );
    }
  } else if (weapon === 'oversizedFists') {
    // AAA Sculpted Obsidian-and-Bone Siege War-Gauntlet with blade-knuckle cleavers & hooked sickle claws
    addHollowMesh(
      grp,
      createSculptedPalmGeometry(0.50 * scale, 0.38 * scale, 0.24 * scale),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, 0.02 * scale, 0.03 * scale],
        hullOffset: 0.010,
      },
    );
    // Faceted beveled chevron bone dorsal hand-plate with sharp central keel
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.42 * scale, 0.48 * scale, 0.15 * scale, 'kneecap'),
      mats.boneSculpted,
      mats,
      {
        pos: [0, -0.17 * scale, 0.145 * scale],
        rot: [0.12, 0, Math.PI],
        hullOffset: 0.009,
      },
    );
    // 4 articulated 2-phalanx armored crusher fingers curling aggressively into blade-edged bone talons
    const fLengths = [0.88, 1.08, 1.02, 0.82];
    for (let i = 0; i < 4; i++) {
      const fIdx = i - 1.5;
      const fingerRank = thumbSide < 0 ? i : 3 - i;
      const fx = fIdx * 0.122 * scale;
      const lm = fLengths[fingerRank];
      const p0 = new THREE.Vector3(fx, -0.32 * scale, 0.11 * scale);
      const p1 = new THREE.Vector3(fx * 1.12, -0.50 * scale, 0.15 * scale);
      const p2 = new THREE.Vector3(fx * 1.06, -0.66 * scale, -0.02 * scale);
      addSculptedLimb(grp, p0, p1, 0.062 * scale, 0.052 * scale, 'bonePlate', mats.carapaceSculpted, mats, {
        hullOffset: 0.007,
        radialSegments: 10,
      });
      addSculptedLimb(grp, p1, p2, 0.052 * scale, 0.038 * scale, 'raptorial', mats.skinDarkSculpted, mats, {
        hullOffset: 0.006,
        radialSegments: 8,
      });
      // Razor blade-edged hooked war-talon + protruding faceted knuckle cleaver horn
      const clawRoot = new THREE.Vector3().lerpVectors(p1, p2, 0.48);
      const clawTip = new THREE.Vector3(fx * 0.96, (-0.66 - 0.08 * lm) * scale, -0.22 * scale);
      addWeaponBlade(
        grp,
        [clawRoot, p2.clone(), clawTip],
        0.102 * scale,
        0.042 * scale,
        mats,
        {
          edgeAxisHint: new THREE.Vector3(0, 1, -0.4),
          mat: mats.boneSculpted,
          hullOffset: 0.006,
        },
      );
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(fx, -0.29 * scale, 0.14 * scale),
          new THREE.Vector3(fx * 1.16, -0.36 * scale, 0.36 * scale),
        ],
        0.095 * scale,
        0.040 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(0, 1, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.005,
        },
      );
    }
    // Opposable armored war-thumb splayed cleanly outward on the medial side with blade claw (zero finger clipping)
    const t0 = new THREE.Vector3(thumbSide * 0.22 * scale, -0.14 * scale, 0.08 * scale);
    const t1 = new THREE.Vector3(thumbSide * 0.36 * scale, -0.32 * scale, 0.18 * scale);
    const t2 = new THREE.Vector3(thumbSide * 0.44 * scale, -0.52 * scale, 0.04 * scale);
    addSculptedLimb(grp, t0, t1, 0.056 * scale, 0.046 * scale, 'bonePlate', mats.carapaceSculpted, mats, {
      hullOffset: 0.007,
      radialSegments: 10,
    });
    addWeaponBlade(grp, [t1, t2], 0.10 * scale, 0.042 * scale, mats, {
      edgeAxisHint: new THREE.Vector3(-thumbSide, 0.4, 0),
      mat: mats.boneSculpted,
      hullOffset: 0.006,
    });
  } else if (weapon === 'spikedClubs') {
    // Sleek ossified obsidian-and-bone flanged war-mace with 4 razor axe-cleaver fins & diamond apex spear
    addHollowMesh(grp, createSculptedJointGeometry(0.14 * scale, 'wrist'), mats.carapaceSculpted, mats, {
      pos: [0, 0.04 * scale, 0],
      hullOffset: 0.01,
    });
    addSculptedLimb(
      grp,
      new THREE.Vector3(0, 0.08 * scale, 0),
      new THREE.Vector3(0, -1.16 * scale, 0.08 * scale),
      0.112 * scale,
      0.20 * scale,
      'raptorial',
      mats.carapaceSculpted,
      mats,
      { hullOffset: 0.011, radialSegments: 14 },
    );
    // 4 radially arrayed flat-forged serrated bone axe-flange blades framing the mace head!
    for (let f = 0; f < 4; f++) {
      const ang = (f / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rx = Math.cos(ang);
      const rz = Math.sin(ang);
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(rx * 0.08 * scale, -0.26 * scale, rz * 0.08 * scale + 0.02 * scale),
          new THREE.Vector3(rx * 0.26 * scale, -0.76 * scale, rz * 0.26 * scale + 0.06 * scale),
          new THREE.Vector3(rx * 0.14 * scale, -1.24 * scale, rz * 0.14 * scale + 0.09 * scale),
        ],
        0.22 * scale,
        0.052 * scale,
        mats,
        {
          serrations: 4,
          serrationDepth: 0.24,
          bellyBoost: 0.34,
          edgeAxisHint: new THREE.Vector3(rx, 0, rz),
          mat: mats.boneSculpted,
          hullOffset: 0.008,
        },
      );
    }
    // Wicked double-edged diamond axial war-spear projecting from the mace apex
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, -1.04 * scale, 0.08 * scale),
        new THREE.Vector3(0, -1.62 * scale, 0.12 * scale),
      ],
      0.18 * scale,
      0.068 * scale,
      mats,
      {
        doubleEdged: true,
        bellyBoost: 0.20,
        edgeAxisHint: new THREE.Vector3(1, 0, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.008,
      },
    );
    // Swept obsidian-chitin osteoderm impact spikes between the axe flanges
    for (let r = 0; r < 2; r++) {
      const y = (-0.56 - r * 0.34) * scale;
      const rad = (0.14 + r * 0.03) * scale;
      for (const ang of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
        addFlutedHorn(
          grp,
          [
            new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad + 0.05 * scale),
            new THREE.Vector3(
              Math.cos(ang) * (rad + 0.28 * scale),
              y - 0.12 * scale,
              Math.sin(ang) * (rad + 0.28 * scale) + 0.07 * scale,
            ),
          ],
          0.044 * scale,
          mats,
          { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.006 },
        );
      }
    }
  } else if (weapon === 'twinPincers') {
    // AAA Articulated Flat-Forged Razor-Serrated Bone Mantis-Mandible Shear Pincers!
    addHollowMesh(
      grp,
      createSculptedPalmGeometry(0.32 * scale, 0.22 * scale, 0.18 * scale),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, 0.02 * scale, 0.02 * scale],
        hullOffset: 0.008,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.28 * scale, 0.24 * scale, 0.11 * scale, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [0, -0.06 * scale, 0.10 * scale],
        rot: [0.12, 0, Math.PI],
        hullOffset: 0.006,
      },
    );
    for (const side of [-1, 1]) {
      // Flat-forged, inwardly-serrated curved bone shear jaw-blade!
      const bladePts = [
        new THREE.Vector3(side * 0.11 * scale, -0.04 * scale, 0.02 * scale),
        new THREE.Vector3(side * 0.36 * scale, -0.46 * scale, 0.12 * scale),
        new THREE.Vector3(side * 0.30 * scale, -0.88 * scale, 0.22 * scale),
        new THREE.Vector3(side * 0.06 * scale, -1.24 * scale, 0.25 * scale),
      ];
      const bladeCurve = new THREE.CatmullRomCurve3(bladePts);
      addWeaponBlade(grp, bladePts, 0.24 * scale, 0.064 * scale, mats, {
        serrations: 5,
        serrationDepth: 0.28,
        bellyBoost: 0.26,
        edgeAxisHint: new THREE.Vector3(-side, 0, 0.15),
        mat: mats.boneSculpted,
        hullOffset: 0.009,
      });
      // Dual-tone obsidian outer carapace shear-spine reinforcing the back of each pincer
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(side * 0.15 * scale, -0.06 * scale, 0.02 * scale),
          new THREE.Vector3(side * 0.41 * scale, -0.46 * scale, 0.11 * scale),
          new THREE.Vector3(side * 0.34 * scale, -0.84 * scale, 0.20 * scale),
        ],
        0.11 * scale,
        0.056 * scale,
        mats,
        {
          edgeAxisHint: new THREE.Vector3(side, 0, 0),
          mat: mats.carapaceSculpted,
          hullOffset: 0.006,
        },
      );
      // 3 razor interlocking crusher fangs rooted directly inside the curved shear centerline
      for (let t = 0; t < 3; t++) {
        const pBase = bladeCurve.getPointAt(0.28 + t * 0.22);
        addWeaponBlade(
          grp,
          [
            pBase.clone(),
            pBase.clone().add(new THREE.Vector3(-side * (0.22 - t * 0.02) * scale, -0.07 * scale, 0.03 * scale)),
          ],
          0.085 * scale,
          0.030 * scale,
          mats,
          {
            doubleEdged: true,
            edgeAxisHint: new THREE.Vector3(0, 1, 0),
            mat: mats.boneShadeSculpted,
            hullOffset: 0.005,
          },
        );
      }
    }
  } else if (weapon === 'boneShieldGauntlets') {
    // Angular faceted Bleach Arrancar tower-katar buckler: obsidian housing + multi-lame chevron bone shield + flat-forged katar blades
    addHollowMesh(
      grp,
      createSculptedPalmGeometry(0.32 * scale, 0.24 * scale, 0.18 * scale),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, 0.02 * scale, 0.02 * scale],
        hullOffset: 0.008,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.92 * scale, 0.62 * scale, 0.18 * scale, 'gauntlet'),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, -0.34 * scale, 0.11 * scale],
        rot: [0.06, 0, Math.PI],
        hullOffset: 0.011,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.84 * scale, 0.54 * scale, 0.20 * scale, 'greave'),
      mats.boneSculpted,
      mats,
      {
        pos: [0, -0.36 * scale, 0.17 * scale],
        rot: [0.06, 0, Math.PI],
        hullOffset: 0.012,
      },
    );
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.44 * scale, 0.36 * scale, 0.15 * scale, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [0, -0.26 * scale, 0.25 * scale],
        rot: [0.06, 0, Math.PI],
        hullOffset: 0.008,
      },
    );
    // Double-edged diamond-beveled central katar ramming lance + twin flanking lower katar blades + obsidian wing-blades
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, -0.48 * scale, 0.18 * scale),
        new THREE.Vector3(0, -1.04 * scale, 0.24 * scale),
        new THREE.Vector3(0, -1.56 * scale, 0.34 * scale),
      ],
      0.24 * scale,
      0.072 * scale,
      mats,
      {
        doubleEdged: true,
        bellyBoost: 0.22,
        edgeAxisHint: new THREE.Vector3(1, 0, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.009,
      },
    );
    for (const s of [-1, 1]) {
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(s * 0.17 * scale, -0.54 * scale, 0.15 * scale),
          new THREE.Vector3(s * 0.20 * scale, -0.94 * scale, 0.20 * scale),
          new THREE.Vector3(s * 0.14 * scale, -1.32 * scale, 0.28 * scale),
        ],
        0.15 * scale,
        0.048 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(1, 0, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.007,
        },
      );
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(s * 0.22 * scale, -0.18 * scale, 0.14 * scale),
          new THREE.Vector3(s * 0.48 * scale, 0.08 * scale, 0.06 * scale),
          new THREE.Vector3(s * 0.58 * scale, 0.32 * scale, -0.04 * scale),
        ],
        0.15 * scale,
        0.046 * scale,
        mats,
        {
          edgeAxisHint: new THREE.Vector3(s * 0.4, 1, 0),
          mat: mats.carapaceSculpted,
          hullOffset: 0.007,
        },
      );
    }
  } else if (weapon === 'whipTendrils') {
    // Muscular obsidian carpal tendril-socket housing + bone wrist collar ring
    addHollowMesh(
      grp,
      createSculptedPalmGeometry(0.28 * scale, 0.22 * scale, 0.18 * scale),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, 0.02 * scale, 0.01 * scale],
        hullOffset: 0.008,
      },
    );
    addHollowMesh(
      grp,
      createSculptedJointSleeveGeometry(0.14 * scale, 0.13 * scale, 1.16, 1.12),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [0, 0.04 * scale, 0],
        hullOffset: 0.006,
      },
    );
    for (let i = -1; i <= 1; i++) {
      const p0 = new THREE.Vector3(i * 0.08 * scale, 0.02 * scale, 0);
      const p1 = new THREE.Vector3(i * 0.28 * scale, -0.56 * scale, 0.22 * scale);
      const p2 = new THREE.Vector3(i * 0.44 * scale, -1.14 * scale, -0.16 * scale);
      const p3 = new THREE.Vector3(i * 0.22 * scale, -1.58 * scale, 0.24 * scale);
      addCurvedTube(
        grp,
        [p0, p1, p2, p3],
        0.058 * scale,
        mats.skinDarkSculpted,
        mats,
        { tubularSegments: 18, taperTip: false, taperEnd: 0.52, hullOffset: 0.008 },
      );
      // Double-edged diamond bone harpoon blade + twin swept ripper barbs tipping every whip tendril!
      const barbRoot = p2.clone().lerp(p3, 0.72);
      const barbTip = new THREE.Vector3(i * 0.12 * scale, -1.94 * scale, 0.48 * scale);
      addWeaponBlade(grp, [barbRoot, p3.clone(), barbTip], 0.145 * scale, 0.044 * scale, mats, {
        doubleEdged: true,
        bellyBoost: 0.22,
        edgeAxisHint: new THREE.Vector3(1, 0, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.006,
      });
      for (const side of [-1, 1]) {
        addFlutedHorn(
          grp,
          [
            p3.clone(),
            p3.clone().add(new THREE.Vector3(side * 0.11 * scale, 0.14 * scale, -0.10 * scale)),
          ],
          0.028 * scale,
          mats,
          { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.004 },
        );
      }
    }
  } else {
    // 'serratedBlades': Sweeping flat-forged Bleach forearm zanpakuto/katar with sawtooth serrations, obsidian fuller spine & parrying hooks
    addHollowMesh(
      grp,
      createSculptedBoneGuardGeometry(0.32 * scale, 0.24 * scale, 0.14 * scale, 'gauntlet'),
      mats.carapaceSculpted,
      mats,
      {
        pos: [0, 0.02 * scale, 0.08 * scale],
        rot: [0.14, 0, Math.PI],
        hullOffset: 0.008,
      },
    );
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, 0.16 * scale, 0.02 * scale),
        new THREE.Vector3(0, -0.44 * scale, 0.10 * scale),
        new THREE.Vector3(0, -1.04 * scale, 0.24 * scale),
        new THREE.Vector3(0, -1.52 * scale, 0.44 * scale),
      ],
      0.30 * scale,
      0.072 * scale,
      mats,
      {
        serrations: 6,
        serrationDepth: 0.28,
        bellyBoost: 0.28,
        edgeAxisHint: new THREE.Vector3(0, 0.2, 1),
        mat: mats.boneSculpted,
        hullOffset: 0.011,
      },
    );
    // 3D obsidian dorsal reinforcement spine running down the back of the forearm blade
    addWeaponBlade(
      grp,
      [
        new THREE.Vector3(0, 0.10 * scale, -0.02 * scale),
        new THREE.Vector3(0, -0.46 * scale, 0.04 * scale),
        new THREE.Vector3(0, -1.02 * scale, 0.16 * scale),
      ],
      0.13 * scale,
      0.062 * scale,
      mats,
      {
        edgeAxisHint: new THREE.Vector3(0, 0, -1),
        mat: mats.carapaceSculpted,
        hullOffset: 0.007,
      },
    );
    // Swept lateral wrist parrying blades framing the katar hilt
    for (const s of [-1, 1]) {
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(s * 0.07 * scale, 0.02 * scale, 0.04 * scale),
          new THREE.Vector3(s * 0.24 * scale, 0.24 * scale, -0.12 * scale),
        ],
        0.10 * scale,
        0.036 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(s, 0.4, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.006,
        },
      );
    }
    // 4 razor rear-swept saw-teeth jutting from the dorsal blade spine
    for (let i = 0; i < 4; i++) {
      addWeaponBlade(
        grp,
        [
          new THREE.Vector3(0, (-0.18 - i * 0.23) * scale, (0.0 + i * 0.04) * scale),
          new THREE.Vector3(0, (-0.34 - i * 0.23) * scale, (-0.20 + i * 0.02) * scale),
        ],
        0.088 * scale,
        0.030 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(0, 1, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.005,
        },
      );
    }
  }

  parent.add(grp);
}

const V_ZERO = new THREE.Vector3(0, 0, 0);

function makePivotGroup(
  parent: THREE.Object3D,
  name: string,
  pivotPosInBody: THREE.Vector3,
  parentOriginInBody: THREE.Vector3,
  rigPart: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  g.userData.rigPart = rigPart;
  g.position.copy(pivotPosInBody).sub(parentOriginInBody);
  parent.add(g);
  return g;
}

function toRel(pt: THREE.Vector3, origin: THREE.Vector3): THREE.Vector3 {
  return pt.clone().sub(origin);
}

function toRelArr(pts: THREE.Vector3[], origin: THREE.Vector3): THREE.Vector3[] {
  return pts.map((p) => p.clone().sub(origin));
}

/**
 * Sculpts dramatic skeletal bat wings anchored deep inside the creature's upper back via
 * paired muscular scapular wing-sockets and articulated `Wing_L/R_ShoulderPivot -> ElbowPivot` nodes!
 */
function addBatWings(
  parent: THREE.Object3D,
  anchor: THREE.Vector3,
  wingSpan: number,
  mats: HollowCreatureMaterials,
  wingChainsOut?: ArticulatedWingChain[],
) {
  for (const s of [-1, 1] as const) {
    const sideTag = s < 0 ? 'L' : 'R';
    // Muscular dorsal scapular socket embedded deep (+0.22 forward) inside the ribcage!
    addHollowMesh(
      parent,
      createScapularSocketGeometry(0.19 * wingSpan, 0.34 * wingSpan),
      mats.skinDarkSculpted,
      mats,
      {
        name: `Wing_${sideTag}_ScapularSocket`,
        pos: [anchor.x + s * 0.2 * wingSpan, anchor.y + 0.04 * wingSpan, anchor.z + 0.22 * wingSpan],
        rot: [0.16, s * -0.28, 0],
        hullOffset: 0.011,
      },
    );

    // Swept dramatic anime demon/Ulquiorra wing arch (compact elbow, soaring high wrist apex!)
    const sh = new THREE.Vector3(anchor.x + s * 0.18 * wingSpan, anchor.y + 0.04 * wingSpan, anchor.z + 0.14 * wingSpan);
    const elbow = new THREE.Vector3(
      anchor.x + s * 0.82 * wingSpan,
      anchor.y + 0.42 * wingSpan,
      anchor.z - 0.62 * wingSpan,
    );
    const wrist = new THREE.Vector3(
      anchor.x + s * 1.48 * wingSpan,
      anchor.y + 1.62 * wingSpan,
      anchor.z - 0.48 * wingSpan,
    );

    const shoulderPivot = makePivotGroup(parent, `Wing_${sideTag}_ShoulderPivot`, sh, V_ZERO, 'wingShoulder');
    const elbowPivot = makePivotGroup(shoulderPivot, `Wing_${sideTag}_ElbowPivot`, elbow, sh, 'wingElbow');

    addSculptedLimb(
      shoulderPivot,
      V_ZERO,
      toRel(elbow, sh),
      0.14 * wingSpan,
      0.105 * wingSpan,
      'upperArm',
      mats.skinDarkSculpted,
      mats,
      { hullOffset: 0.012 },
    );
    addHollowMesh(elbowPivot, createSculptedJointGeometry(0.11 * wingSpan, 'elbow'), mats.boneShadeSculpted, mats, {
      pos: [0, 0, 0],
      hullOffset: 0.008,
    });
    // Faceted bone wing-elbow shield cap + swept dorsal wing-elbow bone blade spur
    addHollowMesh(
      elbowPivot,
      createSculptedBoneGuardGeometry(0.24 * wingSpan, 0.2 * wingSpan, 0.12 * wingSpan, 'kneecap'),
      mats.boneSculpted,
      mats,
      {
        pos: [s * 0.04 * wingSpan, -0.02 * wingSpan, -0.06 * wingSpan],
        rot: [0.34, s * -0.45, s * 0.28],
        hullOffset: 0.008,
      },
    );
    addFlutedHorn(
      elbowPivot,
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(s * 0.16 * wingSpan, -0.18 * wingSpan, -0.34 * wingSpan),
      ],
      0.056 * wingSpan,
      mats,
      { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.007 },
    );
    const wristRel = toRel(wrist, elbow);
    addSculptedLimb(
      elbowPivot,
      V_ZERO,
      wristRel,
      0.105 * wingSpan,
      0.08 * wingSpan,
      'raptorial',
      mats.boneSculpted,
      mats,
      { hullOffset: 0.01 },
    );
    // Faceted metacarpal wing-apex bone boss + hooked predator thumb claw + obsidian alula counter-blade
    addHollowMesh(elbowPivot, createSculptedJointGeometry(0.085 * wingSpan, 'wrist'), mats.boneSculpted, mats, {
      pos: [wristRel.x, wristRel.y, wristRel.z],
      hullOffset: 0.007,
    });
    addFlutedHorn(
      elbowPivot,
      [
        wristRel.clone(),
        wristRel.clone().add(new THREE.Vector3(s * 0.12 * wingSpan, 0.38 * wingSpan, 0.2 * wingSpan)),
        wristRel.clone().add(new THREE.Vector3(s * 0.2 * wingSpan, 0.52 * wingSpan, 0.38 * wingSpan)),
      ],
      0.064 * wingSpan,
      mats,
      { flutes: 3, ringCount: 4 },
    );
    addFlutedHorn(
      elbowPivot,
      [
        wristRel.clone(),
        wristRel.clone().add(new THREE.Vector3(-s * 0.18 * wingSpan, 0.22 * wingSpan, 0.18 * wingSpan)),
      ],
      0.046 * wingSpan,
      mats,
      { flutes: 3, ringCount: 3, mat: mats.carapaceSculpted, hullOffset: 0.006 },
    );

    const fingerConfigs = [
      { tip: new THREE.Vector3(s * 2.86 * wingSpan, 1.48 * wingSpan, -0.78 * wingSpan), midLift: 0.36 },
      { tip: new THREE.Vector3(s * 2.48 * wingSpan, 0.36 * wingSpan, -0.96 * wingSpan), midLift: 0.22 },
      { tip: new THREE.Vector3(s * 1.8 * wingSpan, -0.44 * wingSpan, -0.88 * wingSpan), midLift: 0.12 },
      { tip: new THREE.Vector3(s * 1.02 * wingSpan, -0.82 * wingSpan, -0.66 * wingSpan), midLift: 0.06 },
    ];

    const fingerCurves = fingerConfigs.map((fc, idx) => {
      const tipRel = toRel(anchor.clone().add(fc.tip), elbow);
      const midRel = new THREE.Vector3()
        .lerpVectors(wristRel, tipRel, 0.48)
        .add(new THREE.Vector3(0, fc.midLift * wingSpan, 0.18 * wingSpan));
      addFlutedHorn(elbowPivot, [wristRel.clone(), midRel, tipRel], (0.052 - idx * 0.005) * wingSpan, mats, {
        flutes: 3,
        ringCount: 5,
        mat: idx === 0 ? mats.boneSculpted : mats.boneShadeSculpted,
        hullOffset: 0.009,
      });
      return new THREE.CatmullRomCurve3([wristRel.clone(), midRel, tipRel]);
    });

    // Smooth 5-column 3D-cambered scalloped leathery wing membrane with baked joint AO & translucent center tinting!
    const addScallopedBay = (cA: THREE.CatmullRomCurve3, cB: THREE.CatmullRomCurve3, archDepth: number) => {
      const steps = 8;
      const cols = 4;
      const verts: number[] = [];
      const uvs: number[] = [];
      const colors: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const pA = cA.getPointAt(u);
        const pB = cB.getPointAt(u);
        for (let j = 0; j <= cols; j++) {
          const v = j / cols;
          const p = new THREE.Vector3().lerpVectors(pA, pB, v);
          const spanBell = Math.sin(v * Math.PI);
          const edgeScallop = Math.pow(u, 2.2) * archDepth * wingSpan * spanBell;
          const camberZ = Math.sin(u * Math.PI) * spanBell * 0.2 * wingSpan;
          p.y += edgeScallop * 0.78;
          p.z += camberZ - edgeScallop * 0.25;
          verts.push(p.x, p.y, p.z);
          uvs.push(v, u);
          const ao = THREE.MathUtils.clamp(0.6 + spanBell * 0.36 + Math.sin(u * Math.PI) * 0.14 - (1 - u) * 0.18, 0.42, 1.06);
          const warmTranslucency = spanBell * Math.sin(u * Math.PI);
          colors.push(
            THREE.MathUtils.clamp(ao * (0.94 + warmTranslucency * 0.16), 0.36, 1.12),
            THREE.MathUtils.clamp(ao * (0.93 + warmTranslucency * 0.07), 0.36, 1.08),
            THREE.MathUtils.clamp(ao * (1.03 - warmTranslucency * 0.11), 0.36, 1.08),
          );
        }
      }
      const stride = cols + 1;
      for (let i = 0; i < steps; i++) {
        for (let j = 0; j < cols; j++) {
          const a = i * stride + j;
          const b = (i + 1) * stride + j;
          idx.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      addHollowMesh(elbowPivot, g, mats.wingMembrane, mats, { outline: 'none' });
    };

    for (let i = 0; i < fingerCurves.length - 1; i++) {
      addScallopedBay(fingerCurves[i], fingerCurves[i + 1], 0.48);
    }

    const bodyFlankRel = new THREE.CatmullRomCurve3([
      wristRel.clone(),
      V_ZERO.clone(),
      toRel(new THREE.Vector3(anchor.x + s * 0.26 * wingSpan, anchor.y - 0.86 * wingSpan, anchor.z + 0.1 * wingSpan), elbow),
    ]);
    addScallopedBay(fingerCurves[fingerCurves.length - 1], bodyFlankRel, 0.42);

    wingChainsOut?.push({
      id: `Wing_${sideTag}`,
      side: s,
      shoulderPivot,
      elbowPivot,
    });
  }
}

interface BackFeatureAnchors {
  dorsalSurface: THREE.Vector3;
  shoulderOffsetX: number;
  shoulderY: number;
  shoulderZ: number;
  shoulderPivots?: {
    L?: { pivot: THREE.Group; origin: THREE.Vector3 };
    R?: { pivot: THREE.Group; origin: THREE.Vector3 };
  };
}

/**
 * Mounts dorsal Hollow mutations firmly rooted INSIDE the ribcage & scapular muscle sockets
 * so ZERO back features, wings, manes, pauldrons, or crystals ever float!
 */
function addBackFeature(
  parent: THREE.Object3D,
  anchors: BackFeatureAnchors,
  scale: number,
  feature: HollowBackFeatureId,
  mats: HollowCreatureMaterials,
  wingChainsOut?: ArticulatedWingChain[],
) {
  if (feature === 'none') return;
  const anchor = anchors.dorsalSurface;

  if (feature === 'whiteBoneShell') {
    const shellGeo = createSculptedBackCarapaceGeometry(scale);
    addHollowMesh(parent, shellGeo, mats.boneSculpted, mats, {
      name: 'Back_BoneCarapace',
      pos: [anchor.x, anchor.y - 0.04 * scale, anchor.z + 0.18 * scale],
      hullOffset: 0.012,
    });

    for (let i = 0; i < 4; i++) {
      const t = 0.22 + i * 0.19;
      const env = Math.sin(Math.pow(t, 0.74) * Math.PI);
      const ry = anchor.y - 0.04 * scale + (t - 0.5) * 1.24 * scale;
      const zCore =
        anchor.z +
        0.18 * scale -
        Math.sin(t * Math.PI) * 0.1 * scale +
        (t > 0.65 ? (t - 0.65) * 0.28 * scale : 0) -
        env * 0.18 * scale;
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(anchor.x, ry - 0.02 * scale, zCore + 0.06 * scale),
          new THREE.Vector3(anchor.x, ry + 0.1 * scale, zCore - (0.28 + i * 0.02) * scale),
        ],
        (0.05 + i * 0.003) * scale,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.008 },
      );
      if (i >= 1) {
        const wSpan = (0.24 + env * 0.36) * scale;
        for (const s of [-1, 1]) {
          addFlutedHorn(
            parent,
            [
              new THREE.Vector3(anchor.x + s * wSpan * 0.38, ry + 0.04 * scale, zCore + 0.08 * scale),
              new THREE.Vector3(anchor.x + s * wSpan * 0.96, ry - 0.04 * scale, zCore - 0.06 * scale),
              new THREE.Vector3(anchor.x + s * wSpan * 1.12, ry - 0.16 * scale, zCore - 0.24 * scale),
            ],
            0.044 * scale,
            mats,
            { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.007 },
          );
        }
      }
    }
  } else if (feature === 'jaggedSpineRidge') {
    for (let i = 0; i < 6; i++) {
      const y = anchor.y + (0.4 - i * 0.24) * scale;
      const len = (0.58 - Math.abs(i - 2) * 0.065) * scale;
      // Sculpted obsidian-chitin dorsal vertebra osteoderm socket rooting each spine fin into the back
      addHollowMesh(
        parent,
        createSculptedArachnidCarapacePlateGeometry((0.30 - i * 0.02) * scale, 0.22 * scale, 0.11 * scale),
        mats.carapaceSculpted,
        mats,
        {
          pos: [anchor.x, y + 0.02 * scale, anchor.z + 0.08 * scale],
          rot: [-Math.PI * 0.42, 0, 0],
          hullOffset: 0.007,
        },
      );
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(anchor.x, y, anchor.z + 0.18 * scale),
          new THREE.Vector3(anchor.x, y + len * 0.26, anchor.z - len * 0.52),
          new THREE.Vector3(anchor.x, y + len * 0.54, anchor.z - len * 1.06),
        ],
        0.098 * scale,
        mats,
        { flutes: 4, ringCount: 5, mat: mats.boneSculpted },
      );
      // Flanking minor vertebral bone-spurs on the central thoracic vertebrae
      if (i >= 1 && i <= 4) {
        for (const s of [-1, 1]) {
          addFlutedHorn(
            parent,
            [
              new THREE.Vector3(anchor.x + s * 0.10 * scale, y, anchor.z + 0.12 * scale),
              new THREE.Vector3(anchor.x + s * 0.26 * scale, y + 0.12 * scale, anchor.z - 0.18 * scale),
            ],
            0.044 * scale,
            mats,
            { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
          );
        }
      }
    }
  } else if (feature === 'exposedRibCage') {
    // Central ossified dorsal vertebral spine column bridging all 4 pairs of exposed ribs along the outer dorsal ridge
    addFlutedHorn(
      parent,
      [
        new THREE.Vector3(anchor.x, anchor.y + 0.38 * scale, anchor.z + 0.10 * scale),
        new THREE.Vector3(anchor.x, anchor.y - 0.08 * scale, anchor.z - 0.10 * scale),
        new THREE.Vector3(anchor.x, anchor.y - 0.56 * scale, anchor.z + 0.08 * scale),
      ],
      0.105 * scale,
      mats,
      { flutes: 4, ringCount: 6, mat: mats.carapaceSculpted, hullOffset: 0.008 },
    );
    for (let i = 0; i < 4; i++) {
      const y = anchor.y + (0.28 - i * 0.24) * scale;
      const ribSpan = (1.0 - i * 0.08) * scale;
      for (const s of [-1, 1]) {
        // Primary skeletal rib erupting backward (-Z) from the dorsal spine and sweeping outward around the flanks
        addFlutedHorn(
          parent,
          [
            new THREE.Vector3(anchor.x + s * 0.04 * scale, y, anchor.z + 0.10 * scale),
            new THREE.Vector3(anchor.x + s * 0.62 * ribSpan, y + 0.08 * scale, anchor.z - 0.34 * scale),
            new THREE.Vector3(anchor.x + s * 0.94 * ribSpan, y - 0.06 * scale, anchor.z - 0.08 * scale),
          ],
          0.082 * scale,
          mats,
          { flutes: 4, ringCount: 5, mat: mats.boneSculpted, hullOffset: 0.008 },
        );
        // Dark obsidian costal sub-rib lining beneath each primary bone rib
        addFlutedHorn(
          parent,
          [
            new THREE.Vector3(anchor.x + s * 0.05 * scale, y - 0.05 * scale, anchor.z + 0.08 * scale),
            new THREE.Vector3(anchor.x + s * 0.52 * ribSpan, y + 0.01 * scale, anchor.z - 0.26 * scale),
          ],
          0.050 * scale,
          mats,
          { flutes: 3, ringCount: 3, mat: mats.carapaceSculpted, hullOffset: 0.005 },
        );
      }
    }
  } else if (feature === 'twinBoneSpikes') {
    for (const s of [-1, 1]) {
      addHollowMesh(
        parent,
        createScapularSocketGeometry(0.20 * scale, 0.28 * scale),
        mats.carapaceSculpted,
        mats,
        {
          pos: [anchor.x + s * 0.34 * scale, anchor.y + 0.22 * scale, anchor.z + 0.22 * scale],
          rot: [-0.45, s * -0.3, 0],
          hullOffset: 0.011,
        },
      );
      addHollowMesh(
        parent,
        createSculptedBoneGuardGeometry(0.28 * scale, 0.24 * scale, 0.12 * scale, 'kneecap'),
        mats.boneShadeSculpted,
        mats,
        {
          pos: [anchor.x + s * 0.34 * scale, anchor.y + 0.24 * scale, anchor.z + 0.14 * scale],
          rot: [-0.52, s * -0.28, 0],
          hullOffset: 0.007,
        },
      );
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(anchor.x + s * 0.32 * scale, anchor.y + 0.2 * scale, anchor.z + 0.18 * scale),
          new THREE.Vector3(anchor.x + s * 0.72 * scale, anchor.y + 0.78 * scale, anchor.z - 0.26 * scale),
          new THREE.Vector3(anchor.x + s * 0.88 * scale, anchor.y + 1.4 * scale, anchor.z - 0.52 * scale),
        ],
        0.145 * scale,
        mats,
        { flutes: 5, ringCount: 8, mat: mats.boneSculpted },
      );
      // Secondary obsidian dorsal counter-tusk flaring below each towering scapular war-spike
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(anchor.x + s * 0.34 * scale, anchor.y + 0.14 * scale, anchor.z + 0.14 * scale),
          new THREE.Vector3(anchor.x + s * 0.64 * scale, anchor.y + 0.32 * scale, anchor.z - 0.28 * scale),
        ],
        0.074 * scale,
        mats,
        { flutes: 4, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.007 },
      );
    }
  } else if (feature === 'tatteredMane') {
    const collarY = anchor.y + 0.2 * scale;
    const collarZ = anchor.z + 0.22 * scale;
    const collarW = Math.min(anchors.shoulderOffsetX * 0.92, 0.72 * scale);
    addCurvedTube(
      parent,
      [
        new THREE.Vector3(-collarW, collarY - 0.06 * scale, anchors.shoulderZ + 0.02 * scale),
        new THREE.Vector3(-collarW * 0.55, collarY + 0.08 * scale, collarZ - 0.16 * scale),
        new THREE.Vector3(0, collarY + 0.12 * scale, collarZ - 0.24 * scale),
        new THREE.Vector3(collarW * 0.55, collarY + 0.08 * scale, collarZ - 0.16 * scale),
        new THREE.Vector3(collarW, collarY - 0.06 * scale, anchors.shoulderZ + 0.02 * scale),
      ],
      0.135 * scale,
      mats.carapace,
      mats,
      { tubularSegments: 16, radialSegments: 10, hullOffset: 0.012 },
    );

    for (let i = 0; i < 11; i++) {
      const frac = i / 10 - 0.5;
      const ang = frac * Math.PI * 1.05;
      const rootX = Math.sin(ang) * collarW * 0.86;
      const rootZ = collarZ - Math.cos(ang) * 0.2 * scale;
      const rootY = collarY + (1 - Math.abs(frac) * 1.4) * 0.12 * scale;
      const lenMult = 1.24 - Math.abs(frac) * 0.45;
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(rootX, rootY, rootZ + 0.08 * scale),
          new THREE.Vector3(rootX * 1.38, rootY + 0.28 * scale * lenMult, rootZ - 0.4 * scale * lenMult),
          new THREE.Vector3(rootX * 1.56, rootY - 0.24 * scale * lenMult, rootZ - 0.88 * scale * lenMult),
        ],
        0.105 * scale,
        mats,
        { flutes: 3, ringCount: 5, mat: i % 2 === 0 ? mats.carapaceSculpted : mats.skinDarkSculpted },
      );
    }
    for (let i = 0; i < 5; i++) {
      const frac = i / 4 - 0.5;
      const rootX = frac * collarW * 0.72;
      const rootY = anchor.y - 0.14 * scale;
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(rootX, rootY, anchor.z + 0.14 * scale),
          new THREE.Vector3(rootX * 1.25, rootY - 0.18 * scale, anchor.z - 0.34 * scale),
          new THREE.Vector3(rootX * 1.35, rootY - 0.58 * scale, anchor.z - 0.62 * scale),
        ],
        0.095 * scale,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.carapaceSculpted },
      );
    }
  } else if (feature === 'crystalClusters') {
    addHollowMesh(
      parent,
      createScapularSocketGeometry(0.34 * scale, 0.30 * scale),
      mats.carapaceSculpted,
      mats,
      {
        pos: [anchor.x, anchor.y + 0.16 * scale, anchor.z + 0.22 * scale],
        hullOffset: 0.012,
      },
    );
    // Ossified bone calyx spurs gripping the base of the erupting Reishi crystal cluster
    for (const s of [-1, 1]) {
      addFlutedHorn(
        parent,
        [
          new THREE.Vector3(anchor.x + s * 0.14 * scale, anchor.y + 0.14 * scale, anchor.z + 0.16 * scale),
          new THREE.Vector3(anchor.x + s * 0.42 * scale, anchor.y + 0.34 * scale, anchor.z - 0.16 * scale),
        ],
        0.064 * scale,
        mats,
        { flutes: 4, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.007 },
      );
    }
    for (let i = 0; i < 5; i++) {
      const s = i === 0 ? 0 : (i % 2 === 0 ? 1 : -1) * (0.2 + Math.floor(i / 2) * 0.15);
      addHollowMesh(
        parent,
        new THREE.ConeGeometry(0.118 * scale, (0.94 - Math.abs(s) * 0.48) * scale, 6),
        mats.crystal,
        mats,
        {
          pos: [anchor.x + s * scale, anchor.y + (0.28 - Math.abs(s) * 0.14) * scale, anchor.z - 0.12 * scale],
          rot: [-0.72, 0, -s * 0.72],
          outline: 'crease',
        },
      );
    }
  } else if (feature === 'batWings') {
    addBatWings(parent, anchor, 0.84 * scale, mats, wingChainsOut);
  } else if (feature === 'shoulderPauldrons') {
    // Mount dual-tone obsidian under-mantle + 3-tiered laminar Espada/Adjuchas bone pauldrons onto arm shoulder pivots!
    for (const s of [-1, 1] as const) {
      const sideKey = s < 0 ? 'L' : 'R';
      const shBinding = anchors.shoulderPivots?.[sideKey];
      const targetParent = shBinding?.pivot ?? parent;
      const origin = shBinding?.origin ?? V_ZERO;
      const px = s * anchors.shoulderOffsetX - origin.x;
      const py = anchors.shoulderY + 0.14 * scale - origin.y;
      const pz = anchors.shoulderZ - origin.z;
      addHollowMesh(
        targetParent,
        createSculptedBonePauldronGeometry(0.62 * scale, 0.58 * scale, 0.53 * scale, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Armor_PauldronBacking_${sideKey}`,
          pos: [px + s * 0.035 * scale, py - 0.085 * scale, pz],
          rot: [0.06, s * 0.18, s * -0.14],
          hullOffset: 0.009,
        },
      );
      addHollowMesh(
        targetParent,
        createSculptedBonePauldronGeometry(0.68 * scale, 0.64 * scale, 0.58 * scale, s),
        mats.boneSculpted,
        mats,
        {
          name: `Armor_Pauldron_${sideKey}`,
          pos: [px, py, pz],
          rot: [0.06, s * 0.18, s * -0.14],
          hullOffset: 0.011,
        },
      );
      addHollowMesh(
        targetParent,
        createSculptedBoneGuardGeometry(0.28 * scale, 0.24 * scale, 0.12 * scale, 'kneecap'),
        mats.boneShadeSculpted,
        mats,
        {
          name: `Armor_PauldronCrest_${sideKey}`,
          pos: [px - s * 0.06 * scale, py + 0.22 * scale, pz + 0.04 * scale],
          rot: [0.12, s * 0.22, s * 0.35],
          hullOffset: 0.007,
        },
      );
      addFlutedHorn(
        targetParent,
        [
          new THREE.Vector3(px + s * 0.12 * scale, py + 0.12 * scale, pz),
          new THREE.Vector3(px + s * 0.48 * scale, py + 0.54 * scale, pz - 0.18 * scale),
        ],
        0.090 * scale,
        mats,
        { flutes: 4, ringCount: 5, mat: mats.boneSculpted, hullOffset: 0.008 },
      );
      addFlutedHorn(
        targetParent,
        [
          new THREE.Vector3(px + s * 0.22 * scale, py - 0.02 * scale, pz - 0.04 * scale),
          new THREE.Vector3(px + s * 0.54 * scale, py + 0.16 * scale, pz - 0.24 * scale),
        ],
        0.064 * scale,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.007 },
      );
    }
  }
}

/**
 * Helper that converts a tail curve into a nested multi-segment articulated chain
 * (`<prefix>_Seg00_Pivot -> Seg01_Pivot -> ...`) with smooth overlapping ball joints so
 * every tail can whip, coil, and strike cleanly in external engines with zero gaps!
 */
function buildArticulatedTailSegments(
  parent: THREE.Object3D,
  prefix: string,
  points: THREE.Vector3[],
  baseRadius: number,
  mat: THREE.Material,
  mats: HollowCreatureMaterials,
  options: {
    segmentCount?: number;
    taperTip?: boolean;
    endScale?: number;
    radialSegments?: number;
  } = {},
): { segments: THREE.Group[]; origins: THREE.Vector3[]; curve: THREE.CatmullRomCurve3 } {
  const curve = new THREE.CatmullRomCurve3(points);
  const segCount = options.segmentCount ?? 4;
  const taperTip = options.taperTip ?? true;
  const endScale = options.endScale ?? (taperTip ? 0.12 : 0.92);
  const rScaleAt = (t: number) =>
    taperTip ? THREE.MathUtils.lerp(1.0, endScale, Math.pow(t, 1.32)) : THREE.MathUtils.lerp(1.0, endScale, t);

  const segments: THREE.Group[] = [];
  const origins: THREE.Vector3[] = [];
  let curParent: THREE.Object3D = parent;
  let curParentOrigin = V_ZERO;

  for (let k = 0; k < segCount; k++) {
    const t0 = k / segCount;
    const t1 = (k + 1) / segCount;
    const segOrigin = curve.getPointAt(t0);
    const segPivot = makePivotGroup(
      curParent,
      `${prefix}_Seg${String(k).padStart(2, '0')}_Pivot`,
      segOrigin,
      curParentOrigin,
      'tailSegment',
    );
    segments.push(segPivot);
    origins.push(segOrigin);

    const tStart = k === 0 ? 0 : Math.max(0, t0 - 0.035);
    const tEnd = k === segCount - 1 ? 1 : Math.min(1, t1 + 0.035);
    const subPts: THREE.Vector3[] = [];
    const sampleSteps = 4;
    for (let s = 0; s <= sampleSteps; s++) {
      const tt = THREE.MathUtils.lerp(tStart, tEnd, s / sampleSteps);
      subPts.push(curve.getPointAt(tt).sub(segOrigin));
    }

    addCurvedTube(segPivot, subPts, baseRadius, mat, mats, {
      tubularSegments: 8,
      radialSegments: options.radialSegments ?? 10,
      taperBase: rScaleAt(tStart),
      taperEnd: rScaleAt(tEnd),
      capStart: true,
      capEnd: true,
      taperHullEnds: true,
    });

    // Armored sacral bone-and-chitin tail-root socket collar where Segment 00 emerges from the pelvis
    if (k === 0 && subPts.length >= 2) {
      const rootDir = subPts[1].clone().sub(subPts[0]);
      if (rootDir.lengthSq() > 1e-6) {
        const rootSleeve = addHollowMesh(
          segPivot,
          createSculptedJointSleeveGeometry(baseRadius * 1.16, baseRadius * 1.24, 1.18, 1.12),
          mats.boneShadeSculpted,
          mats,
          {
            name: `${prefix}_SacralSocket`,
            hullOffset: Math.max(0.005, baseRadius * 0.04),
          },
        );
        rootSleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rootDir.normalize());
      }
    }

    curParent = segPivot;
    curParentOrigin = segOrigin;
  }

  return { segments, origins, curve };
}

/**
 * Helper to mount overlapping curved dorsal carapace scute plates along articulated tails
 * so blade/scorpion/reptile tails have razor AAA silhouettes instead of plain tubes.
 */
function addTailDorsalScutes(
  built: { segments: THREE.Group[]; origins: THREE.Vector3[]; curve: THREE.CatmullRomCurve3 },
  baseRadius: number,
  count: number,
  mats: HollowCreatureMaterials,
  useBoneAlternation = true,
) {
  const worldUp = new THREE.Vector3(0, 1, 0);
  const basisMat = new THREE.Matrix4();
  const plateQuat = new THREE.Quaternion();
  const plateEuler = new THREE.Euler();
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1.4);
    const segIdx = Math.min(built.segments.length - 1, Math.floor(t * built.segments.length));
    const p = built.curve.getPointAt(t);
    const tan = built.curve.getTangentAt(t).normalize();
    const sideVec = new THREE.Vector3().crossVectors(worldUp, tan);
    if (sideVec.lengthSq() < 1e-4) sideVec.set(1, 0, 0);
    sideVec.normalize();
    const dorsalUp = new THREE.Vector3().crossVectors(tan, sideVec).normalize();
    if (dorsalUp.y < -0.5) dorsalUp.negate();
    const localR = baseRadius * THREE.MathUtils.lerp(1.0, 0.34, t);
    basisMat.makeBasis(sideVec, dorsalUp, tan);
    plateQuat.setFromRotationMatrix(basisMat);
    plateEuler.setFromQuaternion(plateQuat);
    const scutePos = p.clone().addScaledVector(dorsalUp, localR * 0.72).sub(built.origins[segIdx]);
    addHollowMesh(
      built.segments[segIdx],
      createSculptedArachnidCarapacePlateGeometry(localR * 2.2, localR * 1.65, localR * 0.62),
      useBoneAlternation && i % 2 === 0 ? mats.boneShadeSculpted : mats.carapaceSculpted,
      mats,
      {
        pos: [scutePos.x, scutePos.y, scutePos.z],
        rot: [plateEuler.x, plateEuler.y, plateEuler.z],
        hullOffset: Math.max(0.005, localR * 0.03),
      },
    );
  }
}

function addTail(
  parent: THREE.Object3D,
  hipAnchor: THREE.Vector3,
  tailStyle: HollowTailStyleId,
  scale: number,
  mats: HollowCreatureMaterials,
  tailChainsOut?: ArticulatedTailChain[],
) {
  if (tailStyle === 'none') return;

  // Embedded sacral tail-root fairing so every tail emerges organically from the pelvis!
  const rootPt = hipAnchor.clone().add(new THREE.Vector3(0, 0.02 * scale, 0.18 * scale));

  if (tailStyle === 'whipTail') {
    const tip = hipAnchor.clone().add(new THREE.Vector3(0.58 * scale, 0.62 * scale, -2.05 * scale));
    const pts = [
      rootPt,
      hipAnchor.clone().add(new THREE.Vector3(0, -0.14 * scale, -0.78 * scale)),
      hipAnchor.clone().add(new THREE.Vector3(0.36 * scale, 0.14 * scale, -1.52 * scale)),
      tip,
    ];
    const built = buildArticulatedTailSegments(parent, 'Tail', pts, 0.115 * scale, mats.skinDarkSculpted, mats, {
      segmentCount: 4,
      taperTip: true,
      endScale: 0.28,
    });
    addTailDorsalScutes(built, 0.105 * scale, 4, mats, true);
    const lastSeg = built.segments[built.segments.length - 1];
    const lastOrigin = built.origins[built.origins.length - 1];
    const tipRel = tip.clone().sub(lastOrigin);
    // Double-edged diamond bone harpoon-blade + twin swept ripper hooks tipping the whip tail!
    addWeaponBlade(
      lastSeg,
      [
        tipRel.clone().add(new THREE.Vector3(-0.06 * scale, -0.08 * scale, 0.12 * scale)),
        tipRel.clone(),
        tipRel.clone().add(new THREE.Vector3(0.18 * scale, 0.28 * scale, -0.46 * scale)),
      ],
      0.16 * scale,
      0.048 * scale,
      mats,
      {
        name: 'TailWeapon_WhipBarb',
        doubleEdged: true,
        bellyBoost: 0.24,
        edgeAxisHint: new THREE.Vector3(1, 0.2, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.006,
      },
    );
    for (const side of [-1, 1]) {
      addFlutedHorn(
        lastSeg,
        [
          tipRel.clone(),
          tipRel.clone().add(new THREE.Vector3(side * 0.14 * scale, -0.08 * scale, 0.16 * scale)),
        ],
        0.036 * scale,
        mats,
        { flutes: 3, ringCount: 2, mat: mats.carapaceSculpted, hullOffset: 0.005 },
      );
    }
    tailChainsOut?.push({ id: 'Tail', side: 0, kind: 'whip', segments: built.segments });
  } else if (tailStyle === 'spikedClubTail') {
    const tip = hipAnchor.clone().add(new THREE.Vector3(0.22 * scale, 0.1 * scale, -1.52 * scale));
    const pts = [rootPt, hipAnchor.clone().add(new THREE.Vector3(0, -0.16 * scale, -0.74 * scale)), tip];
    const built = buildArticulatedTailSegments(parent, 'Tail', pts, 0.14 * scale, mats.skinDarkSculpted, mats, {
      segmentCount: 4,
      taperTip: false,
      endScale: 0.96,
    });
    addTailDorsalScutes(built, 0.13 * scale, 4, mats, false);
    const lastSeg = built.segments[built.segments.length - 1];
    const lastOrigin = built.origins[built.origins.length - 1];
    const tipPivot = makePivotGroup(lastSeg, 'Tail_WeaponTip_Pivot', tip, lastOrigin, 'tailWeapon');
    addHollowMesh(
      tipPivot,
      createSculptedJointSleeveGeometry(0.16 * scale, 0.18 * scale, 1.18, 1.12),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'TailWeapon_ClubCollar',
        pos: [0, 0, 0.16 * scale],
        rot: [Math.PI * 0.5, 0, 0],
        hullOffset: 0.008,
      },
    );
    // Slim faceted obsidian war-mace core wrapped by 4 boldly projecting serrated bone axe-flange cleavers!
    addHollowMesh(
      tipPivot,
      createSculptedPalmGeometry(0.28 * scale, 0.36 * scale, 0.25 * scale),
      mats.carapaceSculpted,
      mats,
      {
        name: 'TailWeapon_SpikedClub',
        pos: [0, 0, -0.02 * scale],
        rot: [Math.PI * 0.5, 0, 0],
        hullOffset: 0.009,
      },
    );
    for (let f = 0; f < 4; f++) {
      const ang = (f / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rx = Math.cos(ang);
      const ry = Math.sin(ang);
      addWeaponBlade(
        tipPivot,
        [
          new THREE.Vector3(rx * 0.09 * scale, ry * 0.09 * scale, 0.16 * scale),
          new THREE.Vector3(rx * 0.29 * scale, ry * 0.29 * scale, -0.08 * scale),
          new THREE.Vector3(rx * 0.14 * scale, ry * 0.14 * scale, -0.40 * scale),
        ],
        0.28 * scale,
        0.054 * scale,
        mats,
        {
          serrations: 3,
          serrationDepth: 0.24,
          bellyBoost: 0.36,
          edgeAxisHint: new THREE.Vector3(rx, ry, 0),
          mat: mats.boneSculpted,
          hullOffset: 0.008,
        },
      );
    }
    // Terminal double-edged diamond bone spear-blade projecting straight from the mace tip
    addWeaponBlade(
      tipPivot,
      [new THREE.Vector3(0, 0, -0.14 * scale), new THREE.Vector3(0, 0.04 * scale, -0.72 * scale)],
      0.20 * scale,
      0.068 * scale,
      mats,
      {
        name: 'TailWeapon_ClubApexSpike',
        doubleEdged: true,
        bellyBoost: 0.20,
        edgeAxisHint: new THREE.Vector3(1, 0, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.008,
      },
    );
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      addFlutedHorn(
        tipPivot,
        [
          new THREE.Vector3(Math.cos(a) * 0.12 * scale, Math.sin(a) * 0.12 * scale, -0.04 * scale),
          new THREE.Vector3(Math.cos(a) * 0.48 * scale, Math.sin(a) * 0.48 * scale, -0.16 * scale),
        ],
        0.056 * scale,
        mats,
        { flutes: 4, ringCount: 3, mat: mats.boneShadeSculpted },
      );
    }
    tailChainsOut?.push({ id: 'Tail', side: 0, kind: 'club', segments: [...built.segments, tipPivot] });
  } else if (tailStyle === 'bladeTipTail') {
    const tip = hipAnchor.clone().add(new THREE.Vector3(0, 0.24 * scale, -1.58 * scale));
    const pts = [rootPt, hipAnchor.clone().add(new THREE.Vector3(0, -0.14 * scale, -0.82 * scale)), tip];
    const built = buildArticulatedTailSegments(parent, 'Tail', pts, 0.115 * scale, mats.skinDarkSculpted, mats, {
      segmentCount: 4,
      taperTip: true,
      endScale: 0.42,
    });
    addTailDorsalScutes(built, 0.115 * scale, 5, mats, true);
    const lastSeg = built.segments[built.segments.length - 1];
    const lastOrigin = built.origins[built.origins.length - 1];
    const tipPivot = makePivotGroup(lastSeg, 'Tail_WeaponTip_Pivot', tip, lastOrigin, 'tailWeapon');
    addHollowMesh(
      tipPivot,
      createSculptedJointSleeveGeometry(0.11 * scale, 0.13 * scale, 1.18, 1.12),
      mats.carapaceSculpted,
      mats,
      {
        name: 'TailWeapon_BladeCollar',
        pos: [0, 0, 0.06 * scale],
        rot: [Math.PI * 0.5, 0, 0],
        hullOffset: 0.006,
      },
    );
    // Broad flat-forged, serrated, fuller-grooved Bleach guillotine / halberd tail blade!
    addWeaponBlade(
      tipPivot,
      [
        new THREE.Vector3(0, -0.02 * scale, 0.08 * scale),
        new THREE.Vector3(0, 0.10 * scale, -0.34 * scale),
        new THREE.Vector3(0, 0.28 * scale, -0.88 * scale),
      ],
      0.36 * scale,
      0.072 * scale,
      mats,
      {
        name: 'TailWeapon_BoneBlade',
        serrations: 5,
        serrationDepth: 0.26,
        bellyBoost: 0.34,
        edgeAxisHint: new THREE.Vector3(0, -1, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.009,
      },
    );
    // Dual-tone obsidian dorsal reinforcement spine + twin curved basal parrying blades on the tail scythe-blade
    addWeaponBlade(
      tipPivot,
      [
        new THREE.Vector3(0, 0.06 * scale, 0.04 * scale),
        new THREE.Vector3(0, 0.20 * scale, -0.46 * scale),
      ],
      0.14 * scale,
      0.062 * scale,
      mats,
      {
        edgeAxisHint: new THREE.Vector3(0, 1, 0),
        mat: mats.carapaceSculpted,
        hullOffset: 0.006,
      },
    );
    for (const s of [-1, 1]) {
      addWeaponBlade(
        tipPivot,
        [
          new THREE.Vector3(s * 0.04 * scale, 0, 0.02 * scale),
          new THREE.Vector3(s * 0.26 * scale, 0.08 * scale, 0.18 * scale),
        ],
        0.105 * scale,
        0.036 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(0, 1, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.005,
        },
      );
    }
    tailChainsOut?.push({ id: 'Tail', side: 0, kind: 'blade', segments: [...built.segments, tipPivot] });
  } else if (tailStyle === 'scorpionStinger') {
    const stingerBase = hipAnchor.clone().add(new THREE.Vector3(0, 1.54 * scale, -0.62 * scale));
    const pts = [
      rootPt,
      hipAnchor.clone().add(new THREE.Vector3(0, 0.14 * scale, -1.02 * scale)),
      hipAnchor.clone().add(new THREE.Vector3(0, 1.06 * scale, -1.26 * scale)),
      stingerBase,
    ];
    const built = buildArticulatedTailSegments(parent, 'Tail', pts, 0.13 * scale, mats.carapaceSculpted, mats, {
      segmentCount: 4,
      taperTip: true,
      endScale: 0.45,
    });
    addTailDorsalScutes(built, 0.13 * scale, 6, mats, true);
    const lastSeg = built.segments[built.segments.length - 1];
    const lastOrigin = built.origins[built.origins.length - 1];
    const tipPivot = makePivotGroup(lastSeg, 'Tail_StingerTip_Pivot', stingerBase, lastOrigin, 'tailWeapon');
    // Swollen armored obsidian telson venom-bulb + dorsal bone shield + glowing emissive venom glands!
    addHollowMesh(
      tipPivot,
      createSculptedPalmGeometry(0.24 * scale, 0.28 * scale, 0.20 * scale),
      mats.carapaceSculpted,
      mats,
      {
        name: 'TailWeapon_TelsonBulb',
        pos: [0, 0.02 * scale, -0.02 * scale],
        hullOffset: 0.007,
      },
    );
    addHollowMesh(
      tipPivot,
      createSculptedBoneGuardGeometry(0.26 * scale, 0.22 * scale, 0.11 * scale, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'TailWeapon_TelsonShield',
        pos: [0, 0.09 * scale, -0.04 * scale],
        rot: [-0.45, 0, 0],
        hullOffset: 0.006,
      },
    );
    for (const s of [-1, 1]) {
      addHollowMesh(tipPivot, new THREE.SphereGeometry(0.042 * scale, 10, 8), mats.eyeGlow, mats, {
        pos: [s * 0.092 * scale, 0.01 * scale, 0.02 * scale],
        scale: [0.85, 0.72, 1.35],
        outline: 'none',
      });
    }
    // Razor-edged fuller-grooved venom aculeus lance curving aggressively forward to strike!
    addWeaponBlade(
      tipPivot,
      [
        new THREE.Vector3(0, 0.04 * scale, -0.04 * scale),
        new THREE.Vector3(0, -0.06 * scale, 0.28 * scale),
        new THREE.Vector3(0, -0.38 * scale, 0.68 * scale),
      ],
      0.20 * scale,
      0.064 * scale,
      mats,
      {
        name: 'TailWeapon_ScorpionStinger',
        bellyBoost: 0.22,
        edgeAxisHint: new THREE.Vector3(0, -1, 0),
        mat: mats.boneSculpted,
        hullOffset: 0.008,
      },
    );
    for (const s of [-1, 1]) {
      addWeaponBlade(
        tipPivot,
        [
          new THREE.Vector3(s * 0.08 * scale, 0.02 * scale, -0.02 * scale),
          new THREE.Vector3(s * 0.24 * scale, 0.14 * scale, -0.22 * scale),
        ],
        0.095 * scale,
        0.032 * scale,
        mats,
        {
          doubleEdged: true,
          edgeAxisHint: new THREE.Vector3(0, 1, 0),
          mat: mats.boneShadeSculpted,
          hullOffset: 0.005,
        },
      );
    }
    tailChainsOut?.push({ id: 'Tail', side: 0, kind: 'stinger', segments: [...built.segments, tipPivot] });
  } else if (tailStyle === 'twinForkTail') {
    for (const s of [-1, 1] as const) {
      const sideTag = s < 0 ? 'L' : 'R';
      const tip = hipAnchor.clone().add(new THREE.Vector3(s * 0.68 * scale, 0.34 * scale, -1.52 * scale));
      const pts = [
        rootPt,
        hipAnchor.clone().add(new THREE.Vector3(s * 0.28 * scale, -0.1 * scale, -0.72 * scale)),
        tip,
      ];
      const built = buildArticulatedTailSegments(parent, `Tail_${sideTag}`, pts, 0.095 * scale, mats.skinDarkSculpted, mats, {
        segmentCount: 3,
        taperTip: true,
        endScale: 0.32,
      });
      const lastSeg = built.segments[built.segments.length - 1];
      const lastOrigin = built.origins[built.origins.length - 1];
      const tipRel = tip.clone().sub(lastOrigin);
      addHollowMesh(
        lastSeg,
        createSculptedJointSleeveGeometry(0.068 * scale, 0.08 * scale, 1.15, 1.12),
        mats.carapaceSculpted,
        mats,
        {
          pos: [tipRel.x, tipRel.y, tipRel.z + 0.04 * scale],
          rot: [Math.PI * 0.5, 0, 0],
          hullOffset: 0.005,
        },
      );
      // Flat-forged serrated bone harpoon-scythe blade tipping each twin fork!
      addWeaponBlade(
        lastSeg,
        [
          tipRel.clone().add(new THREE.Vector3(-s * 0.05 * scale, -0.04 * scale, 0.10 * scale)),
          tipRel.clone(),
          tipRel.clone().add(new THREE.Vector3(s * 0.22 * scale, 0.24 * scale, -0.44 * scale)),
        ],
        0.175 * scale,
        0.046 * scale,
        mats,
        {
          name: `TailWeapon_ForkBarb_${sideTag}`,
          serrations: 3,
          serrationDepth: 0.24,
          bellyBoost: 0.24,
          edgeAxisHint: new THREE.Vector3(-s, 0.3, 0),
          mat: mats.boneSculpted,
          hullOffset: 0.006,
        },
      );
      tailChainsOut?.push({ id: `Tail_${sideTag}`, side: s, kind: 'fork', segments: built.segments });
    }
  } else if (tailStyle === 'thickReptileTail') {
    const tip = hipAnchor.clone().add(new THREE.Vector3(0.62 * scale, -0.16 * scale, -2.38 * scale));
    const pts = [
      rootPt,
      hipAnchor.clone().add(new THREE.Vector3(0, -0.24 * scale, -0.82 * scale)),
      hipAnchor.clone().add(new THREE.Vector3(0.26 * scale, -0.32 * scale, -1.68 * scale)),
      tip,
    ];
    const built = buildArticulatedTailSegments(parent, 'Tail', pts, 0.23 * scale, mats.skinSculpted, mats, {
      segmentCount: 4,
      taperTip: true,
    });
    addTailDorsalScutes(built, 0.23 * scale, 5, mats, false);
    // 5 flat-forged swept dorsal bone fin-blades running along the heavy reptile tail spine
    for (let i = 1; i <= 5; i++) {
      const t = i / 6.2;
      const segIdx = Math.min(built.segments.length - 1, Math.floor(t * built.segments.length));
      const pRel = built.curve.getPointAt(t).sub(built.origins[segIdx]);
      addWeaponBlade(
        built.segments[segIdx],
        [
          pRel.clone(),
          pRel.clone().add(new THREE.Vector3(0, (0.34 - t * 0.12) * scale, -0.18 * scale)),
        ],
        (0.16 - t * 0.04) * scale,
        0.042 * scale,
        mats,
        {
          edgeAxisHint: new THREE.Vector3(0, 0.2, -1),
          mat: i % 2 === 0 ? mats.boneSculpted : mats.boneShadeSculpted,
          hullOffset: 0.006,
        },
      );
    }
    // 4-blade stegosaur/Hollow thagomizer war-tail array (2 staggered pairs of razor bone blades!)
    const lastSeg = built.segments[built.segments.length - 1];
    const lastOrigin = built.origins[built.origins.length - 1];
    const tipRel = tip.clone().sub(lastOrigin);
    for (const pairIdx of [0, 1]) {
      const zShift = pairIdx === 0 ? 0.30 * scale : 0.12 * scale;
      const spreadX = pairIdx === 0 ? 0.34 * scale : 0.26 * scale;
      const liftY = pairIdx === 0 ? 0.22 * scale : 0.16 * scale;
      for (const s of [-1, 1]) {
        addWeaponBlade(
          lastSeg,
          [
            tipRel.clone().add(new THREE.Vector3(0, 0.02 * scale, zShift)),
            tipRel.clone().add(new THREE.Vector3(s * spreadX, liftY, zShift - 0.38 * scale)),
          ],
          (pairIdx === 0 ? 0.14 : 0.12) * scale,
          0.042 * scale,
          mats,
          {
            doubleEdged: true,
            edgeAxisHint: new THREE.Vector3(0, 1, 0),
            mat: mats.boneSculpted,
            hullOffset: 0.006,
          },
        );
      }
    }
    tailChainsOut?.push({ id: 'Tail', side: 0, kind: 'reptile', segments: built.segments });
  }
}

/**
 * Sculpts a sinewy, arched 3-toed + heel-spur clawed beast foot gripping y = 0 cleanly
 * (uses sculpted tarsal arch + multi-phalanx splayed toes instead of a round blob!).
 */
function addSculptedBeastFoot(
  parent: THREE.Object3D,
  ankle: THREE.Vector3,
  bulk: number,
  mats: HollowCreatureMaterials,
) {
  const footY = ankle.y - 0.16;
  addHollowMesh(parent, createSculptedJointGeometry(0.14 * bulk, 'ankle'), mats.skinSculpted, mats, {
    pos: [ankle.x, ankle.y, ankle.z],
    hullOffset: 0.006,
  });
  addHollowMesh(
    parent,
    createSculptedPalmGeometry(0.35 * bulk, 0.48 * bulk, 0.15 * bulk),
    mats.skinSculpted,
    mats,
    {
      pos: [ankle.x, footY + 0.12 * bulk, ankle.z - 0.02 * bulk],
      rot: [-Math.PI * 0.46, 0, 0],
      hullOffset: 0.009,
    },
  );
  // Dual-tone obsidian tarsal under-plate + faceted dorsal bone tarsal crest shield hugging the upper foot arch
  addHollowMesh(
    parent,
    createSculptedBoneGuardGeometry(0.38 * bulk, 0.28 * bulk, 0.085 * bulk, 'kneecap'),
    mats.carapaceSculpted,
    mats,
    {
      pos: [ankle.x, footY + 0.135 * bulk, ankle.z + 0.145 * bulk],
      rot: [-Math.PI * 0.42, 0, 0],
      hullOffset: 0.005,
    },
  );
  addHollowMesh(
    parent,
    createSculptedBoneGuardGeometry(0.34 * bulk, 0.24 * bulk, 0.09 * bulk, 'kneecap'),
    mats.boneShadeSculpted,
    mats,
    {
      pos: [ankle.x, footY + 0.152 * bulk, ankle.z + 0.165 * bulk],
      rot: [-Math.PI * 0.42, 0, 0],
      hullOffset: 0.006,
    },
  );
  for (let i = -1; i <= 1; i++) {
    const spreadX = i * 0.135 * bulk;
    const toeBase = new THREE.Vector3(ankle.x + spreadX * 0.72, footY + 0.11 * bulk, ankle.z + 0.28 * bulk);
    const toeMid = new THREE.Vector3(ankle.x + spreadX * 1.15, footY + 0.08 * bulk, ankle.z + 0.52 * bulk);
    const toeTip = new THREE.Vector3(
      ankle.x + spreadX * 1.62,
      footY + 0.004 * bulk,
      ankle.z + (0.86 - Math.abs(i) * 0.08) * bulk,
    );
    addSculptedLimb(parent, toeBase, toeMid, 0.054 * bulk, 0.042 * bulk, 'raptorial', mats.skinDarkSculpted, mats, {
      hullOffset: 0.006,
      radialSegments: 8,
    });
    // Dark obsidian toe cuticle sheath + dorsal knuckle spur + flat-forged blade-edged raptor foot talon!
    addHollowMesh(parent, createSculptedJointGeometry(0.044 * bulk, 'wrist'), mats.carapaceSculpted, mats, {
      pos: [toeMid.x, toeMid.y, toeMid.z],
      outline: 'none',
    });
    addFlutedHorn(
      parent,
      [
        toeMid.clone().add(new THREE.Vector3(0, 0.01 * bulk, -0.02 * bulk)),
        toeMid.clone().add(new THREE.Vector3(spreadX * 0.18, 0.095 * bulk, -0.09 * bulk)),
      ],
      0.026 * bulk,
      mats,
      { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.004 },
    );
    const talonMid = new THREE.Vector3().lerpVectors(toeMid, toeTip, 0.50).add(new THREE.Vector3(0, 0.055 * bulk, 0));
    addWeaponBlade(parent, [toeMid, talonMid, toeTip], 0.115 * bulk, 0.046 * bulk, mats, {
      edgeAxisHint: new THREE.Vector3(0, -1, 0),
      bellyBoost: 0.16,
      mat: mats.boneSculpted,
      hullOffset: 0.006,
    });
  }
  // Sharp flat-forged calcaneus heel-spur blade
  addWeaponBlade(
    parent,
    [
      new THREE.Vector3(ankle.x, footY + 0.13 * bulk, ankle.z - 0.02 * bulk),
      new THREE.Vector3(ankle.x, footY + 0.01 * bulk, ankle.z - 0.44 * bulk),
    ],
    0.11 * bulk,
    0.042 * bulk,
    mats,
    {
      edgeAxisHint: new THREE.Vector3(0, -1, 0),
      mat: mats.boneShadeSculpted,
      hullOffset: 0.006,
    },
  );
}

/**
 * Sculpts an articulated anatomical bipedal/digitigrade leg nested cleanly under
 * `Leg_L/R_HipPivot -> KneePivot -> [HockPivot ->] AnklePivot` so every leg segment is animatable!
 */
function addBipedLeg(
  parent: THREE.Object3D,
  hipPos: THREE.Vector3,
  side: -1 | 1,
  bulk: number,
  digitigrade: boolean,
  mats: HollowCreatureMaterials,
  stanceZOffset = 0,
  legLengthScale = 1.0,
  legChainsOut?: ArticulatedLegChain[],
  idPrefix = 'Leg',
  isFemale = false,
) {
  const sideTag = side < 0 ? 'L' : 'R';
  const L = legLengthScale;
  const knee = new THREE.Vector3(
    hipPos.x + side * (isFemale ? 0.10 : 0.12) * bulk,
    hipPos.y - (digitigrade ? 0.72 : 0.88) * L,
    hipPos.z + (digitigrade ? 0.4 : 0.26) * L + stanceZOffset * 0.45,
  );
  const ankle = new THREE.Vector3(
    hipPos.x + side * (isFemale ? 0.12 : 0.14) * bulk,
    hipPos.y - 1.72 * L,
    hipPos.z + (digitigrade ? -0.18 : 0.02) * L + stanceZOffset,
  );

  const hipPivot = makePivotGroup(parent, `${idPrefix}_${sideTag}_HipPivot`, hipPos, V_ZERO, 'legHip');
  const kneePivot = makePivotGroup(hipPivot, `${idPrefix}_${sideTag}_KneePivot`, knee, hipPos, 'legKnee');

  // Sculpted quadriceps thigh rooted deep inside the pelvis hip socket (tapered hull ends prevent hip seam lines!)
  const hipSocketRel = new THREE.Vector3(-side * (isFemale ? 0.095 : 0.08) * bulk, 0.14 * bulk, 0);
  const kneeRel = toRel(knee, hipPos);
  addSculptedLimb(
    hipPivot,
    hipSocketRel,
    kneeRel,
    (isFemale ? 0.318 : 0.305) * bulk,
    (isFemale ? 0.195 : 0.21) * bulk,
    isFemale ? 'femThigh' : 'thigh',
    mats.skinSculpted,
    mats,
    {
      bendDir: new THREE.Vector3(side * (isFemale ? 0.16 : 0.12), 0, 1),
      bendAmount: isFemale ? 0.052 : 0.045,
      hullOffset: 0.009,
    },
  );

  // Dual-tone outer-femur obsidian backing + bone cuisse armor plate seated cleanly on the outer quadriceps plane
  const thighDir = kneeRel.clone().normalize();
  const thighLen = kneeRel.length();
  const thighOut = new THREE.Vector3(side, 0.06, 0.18).normalize();
  const cuisseUp = thighDir.clone().negate();
  const cuisseRight = new THREE.Vector3().crossVectors(cuisseUp, thighOut);
  if (cuisseRight.lengthSq() < 1e-4) cuisseRight.set(0, 0, 1);
  cuisseRight.normalize();
  const cuisseFwd = new THREE.Vector3().crossVectors(cuisseRight, cuisseUp).normalize();
  const cuisseBasis = new THREE.Matrix4().makeBasis(cuisseRight, cuisseUp, cuisseFwd);
  const cuisseBacking = addHollowMesh(
    hipPivot,
    createSculptedBoneGuardGeometry(thighLen * 0.58, 0.25 * bulk, 0.092 * bulk, 'gauntlet'),
    mats.carapaceSculpted,
    mats,
    { hullOffset: 0.005 },
  );
  cuisseBacking.position.copy(kneeRel).multiplyScalar(0.50).addScaledVector(thighOut, 0.212 * bulk);
  cuisseBacking.quaternion.setFromRotationMatrix(cuisseBasis);
  const cuisseMesh = addHollowMesh(
    hipPivot,
    createSculptedBoneGuardGeometry(thighLen * 0.54, 0.22 * bulk, 0.095 * bulk, 'gauntlet'),
    mats.boneShadeSculpted,
    mats,
    { hullOffset: 0.005 },
  );
  cuisseMesh.position.copy(kneeRel).multiplyScalar(0.50).addScaledVector(thighOut, 0.238 * bulk);
  cuisseMesh.quaternion.setFromRotationMatrix(cuisseBasis);

  // AAA Ribbed Obsidian-Chitin Knee Tendon Sleeve + Faceted Chevron Bone Patella Knee-Shield + Lateral Knee Wing-Spur on kneePivot
  addHollowMesh(
    kneePivot,
    createSculptedJointSleeveGeometry(0.232 * bulk, 0.26 * bulk, 1.12, 1.10),
    mats.carapaceSculpted,
    mats,
    {
      pos: [0, 0, 0],
      hullOffset: 0.005,
    },
  );
  addHollowMesh(
    kneePivot,
    createSculptedBoneGuardGeometry(0.32 * bulk, 0.28 * bulk, 0.14 * bulk, 'kneecap'),
    mats.boneShadeSculpted,
    mats,
    {
      pos: [0, 0.02 * bulk, 0.16 * bulk],
      rot: [-0.08, 0, 0],
      hullOffset: 0.007,
    },
  );
  addFlutedHorn(
    kneePivot,
    [
      new THREE.Vector3(side * 0.12 * bulk, 0.02 * bulk, 0.10 * bulk),
      new THREE.Vector3(side * 0.26 * bulk, 0.14 * bulk, -0.06 * bulk),
    ],
    0.042 * bulk,
    mats,
    { flutes: 3, ringCount: 2, mat: mats.boneSculpted, hullOffset: 0.005 },
  );

  let hockPivot: THREE.Group | undefined;
  let anklePivot: THREE.Group;

  if (digitigrade) {
    const hock = new THREE.Vector3(
      hipPos.x + side * 0.15 * bulk,
      hipPos.y - 1.28 * L,
      hipPos.z - 0.28 * L + stanceZOffset * 0.75,
    );
    const footAnkle = new THREE.Vector3(ankle.x, ankle.y, ankle.z + 0.2);
    const hockRel = toRel(hock, knee);
    addSculptedLimb(
      kneePivot,
      V_ZERO,
      hockRel,
      (isFemale ? 0.195 : 0.205) * bulk,
      (isFemale ? 0.128 : 0.138) * bulk,
      isFemale ? 'femCalf' : 'calf',
      mats.skinSculpted,
      mats,
      {
        bendDir: new THREE.Vector3(0, 0, -1),
        bendAmount: 0.04,
        hullOffset: 0.009,
      },
    );
    // Dual-tone obsidian under-greave + contoured bone shin greave along the digitigrade tibia
    const digiShinMid = new THREE.Vector3().lerpVectors(V_ZERO, hockRel, 0.48);
    const digiShinLen = hockRel.length() * 0.70;
    const digiShinDir = hockRel.clone().normalize();
    const digiGreaveBacking = addHollowMesh(
      kneePivot,
      createSculptedBoneGuardGeometry(digiShinLen * 1.04, 0.22 * bulk, 0.10 * bulk, 'greave'),
      mats.carapaceSculpted,
      mats,
      { hullOffset: 0.005 },
    );
    digiGreaveBacking.position.copy(digiShinMid).add(new THREE.Vector3(0, 0.03 * bulk, 0.08 * bulk));
    digiGreaveBacking.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), digiShinDir);
    const digiGreaveMesh = addHollowMesh(
      kneePivot,
      createSculptedBoneGuardGeometry(digiShinLen, 0.18 * bulk, 0.10 * bulk, 'greave'),
      mats.boneShadeSculpted,
      mats,
      { hullOffset: 0.006 },
    );
    digiGreaveMesh.position.copy(digiShinMid).add(new THREE.Vector3(0, 0.045 * bulk, 0.108 * bulk));
    digiGreaveMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), digiShinDir);

    hockPivot = makePivotGroup(kneePivot, `${idPrefix}_${sideTag}_HockPivot`, hock, knee, 'legHock');
    addHollowMesh(hockPivot, createSculptedJointGeometry(0.11 * bulk, 'elbow'), mats.boneShadeSculpted, mats, {
      pos: [0, 0, 0],
      hullOffset: 0.005,
    });
    // Swept hock heel-spur bone blade
    addFlutedHorn(
      hockPivot,
      [new THREE.Vector3(0, 0.02 * bulk, 0), new THREE.Vector3(0, 0.08 * bulk, -0.24 * bulk)],
      0.046 * bulk,
      mats,
      { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
    );
    addSculptedLimb(
      hockPivot,
      V_ZERO,
      toRel(footAnkle, hock),
      0.138 * bulk,
      0.115 * bulk,
      'raptorial',
      mats.skinSculpted,
      mats,
      { hullOffset: 0.009 },
    );

    anklePivot = makePivotGroup(hockPivot, `${idPrefix}_${sideTag}_AnklePivot`, footAnkle, hock, 'legAnkle');
    addHollowMesh(
      anklePivot,
      createSculptedJointSleeveGeometry(0.148 * bulk, 0.18 * bulk, 1.12, 1.14),
      mats.carapaceSculpted,
      mats,
      { pos: [0, 0.04 * bulk, 0], hullOffset: 0.004 },
    );
    addSculptedBeastFoot(anklePivot, V_ZERO, bulk, mats);
  } else {
    const ankleRel = toRel(ankle, knee);
    addSculptedLimb(
      kneePivot,
      V_ZERO,
      ankleRel,
      (isFemale ? 0.205 : 0.215) * bulk,
      (isFemale ? 0.122 : 0.132) * bulk,
      isFemale ? 'femCalf' : 'calf',
      mats.skinSculpted,
      mats,
      {
        bendDir: new THREE.Vector3(0, 0, -1),
        bendAmount: 0.045,
        hullOffset: 0.009,
      },
    );
    // Dual-tone obsidian under-greave + contoured 3-tier bone shin greave aligned cleanly along anterior tibia!
    const shinMid = new THREE.Vector3().lerpVectors(V_ZERO, ankleRel, 0.48);
    const shinLen = ankleRel.length() * 0.72;
    const shinDir = ankleRel.clone().normalize();
    const greaveBacking = addHollowMesh(
      kneePivot,
      createSculptedBoneGuardGeometry(shinLen * 1.04, 0.25 * bulk, 0.115 * bulk, 'greave'),
      mats.carapaceSculpted,
      mats,
      { hullOffset: 0.005 },
    );
    greaveBacking.position.copy(shinMid).add(new THREE.Vector3(0, 0, 0.082 * bulk));
    greaveBacking.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), shinDir);
    const greaveMesh = addHollowMesh(
      kneePivot,
      createSculptedBoneGuardGeometry(shinLen, 0.20 * bulk, 0.115 * bulk, 'greave'),
      mats.boneShadeSculpted,
      mats,
      { hullOffset: 0.006 },
    );
    greaveMesh.position.copy(shinMid).add(new THREE.Vector3(0, 0, 0.115 * bulk));
    greaveMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), shinDir);

    // Swept dorsal Achilles bone spur fin for sharper predatory side & back leg silhouettes
    const achBase = new THREE.Vector3().lerpVectors(V_ZERO, ankleRel, 0.64).add(new THREE.Vector3(0, 0, -0.07 * bulk));
    addFlutedHorn(
      kneePivot,
      [achBase, achBase.clone().add(new THREE.Vector3(side * 0.04 * bulk, 0.08 * bulk, -0.24 * bulk))],
      0.044 * bulk,
      mats,
      { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
    );

    anklePivot = makePivotGroup(kneePivot, `${idPrefix}_${sideTag}_AnklePivot`, ankle, knee, 'legAnkle');
    addHollowMesh(
      anklePivot,
      createSculptedJointSleeveGeometry(0.155 * bulk, 0.19 * bulk, 1.12, 1.16),
      mats.carapaceSculpted,
      mats,
      { pos: [0, 0.05 * bulk, 0], hullOffset: 0.005 },
    );
    addSculptedBeastFoot(anklePivot, V_ZERO, bulk, mats);
  }

  legChainsOut?.push({
    id: `${idPrefix}_${sideTag}`,
    side,
    kind: 'biped',
    pairIndex: 0,
    hipPivot,
    kneePivot,
    hockPivot,
    anklePivot,
  });
}

/**
 * Sculpts a full muscular Hollow arm nested cleanly under
 * `<Prefix>_L/R_ShoulderPivot -> ElbowPivot -> HandPivot` so every arm, extra arm,
 * and forearm weapon is independently animatable in exported .glb files!
 */
function addMuscularArm(
  parent: THREE.Object3D,
  sh: THREE.Vector3,
  el: THREE.Vector3,
  wr: THREE.Vector3,
  side: -1 | 1,
  armBulk: number,
  weapon: HollowWeaponLimbId,
  mats: HollowCreatureMaterials,
  options: {
    bracerMat?: THREE.Material;
    shoulderBoneCap?: boolean;
    weaponScale?: number;
    upperKind?: SculptedLimbKind;
    forearmKind?: SculptedLimbKind;
    idPrefix?: string;
    tier?: 'primary' | 'secondary' | 'pedipalp';
    isFemale?: boolean;
  } = {},
  armChainsOut?: ArticulatedArmChain[],
): ArticulatedArmChain {
  const prefix = options.idPrefix ?? 'Arm';
  const sideTag = side < 0 ? 'L' : 'R';
  const isFemale = Boolean(options.isFemale);

  const shoulderPivot = makePivotGroup(parent, `${prefix}_${sideTag}_ShoulderPivot`, sh, V_ZERO, 'armShoulder');
  const elbowPivot = makePivotGroup(shoulderPivot, `${prefix}_${sideTag}_ElbowPivot`, el, sh, 'armElbow');
  const handPivot = makePivotGroup(elbowPivot, `${prefix}_${sideTag}_HandPivot`, wr, el, 'armHand');

  // Flow-integrated 3-head deltoid extending medially into the trapezius/clavicle yoke (soft outline prevents cut ring!)
  const deltoidGeo = createSculptedDeltoidGeometry((isFemale ? 0.295 : 0.32) * armBulk, side);
  addHollowMesh(shoulderPivot, deltoidGeo, mats.skinSculpted, mats, {
    pos: [-side * 0.11 * armBulk, 0.04, 0],
    hullOffset: 0.005,
    taperHullEnds: true,
  });
  if (options.shoulderBoneCap) {
    // Sweeping laminar bone shoulder armor cap (replaces marshmallow oval!)
    addHollowMesh(
      shoulderPivot,
      createSculptedBonePauldronGeometry(0.50 * armBulk, 0.46 * armBulk, 0.44 * armBulk, side),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [side * 0.06 * armBulk, 0.14 * armBulk, 0],
        rot: [0.06, sSign(side) * 0.18, sSign(side) * -0.14],
        hullOffset: 0.009,
      },
    );
    addFlutedHorn(
      shoulderPivot,
      [
        new THREE.Vector3(side * 0.16 * armBulk, 0.16 * armBulk, 0),
        new THREE.Vector3(side * 0.52 * armBulk, 0.42 * armBulk, -0.14 * armBulk),
      ],
      0.076 * armBulk,
      mats,
      { flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.007 },
    );
  }

  // Sculpted upper arm rooted deeply into deltoid socket & overlapping smoothly into elbow condyle
  const upperVec = new THREE.Vector3().subVectors(el, sh);
  const upperLen = Math.max(0.2, upperVec.length());
  const upperDir = upperVec.clone().divideScalar(upperLen);
  const foreVec = new THREE.Vector3().subVectors(wr, el);
  const foreLen = Math.max(0.2, foreVec.length());
  const foreDir = foreVec.clone().divideScalar(foreLen);
  const shInnerRel = new THREE.Vector3(-side * 0.10 * armBulk, 0.06 * armBulk, 0);
  const elUpperEndRel = toRel(el, sh).addScaledVector(upperDir, 0.07 * armBulk);
  addSculptedLimb(
    shoulderPivot,
    shInnerRel,
    elUpperEndRel,
    (isFemale ? 0.245 : 0.265) * armBulk,
    (isFemale ? 0.19 : 0.205) * armBulk,
    options.upperKind ?? (isFemale ? 'femUpperArm' : 'upperArm'),
    mats.skinSculpted,
    mats,
    {
      bendDir: new THREE.Vector3(side * 0.28, 0, 0.6),
      bendAmount: 0.04,
      hullOffset: 0.009,
    },
  );

  // Sleek sculpted bone-shade upper-arm rerebrace guard seated cleanly on the outer bicep-tricep ridge
  const upperOut = new THREE.Vector3(side, 0.12, -0.22).normalize();
  const upperUp = upperDir.clone().negate();
  const upperRight = new THREE.Vector3().crossVectors(upperUp, upperOut);
  if (upperRight.lengthSq() < 1e-4) upperRight.set(0, 0, 1);
  upperRight.normalize();
  const upperFwd = new THREE.Vector3().crossVectors(upperRight, upperUp).normalize();
  const bicepGuard = addHollowMesh(
    shoulderPivot,
    createSculptedBoneGuardGeometry(upperLen * 0.42, 0.19 * armBulk, 0.09 * armBulk, 'gauntlet'),
    mats.boneShadeSculpted,
    mats,
    { hullOffset: 0.005 },
  );
  bicepGuard.position.copy(upperVec).multiplyScalar(0.52).addScaledVector(upperOut, 0.205 * armBulk);
  bicepGuard.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(upperRight, upperUp, upperFwd));

  // Ribbed obsidian-chitin elbow tendon sleeve + angular olecranon condyle + swept bone spur on elbowPivot
  const elbowSleeve = addHollowMesh(
    elbowPivot,
    createSculptedJointSleeveGeometry(0.218 * armBulk, 0.24 * armBulk, 1.12, 1.10),
    mats.carapaceSculpted,
    mats,
    { pos: [0, 0, 0], hullOffset: 0.005 },
  );
  const elbowAvgDir = upperDir.clone().add(foreDir);
  if (elbowAvgDir.lengthSq() > 1e-4) {
    elbowSleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), elbowAvgDir.normalize());
  }
  addHollowMesh(elbowPivot, createSculptedJointGeometry(0.175 * armBulk, 'elbow'), mats.skinDarkSculpted, mats, {
    pos: [0, 0, 0],
    hullOffset: 0.004,
  });
  addFlutedHorn(
    elbowPivot,
    [
      new THREE.Vector3(0, 0, -0.04 * armBulk),
      new THREE.Vector3(side * 0.18 * armBulk, 0.08 * armBulk, -0.36 * armBulk),
    ],
    0.064 * armBulk,
    mats,
    { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.007 },
  );

  // Seamless sculpted muscular forearm + contoured outer ulnar bone gauntlet vambrace on elbowPivot
  const elForeStartRel = foreDir.clone().multiplyScalar(-0.06 * armBulk);
  const wrRel = toRel(wr, el);
  addSculptedLimb(
    elbowPivot,
    elForeStartRel,
    wrRel,
    (isFemale ? 0.205 : 0.22) * armBulk,
    (isFemale ? 0.135 : 0.145) * armBulk,
    options.forearmKind ?? (isFemale ? 'femForearm' : 'forearm'),
    options.bracerMat ?? mats.skinSculpted,
    mats,
    {
      bendDir: new THREE.Vector3(0, 0, 1),
      bendAmount: 0.032,
      hullOffset: 0.009,
    },
  );

  // Dual-tone obsidian backing plate + contoured laminar ulnar forearm bone gauntlet hugging the outer forearm
  const outAxis = new THREE.Vector3(side, 0.10, -0.42).normalize();
  const gauntMid = new THREE.Vector3().lerpVectors(V_ZERO, wrRel, 0.48).addScaledVector(outAxis, 0.132 * armBulk);
  const gauntBackMid = new THREE.Vector3().lerpVectors(V_ZERO, wrRel, 0.48).addScaledVector(outAxis, 0.102 * armBulk);
  const gauntUp = foreDir.clone().negate(); // t=1 faces toward elbow hood, t=0 toward wrist
  const gauntRight = new THREE.Vector3().crossVectors(gauntUp, outAxis);
  if (gauntRight.lengthSq() < 1e-4) gauntRight.set(0, 0, 1);
  gauntRight.normalize();
  const gauntFwd = new THREE.Vector3().crossVectors(gauntRight, gauntUp).normalize();
  const gauntBasis = new THREE.Matrix4().makeBasis(gauntRight, gauntUp, gauntFwd);
  const gauntBacking = addHollowMesh(
    elbowPivot,
    createSculptedBoneGuardGeometry(foreLen * 0.76, 0.24 * armBulk, 0.11 * armBulk, 'gauntlet'),
    mats.carapaceSculpted,
    mats,
    { hullOffset: 0.005 },
  );
  gauntBacking.position.copy(gauntBackMid);
  gauntBacking.quaternion.setFromRotationMatrix(gauntBasis);
  const gauntMesh = addHollowMesh(
    elbowPivot,
    createSculptedBoneGuardGeometry(foreLen * 0.72, 0.195 * armBulk, 0.11 * armBulk, 'gauntlet'),
    mats.boneShadeSculpted,
    mats,
    { hullOffset: 0.006 },
  );
  gauntMesh.position.copy(gauntMid);
  gauntMesh.quaternion.setFromRotationMatrix(gauntBasis);

  // Twin swept forearm osteoderm blade spurs erupting from the ulnar gauntlet
  for (let i = 0; i < 2; i++) {
    const fPt = new THREE.Vector3().lerpVectors(V_ZERO, wrRel, 0.30 + i * 0.26);
    addFlutedHorn(
      elbowPivot,
      [
        fPt.clone().addScaledVector(outAxis, 0.11 * armBulk),
        fPt.clone().addScaledVector(outAxis, (0.31 - i * 0.04) * armBulk).addScaledVector(gauntUp, 0.16 * armBulk),
      ],
      (0.052 - i * 0.008) * armBulk,
      mats,
      { flutes: 3, ringCount: 3, mat: mats.boneSculpted, hullOffset: 0.006 },
    );
  }

  // Ribbed obsidian-chitin carpal wrist-cuff sleeve bridging forearm cleanly into weapon hand!
  const wristSleeve = addHollowMesh(
    handPivot,
    createSculptedJointSleeveGeometry(0.158 * armBulk, 0.18 * armBulk, 1.12, 1.15),
    mats.carapaceSculpted,
    mats,
    { hullOffset: 0.005 },
  );
  wristSleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), foreDir);
  wristSleeve.position.copy(foreDir).multiplyScalar(-0.04 * armBulk);

  // Weapon hand anchored directly inside handPivot at local (0, 0, 0)!
  addForearmWeapon(
    handPivot,
    V_ZERO,
    foreVec,
    weapon,
    options.weaponScale ?? armBulk,
    mats,
    side,
  );

  const chain: ArticulatedArmChain = {
    id: `${prefix}_${sideTag}`,
    side,
    tier: options.tier ?? 'primary',
    shoulderPivot,
    elbowPivot,
    handPivot,
  };
  armChainsOut?.push(chain);
  return chain;
}

function sSign(n: number): number {
  return n >= 0 ? 1 : -1;
}

// ============================================================================
// 3. ALL 10 RADICALLY DISTINCT HOLLOW BODY MORPHOLOGIES (ADJUCHAS & HUGE)
// ============================================================================

interface BuiltHollowBodyResult {
  headAnchor: THREE.Vector3;
  neckBase: THREE.Vector3;
  headRotX: number;
  headRotY?: number;
  bodyRig: HollowBodyRig;
}

function buildHollowBody(
  body: THREE.Group,
  dna: HollowDNA,
  mats: HollowCreatureMaterials,
): BuiltHollowBodyResult {
  const b = dna.bulk;
  const reach = dna.limbReach;
  const hunch = dna.hunch;
  const asym = dna.asymmetry;

  const torsoGroup = new THREE.Group();
  torsoGroup.name = 'Body_Torso';
  torsoGroup.userData.rigPart = 'torso';
  body.add(torsoGroup);

  const arms: ArticulatedArmChain[] = [];
  const legs: ArticulatedLegChain[] = [];
  const wings: ArticulatedWingChain[] = [];
  const tailChains: ArticulatedTailChain[] = [];
  let abdomenPivot: THREE.Group | undefined;
  let capePivot: THREE.Group | undefined;

  const finishRig = (
    neckPivot: THREE.Group,
    neckBase: THREE.Vector3,
    headAnchor: THREE.Vector3,
    headRotX: number,
    headRotY?: number,
  ): BuiltHollowBodyResult => ({
    headAnchor,
    neckBase,
    headRotX,
    headRotY,
    bodyRig: {
      archetype: dna.archetype,
      torsoGroup,
      neckPivot,
      arms,
      legs,
      wings,
      tailChains,
      abdomenPivot,
      capePivot,
    },
  });

  const isFemale = dna.physique === 'female';
  const bustScale = dna.bustScale ?? 1.2;
  const torsoOpts = { physique: dna.physique, bustScale };

  // Helper to compute exact dorsal surface anchor for any vertical torso variant
  const torsoBackAnchor = (
    variant: Parameters<typeof sampleTorsoSpineMetrics>[0],
    torsoBaseY: number,
    torsoBaseZ: number,
    torsoH: number,
    bulkUsed: number,
    hunchUsed: number,
    tFrac: number,
  ): THREE.Vector3 => {
    const m = sampleTorsoSpineMetrics(variant, bulkUsed, hunchUsed, tFrac, torsoOpts);
    return new THREE.Vector3(0, torsoBaseY + torsoH * tFrac, torsoBaseZ + m.spineZ - m.halfDepth * 0.88);
  };

  if (dna.archetype === 'muscularBiped') {
    const hipY = 1.92;
    const torsoBaseY = hipY - 0.2;
    const torsoH = 1.98;
    const torsoGeo = createSculptedTorsoGeometry('muscular', b, hunch, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
      name: 'Torso_Mesh',
      pos: [0, torsoBaseY, 0],
      hullOffset: 0.017,
    });
    addHollowMesh(torsoGroup, createSculptedPelvisGeometry(b * 1.02, torsoOpts), mats.skinSculpted, mats, {
      name: 'Pelvis_Mesh',
      pos: [0, hipY - 0.02, -0.02],
      hullOffset: 0.005,
      taperHullEnds: true,
    });

    const chestM = sampleTorsoSpineMetrics('muscular', b, hunch, 0.72, torsoOpts);
    const chestY = torsoBaseY + torsoH * 0.72;
    const chestZ = chestM.spineZ;
    const shX = Math.max(0.84 * b, chestM.halfWidth * 0.96);

    // Articulated corded neck pivot carrying both neck and Hollow mask
    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.88, chestZ + 0.04);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.05, chestZ + 0.28);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.29 * b, 0.21 * b, 'tendonNeck', mats.skinSculpted, mats);

    addBleachTorsoBoneAccents(torsoGroup, chestY, chestZ, chestM.halfDepth, shX, hipY, -0.02, b, mats, {
      isFemale,
      bustScale,
    });

    // Paired dual-tone obsidian scapular plates + swept bone wing-fins framing the muscular upper back
    for (const s of [-1, 1] as const) {
      addHollowMesh(
        torsoGroup,
        createSculptedBonePauldronGeometry(0.36 * b, 0.50 * b, 0.24 * b, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Muscular_ScapulaPlate_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.34 * b, chestY + 0.08 * b, chestZ - chestM.halfDepth * 0.66],
          rot: [-0.14, s * -0.32, s * 0.18],
          hullOffset: 0.006,
        },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.24 * b, chestY + 0.14 * b, chestZ - chestM.halfDepth * 0.56),
          new THREE.Vector3(s * 0.58 * b, chestY + 0.34 * b, chestZ - chestM.halfDepth * 0.96),
          new THREE.Vector3(s * 0.72 * b, chestY + 0.56 * b, chestZ - chestM.halfDepth * 1.18),
        ],
        0.056 * b,
        mats,
        { name: `Muscular_ScapulaCrest_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.006 },
      );
      // Obsidian pectoral collar harness strap + swept lumbar dorsal bone spur
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.22 * b, chestY + 0.26 * b, chestZ + chestM.halfDepth * 0.72),
          new THREE.Vector3(s * shX * 0.62, chestY + 0.22 * b, chestZ + chestM.halfDepth * 0.42),
          new THREE.Vector3(s * shX * 0.94, chestY + 0.10 * b, chestZ - 0.06 * b),
        ],
        0.054 * b,
        mats,
        { name: `Muscular_PecHarness_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.005 },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.18 * b, hipY + 0.26 * b, -0.22 * b),
          new THREE.Vector3(s * 0.42 * b, hipY + 0.44 * b, -0.52 * b),
        ],
        0.048 * b,
        mats,
        { name: `Muscular_LumbarSpur_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 3, mat: mats.boneSculpted, hullOffset: 0.005 },
      );
    }

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      const armBulk = b * (1 + s * asym * 0.14);
      const forwardShift = s > 0 ? 0.18 : -0.1;
      const sh = new THREE.Vector3(s * shX, chestY + 0.12, chestZ + forwardShift * 0.35);
      const el = new THREE.Vector3(s * (shX + 0.32 * b), chestY - 0.56, chestZ + 0.14 + forwardShift * 0.8);
      const wr = new THREE.Vector3(s * (shX + 0.16 * b), chestY - 1.32 * reach, chestZ + 0.54 + forwardShift);
      const armChain = addMuscularArm(torsoGroup, sh, el, wr, s, armBulk, dna.weaponLimb, mats, { isFemale }, arms);
      shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: armChain.shoulderPivot, origin: sh };

      addBipedLeg(
        torsoGroup,
        new THREE.Vector3(s * (isFemale ? 0.365 : 0.35) * b, hipY - 0.02, -0.04),
        s,
        b,
        false,
        mats,
        s > 0 ? 0.24 : -0.2,
        1.0,
        legs,
        'Leg',
        isFemale,
      );
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, chestY - 0.06, chestZ + chestM.halfDepth * 0.4),
      1.64 * b,
      1.42 * b,
      mats,
      isFemale,
    );
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: torsoBackAnchor('muscular', torsoBaseY, 0, torsoH, b, hunch, 0.72),
        shoulderOffsetX: shX,
        shoulderY: chestY + 0.12,
        shoulderZ: chestZ,
        shoulderPivots,
      },
      b,
      dna.backFeature,
      mats,
      wings,
    );
    addTail(torsoGroup, new THREE.Vector3(0, hipY - 0.08, -0.38 * b), dna.tailStyle, b, mats, tailChains);

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.06, 0.08)), 0.08 + hunch * 0.12, -0.06);
  }

  if (dna.archetype === 'gorillaKnuckle') {
    const hipY = 1.48;
    const torsoBaseY = hipY - 0.18;
    const torsoBaseZ = -0.22;
    const torsoH = 2.08;
    const gorillaHunch = hunch + 0.36;
    const torsoGeo = createSculptedTorsoGeometry('gorilla', b, gorillaHunch, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
      name: 'Torso_Mesh',
      pos: [0, torsoBaseY, torsoBaseZ],
      hullOffset: 0.019,
    });
    addHollowMesh(torsoGroup, createSculptedPelvisGeometry(b * 1.12, torsoOpts), mats.skinSculpted, mats, {
      name: 'Pelvis_Mesh',
      pos: [0, hipY - 0.04, torsoBaseZ - 0.02],
      hullOffset: 0.005,
      taperHullEnds: true,
    });

    const chestM = sampleTorsoSpineMetrics('gorilla', b, gorillaHunch, 0.72, torsoOpts);
    const chestY = torsoBaseY + torsoH * 0.72;
    const chestZ = torsoBaseZ + chestM.spineZ;
    const shX = Math.max(1.06 * b, chestM.halfWidth * 0.94);

    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.8, chestZ + 0.08);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 0.9, chestZ + 0.58);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.38 * b, 0.26 * b, 'tendonNeck', mats.skinSculpted, mats);

    addBleachTorsoBoneAccents(torsoGroup, chestY, chestZ, chestM.halfDepth, shX, hipY, torsoBaseZ - 0.02, b * 1.06, mats, {
      isFemale,
      bustScale,
    });

    // Towering sculpted gorilla nuchal trapezius ridge hump + massive carved bone shoulder yoke bridging both pauldrons
    const napeM = sampleTorsoSpineMetrics('gorilla', b, gorillaHunch, 0.86, torsoOpts);
    const napeY = torsoBaseY + torsoH * 0.86;
    const napeZ = torsoBaseZ + napeM.spineZ - napeM.halfDepth * 0.32;
    addHollowMesh(
      torsoGroup,
      createScapularSocketGeometry(0.46 * b, 0.56 * b),
      mats.skinSculpted,
      mats,
      {
        name: 'Gorilla_NuchalHump',
        pos: [0, napeY, napeZ],
        rot: [-0.36, 0, 0],
        hullOffset: 0.010,
      },
    );
    for (const s of [-1, 1] as const) {
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(0, napeY + 0.22 * b, napeZ - 0.06 * b),
          new THREE.Vector3(s * shX * 0.52, chestY + 0.38 * b, chestZ - 0.14 * b),
          new THREE.Vector3(s * shX * 0.98, chestY + 0.26 * b, chestZ - 0.02 * b),
        ],
        0.105 * b,
        mats,
        {
          name: `Gorilla_ShoulderYoke_${s < 0 ? 'L' : 'R'}`,
          flutes: 4,
          ringCount: 5,
          mat: mats.boneSculpted,
          hullOffset: 0.008,
        },
      );
      // Heavy spiked obsidian collar brace anchoring the nuchal hump into the upper chest + twin dorsal scapular war-horns
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.26 * b, chestY + 0.34 * b, chestZ + chestM.halfDepth * 0.56),
          new THREE.Vector3(s * shX * 0.72, chestY + 0.22 * b, chestZ + chestM.halfDepth * 0.26),
          new THREE.Vector3(s * shX * 0.96, chestY + 0.04 * b, chestZ - 0.18 * b),
        ],
        0.072 * b,
        mats,
        {
          name: `Gorilla_CollarBrace_${s < 0 ? 'L' : 'R'}`,
          flutes: 3,
          ringCount: 4,
          mat: mats.carapaceSculpted,
          hullOffset: 0.006,
        },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.32 * b, napeY - 0.04 * b, napeZ - 0.10 * b),
          new THREE.Vector3(s * 0.72 * b, napeY + 0.42 * b, napeZ - 0.46 * b),
          new THREE.Vector3(s * 0.92 * b, napeY + 0.78 * b, napeZ - 0.68 * b),
        ],
        0.078 * b,
        mats,
        {
          name: `Gorilla_ScapulaHorn_${s < 0 ? 'L' : 'R'}`,
          flutes: 4,
          ringCount: 4,
          mat: mats.boneSculpted,
          hullOffset: 0.007,
        },
      );
    }

    // 4 heavy overlapping obsidian/bone dorsal ridge carapace plates running along the hunched gorilla spine
    for (let i = 0; i < 4; i++) {
      const t = 0.78 - i * 0.14;
      const pm = sampleTorsoSpineMetrics('gorilla', b, gorillaHunch, t, torsoOpts);
      const py = torsoBaseY + torsoH * t;
      addHollowMesh(
        torsoGroup,
        createSculptedArachnidCarapacePlateGeometry((0.92 - i * 0.08) * b, 0.44 * b, 0.26 * b),
        i % 2 === 0 ? mats.boneShadeSculpted : mats.carapaceSculpted,
        mats,
        {
          name: `Gorilla_DorsalPlate_${i}`,
          pos: [0, py, torsoBaseZ + pm.spineZ - pm.halfDepth * 0.82],
          rot: [-Math.PI * 0.42 - i * 0.06, Math.PI, 0],
          hullOffset: 0.008,
        },
      );
    }

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      const armBulk = b * 1.24 * (1 + s * asym * 0.12);
      const sh = new THREE.Vector3(s * shX, chestY + 0.08, chestZ + 0.04);
      const el = new THREE.Vector3(s * (shX + 0.38 * b), chestY - 0.74, chestZ + 0.32);
      const wr = new THREE.Vector3(s * (shX + 0.16 * b), Math.max(0.76, chestY - 1.66 * reach), chestZ + 0.96);
      const armChain = addMuscularArm(
        torsoGroup,
        sh,
        el,
        wr,
        s,
        armBulk,
        dna.weaponLimb,
        mats,
        {
          bracerMat: mats.skinDarkSculpted,
          shoulderBoneCap: true,
          weaponScale: armBulk * 0.88,
          isFemale,
        },
        arms,
      );
      shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: armChain.shoulderPivot, origin: sh };

      addBipedLeg(
        torsoGroup,
        new THREE.Vector3(s * 0.43 * b, hipY, torsoBaseZ),
        s,
        b * 1.06,
        true,
        mats,
        s > 0 ? 0.16 : -0.14,
        0.9,
        legs,
        'Leg',
        isFemale,
      );
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, chestY - 0.12, chestZ + chestM.halfDepth * 0.44),
      1.9 * b,
      1.5 * b,
      mats,
      isFemale,
    );
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: torsoBackAnchor('gorilla', torsoBaseY, torsoBaseZ, torsoH, b, gorillaHunch, 0.72),
        shoulderOffsetX: shX,
        shoulderY: chestY + 0.08,
        shoulderZ: chestZ + 0.04,
        shoulderPivots,
      },
      b * 1.12,
      dna.backFeature,
      mats,
      wings,
    );
    addTail(torsoGroup, new THREE.Vector3(0, hipY - 0.08, torsoBaseZ - 0.44 * b), dna.tailStyle, b, mats, tailChains);

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.02, 0.16)), 0.14 + hunch * 0.12);
  }

  if (dna.archetype === 'serpentWyrm') {
    const waistY = 2.02;
    const torsoBaseY = waistY - 0.18;
    const torsoBaseZ = 0.04;
    const torsoH = 1.88;
    const torsoGeo = createSculptedTorsoGeometry('serpent', b, hunch, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
      name: 'Torso_Mesh',
      pos: [0, torsoBaseY, torsoBaseZ],
      hullOffset: 0.018,
    });

    const chestM = sampleTorsoSpineMetrics('serpent', b, hunch, 0.72, torsoOpts);
    const chestY = torsoBaseY + torsoH * 0.72;
    const chestZ = torsoBaseZ + chestM.spineZ;
    const shX = Math.max(0.78 * b, chestM.halfWidth * 0.94);

    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.88, chestZ + 0.04);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.08, chestZ + 0.3);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.26 * b, 0.19 * b, 'tendonNeck', mats.skinSculpted, mats);

    addBleachTorsoBoneAccents(torsoGroup, chestY, chestZ, chestM.halfDepth, shX, waistY, torsoBaseZ, b * 0.92, mats, {
      includeHipCrests: false,
      includeWaistTassets: false,
      isFemale,
      bustScale,
    });

    // Segmented obsidian waist-collar girdle + ventral belly-scales bridging lower abs seamlessly into the serpent coil
    addHollowMesh(
      torsoGroup,
      createSculptedWaistBeltGeometry(0.41 * b, 0.34 * b, 0.24 * b, 0.064 * b),
      mats.carapaceSculpted,
      mats,
      {
        name: 'Serpent_WaistCollar',
        pos: [0, waistY + 0.04 * b, torsoBaseZ + 0.02 * b],
        hullOffset: 0.007,
      },
    );
    for (let i = 0; i < 3; i++) {
      const t = 0.26 - i * 0.08;
      const pm = sampleTorsoSpineMetrics('serpent', b, hunch, Math.max(0.05, t), torsoOpts);
      addHollowMesh(
        torsoGroup,
        createSculptedBoneGuardGeometry(0.18 * b, pm.halfWidth * 1.42, 0.085 * b, 'chestPlate'),
        i % 2 === 0 ? mats.boneShadeSculpted : mats.carapaceSculpted,
        mats,
        {
          name: `Serpent_VentralScute_${i}`,
          pos: [0, torsoBaseY + torsoH * t, torsoBaseZ + pm.spineZ + pm.halfDepth * 0.78],
          rot: [0.06, 0, 0],
          hullOffset: 0.005,
        },
      );
    }

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      // Sleek fanned cobra-hood armor flange + twin ribbed inner membrane fins + glowing Reishi hood-eye markings!
      addHollowMesh(
        torsoGroup,
        createSculptedWaistTassetGeometry(0.16 * b, 0.98 * b, 0.62 * b, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Serpent_CobraHood_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.84 * b, chestY + 0.24 * b, chestZ - 0.18 * b],
          rot: [-0.08, s * 0.44, s * 0.26],
          hullOffset: 0.007,
        },
      );
      addHollowMesh(
        torsoGroup,
        new THREE.SphereGeometry(0.085 * b, 10, 8),
        mats.eyeGlow,
        mats,
        {
          name: `Serpent_HoodEyeMark_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.90 * b, chestY + 0.34 * b, chestZ - 0.14 * b],
          rot: [-0.08, s * 0.44, s * 0.26],
          scale: [0.55, 1.35, 0.45],
          outline: 'none',
        },
      );
      addHollowMesh(
        torsoGroup,
        createSculptedWaistTassetGeometry(0.10 * b, 0.82 * b, 0.52 * b, s),
        mats.wingMembrane,
        mats,
        {
          name: `Serpent_CobraMembrane_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.96 * b, chestY + 0.22 * b, chestZ - 0.22 * b],
          rot: [-0.06, s * 0.48, s * 0.36],
          hullOffset: 0.005,
        },
      );
      for (let i = 0; i < 3; i++) {
        addFlutedHorn(
          torsoGroup,
          [
            new THREE.Vector3(s * 0.24 * b, chestY + (0.30 - i * 0.22) * b, chestZ - 0.12 * b),
            new THREE.Vector3(s * (0.96 - i * 0.08) * b, chestY + (0.38 - i * 0.24) * b, chestZ - 0.26 * b),
            new THREE.Vector3(s * (1.32 - i * 0.12) * b, chestY + (0.18 - i * 0.24) * b, chestZ - 0.16 * b),
          ],
          0.068 * b,
          mats,
          { flutes: 3, ringCount: 4, mat: mats.boneSculpted },
        );
      }
      // Swept lateral thoracic rib-gill bone blades below the cobra hood
      for (let g = 0; g < 2; g++) {
        const gy = chestY - (0.34 + g * 0.20) * b;
        addFlutedHorn(
          torsoGroup,
          [
            new THREE.Vector3(s * 0.34 * b, gy, chestZ + 0.08 * b),
            new THREE.Vector3(s * (0.74 - g * 0.08) * b, gy + 0.06 * b, chestZ - 0.24 * b),
          ],
          (0.052 - g * 0.006) * b,
          mats,
          { name: `Serpent_ThoracicGill_${s < 0 ? 'L' : 'R'}_${g}`, flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
        );
      }
      const armBulk = b * 0.88 * (1 + s * asym * 0.12);
      const isStrike = s > 0;
      const sh = new THREE.Vector3(s * shX, chestY + (isStrike ? 0.1 : 0.02), chestZ + (isStrike ? 0.06 : -0.04));
      const el = new THREE.Vector3(
        s * (shX + (isStrike ? 0.32 : 0.22) * b),
        chestY - (isStrike ? 0.38 : 0.56),
        chestZ + (isStrike ? 0.42 : 0.16),
      );
      const wr = new THREE.Vector3(
        s * (shX + (isStrike ? -0.06 : 0.14) * b),
        chestY - (isStrike ? 0.78 : 1.18) * reach,
        chestZ + (isStrike ? 0.98 : 0.64),
      );
      const armChain = addMuscularArm(torsoGroup, sh, el, wr, s, armBulk, dna.weaponLimb, mats, { isFemale }, arms);
      shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: armChain.shoulderPivot, origin: sh };
    }

    // Thick coiled muscular serpent body split into 7 chained articulated spine/tail segments
    // (`Tail_Seg00_Pivot -> ... -> Tail_Seg06_Pivot`) with seamless socket overlaps & parented scutes!
    const coilPts = [
      new THREE.Vector3(0, waistY + 0.16, 0.04),
      new THREE.Vector3(0.1, 1.24, -0.32),
      new THREE.Vector3(0.9 * b, 0.54, -0.84),
      new THREE.Vector3(1.32 * b, 0.38, 0.2),
      new THREE.Vector3(0.16, 0.34, 1.06 * b),
      new THREE.Vector3(-1.12 * b, 0.34, 0.42),
      new THREE.Vector3(-1.42 * b, 0.38, -0.78),
      new THREE.Vector3(-0.62 * b, 0.76, -1.68),
      new THREE.Vector3(0.28 * b, 1.62, -1.86),
    ];
    const baseTailR = 0.46 * b;
    const coilCurve = new THREE.CatmullRomCurve3(coilPts);
    const segCount = 7;
    const coilSegments: THREE.Group[] = [];
    const coilOrigins: THREE.Vector3[] = [];
    let curParent: THREE.Object3D = torsoGroup;
    let curOrigin = V_ZERO;

    for (let k = 0; k < segCount; k++) {
      const t0 = k / segCount;
      const t1 = (k + 1) / segCount;
      const segOrigin = coilCurve.getPointAt(t0);
      const segPivot = makePivotGroup(
        curParent,
        `Tail_Seg${String(k).padStart(2, '0')}_Pivot`,
        segOrigin,
        curOrigin,
        'serpentTailSegment',
      );
      coilSegments.push(segPivot);
      coilOrigins.push(segOrigin);

      const tStart = k === 0 ? 0 : Math.max(0, t0 - 0.025);
      const tEnd = k === segCount - 1 ? 1 : Math.min(1, t1 + 0.025);
      addHollowMesh(
        segPivot,
        createSculptedSerpentCoilGeometry(coilPts, baseTailR, 9, 16, [tStart, tEnd], segOrigin),
        mats.skinSculpted,
        mats,
        { name: `SerpentCoil_Seg${String(k).padStart(2, '0')}`, hullOffset: 0.013, taperHullEnds: true },
      );

      curParent = segPivot;
      curOrigin = segOrigin;
    }

    // Mount overlapping curved chevron dorsal carapace plates & bold bone spine fins along the coil!
    const worldUp = new THREE.Vector3(0, 1, 0);
    const basisMat = new THREE.Matrix4();
    const plateQuat = new THREE.Quaternion();
    const plateEuler = new THREE.Euler();
    for (let i = 1; i <= 11; i++) {
      const t = i / 12.4;
      const segIdx = Math.min(segCount - 1, Math.floor(t * segCount));
      const segPivot = coilSegments[segIdx];
      const segOrigin = coilOrigins[segIdx];
      const p = coilCurve.getPointAt(t);
      const tan = coilCurve.getTangentAt(t).normalize();
      const sideVec = new THREE.Vector3().crossVectors(worldUp, tan);
      if (sideVec.lengthSq() < 1e-4) sideVec.set(1, 0, 0);
      sideVec.normalize();
      const dorsalUp = new THREE.Vector3().crossVectors(tan, sideVec).normalize();

      const localR = baseTailR * THREE.MathUtils.lerp(1.04, 0.18, Math.pow(t, 1.2));
      const scuteGeo = createSculptedArachnidCarapacePlateGeometry(
        localR * 2.15,
        localR * 1.48,
        localR * 0.68,
      );
      basisMat.makeBasis(sideVec, dorsalUp, tan);
      plateQuat.setFromRotationMatrix(basisMat);
      plateEuler.setFromQuaternion(plateQuat);
      const scutePos = p.clone().addScaledVector(dorsalUp, localR * 0.78).sub(segOrigin);
      addHollowMesh(
        segPivot,
        scuteGeo,
        i % 3 === 0 ? mats.boneShadeSculpted : mats.carapaceSculpted,
        mats,
        {
          name: `SerpentScute_${String(i).padStart(2, '0')}`,
          pos: [scutePos.x, scutePos.y, scutePos.z],
          rot: [plateEuler.x, plateEuler.y, plateEuler.z],
          hullOffset: Math.max(0.006, localR * 0.024),
        },
      );

      if (i <= 9) {
        addFlutedHorn(
          segPivot,
          toRelArr(
            [
              p.clone().addScaledVector(dorsalUp, localR * 0.56),
              p.clone().addScaledVector(dorsalUp, localR * 1.18).addScaledVector(tan, localR * 0.34),
              p.clone().addScaledVector(dorsalUp, localR * 1.66).addScaledVector(tan, localR * 0.88),
            ],
            segOrigin,
          ),
          Math.max(0.038, localR * 0.24),
          mats,
          { flutes: 4, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.008 },
        );
      }
    }

    // Razor ossified bone harpoon spear tip mounted on the final articulated tail segment (`Tail_Seg06_Pivot`)
    {
      const tipPivot = coilSegments[segCount - 1];
      const tipOrigin = coilOrigins[segCount - 1];
      const tipBase = coilCurve.getPointAt(0.95);
      const tipEnd = coilCurve.getPointAt(1.0);
      const tipTan = coilCurve.getTangentAt(1.0).normalize();
      const tipSide = new THREE.Vector3().crossVectors(worldUp, tipTan);
      if (tipSide.lengthSq() < 1e-4) tipSide.set(1, 0, 0);
      tipSide.normalize();
      const tipUp = new THREE.Vector3().crossVectors(tipTan, tipSide).normalize();

      addFlutedHorn(
        tipPivot,
        toRelArr(
          [
            tipBase.clone(),
            tipEnd.clone().addScaledVector(tipTan, 0.22 * b),
            tipEnd.clone().addScaledVector(tipTan, 0.72 * b).addScaledVector(tipUp, 0.14 * b),
          ],
          tipOrigin,
        ),
        0.13 * b,
        mats,
        { name: 'SerpentTail_HarpoonTip', flutes: 4, ringCount: 5, mat: mats.boneSculpted, hullOffset: 0.009 },
      );
      for (const side of [-1, 1]) {
        addFlutedHorn(
          tipPivot,
          toRelArr(
            [
              tipEnd.clone().addScaledVector(tipTan, 0.06 * b),
              tipEnd
                .clone()
                .addScaledVector(tipTan, -0.18 * b)
                .addScaledVector(tipSide, side * 0.26 * b)
                .addScaledVector(tipUp, 0.06 * b),
            ],
            tipOrigin,
          ),
          0.062 * b,
          mats,
          { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.006 },
        );
      }
    }
    tailChains.push({ id: 'SerpentCoil', side: 0, kind: 'serpentCoil', segments: coilSegments });

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, chestY - 0.06, chestZ + chestM.halfDepth * 0.44),
      1.44 * b,
      1.32 * b,
      mats,
      isFemale,
    );
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: torsoBackAnchor('serpent', torsoBaseY, torsoBaseZ, torsoH, b, hunch, 0.72),
        shoulderOffsetX: shX,
        shoulderY: chestY + 0.06,
        shoulderZ: chestZ,
        shoulderPivots,
      },
      b * 0.94,
      dna.backFeature,
      mats,
      wings,
    );

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.04, 0.08)), 0.1 + hunch * 0.1);
  }

  if (dna.archetype === 'quadrupedBeast') {
    const bodyY = 1.58;
    const chestCenter = new THREE.Vector3(0, bodyY + 0.24 + hunch * 0.14, 0.98);
    const hipCenter = new THREE.Vector3(0, bodyY + 0.06, -1.24);

    const spineCurve = new THREE.CatmullRomCurve3([
      hipCenter.clone().add(new THREE.Vector3(0, 0.02, -0.14)),
      new THREE.Vector3(0, bodyY + 0.12, -0.14),
      chestCenter.clone(),
      new THREE.Vector3(0, bodyY + 0.58 - hunch * 0.16, 1.82),
    ]);
    const quadRings: SculptRingSample[] = [];
    const qSegs = 24;
    for (let i = 0; i <= qSegs; i++) {
      const t = i / qSegs;
      const center = spineCurve.getPointAt(t);
      const tan = spineCurve.getTangentAt(t);
      const right = new THREE.Vector3(1, 0, 0);
      const up = new THREE.Vector3().crossVectors(tan, right).normalize();
      if (up.y < 0) up.negate();

      const rW =
        (t < 0.34
          ? THREE.MathUtils.lerp(0.46, 0.28, t / 0.34)
          : t < 0.74
            ? THREE.MathUtils.lerp(0.28, 0.62, (t - 0.34) / 0.40)
            : THREE.MathUtils.lerp(0.62, 0.27, (t - 0.74) / 0.26)) * b;
      const rH =
        (t < 0.34
          ? THREE.MathUtils.lerp(0.46, 0.28, t / 0.34)
          : t < 0.74
            ? THREE.MathUtils.lerp(0.28, 0.72, (t - 0.34) / 0.40)
            : THREE.MathUtils.lerp(0.72, 0.29, (t - 0.74) / 0.26)) * b;
      quadRings.push({
        center,
        right,
        forward: up,
        profile: (theta: number) => {
          const c = Math.cos(theta);
          const s = Math.sin(theta);
          const absX = Math.abs(c);
          const ventralMask = Math.max(0, -s);
          const sq = Math.pow(Math.pow(Math.abs(c), 2.55) + Math.pow(Math.abs(s), 2.55), -1 / 2.55);
          const spineRidge = Math.pow(Math.max(0, s), 3) * 0.16 * b;
          const scapula =
            t > 0.54 && t < 0.82
              ? Math.exp(-Math.pow((absX - 0.56) / 0.26, 2)) * Math.max(0, s) * 0.17 * b
              : 0;
          const ribWave = t > 0.36 && t < 0.74 ? Math.sin(t * 56) * absX * 0.044 * b : 0;
          // Female Sphinx/Panther front-ventral bust mounds
          const sphinxBust =
            isFemale && t > 0.56 && t < 0.88 && ventralMask > 0.05
              ? Math.sin(((t - 0.56) / 0.32) * Math.PI) *
                Math.exp(-Math.pow((absX - 0.38) / 0.26, 2)) *
                (1.0 - 0.88 * Math.exp(-Math.pow(absX / 0.13, 2))) *
                Math.pow(ventralMask, 0.8) *
                0.24 *
                bustScale *
                b
              : 0;
          const ao =
            0.96 -
            Math.max(0, -s) * 0.22 -
            Math.max(0, -Math.sin(t * 56)) * 0.09 -
            (isFemale && t > 0.56 && t < 0.88 ? Math.exp(-Math.pow(absX / 0.13, 2)) * ventralMask * 0.36 : 0);
          // Predatory feline dorsal-to-ventral countershading (darker cool spine + brighter chest/belly)
          const bellyMask = THREE.MathUtils.smoothstep(-s, 0.05, 0.55);
          const dorsalDark = Math.pow(Math.max(0, s), 1.6) * 0.18;
          const flankShade = absX * 0.08;
          const tint: [number, number, number] = [
            THREE.MathUtils.lerp(0.92, 1.08, bellyMask) - dorsalDark - flankShade,
            THREE.MathUtils.lerp(0.94, 1.06, bellyMask) - dorsalDark * 0.88 - flankShade * 0.8,
            THREE.MathUtils.lerp(1.00, 1.02, bellyMask) - dorsalDark * 0.45,
          ];
          return { rx: c * sq * (rW + ribWave) + Math.sign(c) * sphinxBust * 0.32, rz: s * sq * rH + spineRidge + scapula - sphinxBust, ao, tint };
        },
      });
    }
    addHollowMesh(torsoGroup, createSculptedLoftGeometry(quadRings, 24, true, true), mats.skinSculpted, mats, {
      name: 'Torso_SpineMesh',
      hullOffset: 0.016,
    });

    // Overlapping dorsal thoracic bone carapace plates & vertebral crest spines along quadruped spine
    for (let i = 0; i < 5; i++) {
      const t = 0.24 + i * 0.12;
      const p = spineCurve.getPointAt(t);
      const plateW = (0.58 + Math.sin(t * Math.PI) * 0.42) * b;
      const plateL = 0.44 * b;
      const plateT = 0.24 * b;
      addHollowMesh(
        torsoGroup,
        createSculptedArachnidCarapacePlateGeometry(plateW, plateL, plateT),
        i % 2 === 0 ? mats.boneShadeSculpted : mats.carapaceSculpted,
        mats,
        {
          name: `Quadruped_DorsalPlate_${i}`,
          pos: [0, p.y + (0.42 + (t > 0.5 ? 0.14 : 0)) * b, p.z],
          rot: [-0.14, Math.PI, 0],
          hullOffset: 0.008,
        },
      );
      // Prowling saber-spine dorsal bone blade erupting from each thoracic carapace plate
      const spineBaseY = p.y + (0.44 + (t > 0.5 ? 0.14 : 0)) * b;
      const spineLen = (0.32 + Math.sin(t * Math.PI) * 0.18) * b;
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(0, spineBaseY - 0.04 * b, p.z + 0.04 * b),
          new THREE.Vector3(0, spineBaseY + spineLen * 0.65, p.z - spineLen * 0.55),
          new THREE.Vector3(0, spineBaseY + spineLen, p.z - spineLen * 1.05),
        ],
        0.058 * b,
        mats,
        { name: `Quadruped_SaberSpine_${i}`, flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.006 },
      );
    }

    // Ossified predatory feline cervical ruff / mane collar hugging the quadruped neck cleanly
    addHollowMesh(
      torsoGroup,
      createSculptedBoneGorgetGeometry(0.30 * b, 0.28 * b, 0.09 * b),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Quadruped_CervicalRuff',
        pos: [0, bodyY + 0.40 - hunch * 0.10, 1.38],
        rot: [1.18, 0, 0],
        hullOffset: 0.007,
      },
    );

    const neckBase = new THREE.Vector3(0, bodyY + 0.45 - hunch * 0.12, 1.54);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');

    const shX = 0.48 * b;
    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      const sideTag = s < 0 ? 'L' : 'R';
      // Swept Arrancar-Panther dorsal scapular bone blade-fins + obsidian under-collar straps hugging the feline chest!
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.28 * b, bodyY + 0.56 * b, 1.12),
          new THREE.Vector3(s * 0.58 * b, bodyY + 0.84 * b, 0.48),
          new THREE.Vector3(s * 0.52 * b, bodyY + 0.96 * b, -0.06),
        ],
        0.074 * b,
        mats,
        { name: `Quadruped_ScapularBlade_${sideTag}`, flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.008 },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.20 * b, bodyY + 0.52 * b, 1.24),
          new THREE.Vector3(s * 0.54 * b, bodyY + 0.24 * b, 1.06),
          new THREE.Vector3(s * 0.22 * b, bodyY - 0.24 * b, 1.16),
        ],
        0.066 * b,
        mats,
        { name: `Quadruped_ChestHarness_${sideTag}`, flutes: 3, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.006 },
      );

      // 3 sculpted curved lateral thoracic rib-armor arches hugging the beast ribcage flanks
      for (let r = 0; r < 3; r++) {
        const rz = 0.74 - r * 0.34;
        addFlutedHorn(
          torsoGroup,
          [
            new THREE.Vector3(s * 0.26 * b, bodyY + 0.44 * b, rz),
            new THREE.Vector3(s * 0.54 * b, bodyY + 0.16 * b, rz - 0.08 * b),
            new THREE.Vector3(s * 0.30 * b, bodyY - 0.18 * b, rz + 0.08 * b),
          ],
          (0.050 - r * 0.005) * b,
          mats,
          { flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.006 },
        );
      }

      // Articulated feline foreleg (`Leg_Front_L/R_HipPivot -> KneePivot -> HockPivot -> AnklePivot`)
      const fShift = s > 0 ? 0.3 : -0.24;
      const fSh = new THREE.Vector3(s * shX, bodyY + 0.24, 1.06 + fShift * 0.24);
      const fEl = new THREE.Vector3(s * 0.56 * b, bodyY - 0.5, 0.52 + fShift * 0.52);
      const fWrist = new THREE.Vector3(s * 0.48 * b, 0.32, 1.16 + fShift);
      const fPaw = new THREE.Vector3(s * 0.48 * b, 0.18, 1.28 + fShift);

      const fHipPivot = makePivotGroup(torsoGroup, `Leg_Front_${sideTag}_HipPivot`, fSh, V_ZERO, 'legHip');
      const fKneePivot = makePivotGroup(fHipPivot, `Leg_Front_${sideTag}_KneePivot`, fEl, fSh, 'legKnee');
      const fHockPivot = makePivotGroup(fKneePivot, `Leg_Front_${sideTag}_WristPivot`, fWrist, fEl, 'legHock');
      const fAnklePivot = makePivotGroup(fHockPivot, `Leg_Front_${sideTag}_PawPivot`, fPaw, fWrist, 'legAnkle');
      shoulderPivots[sideTag] = { pivot: fHipPivot, origin: fSh };

      addHollowMesh(fHipPivot, createSculptedDeltoidGeometry(0.30 * b, s), mats.skinSculpted, mats, {
        pos: [-s * 0.06 * b, 0.06, 0],
        hullOffset: 0.006,
        taperHullEnds: true,
      });
      // Sleek scapular bone shoulder-guard on quadruped foreleg
      addHollowMesh(fHipPivot, createSculptedBonePauldronGeometry(0.42 * b, 0.44 * b, 0.38 * b, s), mats.boneShadeSculpted, mats, {
        pos: [s * 0.04 * b, 0.10 * b, 0.04 * b],
        rot: [0.18, s * 0.22, s * -0.14],
        hullOffset: 0.007,
      });
      const fUpperDir = new THREE.Vector3().subVectors(fEl, fSh).normalize();
      const fForeDir = new THREE.Vector3().subVectors(fWrist, fEl).normalize();
      addSculptedLimb(
        fHipPivot,
        new THREE.Vector3(-s * 0.06 * b, 0.08 * b, 0),
        toRel(fEl, fSh).addScaledVector(fUpperDir, 0.07 * b),
        0.245 * b,
        0.18 * b,
        'upperArm',
        mats.skinSculpted,
        mats,
        { hullOffset: 0.01 },
      );
      addHollowMesh(fKneePivot, createSculptedJointSleeveGeometry(0.16 * b, 0.20 * b, 1.14, 1.12), mats.carapaceSculpted, mats, {
        pos: [0, 0, 0],
        hullOffset: 0.005,
      });
      addHollowMesh(fKneePivot, createSculptedJointGeometry(0.155 * b, 'elbow'), mats.boneShadeSculpted, mats, {
        pos: [0, 0, 0],
        hullOffset: 0.006,
      });
      const fWristRel = toRel(fWrist, fEl);
      addSculptedLimb(
        fKneePivot,
        fForeDir.clone().multiplyScalar(-0.07 * b),
        fWristRel,
        0.175 * b,
        0.12 * b,
        'forearm',
        mats.skinSculpted,
        mats,
        { hullOffset: 0.01 },
      );
      // Dual-tone obsidian shin backing + razor ivory tibial crest on feline forelegs
      const fShinMid = new THREE.Vector3().lerpVectors(V_ZERO, fWristRel, 0.50);
      const fShinGuard = addHollowMesh(
        fKneePivot,
        createSculptedBoneGuardGeometry(fWristRel.length() * 0.66, 0.16 * b, 0.095 * b, 'greave'),
        mats.carapaceSculpted,
        mats,
        { hullOffset: 0.005 },
      );
      fShinGuard.position.copy(fShinMid).add(new THREE.Vector3(0, 0, 0.08 * b));
      fShinGuard.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), fForeDir);
      const fTop = new THREE.Vector3().lerpVectors(V_ZERO, fWristRel, 0.14).add(new THREE.Vector3(0, 0, 0.115 * b));
      const fBot = new THREE.Vector3().lerpVectors(V_ZERO, fWristRel, 0.84).add(new THREE.Vector3(0, 0, 0.082 * b));
      addFlutedHorn(fKneePivot, [fTop, fBot], 0.054 * b, mats, {
        flutes: 3,
        ringCount: 3,
        mat: mats.boneShadeSculpted,
        hullOffset: 0.006,
      });
      addSculptedLimb(fHockPivot, V_ZERO, toRel(fPaw, fWrist), 0.12 * b, 0.105 * b, 'raptorial', mats.skinSculpted, mats, { hullOffset: 0.009 });
      addSculptedBeastFoot(fAnklePivot, V_ZERO, b * 0.9, mats);

      legs.push({
        id: `Leg_Front_${sideTag}`,
        side: s,
        kind: 'quadFront',
        pairIndex: 0,
        hipPivot: fHipPivot,
        kneePivot: fKneePivot,
        hockPivot: fHockPivot,
        anklePivot: fAnklePivot,
      });

      // Articulated feline hindleg (`Leg_Back_L/R_HipPivot -> KneePivot -> HockPivot -> PawPivot`)
      const hHip = new THREE.Vector3(s * 0.46 * b, bodyY + 0.12, -1.2);
      const hKnee = new THREE.Vector3(s * 0.54 * b, bodyY - 0.52, -0.74 - fShift * 0.35);
      const hHock = new THREE.Vector3(s * 0.5 * b, 0.72, -1.62 - fShift * 0.65);
      const hPaw = new THREE.Vector3(s * 0.48 * b, 0.18, -1.14 - fShift);

      const hHipPivot = makePivotGroup(torsoGroup, `Leg_Back_${sideTag}_HipPivot`, hHip, V_ZERO, 'legHip');
      const hKneePivot = makePivotGroup(hHipPivot, `Leg_Back_${sideTag}_KneePivot`, hKnee, hHip, 'legKnee');
      const hHockPivot = makePivotGroup(hKneePivot, `Leg_Back_${sideTag}_HockPivot`, hHock, hKnee, 'legHock');
      const hAnklePivot = makePivotGroup(hHockPivot, `Leg_Back_${sideTag}_PawPivot`, hPaw, hHock, 'legAnkle');

      // Dual-tone obsidian under-haunch backing + sculpted lateral bone haunch armor crest matching the foreleg shoulder-guard
      addHollowMesh(hHipPivot, createSculptedBonePauldronGeometry(0.40 * b, 0.42 * b, 0.36 * b, s), mats.carapaceSculpted, mats, {
        name: `Quadruped_HaunchBacking_${sideTag}`,
        pos: [s * 0.095 * b, 0.03 * b, 0.05 * b],
        rot: [0.14, s * 0.18, s * -0.18],
        hullOffset: 0.005,
      });
      addHollowMesh(hHipPivot, createSculptedBonePauldronGeometry(0.36 * b, 0.38 * b, 0.34 * b, s), mats.boneShadeSculpted, mats, {
        pos: [s * 0.125 * b, 0.04 * b, 0.06 * b],
        rot: [0.14, s * 0.18, s * -0.18],
        hullOffset: 0.006,
      });
      const hUpperDir = new THREE.Vector3().subVectors(hKnee, hHip).normalize();
      const hMidDir = new THREE.Vector3().subVectors(hHock, hKnee).normalize();
      addSculptedLimb(
        hHipPivot,
        new THREE.Vector3(-s * 0.06 * b, 0.08 * b, 0),
        toRel(hKnee, hHip).addScaledVector(hUpperDir, 0.07 * b),
        0.31 * b,
        0.20 * b,
        'thigh',
        mats.skinSculpted,
        mats,
        { hullOffset: 0.01 },
      );
      addHollowMesh(hKneePivot, createSculptedBoneGuardGeometry(0.28 * b, 0.24 * b, 0.16 * b, 'kneecap'), mats.boneShadeSculpted, mats, {
        pos: [0, 0.01 * b, 0.07 * b],
        hullOffset: 0.006,
      });
      addSculptedLimb(
        hKneePivot,
        hMidDir.clone().multiplyScalar(-0.07 * b),
        toRel(hHock, hKnee),
        0.19 * b,
        0.135 * b,
        'calf',
        mats.skinSculpted,
        mats,
        { hullOffset: 0.01 },
      );
      addHollowMesh(hHockPivot, createSculptedJointSleeveGeometry(0.125 * b, 0.17 * b, 1.15, 1.14), mats.carapaceSculpted, mats, {
        pos: [0, 0, 0],
        hullOffset: 0.004,
      });
      addHollowMesh(hHockPivot, createSculptedJointGeometry(0.115 * b, 'elbow'), mats.boneShadeSculpted, mats, {
        pos: [0, 0, 0],
        hullOffset: 0.006,
      });
      addSculptedLimb(hHockPivot, V_ZERO, toRel(hPaw, hHock), 0.135 * b, 0.11 * b, 'raptorial', mats.skinSculpted, mats, { hullOffset: 0.009 });
      addSculptedBeastFoot(hAnklePivot, V_ZERO, b * 0.88, mats);

      legs.push({
        id: `Leg_Back_${sideTag}`,
        side: s,
        kind: 'quadBack',
        pairIndex: 1,
        hipPivot: hHipPivot,
        kneePivot: hKneePivot,
        hockPivot: hHockPivot,
        anklePivot: hAnklePivot,
      });
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, bodyY + 0.18, 1.48),
      1.26 * b,
      1.1 * b,
      mats,
    );
    const quadBackPt = spineCurve.getPointAt(0.55);
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: new THREE.Vector3(0, quadBackPt.y + 0.44 * b, quadBackPt.z),
        shoulderOffsetX: shX,
        shoulderY: bodyY + 0.28,
        shoulderZ: 1.02,
        shoulderPivots,
      },
      b * 0.94,
      dna.backFeature,
      mats,
      wings,
    );
    addTail(
      torsoGroup,
      new THREE.Vector3(0, bodyY + 0.08, -1.52),
      dna.tailStyle === 'none' ? 'whipTail' : dna.tailStyle,
      b * 1.12,
      mats,
      tailChains,
    );

    return finishRig(neckPivot, neckBase, new THREE.Vector3(0, bodyY + 0.62 - hunch * 0.16, 1.98), 0.06 + hunch * 0.12);
  }

  if (dna.archetype === 'insectoidMantis') {
    const hipY = 1.94;
    const torsoBaseY = hipY - 0.12;
    const torsoBaseZ = 0.06;
    const torsoH = 1.86;
    const mantisHunch = hunch + 0.18;
    const torsoGeo = createSculptedTorsoGeometry('insectoid', b * 0.94, mantisHunch, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, isFemale ? mats.skinSculpted : mats.carapaceSculpted, mats, {
      name: 'Torso_ThoraxMesh',
      pos: [0, torsoBaseY, torsoBaseZ],
      hullOffset: 0.016,
    });

    const chestM = sampleTorsoSpineMetrics('insectoid', b * 0.94, mantisHunch, 0.72, torsoOpts);
    const chestY = torsoBaseY + torsoH * 0.72;
    const chestZ = torsoBaseZ + chestM.spineZ;
    const shX = Math.max(0.68 * b, chestM.halfWidth * 0.94);

    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.88, chestZ + 0.04);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.1, chestZ + 0.34);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.2 * b, 0.15 * b, 'raptorial', mats.carapaceSculpted, mats);

    // Sculpted obsidian pronotum gorget collar + sleek folded dorsal elytra wing-cases + hip-tassets
    addHollowMesh(
      torsoGroup,
      createSculptedBoneGorgetGeometry(0.26 * b, 0.26 * b, 0.08 * b),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Mantis_PronotumCollar',
        pos: [0, chestY + 0.26 * b, chestZ + 0.02 * b],
        rot: [0.12, 0, 0],
        hullOffset: 0.006,
      },
    );
    // Segmented frontal thoracic bone sternite plates (shifted below bust on female mantis so breasts stay uncovered!)
    for (let st = 0; st < 2; st++) {
      const stT = (isFemale ? 0.41 : 0.56) - st * (isFemale ? 0.17 : 0.22);
      const stM = sampleTorsoSpineMetrics('insectoid', b * 0.94, mantisHunch, stT, torsoOpts);
      addHollowMesh(
        torsoGroup,
        createSculptedBoneGuardGeometry(0.24 * b, stM.halfWidth * 1.48, 0.10 * b, 'chestPlate'),
        st === 0 ? mats.boneShadeSculpted : mats.boneSculpted,
        mats,
        {
          name: `Mantis_ThoraxSternite_${st}`,
          pos: [0, torsoBaseY + torsoH * stT, torsoBaseZ + stM.spineZ + stM.halfDepth * 0.82],
          rot: [0.08, 0, 0],
          hullOffset: 0.005,
        },
      );
    }
    for (const s of [-1, 1] as const) {
      addHollowMesh(
        torsoGroup,
        createSculptedBonePauldronGeometry(0.36 * b, 0.88 * b, 0.22 * b, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Mantis_Elytra_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.24 * b, chestY - 0.16 * b, chestZ - chestM.halfDepth * 0.96],
          rot: [0.32, s * -0.18, s * 0.12],
          hullOffset: 0.007,
        },
      );
      addHollowMesh(
        torsoGroup,
        createSculptedWaistTassetGeometry(0.10 * b, 0.72 * b, 0.34 * b, s),
        mats.wingMembrane,
        mats,
        {
          name: `Mantis_InnerWingCase_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.34 * b, chestY - 0.24 * b, chestZ - chestM.halfDepth * 0.92],
          rot: [0.36, s * -0.26, s * 0.18],
          hullOffset: 0.004,
        },
      );
      addHollowMesh(
        torsoGroup,
        createSculptedJointSleeveGeometry(0.24 * b, 0.22 * b, 1.18, 1.12),
        mats.carapaceSculpted,
        mats,
        {
          name: `Mantis_CoxaSocket_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.32 * b, hipY, -0.04],
          rot: [0, 0, s * 0.35],
          hullOffset: 0.005,
        },
      );
      addHollowMesh(
        torsoGroup,
        createSculptedWaistTassetGeometry(0.18 * b, 0.42 * b, 0.28 * b, s),
        mats.boneShadeSculpted,
        mats,
        {
          name: `Mantis_HipTasset_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.34 * b, hipY - 0.06 * b, 0.0],
          rot: [0.06, 0, s * -0.14],
          hullOffset: 0.005,
        },
      );
    }

    // Articulated tapered mantis abdomen pivoted cleanly at the waist petiole
    const abdOrigin = new THREE.Vector3(0, hipY - 0.02, 0.04);
    abdomenPivot = makePivotGroup(torsoGroup, 'Body_AbdomenPivot', abdOrigin, V_ZERO, 'abdomen');
    const abdCurve = new THREE.CatmullRomCurve3(
      toRelArr(
        [
          abdOrigin,
          new THREE.Vector3(0, hipY - 0.16, -0.68),
          new THREE.Vector3(0, hipY - 0.06, -1.52),
          new THREE.Vector3(0, hipY + 0.24, -2.26),
        ],
        abdOrigin,
      ),
    );
    const abdRings: SculptRingSample[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const center = abdCurve.getPointAt(t);
      const tan = abdCurve.getTangentAt(t);
      const right = new THREE.Vector3(1, 0, 0);
      const up = new THREE.Vector3().crossVectors(tan, right).normalize();
      if (up.y < 0) up.negate();
      const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
      const rW = (0.04 + env * 0.38) * b;
      const rH = (0.04 + env * 0.31) * b;
      const plateStep = Math.sin(t * Math.PI * 12) * 0.024 * b * env;
      abdRings.push({
        center,
        right,
        forward: up,
        profile: (theta: number) => {
          const c = Math.cos(theta);
          const s = Math.sin(theta);
          const dorsalKeel = Math.pow(Math.max(0, s), 3) * 0.1 * b * env;
          return {
            rx: c * (rW + plateStep),
            rz: s * (rH + plateStep) + dorsalKeel,
            ao: 0.86 + 0.14 * Math.sin(t * Math.PI * 12) - Math.max(0, -s) * 0.14,
          };
        },
      });
    }
    addHollowMesh(abdomenPivot, createSculptedLoftGeometry(abdRings, 18, true, true), mats.carapaceSculpted, mats, {
      name: 'Abdomen_MantisMesh',
      hullOffset: 0.015,
    });
    // Overlapping obsidian chevron carapace tergite plates + twin cerci spurs along mantis abdomen
    for (let i = 0; i < 4; i++) {
      const t = 0.22 + i * 0.17;
      const pRel = abdCurve.getPointAt(t);
      const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
      addHollowMesh(
        abdomenPivot,
        createSculptedArachnidCarapacePlateGeometry((0.36 + env * 0.56) * b, 0.44 * b, 0.22 * b),
        i % 2 === 0 ? mats.carapaceSculpted : mats.boneShadeSculpted,
        mats,
        {
          name: `Mantis_AbdomenPlate_${i}`,
          pos: [0, pRel.y + (0.14 + env * 0.18) * b, pRel.z],
          rot: [0.16, 0, 0],
          hullOffset: 0.007,
        },
      );
    }
    const abdTipRel = abdCurve.getPointAt(0.95);
    for (const s of [-1, 1]) {
      addFlutedHorn(
        abdomenPivot,
        [
          abdTipRel.clone().add(new THREE.Vector3(s * 0.08 * b, 0.02, 0.04)),
          abdTipRel.clone().add(new THREE.Vector3(s * 0.22 * b, 0.22 * b, -0.34 * b)),
        ],
        0.045 * b,
        mats,
        { flutes: 3, ringCount: 3, mat: mats.boneSculpted, hullOffset: 0.006 },
      );
    }

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      const sideTag = s < 0 ? 'L' : 'R';
      // Primary praying-mantis folded raptorial scythe arms (`Arm_Upper_L/R_ShoulderPivot -> ElbowPivot -> HandPivot`)
      const sh = new THREE.Vector3(s * shX, chestY + 0.1, chestZ);
      const el = new THREE.Vector3(s * (shX + 0.44 * b), chestY + 0.34, chestZ + 0.48);
      const wr = new THREE.Vector3(s * (shX + 0.06 * b), chestY - 0.66 * reach, chestZ + 1.02);

      const uShPivot = makePivotGroup(torsoGroup, `Arm_Upper_${sideTag}_ShoulderPivot`, sh, V_ZERO, 'armShoulder');
      const uElPivot = makePivotGroup(uShPivot, `Arm_Upper_${sideTag}_ElbowPivot`, el, sh, 'armElbow');
      const uHandPivot = makePivotGroup(uElPivot, `Arm_Upper_${sideTag}_HandPivot`, wr, el, 'armHand');
      shoulderPivots[sideTag] = { pivot: uShPivot, origin: sh };

      addHollowMesh(uShPivot, createSculptedBonePauldronGeometry(0.46 * b, 0.42 * b, 0.44 * b, s), mats.carapaceSculpted, mats, {
        pos: [-s * 0.02 * b, 0.04 * b, 0],
        hullOffset: 0.008,
      });
      addChitinSegment(uShPivot, V_ZERO, toRel(el, sh), 0.17 * b, 0.135 * b, mats.skinDarkSculpted, mats, {
        spiked: true,
        hullOffset: 0.009,
      });
      addHollowMesh(uElPivot, createSculptedBoneGuardGeometry(0.28 * b, 0.22 * b, 0.15 * b, 'kneecap'), mats.boneShadeSculpted, mats, {
        pos: [s * 0.04 * b, 0.04 * b, 0.03 * b],
        rot: [-0.4, s * 0.6, 0],
        hullOffset: 0.007,
      });
      addChitinSegment(uElPivot, V_ZERO, toRel(wr, el), 0.155 * b, 0.12 * b, mats.carapaceSculpted, mats, {
        spiked: true,
        hullOffset: 0.009,
      });
      // Razor serrated bone raptorial forearm edge-crest running along the praying-mantis strike arm
      const mWrRel = toRel(wr, el);
      addFlutedHorn(
        uElPivot,
        [
          mWrRel.clone().multiplyScalar(0.16).add(new THREE.Vector3(s * 0.07 * b, 0.04 * b, 0.05 * b)),
          mWrRel.clone().multiplyScalar(0.55).add(new THREE.Vector3(s * 0.10 * b, 0.02 * b, 0.09 * b)),
          mWrRel.clone().multiplyScalar(0.90).add(new THREE.Vector3(s * 0.05 * b, 0, 0.06 * b)),
        ],
        0.048 * b,
        mats,
        { name: `Mantis_RaptorialCrest_${sideTag}`, flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.006 },
      );
      addForearmWeapon(
        uHandPivot,
        V_ZERO,
        new THREE.Vector3(s * -0.1, -1, 0.24),
        dna.weaponLimb === 'oversizedFists' ? 'boneScythes' : dna.weaponLimb,
        b * 0.92,
        mats,
        s,
      );
      arms.push({
        id: `Arm_Upper_${sideTag}`,
        side: s,
        tier: 'primary',
        shoulderPivot: uShPivot,
        elbowPivot: uElPivot,
        handPivot: uHandPivot,
      });

      // Secondary raptorial stabilizer claws (`Arm_Lower_L/R_ShoulderPivot -> ElbowPivot -> HandPivot`)
      const sh2 = new THREE.Vector3(s * (shX * 0.72), chestY - 0.34, chestZ + 0.02);
      const el2 = new THREE.Vector3(s * (shX * 1.15), chestY - 0.56, chestZ + 0.38);
      const wr2 = new THREE.Vector3(s * (shX * 0.85), chestY - 0.98, chestZ + 0.74);

      const lShPivot = makePivotGroup(torsoGroup, `Arm_Lower_${sideTag}_ShoulderPivot`, sh2, V_ZERO, 'armShoulder');
      const lElPivot = makePivotGroup(lShPivot, `Arm_Lower_${sideTag}_ElbowPivot`, el2, sh2, 'armElbow');
      const lHandPivot = makePivotGroup(lElPivot, `Arm_Lower_${sideTag}_HandPivot`, wr2, el2, 'armHand');

      addChitinSegment(lShPivot, V_ZERO, toRel(el2, sh2), 0.11 * b, 0.085 * b, mats.skinDarkSculpted, mats, {
        spiked: false,
        hullOffset: 0.007,
      });
      addChitinSegment(lElPivot, V_ZERO, toRel(wr2, el2), 0.085 * b, 0.062 * b, mats.carapaceSculpted, mats, {
        spiked: true,
        hullOffset: 0.007,
      });
      addFlutedHorn(
        lHandPivot,
        [V_ZERO.clone(), new THREE.Vector3(s * -0.12, -0.38, 0.24)],
        0.052 * b,
        mats,
        { name: `LowerClaw_${sideTag}`, flutes: 3, ringCount: 3 },
      );
      arms.push({
        id: `Arm_Lower_${sideTag}`,
        side: s,
        tier: 'secondary',
        shoulderPivot: lShPivot,
        elbowPivot: lElPivot,
        handPivot: lHandPivot,
      });

      addBipedLeg(
        torsoGroup,
        new THREE.Vector3(s * 0.34 * b, hipY, -0.04),
        s,
        b * 0.84,
        true,
        mats,
        s > 0 ? 0.16 : -0.14,
        1.0,
        legs,
        'Leg',
        isFemale,
      );
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, chestY - 0.06, chestZ + chestM.halfDepth * 0.42),
      1.24 * b,
      1.22 * b,
      mats,
      isFemale,
    );
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: torsoBackAnchor('insectoid', torsoBaseY, torsoBaseZ, torsoH, b * 0.94, mantisHunch, 0.72),
        shoulderOffsetX: shX,
        shoulderY: chestY + 0.1,
        shoulderZ: chestZ,
        shoulderPivots,
      },
      b * 0.9,
      dna.backFeature,
      mats,
      wings,
    );

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.04, 0.08)), 0.12 + hunch * 0.12);
  }

  if (dna.archetype === 'fourArmedTitan') {
    const hipY = 1.98;
    const torsoBaseY = hipY - 0.2;
    const torsoH = 2.44;
    const torsoGeo = createSculptedTorsoGeometry('titan', b, hunch, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
      name: 'Torso_Mesh',
      pos: [0, torsoBaseY, 0],
      hullOffset: 0.02,
    });
    addHollowMesh(torsoGroup, createSculptedPelvisGeometry(b * 1.15, torsoOpts), mats.skinSculpted, mats, {
      name: 'Pelvis_Mesh',
      pos: [0, hipY - 0.04, -0.02],
      hullOffset: 0.005,
      taperHullEnds: true,
    });

    const upperM = sampleTorsoSpineMetrics('titan', b, hunch, 0.76, torsoOpts);
    const lowerM = sampleTorsoSpineMetrics('titan', b, hunch, 0.48, torsoOpts);
    const upperChestY = torsoBaseY + torsoH * 0.76;
    const lowerChestY = torsoBaseY + torsoH * 0.48;
    const chestZ = upperM.spineZ;
    const shX1 = Math.max(1.06 * b, upperM.halfWidth * 0.95);
    const shX2 = Math.max(0.84 * b, lowerM.halfWidth * 0.94);

    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.9, chestZ + 0.02);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.06, chestZ + 0.26);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.34 * b, 0.24 * b, 'tendonNeck', mats.skinSculpted, mats);

    addBleachTorsoBoneAccents(torsoGroup, upperChestY, chestZ, upperM.halfDepth, shX1, hipY, -0.02, b * 1.08, mats, {
      includeChestHarness: true,
      isFemale,
      bustScale,
    });

    // Sweeping dorsal Ashura warlord bone halo / rib-crown flaring behind the upper shoulders
    for (const s of [-1, 1] as const) {
      for (let h = 0; h < 2; h++) {
        const yOff = (0.14 - h * 0.24) * b;
        const flareX = (0.86 + h * 0.22) * b;
        const tipY = (0.98 - h * 0.28) * b;
        addFlutedHorn(
          torsoGroup,
          [
            new THREE.Vector3(s * 0.26 * b, upperChestY + yOff, chestZ - upperM.halfDepth * 0.56),
            new THREE.Vector3(s * flareX * 0.72, upperChestY + yOff + 0.42 * b, chestZ - upperM.halfDepth * 0.96),
            new THREE.Vector3(s * flareX, upperChestY + tipY, chestZ - upperM.halfDepth * 0.78),
          ],
          (0.066 - h * 0.01) * b,
          mats,
          {
            name: `Titan_AshuraHalo_${s < 0 ? 'L' : 'R'}_${h}`,
            flutes: 4,
            ringCount: 5,
            mat: h === 0 ? mats.boneSculpted : mats.boneShadeSculpted,
            hullOffset: 0.007,
          },
        );
      }
      // Sculpted dual-tone upper-pectoral war-guards framing the Four-Armed Titan chest (under-bust demi-cuirass on female!)
      addHollowMesh(
        torsoGroup,
        createSculptedBreastplateHalfGeometry(0.58 * b, (isFemale ? 0.36 : 0.56) * b, 0.20 * b, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `Titan_PecGuard_${s < 0 ? 'L' : 'R'}`,
          pos: [
            s * upperM.halfWidth * (isFemale ? 0.46 : 0.50),
            upperChestY - (isFemale ? 0.46 : 0.04) * b,
            chestZ + upperM.halfDepth * (isFemale ? 0.92 : 0.88),
          ],
          rot: [isFemale ? 0.36 : 0.06, s * -0.22, s * 0.05],
          hullOffset: 0.007,
        },
      );
    }

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      // Tight, coiled forward-canted Ashura brawler combat stance (no wide flat T-pose arms!)
      const armBulk = b * 1.06 * (1 + s * asym * 0.1);
      const upperLead = s > 0 ? 0.16 : -0.08;
      const sh1 = new THREE.Vector3(s * shX1, upperChestY + 0.08, chestZ + upperLead * 0.25);
      const el1 = new THREE.Vector3(
        s * (shX1 + 0.46 * b),
        upperChestY + 0.04 + (s > 0 ? 0.14 : -0.04),
        chestZ - 0.04 + upperLead * 0.5,
      );
      const wr1 = new THREE.Vector3(
        s * (shX1 + 0.24 * b),
        upperChestY - 0.56 * reach + (s > 0 ? 0.12 : -0.08),
        chestZ + 0.88 + upperLead,
      );
      const upperArm = addMuscularArm(
        torsoGroup,
        sh1,
        el1,
        wr1,
        s,
        armBulk,
        dna.weaponLimb,
        mats,
        { shoulderBoneCap: true, idPrefix: 'Arm_Upper', tier: 'primary', isFemale },
        arms,
      );
      shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: upperArm.shoulderPivot, origin: sh1 };

      // Sculpted lateral serratus/pectoral muscle root socket so lower arms erupt organically from the ribcage!
      addHollowMesh(
        torsoGroup,
        createScapularSocketGeometry(0.28 * b, 0.34 * b),
        mats.skinSculpted,
        mats,
        {
          name: `Titan_LowerArmSocket_${s < 0 ? 'L' : 'R'}`,
          pos: [s * (shX2 - 0.08 * b), lowerChestY + 0.04 * b, lowerM.spineZ + 0.04 * b],
          rot: [0, s * Math.PI * 0.5, 0],
          hullOffset: 0.006,
        },
      );

      // Lower grappling arms tucked forward & canted aggressively inward, crowned with sleek bone shoulder caps
      const sh2 = new THREE.Vector3(s * shX2, lowerChestY + 0.02, lowerM.spineZ + 0.06);
      const el2 = new THREE.Vector3(s * (shX2 + 0.38 * b), lowerChestY - 0.38, lowerM.spineZ + 0.24);
      const wr2 = new THREE.Vector3(s * (shX2 + 0.04 * b), lowerChestY - 0.88 * reach, lowerM.spineZ + 0.94);
      addMuscularArm(
        torsoGroup,
        sh2,
        el2,
        wr2,
        s,
        armBulk * 0.86,
        dna.weaponLimb,
        mats,
        { shoulderBoneCap: true, weaponScale: armBulk * 0.84, idPrefix: 'Arm_Lower', tier: 'secondary', isFemale },
        arms,
      );

      addBipedLeg(
        torsoGroup,
        new THREE.Vector3(s * 0.42 * b, hipY, -0.04),
        s,
        b * 1.14,
        false,
        mats,
        s > 0 ? 0.22 : -0.18,
        1.0,
        legs,
        'Leg',
        isFemale,
      );
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, upperChestY - 0.14, chestZ + upperM.halfDepth * 0.42),
      1.84 * b,
      1.7 * b,
      mats,
      isFemale,
    );
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: torsoBackAnchor('titan', torsoBaseY, 0, torsoH, b, hunch, 0.74),
        shoulderOffsetX: shX1,
        shoulderY: upperChestY + 0.08,
        shoulderZ: chestZ,
        shoulderPivots,
      },
      b * 1.1,
      dna.backFeature,
      mats,
      wings,
    );
    addTail(torsoGroup, new THREE.Vector3(0, hipY - 0.08, -0.46 * b), dna.tailStyle, b * 1.1, mats, tailChains);

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.05, 0.08)), 0.08 + hunch * 0.12);
  }

  if (dna.archetype === 'wingedFiend') {
    const hipY = 1.98;
    const torsoBaseY = hipY - 0.18;
    const torsoBaseZ = 0.04;
    const torsoH = 1.92;
    const torsoGeo = createSculptedTorsoGeometry('lean', b, hunch + 0.12, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
      name: 'Torso_Mesh',
      pos: [0, torsoBaseY, torsoBaseZ],
      hullOffset: 0.017,
    });
    addHollowMesh(torsoGroup, createSculptedPelvisGeometry(b * 0.94, torsoOpts), mats.skinSculpted, mats, {
      name: 'Pelvis_Mesh',
      pos: [0, hipY - 0.02, -0.02],
      hullOffset: 0.005,
      taperHullEnds: true,
    });

    const chestM = sampleTorsoSpineMetrics('lean', b, hunch + 0.12, 0.72, torsoOpts);
    const chestY = torsoBaseY + torsoH * 0.72;
    const chestZ = torsoBaseZ + chestM.spineZ;
    const shX = Math.max(0.76 * b, chestM.halfWidth * 0.96);
    const wingBackAnchor = torsoBackAnchor('lean', torsoBaseY, torsoBaseZ, torsoH, b, hunch + 0.12, 0.74);

    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.88, chestZ + 0.04);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.07, chestZ + 0.32);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.25 * b, 0.18 * b, 'tendonNeck', mats.skinSculpted, mats);

    // Articulated skeletal bat wings (`Wing_L/R_ShoulderPivot -> ElbowPivot`) + scapular wing-root mantles
    addBatWings(torsoGroup, wingBackAnchor, 1.32 * b, mats, wings);
    addBleachTorsoBoneAccents(torsoGroup, chestY, chestZ, chestM.halfDepth, shX, hipY, -0.02, b * 0.94, mats, {
      includeChestHarness: true,
      isFemale,
      bustScale,
    });
    for (const s of [-1, 1] as const) {
      addHollowMesh(
        torsoGroup,
        createSculptedBonePauldronGeometry(0.42 * b, 0.48 * b, 0.26 * b, s),
        mats.carapaceSculpted,
        mats,
        {
          name: `WingRoot_Mantle_${s < 0 ? 'L' : 'R'}`,
          pos: [s * 0.44 * b, chestY + 0.22 * b, chestZ - chestM.halfDepth * 0.72],
          rot: [-0.22, s * -0.45, s * 0.28],
          hullOffset: 0.006,
        },
      );
      // Carved bone wing-shoulder crest + sleek thoracic rib-corset arch framing the lean winged fiend chest
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.40 * b, chestY + 0.24 * b, chestZ - chestM.halfDepth * 0.66),
          new THREE.Vector3(s * 0.74 * b, chestY + 0.62 * b, chestZ - chestM.halfDepth * 1.04),
        ],
        0.056 * b,
        mats,
        { name: `WingRoot_CrestSpike_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.006 },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.16 * b, chestY - (isFemale ? 0.34 : 0.14) * b, chestZ + chestM.halfDepth * 0.86),
          new THREE.Vector3(s * 0.50 * b, chestY - (isFemale ? 0.44 : 0.28) * b, chestZ + chestM.halfDepth * 0.36),
          new THREE.Vector3(s * 0.38 * b, chestY - (isFemale ? 0.50 : 0.36) * b, chestZ - chestM.halfDepth * 0.36),
        ],
        0.044 * b,
        mats,
        { name: `WingedFiend_RibCorset_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 3, mat: mats.boneSculpted, hullOffset: 0.005 },
      );
      // Swept iliac hip-wing bone spur flaring from the Winged Fiend's lean pelvis
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.26 * b, hipY + 0.14 * b, -0.02 * b),
          new THREE.Vector3(s * 0.56 * b, hipY + 0.34 * b, -0.26 * b),
          new THREE.Vector3(s * 0.68 * b, hipY + 0.52 * b, -0.44 * b),
        ],
        0.048 * b,
        mats,
        { name: `WingedFiend_IliacSpur_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 3, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
      );
    }

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      const armBulk = b * 0.9 * (1 + s * asym * 0.1);
      const sh = new THREE.Vector3(s * shX, chestY + 0.06, chestZ);
      const el = new THREE.Vector3(s * (shX + 0.28 * b), chestY - 0.54, chestZ + 0.22);
      const wr = new THREE.Vector3(s * (shX + 0.1 * b), chestY - 1.28 * reach, chestZ + 0.68);
      const armChain = addMuscularArm(
        torsoGroup,
        sh,
        el,
        wr,
        s,
        armBulk,
        dna.weaponLimb,
        mats,
        { shoulderBoneCap: true, isFemale },
        arms,
      );
      shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: armChain.shoulderPivot, origin: sh };

      addBipedLeg(
        torsoGroup,
        new THREE.Vector3(s * (isFemale ? 0.355 : 0.34) * b, hipY, -0.06),
        s,
        b * 0.94,
        true,
        mats,
        s > 0 ? 0.18 : -0.14,
        1.0,
        legs,
        'Leg',
        isFemale,
      );
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, chestY - 0.06, chestZ + chestM.halfDepth * 0.44),
      1.42 * b,
      1.32 * b,
      mats,
      isFemale,
    );
    if (dna.backFeature !== 'batWings') {
      addBackFeature(
        torsoGroup,
        {
          dorsalSurface: wingBackAnchor.clone().add(new THREE.Vector3(0, -0.06 * b, 0)),
          shoulderOffsetX: shX,
          shoulderY: chestY + 0.06,
          shoulderZ: chestZ,
          shoulderPivots,
        },
        b * 0.86,
        dna.backFeature,
        mats,
        wings,
      );
    }
    addTail(
      torsoGroup,
      new THREE.Vector3(0, hipY - 0.08, -0.36 * b),
      dna.tailStyle === 'none' ? 'bladeTipTail' : dna.tailStyle,
      b,
      mats,
      tailChains,
    );

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.04, 0.08)), 0.1 + hunch * 0.12);
  }

  if (dna.archetype === 'arachnidStalker') {
    const bodyY = 1.34;
    const prosomaCenter = new THREE.Vector3(0, bodyY + 0.06, 0.72);

    // 1. Horizontal sculpted armored cephalothorax (prosoma) with Arachne front bust mounds when female
    const prosomaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, bodyY + 0.04, -0.12),
      new THREE.Vector3(0, bodyY + 0.12, 0.46),
      new THREE.Vector3(0, bodyY + 0.24, 1.08),
      new THREE.Vector3(0, bodyY + 0.34, 1.56),
    ]);
    const prosomaRings: SculptRingSample[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const center = prosomaCurve.getPointAt(t);
      const env = Math.sin(Math.pow(t, 0.7) * Math.PI);
      const rx = (0.28 + env * 0.56) * b;
      const ry = (0.24 + env * 0.38) * b;
      prosomaRings.push({
        center,
        right: new THREE.Vector3(1, 0, 0),
        forward: new THREE.Vector3(0, 1, 0),
        profile: (theta: number) => {
          const c = Math.cos(theta);
          const s = Math.sin(theta);
          const absX = Math.abs(c);
          const ventralFront = Math.max(0, -s);
          const sq = Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), -1 / 2.5);
          const dorsalRidge = Math.pow(Math.max(0, s), 3) * 0.16 * b * env;
          const arachneBust =
            isFemale && t > 0.56 && t < 0.94 && ventralFront > 0.05
              ? Math.sin(((t - 0.56) / 0.38) * Math.PI) *
                Math.exp(-Math.pow((absX - 0.38) / 0.26, 2)) *
                (1.0 - 0.88 * Math.exp(-Math.pow(absX / 0.13, 2))) *
                Math.pow(ventralFront, 0.75) *
                0.24 *
                bustScale *
                b
              : 0;
          return {
            rx: c * sq * rx + Math.sign(c) * arachneBust * 0.35,
            rz: s * sq * ry + dorsalRidge - arachneBust,
            ao:
              0.92 -
              Math.max(0, -s) * 0.22 +
              Math.sin(t * Math.PI * 6) * 0.06 -
              (isFemale && t > 0.56 && t < 0.94 ? Math.exp(-Math.pow(absX / 0.13, 2)) * ventralFront * 0.34 : 0),
          };
        },
      });
    }
    addHollowMesh(torsoGroup, createSculptedLoftGeometry(prosomaRings, 22, true, true), mats.skinSculpted, mats, {
      name: 'Torso_CephalothoraxMesh',
      hullOffset: 0.017,
    });

    // Sculpted obsidian-bone cephalothorax dorsal carapace shield + glowing Reishi dorsal nodules + chelicerae guards
    addHollowMesh(
      torsoGroup,
      createSculptedArachnidCarapacePlateGeometry(1.32 * b, 1.38 * b, 0.38 * b),
      mats.carapaceSculpted,
      mats,
      {
        name: 'Cephalothorax_CarapacePlate',
        pos: [0, bodyY + 0.48 * b, 0.68],
        rot: [-0.14, 0, 0],
        hullOffset: 0.011,
      },
    );
    // Segmented frontal bone sternum breastplate (under-bust corset plate when female) + glowing dorsal Reishi carapace nodules
    addHollowMesh(
      torsoGroup,
      createSculptedBoneGuardGeometry((isFemale ? 0.34 : 0.48) * b, 0.62 * b, 0.16 * b, 'chestPlate'),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Spider_SternumPlate',
        pos: [0, bodyY + (isFemale ? -0.10 : 0.02) * b, isFemale ? 1.18 : 1.32],
        rot: [0.22, 0, 0],
        hullOffset: 0.007,
      },
    );
    for (let n = 0; n < 2; n++) {
      for (const s of [-1, 1]) {
        addHollowMesh(
          torsoGroup,
          new THREE.SphereGeometry(0.068 * b, 10, 8),
          mats.eyeGlow,
          mats,
          {
            name: `Spider_DorsalNodule_${n}_${s < 0 ? 'L' : 'R'}`,
            pos: [s * (0.28 + n * 0.10) * b, bodyY + (0.56 - n * 0.04) * b, 0.94 - n * 0.38],
            scale: [0.85, 0.48, 1.25],
            outline: 'none',
          },
        );
      }
    }
    for (const s of [-1, 1]) {
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.30 * b, bodyY + 0.16 * b, 1.28),
          new THREE.Vector3(s * 0.44 * b, bodyY + 0.04 * b, 1.62),
          new THREE.Vector3(s * 0.26 * b, bodyY - 0.18 * b, 1.78),
        ],
        0.072 * b,
        mats,
        { name: `Spider_Chelicera_${s < 0 ? 'L' : 'R'}`, flutes: 4, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.007 },
      );
    }

    const neckBase = new THREE.Vector3(0, bodyY + 0.32, 1.44);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');

    // 2. Articulated huge rising armored spider abdomen (`Body_AbdomenPivot`) pivoted at the pedicel waist!
    const abdOrigin = new THREE.Vector3(0, bodyY + 0.06, 0.18);
    abdomenPivot = makePivotGroup(torsoGroup, 'Body_AbdomenPivot', abdOrigin, V_ZERO, 'abdomen');
    // Sculpted bone-and-obsidian pedicel waist collar ring bridging cephalothorax into abdomen
    addHollowMesh(
      torsoGroup,
      createSculptedJointSleeveGeometry(0.32 * b, 0.26 * b, 1.18, 1.12),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Spider_PedicelCollar',
        pos: [0, bodyY + 0.10, 0.16],
        rot: [Math.PI * 0.42, 0, 0],
        hullOffset: 0.006,
      },
    );
    const abdPtsWorld = [
      abdOrigin,
      new THREE.Vector3(0, bodyY + 0.46, -0.68),
      new THREE.Vector3(0, bodyY + 0.72, -1.64),
      new THREE.Vector3(0, bodyY + 0.58, -2.42),
    ];
    const abdCurveWorld = new THREE.CatmullRomCurve3(abdPtsWorld);
    const abdCurveRel = new THREE.CatmullRomCurve3(toRelArr(abdPtsWorld, abdOrigin));
    const spiderRings: SculptRingSample[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
      const center = abdCurveRel.getPointAt(t);
      const rx = (0.14 + env * 0.96) * b;
      const ry = (0.12 + env * 0.76) * b;
      spiderRings.push({
        center,
        right: new THREE.Vector3(1, 0, 0),
        forward: new THREE.Vector3(0, 1, 0),
        profile: (theta: number) => {
          const ridge = Math.pow(Math.max(0, Math.sin(theta)), 3) * 0.16 * b * env;
          const seg = Math.sin(t * Math.PI * 10) * 0.036 * b * env;
          return {
            rx: Math.cos(theta) * (rx + seg),
            rz: Math.sin(theta) * (ry + seg) + ridge,
            ao: 0.86 + 0.14 * Math.sin(t * Math.PI * 10) - Math.max(0, -Math.sin(theta)) * 0.18,
          };
        },
      });
    }
    addHollowMesh(abdomenPivot, createSculptedLoftGeometry(spiderRings, 22, true, true), mats.carapaceSculpted, mats, {
      name: 'Abdomen_SpiderMesh',
      hullOffset: 0.019,
    });

    // 5 overlapping curved chevron tergite carapace plates shielding the giant spider abdomen
    for (let i = 0; i < 5; i++) {
      const t = 0.18 + i * 0.155;
      const pRel = abdCurveRel.getPointAt(t);
      const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
      const plateW = (0.82 + env * 1.24) * b;
      const plateL = 0.56 * b;
      const plateT = (0.28 + env * 0.2) * b;
      addHollowMesh(
        abdomenPivot,
        createSculptedArachnidCarapacePlateGeometry(plateW, plateL, plateT),
        i % 2 === 0 ? mats.boneShadeSculpted : mats.carapaceSculpted,
        mats,
        {
          name: `Spider_TergitePlate_${i}`,
          pos: [0, pRel.y + (0.48 + env * 0.34) * b, pRel.z],
          rot: [0.22 - i * 0.11, 0, 0],
          hullOffset: 0.01,
        },
      );
      // Recessed glowing Reishi spiritual-energy vent tucked cleanly beneath the flank of alternating tergite plates
      if (i >= 1 && i <= 3) {
        for (const s of [-1, 1]) {
          addHollowMesh(
            abdomenPivot,
            new THREE.SphereGeometry(0.11 * b, 10, 8),
            mats.eyeGlow,
            mats,
            {
              name: `Spider_ReishiVent_${i}_${s < 0 ? 'L' : 'R'}`,
              pos: [s * (0.34 + env * 0.50) * b, pRel.y + (0.20 + env * 0.16) * b, pRel.z],
              scale: [0.65, 0.45, 1.35],
              outline: 'none',
            },
          );
        }
      }
    }

    // Swept dorsal bone spurs flanking the armored abdomen plates + twin rear spinneret fangs
    for (let i = 1; i <= 4; i++) {
      const t = 0.22 + i * 0.15;
      const pRel = abdCurveRel.getPointAt(t);
      for (const s of [-1, 1]) {
        addFlutedHorn(
          abdomenPivot,
          [
            pRel.clone().add(new THREE.Vector3(s * 0.34 * b, 0.44 * b, 0)),
            pRel.clone().add(new THREE.Vector3(s * 0.68 * b, 0.88 * b, -0.28 * b)),
          ],
          0.08 * b,
          mats,
          { flutes: 4, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.008 },
        );
      }
    }
    const abdRearTip = abdCurveRel.getPointAt(0.95);
    for (const s of [-1, 1]) {
      addFlutedHorn(
        abdomenPivot,
        [
          abdRearTip.clone().add(new THREE.Vector3(s * 0.16 * b, -0.02, 0.08)),
          abdRearTip.clone().add(new THREE.Vector3(s * 0.34 * b, 0.14 * b, -0.44 * b)),
        ],
        0.072 * b,
        mats,
        { name: `Spider_Spinneret_${s < 0 ? 'L' : 'R'}`, flutes: 4, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.008 },
      );
    }

    // 3. ALL 8 independently articulated armored exoskeleton spider legs (`Leg_L1..L4`, `Leg_R1..R4`)!
    //    Each leg is nested cleanly: `Leg_<side><1..4>_HipPivot -> KneePivot -> AnklePivot`
    const legConfigs = [
      { z0: 0.78, zKnee: 1.44, zMid: 1.72, zTip: 1.92, outX: 1.92, kneeH: 0.82 },
      { z0: 0.36, zKnee: 0.62, zMid: 0.74, zTip: 0.84, outX: 2.26, kneeH: 0.98 },
      { z0: -0.06, zKnee: -0.24, zMid: -0.34, zTip: -0.44, outX: 2.24, kneeH: 0.94 },
      { z0: -0.48, zKnee: -1.16, zMid: -1.48, zTip: -1.78, outX: 1.92, kneeH: 0.8 },
    ];
    for (const s of [-1, 1] as const) {
      const sideTag = s < 0 ? 'L' : 'R';
      for (let pairIdx = 0; pairIdx < legConfigs.length; pairIdx++) {
        const lg = legConfigs[pairIdx];
        const legId = `Leg_${sideTag}${pairIdx + 1}`;
        const rootPt = new THREE.Vector3(s * 0.36 * b, bodyY - 0.02, lg.z0);
        const kneePt = new THREE.Vector3(s * (lg.outX * 0.56) * b, bodyY + lg.kneeH, lg.zKnee);
        const midPt = new THREE.Vector3(s * (lg.outX * 0.86) * b, bodyY * 0.58, lg.zMid);
        const tipPt = new THREE.Vector3(s * lg.outX * b, 0.04, lg.zTip);

        const hipPivot = makePivotGroup(torsoGroup, `${legId}_HipPivot`, rootPt, V_ZERO, 'arachnidLegHip');
        const kneePivot = makePivotGroup(hipPivot, `${legId}_KneePivot`, kneePt, rootPt, 'arachnidLegKnee');
        const anklePivot = makePivotGroup(kneePivot, `${legId}_AnklePivot`, midPt, kneePt, 'arachnidLegAnkle');

        // Armored obsidian coxa socket sleeve rooting each spider leg organically into the cephalothorax
        const coxaSleeve = addHollowMesh(
          hipPivot,
          createSculptedJointSleeveGeometry(0.18 * b, 0.20 * b, 1.22, 1.12),
          mats.carapaceSculpted,
          mats,
          { name: `${legId}_CoxaSocket`, hullOffset: 0.006 },
        );
        coxaSleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), toRel(kneePt, rootPt).normalize());

        // Armored chitin femur with flared trochanter socket & serrated dorsal keel
        addChitinSegment(hipPivot, V_ZERO, toRel(kneePt, rootPt), 0.155 * b, 0.125 * b, mats.carapaceSculpted, mats, {
          spiked: true,
          hullOffset: 0.009,
        });
        // Faceted chevron bone patella knee-shield crowning the apex of every spider leg!
        addHollowMesh(
          kneePivot,
          createSculptedBoneGuardGeometry(0.3 * b, 0.22 * b, 0.15 * b, 'kneecap'),
          mats.boneSculpted,
          mats,
          {
            name: `${legId}_PatellaShield`,
            pos: [s * 0.03 * b, 0.05 * b, 0],
            rot: [-0.52, s * Math.PI * 0.5, 0],
            hullOffset: 0.008,
          },
        );
        // Faceted spiked chitin tibia segment
        addChitinSegment(kneePivot, V_ZERO, toRel(midPt, kneePt), 0.12 * b, 0.088 * b, mats.skinDarkSculpted, mats, {
          spiked: true,
          hullOffset: 0.008,
        });
        // Razor fluted curved bone tarsus scythe-spike
        const tarsusEnd = toRel(tipPt, midPt);
        const tarsusMid = tarsusEnd.clone().multiplyScalar(0.48).add(new THREE.Vector3(s * 0.07 * b, 0.02 * b, 0));
        addFlutedHorn(anklePivot, [V_ZERO.clone(), tarsusMid, tarsusEnd], 0.092 * b, mats, {
          name: `${legId}_TarsusSpike`,
          flutes: 4,
          ringCount: 6,
          mat: mats.boneSculpted,
          hullOffset: 0.008,
        });

        legs.push({
          id: legId,
          side: s,
          kind: 'arachnid',
          pairIndex: pairIdx,
          hipPivot,
          kneePivot,
          anklePivot,
        });
      }

      // Articulated frontal raptorial pedipalp attack arms (`Pedipalp_L/R_ShoulderPivot -> ElbowPivot -> HandPivot`)
      const pSh = new THREE.Vector3(s * 0.54 * b, bodyY + 0.16, 1.18);
      const pEl = new THREE.Vector3(s * 1.02 * b, bodyY + 0.04, 1.56);
      const pWr = new THREE.Vector3(s * 0.72 * b, bodyY - 0.42 * reach, 2.02);

      const pShPivot = makePivotGroup(torsoGroup, `Pedipalp_${sideTag}_ShoulderPivot`, pSh, V_ZERO, 'pedipalpShoulder');
      const pElPivot = makePivotGroup(pShPivot, `Pedipalp_${sideTag}_ElbowPivot`, pEl, pSh, 'pedipalpElbow');
      const pHandPivot = makePivotGroup(pElPivot, `Pedipalp_${sideTag}_HandPivot`, pWr, pEl, 'pedipalpHand');

      addHollowMesh(
        pShPivot,
        createSculptedBonePauldronGeometry(0.38 * b, 0.36 * b, 0.34 * b, s),
        mats.boneShadeSculpted,
        mats,
        {
          name: `Pedipalp_Pauldron_${sideTag}`,
          pos: [s * 0.04 * b, 0.08 * b, 0.02 * b],
          rot: [0.16, s * 0.24, s * -0.18],
          hullOffset: 0.007,
        },
      );
      addChitinSegment(pShPivot, V_ZERO, toRel(pEl, pSh), 0.165 * b, 0.135 * b, mats.skinSculpted, mats, {
        spiked: true,
        hullOffset: 0.009,
      });
      addHollowMesh(
        pElPivot,
        createSculptedBoneGuardGeometry(0.24 * b, 0.2 * b, 0.13 * b, 'kneecap'),
        mats.boneShadeSculpted,
        mats,
        {
          pos: [s * 0.04 * b, 0.03 * b, 0.04 * b],
          rot: [-0.25, s * 0.75, 0],
          hullOffset: 0.007,
        },
      );
      addChitinSegment(pElPivot, V_ZERO, toRel(pWr, pEl), 0.138 * b, 0.108 * b, mats.carapaceSculpted, mats, {
        spiked: true,
        hullOffset: 0.008,
      });
      addForearmWeapon(
        pHandPivot,
        V_ZERO,
        new THREE.Vector3(s * -0.18, -0.75, 0.62),
        dna.weaponLimb === 'oversizedFists' ? 'twinPincers' : dna.weaponLimb,
        b * 0.88,
        mats,
        s,
      );

      arms.push({
        id: `Pedipalp_${sideTag}`,
        side: s,
        tier: 'pedipalp',
        shoulderPivot: pShPivot,
        elbowPivot: pElPivot,
        handPivot: pHandPivot,
      });
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, bodyY + 0.06, 1.24),
      1.2 * b,
      0.98 * b,
      mats,
      isFemale,
    );
    const backPt = abdCurveWorld.getPointAt(0.32);
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: new THREE.Vector3(0, backPt.y + 0.45 * b, backPt.z),
        shoulderOffsetX: 0.66 * b,
        shoulderY: prosomaCenter.y + 0.24,
        shoulderZ: 0.84,
      },
      b * 0.88,
      dna.backFeature,
      mats,
      wings,
    );

    return finishRig(neckPivot, neckBase, new THREE.Vector3(0, bodyY + 0.42, 1.7), 0.14 + hunch * 0.1);
  }

  if (dna.archetype === 'hoodedStalker') {
    const hipY = 2.12;
    const torsoBaseY = hipY - 0.16;
    const torsoBaseZ = 0.02;
    const torsoH = 2.06;
    const stalkerHunch = hunch + 0.28;
    const torsoGeo = createSculptedTorsoGeometry('emaciated', b * 0.92, stalkerHunch, torsoH, torsoOpts);
    addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
      name: 'Torso_Mesh',
      pos: [0, torsoBaseY, torsoBaseZ],
      hullOffset: 0.016,
    });
    addHollowMesh(torsoGroup, createSculptedPelvisGeometry(b * 0.84, torsoOpts), mats.skinSculpted, mats, {
      name: 'Pelvis_Mesh',
      pos: [0, hipY - 0.02, -0.02],
      hullOffset: 0.005,
      taperHullEnds: true,
    });

    const chestM = sampleTorsoSpineMetrics('emaciated', b * 0.92, stalkerHunch, 0.74, torsoOpts);
    const chestY = torsoBaseY + torsoH * 0.74;
    const chestZ = torsoBaseZ + chestM.spineZ;
    const shX = Math.max(0.76 * b, chestM.halfWidth * 0.98);

    const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.88, chestZ);
    const neckMid = new THREE.Vector3(0, torsoBaseY + torsoH * 1.12, chestZ + 0.26);
    const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.24, chestZ + 0.62);
    const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
    addSculptedLimb(neckPivot, V_ZERO, toRel(neckMid, neckBase), 0.21 * b, 0.16 * b, 'tendonNeck', mats.skinSculpted, mats);
    addSculptedLimb(neckPivot, toRel(neckMid, neckBase), toRel(neckTop, neckBase), 0.16 * b, 0.14 * b, 'tendonNeck', mats.skinDarkSculpted, mats);

    // Articulated billowing tattered shroud cape pivoted at upper shoulder yoke (`Back_CapePivot`)
    const capeOrigin = new THREE.Vector3(0, chestY + 0.08, chestZ);
    capePivot = makePivotGroup(torsoGroup, 'Back_CapePivot', capeOrigin, V_ZERO, 'cape');
    const capeGeo = createSculptedTatteredCapeGeometry({
      shoulderY: chestY + 0.05 - capeOrigin.y,
      shoulderZ: chestZ - capeOrigin.z,
      shoulderHalfW: shX * 1.06,
      hemMinY: 0.32 - capeOrigin.y,
      bulk: b,
      windBias: 0.24,
    });
    addHollowMesh(capePivot, capeGeo, mats.shroudCloth, mats, {
      name: 'Cape_MainShroud',
      outline: 'crease',
    });

    const capeletGeo = createSculptedTatteredCapeGeometry({
      shoulderY: chestY + 0.11 - capeOrigin.y,
      shoulderZ: chestZ - 0.02 - capeOrigin.z,
      shoulderHalfW: shX * 1.08,
      hemMinY: chestY - 0.92 * b - capeOrigin.y,
      bulk: b * 0.96,
      windBias: 0.14,
    });
    addHollowMesh(capePivot, capeletGeo, mats.shroudCloth, mats, {
      name: 'Cape_UpperMantle',
      outline: 'crease',
    });

    addCurvedTube(
      torsoGroup,
      [
        new THREE.Vector3(-shX * 0.94, chestY + 0.06, chestZ + 0.14 * b),
        new THREE.Vector3(-shX * 0.62, chestY + 0.22 * b, chestZ - 0.2 * b),
        new THREE.Vector3(0, chestY + 0.3 * b, chestZ - 0.36 * b),
        new THREE.Vector3(shX * 0.62, chestY + 0.22 * b, chestZ - 0.2 * b),
        new THREE.Vector3(shX * 0.94, chestY + 0.06, chestZ + 0.14 * b),
      ],
      0.135 * b,
      mats.shroudCloth,
      mats,
      { tubularSegments: 18, radialSegments: 10, hullOffset: 0.008 },
    );
    for (const side of [-1, 1]) {
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(side * shX * 0.78, chestY + 0.16 * b, chestZ + 0.06 * b),
          new THREE.Vector3(side * shX * 0.96, chestY - 0.14 * b, chestZ + 0.16 * b),
          new THREE.Vector3(side * shX * 0.88, chestY - (side > 0 ? 0.58 : 0.42) * b, chestZ + 0.04 * b),
        ],
        0.105 * b,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.shroudCloth, hullOffset: 0.007 },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(side * 0.36 * b, hipY + 0.06, 0.02),
          new THREE.Vector3(side * 0.52 * b, hipY - 0.46, -0.08),
          new THREE.Vector3(side * 0.58 * b, hipY - (side > 0 ? 0.96 : 0.82), -0.26),
        ],
        0.11 * b,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.shroudCloth, hullOffset: 0.007 },
      );
    }
    addHollowMesh(
      torsoGroup,
      createSculptedArmorPlateGeometry(0.18 * b, 0.16 * b, 0.08 * b, 0.05 * b),
      mats.boneShadeSculpted,
      mats,
      {
        pos: [-shX * 0.72, chestY + 0.12 * b, chestZ + 0.2 * b],
        rot: [0.1, -0.35, 0.2],
        hullOffset: 0.007,
      },
    );

    // Ossified bone shoulder mantle pauldrons, collar bone spikes & exposed gaunt rib-cage arches under the tattered shroud
    for (const s of [-1, 1] as const) {
      addHollowMesh(
        torsoGroup,
        createSculptedBonePauldronGeometry(0.46 * b, 0.42 * b, 0.36 * b, s),
        mats.boneShadeSculpted,
        mats,
        {
          name: `Stalker_MantlePauldron_${s < 0 ? 'L' : 'R'}`,
          pos: [s * shX * 0.88, chestY + 0.18 * b, chestZ + 0.02 * b],
          rot: [0.08, s * 0.24, s * -0.18],
          hullOffset: 0.007,
        },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.26 * b, chestY + 0.24 * b, chestZ - 0.14 * b),
          new THREE.Vector3(s * 0.56 * b, chestY + 0.62 * b, chestZ - 0.28 * b),
        ],
        0.054 * b,
        mats,
        { flutes: 3, ringCount: 4, mat: mats.boneSculpted, hullOffset: 0.006 },
      );
      // Secondary obsidian shoulder-mantle backing spike + high cervical reaper-collar bone fin + 3 exposed emaciated costal rib-arches
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * shX * 0.84, chestY + 0.16 * b, chestZ - 0.04 * b),
          new THREE.Vector3(s * (shX + 0.34 * b), chestY + 0.42 * b, chestZ - 0.18 * b),
        ],
        0.050 * b,
        mats,
        { name: `Stalker_ShoulderSpike_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 3, mat: mats.carapaceSculpted, hullOffset: 0.006 },
      );
      addFlutedHorn(
        torsoGroup,
        [
          new THREE.Vector3(s * 0.18 * b, chestY + 0.28 * b, chestZ - 0.12 * b),
          new THREE.Vector3(s * 0.36 * b, chestY + 0.72 * b, chestZ - 0.32 * b),
          new THREE.Vector3(s * 0.28 * b, chestY + 1.02 * b, chestZ - 0.18 * b),
        ],
        0.048 * b,
        mats,
        { name: `Stalker_CervicalFin_${s < 0 ? 'L' : 'R'}`, flutes: 3, ringCount: 4, mat: mats.boneShadeSculpted, hullOffset: 0.006 },
      );
      for (let r = 0; r < 3; r++) {
        const ry = chestY - ((isFemale ? 0.36 : 0.16) + r * 0.15) * b;
        addFlutedHorn(
          torsoGroup,
          [
            new THREE.Vector3(s * 0.14 * b, ry, chestZ + chestM.halfDepth * 0.80),
            new THREE.Vector3(s * (0.44 - r * 0.05) * b, ry - 0.03 * b, chestZ + chestM.halfDepth * 0.28),
            new THREE.Vector3(s * (0.38 - r * 0.04) * b, ry - 0.02 * b, chestZ - chestM.halfDepth * 0.28),
          ],
          (0.036 - r * 0.004) * b,
          mats,
          { flutes: 3, ringCount: 2, mat: mats.boneShadeSculpted, hullOffset: 0.005 },
        );
      }
    }
    // Ribbed obsidian wraith waist cinch-belt + frontal bone shroud-clasp anchoring the gaunt stalker waist
    addHollowMesh(
      torsoGroup,
      createSculptedWaistBeltGeometry(0.32 * b, 0.24 * b, 0.20 * b, 0.05 * b),
      mats.carapaceSculpted,
      mats,
      {
        name: 'Stalker_WaistBelt',
        pos: [0, hipY + 0.12 * b, 0.0],
        hullOffset: 0.005,
      },
    );
    addHollowMesh(
      torsoGroup,
      createSculptedWaistTassetGeometry(0.32 * b, 0.36 * b, 0.09 * b, 0),
      mats.boneShadeSculpted,
      mats,
      {
        name: 'Stalker_PelvicClasp',
        pos: [0, hipY + 0.02 * b, 0.22 * b],
        rot: [0.08, 0, 0],
        hullOffset: 0.005,
      },
    );

    const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
    for (const s of [-1, 1] as const) {
      const isDominant = s > 0;
      const armBulk = b * (isDominant ? 0.86 : 0.72);
      const armLen = isDominant ? reach * 1.18 : reach * 0.92;
      const sh = new THREE.Vector3(s * shX, chestY + (isDominant ? 0.12 : 0.02), chestZ);
      const el = new THREE.Vector3(s * (shX + 0.3 * b), chestY - 0.64 * armLen, chestZ + (isDominant ? 0.28 : 0.12));
      const wr = new THREE.Vector3(s * (shX + 0.08 * b), Math.max(0.68, chestY - 1.56 * armLen), chestZ + (isDominant ? 0.86 : 0.58));
      const armChain = addMuscularArm(
        torsoGroup,
        sh,
        el,
        wr,
        s,
        armBulk,
        dna.weaponLimb,
        mats,
        {
          bracerMat: mats.skinDarkSculpted,
          weaponScale: isDominant ? armBulk * 1.18 : armBulk * 0.9,
          isFemale,
        },
        arms,
      );
      shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: armChain.shoulderPivot, origin: sh };

      addBipedLeg(
        torsoGroup,
        new THREE.Vector3(s * (isFemale ? 0.355 : 0.34) * b, hipY, -0.04),
        s,
        b * 0.82,
        true,
        mats,
        s > 0 ? 0.22 : -0.18,
        1.08,
        legs,
        'Leg',
        isFemale,
      );
    }

    placeHoleByPosition(
      torsoGroup,
      dna.holePosition,
      new THREE.Vector3(0, chestY - 0.1, chestZ + chestM.halfDepth * 0.44),
      1.32 * b,
      1.32 * b,
      mats,
      isFemale,
    );
    addBackFeature(
      torsoGroup,
      {
        dorsalSurface: torsoBackAnchor('emaciated', torsoBaseY, torsoBaseZ, torsoH, b * 0.92, stalkerHunch, 0.72),
        shoulderOffsetX: shX,
        shoulderY: chestY + 0.08,
        shoulderZ: chestZ,
        shoulderPivots,
      },
      b * 0.88,
      dna.backFeature,
      mats,
      wings,
    );
    addTail(torsoGroup, new THREE.Vector3(0, hipY - 0.12, -0.42 * b), dna.tailStyle, b, mats, tailChains);

    return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, -0.02, 0.1)), 0.22 + hunch * 0.14);
  }

  // 'colossalJuggernaut': Hulking asymmetrical siege-fortress monstrosity!
  const hipY = 1.96;
  const torsoBaseY = hipY - 0.2;
  const torsoH = 2.22;
  const jugHunch = hunch + 0.18;
  const torsoGeo = createSculptedTorsoGeometry('juggernaut', b, jugHunch, torsoH, torsoOpts);
  addHollowMesh(torsoGroup, torsoGeo, mats.skinSculpted, mats, {
    name: 'Torso_Mesh',
    pos: [0, torsoBaseY, 0],
    hullOffset: 0.02,
  });
  addHollowMesh(torsoGroup, createSculptedPelvisGeometry(b * 1.24, torsoOpts), mats.skinSculpted, mats, {
    name: 'Pelvis_Mesh',
    pos: [0, hipY - 0.04, -0.02],
    hullOffset: 0.005,
    taperHullEnds: true,
  });

  const chestM = sampleTorsoSpineMetrics('juggernaut', b, jugHunch, 0.72, torsoOpts);
  const chestY = torsoBaseY + torsoH * 0.72;
  const chestZ = chestM.spineZ;
  const shX = Math.max(1.16 * b, chestM.halfWidth * 0.94);

  const neckBase = new THREE.Vector3(0, torsoBaseY + torsoH * 0.86, chestZ + 0.06);
  const neckTop = new THREE.Vector3(0, torsoBaseY + torsoH * 1.0, chestZ + 0.36);
  const neckPivot = makePivotGroup(torsoGroup, 'Head_NeckPivot', neckBase, V_ZERO, 'neck');
  addSculptedLimb(neckPivot, V_ZERO, toRel(neckTop, neckBase), 0.4 * b, 0.28 * b, 'tendonNeck', mats.skinSculpted, mats);

  // Towering high-backed ossified bone siege-gorget collar framing the Juggernaut's neck
  addHollowMesh(
    torsoGroup,
    createSculptedBoneGorgetGeometry(0.46 * b, 0.38 * b, 0.12 * b),
    mats.boneSculpted,
    mats,
    {
      name: 'Juggernaut_SiegeGorget',
      pos: [0, chestY + 0.32 * b, chestZ + 0.02 * b],
      rot: [0.06, 0, 0],
      hullOffset: 0.009,
    },
  );

  // Heavy fortress waist armor: wrapping obsidian belt + pointed bone frontal chevron apron + twin 3-lame siege hip-faulds
  addHollowMesh(
    torsoGroup,
    createSculptedWaistBeltGeometry(0.64 * b, 0.46 * b, 0.28 * b, 0.08 * b),
    mats.carapaceSculpted,
    mats,
    {
      name: 'Juggernaut_WaistBelt',
      pos: [0, hipY + 0.15 * b, 0.02 * b],
      hullOffset: 0.008,
    },
  );
  addHollowMesh(
    torsoGroup,
    createSculptedBoneGuardGeometry(0.28 * b, 0.28 * b, 0.13 * b, 'kneecap'),
    mats.boneSculpted,
    mats,
    {
      name: 'Juggernaut_BeltClasp',
      pos: [0, hipY + 0.15 * b, 0.52 * b],
      rot: [0.05, 0, 0],
      hullOffset: 0.007,
    },
  );
  addHollowMesh(
    torsoGroup,
    createSculptedWaistTassetGeometry(0.48 * b, 0.46 * b, 0.125 * b, 0),
    mats.boneShadeSculpted,
    mats,
    {
      name: 'Juggernaut_PelvicChevron',
      pos: [0, hipY - 0.01 * b, 0.45 * b],
      rot: [0.08, 0, 0],
      hullOffset: 0.008,
    },
  );
  for (const s of [-1, 1] as const) {
    addHollowMesh(
      torsoGroup,
      createSculptedWaistTassetGeometry(0.18 * b, 0.58 * b, 0.46 * b, s),
      mats.carapaceSculpted,
      mats,
      {
        name: `Juggernaut_HipTassetBacking_${s < 0 ? 'L' : 'R'}`,
        pos: [s * 0.59 * b, hipY + 0.02 * b, -0.02 * b],
        rot: [0.04, 0, s * -0.15],
        hullOffset: 0.007,
      },
    );
    addHollowMesh(
      torsoGroup,
      createSculptedWaistTassetGeometry(0.16 * b, 0.60 * b, 0.44 * b, s),
      mats.boneShadeSculpted,
      mats,
      {
        name: `Juggernaut_HipTasset_${s < 0 ? 'L' : 'R'}`,
        pos: [s * 0.63 * b, hipY - 0.04 * b, -0.02 * b],
        rot: [0.05, 0, s * -0.18],
        hullOffset: 0.008,
      },
    );
  }

  // Dedicated sharp V-cut multi-lame split pectoral siege-cuirass + twin obsidian collar-brace straps anchoring the fortress pauldrons
  const upperChestM = sampleTorsoSpineMetrics('juggernaut', b, jugHunch, 0.72, torsoOpts);
  for (const s of [-1, 1] as const) {
    addFlutedHorn(
      torsoGroup,
      [
        new THREE.Vector3(s * 0.24 * b, chestY + 0.34 * b, chestZ + upperChestM.halfDepth * 0.68),
        new THREE.Vector3(s * shX * 0.62, chestY + 0.36 * b, chestZ + upperChestM.halfDepth * 0.32),
        new THREE.Vector3(s * shX * 0.96, chestY + 0.22 * b, chestZ - 0.14 * b),
      ],
      0.088 * b,
      mats,
      {
        name: `Juggernaut_ObsidianCollarBrace_${s < 0 ? 'L' : 'R'}`,
        flutes: 4,
        ringCount: 5,
        mat: mats.carapaceSculpted,
        hullOffset: 0.007,
      },
    );
    addHollowMesh(
      torsoGroup,
      createSculptedBreastplateHalfGeometry((isFemale ? 0.72 : 0.82) * b, (isFemale ? 0.56 : 0.80) * b, 0.25 * b, s),
      mats.carapaceSculpted,
      mats,
      {
        name: `Juggernaut_PecArmorBacking_${s < 0 ? 'L' : 'R'}`,
        pos: [
          s * upperChestM.halfWidth * (isFemale ? 0.56 : 0.50),
          torsoBaseY + torsoH * (isFemale ? 0.50 : 0.72),
          upperChestM.spineZ + upperChestM.halfDepth * (isFemale ? 0.84 : 0.90),
        ],
        rot: [isFemale ? 0.28 : 0.06, s * -0.24, s * 0.06],
        hullOffset: 0.008,
      },
    );
    addHollowMesh(
      torsoGroup,
      createSculptedBreastplateHalfGeometry((isFemale ? 0.66 : 0.76) * b, (isFemale ? 0.50 : 0.74) * b, 0.26 * b, s),
      mats.boneSculpted,
      mats,
      {
        name: `Juggernaut_PecArmor_${s < 0 ? 'L' : 'R'}`,
        pos: [
          s * upperChestM.halfWidth * (isFemale ? 0.57 : 0.51),
          torsoBaseY + torsoH * (isFemale ? 0.50 : 0.72),
          upperChestM.spineZ + upperChestM.halfDepth * (isFemale ? 0.89 : 0.96),
        ],
        rot: [isFemale ? 0.28 : 0.06, s * -0.24, s * 0.06],
        hullOffset: 0.009,
      },
    );
  }
  const lowerAbM = sampleTorsoSpineMetrics('juggernaut', b, jugHunch, 0.44, torsoOpts);
  addHollowMesh(
    torsoGroup,
    createSculptedWaistTassetGeometry(lowerAbM.halfWidth * 1.12, 0.42 * b, 0.16 * b, 0),
    mats.carapaceSculpted,
    mats,
    {
      name: 'Juggernaut_AbdominalCuirass',
      pos: [0, torsoBaseY + torsoH * 0.44, lowerAbM.spineZ + lowerAbM.halfDepth * 0.96],
      rot: [-0.08, 0, 0],
      hullOffset: 0.008,
    },
  );
  addHollowMesh(
    torsoGroup,
    createSculptedBoneGuardGeometry(0.28 * b, 0.30 * b, 0.13 * b, 'kneecap'),
    mats.boneShadeSculpted,
    mats,
    {
      name: 'Juggernaut_AbdominalCrest',
      pos: [0, torsoBaseY + torsoH * 0.46, lowerAbM.spineZ + lowerAbM.halfDepth * 1.07],
      rot: [-0.06, 0, Math.PI],
      hullOffset: 0.006,
    },
  );

  const shoulderPivots: BackFeatureAnchors['shoulderPivots'] = {};
  for (const s of [-1, 1] as const) {
    const isCrusher = s > 0;
    const armBulk = b * (isCrusher ? 1.32 : 1.04) * (1 + s * asym * 0.08);
    const sh = new THREE.Vector3(s * shX, chestY + (isCrusher ? 0.18 : 0.06), chestZ);
    const el = new THREE.Vector3(s * (shX + (isCrusher ? 0.48 : 0.34) * b), chestY - 0.58, chestZ + 0.24);
    const wr = new THREE.Vector3(s * (shX + (isCrusher ? 0.24 : 0.14) * b), chestY - (isCrusher ? 1.48 : 1.24) * reach, chestZ + 0.68);
    const armChain = addMuscularArm(
      torsoGroup,
      sh,
      el,
      wr,
      s,
      armBulk,
      dna.weaponLimb,
      mats,
      {
        shoulderBoneCap: true,
        weaponScale: isCrusher ? armBulk * 1.15 : armBulk * 0.96,
        isFemale,
      },
      arms,
    );
    shoulderPivots[s < 0 ? 'L' : 'R'] = { pivot: armChain.shoulderPivot, origin: sh };

    // Mount dual-tone obsidian under-mantle + 3-tier laminar bone fortress pauldron + acromion crest + siege war-tusks inside shoulderPivot!
    addHollowMesh(
      armChain.shoulderPivot,
      createSculptedBonePauldronGeometry(0.88 * armBulk, 0.82 * armBulk, 0.79 * armBulk, s),
      mats.carapaceSculpted,
      mats,
      {
        name: `FortressPauldronBacking_${s < 0 ? 'L' : 'R'}`,
        pos: [s * 0.085 * armBulk, 0.04 * armBulk, 0],
        rot: [0.08, s * 0.22, s * -0.18],
        hullOffset: 0.011,
      },
    );
    addHollowMesh(
      armChain.shoulderPivot,
      createSculptedBonePauldronGeometry(0.96 * armBulk, 0.9 * armBulk, 0.86 * armBulk, s),
      mats.boneSculpted,
      mats,
      {
        name: `FortressPauldron_${s < 0 ? 'L' : 'R'}`,
        pos: [s * 0.04 * armBulk, 0.16 * armBulk, 0],
        rot: [0.08, s * 0.22, s * -0.18],
        hullOffset: 0.013,
      },
    );
    addHollowMesh(
      armChain.shoulderPivot,
      createSculptedBoneGuardGeometry(0.40 * armBulk, 0.34 * armBulk, 0.16 * armBulk, 'kneecap'),
      mats.boneShadeSculpted,
      mats,
      {
        name: `FortressAcromionCrest_${s < 0 ? 'L' : 'R'}`,
        pos: [-s * 0.04 * armBulk, 0.44 * armBulk, 0.06 * armBulk],
        rot: [0.14, s * 0.24, s * 0.32],
        hullOffset: 0.008,
      },
    );
    addFlutedHorn(
      armChain.shoulderPivot,
      [
        new THREE.Vector3(s * 0.18 * armBulk, 0.36 * armBulk, 0.04 * armBulk),
        new THREE.Vector3(s * 0.46 * armBulk, 0.68 * armBulk, 0.22 * armBulk),
        new THREE.Vector3(s * 0.32 * armBulk, 0.96 * armBulk, 0.46 * armBulk),
      ],
      0.11 * armBulk,
      mats,
      { name: `FortressWarTusk_${s < 0 ? 'L' : 'R'}`, flutes: 5, ringCount: 6, mat: mats.boneSculpted, hullOffset: 0.009 },
    );
    addFlutedHorn(
      armChain.shoulderPivot,
      [
        new THREE.Vector3(s * 0.34 * armBulk, 0.14 * armBulk, -0.06 * armBulk),
        new THREE.Vector3(s * 0.72 * armBulk, 0.36 * armBulk, -0.24 * armBulk),
      ],
      0.082 * armBulk,
      mats,
      { name: `FortressSubTusk_${s < 0 ? 'L' : 'R'}`, flutes: 4, ringCount: 4, mat: mats.carapaceSculpted, hullOffset: 0.007 },
    );

    addBipedLeg(
      torsoGroup,
      new THREE.Vector3(s * 0.46 * b, hipY - 0.02, -0.04),
      s,
      b * 1.24,
      false,
      mats,
      s > 0 ? 0.24 : -0.18,
      1.0,
      legs,
      'Leg',
      isFemale,
    );
    // Heavy spiked fortress knee-bastion tusk mounted directly on each Juggernaut kneePivot!
    const jugLeg = legs[legs.length - 1];
    if (jugLeg) {
      addFlutedHorn(
        jugLeg.kneePivot,
        [
          new THREE.Vector3(0, 0.04 * b, 0.18 * b),
          new THREE.Vector3(s * 0.08 * b, 0.16 * b, 0.44 * b),
        ],
        0.072 * b,
        mats,
        { name: `Juggernaut_KneeBastion_${s < 0 ? 'L' : 'R'}`, flutes: 4, ringCount: 3, mat: mats.boneSculpted, hullOffset: 0.008 },
      );
    }
  }

  placeHoleByPosition(
    torsoGroup,
    dna.holePosition,
    new THREE.Vector3(0, chestY - 0.1, chestZ + chestM.halfDepth * 0.36),
    1.86 * b,
    1.72 * b,
    mats,
    isFemale,
  );
  addBackFeature(
    torsoGroup,
    {
      dorsalSurface: torsoBackAnchor('juggernaut', torsoBaseY, 0, torsoH, b, jugHunch, 0.74),
      shoulderOffsetX: shX,
      shoulderY: chestY + 0.14,
      shoulderZ: chestZ,
      shoulderPivots,
    },
    b * 1.16,
    dna.backFeature,
    mats,
    wings,
  );
  addTail(torsoGroup, new THREE.Vector3(0, hipY - 0.08, -0.56 * b), dna.tailStyle, b * 1.15, mats, tailChains);

  return finishRig(neckPivot, neckBase, neckTop.clone().add(new THREE.Vector3(0, 0.04, 0.1)), 0.08 + hunch * 0.12);
}

function computeNonOutlineBox(root: THREE.Object3D): THREE.Box3 {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && !obj.userData?.isInkOutline && obj.geometry) {
      const pos = obj.geometry.getAttribute('position');
      if (!pos) return;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
        box.expandByPoint(v);
      }
    }
  });
  return box;
}

// ============================================================================
// 4. PUBLIC BUILDER: ASSEMBLE, NORMALIZE HEIGHT, & GROUND AT Y = 0.000
// ============================================================================

export function buildHollowCreature(
  dna: HollowDNA,
  palette: SoulSocietyMaterialPalette,
): BuiltHollowCreature {
  const mats = createHollowMaterials(dna, palette);
  const root = new THREE.Group();
  root.name = `Hollow_${dna.hollowClass}_${dna.archetype}_${dna.seed}`;

  const body = new THREE.Group();
  body.name = 'HollowBody';
  const { headAnchor, neckBase, headRotX, headRotY, bodyRig } = buildHollowBody(body, dna, mats);

  const { head: mask, jawRig } = buildHollowMask(
    dna.maskStyle,
    dna.hornStyle,
    dna.maskMarking,
    mats,
    dna.physique === 'female',
  );
  // Mount Hollow mask cleanly inside Head_NeckPivot so turning the neck turns the mask, jaw & teeth together!
  mask.position.copy(headAnchor).sub(neckBase);
  mask.rotation.x = headRotX;
  jawRig.baseHeadRotX = headRotX;
  jawRig.baseHeadRotY = headRotY ?? 0;
  if (headRotY) mask.rotation.y = headRotY;
  mask.scale.setScalar(dna.maskScale * (dna.hollowClass === 'hugeHollow' ? 1.12 : 1.0));
  bodyRig.neckPivot.add(mask);

  // Embed both full-body savage weapon-bite animations AND full-body locomotion/slash animations into every .glb!
  const animations = [
    ...createHollowBiteAnimationClips(jawRig, (mode, dur, steps) =>
      sampleHollowBodyTracks(bodyRig, mode, dur, steps),
    ),
    ...createHollowBodyAnimationClips(bodyRig),
  ];

  root.add(body);
  root.updateMatrixWorld(true);

  const rawBox = computeNonOutlineBox(body);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  const safeHeight = Math.max(rawSize.y, 0.5);
  const uniformScale = dna.heightMeters / safeHeight;

  body.scale.setScalar(uniformScale);
  body.position.set(
    -rawCenter.x * uniformScale,
    -rawBox.min.y * uniformScale,
    -rawCenter.z * uniformScale,
  );
  root.updateMatrixWorld(true);

  const finalBox = computeNonOutlineBox(root);
  const finalSize = new THREE.Vector3();
  finalBox.getSize(finalSize);

  const maskCenter = new THREE.Vector3();
  mask.getWorldPosition(maskCenter);

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose();
      }
    });
    for (const m of mats.ownedMaterials) {
      m.dispose();
    }
  };

  return {
    root,
    dna,
    heightMeters: Number(finalSize.y.toFixed(2)),
    widthMeters: Number(finalSize.x.toFixed(2)),
    depthMeters: Number(finalSize.z.toFixed(2)),
    maskCenter,
    jawRig,
    bodyRig,
    animations,
    dispose,
  };
}
