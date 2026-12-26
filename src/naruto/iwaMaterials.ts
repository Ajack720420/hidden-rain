import * as THREE from 'three';
import { InkStyleId } from './narutoKitSpecs';
import { createIwaTextureBundle, IwaTextureBundle } from './iwaTextures';

export interface IwaMaterialPalette {
  textures: IwaTextureBundle;
  strataStone: THREE.MeshStandardMaterial;
  beehiveStone: THREE.MeshStandardMaterial;
  stoneLight: THREE.MeshStandardMaterial;
  stoneDark: THREE.MeshStandardMaterial;
  canyonCrag: THREE.MeshStandardMaterial;
  cobblePlaza: THREE.MeshStandardMaterial;
  terracottaRoof: THREE.MeshStandardMaterial;
  crimsonTrim: THREE.MeshStandardMaterial;
  slitWindow: THREE.MeshStandardMaterial;
  ironDark: THREE.MeshStandardMaterial;
  woodTimber: THREE.MeshStandardMaterial;
  shrubGreen: THREE.MeshStandardMaterial;
  shrubDark: THREE.MeshStandardMaterial;
  waterfall: THREE.MeshStandardMaterial;
  mistHaze: THREE.MeshStandardMaterial;
  earthCrest: THREE.MeshStandardMaterial;
  iwaBanner: THREE.MeshStandardMaterial;
  signKiln: THREE.MeshStandardMaterial;
  signBazaar: THREE.MeshStandardMaterial;
  signInn: THREE.MeshStandardMaterial;
  signGuild: THREE.MeshStandardMaterial;
  signNoodle: THREE.MeshStandardMaterial;
  signForge: THREE.MeshStandardMaterial;
  signApothecary: THREE.MeshStandardMaterial;
  signScroll: THREE.MeshStandardMaterial;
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

export function createIwaMaterialPalette(maxAnisotropy = 4): IwaMaterialPalette {
  const textures = createIwaTextureBundle(maxAnisotropy);

  const strataStone = new THREE.MeshStandardMaterial({
    color: 0xdcd6cd,
    map: textures.strataRockColor,
    bumpMap: textures.strataRockBump,
    bumpScale: 0.12,
    roughness: 0.86,
    metalness: 0.05,
  });

  const beehiveStone = new THREE.MeshStandardMaterial({
    color: 0xe2dcd3,
    map: textures.beehiveStoneColor,
    bumpMap: textures.beehiveStoneBump,
    bumpScale: 0.15,
    roughness: 0.83,
    metalness: 0.05,
  });

  const stoneLight = new THREE.MeshStandardMaterial({
    color: 0xa8a095,
    bumpMap: textures.strataRockBump,
    bumpScale: 0.07,
    roughness: 0.82,
    metalness: 0.05,
  });

  const stoneDark = new THREE.MeshStandardMaterial({
    color: 0x544d47,
    bumpMap: textures.strataRockBump,
    bumpScale: 0.09,
    roughness: 0.88,
    metalness: 0.08,
  });

  const canyonCrag = new THREE.MeshStandardMaterial({
    color: 0xd2c9c0,
    map: textures.canyonCragColor,
    bumpMap: textures.canyonCragBump,
    bumpScale: 0.18,
    roughness: 0.92,
    metalness: 0.03,
  });

  const cobblePlaza = new THREE.MeshStandardMaterial({
    color: 0xd8d0c6,
    map: textures.cobblePlazaColor,
    bumpMap: textures.cobblePlazaBump,
    bumpScale: 0.09,
    roughness: 0.86,
    metalness: 0.04,
  });

  const terracottaRoof = new THREE.MeshStandardMaterial({
    color: 0xdec8be,
    map: textures.terracottaRoofColor,
    bumpMap: textures.terracottaRoofBump,
    bumpScale: 0.11,
    roughness: 0.7,
    metalness: 0.1,
  });

  const crimsonTrim = new THREE.MeshStandardMaterial({
    color: 0x8e3024,
    roughness: 0.62,
    metalness: 0.14,
  });

  const slitWindow = new THREE.MeshStandardMaterial({
    color: 0xeee9e2,
    map: textures.slitWindowColor,
    roughness: 0.52,
    metalness: 0.18,
    emissive: new THREE.Color(0x422a12),
    emissiveIntensity: 0.28,
  });

  const ironDark = new THREE.MeshStandardMaterial({
    color: 0x353235,
    roughness: 0.4,
    metalness: 0.66,
  });

  const woodTimber = new THREE.MeshStandardMaterial({
    color: 0xd8c7b4,
    map: textures.timberPlankColor,
    roughness: 0.84,
    metalness: 0.04,
  });

  const shrubGreen = new THREE.MeshStandardMaterial({
    color: 0x4b6940,
    roughness: 0.92,
    metalness: 0.0,
  });

  const shrubDark = new THREE.MeshStandardMaterial({
    color: 0x334a2c,
    roughness: 0.94,
    metalness: 0.0,
  });

  const waterfall = new THREE.MeshStandardMaterial({
    color: 0xeef9ff,
    map: textures.waterfallColor,
    roughness: 0.18,
    metalness: 0.1,
    emissive: new THREE.Color(0x5295b2),
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  const mistHaze = new THREE.MeshStandardMaterial({
    color: 0xdce4ea,
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });

  const earthCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.earthCrestColor,
    roughness: 0.48,
    metalness: 0.08,
  });

  const iwaBanner = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.iwaBannerColor,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const signKiln = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signKilnColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signBazaar = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signBazaarColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signInn = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signInnColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signGuild = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signGuildColor,
    roughness: 0.54,
    metalness: 0.1,
  });

  const signNoodle = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signNoodleColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signForge = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signForgeColor,
    roughness: 0.52,
    metalness: 0.14,
  });

  const signApothecary = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signApothecaryColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const signScroll = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signScrollColor,
    roughness: 0.56,
    metalness: 0.08,
  });

  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4ad,
    emissive: new THREE.Color(0xffb547),
    emissiveIntensity: 1.08,
    roughness: 0.28,
    metalness: 0.0,
  });

  const portalVoid = new THREE.MeshStandardMaterial({
    color: 0x1b191b,
    roughness: 0.96,
    metalness: 0.0,
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x241f1c,
    transparent: true,
    opacity: 0.54,
  });

  const subtleInkLine = new THREE.LineBasicMaterial({
    color: 0x2e2824,
    transparent: true,
    opacity: 0.24,
  });

  const allStandard: THREE.MeshStandardMaterial[] = [
    strataStone,
    beehiveStone,
    stoneLight,
    stoneDark,
    canyonCrag,
    cobblePlaza,
    terracottaRoof,
    crimsonTrim,
    slitWindow,
    ironDark,
    woodTimber,
    shrubGreen,
    shrubDark,
    waterfall,
    mistHaze,
    earthCrest,
    iwaBanner,
    signKiln,
    signBazaar,
    signInn,
    signGuild,
    signNoodle,
    signForge,
    signApothecary,
    signScroll,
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
      slitWindow.emissive.setHex(0xd48436);
      slitWindow.emissiveIntensity = 0.62;
      waterfall.emissiveIntensity = 0.45;
      inkLine.color.setHex(0x141218);
      inkLine.opacity = 0.64;
      subtleInkLine.opacity = 0.32;
    } else if (style === 'mangaBW') {
      const lum = (hex: number) => {
        const c = new THREE.Color(hex);
        return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
      };
      for (const m of allStandard) {
        if (m === portalVoid || m === ironDark) {
          m.color.setHex(0x28282c);
          m.map = null;
        } else if (m === terracottaRoof || m === crimsonTrim) {
          m.color.setHex(0x64646a);
          m.map = null;
        } else if (m === lanternGlow || m === mistHaze || m === waterfall) {
          m.color.setHex(0xf3f3f6);
          m.emissiveIntensity = 0.1;
          m.map = null;
        } else if (
          m === earthCrest ||
          m === iwaBanner ||
          m === signKiln ||
          m === signBazaar ||
          m === signInn ||
          m === signGuild ||
          m === signNoodle ||
          m === signForge ||
          m === signApothecary ||
          m === signScroll ||
          m === slitWindow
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
      inkLine.color.setHex(0x241f1c);
      inkLine.opacity = 0.54;
      subtleInkLine.color.setHex(0x2e2824);
      subtleInkLine.opacity = 0.24;
    }

    inkLine.visible = outlinesEnabled;
    subtleInkLine.visible = outlinesEnabled;
    for (const m of allStandard) m.needsUpdate = true;
  }

  return {
    textures,
    strataStone,
    beehiveStone,
    stoneLight,
    stoneDark,
    canyonCrag,
    cobblePlaza,
    terracottaRoof,
    crimsonTrim,
    slitWindow,
    ironDark,
    woodTimber,
    shrubGreen,
    shrubDark,
    waterfall,
    mistHaze,
    earthCrest,
    iwaBanner,
    signKiln,
    signBazaar,
    signInn,
    signGuild,
    signNoodle,
    signForge,
    signApothecary,
    signScroll,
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
