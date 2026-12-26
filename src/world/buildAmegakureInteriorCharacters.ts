import * as THREE from 'three';
import type { AmeInteriorThemeId } from './buildAmegakureInteriorStage';

export interface InteriorCharacterSpec {
  id: string;
  name: string;
  role: string;
  pose: 'standing' | 'seated' | 'sparring' | 'soaking' | 'serving';
  position: [number, number, number];
  rotY: number;
}

export interface InteriorCharactersBuildResult {
  group: THREE.Group;
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

/**
 * Pure deterministic cast manifest for every enterable Amegakure interior.
 * Used both for 3D character construction and unit-test verification.
 */
export const AME_INTERIOR_CHARACTER_CAST: Record<AmeInteriorThemeId, InteriorCharacterSpec[]> = {
  'pain-citadel-sanctum': [
    {
      id: 'deva-path-pain',
      name: 'Pain (Deva Path)',
      role: 'Akatsuki Leader presiding behind the Ukojizai command desk',
      pose: 'standing',
      position: [0.0, 0.56, -2.48],
      rotY: 0.04,
    },
  ],
  'konan-origami-sanctum': [
    {
      id: 'konan-angel',
      name: 'Konan',
      role: 'Angel of Amegakure tending the Origami Altar',
      pose: 'standing',
      position: [1.95, 0.44, -2.95],
      rotY: -0.52,
    },
  ],
  'rain-academy': [
    {
      id: 'rain-sensei',
      name: 'Rain-Corps Sensei',
      role: 'Instructor lecturing on Suiton & Rain-Sensing tactics',
      pose: 'standing',
      position: [-1.12, 0.68, -3.58],
      rotY: 0.22,
    },
    {
      id: 'rain-genin-left',
      name: 'Rain Genin Cadet',
      role: 'Student seated at left tiered bench',
      pose: 'seated',
      position: [-1.02, 0.48, -0.43],
      rotY: Math.PI,
    },
    {
      id: 'rain-genin-right',
      name: 'Rain Genin Cadet',
      role: 'Student seated at right tiered bench',
      pose: 'seated',
      position: [1.62, 0.82, 1.72],
      rotY: Math.PI,
    },
  ],
  'rain-combat-dojo': [
    {
      id: 'dojo-sparrer-west',
      name: 'Rain-Corps Striker',
      role: 'Shinobi sparring inside the chakra drain ring',
      pose: 'sparring',
      position: [-0.72, 0.46, 0.65],
      rotY: Math.PI * 0.5,
    },
    {
      id: 'dojo-sparrer-east',
      name: 'Rain-Corps Defender',
      role: 'Shinobi defending in guard stance across the ring',
      pose: 'sparring',
      position: [1.42, 0.46, 0.65],
      rotY: -Math.PI * 0.5,
    },
  ],
  'rain-garrison-barracks': [
    {
      id: 'barracks-captain',
      name: 'Rain Squad Captain',
      role: 'Officer studying the sweeping Ukojizai sector table',
      pose: 'standing',
      position: [1.55, 0.44, -0.88],
      rotY: 0.05,
    },
    {
      id: 'barracks-scout',
      name: 'Rain Patrol Scout',
      role: 'Masked scout receiving canal lock patrol orders',
      pose: 'standing',
      position: [-0.45, 0.44, 0.48],
      rotY: Math.PI * 0.46,
    },
  ],
  'pipe-tower-quarters': [
    {
      id: 'tower-resident',
      name: 'Off-Duty Rain Resident',
      role: 'Shinobi resting at the heated kotatsu table',
      pose: 'seated',
      position: [-1.35, 0.58, -2.18],
      rotY: 0.04,
    },
  ],
  'canal-tenement-flat': [
    {
      id: 'ramen-chef',
      name: 'Rain Ramen Chef',
      role: 'Noodle master ladling broth behind the counter',
      pose: 'serving',
      position: [-8.45, 0.44, -0.95],
      rotY: 0.04,
    },
    {
      id: 'ramen-diner',
      name: 'Rain Shinobi Diner',
      role: 'Patrol shinobi enjoying hot miso ramen on a counter stool',
      pose: 'seated',
      position: [-7.85, 0.56, 1.16],
      rotY: Math.PI,
    },
  ],
  'steam-boiler-bathhouse': [
    {
      id: 'bathhouse-soaker',
      name: 'Relaxing Shinobi Bather',
      role: 'Soaking in the hot-spring pool with a folded head towel',
      pose: 'soaking',
      position: [-1.82, 0.84, -0.42],
      rotY: 0.72,
    },
  ],
};

function makeContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(6, 10, 18, 0.62)');
  g.addColorStop(0.55, 'rgba(6, 10, 18, 0.25)');
  g.addColorStop(1, 'rgba(6, 10, 18, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp procedural forehead protector plate texture with Amegakure 4-slash emblem */
function makeHeadbandPlateTexture(slashed: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 40;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#aeb9c8';
  ctx.fillRect(0, 0, 96, 40);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 92, 36);
  // 4 vertical rain lines
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(24 + i * 16, 8);
    ctx.lineTo(24 + i * 16, 32);
    ctx.stroke();
  }
  if (slashed) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(10, 20);
    ctx.lineTo(86, 20);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface CharacterStyle {
  coatColor: number;
  accentColor: number;
  pantsColor: number;
  skinColor: number;
  hairColor: number;
  isAkatsuki?: boolean;
  hairStyle?: 'painSpiky' | 'konanBob' | 'shortShinobi' | 'chefWrap' | 'tiedBack';
  hasRespirator?: boolean;
  hasHeadband?: boolean;
  slashedHeadband?: boolean;
  hasOrigamiFlower?: boolean;
  hasRinnegan?: boolean;
  prop?: 'pointer' | 'staff' | 'kunai' | 'ladle' | 'headTowel';
}

/**
 * Builds stylized, grounded, multi-part (8–12 distinct meshes) anime shinobi figures
 * tailored to each of the 8 Amegakure interiors, with gentle living idle animations.
 */
export function buildAmegakureInteriorCharacters(
  themeId: AmeInteriorThemeId,
): InteriorCharactersBuildResult {
  const group = new THREE.Group();
  group.name = `Amegakure_Interior_Characters_${themeId}`;
  group.userData.isStageProp = true;

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];
  const animHooks: Array<(t: number) => void> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposableTexs.push(t);
    return t;
  };

  const shadowTex = trackTex(makeContactShadowTexture());
  const shadowGeo = trackGeo(new THREE.CircleGeometry(0.46, 16));
  shadowGeo.rotateX(-Math.PI * 0.5);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    }),
  );

  const headbandTexNormal = trackTex(makeHeadbandPlateTexture(false));
  const headbandTexSlashed = trackTex(makeHeadbandPlateTexture(true));

  const bootMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x181f29, roughness: 0.7, metalness: 0.12 }),
  );
  const redCloudMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc22534, roughness: 0.65, metalness: 0.05 }),
  );
  const collarInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc22534,
      roughness: 0.65,
      metalness: 0.05,
      side: THREE.BackSide,
    }),
  );
  const whiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.58, metalness: 0.04 }),
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7a8a9c, roughness: 0.3, metalness: 0.78 }),
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 0.62, metalness: 0.06 }),
  );
  const eyeDarkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x161c26 }));
  const rinneganMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xc8a4ff }));
  const respiratorMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2b3645, roughness: 0.42, metalness: 0.52 }),
  );

  // Shared primitive geometries (reused across all characters for low draw overhead)
  const bootGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.24));
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.088, 0.072, 0.66, 8));
  const pelvisGeo = trackGeo(new THREE.CylinderGeometry(0.215, 0.205, 0.18, 10));
  const torsoBoxGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.24, 0.58, 10));
  const cloakSkirtGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.42, 1.02, 12));
  const highCollarGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 12, 1, true));
  const armGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.058, 0.48, 8));
  const handGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 6));
  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.085, 0.1, 8));
  const headGeo = trackGeo(new THREE.SphereGeometry(0.185, 14, 12));
  const eyeGeo = trackGeo(new THREE.SphereGeometry(0.025, 8, 6));
  const plateGeo = trackGeo(new THREE.PlaneGeometry(0.17, 0.065));

  const buildCharacter = (spec: InteriorCharacterSpec, style: CharacterStyle, phaseOffset: number) => {
    const root = new THREE.Group();
    root.name = `Char_${spec.id}`;
    root.position.set(...spec.position);
    root.rotation.y = spec.rotY;

    const coatMat = trackMat(
      new THREE.MeshStandardMaterial({ color: style.coatColor, roughness: 0.72, metalness: 0.08 }),
    );
    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: style.accentColor, roughness: 0.65, metalness: 0.1 }),
    );
    const pantsMat = trackMat(
      new THREE.MeshStandardMaterial({ color: style.pantsColor, roughness: 0.76, metalness: 0.06 }),
    );
    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: style.skinColor, roughness: 0.6, metalness: 0.02 }),
    );
    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: style.hairColor, roughness: 0.64, metalness: 0.08 }),
    );

    // Soft contact shadow disc on floor (skipped for soaking bather inside water)
    if (spec.pose !== 'soaking') {
      const sh = new THREE.Mesh(shadowGeo, shadowMat);
      sh.position.y = 0.014;
      root.add(sh);
    }

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const isSeated = spec.pose === 'seated';
    const isSoaking = spec.pose === 'soaking';
    const isSparring = spec.pose === 'sparring';

    // Lower body: legs / boots / Akatsuki flowing cloak
    if (!isSoaking) {
      if (style.isAkatsuki) {
        const cloak = new THREE.Mesh(cloakSkirtGeo, coatMat);
        cloak.position.y = 0.64;
        bodyPivot.add(cloak);

        // Iconic crimson Akatsuki clouds around cloak hem & chest
        for (const [cx, cy, cz, ry] of [
          [0.14, 0.78, 0.25, 0.4],
          [-0.16, 0.44, 0.31, -0.4],
          [0.24, 0.46, -0.22, 2.2],
          [-0.22, 0.74, -0.2, -2.3],
        ] as const) {
          const cloud = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.085, 0.03)), redCloudMat);
          cloud.position.set(cx, cy, cz);
          cloud.rotation.y = ry;
          bodyPivot.add(cloud);
        }

        // Subtle sandals peeking at base
        for (const sx of [-0.11, 0.11]) {
          const boot = new THREE.Mesh(bootGeo, bootMat);
          boot.position.set(sx, 0.07, 0.04);
          bodyPivot.add(boot);
        }
      } else if (isSeated) {
        // Seated knees forward + tucked shinobi boots
        for (const sx of [-0.12, 0.12]) {
          const thigh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.08, 0.36, 8)), pantsMat);
          thigh.rotation.x = Math.PI * 0.5;
          thigh.position.set(sx, 0.36, 0.14);
          const shin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.062, 0.34, 8)), pantsMat);
          shin.position.set(sx, 0.19, 0.29);
          const boot = new THREE.Mesh(bootGeo, bootMat);
          boot.position.set(sx, 0.07, 0.33);
          bodyPivot.add(thigh, shin, boot);
        }
      } else {
        const stanceSpread = isSparring ? 0.135 : 0.11;
        const stanceForward = isSparring ? 0.12 : 0.0;
        const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
        pelvis.position.y = 0.7;
        bodyPivot.add(pelvis);
        for (const [idx, sx] of [-stanceSpread, stanceSpread].entries()) {
          const leg = new THREE.Mesh(legGeo, pantsMat);
          leg.position.set(sx, 0.43, idx === 0 ? stanceForward : -stanceForward);
          leg.rotation.x = isSparring ? (idx === 0 ? -0.15 : 0.15) : 0;
          const boot = new THREE.Mesh(bootGeo, bootMat);
          boot.position.set(sx, 0.07, (idx === 0 ? stanceForward : -stanceForward) + 0.04);
          bodyPivot.add(leg, boot);
        }
      }
    }

    // Upper body assembly (for subtle breathing / idle motion)
    const upperGroup = new THREE.Group();
    const hipY = isSoaking ? 0.24 : isSeated ? 0.42 : 0.74;
    upperGroup.position.y = hipY;
    bodyPivot.add(upperGroup);

    // Torso
    const torso = new THREE.Mesh(torsoBoxGeo, isSoaking ? skinMat : coatMat);
    torso.position.y = 0.28;
    upperGroup.add(torso);

    // Chest belt / vest / apron accent
    if (!isSoaking) {
      if (style.isAkatsuki) {
        const collar = new THREE.Mesh(highCollarGeo, coatMat);
        collar.position.y = 0.62;
        const collarInner = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.228, 0.208, 0.2, 12, 1, true)),
          collarInnerMat,
        );
        collarInner.position.y = 0.62;
        upperGroup.add(collar, collarInner);
      } else {
        const sash = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.225, 0.245, 0.14, 10)), accentMat);
        sash.position.y = 0.08;
        upperGroup.add(sash);
        const vestPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.34, 0.24)), accentMat);
        vestPlate.position.set(0, 0.32, 0.06);
        upperGroup.add(vestPlate);
      }
    }

    // Arms + Hands
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.26, 0.5, 0);
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.26, 0.5, 0);

    const buildArm = (armGroup: THREE.Group) => {
      const sleeve = new THREE.Mesh(armGeo, isSoaking ? skinMat : coatMat);
      sleeve.position.y = -0.22;
      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.position.y = -0.47;
      armGroup.add(sleeve, hand);
    };
    buildArm(leftArmGroup);
    buildArm(rightArmGroup);

    if (isSparring) {
      leftArmGroup.rotation.set(-0.95, 0, -0.25);
      rightArmGroup.rotation.set(-1.18, 0, 0.28);
    } else if (spec.pose === 'serving') {
      leftArmGroup.rotation.set(-0.55, 0, -0.18);
      rightArmGroup.rotation.set(-0.85, 0, 0.15);
    } else if (isSeated) {
      leftArmGroup.rotation.set(-0.68, 0, -0.14);
      rightArmGroup.rotation.set(-0.68, 0, 0.14);
    } else if (isSoaking) {
      leftArmGroup.rotation.set(-0.25, 0, -0.35);
      rightArmGroup.rotation.set(-0.25, 0, 0.35);
    } else {
      leftArmGroup.rotation.set(-0.18, 0, -0.12);
      rightArmGroup.rotation.set(style.prop === 'pointer' ? -0.78 : -0.18, 0, 0.12);
    }
    upperGroup.add(leftArmGroup, rightArmGroup);

    // Handheld props
    if (style.prop === 'pointer') {
      const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.68, 6)), woodMat);
      rod.rotation.x = Math.PI * 0.45;
      rod.position.set(0, -0.48, 0.26);
      rightArmGroup.add(rod);
    } else if (style.prop === 'staff') {
      const bo = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 1.38, 8)), woodMat);
      bo.rotation.x = Math.PI * 0.24;
      bo.position.set(0, -0.44, 0.24);
      rightArmGroup.add(bo);
    } else if (style.prop === 'kunai') {
      const blade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.042, 0.28, 4)), steelMat);
      blade.rotation.x = Math.PI * 0.5;
      blade.position.set(0, -0.47, 0.14);
      rightArmGroup.add(blade);
    } else if (style.prop === 'ladle') {
      const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 6)), woodMat);
      handle.rotation.x = Math.PI * 0.42;
      handle.position.set(0, -0.46, 0.18);
      const cup = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 6)), steelMat);
      cup.position.set(0, -0.52, 0.38);
      rightArmGroup.add(handle, cup);
    }

    // Neck + Head Assembly
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.62;
    upperGroup.add(headGroup);

    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 0.02;
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 0.18;
    headGroup.add(neck, head);

    // Eyes (Rinnegan lavender glint for Pain!)
    const activeEyeMat = style.hasRinnegan ? rinneganMat : eyeDarkMat;
    for (const ex of [-0.062, 0.062]) {
      const eye = new THREE.Mesh(eyeGeo, activeEyeMat);
      eye.position.set(ex, 0.19, 0.162);
      headGroup.add(eye);
    }

    // Amegakure Rebreather / Respirator Mask
    if (style.hasRespirator) {
      const mask = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.12, 0.14)), respiratorMat);
      mask.position.set(0, 0.11, 0.14);
      const filterL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 8)), steelMat);
      filterL.rotation.x = Math.PI * 0.5;
      filterL.position.set(-0.07, 0.1, 0.21);
      const filterR = filterL.clone();
      filterR.position.x = 0.07;
      headGroup.add(mask, filterL, filterR);
    }

    // Forehead protector headband
    if (style.hasHeadband) {
      const band = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.194, 0.194, 0.065, 14, 1, true)),
        bootMat,
      );
      band.position.y = 0.265;
      const plate = new THREE.Mesh(
        plateGeo,
        trackMat(
          new THREE.MeshBasicMaterial({
            map: style.slashedHeadband ? headbandTexSlashed : headbandTexNormal,
          }),
        ),
      );
      plate.position.set(0, 0.265, 0.196);
      headGroup.add(band, plate);
    }

    // Hair Sculpting
    const hairCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.198, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)),
      hairMat,
    );
    hairCap.position.set(0, 0.2, -0.015);
    headGroup.add(hairCap);

    if (style.hairStyle === 'painSpiky') {
      const spikeGeo = trackGeo(new THREE.ConeGeometry(0.06, 0.2, 5));
      for (const [sx, sy, sz, rx, rz] of [
        [0, 0.42, 0.02, 0.12, 0],
        [-0.12, 0.37, 0.03, 0.1, 0.55],
        [0.12, 0.37, 0.03, 0.1, -0.55],
        [-0.15, 0.31, -0.06, -0.25, 0.8],
        [0.15, 0.31, -0.06, -0.25, -0.8],
        [0, 0.35, -0.14, -0.65, 0],
      ] as const) {
        const sp = new THREE.Mesh(spikeGeo, hairMat);
        sp.position.set(sx, sy, sz);
        sp.rotation.set(rx, 0, rz);
        headGroup.add(sp);
      }
    } else if (style.hairStyle === 'konanBob') {
      const backBob = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.21, 0.2, 12)), hairMat);
      backBob.position.set(0, 0.14, -0.05);
      headGroup.add(backBob);
    } else if (style.hairStyle === 'chefWrap') {
      const hachimaki = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.188, 0.032, 8, 16)),
        whiteMat,
      );
      hachimaki.rotation.x = Math.PI * 0.5;
      hachimaki.position.y = 0.27;
      headGroup.add(hachimaki);
    }

    // Konan's signature white origami flower hairclip
    if (style.hasOrigamiFlower) {
      const flower = new THREE.Group();
      flower.position.set(0.185, 0.29, 0.04);
      const petalGeo = trackGeo(new THREE.OctahedronGeometry(0.052, 0));
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        const pt = new THREE.Mesh(petalGeo, whiteMat);
        pt.scale.set(1.1, 0.55, 0.6);
        pt.position.set(0.02, Math.cos(a) * 0.048, Math.sin(a) * 0.048);
        flower.add(pt);
      }
      headGroup.add(flower);
    }

    // Bathhouse folded white onsen towel balanced on head!
    if (style.prop === 'headTowel') {
      const towel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.065, 0.2)), whiteMat);
      towel.position.set(0, 0.4, 0);
      towel.rotation.y = 0.18;
      headGroup.add(towel);
    }

    root.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(root);

    // Living subtle idle animation
    animHooks.push((t) => {
      const s = Math.sin(t * 2.1 + phaseOffset);
      upperGroup.position.y = hipY + s * (isSparring ? 0.032 : 0.014);
      headGroup.rotation.y = Math.sin(t * 0.9 + phaseOffset) * (isSparring ? 0.06 : 0.14);
      if (isSparring) {
        bodyPivot.position.y = Math.abs(Math.sin(t * 3.4 + phaseOffset)) * 0.028;
        rightArmGroup.rotation.x = -1.18 + Math.sin(t * 4.2 + phaseOffset) * 0.18;
      } else if (spec.pose === 'serving') {
        rightArmGroup.rotation.x = -0.85 + Math.sin(t * 3.2) * 0.16;
        rightArmGroup.rotation.z = 0.15 + Math.cos(t * 3.2) * 0.12;
      } else if (isSoaking) {
        root.position.y = spec.position[1] + Math.sin(t * 1.5) * 0.016;
      }
    });
  };

  // Spawn venue-appropriate cast
  const cast = AME_INTERIOR_CHARACTER_CAST[themeId] ?? [];
  const styleByCharId: Record<string, CharacterStyle> = {
    'deva-path-pain': {
      coatColor: 0x151822,
      accentColor: 0xc22534,
      pantsColor: 0x161b24,
      skinColor: 0xebd0bd,
      hairColor: 0xe67c32,
      isAkatsuki: true,
      hairStyle: 'painSpiky',
      hasHeadband: true,
      slashedHeadband: true,
      hasRinnegan: true,
    },
    'konan-angel': {
      coatColor: 0x151822,
      accentColor: 0xc22534,
      pantsColor: 0x161b24,
      skinColor: 0xf1dcd0,
      hairColor: 0x4b6399,
      isAkatsuki: true,
      hairStyle: 'konanBob',
      hasOrigamiFlower: true,
    },
    'rain-sensei': {
      coatColor: 0x253244,
      accentColor: 0x4a6378,
      pantsColor: 0x1c2633,
      skinColor: 0xe8c6ae,
      hairColor: 0x283240,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
      hasRespirator: true,
      prop: 'pointer',
    },
    'rain-genin-left': {
      coatColor: 0x2d4154,
      accentColor: 0x627e96,
      pantsColor: 0x1f2b38,
      skinColor: 0xebd0bc,
      hairColor: 0x3b2d26,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
    },
    'rain-genin-right': {
      coatColor: 0x323b52,
      accentColor: 0x7a5c6c,
      pantsColor: 0x1f2636,
      skinColor: 0xe7c5ad,
      hairColor: 0x1f2838,
      hairStyle: 'konanBob',
      hasHeadband: true,
    },
    'dojo-sparrer-west': {
      coatColor: 0x223042,
      accentColor: 0x9e3b36,
      pantsColor: 0x1b2430,
      skinColor: 0xe8c8b0,
      hairColor: 0x242c38,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
      hasRespirator: true,
      prop: 'staff',
    },
    'dojo-sparrer-east': {
      coatColor: 0x2a394c,
      accentColor: 0x4b7a8c,
      pantsColor: 0x1c2530,
      skinColor: 0xe6c3aa,
      hairColor: 0x3e322a,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
      hasRespirator: true,
      prop: 'kunai',
    },
    'barracks-captain': {
      coatColor: 0x223142,
      accentColor: 0x8e3b3a,
      pantsColor: 0x19232e,
      skinColor: 0xe7c4ac,
      hairColor: 0x2c3442,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
    },
    'barracks-scout': {
      coatColor: 0x2c3f52,
      accentColor: 0x4b6c7e,
      pantsColor: 0x1d2834,
      skinColor: 0xe8c9b4,
      hairColor: 0x342a24,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
      hasRespirator: true,
    },
    'tower-resident': {
      coatColor: 0x475e72,
      accentColor: 0xa64a3e,
      pantsColor: 0x24313f,
      skinColor: 0xebd0bc,
      hairColor: 0x322824,
      hairStyle: 'konanBob',
    },
    'ramen-chef': {
      coatColor: 0xe8e4dc,
      accentColor: 0x28405c,
      pantsColor: 0x1f2836,
      skinColor: 0xe5be9e,
      hairColor: 0x2a2422,
      hairStyle: 'chefWrap',
      prop: 'ladle',
    },
    'ramen-diner': {
      coatColor: 0x293b4f,
      accentColor: 0x5c7288,
      pantsColor: 0x1e2836,
      skinColor: 0xe8c7b0,
      hairColor: 0x222936,
      hairStyle: 'shortShinobi',
      hasHeadband: true,
    },
    'bathhouse-soaker': {
      coatColor: 0xebd0bc,
      accentColor: 0xf4f7fb,
      pantsColor: 0xebd0bc,
      skinColor: 0xebd0bc,
      hairColor: 0x2e3545,
      hairStyle: 'shortShinobi',
      prop: 'headTowel',
    },
  };

  cast.forEach((spec, idx) => {
    const style = styleByCharId[spec.id];
    if (style) {
      buildCharacter(spec, style, idx * 1.65);
    }
  });

  const update = (elapsedSec: number) => {
    for (const h of animHooks) h(elapsedSec);
  };

  const dispose = () => {
    for (const g of disposableGeos) g.dispose();
    for (const m of disposableMats) m.dispose();
    for (const t of disposableTexs) t.dispose();
  };

  return { group, update, dispose };
}
