import * as THREE from 'three';
import { InkStyleId } from './narutoKitSpecs';
import { createKonohaTextureBundle, KonohaTextureBundle } from './konohaTextures';

export interface KonohaMaterialPalette {
  textures: KonohaTextureBundle;
  plasterWall: THREE.MeshStandardMaterial;
  vermilionWall: THREE.MeshStandardMaterial;
  orangeWall: THREE.MeshStandardMaterial;
  vermilionRoof: THREE.MeshStandardMaterial;
  blueRoof: THREE.MeshStandardMaterial;
  greenRoof: THREE.MeshStandardMaterial;
  slateRoof: THREE.MeshStandardMaterial;
  hokageRock: THREE.MeshStandardMaterial;
  stoneLight: THREE.MeshStandardMaterial;
  stoneDark: THREE.MeshStandardMaterial;
  cobbleStreet: THREE.MeshStandardMaterial;
  woodTimber: THREE.MeshStandardMaterial;
  pipeIron: THREE.MeshStandardMaterial;
  shojiWindow: THREE.MeshStandardMaterial;
  foliageBright: THREE.MeshStandardMaterial;
  foliageDeep: THREE.MeshStandardMaterial;
  blossomPink: THREE.MeshStandardMaterial;
  riverWater: THREE.MeshStandardMaterial;
  cloudMist: THREE.MeshStandardMaterial;
  fireCrest: THREE.MeshStandardMaterial;
  gatePlaque: THREE.MeshStandardMaterial;
  gateDoorLeft: THREE.MeshStandardMaterial;
  gateDoorRight: THREE.MeshStandardMaterial;
  konohaBanner: THREE.MeshStandardMaterial;
  signIchiraku: THREE.MeshStandardMaterial;
  signDango: THREE.MeshStandardMaterial;
  signYakiniku: THREE.MeshStandardMaterial;
  signToolShop: THREE.MeshStandardMaterial;
  signFlowerShop: THREE.MeshStandardMaterial;
  signSento: THREE.MeshStandardMaterial;
  signIzakaya: THREE.MeshStandardMaterial;
  signBookstore: THREE.MeshStandardMaterial;
  signGeneralStore: THREE.MeshStandardMaterial;
  signMerchantArcade: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  portalVoid: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  subtleInkLine: THREE.LineBasicMaterial;
  setStyle: (style: InkStyleId) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

interface SavedProps {
  color: THREE.Color;
  emissive: THREE.Color;
  emissiveIntensity: number;
  map: THREE.Texture | null;
  roughness: number;
  metalness: number;
}

export function createKonohaMaterialPalette(maxAnisotropy = 4): KonohaMaterialPalette {
  const textures = createKonohaTextureBundle(maxAnisotropy);

  // Neutral near-white tints let the 512x512 hand-painted anime textures and mortar gradients shine without oversaturation
  const plasterWall = new THREE.MeshStandardMaterial({
    color: 0xe2dbd0,
    map: textures.plasterWallColor,
    bumpMap: textures.plasterWallBump,
    bumpScale: 0.12,
    roughness: 0.86,
    metalness: 0.04,
  });

  const vermilionWall = new THREE.MeshStandardMaterial({
    color: 0xded2cc,
    map: textures.vermilionWallColor,
    bumpMap: textures.plasterWallBump,
    bumpScale: 0.12,
    roughness: 0.82,
    metalness: 0.06,
  });

  const orangeWall = new THREE.MeshStandardMaterial({
    color: 0xc8986c,
    map: textures.plasterWallColor,
    bumpMap: textures.plasterWallBump,
    bumpScale: 0.11,
    roughness: 0.85,
    metalness: 0.04,
  });

  const vermilionRoof = new THREE.MeshStandardMaterial({
    color: 0xdfd0c8,
    map: textures.vermilionRoofColor,
    bumpMap: textures.vermilionRoofBump,
    bumpScale: 0.13,
    roughness: 0.7,
    metalness: 0.1,
  });

  const blueRoof = new THREE.MeshStandardMaterial({
    color: 0xd4dce4,
    map: textures.blueRoofColor,
    bumpMap: textures.vermilionRoofBump,
    bumpScale: 0.13,
    roughness: 0.68,
    metalness: 0.11,
  });

  const greenRoof = new THREE.MeshStandardMaterial({
    color: 0xd4ded6,
    map: textures.greenRoofColor,
    bumpMap: textures.vermilionRoofBump,
    bumpScale: 0.13,
    roughness: 0.72,
    metalness: 0.09,
  });

  const slateRoof = new THREE.MeshStandardMaterial({
    color: 0xd6d8dc,
    map: textures.slateRoofColor,
    bumpMap: textures.vermilionRoofBump,
    bumpScale: 0.13,
    roughness: 0.73,
    metalness: 0.12,
  });

  const hokageRock = new THREE.MeshStandardMaterial({
    color: 0xded5c8,
    map: textures.hokageRockColor,
    bumpMap: textures.hokageRockBump,
    bumpScale: 0.18,
    roughness: 0.91,
    metalness: 0.03,
  });

  const stoneLight = new THREE.MeshStandardMaterial({
    color: 0xa8a095,
    bumpMap: textures.hokageRockBump,
    bumpScale: 0.07,
    roughness: 0.83,
    metalness: 0.05,
  });

  const stoneDark = new THREE.MeshStandardMaterial({
    color: 0x524b45,
    bumpMap: textures.hokageRockBump,
    bumpScale: 0.09,
    roughness: 0.88,
    metalness: 0.08,
  });

  const cobbleStreet = new THREE.MeshStandardMaterial({
    color: 0xd8d0c6,
    map: textures.cobbleStreetColor,
    bumpMap: textures.cobbleStreetBump,
    bumpScale: 0.1,
    roughness: 0.87,
    metalness: 0.04,
  });

  const woodTimber = new THREE.MeshStandardMaterial({
    color: 0xd8c8b6,
    map: textures.woodTimberColor,
    bumpMap: textures.plasterWallBump,
    bumpScale: 0.06,
    roughness: 0.84,
    metalness: 0.04,
  });

  const pipeIron = new THREE.MeshStandardMaterial({
    color: 0x363a40,
    roughness: 0.42,
    metalness: 0.65,
  });

  const shojiWindow = new THREE.MeshStandardMaterial({
    color: 0xeee6d8,
    map: textures.shojiWindowColor,
    roughness: 0.52,
    metalness: 0.16,
    emissive: new THREE.Color(0x462b12),
    emissiveIntensity: 0.28,
  });

  const foliageBright = new THREE.MeshStandardMaterial({
    color: 0x48643d,
    bumpMap: textures.hokageRockBump,
    bumpScale: 0.08,
    roughness: 0.92,
    metalness: 0.0,
  });

  const foliageDeep = new THREE.MeshStandardMaterial({
    color: 0x31482b,
    bumpMap: textures.hokageRockBump,
    bumpScale: 0.1,
    roughness: 0.94,
    metalness: 0.0,
  });

  const blossomPink = new THREE.MeshStandardMaterial({
    color: 0xc28a96,
    bumpMap: textures.plasterWallBump,
    bumpScale: 0.05,
    roughness: 0.85,
    metalness: 0.02,
  });

  const riverWater = new THREE.MeshStandardMaterial({
    color: 0x38748a,
    roughness: 0.22,
    metalness: 0.16,
    emissive: new THREE.Color(0x163844),
    emissiveIntensity: 0.18,
  });

  const cloudMist = new THREE.MeshStandardMaterial({
    color: 0xdce4ea,
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  const fireCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.fireCrestColor,
    roughness: 0.48,
    metalness: 0.08,
  });

  const gatePlaque = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.konohaGatePlaqueColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const gateDoorLeft = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.gateDoorLeftColor,
    roughness: 0.76,
    metalness: 0.05,
  });

  const gateDoorRight = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.gateDoorRightColor,
    roughness: 0.76,
    metalness: 0.05,
  });

  const konohaBanner = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.konohaBannerColor,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const signIchiraku = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signIchirakuColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signDango = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signDangoColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signYakiniku = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signYakinikuColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signToolShop = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signToolShopColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signFlowerShop = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signFlowerShopColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signSento = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signSentoColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signIzakaya = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signIzakayaColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signBookstore = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signBookstoreColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signGeneralStore = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signGeneralStoreColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signMerchantArcade = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signMerchantArcadeColor,
    roughness: 0.54,
    metalness: 0.1,
  });

  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4ad,
    emissive: new THREE.Color(0xffb547),
    emissiveIntensity: 1.08,
    roughness: 0.28,
    metalness: 0.0,
  });

  const portalVoid = new THREE.MeshStandardMaterial({
    color: 0x1c1816,
    roughness: 0.96,
    metalness: 0.0,
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x221c18,
    transparent: true,
    opacity: 0.54,
  });

  const subtleInkLine = new THREE.LineBasicMaterial({
    color: 0x2b241f,
    transparent: true,
    opacity: 0.24,
  });

  const allStandard: THREE.MeshStandardMaterial[] = [
    plasterWall,
    vermilionWall,
    orangeWall,
    vermilionRoof,
    blueRoof,
    greenRoof,
    slateRoof,
    hokageRock,
    stoneLight,
    stoneDark,
    cobbleStreet,
    woodTimber,
    pipeIron,
    shojiWindow,
    foliageBright,
    foliageDeep,
    blossomPink,
    riverWater,
    cloudMist,
    fireCrest,
    gatePlaque,
    gateDoorLeft,
    gateDoorRight,
    konohaBanner,
    signIchiraku,
    signDango,
    signYakiniku,
    signToolShop,
    signFlowerShop,
    signSento,
    signIzakaya,
    signBookstore,
    signGeneralStore,
    signMerchantArcade,
    lanternGlow,
    portalVoid,
  ];

  const saved = new Map<THREE.MeshStandardMaterial, SavedProps>();
  for (const m of allStandard) {
    saved.set(m, {
      color: m.color.clone(),
      emissive: m.emissive.clone(),
      emissiveIntensity: m.emissiveIntensity,
      map: m.map,
      roughness: m.roughness,
      metalness: m.metalness,
    });
  }

  let outlinesEnabled = true;

  function setStyle(style: InkStyleId): void {
    for (const m of allStandard) {
      const orig = saved.get(m)!;
      m.color.copy(orig.color);
      m.emissive.copy(orig.emissive);
      m.emissiveIntensity = orig.emissiveIntensity;
      m.map = orig.map;
      m.roughness = orig.roughness;
      m.metalness = orig.metalness;
    }

    if (style === 'moonlit') {
      lanternGlow.emissiveIntensity = 1.95;
      shojiWindow.emissive.setHex(0xd88634);
      shojiWindow.emissiveIntensity = 0.65;
      inkLine.color.setHex(0x141218);
      inkLine.opacity = 0.64;
      subtleInkLine.opacity = 0.32;
    } else if (style === 'mangaBW') {
      const lum = (hex: number) => {
        const c = new THREE.Color(hex);
        return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
      };
      for (const m of allStandard) {
        if (m === portalVoid || m === pipeIron) {
          m.color.setHex(0x28282c);
          m.map = null;
        } else if (
          m === vermilionRoof ||
          m === vermilionWall ||
          m === blueRoof ||
          m === greenRoof ||
          m === slateRoof
        ) {
          m.color.setHex(0x626268);
          m.map = null;
        } else if (m === lanternGlow || m === cloudMist) {
          m.color.setHex(0xf3f3f6);
          m.emissiveIntensity = 0.1;
          m.map = null;
        } else if (
          m === fireCrest ||
          m === gatePlaque ||
          m === gateDoorLeft ||
          m === gateDoorRight ||
          m === konohaBanner ||
          m === signIchiraku ||
          m === signDango ||
          m === signYakiniku ||
          m === signToolShop ||
          m === signFlowerShop ||
          m === signSento ||
          m === signIzakaya ||
          m === signBookstore ||
          m === signGeneralStore ||
          m === signMerchantArcade ||
          m === shojiWindow
        ) {
          m.color.setHex(0xdcdce0);
        } else {
          const g = Math.min(0.95, Math.max(0.28, lum(m.color.getHex()) * 0.92 + 0.08));
          m.color.setRGB(g, g, g);
          m.map = null;
        }
      }
      inkLine.color.setHex(0x111114);
      inkLine.opacity = 0.86;
      subtleInkLine.color.setHex(0x1f1f24);
      subtleInkLine.opacity = 0.52;
    } else {
      inkLine.color.setHex(0x221c18);
      inkLine.opacity = 0.54;
      subtleInkLine.color.setHex(0x2b241f);
      subtleInkLine.opacity = 0.24;
    }

    inkLine.visible = outlinesEnabled;
    subtleInkLine.visible = outlinesEnabled;
    for (const m of allStandard) m.needsUpdate = true;
  }

  return {
    textures,
    plasterWall,
    vermilionWall,
    orangeWall,
    vermilionRoof,
    blueRoof,
    greenRoof,
    slateRoof,
    hokageRock,
    stoneLight,
    stoneDark,
    cobbleStreet,
    woodTimber,
    pipeIron,
    shojiWindow,
    foliageBright,
    foliageDeep,
    blossomPink,
    riverWater,
    cloudMist,
    fireCrest,
    gatePlaque,
    gateDoorLeft,
    gateDoorRight,
    konohaBanner,
    signIchiraku,
    signDango,
    signYakiniku,
    signToolShop,
    signFlowerShop,
    signSento,
    signIzakaya,
    signBookstore,
    signGeneralStore,
    signMerchantArcade,
    lanternGlow,
    portalVoid,
    inkLine,
    subtleInkLine,
    setStyle,
    setOutlinesVisible(visible: boolean) {
      outlinesEnabled = visible;
      inkLine.visible = visible;
      subtleInkLine.visible = visible;
    },
    dispose() {
      for (const m of allStandard) m.dispose();
      inkLine.dispose();
      subtleInkLine.dispose();
      textures.dispose();
    },
  };
}
