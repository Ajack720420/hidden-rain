import * as THREE from 'three';
import { InkStyleId } from './narutoKitSpecs';
import { createSunaTextureBundle, SunaTextureBundle } from './sunaTextures';

export interface SunaMaterialPalette {
  textures: SunaTextureBundle;
  adobeDome: THREE.MeshStandardMaterial;
  adobeLight: THREE.MeshStandardMaterial;
  adobeDark: THREE.MeshStandardMaterial;
  sandstoneMesa: THREE.MeshStandardMaterial;
  sandPlaza: THREE.MeshStandardMaterial;
  duneSand: THREE.MeshStandardMaterial;
  emeraldAccent: THREE.MeshStandardMaterial;
  saffronCloth: THREE.MeshStandardMaterial;
  crimsonCloth: THREE.MeshStandardMaterial;
  tealCloth: THREE.MeshStandardMaterial;
  awningStripe: THREE.MeshStandardMaterial;
  desertWindow: THREE.MeshStandardMaterial;
  portholeBand: THREE.MeshStandardMaterial;
  ironDark: THREE.MeshStandardMaterial;
  brassGold: THREE.MeshStandardMaterial;
  cedarWood: THREE.MeshStandardMaterial;
  palmGreen: THREE.MeshStandardMaterial;
  oasisWater: THREE.MeshStandardMaterial;
  sandMist: THREE.MeshStandardMaterial;
  windCrest: THREE.MeshStandardMaterial;
  hospitalCrest: THREE.MeshStandardMaterial;
  sunaBanner: THREE.MeshStandardMaterial;
  signPuppet: THREE.MeshStandardMaterial;
  signSouk: THREE.MeshStandardMaterial;
  signInn: THREE.MeshStandardMaterial;
  signApothecary: THREE.MeshStandardMaterial;
  signDiner: THREE.MeshStandardMaterial;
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

export function createSunaMaterialPalette(maxAnisotropy = 4): SunaMaterialPalette {
  const textures = createSunaTextureBundle(maxAnisotropy);

  const adobeDome = new THREE.MeshStandardMaterial({
    color: 0xe6c396,
    map: textures.adobePlasterColor,
    bumpMap: textures.adobePlasterBump,
    bumpScale: 0.13,
    roughness: 0.87,
    metalness: 0.03,
  });

  const adobeLight = new THREE.MeshStandardMaterial({
    color: 0xdcb786,
    bumpMap: textures.adobePlasterBump,
    bumpScale: 0.08,
    roughness: 0.84,
    metalness: 0.03,
  });

  const adobeDark = new THREE.MeshStandardMaterial({
    color: 0x8a5b35,
    bumpMap: textures.adobePlasterBump,
    bumpScale: 0.1,
    roughness: 0.9,
    metalness: 0.05,
  });

  const sandstoneMesa = new THREE.MeshStandardMaterial({
    color: 0xe6c4a0,
    map: textures.sandstoneMesaColor,
    bumpMap: textures.sandstoneMesaBump,
    bumpScale: 0.2,
    roughness: 0.93,
    metalness: 0.02,
  });

  const sandPlaza = new THREE.MeshStandardMaterial({
    color: 0xe8cca4,
    map: textures.sandPlazaColor,
    bumpMap: textures.sandPlazaBump,
    bumpScale: 0.07,
    roughness: 0.9,
    metalness: 0.02,
  });

  const duneSand = new THREE.MeshStandardMaterial({
    color: 0xdab47c,
    bumpMap: textures.sandPlazaBump,
    bumpScale: 0.04,
    roughness: 0.92,
    metalness: 0.01,
  });

  const emeraldAccent = new THREE.MeshStandardMaterial({
    color: 0x2a7667,
    roughness: 0.56,
    metalness: 0.12,
  });

  const saffronCloth = new THREE.MeshStandardMaterial({
    color: 0xd9922e,
    roughness: 0.85,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const crimsonCloth = new THREE.MeshStandardMaterial({
    color: 0xb2442c,
    roughness: 0.85,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const tealCloth = new THREE.MeshStandardMaterial({
    color: 0x5c968e,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const awningStripe = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.awningStripeColor,
    roughness: 0.84,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const desertWindow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.desertWindowColor,
    roughness: 0.5,
    metalness: 0.14,
    emissive: new THREE.Color(0x523112),
    emissiveIntensity: 0.24,
  });

  const portholeBand = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.portholeBandColor,
    bumpMap: textures.adobePlasterBump,
    bumpScale: 0.08,
    roughness: 0.78,
    metalness: 0.05,
    emissive: new THREE.Color(0x3a2410),
    emissiveIntensity: 0.14,
  });

  const ironDark = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    roughness: 0.42,
    metalness: 0.65,
  });

  const brassGold = new THREE.MeshStandardMaterial({
    color: 0xc99c46,
    roughness: 0.34,
    metalness: 0.72,
  });

  const cedarWood = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.cedarWoodColor,
    roughness: 0.84,
    metalness: 0.04,
  });

  const palmGreen = new THREE.MeshStandardMaterial({
    color: 0x4f7842,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const oasisWater = new THREE.MeshStandardMaterial({
    color: 0x2f9994,
    roughness: 0.18,
    metalness: 0.16,
    emissive: new THREE.Color(0x134a48),
    emissiveIntensity: 0.22,
  });

  const sandMist = new THREE.MeshStandardMaterial({
    color: 0xe8cc9c,
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const windCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.windCrestColor,
    roughness: 0.46,
    metalness: 0.1,
  });

  const hospitalCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.hospitalCrestColor,
    roughness: 0.44,
    metalness: 0.08,
  });

  const sunaBanner = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.sunaBannerColor,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const signPuppet = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signPuppetColor,
    roughness: 0.54,
    metalness: 0.08,
  });

  const signSouk = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signSoukColor,
    roughness: 0.56,
    metalness: 0.06,
  });

  const signInn = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signInnColor,
    roughness: 0.54,
    metalness: 0.08,
  });

  const signApothecary = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signApothecaryColor,
    roughness: 0.54,
    metalness: 0.08,
  });

  const signDiner = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.signDinerColor,
    roughness: 0.54,
    metalness: 0.08,
  });

  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe8b4,
    emissive: new THREE.Color(0xffaa38),
    emissiveIntensity: 1.15,
    roughness: 0.26,
    metalness: 0.0,
  });

  const portalVoid = new THREE.MeshStandardMaterial({
    color: 0x221812,
    roughness: 0.96,
    metalness: 0.0,
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x3b2618,
    transparent: true,
    opacity: 0.44,
  });

  const subtleInkLine = new THREE.LineBasicMaterial({
    color: 0x4c3322,
    transparent: true,
    opacity: 0.22,
  });

  const allStandard: THREE.MeshStandardMaterial[] = [
    adobeDome,
    adobeLight,
    adobeDark,
    sandstoneMesa,
    sandPlaza,
    duneSand,
    emeraldAccent,
    saffronCloth,
    crimsonCloth,
    tealCloth,
    awningStripe,
    desertWindow,
    portholeBand,
    ironDark,
    brassGold,
    cedarWood,
    palmGreen,
    oasisWater,
    sandMist,
    windCrest,
    hospitalCrest,
    sunaBanner,
    signPuppet,
    signSouk,
    signInn,
    signApothecary,
    signDiner,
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
      lanternGlow.emissiveIntensity = 2.05;
      desertWindow.emissive.setHex(0xe89232);
      desertWindow.emissiveIntensity = 0.72;
      portholeBand.emissive.setHex(0xcf7c28);
      portholeBand.emissiveIntensity = 0.45;
      oasisWater.emissiveIntensity = 0.42;
      inkLine.color.setHex(0x18131a);
      inkLine.opacity = 0.66;
      subtleInkLine.opacity = 0.38;
    } else if (style === 'mangaBW') {
      const lum = (hex: number) => {
        const c = new THREE.Color(hex);
        return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
      };
      for (const m of allStandard) {
        if (m === portalVoid || m === ironDark) {
          m.color.setHex(0x28282c);
          m.map = null;
        } else if (m === emeraldAccent || m === crimsonCloth || m === tealCloth) {
          m.color.setHex(0x5c5c62);
          m.map = null;
        } else if (m === lanternGlow || m === sandMist) {
          m.color.setHex(0xf4f4f6);
          m.emissiveIntensity = 0.1;
          m.map = null;
        } else if (
          m === windCrest ||
          m === hospitalCrest ||
          m === sunaBanner ||
          m === signPuppet ||
          m === signSouk ||
          m === signInn ||
          m === signApothecary ||
          m === signDiner ||
          m === desertWindow ||
          m === portholeBand ||
          m === awningStripe
        ) {
          m.color.setHex(0xdcdce0);
        } else {
          const g = Math.min(0.95, Math.max(0.32, lum(m.color.getHex()) * 0.92 + 0.08));
          m.color.setRGB(g, g, g);
          m.map = null;
        }
      }
      inkLine.color.setHex(0x111114);
      inkLine.opacity = 0.88;
      subtleInkLine.color.setHex(0x1f1f24);
      subtleInkLine.opacity = 0.58;
    } else {
      inkLine.color.setHex(0x3b2618);
      inkLine.opacity = 0.44;
      subtleInkLine.color.setHex(0x4c3322);
      subtleInkLine.opacity = 0.22;
    }

    inkLine.visible = outlinesEnabled;
    subtleInkLine.visible = outlinesEnabled;
    for (const m of allStandard) m.needsUpdate = true;
  }

  return {
    textures,
    adobeDome,
    adobeLight,
    adobeDark,
    sandstoneMesa,
    sandPlaza,
    duneSand,
    emeraldAccent,
    saffronCloth,
    crimsonCloth,
    tealCloth,
    awningStripe,
    desertWindow,
    portholeBand,
    ironDark,
    brassGold,
    cedarWood,
    palmGreen,
    oasisWater,
    sandMist,
    windCrest,
    hospitalCrest,
    sunaBanner,
    signPuppet,
    signSouk,
    signInn,
    signApothecary,
    signDiner,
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
