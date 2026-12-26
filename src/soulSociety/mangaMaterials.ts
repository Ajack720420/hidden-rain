import * as THREE from 'three';
import { InkStyleId } from './kitSpecs';
import { MangaTextureBundle } from './mangaTextures';
import { KarakuraTextureBundle } from './karakuraTextures';
import { HuecoMundoTextureBundle } from './huecoMundoTextures';
import { InteriorTextureBundle } from './interiorTextures';
import { createAnimeFoliageTextures } from './foliageHelpers';

export interface MangaMaterialUniforms {
  uCelStrength: { value: number };
  uHatchStrength: { value: number };
  uMonochrome: { value: number };
  uInkColor: { value: THREE.Color };
}

export interface SoulSocietyMaterialPalette {
  plaster: THREE.MeshStandardMaterial;
  academyRoofGold: THREE.MeshStandardMaterial;
  rukongaiOlive: THREE.MeshStandardMaterial;
  rukongaiThatch: THREE.MeshStandardMaterial;
  rukongaiDirt: THREE.MeshStandardMaterial;
  rukongaiSoil: THREE.MeshStandardMaterial;
  roofTile: THREE.MeshStandardMaterial;
  roofRidge: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  woodWarm: THREE.MeshStandardMaterial;
  lacquerAccent: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneDark: THREE.MeshStandardMaterial;
  shoji: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  metalIron: THREE.MeshStandardMaterial;
  metalGold: THREE.MeshStandardMaterial;
  sakuraPrimary: THREE.MeshStandardMaterial;
  sakuraHighlight: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  banner: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  ground: THREE.MeshStandardMaterial;
  // Karakura Town colored manga-ink materials
  karakuraCream: THREE.MeshStandardMaterial;
  karakuraTeal: THREE.MeshStandardMaterial;
  karakuraBlue: THREE.MeshStandardMaterial;
  karakuraOrange: THREE.MeshStandardMaterial;
  karakuraBrick: THREE.MeshStandardMaterial;
  karakuraGlass: THREE.MeshStandardMaterial;
  karakuraRiver: THREE.MeshStandardMaterial;
  karakuraGrass: THREE.MeshStandardMaterial;
  karakuraLeaf: THREE.MeshStandardMaterial;
  karakuraLeafBright: THREE.MeshStandardMaterial;
  clinicSign: THREE.MeshStandardMaterial;
  uraharaSign: THREE.MeshStandardMaterial;
  konbiniSign: THREE.MeshStandardMaterial;
  shopSign: THREE.MeshStandardMaterial;
  awningStripe: THREE.MeshStandardMaterial;
  schoolWindow: THREE.MeshStandardMaterial;
  apartmentTile: THREE.MeshStandardMaterial;
  asphaltRoad: THREE.MeshStandardMaterial;
  crosswalk: THREE.MeshStandardMaterial;
  vendingRed: THREE.MeshStandardMaterial;
  vendingBlue: THREE.MeshStandardMaterial;
  townGround: THREE.MeshStandardMaterial;
  // Hueco Mundo / Las Noches colored manga-ink materials
  huecoAlabaster: THREE.MeshStandardMaterial;
  huecoAlabasterShade: THREE.MeshStandardMaterial;
  huecoObsidian: THREE.MeshStandardMaterial;
  huecoDomeViolet: THREE.MeshStandardMaterial;
  huecoReishiCyan: THREE.MeshStandardMaterial;
  huecoCeroCrimson: THREE.MeshStandardMaterial;
  huecoQuartz: THREE.MeshStandardMaterial;
  huecoSand: THREE.MeshStandardMaterial;
  huecoBanner: THREE.MeshStandardMaterial;
  huecoGarganta: THREE.MeshStandardMaterial;
  huecoMask: THREE.MeshStandardMaterial;
  huecoReishiTile: THREE.MeshStandardMaterial;
  // AAAA Anime normal-transferred alpha-cutout foliage card materials
  animeLeafCard: THREE.MeshStandardMaterial;
  animeSakuraCard: THREE.MeshStandardMaterial;
  animeBambooCard: THREE.MeshStandardMaterial;
  animeCedarCard: THREE.MeshStandardMaterial;
  animeFernCard: THREE.MeshStandardMaterial;
  animeHuecoCrystalCard: THREE.MeshStandardMaterial;
  // Soul Society Interior Building Kit materials
  tatami: THREE.MeshStandardMaterial;
  hinokiFloor: THREE.MeshStandardMaterial;
  fusumaArt: THREE.MeshStandardMaterial;
  kakejikuScroll: THREE.MeshStandardMaterial;
  labConsole: THREE.MeshStandardMaterial;
  labTile: THREE.MeshStandardMaterial;
  // Karakura High School anime-matched materials (Classroom, Ep. 11 Hallway, Rooftop)
  schoolGreenTile: THREE.MeshStandardMaterial;
  schoolRooftopConcrete: THREE.MeshStandardMaterial;
  schoolSageWall: THREE.MeshStandardMaterial;
  schoolOliveTrim: THREE.MeshStandardMaterial;
  schoolDoorCream: THREE.MeshStandardMaterial;
  schoolLockerGray: THREE.MeshStandardMaterial;
  schoolRailingMaroon: THREE.MeshStandardMaterial;
  schoolChalkboard: THREE.MeshStandardMaterial;
  schoolBulletin: THREE.MeshStandardMaterial;
  schoolSign13: THREE.MeshStandardMaterial;
  schoolEyeChart: THREE.MeshStandardMaterial;
  schoolGymCourt: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  inkLineSubtle: THREE.LineBasicMaterial;
  uniforms: MangaMaterialUniforms;
  applyStyle: (style: InkStyleId, screentoneEnabled: boolean) => void;
  setOutlinesVisible: (visible: boolean) => void;
  dispose: () => void;
}

/**
 * Injects Shonen Manga Ink cel-quantization and B&W screen-space diagonal pen-hatching /
 * Ben-Day halftone screentone shading into a MeshStandardMaterial while preserving
 * full glTF 2.0 PBR compatibility for GLB export.
 */
export function enhanceWithMangaInkShader(
  mat: THREE.MeshStandardMaterial,
  sharedUniforms: MangaMaterialUniforms,
  options: { allowMonochrome?: boolean } = {},
): THREE.MeshStandardMaterial {
  const allowMono = options.allowMonochrome ?? true;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCelStrength = sharedUniforms.uCelStrength;
    shader.uniforms.uHatchStrength = sharedUniforms.uHatchStrength;
    shader.uniforms.uMonochrome = sharedUniforms.uMonochrome;
    shader.uniforms.uInkColor = sharedUniforms.uInkColor;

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
        // Clean 4-band anime/manga tonal ramp with crisp separation for sunlit plaster & alabaster faces
        float q = 0.13
          + 0.22 * smoothstep(0.08, 0.14, lum)
          + 0.33 * smoothstep(0.26, 0.36, lum)
          + 0.36 * smoothstep(0.58, 0.74, lum);

        vec3 celRgb = gl_FragColor.rgb * (q / max(lum, 0.001));

        // Stylized anime color-temperature shift: cool indigo slate in deep shadows, sky-bounce & rim highlights
        float shadowBand = 1.0 - smoothstep(0.14, 0.36, lum);
        vec3 nView = normalize(normal);
        float upSculpt = clamp(nView.y * 0.5 + 0.5, 0.0, 1.0);
        float rimView = 1.0 - abs(dot(nView, normalize(vViewPosition)));
        float animeRim = smoothstep(0.60, 0.94, rimView) * smoothstep(0.16, 0.55, lum);
        vec3 coolShadowTint = mix(celRgb, celRgb * vec3(0.82, 0.89, 1.09), shadowBand * (1.0 - uMonochrome) * 0.68);
        celRgb = coolShadowTint * mix(0.95, 1.03, upSculpt * (1.0 - uMonochrome))
               + vec3(0.065, 0.075, 0.10) * animeRim * (1.0 - uMonochrome);
        ${
          allowMono
            ? `
        // Desaturate cleanly toward warm manga ink paper only when B&W Manga Ink is toggled
        vec3 paperTone = mix(uInkColor, vec3(0.985, 0.975, 0.945), clamp(q, 0.0, 1.0));
        celRgb = mix(celRgb, paperTone, uMonochrome * 0.92);
        `
            : ''
        }

        // Screen-space manga pen-hatching strictly in B&W Manga Ink mode (never dirtying Color Spread surfaces!)
        if (uMonochrome > 0.05 && uHatchStrength > 0.01 && lum < 0.44) {
          vec2 p = gl_FragCoord.xy * 0.5;
          float diag1 = abs(fract((p.x + p.y) * 0.14) - 0.5);
          float diag2 = abs(fract((p.x - p.y) * 0.14) - 0.5);
          vec2 cell = fract(p * 0.18) - 0.5;
          float dotMask = smoothstep(0.21, 0.14, length(cell));

          float midShadow = 1.0 - smoothstep(0.08, 0.44, lum);
          float deepShadow = 1.0 - smoothstep(0.03, 0.22, lum);

          float hatchLine = smoothstep(0.10, 0.04, diag1) * midShadow * 0.46;
          float crossLine = smoothstep(0.09, 0.04, diag2) * deepShadow * 0.54;
          float screenDot = dotMask * midShadow * 0.28;
          float inkMask = clamp((hatchLine + crossLine + screenDot) * uHatchStrength * uMonochrome, 0.0, 0.72);
          celRgb = mix(celRgb, uInkColor, inkMask);
        }

        gl_FragColor.rgb = mix(gl_FragColor.rgb, celRgb, uCelStrength);
      }
      `,
    );
  };
  mat.customProgramCacheKey = () => `soul-society-manga-aaa-${allowMono ? 'm' : 'c'}`;
  return mat;
}

export type AnimeCreatureMaterialKind = 'skin' | 'bone' | 'chitin' | 'membrane' | 'accent';

/**
 * Premium stylized shonen anime character shader for Hollow creatures.
 * Preserves full PBR normal/roughness/albedo breakup and glTF 2.0 export compatibility while delivering:
 * - Controlled cel-shaded tonal bands with smooth sculptural penumbra (zero screen-space crosshatch in Color mode!)
 * - Hue-shifted cool shadows & warm key-terminator saturation lift (authentic anime painting)
 * - Material-specific directional Fresnel rim lighting (subtle flesh wrap vs crisp bone edge vs glossy chitin sheen)
 * - Authentic B&W Manga Ink screentone strictly when uMonochrome > 0.05
 */
export function enhanceWithAnimeCreatureShader(
  mat: THREE.MeshStandardMaterial,
  sharedUniforms: MangaMaterialUniforms,
  options: {
    allowMonochrome?: boolean;
    kind?: AnimeCreatureMaterialKind;
    rimStrength?: number;
    rimColor?: [number, number, number];
    celBlend?: number;
  } = {},
): THREE.MeshStandardMaterial {
  const allowMono = options.allowMonochrome ?? true;
  const kind = options.kind ?? 'skin';
  const rimStrength =
    options.rimStrength ??
    (kind === 'chitin' ? 0.42 : kind === 'bone' ? 0.28 : kind === 'membrane' ? 0.30 : 0.23);
  const rimRgb =
    options.rimColor ??
    (kind === 'bone'
      ? [0.88, 0.95, 1.0]
      : kind === 'chitin'
        ? [0.64, 0.88, 1.0]
        : kind === 'membrane'
          ? [0.84, 0.42, 0.56]
          : [0.64, 0.86, 1.0]);
  const celBlend =
    options.celBlend ??
    (kind === 'bone' ? 0.64 : kind === 'chitin' ? 0.52 : kind === 'membrane' ? 0.58 : 0.66);

  const specBlock =
    kind === 'chitin'
      ? `
        // Razor glossy obsidian-chitin dual-lobe specular + subtle iridescent mineral edge glint
        vec3 keyDirView = normalize(vec3(0.46, 0.72, 0.52));
        vec3 halfV = normalize(keyDirView + vDir);
        float ndh = max(dot(nView, halfV), 0.0);
        float chitinSharp = smoothstep(0.42, 0.80, pow(ndh, 46.0)) * 0.52;
        float chitinBroad = smoothstep(0.16, 0.50, pow(ndh, 11.0)) * 0.16;
        vec3 iridTint = mix(vec3(0.70, 0.90, 1.0), vec3(0.84, 0.72, 1.0), fresnel);
        celRgb += iridTint * (chitinSharp + chitinBroad) * smoothstep(0.025, 0.24, lum) * (1.0 - uMonochrome);
        celRgb += vec3(0.72, 0.88, 1.0) * edgeBevel * 0.28 * smoothstep(0.07, 0.34, lum) * (1.0 - uMonochrome);
        `
      : kind === 'bone'
        ? `
        // Carved weathered ivory porcelain bevel catchlight + razor sculpted bone ridge highlight
        vec3 keyDirView = normalize(vec3(0.45, 0.74, 0.50));
        vec3 halfV = normalize(keyDirView + vDir);
        float ndh = max(dot(nView, halfV), 0.0);
        float boneSpec = smoothstep(0.32, 0.78, pow(ndh, 28.0)) * 0.30;
        celRgb += vec3(1.0, 0.98, 0.91) * (boneSpec + edgeBevel * 0.22) * smoothstep(0.09, 0.36, lum) * (1.0 - uMonochrome);
        `
        : kind === 'membrane'
          ? `
        // Backlit translucent subsurface glow through stretched demon wing & tattered shroud membranes
        float backTrans = pow(clamp(1.0 - abs(dot(nView, vDir)), 0.0, 1.0), 1.65);
        celRgb += baseCol * vec3(1.56, 0.70, 0.84) * backTrans * 0.34 * (1.0 - uMonochrome);
        `
          : `
        // Taut muscular satin sheen + subtle anatomical subsurface scattering band along key terminator
        vec3 keyDirView = normalize(vec3(0.46, 0.70, 0.54));
        vec3 halfV = normalize(keyDirView + vDir);
        float ndh = max(dot(nView, halfV), 0.0);
        float muscleSheen = smoothstep(0.24, 0.72, pow(ndh, 18.0)) * 0.20;
        float muscleBevel = edgeBevel * 0.085;
        celRgb += mix(baseCol, vec3(0.97, 0.98, 1.0), 0.50) * (muscleSheen + muscleBevel) * smoothstep(0.09, 0.32, lum) * (1.0 - uMonochrome);
        `;

  const termTint =
    kind === 'skin'
      ? 'vec3(1.26, 0.92, 0.90)'
      : kind === 'bone'
        ? 'vec3(1.10, 1.02, 0.93)'
        : kind === 'chitin'
          ? 'vec3(0.92, 1.04, 1.20)'
          : 'vec3(1.12, 0.95, 0.92)';

  const shadowTint =
    kind === 'bone'
      ? 'vec3(0.50, 0.58, 0.90)'
      : kind === 'chitin'
        ? 'vec3(0.38, 0.50, 1.14)'
        : 'vec3(0.46, 0.56, 1.18)';

  const creaseDarken = kind === 'bone' ? '0.28' : kind === 'chitin' ? '0.24' : '0.21';

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCelStrength = sharedUniforms.uCelStrength;
    shader.uniforms.uHatchStrength = sharedUniforms.uHatchStrength;
    shader.uniforms.uMonochrome = sharedUniforms.uMonochrome;
    shader.uniforms.uInkColor = sharedUniforms.uInkColor;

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
        vec3 baseCol = gl_FragColor.rgb;
        float lum = dot(baseCol, vec3(0.299, 0.587, 0.114));

        // Sculpted 4-band AAA anime character tonal ramp preserving normal/AO cavity depth & crisp planes
        float q = 0.028
          + 0.138 * smoothstep(0.024, 0.102, lum)
          + 0.384 * smoothstep(0.172, 0.312, lum)
          + 0.450 * smoothstep(0.485, 0.705, lum);

        float ratio = clamp(q / max(lum, 0.002), 0.26, 1.62);
        vec3 celRgb = baseCol * mix(1.0, ratio, ${celBlend.toFixed(2)});

        // Anime color-temperature modeling: rich cool core shadow + warm SSS terminator lift
        float deepCavity = 1.0 - smoothstep(0.018, 0.165, lum);
        float coreShadow = 1.0 - smoothstep(0.045, 0.325, lum);
        float terminator = smoothstep(0.075, 0.205, lum) * (1.0 - smoothstep(0.205, 0.385, lum));
        vec3 nView = normalize(normal);
        vec3 vDir = normalize(vViewPosition);
        float upSculpt = clamp(nView.y * 0.5 + 0.5, 0.0, 1.0);
        float fresnel = pow(clamp(1.0 - abs(dot(nView, vDir)), 0.0, 1.0), ${kind === 'chitin' ? '1.85' : '2.25'});

        // Screen-space curvature detection (Guilty Gear / Bleach AAA sculptural bevel & crease ink accent!)
        vec3 dndx = dFdx(nView);
        vec3 dndy = dFdy(nView);
        float curvMag = length(dndx) + length(dndy);
        float edgeBevel = smoothstep(0.11, 0.44, curvMag) * smoothstep(0.16, 0.52, lum);
        float cavityCrease = smoothstep(0.14, 0.46, curvMag) * (1.0 - smoothstep(0.06, 0.48, lum));
        float microStriation = smoothstep(0.22, 0.62, curvMag) * smoothstep(0.12, 0.56, lum) * 0.48;
        float creaseInk = clamp(cavityCrease + microStriation, 0.0, 1.0);

        // Directional top-side moonlight silhouette rim + subtle warm-cool ground bounce on lower planes
        vec3 rimLightDir = normalize(vec3(-0.55, 0.65, -0.35));
        float dirRimBias = clamp(dot(nView, rimLightDir) * 0.5 + 0.65, 0.25, 1.15);
        float rimMask = smoothstep(0.20, 0.76, fresnel) * mix(0.44, 1.0, upSculpt) * dirRimBias * smoothstep(0.02, 0.24, lum);
        float bounceMask = (1.0 - upSculpt) * coreShadow * 0.20;

        vec3 shadowTinted = mix(celRgb, celRgb * ${shadowTint}, coreShadow * (1.0 - uMonochrome) * 0.80);
        shadowTinted = mix(shadowTinted, shadowTinted * vec3(0.58, 0.63, 0.88), deepCavity * (1.0 - uMonochrome) * 0.68);
        shadowTinted = mix(shadowTinted, uInkColor, creaseInk * ${creaseDarken} * (1.0 - uMonochrome));
        vec3 termLift = shadowTinted * mix(vec3(1.0), ${termTint}, terminator * (1.0 - uMonochrome) * 0.74);
        celRgb = termLift * mix(0.82, 1.09, upSculpt * (1.0 - uMonochrome))
               + vec3(0.22, 0.26, 0.40) * bounceMask * (1.0 - uMonochrome)
               + vec3(${rimRgb[0].toFixed(3)}, ${rimRgb[1].toFixed(3)}, ${rimRgb[2].toFixed(3)}) * rimMask * ${(rimStrength * 1.24).toFixed(3)} * (1.0 - uMonochrome);
        ${specBlock}

        ${
          allowMono
            ? `
        vec3 paperTone = mix(uInkColor, vec3(0.985, 0.975, 0.945), clamp(q, 0.0, 1.0));
        celRgb = mix(celRgb, paperTone, uMonochrome * 0.92);
        `
            : ''
        }

        // Authentic manga ink crosshatch ONLY in B&W Manga Ink mode (zero grid artifacts in Color mode!)
        if (uMonochrome > 0.05 && uHatchStrength > 0.01 && lum < 0.42) {
          vec2 p = gl_FragCoord.xy * 0.5;
          float diag1 = abs(fract((p.x + p.y) * 0.14) - 0.5);
          float diag2 = abs(fract((p.x - p.y) * 0.14) - 0.5);
          vec2 cell = fract(p * 0.18) - 0.5;
          float dotMask = smoothstep(0.21, 0.14, length(cell));
          float midShadow = 1.0 - smoothstep(0.08, 0.42, lum);
          float deepShadow = 1.0 - smoothstep(0.03, 0.21, lum);
          float hatchLine = smoothstep(0.10, 0.04, diag1) * midShadow * 0.46;
          float crossLine = smoothstep(0.09, 0.04, diag2) * deepShadow * 0.54;
          float screenDot = dotMask * midShadow * 0.28;
          float inkMask = clamp((hatchLine + crossLine + screenDot) * uHatchStrength * uMonochrome, 0.0, 0.72);
          celRgb = mix(celRgb, uInkColor, inkMask);
        }

        gl_FragColor.rgb = mix(baseCol, celRgb, uCelStrength);
      }
      `,
    );
  };
  mat.customProgramCacheKey = () =>
    `hollow-anime-aaa-v4-${kind}-${allowMono ? 'm' : 'c'}-${Math.round(rimStrength * 100)}`;
  return mat;
}

/**
 * Enhances a glTF-safe MeshStandardMaterial with an analytical 3D ray-elliptical-cylinder
 * interior parallax tunnel shader for iconic Bleach Hollow holes:
 * - Renders true view-dependent 3D tunnel walls receding deep into the chest with sculpted
 *   internal rib striations and dark anatomical flesh-to-abyss falloff
 * - Opens cleanly to atmospheric backlit Hueco Mundo sky/mist when looking straight through the bore
 * - Adds a subtle brooding spiritual-void energy whisper tinted to the Hollow's eye/Reiatsu color
 * - Switches seamlessly to stark Tite Kubo sumi-e ink + white paper negative space in B&W Manga mode
 */
export function enhanceWithHollowVoidPortalShader(
  mat: THREE.MeshStandardMaterial,
  sharedUniforms: MangaMaterialUniforms,
  options: {
    skinVoidColor: number;
    voidAccentColor: number;
    tunnelDepth?: number;
  },
): THREE.MeshStandardMaterial {
  const skinVoid = new THREE.Color(options.skinVoidColor).multiplyScalar(0.28);
  const voidAccent = new THREE.Color(options.voidAccentColor);
  const tunnelDepth = options.tunnelDepth ?? 2.35;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMonochrome = sharedUniforms.uMonochrome;
    shader.uniforms.uInkColor = sharedUniforms.uInkColor;
    shader.uniforms.uSkinVoid = { value: skinVoid };
    shader.uniforms.uVoidAccent = { value: voidAccent };
    shader.uniforms.uTunnelDepth = { value: tunnelDepth };
    shader.uniforms.uAspect = { value: new THREE.Vector2(0.89, 1.11) };

    shader.vertexShader =
      `
      varying vec2 vHoleLocalXY;
      varying vec3 vHoleWorldPos;
      varying vec3 vHoleRight;
      varying vec3 vHoleUp;
      varying vec3 vHoleFwd;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vHoleLocalXY = position.xy;
      vHoleWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
      mat3 holeBasis = mat3(modelMatrix);
      vHoleRight = normalize(holeBasis[0]);
      vHoleUp = normalize(holeBasis[1]);
      vHoleFwd = normalize(holeBasis[2]);
      `,
    );

    shader.fragmentShader =
      `
      uniform float uMonochrome;
      uniform vec3 uInkColor;
      uniform vec3 uSkinVoid;
      uniform vec3 uVoidAccent;
      uniform float uTunnelDepth;
      uniform vec2 uAspect;
      varying vec2 vHoleLocalXY;
      varying vec3 vHoleWorldPos;
      varying vec3 vHoleRight;
      varying vec3 vHoleUp;
      varying vec3 vHoleFwd;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #include <opaque_fragment>
      {
        vec2 p0 = vec2(vHoleLocalXY.x / uAspect.x, vHoleLocalXY.y / uAspect.y);
        float rSq = dot(p0, p0);
        float rMag = sqrt(max(rSq, 0.0));

        // Ray from camera through aperture fragment in hole's orthonormal physical frame
        vec3 wRay = normalize(vHoleWorldPos - cameraPosition);
        vec3 dPhys = vec3(
          dot(wRay, normalize(vHoleRight)),
          dot(wRay, normalize(vHoleUp)),
          dot(wRay, normalize(vHoleFwd))
        );
        float dz = min(dPhys.z, -0.08);
        vec2 dEll = vec2(dPhys.x / uAspect.x, dPhys.y / uAspect.y);

        // Analytical ray intersection against inner elliptical cylinder wall (x^2 + y^2 = 1)
        float a = dot(dEll, dEll);
        float b = dot(p0, dEll);
        float c = min(rSq - 1.0, -0.0005);
        float disc = max(0.0, b * b - a * c);
        float tWall = (a > 1e-5) ? ((-b + sqrt(disc)) / a) : 100.0;
        float depthHit = -tWall * dz;

        float uDepth = clamp(depthHit / uTunnelDepth, 0.0, 1.0);
        vec2 wallXY = p0 + dEll * tWall;
        float theta = atan(wallXY.y, wallXY.x);

        // Sculpted internal sternum rib-rings + longitudinal sinew striations receding into pitch void
        float ribRings = 0.5 + 0.5 * sin(uDepth * 24.0 + sin(theta * 3.0) * 0.5);
        float ribBands = smoothstep(0.32, 0.86, ribRings);
        float sinew = 0.5 + 0.5 * sin(theta * 14.0 + uDepth * 4.5);

        // Deep abyss-first shading: dark charred entry lip -> pitch-black bore -> subtle atmospheric far rim!
        float topBias = clamp(wallXY.y * -0.45 + 0.55, 0.18, 1.0);
        float mouthFade = pow(1.0 - uDepth, 2.25);
        float exitHalo = pow(uDepth, 3.1);

        vec3 wallAbyss = vec3(0.009, 0.011, 0.020);
        vec3 wallFlesh = mix(wallAbyss, uSkinVoid * (0.68 + 0.42 * ribBands) * topBias, mouthFade * 0.84);
        wallFlesh += uSkinVoid * (0.11 * ribBands + 0.05 * sinew) * (1.0 - uDepth * 0.65);

        // Subtle brooding spiritual-void energy whisper deep inside the Hollow chest bore
        float midPulse = exp(-pow((uDepth - 0.58) / 0.22, 2.0));
        wallFlesh += uVoidAccent * (0.12 * midPulse * (0.40 + 0.60 * ribBands));

        // Moody Hueco Mundo twilight indigo-slate rim bounce right at the far exit of the tunnel
        vec3 huecoRim = vec3(0.24, 0.30, 0.46);
        wallFlesh += huecoRim * exitHalo * 0.55;

        // Clean through-body exit opening matching Hueco Mundo's actual twilight indigo mountain sky & horizon!
        float throughMask = smoothstep(uTunnelDepth - 0.14, uTunnelDepth + 0.08, depthHit);
        vec2 exitXY = p0 + dEll * (uTunnelDepth / max(-dz, 0.08));
        float exitRad = clamp(length(exitXY), 0.0, 1.0);
        float horizonBand = smoothstep(-0.65, 0.65, -exitXY.y);
        vec3 throughSky = mix(vec3(0.11, 0.15, 0.27), vec3(0.34, 0.41, 0.58), horizonBand);
        // Deep velvety cavity shadow wrapping the perimeter of the far exit opening so it NEVER looks like a white orb!
        throughSky = mix(throughSky, wallAbyss, smoothstep(0.46, 0.96, exitRad) * 0.88);
        throughSky += uVoidAccent * smoothstep(0.40, 0.88, exitRad) * (1.0 - smoothstep(0.86, 1.0, exitRad)) * 0.15;

        vec3 portalCol = mix(wallFlesh, throughSky, throughMask);

        // Razor-crisp sumi-e manga ink line hugging the mouth boundary of the aperture
        float mouthInk = smoothstep(0.84, 0.99, rMag);
        portalCol = mix(portalCol, uInkColor, mouthInk * 0.94);

        // Authentic B&W Manga Ink mode: pitch sumi-e cavern walls with carved ink rings & clean manga-paper through-hole!
        if (uMonochrome > 0.05) {
          float monoWall = 0.02 + mouthFade * 0.11 * ribBands + exitHalo * 0.18;
          vec3 monoTunnel = mix(uInkColor, vec3(0.92, 0.91, 0.88), clamp(monoWall, 0.0, 1.0));
          vec3 monoThrough = mix(vec3(0.93, 0.92, 0.89), uInkColor, smoothstep(0.54, 0.96, exitRad) * 0.86);
          vec3 monoPortal = mix(monoTunnel, monoThrough, throughMask);
          monoPortal = mix(monoPortal, uInkColor, mouthInk * 0.95);
          portalCol = mix(portalCol, monoPortal, uMonochrome);
        }

        gl_FragColor.rgb = portalCol;
      }
      `,
    );
  };
  mat.customProgramCacheKey = () =>
    `hollow-void-portal-v2-${options.skinVoidColor.toString(16)}-${options.voidAccentColor.toString(16)}`;
  return mat;
}

/**
 * Enhances a glTF-safe `MeshStandardMaterial` with a 3D corneal-parallax Bleach Hollow eye shader:
 * obsidian-black Hollow sclera, striated fiery spiritual-energy iris fibers, dark charred limbal ring,
 * razor-tapered vertical predator slit pupil, angry upper-brow shadow cut, and curved glossy catchlights.
 * Automatically gives `Spectral White` (`paleWhite`) a haunting glacial silver-blue depth instead of a flat dot.
 */
export function enhanceWithHollowEyeShader(
  mat: THREE.MeshStandardMaterial,
  uniforms: MangaMaterialUniforms,
  options: {
    eyeColor: number;
    eyeEmissive: number;
  },
): THREE.MeshStandardMaterial {
  const baseCol = new THREE.Color(options.eyeColor);
  const emCol = new THREE.Color(options.eyeEmissive);
  const hsl = { h: 0, s: 0, l: 0 };
  baseCol.getHSL(hsl);
  const isSpectralWhite = hsl.s < 0.25 && hsl.l > 0.72;

  const eyeCore = isSpectralWhite
    ? new THREE.Color(0xffffff)
    : baseCol.clone().lerp(new THREE.Color(0xfffdf2), 0.74);
  const eyeMid = isSpectralWhite ? new THREE.Color(0xb8e0ff) : baseCol.clone();
  const eyeEdge = isSpectralWhite
    ? new THREE.Color(0x365580)
    : emCol.clone().multiplyScalar(0.62);
  const scleraGlow = isSpectralWhite ? new THREE.Color(0x74b4ff) : emCol.clone();

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMonochrome = uniforms.uMonochrome;
    shader.uniforms.uInkColor = uniforms.uInkColor;
    shader.uniforms.uEyeCore = { value: eyeCore };
    shader.uniforms.uEyeMid = { value: eyeMid };
    shader.uniforms.uEyeEdge = { value: eyeEdge };
    shader.uniforms.uScleraGlow = { value: scleraGlow };

    shader.vertexShader =
      `
      attribute vec4 aEyeCoord;
      varying vec4 vEyeCoord;
      varying vec3 vEyeWorldPos;
      varying vec3 vEyeWorldNormal;
      varying vec3 vEyeRight;
      varying vec3 vEyeUp;
      varying vec3 vEyeFwd;
      ` + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vEyeCoord = aEyeCoord;
      vEyeWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
      mat3 eyeBasis = mat3(modelMatrix);
      vEyeRight = normalize(eyeBasis[0]);
      vEyeUp = normalize(eyeBasis[1]);
      vEyeFwd = normalize(eyeBasis[2]);
      vEyeWorldNormal = normalize(eyeBasis * normal);
      `,
    );

    shader.fragmentShader =
      `
      uniform float uMonochrome;
      uniform vec3 uInkColor;
      uniform vec3 uEyeCore;
      uniform vec3 uEyeMid;
      uniform vec3 uEyeEdge;
      uniform vec3 uScleraGlow;
      varying vec4 vEyeCoord;
      varying vec3 vEyeWorldPos;
      varying vec3 vEyeWorldNormal;
      varying vec3 vEyeRight;
      varying vec3 vEyeUp;
      varying vec3 vEyeFwd;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #include <opaque_fragment>
      {
        float nx = vEyeCoord.x;
        float ny = vEyeCoord.y;
        float aspect = max(vEyeCoord.z, 0.15);
        float side = vEyeCoord.w;
        bool isVert = aspect < 0.55;

        // Orthonormal eye-local view vector for genuine 3D corneal parallax refraction
        vec3 wView = normalize(cameraPosition - vEyeWorldPos);
        vec3 vLocal = vec3(
          dot(wView, normalize(vEyeRight)),
          dot(wView, normalize(vEyeUp)),
          dot(wView, normalize(vEyeFwd))
        );
        vec2 parallax = clamp(vLocal.xy, vec2(-0.72), vec2(0.72)) * 0.14;

        vec2 pIris = isVert
          ? vec2(nx - parallax.x, (ny - parallax.y) * 0.68)
          : vec2((nx - parallax.x / max(aspect, 0.85)) * aspect, ny - parallax.y);
        // Bold, commanding predator iris framed by pitch-black Bleach Hollow sclera — reads unmistakably at both close-up & Hero range!
        float irisR = isVert ? 0.84 : ((abs(side) < 0.1) ? 0.92 : 0.86);

        float r = length(pIris) / irisR;
        float theta = atan(pIris.y, pIris.x);

        // Multi-harmonic spiritual-fire radial iris stroma fibers
        float f1 = 0.5 + 0.5 * sin(theta * 24.0 + sin(r * 7.5 + theta * 2.0) * 0.78);
        float f2 = 0.5 + 0.5 * sin(theta * 47.0 - r * 12.0);
        float f3 = 0.5 + 0.5 * cos(theta * 11.0 + r * 5.0);
        float fibers = clamp(f1 * 0.52 + f2 * 0.30 + f3 * 0.18, 0.0, 1.0);
        float brightRays = pow(fibers, 1.45);

        // 3-tone blazing Bleach Hollow iris gradient: smoldering edge -> fiery mid-iris -> white-hot inner corona
        float innerBlaze = exp(-pow((r - 0.31) / 0.25, 2.0));
        float midRing = smoothstep(0.96, 0.32, r);
        vec3 irisCol = mix(uEyeEdge * 0.68, uEyeMid * 1.48, clamp(midRing * 0.82 + brightRays * 0.58, 0.0, 1.0));
        irisCol = mix(irisCol, uEyeCore * 1.85, clamp(innerBlaze * (0.68 + 0.50 * brightRays), 0.0, 1.0));

        // Luminous mid-outer ring detail for layered anime eye depth
        float accentRing = exp(-pow((r - 0.65) / 0.08, 2.0)) * (0.38 + 0.62 * fibers);
        irisCol += uEyeCore * accentRing * 0.32;

        // Crisp dark charred limbal ring separating blazing iris cleanly from pitch-black Hollow sclera
        float limbalDark = smoothstep(0.75, 0.96, r) * (1.0 - smoothstep(0.98, 1.06, r));
        irisCol *= (1.0 - limbalDark * 0.82);

        // Razor-sharp tapered vertical predator slit pupil ringed by scorching Reishi edge-glow
        float slitH = isVert ? (irisR * 0.85) : (irisR * 0.76);
        float yFrac = clamp(abs(pIris.y) / max(slitH, 0.05), 0.0, 1.0);
        float slitHalfW = (isVert ? 0.125 : 0.145) * pow(max(0.0, 1.0 - yFrac * yFrac), 0.66);
        float slitDist = abs(pIris.x) - slitHalfW;
        float pupilMask = (1.0 - smoothstep(-0.016, 0.020, slitDist)) * (1.0 - smoothstep(0.94, 1.0, yFrac));
        float pupilRim = exp(-pow(max(0.0, slitDist) / 0.060, 2.0)) * (1.0 - smoothstep(0.88, 1.0, yFrac));
        irisCol += uEyeCore * pupilRim * 0.92;
        irisCol = mix(irisCol, vec3(0.004, 0.006, 0.010), pupilMask);

        // Deep velvety pitch-black Bleach Hollow sclera with glowing aura bleed immediately around the iris
        float irisMask = 1.0 - smoothstep(0.92, 1.03, r);
        float cornerVig = clamp(length(vec2(nx * 0.85, ny * 0.92)), 0.0, 1.2);
        vec3 scleraCol = mix(vec3(0.015, 0.018, 0.030), vec3(0.003, 0.004, 0.008), smoothstep(0.20, 1.02, cornerVig));
        float scleraBounce = exp(-pow(max(0.0, r - 0.90) / 0.72, 2.0)) * 0.50;
        scleraCol += uScleraGlow * scleraBounce;

        vec3 eyeCol = mix(scleraCol, irisCol, irisMask);

        // Angry upper-brow cast shadow along the top rim (menacing scowl without burying the glowing iris at distance!)
        float browLine = isVert ? 1.25 : (0.50 + nx * side * 0.16);
        float browShadow = smoothstep(browLine - 0.16, browLine + 0.24, ny);
        eyeCol *= (1.0 - browShadow * 0.54);

        // Deep shadowed orbital crease hugging the outer boundary of the lens inside the bone socket
        float edgeNorm = length(vec2(nx, ny));
        float rimCrease = smoothstep(0.82, 1.05, edgeNorm);
        eyeCol = mix(eyeCol, vec3(0.004, 0.005, 0.010), rimCrease * 0.82);

        // Glossy curved corneal Fresnel sheen + view-responsive sharp anime catchlights
        vec3 nW = normalize(vEyeWorldNormal);
        float NdotV = clamp(dot(nW, wView), 0.0, 1.0);
        float fresnel = pow(1.0 - NdotV, 3.2) * 0.34;
        eyeCol += vec3(0.68, 0.80, 0.98) * fresnel * (1.0 - browShadow * 0.50);

        vec2 glintShift = clamp(vLocal.xy, vec2(-0.6), vec2(0.6)) * 0.10;
        vec2 g1Pos = isVert ? vec2(-0.22, 0.28) : vec2(-0.33, 0.27);
        vec2 g2Pos = isVert ? vec2(0.24, -0.26) : vec2(0.35, -0.27);
        vec2 pG1 = (pIris / irisR) - (g1Pos + glintShift);
        vec2 pG2 = (pIris / irisR) - (g2Pos + glintShift * 0.8);
        float spec1 = 1.0 - smoothstep(0.085, 0.180, length(vec2(pG1.x * 0.84, pG1.y * 1.15)));
        float spec2 = 1.0 - smoothstep(0.042, 0.095, length(pG2));
        float rimGlint = exp(-pow((r - 0.75) / 0.075, 2.0)) * smoothstep(-0.15, -0.78, pIris.y / irisR) * 0.42;
        eyeCol += vec3(1.0, 0.99, 0.96) * (spec1 * 1.05 + spec2 * 0.74 + rimGlint) * (1.0 - browShadow * 0.38);

        // Authentic Kubo Tite B&W Manga Ink mode: pitch sumi-e sclera, crisp inked radial iris, white-paper glints
        if (uMonochrome > 0.05) {
          float inkFibers = smoothstep(0.28, 0.76, fibers);
          vec3 monoIris = mix(vec3(0.42, 0.41, 0.39), vec3(0.97, 0.96, 0.93), clamp(inkFibers * 0.65 + innerBlaze * 0.68, 0.0, 1.0));
          monoIris *= (1.0 - limbalDark * 0.92);
          monoIris = mix(monoIris, uInkColor, pupilMask);
          vec3 monoEye = mix(uInkColor, monoIris, irisMask);
          monoEye *= (1.0 - browShadow * 0.50);
          monoEye += vec3(0.98, 0.97, 0.94) * (spec1 * 1.0 + spec2 * 0.75);
          eyeCol = mix(eyeCol, monoEye, uMonochrome);
        }

        gl_FragColor.rgb = eyeCol;
      }
      `,
    );
  };
  mat.customProgramCacheKey = () =>
    `hollow-eye-cornea-v3-${options.eyeColor.toString(16)}-${options.eyeEmissive.toString(16)}`;
  return mat;
}

export function createSoulSocietyMaterialPalette(
  textures: MangaTextureBundle,
  kTex: KarakuraTextureBundle,
  hTex: HuecoMundoTextureBundle,
  iTex: InteriorTextureBundle,
): SoulSocietyMaterialPalette {
  const uniforms: MangaMaterialUniforms = {
    uCelStrength: { value: 0.78 },
    uHatchStrength: { value: 0.92 },
    uMonochrome: { value: 0.0 },
    uInkColor: { value: new THREE.Color(0x111520) },
  };

  // --- SOUL SOCIETY MATERIALS ---
  const plaster = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Shikkui_Plaster',
      color: 0xfbf7ee,
      map: textures.plasterMap,
      bumpMap: textures.plasterBump,
      bumpScale: 0.035,
      roughness: 0.88,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const academyRoofGold = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Academy_Gold_RoofTile',
      color: 0xe59d26,
      map: textures.roofTileMap,
      bumpMap: textures.roofTileBump,
      bumpScale: 0.07,
      roughness: 0.3,
      metalness: 0.34,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const rukongaiOlive = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Rukongai_SagePlaster',
      color: 0x9aa182,
      map: textures.plasterMap,
      bumpMap: textures.plasterBump,
      bumpScale: 0.04,
      roughness: 0.88,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const rukongaiThatch = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Rukongai_KayabukiThatch',
      color: 0xd9b678,
      map: textures.thatchMap,
      bumpMap: textures.thatchBump,
      bumpScale: 0.11,
      roughness: 0.94,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const rukongaiDirt = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Rukongai_CompactedDirt',
      color: 0xcfb48a,
      map: textures.dirtMap,
      bumpMap: textures.dirtBump,
      bumpScale: 0.075,
      roughness: 0.95,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const rukongaiSoil = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Rukongai_RichEarth',
      color: 0x876a4a,
      map: textures.dirtMap,
      bumpMap: textures.dirtBump,
      bumpScale: 0.09,
      roughness: 0.96,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const roofTile = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Kawara_RoofTile',
      color: 0x455a7c,
      map: textures.roofTileMap,
      bumpMap: textures.roofTileBump,
      bumpScale: 0.08,
      roughness: 0.42,
      metalness: 0.18,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const roofRidge = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Kawara_Ridge',
      color: 0x243044,
      roughness: 0.38,
      metalness: 0.22,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const woodDark = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Timber_DarkCedar',
      color: 0x5d3e30,
      map: textures.woodMap,
      bumpMap: textures.woodBump,
      bumpScale: 0.045,
      roughness: 0.72,
      metalness: 0.02,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const woodWarm = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Timber_Hinoki',
      color: 0xc28a5c,
      map: textures.woodMap,
      bumpMap: textures.woodBump,
      bumpScale: 0.035,
      roughness: 0.7,
      metalness: 0.02,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const lacquerAccent = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Vermilion_Lacquer',
      color: 0xd43025,
      roughness: 0.22,
      metalness: 0.12,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const stone = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Ishigaki_Stone',
      color: 0xd9d4c7,
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.085,
      roughness: 0.9,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const stoneDark = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Granite_Dark',
      color: 0x7b8391,
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.07,
      roughness: 0.86,
      metalness: 0.02,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const shoji = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Shoji_Screen',
      color: 0xffffff,
      map: textures.shojiMap,
      emissive: new THREE.Color(0xffc978),
      emissiveIntensity: 0.14,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const lanternGlow = new THREE.MeshStandardMaterial({
    name: 'SS_Lantern_WashiGlow',
    color: 0xfff5dc,
    emissive: new THREE.Color(0xffc45e),
    emissiveIntensity: 0.8,
    roughness: 0.4,
    metalness: 0.0,
  });

  const metalIron = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Forged_Iron',
      color: 0x262c36,
      roughness: 0.38,
      metalness: 0.72,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const metalGold = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Bronze_Finial',
      color: 0xe8b648,
      roughness: 0.24,
      metalness: 0.86,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const sakuraPrimary = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Sakura_Blossom',
      color: 0xf29eb8,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const sakuraHighlight = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Sakura_Highlight',
      color: 0xffdce8,
      roughness: 0.82,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const bark = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Sakura_Bark',
      color: 0x453129,
      map: textures.woodMap,
      bumpMap: textures.woodBump,
      bumpScale: 0.07,
      roughness: 0.9,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const banner = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Division_Banner',
      color: 0xffffff,
      map: textures.bannerMap,
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const water = new THREE.MeshStandardMaterial({
    name: 'SS_Spirit_Canal',
    color: 0x2d6b96,
    map: textures.waterMap,
    bumpMap: textures.waterBump,
    bumpScale: 0.035,
    roughness: 0.12,
    metalness: 0.32,
  });

  const ground = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Seireitei_Flagstone',
      color: 0xe8e1d3,
      map: textures.flagstoneMap,
      bumpMap: textures.flagstoneBump,
      bumpScale: 0.045,
      roughness: 0.9,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  // --- KARAKURA TOWN COLORED MANGA MATERIALS ---
  const karakuraCream = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Warm_Stucco',
      color: 0xf6ebd6,
      map: textures.plasterMap,
      bumpMap: textures.plasterBump,
      bumpScale: 0.025,
      roughness: 0.86,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const karakuraTeal = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Clinic_Teal',
      color: 0x228474,
      roughness: 0.56,
      metalness: 0.06,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraBlue = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Suburban_SlateBlue',
      color: 0x2e6fae,
      roughness: 0.52,
      metalness: 0.12,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraOrange = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Town_OrangeAccent',
      color: 0xeb7f2c,
      roughness: 0.5,
      metalness: 0.04,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraBrick = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Shotengai_Terracotta',
      color: 0xb85845,
      map: textures.stoneMap,
      bumpMap: textures.stoneBump,
      bumpScale: 0.05,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraGlass = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Anime_SkyGlass',
      color: 0x73bce8,
      emissive: new THREE.Color(0xffe19c),
      emissiveIntensity: 0.08,
      roughness: 0.18,
      metalness: 0.22,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraRiver = new THREE.MeshStandardMaterial({
    name: 'KT_Karakura_River',
    color: 0x2d8bc2,
    roughness: 0.14,
    metalness: 0.24,
  });

  const karakuraGrass = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Park_Lawn',
      color: 0x5ca851,
      roughness: 0.9,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraLeaf = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Tree_Canopy',
      color: 0x3b8f47,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const karakuraLeafBright = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Tree_CanopySun',
      color: 0x67bd5d,
      roughness: 0.82,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const clinicSign = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Kurosaki_Clinic_Sign',
      color: 0xffffff,
      map: kTex.clinicSignMap,
      emissive: new THREE.Color(0xd8fff5),
      emissiveIntensity: 0.08,
      roughness: 0.55,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const uraharaSign = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Urahara_Shop_Sign',
      color: 0xffffff,
      map: kTex.uraharaSignMap,
      roughness: 0.72,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const konbiniSign = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Konbini_Sign',
      color: 0xffffff,
      map: kTex.konbiniSignMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.14,
      roughness: 0.45,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const shopSign = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Shotengai_Sign',
      color: 0xffffff,
      map: kTex.shopSignMap,
      emissive: new THREE.Color(0xffdfa3),
      emissiveIntensity: 0.12,
      roughness: 0.5,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const awningStripe = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Awning_Stripe',
      color: 0xffffff,
      map: kTex.awningStripeMap,
      roughness: 0.82,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolWindow = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_HighSchool_Windows',
      color: 0xffffff,
      map: kTex.schoolWindowMap,
      emissive: new THREE.Color(0xffe19c),
      emissiveIntensity: 0.08,
      roughness: 0.34,
      metalness: 0.15,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const apartmentTile = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Apartment_FacadeTile',
      color: 0xf4ece0,
      map: kTex.apartmentTileMap,
      roughness: 0.78,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const asphaltRoad = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Asphalt_Road',
      color: 0xffffff,
      map: kTex.asphaltRoadMap,
      roughness: 0.92,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const crosswalk = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Crosswalk_Road',
      color: 0xffffff,
      map: kTex.crosswalkMap,
      roughness: 0.92,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const vendingRed = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Vending_Red',
      color: 0xffffff,
      map: kTex.vendingRedMap,
      emissive: new THREE.Color(0xfff0d4),
      emissiveIntensity: 0.14,
      roughness: 0.38,
      metalness: 0.12,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const vendingBlue = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Vending_Blue',
      color: 0xffffff,
      map: kTex.vendingBlueMap,
      emissive: new THREE.Color(0xdcf2ff),
      emissiveIntensity: 0.14,
      roughness: 0.38,
      metalness: 0.12,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const townGround = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_Town_Sidewalk',
      color: 0xe6e4de,
      map: kTex.townSidewalkMap,
      roughness: 0.92,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  // --- HUECO MUNDO / LAS NOCHES COLORED MANGA MATERIALS ---
  const huecoAlabaster = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_LasNoches_Alabaster',
      color: 0xf7f5ef,
      map: hTex.alabasterPanelMap,
      bumpMap: hTex.alabasterBump,
      bumpScale: 0.045,
      roughness: 0.8,
      metalness: 0.04,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const huecoAlabasterShade = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_LasNoches_CoolStone',
      color: 0xd6dbed,
      map: hTex.alabasterPanelMap,
      bumpMap: hTex.alabasterBump,
      bumpScale: 0.04,
      roughness: 0.84,
      metalness: 0.05,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const huecoObsidian = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Obsidian_Monolith',
      color: 0x161b2e,
      roughness: 0.21,
      metalness: 0.52,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const huecoDomeViolet = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Espada_RoyalIndigo',
      color: 0x513fa6,
      roughness: 0.34,
      metalness: 0.24,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const huecoReishiCyan = new THREE.MeshStandardMaterial({
    name: 'HM_Reishi_CyanGlow',
    color: 0x5beaff,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.1,
  });

  const huecoCeroCrimson = new THREE.MeshStandardMaterial({
    name: 'HM_Cero_CrimsonGlow',
    color: 0xff4560,
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 0.9,
    roughness: 0.28,
    metalness: 0.1,
  });

  const huecoQuartz = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Menos_QuartzCrystal',
      color: 0x62e0e8,
      emissive: new THREE.Color(0x1db9cc),
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.18,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const huecoSand = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Quartz_WhiteSand',
      color: 0xefeff6,
      map: hTex.huecoSandMap,
      bumpMap: hTex.huecoSandBump,
      bumpScale: 0.065,
      roughness: 0.94,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const huecoBanner = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Espada_Banner',
      color: 0xffffff,
      map: hTex.espadaBannerMap,
      roughness: 0.82,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const huecoGarganta = new THREE.MeshStandardMaterial({
    name: 'HM_Garganta_Rift',
    color: 0xffffff,
    map: hTex.gargantaRiftMap,
    emissive: new THREE.Color(0x7c3aed),
    emissiveMap: hTex.gargantaRiftMap,
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const huecoMask = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Hollow_MaskCrest',
      color: 0xffffff,
      map: hTex.hollowMaskMap,
      roughness: 0.65,
      metalness: 0.04,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const huecoReishiTile = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'HM_Reishi_InlaidTile',
      color: 0xffffff,
      map: hTex.reishiTileMap,
      roughness: 0.72,
      metalness: 0.08,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  // --- AAAA ANIME ALPHA-CUTOUT FOLIAGE CARD MATERIALS ---
  const foliageTex = createAnimeFoliageTextures();

  const animeLeafCard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'Anime_Zelkova_LeafCards',
      color: 0xffffff,
      map: foliageTex.zelkovaMap,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const animeSakuraCard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'Anime_Sakura_BlossomCards',
      color: 0xffffff,
      map: foliageTex.sakuraMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.82,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const animeBambooCard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'Anime_Bamboo_FrondCards',
      color: 0xffffff,
      map: foliageTex.bambooMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const animeCedarCard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'Anime_Cedar_BoughCards',
      color: 0xffffff,
      map: foliageTex.cedarMap,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const animeFernCard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'Anime_Woodland_FernCards',
      color: 0xffffff,
      map: foliageTex.fernMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const animeHuecoCrystalCard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'Anime_Hueco_CrystalFrondCards',
      color: 0xffffff,
      map: foliageTex.huecoCrystalMap,
      alphaTest: 0.36,
      side: THREE.DoubleSide,
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.14,
      emissive: 0x1c3d5e,
      emissiveIntensity: 0.24,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  // --- SOUL SOCIETY INTERIOR MATERIALS ---
  const tatami = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Int_Tatami_Mat',
      color: 0xf4efdb,
      map: iTex.tatamiMap,
      bumpMap: iTex.tatamiBump,
      bumpScale: 0.052,
      roughness: 0.91,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const hinokiFloor = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Int_Hinoki_Corridor',
      color: 0xf0d6b2,
      map: iTex.hinokiFloorMap,
      bumpMap: iTex.hinokiFloorBump,
      bumpScale: 0.04,
      roughness: 0.33,
      metalness: 0.06,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const fusumaArt = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Int_Fusuma_SumiE',
      color: 0xffffff,
      map: iTex.fusumaArtMap,
      roughness: 0.82,
      metalness: 0.02,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const kakejikuScroll = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Int_Tokonoma_Scroll',
      color: 0xffffff,
      map: iTex.kakejikuScrollMap,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const labConsole = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Int_Squad12_Screen',
      color: 0xffffff,
      map: iTex.labConsoleMap,
      emissive: 0x2de8de,
      emissiveMap: iTex.labConsoleMap,
      emissiveIntensity: 0.72,
      roughness: 0.24,
      metalness: 0.2,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const labTile = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'SS_Int_Squad12_Tile',
      color: 0xe6edf4,
      map: iTex.labTileMap,
      bumpMap: iTex.labTileBump,
      bumpScale: 0.042,
      roughness: 0.3,
      metalness: 0.36,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  // Karakura High School anime-matched materials (Classroom, Ep. 11 Hallway & Rooftop)
  const schoolGreenTile = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_GreenTile',
      color: 0xffffff,
      map: iTex.schoolGreenTileMap,
      bumpMap: iTex.schoolGreenTileBump,
      bumpScale: 0.032,
      roughness: 0.42,
      metalness: 0.04,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolRooftopConcrete = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_RooftopConcrete',
      color: 0xffffff,
      map: iTex.schoolRooftopMap,
      bumpMap: iTex.schoolRooftopBump,
      bumpScale: 0.045,
      roughness: 0.88,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const schoolSageWall = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_SageWall',
      color: 0x8fb07d,
      map: textures.plasterMap,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolOliveTrim = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_OliveTrim',
      color: 0x557550,
      roughness: 0.72,
      metalness: 0.04,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolDoorCream = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_DoorCream',
      color: 0xe9e1a2,
      roughness: 0.72,
      metalness: 0.02,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolLockerGray = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_LockerGray',
      color: 0xaeb8c0,
      roughness: 0.44,
      metalness: 0.28,
    }),
    uniforms,
    { allowMonochrome: true },
  );

  const schoolRailingMaroon = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_RailingMaroon',
      color: 0x5a2d33,
      roughness: 0.48,
      metalness: 0.34,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolChalkboard = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_Chalkboard',
      color: 0xffffff,
      map: iTex.schoolChalkboardMap,
      roughness: 0.86,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolBulletin = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_Bulletin',
      color: 0xffffff,
      map: iTex.schoolBulletinMap,
      roughness: 0.84,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolSign13 = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_Sign13',
      color: 0xffffff,
      map: iTex.schoolSign13Map,
      roughness: 0.56,
      metalness: 0.06,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolEyeChart = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_EyeChart',
      color: 0xffffff,
      map: iTex.schoolEyeChartMap,
      roughness: 0.58,
      metalness: 0.0,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const schoolGymCourt = enhanceWithMangaInkShader(
    new THREE.MeshStandardMaterial({
      name: 'KT_School_GymCourt',
      color: 0xffffff,
      map: iTex.schoolGymCourtMap,
      bumpMap: iTex.schoolGymCourtBump,
      bumpScale: 0.025,
      roughness: 0.34,
      metalness: 0.04,
    }),
    uniforms,
    { allowMonochrome: false },
  );

  const inkLine = new THREE.LineBasicMaterial({
    color: 0x0f121a,
    transparent: true,
    opacity: 0.9,
  });

  const inkLineSubtle = new THREE.LineBasicMaterial({
    color: 0x1e2430,
    transparent: true,
    opacity: 0.52,
  });

  const allMaterials: THREE.Material[] = [
    plaster,
    academyRoofGold,
    rukongaiOlive,
    rukongaiThatch,
    rukongaiDirt,
    rukongaiSoil,
    roofTile,
    roofRidge,
    woodDark,
    woodWarm,
    lacquerAccent,
    stone,
    stoneDark,
    shoji,
    lanternGlow,
    metalIron,
    metalGold,
    sakuraPrimary,
    sakuraHighlight,
    bark,
    banner,
    water,
    ground,
    karakuraCream,
    karakuraTeal,
    karakuraBlue,
    karakuraOrange,
    karakuraBrick,
    karakuraGlass,
    karakuraRiver,
    karakuraGrass,
    karakuraLeaf,
    karakuraLeafBright,
    clinicSign,
    uraharaSign,
    konbiniSign,
    shopSign,
    awningStripe,
    schoolWindow,
    apartmentTile,
    asphaltRoad,
    crosswalk,
    vendingRed,
    vendingBlue,
    townGround,
    huecoAlabaster,
    huecoAlabasterShade,
    huecoObsidian,
    huecoDomeViolet,
    huecoReishiCyan,
    huecoCeroCrimson,
    huecoQuartz,
    huecoSand,
    huecoBanner,
    huecoGarganta,
    huecoMask,
    huecoReishiTile,
    animeLeafCard,
    animeSakuraCard,
    animeBambooCard,
    animeCedarCard,
    animeFernCard,
    animeHuecoCrystalCard,
    tatami,
    hinokiFloor,
    fusumaArt,
    kakejikuScroll,
    labConsole,
    labTile,
    schoolGreenTile,
    schoolRooftopConcrete,
    schoolSageWall,
    schoolOliveTrim,
    schoolDoorCream,
    schoolLockerGray,
    schoolRailingMaroon,
    schoolChalkboard,
    schoolBulletin,
    schoolSign13,
    schoolEyeChart,
    schoolGymCourt,
    inkLine,
    inkLineSubtle,
  ];

  const applyStyle = (style: InkStyleId, screentoneEnabled: boolean) => {
    uniforms.uHatchStrength.value = screentoneEnabled ? (style === 'colorSpread' ? 0.88 : 1.0) : 0.0;

    if (style === 'colorSpread') {
      // DEFAULT: Vibrant Shonen Jump Color Manga Spread with crisp sumi-e ink outlines & clean anime cel shading!
      uniforms.uCelStrength.value = 0.82;
      uniforms.uMonochrome.value = 0.0;
      uniforms.uInkColor.value.setHex(0x111520);

      plaster.color.setHex(0xfbf7ee);
      academyRoofGold.color.setHex(0xe59d26);
      rukongaiOlive.color.setHex(0x9ca484);
      rukongaiThatch.color.setHex(0xd9b678);
      rukongaiDirt.color.setHex(0xcfb48a);
      rukongaiSoil.color.setHex(0x876a4a);
      roofTile.color.setHex(0x455a7c);
      roofRidge.color.setHex(0x243044);
      woodDark.color.setHex(0x5d3e30);
      woodWarm.color.setHex(0xc89061);
      lacquerAccent.color.setHex(0xd63126);
      stone.color.setHex(0xdcd7ca);
      stoneDark.color.setHex(0x7c8594);
      sakuraPrimary.color.setHex(0xf4a2bc);
      sakuraHighlight.color.setHex(0xffe0ec);
      metalGold.color.setHex(0xe8b648);
      shoji.emissive.setHex(0xffc978);
      shoji.emissiveIntensity = 0.18;
      lanternGlow.emissive.setHex(0xffc45e);
      lanternGlow.emissiveIntensity = 0.88;
      water.color.setHex(0x2d6b96);
      ground.color.setHex(0xe8e1d3);

      karakuraCream.color.setHex(0xf6ebd6);
      karakuraTeal.color.setHex(0x228474);
      karakuraBlue.color.setHex(0x2e6fae);
      karakuraOrange.color.setHex(0xeb7f2c);
      karakuraBrick.color.setHex(0xb85845);
      karakuraGlass.color.setHex(0x73bce8);
      karakuraGlass.emissive.setHex(0xffe19c);
      karakuraGlass.emissiveIntensity = 0.08;
      karakuraRiver.color.setHex(0x2d8bc2);
      karakuraGrass.color.setHex(0x5ca851);
      karakuraLeaf.color.setHex(0x3b8f47);
      karakuraLeafBright.color.setHex(0x67bd5d);
      apartmentTile.color.setHex(0xf4ece0);
      townGround.color.setHex(0xe6e4de);

      clinicSign.emissiveIntensity = 0.08;
      konbiniSign.emissiveIntensity = 0.14;
      shopSign.emissiveIntensity = 0.12;
      schoolWindow.emissiveIntensity = 0.08;
      vendingRed.emissiveIntensity = 0.14;
      vendingBlue.emissiveIntensity = 0.14;

      huecoAlabaster.color.setHex(0xfaf8f2);
      huecoAlabasterShade.color.setHex(0xcfd7ec);
      huecoObsidian.color.setHex(0x161b2e);
      huecoDomeViolet.color.setHex(0x513fa6);
      huecoQuartz.color.setHex(0x65e4ec);
      huecoQuartz.emissiveIntensity = 0.34;
      huecoReishiCyan.emissiveIntensity = 1.05;
      huecoCeroCrimson.emissiveIntensity = 0.96;
      huecoGarganta.emissiveIntensity = 0.92;
      huecoSand.color.setHex(0xf0f1f8);

      animeLeafCard.color.setHex(0xe4f7dc);
      animeSakuraCard.color.setHex(0xffd6e6);
      animeBambooCard.color.setHex(0xe4f7da);
      animeCedarCard.color.setHex(0xdcf2e0);
      animeFernCard.color.setHex(0xdaf2d4);
      animeHuecoCrystalCard.color.setHex(0xe2f2ff);
      animeHuecoCrystalCard.emissiveIntensity = 0.28;

      tatami.color.setHex(0xf4efdb);
      hinokiFloor.color.setHex(0xf2d9b6);
      fusumaArt.color.setHex(0xffffff);
      labTile.color.setHex(0xe6edf4);
      labConsole.emissiveIntensity = 0.75;
      schoolGreenTile.color.setHex(0xffffff);
      schoolRooftopConcrete.color.setHex(0xffffff);
      schoolSageWall.color.setHex(0x8fb07d);
      schoolOliveTrim.color.setHex(0x557550);
      schoolDoorCream.color.setHex(0xe9e1a2);
      schoolLockerGray.color.setHex(0xaeb8c0);
      schoolRailingMaroon.color.setHex(0x5a2d33);
      schoolChalkboard.color.setHex(0xffffff);
      schoolBulletin.color.setHex(0xffffff);
      schoolSign13.color.setHex(0xffffff);
      schoolEyeChart.color.setHex(0xffffff);
      schoolGymCourt.color.setHex(0xffffff);

      inkLine.color.setHex(0x0f121a);
      inkLine.opacity = 0.9;
      inkLineSubtle.color.setHex(0x1e2430);
      inkLineSubtle.opacity = 0.5;
    } else if (style === 'mangaInk') {
      // Classic B&W Manga Ink Print + bold vermilion/color spot accents
      uniforms.uCelStrength.value = 0.94;
      uniforms.uMonochrome.value = 1.0;
      uniforms.uInkColor.value.setHex(0x0d0e13);

      plaster.color.setHex(0xffffff);
      academyRoofGold.color.setHex(0xc88d2c);
      rukongaiOlive.color.setHex(0xb8baae);
      rukongaiThatch.color.setHex(0xc0b6a0);
      rukongaiDirt.color.setHex(0xcec8bc);
      rukongaiSoil.color.setHex(0x888176);
      roofTile.color.setHex(0x282c34);
      roofRidge.color.setHex(0x16181f);
      woodDark.color.setHex(0x2c2a2a);
      woodWarm.color.setHex(0x7c7974);
      lacquerAccent.color.setHex(0xc42525);
      stone.color.setHex(0xdedbd4);
      stoneDark.color.setHex(0x6e7178);
      sakuraPrimary.color.setHex(0xf3eef0);
      sakuraHighlight.color.setHex(0xffffff);
      metalGold.color.setHex(0x2e3138);
      shoji.emissiveIntensity = 0.05;
      lanternGlow.emissive.setHex(0xffb84d);
      lanternGlow.emissiveIntensity = 0.45;
      water.color.setHex(0x1c2028);
      ground.color.setHex(0xece8df);

      karakuraCream.color.setHex(0xf8f6f0);
      karakuraTeal.color.setHex(0x2b6e64);
      karakuraBlue.color.setHex(0x354e6b);
      karakuraOrange.color.setHex(0xc85d28);
      karakuraBrick.color.setHex(0x7d4c45);
      karakuraGlass.color.setHex(0x9cb4c7);
      karakuraGlass.emissiveIntensity = 0.03;
      karakuraRiver.color.setHex(0x2c3745);
      karakuraGrass.color.setHex(0x7d8f78);
      karakuraLeaf.color.setHex(0x4b5e4a);
      karakuraLeafBright.color.setHex(0x889e83);
      apartmentTile.color.setHex(0xf0ede6);
      townGround.color.setHex(0xe8e5dd);

      clinicSign.emissiveIntensity = 0.03;
      konbiniSign.emissiveIntensity = 0.06;
      shopSign.emissiveIntensity = 0.05;
      schoolWindow.emissiveIntensity = 0.03;
      vendingRed.emissiveIntensity = 0.06;
      vendingBlue.emissiveIntensity = 0.06;

      huecoAlabaster.color.setHex(0xffffff);
      huecoAlabasterShade.color.setHex(0xd4d4d8);
      huecoObsidian.color.setHex(0x14151c);
      huecoDomeViolet.color.setHex(0x353147);
      huecoQuartz.color.setHex(0xc9e4e8);
      huecoQuartz.emissiveIntensity = 0.08;
      huecoReishiCyan.emissiveIntensity = 0.45;
      huecoCeroCrimson.emissiveIntensity = 0.65;
      huecoGarganta.emissiveIntensity = 0.45;
      huecoSand.color.setHex(0xf6f5f2);

      animeLeafCard.color.setHex(0xdde6dc);
      animeSakuraCard.color.setHex(0xffffff);
      animeBambooCard.color.setHex(0xdce8dc);
      animeCedarCard.color.setHex(0xcbd6cc);
      animeFernCard.color.setHex(0xd8e2d8);
      animeHuecoCrystalCard.color.setHex(0xddebf5);
      animeHuecoCrystalCard.emissiveIntensity = 0.1;

      tatami.color.setHex(0xeeeadd);
      hinokiFloor.color.setHex(0xd8cfc2);
      fusumaArt.color.setHex(0xfaf8f2);
      labTile.color.setHex(0xe2e6eb);
      labConsole.emissiveIntensity = 0.28;
      schoolGreenTile.color.setHex(0x9fb39a);
      schoolRooftopConcrete.color.setHex(0xdfdfda);
      schoolSageWall.color.setHex(0xc8d2c2);
      schoolOliveTrim.color.setHex(0x5c6b58);
      schoolDoorCream.color.setHex(0xeeecdc);
      schoolLockerGray.color.setHex(0xd2d6da);
      schoolRailingMaroon.color.setHex(0x633b3e);
      schoolChalkboard.color.setHex(0xe8ece8);
      schoolBulletin.color.setHex(0xeeeae2);
      schoolSign13.color.setHex(0xf6f6f0);
      schoolEyeChart.color.setHex(0xf8f8f6);
      schoolGymCourt.color.setHex(0xdfd8cc);

      inkLine.color.setHex(0x0b0c10);
      inkLine.opacity = 0.94;
      inkLineSubtle.color.setHex(0x1c1f28);
      inkLineSubtle.opacity = 0.58;
    } else {
      // moonlitInk — Dramatic Anime Night Ink with warm glowing windows, vending machines, & shop signs!
      uniforms.uCelStrength.value = 0.84;
      uniforms.uMonochrome.value = 0.16;
      uniforms.uInkColor.value.setHex(0x070a14);

      plaster.color.setHex(0xd4e0f2);
      academyRoofGold.color.setHex(0xba822e);
      rukongaiOlive.color.setHex(0x6d7768);
      rukongaiThatch.color.setHex(0x867860);
      rukongaiDirt.color.setHex(0x827a6e);
      rukongaiSoil.color.setHex(0x524840);
      roofTile.color.setHex(0x212f47);
      roofRidge.color.setHex(0x131b2b);
      woodDark.color.setHex(0x2e252a);
      woodWarm.color.setHex(0x70584d);
      lacquerAccent.color.setHex(0xc42d2b);
      stone.color.setHex(0x9aa6ba);
      stoneDark.color.setHex(0x525d73);
      sakuraPrimary.color.setHex(0xd9a8c4);
      sakuraHighlight.color.setHex(0xf2dce9);
      metalGold.color.setHex(0xd9a94c);
      shoji.emissive.setHex(0xffb852);
      shoji.emissiveIntensity = 1.1;
      lanternGlow.emissive.setHex(0xffb340);
      lanternGlow.emissiveIntensity = 2.1;
      water.color.setHex(0x142238);
      ground.color.setHex(0x9aa6b8);

      karakuraCream.color.setHex(0xcad5e6);
      karakuraTeal.color.setHex(0x1c695e);
      karakuraBlue.color.setHex(0x235285);
      karakuraOrange.color.setHex(0xd46a24);
      karakuraBrick.color.setHex(0x8f4338);
      karakuraGlass.color.setHex(0x5a8ab0);
      karakuraGlass.emissive.setHex(0xffca70);
      karakuraGlass.emissiveIntensity = 0.95;
      karakuraRiver.color.setHex(0x183c63);
      karakuraGrass.color.setHex(0x3a6e42);
      karakuraLeaf.color.setHex(0x265937);
      karakuraLeafBright.color.setHex(0x3d7d4a);
      apartmentTile.color.setHex(0xb8c4d6);
      townGround.color.setHex(0x8793a8);

      clinicSign.emissiveIntensity = 0.72;
      konbiniSign.emissiveIntensity = 1.15;
      shopSign.emissiveIntensity = 0.95;
      schoolWindow.emissiveIntensity = 0.78;
      vendingRed.emissiveIntensity = 1.1;
      vendingBlue.emissiveIntensity = 1.1;

      huecoAlabaster.color.setHex(0xdce6f7);
      huecoAlabasterShade.color.setHex(0x9db0d4);
      huecoObsidian.color.setHex(0x14182b);
      huecoDomeViolet.color.setHex(0x3b2c78);
      huecoQuartz.color.setHex(0x4be3f0);
      huecoQuartz.emissiveIntensity = 0.72;
      huecoReishiCyan.emissiveIntensity = 1.75;
      huecoCeroCrimson.emissiveIntensity = 1.65;
      huecoGarganta.emissiveIntensity = 1.45;
      huecoSand.color.setHex(0xbcc9e0);

      animeLeafCard.color.setHex(0x95b8a8);
      animeSakuraCard.color.setHex(0xe0c8dc);
      animeBambooCard.color.setHex(0x8cb8a2);
      animeCedarCard.color.setHex(0x7aa396);
      animeFernCard.color.setHex(0x88b09c);
      animeHuecoCrystalCard.color.setHex(0xbbe8ff);
      animeHuecoCrystalCard.emissiveIntensity = 0.56;

      tatami.color.setHex(0xb8c0b4);
      hinokiFloor.color.setHex(0xa89282);
      fusumaArt.color.setHex(0xd6deed);
      labTile.color.setHex(0x9fb2c9);
      labConsole.emissiveIntensity = 1.45;
      schoolGreenTile.color.setHex(0x88a48c);
      schoolRooftopConcrete.color.setHex(0x9aa4b2);
      schoolSageWall.color.setHex(0x76907a);
      schoolOliveTrim.color.setHex(0x415948);
      schoolDoorCream.color.setHex(0xb8b896);
      schoolLockerGray.color.setHex(0x8e99aa);
      schoolRailingMaroon.color.setHex(0x523139);
      schoolChalkboard.color.setHex(0xa4b8b4);
      schoolBulletin.color.setHex(0xb4bcc8);
      schoolSign13.color.setHex(0xc4d0dc);
      schoolEyeChart.color.setHex(0xc8d4e0);
      schoolGymCourt.color.setHex(0xb4a498);

      inkLine.color.setHex(0x06080f);
      inkLine.opacity = 0.92;
      inkLineSubtle.color.setHex(0x0f1422);
      inkLineSubtle.opacity = 0.55;
    }
  };

  const setOutlinesVisible = (visible: boolean) => {
    inkLine.visible = visible;
    inkLineSubtle.visible = visible;
  };

  // Start in vibrant Color Manga mode by default!
  applyStyle('colorSpread', true);

  return {
    plaster,
    academyRoofGold,
    rukongaiOlive,
    rukongaiThatch,
    rukongaiDirt,
    rukongaiSoil,
    roofTile,
    roofRidge,
    woodDark,
    woodWarm,
    lacquerAccent,
    stone,
    stoneDark,
    shoji,
    lanternGlow,
    metalIron,
    metalGold,
    sakuraPrimary,
    sakuraHighlight,
    bark,
    banner,
    water,
    ground,
    karakuraCream,
    karakuraTeal,
    karakuraBlue,
    karakuraOrange,
    karakuraBrick,
    karakuraGlass,
    karakuraRiver,
    karakuraGrass,
    karakuraLeaf,
    karakuraLeafBright,
    clinicSign,
    uraharaSign,
    konbiniSign,
    shopSign,
    awningStripe,
    schoolWindow,
    apartmentTile,
    asphaltRoad,
    crosswalk,
    vendingRed,
    vendingBlue,
    townGround,
    huecoAlabaster,
    huecoAlabasterShade,
    huecoObsidian,
    huecoDomeViolet,
    huecoReishiCyan,
    huecoCeroCrimson,
    huecoQuartz,
    huecoSand,
    huecoBanner,
    huecoGarganta,
    huecoMask,
    huecoReishiTile,
    animeLeafCard,
    animeSakuraCard,
    animeBambooCard,
    animeCedarCard,
    animeFernCard,
    animeHuecoCrystalCard,
    tatami,
    hinokiFloor,
    fusumaArt,
    kakejikuScroll,
    labConsole,
    labTile,
    schoolGreenTile,
    schoolRooftopConcrete,
    schoolSageWall,
    schoolOliveTrim,
    schoolDoorCream,
    schoolLockerGray,
    schoolRailingMaroon,
    schoolChalkboard,
    schoolBulletin,
    schoolSign13,
    schoolEyeChart,
    schoolGymCourt,
    inkLine,
    inkLineSubtle,
    uniforms,
    applyStyle,
    setOutlinesVisible,
    dispose: () => {
      foliageTex.dispose();
      for (const m of allMaterials) {
        m.dispose();
      }
    },
  };
}

