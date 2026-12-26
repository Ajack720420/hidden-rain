import { UnityCoordinateMode, UnityTransformSpec } from './shinobiTypes.js';

/**
 * Exact 1:1 Three.js / glTF 2.0 -> Unity (glTFast) modular grid transform converter.
 * Matches Shinobi Villages 3D Studio's 6.0m grid and right-to-left handedness conversion identically.
 */
export function gridToUnityTransform(
  gx: number,
  gz: number,
  rot: 0 | 1 | 2 | 3,
  gridUnitMeters = 6,
  coordinateMode: UnityCoordinateMode = 'gltfast',
): UnityTransformSpec {
  const normRot = (((rot % 4) + 4) % 4) as 0 | 1 | 2 | 3;
  if (coordinateMode === 'unityDirect') {
    return {
      position: { x: gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
      rotationEulerDeg: { x: 0, y: normRot * 90, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
  }
  return {
    position: { x: -gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
    rotationEulerDeg: { x: 0, y: ((4 - normRot) % 4) * 90, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}
