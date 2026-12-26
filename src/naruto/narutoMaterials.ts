import * as THREE from 'three';
import { InkStyleId } from './narutoSpecs';
import { NarutoTextureBundle } from './narutoTextures';

export interface NarutoInkUniforms {
  uCelStrength: { value: number };
  uHatchStrength: { value: number };
  uMonochrome: { value: number };
  uInkColor: { value: THREE.Color };
}

export interface NarutoMaterialPalette {
  // Hidden Cloud (Kumogakure) primary palette
  kumoBlueHull: THREE.MeshStandardMaterial;
  kumoBlueDark: THREE.MeshStandardMaterial;
  kumoGoldTrim: THREE.MeshStandardMaterial;
  kumoGoldWindow: THREE.MeshStandardMaterial;
  kumoCobaltPlaque: THREE.MeshStandardMaterial;
  kumoRaikageKanji: THREE.MeshStandardMaterial;
  kumoOliveHull: THREE.MeshStandardMaterial;
  kumoOliveDark: THREE.MeshStandardMaterial;
  kumoBoardwalk: THREE.MeshStandardMaterial;
  kumoRockCrag: THREE.MeshStandardMaterial;
  kumoRockDark: THREE.MeshStandardMaterial;
  kumoOchreWall: THREE.MeshStandardMaterial;
  kumoSteelFrame: THREE.MeshStandardMaterial;
  kumoBannerWhite: THREE.MeshStandardMaterial;
  kumoBarracksRoof: THREE.MeshStandardMaterial;
  kumoCanvasTent: THREE.MeshStandardMaterial;
  kumoWoodCrate: THREE.MeshStandardMaterial;
  kumoPineFoliage: THREE.MeshStandardMaterial;
  kumoPineHighlight: THREE.MeshStandardMaterial;
  kumoCloudWhite: THREE.MeshStandardMaterial;
  kumoCloudShadow: THREE.MeshStandardMaterial;
  kumoGlassPane: THREE.MeshStandardMaterial;
  kumoCanyonGround: THREE.MeshStandardMaterial;
  kumoAlpineWater: THREE.MeshStandardMaterial;
  kumoGlowBeacon: THREE.MeshStandardMaterial;
  // Raikage Office Interior signature materials
  kumoOfficeCarpet: THREE.MeshStandardMaterial;
  kumoOfficeWalkway: THREE.MeshStandardMaterial;
  kumoSofaRed: THREE.MeshStandardMaterial;
  kumoConcreteTable: THREE.MeshStandardMaterial;
  kumoGymMat: THREE.MeshStandardMaterial;
  kumoIronWeight: THREE.MeshStandardMaterial;
  kumoPunchBagLeather: THREE.MeshStandardMaterial;
  // Leaf / Sand / Mist starter village materials
  leafCrimson: THREE.MeshStandardMaterial;
  leafStucco: THREE.MeshStandardMaterial;
  leafGreenWood: THREE.MeshStandardMaterial;
  leafRoof: THREE.MeshStandardMaterial;
  leafKanji: THREE.MeshStandardMaterial;
  sunaClay: THREE.MeshStandardMaterial;
  sunaSandstone: THREE.MeshStandardMaterial;
  sunaTentCloth: THREE.MeshStandardMaterial;
  sunaKanji: THREE.MeshStandardMaterial;
  mistSlateRoof: THREE.MeshStandardMaterial;
  mistPlaster: THREE.MeshStandardMaterial;
  mistSeaRock: THREE.MeshStandardMaterial;
  mistKanji: THREE.MeshStandardMaterial;
  // Crisp anime ink crease lines
  inkLine: THREE.LineBasicMaterial;
  inkLineSubtle: THREE.LineBasicMaterial;
  uniforms: NarutoInkUniforms;
  applyStyle: (style: InkStyleId, screentoneEnabled: boolean) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

function applyAnimeInkShader(
  mat: THREE.MeshStandardMaterial,
  uniforms: NarutoInkUniforms,
  options: { allowMono?: boolean } = {},
): THREE.MeshStandardMaterial {
  const allowMono = options.allowMono ?? true;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCelStrength = uniforms.uCelStrength;
    shader.uniforms.uHatchStrength = uniforms.uHatchStrength;
    shader.uniforms.uMonochrome = uniforms.uMonochrome;
    shader.uniforms.uInkColor = uniforms.uInkColor;

    shader.fragmentShader =
      `
      uniform float uCelStrength;
      uniform float uHatchStrength;
      uniform float uMonochrome;
      uniform vec3 uInkColor;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #include <opaque_fragment>
      if (uCelStrength > 0.01) {
        float lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
        float q = 0.18
          + 0.24 * smoothstep(0.10, 0.17, lum)
          + 0.30 * smoothstep(0.28, 0.40, lum)
          + 0.32 * smoothstep(0.60, 0.76, lum);

        vec3 celRgb = gl_FragColor.rgb * (q / max(lum, 0.001));
        float shadowBand = 1.0 - smoothstep(0.16, 0.38, lum);
        vec3 nView = normalize(normal);
        float rimView = 1.0 - abs(dot(nView, normalize(vViewPosition)));
        float animeRim = smoothstep(0.64, 0.95, rimView) * smoothstep(0.18, 0.56, lum);
        vec3 coolShadow = mix(celRgb, celRgb * vec3(0.84, 0.90, 1.08), shadowBand * (1.0 - uMonochrome) * 0.58);
        celRgb = coolShadow + vec3(0.055, 0.068, 0.09) * animeRim * (1.0 - uMonochrome);
        ${
          allowMono
            ? `
        vec3 paperTone = mix(uInkColor, vec3(0.98, 0.97, 0.94), clamp(q, 0.0, 1.0));
        celRgb = mix(celRgb, paperTone, uMonochrome * 0.90);
        `
            : ''
        }

        if (uMonochrome > 0.05 && uHatchStrength > 0.01 && lum < 0.44) {
          vec2 p = gl_FragCoord.xy * 0.5;
          float d1 = abs(fract((p.x + p.y) * 0.14) - 0.5);
          float d2 = abs(fract((p.x - p.y) * 0.14) - 0.5);
          float midShadow = 1.0 - smoothstep(0.08, 0.44, lum);
          float deepShadow = 1.0 - smoothstep(0.03, 0.22, lum);
          float hatch1 = 1.0 - smoothstep(0.05, 0.13, d1);
          float hatch2 = 1.0 - smoothstep(0.05, 0.13, d2);
          float inkMask = clamp(hatch1 * midShadow * 0.55 + hatch2 * deepShadow * 0.45, 0.0, 0.78);
          celRgb = mix(celRgb, uInkColor, inkMask * uHatchStrength);
        }

        gl_FragColor.rgb = mix(gl_FragColor.rgb, celRgb, uCelStrength);
      }
      `,
    );
  };
  return mat;
}

export function createNarutoMaterialPalette(textures: NarutoTextureBundle): NarutoMaterialPalette {
  const uniforms: NarutoInkUniforms = {
    uCelStrength: { value: 0.78 },
    uHatchStrength: { value: 0.0 },
    uMonochrome: { value: 0.0 },
    uInkColor: { value: new THREE.Color(0x161b24) },
  };

  const mats: THREE.Material[] = [];
  const makeMat = (
    params: THREE.MeshStandardMaterialParameters,
    opts: { cel?: boolean; allowMono?: boolean } = {},
  ): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial(params);
    if (opts.cel !== false) applyAnimeInkShader(m, uniforms, { allowMono: opts.allowMono });
    mats.push(m);
    return m;
  };

  // Hidden Cloud (Kumogakure) PBR + Anime Cel Materials (calibrated roughness/metalness contrast!)
  const kumoBlueHull = makeMat({
    color: 0xffffff,
    map: textures.kumoBlueRibbedMap,
    bumpMap: textures.kumoBlueRibbedBump,
    bumpScale: 0.08,
    roughness: 0.42,
    metalness: 0.28,
  });

  const kumoBlueDark = makeMat({
    color: 0x2c4b68,
    roughness: 0.52,
    metalness: 0.24,
  });

  const kumoGoldTrim = makeMat({
    color: 0xd9b732,
    roughness: 0.28,
    metalness: 0.48,
  });

  const kumoGoldWindow = makeMat({
    color: 0xffffff,
    map: textures.kumoGoldWindowMap,
    roughness: 0.22,
    metalness: 0.34,
    emissive: new THREE.Color(0x28424f),
    emissiveIntensity: 0.22,
  });

  const kumoCobaltPlaque = makeMat({
    color: 0x336299,
    roughness: 0.38,
    metalness: 0.22,
  });

  const kumoRaikageKanji = makeMat(
    {
      color: 0xffffff,
      map: textures.kumoRaikageKanjiMap,
      roughness: 0.45,
      metalness: 0.06,
    },
    { allowMono: false },
  );

  const kumoOliveHull = makeMat({
    color: 0xffffff,
    map: textures.kumoOliveFlaredMap,
    roughness: 0.68,
    metalness: 0.14,
  });

  const kumoOliveDark = makeMat({
    color: 0x455238,
    roughness: 0.74,
    metalness: 0.12,
  });

  const kumoBoardwalk = makeMat({
    color: 0xffffff,
    map: textures.kumoBoardwalkMap,
    roughness: 0.84,
    metalness: 0.04,
  });

  const kumoRockCrag = makeMat({
    color: 0xffffff,
    map: textures.kumoRockCragMap,
    bumpMap: textures.kumoRockCragBump,
    bumpScale: 0.22,
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });

  const kumoRockDark = makeMat({
    color: 0x6f5a42,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });

  const kumoOchreWall = makeMat({
    color: 0xffffff,
    map: textures.kumoOchrePanelMap,
    roughness: 0.76,
    metalness: 0.08,
  });

  const kumoSteelFrame = makeMat({
    color: 0x2a4052,
    roughness: 0.34,
    metalness: 0.46,
  });

  const kumoBannerWhite = makeMat({
    color: 0xf2f4f7,
    roughness: 0.86,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const kumoBarracksRoof = makeMat({
    color: 0xffffff,
    map: textures.kumoRoofRibMap,
    roughness: 0.48,
    metalness: 0.26,
  });

  const kumoCanvasTent = makeMat({
    color: 0x7e7d54,
    roughness: 0.9,
    metalness: 0.0,
  });

  const kumoWoodCrate = makeMat({
    color: 0x8f6b46,
    roughness: 0.85,
    metalness: 0.04,
  });

  const kumoPineFoliage = makeMat({
    color: 0x2c4e36,
    roughness: 0.86,
    metalness: 0.0,
    flatShading: true,
  });

  const kumoPineHighlight = makeMat({
    color: 0x3e6b46,
    roughness: 0.82,
    metalness: 0.0,
    flatShading: true,
  });

  const kumoCloudWhite = makeMat(
    {
      color: 0xf7fbff,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.92,
    },
    { cel: false },
  );

  const kumoCloudShadow = makeMat(
    {
      color: 0xdbe8f5,
      roughness: 0.98,
      metalness: 0.0,
      transparent: true,
      opacity: 0.82,
    },
    { cel: false },
  );

  const kumoGlassPane = makeMat({
    color: 0x5ca4be,
    roughness: 0.14,
    metalness: 0.28,
    transparent: true,
    opacity: 0.72,
  });

  const kumoCanyonGround = makeMat({
    color: 0xffffff,
    map: textures.kumoCanyonGroundMap,
    roughness: 0.94,
    metalness: 0.0,
  });

  const kumoAlpineWater = makeMat(
    {
      color: 0x62a8be,
      roughness: 0.22,
      metalness: 0.18,
    },
    { cel: false },
  );

  const kumoGlowBeacon = makeMat(
    {
      color: 0x9be7ff,
      emissive: new THREE.Color(0x52c4f2),
      emissiveIntensity: 0.95,
      roughness: 0.2,
      metalness: 0.1,
    },
    { cel: false },
  );

  // Raikage Office Interior materials (matched directly to reference frame!)
  const kumoOfficeCarpet = makeMat({
    color: 0xffffff,
    map: textures.kumoOfficeCarpetMap,
    roughness: 0.92,
    metalness: 0.0,
  });

  const kumoOfficeWalkway = makeMat({
    color: 0xd8b284,
    roughness: 0.76,
    metalness: 0.04,
  });

  const kumoSofaRed = makeMat({
    color: 0x9a4844,
    roughness: 0.72,
    metalness: 0.04,
  });

  const kumoConcreteTable = makeMat({
    color: 0x8e989c,
    roughness: 0.68,
    metalness: 0.08,
  });

  const kumoGymMat = makeMat({
    color: 0x88aa74,
    roughness: 0.88,
    metalness: 0.0,
  });

  const kumoIronWeight = makeMat({
    color: 0x4b555c,
    roughness: 0.36,
    metalness: 0.62,
  });

  const kumoPunchBagLeather = makeMat({
    color: 0x5c362c,
    roughness: 0.56,
    metalness: 0.06,
  });

  // Leaf / Sand / Mist Starter Materials
  const leafCrimson = makeMat({ color: 0xb6352e, roughness: 0.62, metalness: 0.06 });
  const leafStucco = makeMat({ color: 0xefe7d6, roughness: 0.84, metalness: 0.02 });
  const leafGreenWood = makeMat({ color: 0x2d6b43, roughness: 0.7, metalness: 0.05 });
  const leafRoof = makeMat({ color: 0xffffff, map: textures.leafRoofMap, roughness: 0.72, metalness: 0.08 });
  const leafKanji = makeMat({ color: 0xffffff, map: textures.leafKanjiMap, roughness: 0.45 }, { allowMono: false });

  const sunaClay = makeMat({ color: 0xffffff, map: textures.sunaClayMap, roughness: 0.88, metalness: 0.02 });
  const sunaSandstone = makeMat({ color: 0xc28652, roughness: 0.92, metalness: 0.02, flatShading: true });
  const sunaTentCloth = makeMat({ color: 0x9e4b34, roughness: 0.86, metalness: 0.0 });
  const sunaKanji = makeMat({ color: 0xffffff, map: textures.sunaKanjiMap, roughness: 0.45 }, { allowMono: false });

  const mistSlateRoof = makeMat({ color: 0xffffff, map: textures.mistSlateMap, roughness: 0.62, metalness: 0.12 });
  const mistPlaster = makeMat({ color: 0xcfdad8, roughness: 0.82, metalness: 0.04 });
  const mistSeaRock = makeMat({ color: 0x4f6169, roughness: 0.9, metalness: 0.04, flatShading: true });
  const mistKanji = makeMat({ color: 0xffffff, map: textures.mistKanjiMap, roughness: 0.45 }, { allowMono: false });

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x18212b,
    transparent: true,
    opacity: 0.72,
  });
  const inkLineSubtle = new THREE.LineBasicMaterial({
    color: 0x222f3c,
    transparent: true,
    opacity: 0.34,
  });
  mats.push(inkLine, inkLineSubtle);

  const applyStyle = (style: InkStyleId, screentoneEnabled: boolean) => {
    if (style === 'mangaInk') {
      uniforms.uCelStrength.value = 0.92;
      uniforms.uMonochrome.value = 1.0;
      uniforms.uHatchStrength.value = screentoneEnabled ? 0.82 : 0.0;
      uniforms.uInkColor.value.set(0x11151b);
      inkLine.color.set(0x0d1016);
      inkLine.opacity = 0.88;
      inkLineSubtle.opacity = 0.46;
      kumoGoldWindow.emissiveIntensity = 0.08;
    } else if (style === 'moonlitInk') {
      uniforms.uCelStrength.value = 0.82;
      uniforms.uMonochrome.value = 0.0;
      uniforms.uHatchStrength.value = 0.0;
      uniforms.uInkColor.value.set(0x0a101c);
      inkLine.color.set(0x0a111d);
      inkLine.opacity = 0.76;
      inkLineSubtle.opacity = 0.34;
      kumoGoldWindow.emissive.set(0xd8a836);
      kumoGoldWindow.emissiveIntensity = 0.72;
    } else {
      uniforms.uCelStrength.value = 0.74;
      uniforms.uMonochrome.value = 0.0;
      uniforms.uHatchStrength.value = 0.0;
      uniforms.uInkColor.value.set(0x161b24);
      inkLine.color.set(0x18212b);
      inkLine.opacity = 0.68;
      inkLineSubtle.opacity = 0.32;
      kumoGoldWindow.emissive.set(0x28424f);
      kumoGoldWindow.emissiveIntensity = 0.22;
    }
  };

  const setOutlinesVisible = (visible: boolean) => {
    inkLine.visible = visible;
    inkLineSubtle.visible = visible;
  };

  return {
    kumoBlueHull,
    kumoBlueDark,
    kumoGoldTrim,
    kumoGoldWindow,
    kumoCobaltPlaque,
    kumoRaikageKanji,
    kumoOliveHull,
    kumoOliveDark,
    kumoBoardwalk,
    kumoRockCrag,
    kumoRockDark,
    kumoOchreWall,
    kumoSteelFrame,
    kumoBannerWhite,
    kumoBarracksRoof,
    kumoCanvasTent,
    kumoWoodCrate,
    kumoPineFoliage,
    kumoPineHighlight,
    kumoCloudWhite,
    kumoCloudShadow,
    kumoGlassPane,
    kumoCanyonGround,
    kumoAlpineWater,
    kumoGlowBeacon,
    kumoOfficeCarpet,
    kumoOfficeWalkway,
    kumoSofaRed,
    kumoConcreteTable,
    kumoGymMat,
    kumoIronWeight,
    kumoPunchBagLeather,
    leafCrimson,
    leafStucco,
    leafGreenWood,
    leafRoof,
    leafKanji,
    sunaClay,
    sunaSandstone,
    sunaTentCloth,
    sunaKanji,
    mistSlateRoof,
    mistPlaster,
    mistSeaRock,
    mistKanji,
    inkLine,
    inkLineSubtle,
    uniforms,
    applyStyle,
    setOutlinesVisible,
    dispose: () => {
      for (const m of mats) m.dispose();
    },
  };
}
