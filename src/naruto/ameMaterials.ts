import * as THREE from 'three';
import { InkStyleId } from './narutoKitSpecs';
import { AmeTextureBundle, createAmeTextureBundle } from './ameTextures';

export interface AmeMaterialPalette {
  textures: AmeTextureBundle;
  slateConcrete: THREE.MeshStandardMaterial;
  slateLight: THREE.MeshStandardMaterial;
  slateDark: THREE.MeshStandardMaterial;
  rivetedSteel: THREE.MeshStandardMaterial;
  steelTrim: THREE.MeshStandardMaterial;
  pipeMetal: THREE.MeshStandardMaterial;
  pipeVerdigris: THREE.MeshStandardMaterial;
  pipeCopperRust: THREE.MeshStandardMaterial;
  corrugatedZinc: THREE.MeshStandardMaterial;
  corrugatedDark: THREE.MeshStandardMaterial;
  rustCorrugated: THREE.MeshStandardMaterial;
  wetCobble: THREE.MeshStandardMaterial;
  steelGrate: THREE.MeshStandardMaterial;
  windowSlit: THREE.MeshStandardMaterial;
  warmWindowGlow: THREE.MeshStandardMaterial;
  portalVoid: THREE.MeshStandardMaterial;
  canalWater: THREE.MeshStandardMaterial;
  akatsukiCrimson: THREE.MeshStandardMaterial;
  gargoyleBronze: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  crimsonBeacon: THREE.MeshStandardMaterial;
  cyanBeacon: THREE.MeshStandardMaterial;
  origamiPaper: THREE.MeshStandardMaterial;
  stasisGlass: THREE.MeshStandardMaterial;
  steamWhite: THREE.MeshStandardMaterial;
  rainCrest: THREE.MeshStandardMaterial;
  rainBanner: THREE.MeshStandardMaterial;
  kanjiPlaque: THREE.MeshStandardMaterial;
  signRamen: THREE.MeshStandardMaterial;
  signIzakaya: THREE.MeshStandardMaterial;
  signArmory: THREE.MeshStandardMaterial;
  signTea: THREE.MeshStandardMaterial;
  signArchive: THREE.MeshStandardMaterial;
  signSmithy: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  inkLineSubtle: THREE.LineBasicMaterial;
  setStyle: (style: InkStyleId) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

const STYLE_OVERRIDES: Record<
  InkStyleId,
  {
    slateConcrete: number;
    slateLight: number;
    slateDark: number;
    rivetedSteel: number;
    pipeMetal: number;
    corrugatedZinc: number;
    wetCobble: number;
    steamWhite: number;
    ink: number;
    inkOpacity: number;
    useTextures: boolean;
  }
> = {
  colorSpread: {
    slateConcrete: 0x7a8592,
    slateLight: 0x566473,
    slateDark: 0x242c37,
    rivetedSteel: 0x6f7d8c,
    pipeMetal: 0x526270,
    corrugatedZinc: 0x6d7c8a,
    wetCobble: 0x6a7582,
    steamWhite: 0xd4dfe8,
    ink: 0x0b0f16,
    inkOpacity: 0.62,
    useTextures: true,
  },
  moonlit: {
    slateConcrete: 0x728399,
    slateLight: 0x4b5b6e,
    slateDark: 0x1d2530,
    rivetedSteel: 0x64758a,
    pipeMetal: 0x455464,
    corrugatedZinc: 0x627386,
    wetCobble: 0x5c6b7c,
    steamWhite: 0x9eb0cc,
    ink: 0x06080d,
    inkOpacity: 0.78,
    useTextures: true,
  },
  mangaBW: {
    slateConcrete: 0xd7dade,
    slateLight: 0xebedf0,
    slateDark: 0x656970,
    rivetedSteel: 0x8c9096,
    pipeMetal: 0x74787f,
    corrugatedZinc: 0xa6aab0,
    wetCobble: 0xb8bcc2,
    steamWhite: 0xffffff,
    ink: 0x0b0c0e,
    inkOpacity: 0.94,
    useTextures: false,
  },
};

export function createAmeMaterialPalette(maxAniso = 4): AmeMaterialPalette {
  const textures = createAmeTextureBundle(maxAniso);

  const slateConcrete = new THREE.MeshStandardMaterial({
    color: 0x7c8691,
    map: textures.slateConcreteColor,
    bumpMap: textures.slateConcreteBump,
    bumpScale: 0.068,
    roughnessMap: textures.slateConcreteBump,
    roughness: 0.76,
    metalness: 0.14,
  });

  const slateLight = new THREE.MeshStandardMaterial({
    color: 0x596776,
    map: textures.slateConcreteColor,
    bumpMap: textures.slateConcreteBump,
    bumpScale: 0.048,
    roughnessMap: textures.slateConcreteBump,
    roughness: 0.66,
    metalness: 0.22,
  });

  const slateDark = new THREE.MeshStandardMaterial({
    color: 0x252d38,
    map: textures.slateConcreteColor,
    bumpMap: textures.slateConcreteBump,
    bumpScale: 0.056,
    roughnessMap: textures.slateConcreteBump,
    roughness: 0.6,
    metalness: 0.28,
  });

  const rivetedSteel = new THREE.MeshStandardMaterial({
    color: 0x6f7e8c,
    map: textures.rivetedSteelColor,
    bumpMap: textures.rivetedSteelBump,
    bumpScale: 0.068,
    roughnessMap: textures.rivetedSteelBump,
    roughness: 0.44,
    metalness: 0.46,
  });

  const steelTrim = new THREE.MeshStandardMaterial({
    color: 0x4b5968,
    map: textures.pipePatinaColor,
    bumpMap: textures.pipePatinaBump,
    bumpScale: 0.042,
    roughnessMap: textures.pipePatinaBump,
    roughness: 0.38,
    metalness: 0.56,
  });

  const pipeMetal = new THREE.MeshStandardMaterial({
    color: 0x556573,
    map: textures.pipePatinaColor,
    bumpMap: textures.pipePatinaBump,
    bumpScale: 0.048,
    roughnessMap: textures.pipePatinaBump,
    roughness: 0.4,
    metalness: 0.52,
  });

  // Iconic weathered pale sage-verdigris vertical tower pipes matching Naruto Shippuden Amegakure rooftops (Ref 1 & Ref 3)
  const pipeVerdigris = new THREE.MeshStandardMaterial({
    color: 0x6b8781,
    map: textures.pipePatinaColor,
    bumpMap: textures.pipePatinaBump,
    bumpScale: 0.05,
    roughnessMap: textures.pipePatinaBump,
    roughness: 0.46,
    metalness: 0.4,
  });

  const pipeCopperRust = new THREE.MeshStandardMaterial({
    color: 0x82554b,
    map: textures.pipePatinaColor,
    bumpMap: textures.pipePatinaBump,
    bumpScale: 0.05,
    roughnessMap: textures.pipePatinaBump,
    roughness: 0.5,
    metalness: 0.36,
  });

  const corrugatedZinc = new THREE.MeshStandardMaterial({
    color: 0x6e7d8c,
    map: textures.corrugatedZincColor,
    bumpMap: textures.corrugatedZincBump,
    bumpScale: 0.058,
    roughnessMap: textures.corrugatedZincBump,
    roughness: 0.46,
    metalness: 0.42,
  });

  const corrugatedDark = new THREE.MeshStandardMaterial({
    color: 0x2e3845,
    bumpMap: textures.corrugatedZincBump,
    bumpScale: 0.052,
    roughnessMap: textures.corrugatedZincBump,
    roughness: 0.48,
    metalness: 0.46,
  });

  // Weathered rust-red corrugated iron for residential awnings & pitched industrial roofs
  const rustCorrugated = new THREE.MeshStandardMaterial({
    color: 0x864941,
    map: textures.corrugatedZincColor,
    bumpMap: textures.corrugatedZincBump,
    bumpScale: 0.058,
    roughnessMap: textures.corrugatedZincBump,
    roughness: 0.56,
    metalness: 0.28,
  });

  const wetCobble = new THREE.MeshStandardMaterial({
    color: 0x778390,
    map: textures.wetCobbleColor,
    bumpMap: textures.wetCobbleBump,
    bumpScale: 0.048,
    roughnessMap: textures.wetCobbleBump,
    roughness: 0.24,
    metalness: 0.2,
  });

  const steelGrate = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.darkSteelGrateColor,
    roughness: 0.42,
    metalness: 0.6,
  });

  const windowSlit = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.windowSlitColor,
    emissive: 0x6b502b,
    emissiveMap: textures.windowSlitColor,
    emissiveIntensity: 0.26,
    roughness: 0.34,
    metalness: 0.24,
  });

  // Soft warm tungsten-amber lit apartment window glass (non-neon!)
  const warmWindowGlow = new THREE.MeshStandardMaterial({
    color: 0xf6cc72,
    emissive: 0xe29230,
    emissiveIntensity: 0.6,
    roughness: 0.26,
    metalness: 0.08,
  });

  const portalVoid = new THREE.MeshStandardMaterial({
    color: 0x090e14,
    roughness: 0.96,
    metalness: 0.04,
  });

  const canalWater = new THREE.MeshStandardMaterial({
    color: 0x193140,
    roughness: 0.08,
    metalness: 0.42,
  });

  const akatsukiCrimson = new THREE.MeshStandardMaterial({
    color: 0x7a2330,
    roughness: 0.56,
    metalness: 0.16,
  });

  const gargoyleBronze = new THREE.MeshStandardMaterial({
    color: 0x725b78,
    map: textures.slateConcreteColor,
    bumpMap: textures.slateConcreteBump,
    bumpScale: 0.042,
    roughness: 0.64,
    metalness: 0.2,
  });

  const amberGlow = new THREE.MeshStandardMaterial({
    color: 0xffd27a,
    emissive: 0xffa634,
    emissiveIntensity: 0.85,
    roughness: 0.26,
    metalness: 0.06,
  });

  const crimsonBeacon = new THREE.MeshStandardMaterial({
    color: 0xff5a48,
    emissive: 0xef3624,
    emissiveIntensity: 1.05,
    roughness: 0.24,
    metalness: 0.08,
  });

  const cyanBeacon = new THREE.MeshStandardMaterial({
    color: 0x72d8e8,
    emissive: 0x32aac4,
    emissiveIntensity: 0.82,
    roughness: 0.24,
    metalness: 0.08,
  });

  const origamiPaper = new THREE.MeshStandardMaterial({
    color: 0xeaf0f6,
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const stasisGlass = new THREE.MeshStandardMaterial({
    color: 0x74dce8,
    emissive: 0x2692aa,
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: 0.78,
  });

  const steamWhite = new THREE.MeshStandardMaterial({
    color: 0xdce7f0,
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });

  const rainCrest = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.rainCrestColor,
    roughness: 0.36,
    metalness: 0.34,
  });

  const rainBanner = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.rainBannerColor,
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const kanjiPlaque = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.kanjiPlaqueColor,
    roughness: 0.62,
    metalness: 0.24,
  });

  const makeSignMat = (map: THREE.Texture, emissiveHex: number) =>
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map,
      emissive: emissiveHex,
      emissiveMap: map,
      emissiveIntensity: 0.62,
      roughness: 0.32,
      metalness: 0.12,
    });

  const signRamen = makeSignMat(textures.neonRamenColor, 0xe8442e);
  const signIzakaya = makeSignMat(textures.neonIzakayaColor, 0xe03e28);
  const signArmory = makeSignMat(textures.neonArmoryColor, 0xd43042);
  const signTea = makeSignMat(textures.neonTeaColor, 0x3b8f70);
  const signArchive = makeSignMat(textures.neonArchiveColor, 0x4e96b8);
  const signSmithy = makeSignMat(textures.neonSmithyColor, 0xe07828);

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x0f151c,
    transparent: true,
    opacity: 0.62,
  });

  const inkLineSubtle = new THREE.LineBasicMaterial({
    color: 0x1b242e,
    transparent: true,
    opacity: 0.28,
  });

  const allStandard = [
    slateConcrete,
    slateLight,
    slateDark,
    rivetedSteel,
    steelTrim,
    pipeMetal,
    pipeVerdigris,
    pipeCopperRust,
    corrugatedZinc,
    corrugatedDark,
    rustCorrugated,
    wetCobble,
    steelGrate,
    windowSlit,
    warmWindowGlow,
    portalVoid,
    canalWater,
    akatsukiCrimson,
    gargoyleBronze,
    amberGlow,
    crimsonBeacon,
    cyanBeacon,
    origamiPaper,
    stasisGlass,
    steamWhite,
    rainCrest,
    rainBanner,
    kanjiPlaque,
    signRamen,
    signIzakaya,
    signArmory,
    signTea,
    signArchive,
    signSmithy,
  ];

  const setStyle = (style: InkStyleId) => {
    const o = STYLE_OVERRIDES[style];
    slateConcrete.color.setHex(o.slateConcrete);
    slateLight.color.setHex(o.slateLight);
    slateDark.color.setHex(o.slateDark);
    rivetedSteel.color.setHex(o.rivetedSteel);
    pipeMetal.color.setHex(o.pipeMetal);
    pipeVerdigris.color.setHex(
      style === 'moonlit' ? 0x485e5f : style === 'mangaBW' ? 0x8d9298 : 0x66827c,
    );
    corrugatedZinc.color.setHex(o.corrugatedZinc);
    rustCorrugated.color.setHex(
      style === 'moonlit' ? 0x5c3230 : style === 'mangaBW' ? 0x7b7f85 : 0x864941,
    );
    wetCobble.color.setHex(o.wetCobble);
    steamWhite.color.setHex(o.steamWhite);

    slateConcrete.map = o.useTextures ? textures.slateConcreteColor : null;
    slateLight.map = o.useTextures ? textures.slateConcreteColor : null;
    slateDark.map = o.useTextures ? textures.slateConcreteColor : null;
    rivetedSteel.map = o.useTextures ? textures.rivetedSteelColor : null;
    steelTrim.map = o.useTextures ? textures.pipePatinaColor : null;
    pipeMetal.map = o.useTextures ? textures.pipePatinaColor : null;
    pipeVerdigris.map = o.useTextures ? textures.pipePatinaColor : null;
    pipeCopperRust.map = o.useTextures ? textures.pipePatinaColor : null;
    corrugatedZinc.map = o.useTextures ? textures.corrugatedZincColor : null;
    rustCorrugated.map = o.useTextures ? textures.corrugatedZincColor : null;
    wetCobble.map = o.useTextures ? textures.wetCobbleColor : null;
    steelGrate.map = o.useTextures ? textures.darkSteelGrateColor : null;
    rainBanner.map = o.useTextures ? textures.rainBannerColor : null;
    kanjiPlaque.map = o.useTextures ? textures.kanjiPlaqueColor : null;

    const beaconMult = style === 'moonlit' ? 1.8 : style === 'mangaBW' ? 0.1 : 1.0;
    amberGlow.emissiveIntensity = 0.92 * beaconMult;
    warmWindowGlow.emissiveIntensity =
      style === 'moonlit' ? 0.95 : style === 'mangaBW' ? 0.08 : 0.52;
    windowSlit.emissiveIntensity =
      style === 'moonlit' ? 0.55 : style === 'mangaBW' ? 0.04 : 0.26;
    crimsonBeacon.emissiveIntensity = 1.05 * beaconMult;
    cyanBeacon.emissiveIntensity = 0.9 * beaconMult;
    stasisGlass.emissiveIntensity = 0.72 * beaconMult;
    gargoyleBronze.map = o.useTextures ? textures.slateConcreteColor : null;
    gargoyleBronze.color.setHex(
      style === 'moonlit' ? 0x524468 : style === 'mangaBW' ? 0xb4b8be : 0x725b78,
    );

    for (const s of [signRamen, signIzakaya, signArmory, signTea, signArchive, signSmithy]) {
      s.emissiveIntensity = style === 'moonlit' ? 1.35 : style === 'mangaBW' ? 0.06 : 0.65;
    }

    inkLine.color.setHex(o.ink);
    inkLine.opacity = o.inkOpacity;
    inkLineSubtle.color.setHex(o.ink);
    inkLineSubtle.opacity = o.inkOpacity * 0.45;

    for (const m of allStandard) m.needsUpdate = true;
    inkLine.needsUpdate = true;
    inkLineSubtle.needsUpdate = true;
  };

  const setOutlinesVisible = (visible: boolean) => {
    inkLine.visible = visible;
    inkLineSubtle.visible = visible;
  };

  const dispose = () => {
    textures.dispose();
    for (const m of allStandard) m.dispose();
    inkLine.dispose();
    inkLineSubtle.dispose();
  };

  return {
    textures,
    slateConcrete,
    slateLight,
    slateDark,
    rivetedSteel,
    steelTrim,
    pipeMetal,
    pipeVerdigris,
    pipeCopperRust,
    corrugatedZinc,
    corrugatedDark,
    rustCorrugated,
    wetCobble,
    steelGrate,
    windowSlit,
    warmWindowGlow,
    portalVoid,
    canalWater,
    akatsukiCrimson,
    gargoyleBronze,
    amberGlow,
    crimsonBeacon,
    cyanBeacon,
    origamiPaper,
    stasisGlass,
    steamWhite,
    rainCrest,
    rainBanner,
    kanjiPlaque,
    signRamen,
    signIzakaya,
    signArmory,
    signTea,
    signArchive,
    signSmithy,
    inkLine,
    inkLineSubtle,
    setStyle,
    setOutlinesVisible,
    dispose,
  };
}
