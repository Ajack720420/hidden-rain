import * as THREE from 'three';

export type KirigakureWaterZone =
  | 'grandCanal'
  | 'northCrossCanal'
  | 'southCrossCanal'
  | 'feederStream'
  | 'waterGate'
  | 'seaGateChannel'
  | 'harborBay'
  | 'openSea';

export interface KirigakureWaterFlowSample {
  /** Normalized world-space flow direction X component */
  vx: number;
  /** Normalized world-space flow direction Z component */
  vz: number;
  /** Hydraulic current speed multiplier (0.35 .. 2.2) */
  speed: number;
  /** Churning shoreline / gate / wake whitewater foam intensity (0 .. 1) */
  foamMask: number;
  /** Safe vertical vertex swell envelope (0 in city canals & docks, >0 only in open sea beyond Sea-Gate) */
  swellAmp: number;
  /** Primary hydraulic zone classification */
  zone: KirigakureWaterZone;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure analytical Kirigakure hydraulic flow-field evaluator (mirrors the GLSL water shader).
 * Models:
 *  - Mountain Feeder Streams (x = ±86) cascading South from the Waterfall Aqueducts
 *  - North & South Cross Canals (z = -12, +116) surging inward from the 4 Perimeter Water-Gates (x = ±278)
 *  - Grand Central Canal (x = 0) carrying converging village flow South toward the harbor
 *  - Harbor Sea-Gate Narrows (x = 0, z = 290) where channel constriction drives rapid tidal surge & bastion wakes
 *  - Sheltered Harbor Bay & Open Mist Sea (z > 312) coastal swells
 */
export function evaluateKirigakureWaterFlow(
  x: number,
  z: number,
): KirigakureWaterFlowSample {
  const absX = Math.abs(x);
  const signX = x >= 0 ? 1 : -1;

  // Zone masks (matching terrain & wall geometry in hiddenMistWorld.ts & buildKirigakurePerimeterWall.ts)
  const grandMask =
    (1 - smoothstep(10.5, 18.0, absX)) *
    smoothstep(-110, -96, z) *
    (1 - smoothstep(260, 295, z));

  const northCrossMask =
    (1 - smoothstep(8.5, 16.0, Math.abs(z + 12))) *
    (1 - smoothstep(286, 314, absX));

  const southCrossMask =
    (1 - smoothstep(8.5, 16.0, Math.abs(z - 116))) *
    (1 - smoothstep(286, 314, absX));

  const westFeederDist = Math.abs(x + 86);
  const eastFeederDist = Math.abs(x - 86);
  const feederDist = Math.min(westFeederDist, eastFeederDist);
  const feederMask =
    (1 - smoothstep(6.0, 12.5, feederDist)) *
    smoothstep(-232, -214, z) *
    (1 - smoothstep(-22, -6, z));

  // Harbor Sea-Gate Narrows & Surge Channel (x = 0, z = 290)
  const seaGateDist = Math.hypot(x / 18.5, (z - 290) / 34);
  const seaGateMask = 1 - smoothstep(0.45, 1.28, seaGateDist);

  // 4 Perimeter Cross-Canal Water-Gates (x = ±278, z = -12 / +116)
  const waterGateMask = Math.max(
    1 - smoothstep(6, 24, Math.hypot(absX - 278, z + 12)),
    1 - smoothstep(6, 24, Math.hypot(absX - 278, z - 116)),
  );

  // Twin Waterfall Aqueduct plunge pools (x = ±86, z ≈ -184) & Northern Feeder Culverts (z ≈ -155)
  const waterfallPlungeMask = Math.max(
    1 - smoothstep(4, 18, Math.hypot(feederDist, z + 184)),
    0.72 * (1 - smoothstep(4, 16, Math.hypot(feederDist, z + 155))),
  );

  // Directional velocity accumulation
  // Base coastal drift outside canals (gentle SSE harbor swell)
  let rawVx = 0.14;
  let rawVz = 0.42;
  let speed = 0.55;

  // Grand Central Canal: strong steady South (+Z) current
  if (grandMask > 0.001) {
    const centerLaminar = 1.0 - smoothstep(0, 10.5, absX) * 0.28;
    rawVx = rawVx * (1 - grandMask) + 0.0 * grandMask;
    rawVz = rawVz * (1 - grandMask) + 1.0 * grandMask;
    speed = speed * (1 - grandMask) + (1.18 * centerLaminar + 0.12) * grandMask;
  }

  // Mountain Feeder Streams: brisk South (+Z) mountain meltwater current
  if (feederMask > 0.001) {
    rawVx = rawVx * (1 - feederMask) + 0.0 * feederMask;
    rawVz = rawVz * (1 - feederMask) + 1.0 * feederMask;
    speed = Math.max(speed, 1.38 * feederMask + 0.4 * (1 - feederMask));
  }

  // North & South Cross Canals: flow inward from West/East Water-Gates toward Grand Central Canal (x -> 0)
  const crossMask = Math.max(northCrossMask, southCrossMask);
  if (crossMask > 0.001) {
    // Smoothly turn inward toward +Z as water nears Grand Canal intersection (|x| < 18)
    const centerTurn = 1 - smoothstep(4, 22, absX);
    const inwardX = -signX * (1 - centerTurn * 0.85);
    const turnZ = 0.12 + centerTurn * 0.88;
    const crossBlend = crossMask * (1 - grandMask * 0.72);
    rawVx = rawVx * (1 - crossBlend) + inwardX * crossBlend;
    rawVz = rawVz * (1 - crossBlend) + turnZ * crossBlend;
    const gateBoost = 1.0 + waterGateMask * 0.68;
    speed = Math.max(speed, (0.98 * gateBoost) * crossMask);
  }

  // Harbor Bay gentle inward funneling toward Sea-Gate (z = 236..275)
  const bayFunnelMask = smoothstep(230, 255, z) * (1 - smoothstep(285, 315, z)) * (1 - seaGateMask);
  if (bayFunnelMask > 0.001) {
    const inwardBayX = -signX * smoothstep(14, 70, absX) * 0.45;
    rawVx = rawVx * (1 - bayFunnelMask * 0.65) + inwardBayX * bayFunnelMask * 0.65;
    rawVz = rawVz * (1 - bayFunnelMask * 0.65) + 0.82 * bayFunnelMask * 0.65;
  }

  // Harbor Sea-Gate Surge Narrows (concentrated fast +Z outflow + V-funneling)
  if (seaGateMask > 0.001) {
    const funnelX = -signX * smoothstep(2, 16, absX) * (z < 290 ? 0.36 : -0.22);
    rawVx = rawVx * (1 - seaGateMask) + funnelX * seaGateMask;
    rawVz = rawVz * (1 - seaGateMask) + 1.0 * seaGateMask;
    speed = Math.max(speed, 1.15 + 0.92 * seaGateMask);
  }

  const len = Math.hypot(rawVx, rawVz) || 1;
  const vx = rawVx / len;
  const vz = rawVz / len;

  // Foam generation: quay/canal walls, Sea-Gate bastion wakes, water-gates, waterfall plunge pools
  const grandEdgeFoam =
    grandMask * smoothstep(6.2, 11.2, absX) * (1 - smoothstep(12.2, 15.2, absX)) * 0.62;
  const crossEdgeFoam =
    Math.max(
      northCrossMask * smoothstep(5.4, 9.6, Math.abs(z + 12)),
      southCrossMask * smoothstep(5.4, 9.6, Math.abs(z - 116)),
    ) * 0.56;
  const feederEdgeFoam = feederMask * smoothstep(3.0, 6.2, feederDist) * 0.55;
  const seaGateBastionWake =
    (1 - smoothstep(7.5, 17.5, absX)) *
    smoothstep(262, 282, z) *
    (1 - smoothstep(304, 336, z)) *
    (0.45 + 0.55 * smoothstep(3.2, 7.8, absX));

  const foamMask = clamp01(
    Math.max(
      grandEdgeFoam,
      crossEdgeFoam,
      feederEdgeFoam,
      waterGateMask * 0.84,
      waterfallPlungeMask * 0.95,
      seaGateBastionWake * 0.96,
    ),
  );

  // Vertex ocean swell ONLY outside Sea-Gate & harbor piers (z > 312) so docks/boats never clip
  const swellAmp = smoothstep(312, 348, z);

  // Zone label for telemetry / unit testing
  let zone: KirigakureWaterZone = 'openSea';
  if (seaGateMask >= 0.4) {
    zone = 'seaGateChannel';
  } else if (waterGateMask >= 0.35) {
    zone = 'waterGate';
  } else if (grandMask >= 0.45) {
    zone = 'grandCanal';
  } else if (feederMask >= 0.45) {
    zone = 'feederStream';
  } else if (northCrossMask >= 0.45) {
    zone = 'northCrossCanal';
  } else if (southCrossMask >= 0.45) {
    zone = 'southCrossCanal';
  } else if (z >= 225 && z <= 325) {
    zone = 'harborBay';
  }

  return { vx, vz, speed, foamMask, swellAmp, zone };
}

export interface KirigakureWaterShaderOptions {
  /** Shared uniform updated each frame via stepAmbient(elapsedSec) */
  timeUniform: { value: number };
  /** Shared atmospheric sky/fog tint uniform synced across Day/Dusk/Night */
  skyTintUniform?: { value: THREE.Color };
  /** True for merged piece canalWater materials (bridges, piers, waterfall sheets, courtyard pools) */
  isSubPieceWater?: boolean;
  /** Optional Amegakure parted-lake chasm ellipse (x=cx, y=cz, z=halfLen, w=halfWid) */
  paperChasmUniform?: { value: THREE.Vector4 };
  /** Optional Amegakure parted-lake chasm rotation (radians) */
  paperChasmRotUniform?: { value: number };
  /** 1.0 when Konan's 600 Billion Paper Bomb Chasm splits the lake open, 0.0 otherwise */
  paperChasmActiveUniform?: { value: number };
}

const KIRIGAKURE_WATER_GLSL_HELPERS = /* glsl */ `
float kiriWaterHash( vec2 p ) {
  p = fract( p * vec2( 127.1, 311.7 ) );
  p += dot( p, p + 34.23 );
  return fract( p.x * p.y );
}

float kiriWaterNoise( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  vec2 u = f * f * ( 3.0 - 2.0 * f );
  float a = kiriWaterHash( i );
  float b = kiriWaterHash( i + vec2( 1.0, 0.0 ) );
  float c = kiriWaterHash( i + vec2( 0.0, 1.0 ) );
  float d = kiriWaterHash( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}

float kiriWaterDetail( vec2 p ) {
  return kiriWaterNoise( p ) * 0.66 + kiriWaterNoise( p * 2.17 + vec2( 7.3, 4.1 ) ) * 0.34;
}

// Evaluates Kirigakure directional flow vector (xy), speed (z), and zone foam mask (w)
vec4 evalKiriWaterFlowField( vec2 xz ) {
  float absX = abs( xz.x );
  float signX = xz.x >= 0.0 ? 1.0 : -1.0;

  float grandMask = ( 1.0 - smoothstep( 10.5, 18.0, absX ) )
    * smoothstep( -110.0, -96.0, xz.y )
    * ( 1.0 - smoothstep( 260.0, 295.0, xz.y ) );

  float northCrossMask = ( 1.0 - smoothstep( 8.5, 16.0, abs( xz.y + 12.0 ) ) )
    * ( 1.0 - smoothstep( 286.0, 314.0, absX ) );

  float southCrossMask = ( 1.0 - smoothstep( 8.5, 16.0, abs( xz.y - 116.0 ) ) )
    * ( 1.0 - smoothstep( 286.0, 314.0, absX ) );

  float feederDist = min( abs( xz.x + 86.0 ), abs( xz.x - 86.0 ) );
  float feederMask = ( 1.0 - smoothstep( 6.0, 12.5, feederDist ) )
    * smoothstep( -232.0, -214.0, xz.y )
    * ( 1.0 - smoothstep( -22.0, -6.0, xz.y ) );

  float seaGateDist = length( vec2( xz.x / 18.5, ( xz.y - 290.0 ) / 34.0 ) );
  float seaGateMask = 1.0 - smoothstep( 0.45, 1.28, seaGateDist );

  float waterGateMask = max(
    1.0 - smoothstep( 6.0, 24.0, length( vec2( absX - 278.0, xz.y + 12.0 ) ) ),
    1.0 - smoothstep( 6.0, 24.0, length( vec2( absX - 278.0, xz.y - 116.0 ) ) )
  );

  float waterfallPlungeMask = max(
    1.0 - smoothstep( 4.0, 18.0, length( vec2( feederDist, xz.y + 184.0 ) ) ),
    0.72 * ( 1.0 - smoothstep( 4.0, 16.0, length( vec2( feederDist, xz.y + 155.0 ) ) ) )
  );

  vec2 rawVel = vec2( 0.14, 0.42 );
  float speed = 0.55;

  float centerLaminar = 1.0 - smoothstep( 0.0, 10.5, absX ) * 0.28;
  rawVel = mix( rawVel, vec2( 0.0, 1.0 ), grandMask );
  speed = mix( speed, 1.18 * centerLaminar + 0.12, grandMask );

  rawVel = mix( rawVel, vec2( 0.0, 1.0 ), feederMask );
  speed = max( speed, mix( 0.40, 1.38, feederMask ) );

  float crossMask = max( northCrossMask, southCrossMask );
  float centerTurn = 1.0 - smoothstep( 4.0, 22.0, absX );
  vec2 crossVel = vec2( -signX * ( 1.0 - centerTurn * 0.85 ), 0.12 + centerTurn * 0.88 );
  float crossBlend = crossMask * ( 1.0 - grandMask * 0.72 );
  rawVel = mix( rawVel, crossVel, crossBlend );
  speed = max( speed, 0.98 * ( 1.0 + waterGateMask * 0.68 ) * crossMask );

  float bayFunnelMask = smoothstep( 230.0, 255.0, xz.y ) * ( 1.0 - smoothstep( 285.0, 315.0, xz.y ) ) * ( 1.0 - seaGateMask );
  vec2 bayVel = vec2( -signX * smoothstep( 14.0, 70.0, absX ) * 0.45, 0.82 );
  rawVel = mix( rawVel, bayVel, bayFunnelMask * 0.65 );

  float funnelSign = xz.y < 290.0 ? 0.36 : -0.22;
  vec2 seaGateVel = vec2( -signX * smoothstep( 2.0, 16.0, absX ) * funnelSign, 1.0 );
  rawVel = mix( rawVel, seaGateVel, seaGateMask );
  speed = max( speed, mix( speed, 1.15 + 0.92 * seaGateMask, seaGateMask ) );

  vec2 flowDir = normalize( rawVel + vec2( 1e-5, 1e-5 ) );

  float grandEdgeFoam = grandMask * smoothstep( 6.2, 11.2, absX ) * ( 1.0 - smoothstep( 12.2, 15.2, absX ) ) * 0.62;
  float crossEdgeFoam = max(
    northCrossMask * smoothstep( 5.4, 9.6, abs( xz.y + 12.0 ) ),
    southCrossMask * smoothstep( 5.4, 9.6, abs( xz.y - 116.0 ) )
  ) * 0.56;
  float feederEdgeFoam = feederMask * smoothstep( 3.0, 6.2, feederDist ) * 0.55;
  float seaGateWake = ( 1.0 - smoothstep( 7.5, 17.5, absX ) )
    * smoothstep( 262.0, 282.0, xz.y )
    * ( 1.0 - smoothstep( 304.0, 336.0, xz.y ) )
    * ( 0.45 + 0.55 * smoothstep( 3.2, 7.8, absX ) );

  float foamMask = clamp( max(
    max( grandEdgeFoam, max( crossEdgeFoam, feederEdgeFoam ) ),
    max( max( waterGateMask * 0.84, waterfallPlungeMask * 0.95 ), seaGateWake * 0.96 )
  ), 0.0, 1.0 );

  return vec4( flowDir, speed, foamMask );
}
`;

/**
 * Attaches Kirigakure's stylized GPU flowing water shader onto a MeshStandardMaterial via onBeforeCompile.
 * Safely chains with CSM shadows (`csm.setupMaterial`) and Kirigakure layered mist (`applyLayeredMistShader`).
 */
export function applyKirigakureFlowingWaterShader(
  mat: THREE.MeshStandardMaterial,
  options: KirigakureWaterShaderOptions,
): void {
  const isSubPiece = Boolean(options.isSubPieceWater);
  const prevCompile = mat.onBeforeCompile;
  const prevCacheKey = mat.customProgramCacheKey?.bind(mat);

  mat.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) {
      prevCompile(shader, renderer);
    }

    shader.uniforms.uKiriWaterTime = options.timeUniform;
    shader.uniforms.uKiriWaterSkyTint = options.skyTintUniform ?? {
      value: new THREE.Color(0x99b3c0),
    };
    shader.uniforms.uPaperChasm = options.paperChasmUniform ?? {
      value: new THREE.Vector4(142, 294, 50, 19),
    };
    shader.uniforms.uPaperChasmRot = options.paperChasmRotUniform ?? { value: -0.24 };
    shader.uniforms.uPaperChasmActive = options.paperChasmActiveUniform ?? { value: 0 };

    // 1. Vertex shader: world coordinates, view-space tangent basis for normal perturbation, & safe outer-sea swell
    const vertexWaveCode = isSubPiece
      ? ''
      : `
      vec4 kiriSwPos = modelMatrix * vec4( transformed, 1.0 );
      float kiriSwellEnv = smoothstep( 312.0, 348.0, kiriSwPos.z );
      if ( kiriSwellEnv > 0.001 ) {
        float tSwell = uKiriWaterTime;
        float w1 = sin( kiriSwPos.z * 0.085 - tSwell * 1.45 + kiriSwPos.x * 0.028 ) * 0.095;
        float w2 = cos( kiriSwPos.x * 0.062 - kiriSwPos.z * 0.055 - tSwell * 1.15 ) * 0.055;
        float w3 = sin( ( kiriSwPos.x + kiriSwPos.z ) * 0.13 - tSwell * 2.05 ) * 0.028;
        transformed.y += ( w1 + w2 + w3 ) * kiriSwellEnv;
      }`;

    shader.vertexShader =
      `uniform float uKiriWaterTime;\nvarying vec3 vKiriWaterWorldPos;\nvarying vec3 vKiriWaterNormalWorld;\nvarying vec3 vKiriWaterViewRight;\nvarying vec3 vKiriWaterViewForward;\n` +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>${vertexWaveCode}`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 kiriWaterWp = vec4( transformed, 1.0 );
          vec3 kiriWaterWn = normal;
          #ifdef USE_INSTANCING
            kiriWaterWp = instanceMatrix * kiriWaterWp;
            kiriWaterWn = mat3( instanceMatrix ) * kiriWaterWn;
          #endif
          kiriWaterWp = modelMatrix * kiriWaterWp;
          kiriWaterWn = normalize( mat3( modelMatrix ) * kiriWaterWn );
          vKiriWaterWorldPos = kiriWaterWp.xyz;
          vKiriWaterNormalWorld = kiriWaterWn;
          vKiriWaterViewRight = normalize( ( viewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz );
          vKiriWaterViewForward = normalize( ( viewMatrix * vec4( 0.0, 0.0, 1.0, 0.0 ) ).xyz );`,
        );

    // 2. Fragment shader: world-space dual-phase flow map texture advection, directional river ribbons,
    //    Sea-Gate/Water-Gate turbulent seafoam, Fresnel mist-sky glints, & analytical ripple normals
    const fragmentHeader =
      `uniform float uKiriWaterTime;\nuniform vec3 uKiriWaterSkyTint;\nuniform vec4 uPaperChasm;\nuniform float uPaperChasmRot;\nuniform float uPaperChasmActive;\nvarying vec3 vKiriWaterWorldPos;\nvarying vec3 vKiriWaterNormalWorld;\nvarying vec3 vKiriWaterViewRight;\nvarying vec3 vKiriWaterViewForward;\n` +
      KIRIGAKURE_WATER_GLSL_HELPERS;

    // Keep canalWater sub-pieces (Academy pool, villa koi pond, canal bridge pad, waterfall sheet) faithful
    const mapFragmentReplacement = isSubPiece
      ? `#ifdef USE_MAP
          float kiriIsVertFace = 1.0 - smoothstep( 0.25, 0.65, abs( vKiriWaterNormalWorld.y ) );
          vec4 kiriMapFlow = evalKiriWaterFlowField( vKiriWaterWorldPos.xz );
          vec2 kiriBaseUv = mix( vKiriWaterWorldPos.xz * 0.068, vec2( vKiriWaterWorldPos.x * 0.16, -vKiriWaterWorldPos.y * 0.14 ), kiriIsVertFace );
          vec2 kiriAdvect = mix( kiriMapFlow.xy * kiriMapFlow.z * 0.22, vec2( 0.0, 1.35 ), kiriIsVertFace );
          float kiriP0 = fract( uKiriWaterTime * 0.34 );
          float kiriP1 = fract( uKiriWaterTime * 0.34 + 0.5 );
          float kiriPB = abs( 2.0 * kiriP0 - 1.0 );
          vec4 kiriTex0 = texture2D( map, kiriBaseUv - kiriAdvect * kiriP0 );
          vec4 kiriTex1 = texture2D( map, kiriBaseUv + vec2( 0.37, 0.61 ) - kiriAdvect * kiriP1 );
          diffuseColor *= mix( kiriTex0, kiriTex1, kiriPB );
        #endif`
      : `#ifdef USE_MAP
          vec4 kiriMapFlow = evalKiriWaterFlowField( vKiriWaterWorldPos.xz );
          vec2 kiriMapBaseUv = vKiriWaterWorldPos.xz * 0.022;
          vec2 kiriMapVel = kiriMapFlow.xy * ( 0.095 + 0.075 * kiriMapFlow.z );
          float kiriMapP0 = fract( uKiriWaterTime * 0.24 );
          float kiriMapP1 = fract( uKiriWaterTime * 0.24 + 0.5 );
          float kiriMapBlend = abs( 2.0 * kiriMapP0 - 1.0 );
          vec4 kiriMapS0 = texture2D( map, kiriMapBaseUv - kiriMapVel * kiriMapP0 );
          vec4 kiriMapS1 = texture2D( map, kiriMapBaseUv + vec2( 0.37, 0.61 ) - kiriMapVel * kiriMapP1 );
          diffuseColor *= mix( kiriMapS0, kiriMapS1, kiriMapBlend );
        #endif`;

    const colorAndFoamSnippet = isSubPiece
      ? `#include <color_fragment>
        float kiriSubVert = 1.0 - smoothstep( 0.25, 0.65, abs( vKiriWaterNormalWorld.y ) );
        vec4 kiriSubFlow = evalKiriWaterFlowField( vKiriWaterWorldPos.xz );
        if ( kiriSubVert > 0.3 ) {
          float fallCoord = vKiriWaterWorldPos.y * 0.92 + uKiriWaterTime * 4.4;
          float streamLines = smoothstep( 0.42, 0.86, kiriWaterDetail( vec2( vKiriWaterWorldPos.x * 2.2, fallCoord * 0.65 ) ) );
          float cascadeHighlight = 0.5 + 0.5 * sin( fallCoord * 2.4 + vKiriWaterWorldPos.x * 2.8 );
          float foamCurtain = clamp( streamLines * 0.68 + cascadeHighlight * 0.22, 0.0, 0.88 );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.88, 0.96, 0.98 ), foamCurtain * kiriSubVert );
        } else {
          vec2 subPerp = vec2( -kiriSubFlow.y, kiriSubFlow.x );
          float subAlong = dot( vKiriWaterWorldPos.xz, kiriSubFlow.xy ) * 0.38 - uKiriWaterTime * ( 0.85 + 0.9 * kiriSubFlow.z );
          float subAcross = dot( vKiriWaterWorldPos.xz, subPerp ) * 1.15;
          float subStreak = smoothstep( 0.56, 0.86, kiriWaterDetail( vec2( subAcross, subAlong ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.78, 0.93, 0.96 ), subStreak * 0.28 );
        }`
      : `#include <color_fragment>
        float ameChasmRimFoam = 0.0;
        if ( uPaperChasmActive > 0.5 ) {
          vec2 cd = vKiriWaterWorldPos.xz - uPaperChasm.xy;
          float cc = cos( -uPaperChasmRot );
          float cs = sin( -uPaperChasmRot );
          vec2 cl = vec2( cd.x * cc - cd.y * cs, cd.x * cs + cd.y * cc );
          float cAng = atan( cl.y, cl.x );
          float cWave = 1.0 + 0.042 * sin( cAng * 7.0 ) + 0.022 * cos( cAng * 13.0 );
          float cDist = length( vec2( cl.x / ( uPaperChasm.z * cWave ), cl.y / ( uPaperChasm.w * cWave ) ) );
          if ( cDist < 0.99 ) {
            discard;
          }
          // Churning white parted-ocean & fluttering paper-tag rim spray around the chasm lip
          ameChasmRimFoam = ( 1.0 - smoothstep( 0.99, 1.24, cDist ) ) * 0.95;
        }
        vec4 kiriFlow = evalKiriWaterFlowField( vKiriWaterWorldPos.xz );
        vec2 kiriFlowDir = kiriFlow.xy;
        vec2 kiriFlowPerp = vec2( -kiriFlowDir.y, kiriFlowDir.x );
        float kiriSpeed = kiriFlow.z;
        float kiriFoamZone = kiriFlow.w;

        // Dual-phase flow coordinates (stretches ripples smoothly along the directional current!)
        float kiriAlongCoord = dot( vKiriWaterWorldPos.xz, kiriFlowDir );
        float kiriAcrossCoord = dot( vKiriWaterWorldPos.xz, kiriFlowPerp );
        float kiriWaveWarp = kiriWaterNoise( vKiriWaterWorldPos.xz * 0.055 ) * 2.35;

        float ph0 = fract( uKiriWaterTime * 0.26 );
        float ph1 = fract( uKiriWaterTime * 0.26 + 0.5 );
        float phW = abs( 2.0 * ph0 - 1.0 );

        float flowShift0 = kiriSpeed * ph0 * 7.2;
        float flowShift1 = kiriSpeed * ph1 * 7.2;

        float streakA = kiriWaterDetail( vec2( kiriAcrossCoord * 0.52 + kiriWaveWarp * 0.25, kiriAlongCoord * 0.14 - flowShift0 ) );
        float streakB = kiriWaterDetail( vec2( kiriAcrossCoord * 0.52 + 3.7 + kiriWaveWarp * 0.25, kiriAlongCoord * 0.14 - flowShift1 + 4.1 ) );
        float flowRibbons = mix( streakA, streakB, phW );

        // Organically warped directional wave trains (eliminates grid-like specular rows)
        float wave1 = sin( kiriAlongCoord * 0.62 + kiriWaveWarp - uKiriWaterTime * ( 2.0 * kiriSpeed + 0.55 ) );
        float wave2 = sin( ( kiriAlongCoord * 0.77 + kiriAcrossCoord * 0.64 ) * 0.74 - kiriWaveWarp * 0.65 - uKiriWaterTime * ( 1.65 * kiriSpeed + 0.42 ) );
        float wave3 = sin( ( kiriAlongCoord * 0.67 - kiriAcrossCoord * 0.74 ) * 0.96 + kiriWaveWarp * 0.5 - uKiriWaterTime * ( 1.9 * kiriSpeed + 0.48 ) );
        float crestSignal = clamp( ( wave1 * 0.44 + wave2 * 0.32 + wave3 * 0.24 ) * 0.5 + 0.5, 0.0, 1.0 );

        // Subtle Land of Water depth contrast (deep emerald-teal current vs soft misty aqua crests)
        float ribbonBoost = smoothstep( 0.42, 0.84, flowRibbons );
        diffuseColor.rgb = mix( diffuseColor.rgb * 0.88, diffuseColor.rgb * 1.14 + vec3( 0.04, 0.09, 0.10 ), ribbonBoost * 0.55 + crestSignal * 0.22 );

        // Amegakure Rain-Lake upgrade: cold stormy indigo-slate tint, concentric raindrop splash rings (Ref 02) & wind-whipped wave glint streaks (Ref 06)
        float rainRings = 0.0;
        if ( uPaperChasmActive > 0.5 ) {
          vec2 rCell = floor( vKiriWaterWorldPos.xz * 0.34 );
          vec2 rLocal = fract( vKiriWaterWorldPos.xz * 0.34 ) - 0.5;
          float rSeed = kiriWaterHash( rCell );
          vec2 rOff = vec2( kiriWaterHash( rCell + 1.3 ), kiriWaterHash( rCell + 7.1 ) ) - 0.5;
          float rDist = length( rLocal - rOff * 0.36 );
          float rPhase = fract( uKiriWaterTime * 0.92 + rSeed );
          float ringRadius = rPhase * 0.42;
          float ringEdge = exp( -pow( ( rDist - ringRadius ) * 28.0, 2.0 ) ) * ( 1.0 - rPhase );
          float outerRingEdge = exp( -pow( ( rDist - ringRadius * 0.62 ) * 34.0, 2.0 ) ) * ( 1.0 - rPhase ) * 0.65;
          rainRings = clamp( ( ringEdge + outerRingEdge ) * smoothstep( 0.32, 0.9, rSeed ), 0.0, 0.72 );

          // Crisp wind-swept diagonal silver wave-crest lines across storm swells (Ref 06)
          float swellBand = sin( vKiriWaterWorldPos.x * 0.11 + vKiriWaterWorldPos.z * 0.07 + kiriWaveWarp * 1.1 - uKiriWaterTime * 1.2 );
          float silverGlint = smoothstep( 0.88, 0.99, swellBand );
          diffuseColor.rgb = mix( diffuseColor.rgb, uKiriWaterSkyTint * 0.44 + vec3( 0.03, 0.04, 0.06 ), 0.45 );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.72, 0.78, 0.86 ), rainRings * 0.48 + silverGlint * 0.22 );
        }

        // Directional flowing current highlight streaks down Grand Canal, Cross Canals & Feeder Streams
        float currentLines = smoothstep( 0.61, 0.87, flowRibbons ) * smoothstep( 0.64, 1.35, kiriSpeed );
        vec3 skyFoamTint = mix( vec3( 0.82, 0.90, 0.93 ), clamp( uKiriWaterSkyTint * 1.18 + vec3( 0.14 ), 0.0, 1.0 ), 0.65 );
        diffuseColor.rgb = mix( diffuseColor.rgb, skyFoamTint, currentLines * 0.28 );

        // Sea-Gate V-wake chevrons & bastion surge foam + Water-Gate & Quay shoreline whitewater (zero polka-dots in open bay)
        float totalFoam = 0.0;
        if ( kiriFoamZone > 0.03 ) {
          float seaGateChevron = exp( -pow( vKiriWaterWorldPos.x / 15.0, 2.0 ) )
            * smoothstep( 266.0, 286.0, vKiriWaterWorldPos.z )
            * ( 1.0 - smoothstep( 306.0, 342.0, vKiriWaterWorldPos.z ) );
          float chevronRipple = sin( ( vKiriWaterWorldPos.z - abs( vKiriWaterWorldPos.x ) * 1.35 ) * 0.85 - uKiriWaterTime * 3.8 );
          float foamNoise0 = kiriWaterNoise( vKiriWaterWorldPos.xz * 0.48 - kiriFlowDir * kiriSpeed * ph0 * 5.2 );
          float foamNoise1 = kiriWaterNoise( vKiriWaterWorldPos.xz * 0.48 + vec2( 5.3, 2.9 ) - kiriFlowDir * kiriSpeed * ph1 * 5.2 );
          float foamPattern = mix( foamNoise0, foamNoise1, phW ) * 0.62 + flowRibbons * 0.38;
          float turbulentFoam = smoothstep( 0.48, 0.76, foamPattern + seaGateChevron * chevronRipple * 0.26 ) * kiriFoamZone;
          float gateCrestFoam = smoothstep( 0.76, 0.94, crestSignal * 0.55 + flowRibbons * 0.55 ) * kiriFoamZone * 0.42;
          totalFoam = clamp( turbulentFoam * 0.88 + gateCrestFoam, 0.0, 0.86 );
        }
        totalFoam = clamp( max( totalFoam, ameChasmRimFoam ), 0.0, 0.95 );
        diffuseColor.rgb = mix( diffuseColor.rgb, skyFoamTint, totalFoam );

        // Soft grazing Fresnel sky-mist glint matching Day/Dusk/Night atmosphere
        vec3 kiriViewDirW = normalize( cameraPosition - vKiriWaterWorldPos );
        float kiriFresnel = pow( clamp( 1.0 - max( dot( kiriViewDirW, vec3( 0.0, 1.0, 0.0 ) ), 0.0 ), 0.0, 1.0 ), 3.6 );
        diffuseColor.rgb = mix( diffuseColor.rgb, skyFoamTint, kiriFresnel * ( uPaperChasmActive > 0.5 ? 0.32 : 0.24 ) );`;

    const roughnessSnippet = isSubPiece
      ? `#include <roughnessmap_fragment>
        roughnessFactor = clamp( roughnessFactor * 0.78, 0.14, 0.48 );`
      : `#include <roughnessmap_fragment>
        roughnessFactor = mix( uPaperChasmActive > 0.5 ? 0.14 : 0.19, 0.62, clamp( totalFoam * 0.90, 0.0, 1.0 ) );`;

    const normalPerturbSnippet = isSubPiece
      ? `#include <normal_fragment_maps>
        if ( abs( vKiriWaterNormalWorld.y ) > 0.6 ) {
          float sN1 = cos( vKiriWaterWorldPos.x * 1.4 + vKiriWaterWorldPos.z * 0.9 - uKiriWaterTime * 2.4 );
          float sN2 = sin( vKiriWaterWorldPos.z * 1.7 - vKiriWaterWorldPos.x * 0.8 - uKiriWaterTime * 1.9 );
          normal = normalize( normal + ( vKiriWaterViewRight * sN1 + vKiriWaterViewForward * sN2 ) * 0.065 );
        }`
      : `#include <normal_fragment_maps>
        // Warped analytical multi-angle ripples transformed safely into view space (silky glints, zero grid artifacts)
        float dWaveAlong = cos( kiriAlongCoord * 0.62 + kiriWaveWarp - uKiriWaterTime * ( 2.0 * kiriSpeed + 0.55 ) ) * 0.52
          + cos( ( kiriAlongCoord * 0.77 + kiriAcrossCoord * 0.64 ) * 0.74 - kiriWaveWarp * 0.65 - uKiriWaterTime * ( 1.65 * kiriSpeed + 0.42 ) ) * 0.36;
        float dWaveAcross = cos( ( kiriAlongCoord * 0.67 - kiriAcrossCoord * 0.74 ) * 0.96 + kiriWaveWarp * 0.5 - uKiriWaterTime * ( 1.9 * kiriSpeed + 0.48 ) ) * 0.42
          + sin( kiriAcrossCoord * 1.18 + kiriAlongCoord * 0.22 + kiriWaveWarp * 0.7 - uKiriWaterTime * 1.55 ) * 0.28;
        vec2 worldGrad = kiriFlowDir * dWaveAlong + kiriFlowPerp * dWaveAcross;
        float bumpAmp = mix( 0.052, 0.098, smoothstep( 0.65, 1.9, kiriSpeed ) );
        normal = normalize( normal + ( vKiriWaterViewRight * worldGrad.x + vKiriWaterViewForward * worldGrad.y ) * bumpAmp );`;

    shader.fragmentShader =
      fragmentHeader +
      shader.fragmentShader
        .replace('#include <map_fragment>', mapFragmentReplacement)
        .replace('#include <color_fragment>', colorAndFoamSnippet)
        .replace('#include <roughnessmap_fragment>', roughnessSnippet)
        .replace('#include <normal_fragment_maps>', normalPerturbSnippet);
  };

  mat.customProgramCacheKey = () =>
    `${prevCacheKey ? prevCacheKey() : ''}_${isSubPiece ? 'kiriSubWaterFlow_v1' : 'kiriOpenWaterFlow_v2_chasm'}`;
  mat.needsUpdate = true;
}
