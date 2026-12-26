export interface CanalBoatRoute {
  id: string;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  speedMps: number;
  phase: number;
  canopyHex: number;
  hasCargo: boolean;
}

export interface ParkedDeliveryTruckSpec {
  id: string;
  x: number;
  z: number;
  rotY: number;
  bodyHex: number;
  tarpHex: number;
  hasUnloadingCrates: boolean;
}

export interface AsymmetricStreetKiosk {
  id: string;
  kind:
    | 'ramen_yatai'
    | 'umbrella_stall'
    | 'checkpoint_kiosk'
    | 'planter_island'
    | 'cargo_lean_to'
    | 'shophouse_veranda';
  x: number;
  z: number;
  rotY: number;
  width: number;
  depth: number;
  awningHex: number;
  lanternWarm: boolean;
}

export interface ShopAwningSpec {
  id: string;
  x: number;
  z: number;
  /** Outward facing yaw (0 = +Z, PI/2 = +X, -PI/2 = -X, PI = -Z) */
  rotY: number;
  width: number;
  projection: number;
  mountHeight: number;
  paletteIndex: number;
  hasNoren: boolean;
  hasLanterns: boolean;
}

export interface LaundryLineSpec {
  id: string;
  x0: number;
  y0: number;
  z0: number;
  x1: number;
  y1: number;
  z1: number;
  sag: number;
  garmentCount: number;
  seed: number;
}

export interface ParkedCycleSpec {
  id: string;
  x: number;
  z: number;
  rotY: number;
  kind: 'bicycle' | 'moped' | 'handcart';
  colorHex: number;
}

export type ClutterClusterKind =
  | 'ac_utility_corner'
  | 'gas_and_pipes'
  | 'potted_garden'
  | 'delivery_crates'
  | 'trash_and_buckets'
  | 'tarp_cargo_pallet'
  | 'umbrella_stand_corner';

export interface LivedInClutterClusterSpec {
  id: string;
  kind: ClutterClusterKind;
  x: number;
  z: number;
  rotY: number;
  seed: number;
}

export interface StreetSteamVentSpec {
  x: number;
  z: number;
  heightOffset: number;
  intensity: number;
  warm: boolean;
}

/**
 * 29 asymmetric ground-level stalls, covered yatai noodle carts, shophouse verandas, lean-to sheds
 * & mossy bamboo planter islands — clustering organically across Citadel Forecourt, Neon Market,
 * East Spire Canyon, and Grand Canal promenades.
 */
export const AME_ASYMMETRIC_KIOSKS_AND_STALLS: readonly AsymmetricStreetKiosk[] = [
  // --- CITADEL FORECOURT & CROWN PLAZA BAZAAR CLUSTERS (breaks central axial emptiness!) ---
  { id: 'cit-veranda-w1', kind: 'shophouse_veranda', x: -9.6, z: -23.5, rotY: 1.54, width: 4.6, depth: 2.2, awningHex: 0x3a4856, lanternWarm: true },
  { id: 'cit-yatai-w1', kind: 'ramen_yatai', x: -8.8, z: -31.0, rotY: 1.48, width: 3.8, depth: 2.1, awningHex: 0x8d2b2b, lanternWarm: true },
  { id: 'cit-kiosk-e1', kind: 'checkpoint_kiosk', x: 9.2, z: -27.5, rotY: -1.46, width: 3.4, depth: 2.3, awningHex: 0x354a5c, lanternWarm: false },
  { id: 'cit-veranda-e1', kind: 'shophouse_veranda', x: 9.6, z: -36.0, rotY: -1.62, width: 4.2, depth: 2.1, awningHex: 0x5c4738, lanternWarm: true },
  { id: 'cit-umbrella-w2', kind: 'umbrella_stall', x: -8.9, z: -45.5, rotY: 1.66, width: 3.5, depth: 2.1, awningHex: 0x2d4e66, lanternWarm: true },
  { id: 'cit-planter-e2', kind: 'planter_island', x: 8.6, z: -51.5, rotY: 0.16, width: 4.0, depth: 1.8, awningHex: 0x3b5848, lanternWarm: false },
  { id: 'cit-cargo-e3', kind: 'cargo_lean_to', x: 9.4, z: -69.0, rotY: -1.58, width: 3.6, depth: 2.2, awningHex: 0x5c513e, lanternWarm: true },
  // Encroaching bazaar islands inside the upper Citadel Crown Terrace Plaza (z ∈ [-106, -80])!
  { id: 'cit-plaza-yatai', kind: 'ramen_yatai', x: -7.8, z: -91.5, rotY: 1.38, width: 3.6, depth: 2.0, awningHex: 0x942f2d, lanternWarm: true },
  { id: 'cit-plaza-umbrella', kind: 'umbrella_stall', x: 8.4, z: -96.5, rotY: -1.74, width: 3.4, depth: 2.0, awningHex: 0x2e586a, lanternWarm: true },
  { id: 'cit-plaza-lean', kind: 'cargo_lean_to', x: -8.8, z: -102.0, rotY: 1.65, width: 3.5, depth: 2.1, awningHex: 0x4b5349, lanternWarm: false },
  { id: 'cit-plaza-planter', kind: 'planter_island', x: 5.8, z: -83.0, rotY: -0.22, width: 3.8, depth: 1.8, awningHex: 0x3b5848, lanternWarm: false },

  // --- NEON MARKET STREET (x = -64, clustered shop porches & dense yatai stalls!) ---
  { id: 'nm-yatai-1', kind: 'ramen_yatai', x: -57.2, z: 149.0, rotY: -1.52, width: 3.8, depth: 2.0, awningHex: 0x9b2d2d, lanternWarm: true },
  { id: 'nm-veranda-1', kind: 'shophouse_veranda', x: -72.0, z: 141.5, rotY: 1.56, width: 4.8, depth: 2.0, awningHex: 0x3b4b59, lanternWarm: true },
  { id: 'nm-umbrella-1', kind: 'umbrella_stall', x: -70.9, z: 136.0, rotY: 1.62, width: 3.6, depth: 2.0, awningHex: 0x2a566b, lanternWarm: true },
  { id: 'nm-yatai-2', kind: 'ramen_yatai', x: -70.8, z: 121.0, rotY: 1.54, width: 4.0, depth: 2.1, awningHex: 0xa63a28, lanternWarm: true },
  { id: 'nm-planter-1', kind: 'planter_island', x: -57.1, z: 108.5, rotY: 0.08, width: 1.5, depth: 3.6, awningHex: 0x3b5848, lanternWarm: false },
  { id: 'nm-veranda-2', kind: 'shophouse_veranda', x: -72.1, z: 102.0, rotY: 1.58, width: 4.5, depth: 2.0, awningHex: 0x4f4438, lanternWarm: true },
  { id: 'nm-umbrella-2', kind: 'umbrella_stall', x: -57.0, z: 89.0, rotY: -1.6, width: 3.5, depth: 2.0, awningHex: 0x7b4e2b, lanternWarm: true },
  { id: 'nm-cargo-1', kind: 'cargo_lean_to', x: -70.8, z: 71.0, rotY: 1.5, width: 3.6, depth: 2.0, awningHex: 0x45565e, lanternWarm: true },
  { id: 'nm-yatai-3', kind: 'ramen_yatai', x: -57.1, z: 54.0, rotY: -1.54, width: 3.7, depth: 2.0, awningHex: 0x942e2e, lanternWarm: true },

  // --- EAST SPIRE CANYON (x = +64, crowded lived-in tenement porches & stalls!) ---
  { id: 'sc-yatai-1', kind: 'ramen_yatai', x: 70.9, z: 146.5, rotY: -1.55, width: 3.7, depth: 2.0, awningHex: 0x96322b, lanternWarm: true },
  { id: 'sc-cargo-1', kind: 'cargo_lean_to', x: 57.1, z: 139.0, rotY: 1.62, width: 3.5, depth: 2.0, awningHex: 0x39505e, lanternWarm: false },
  { id: 'sc-veranda-1', kind: 'shophouse_veranda', x: 72.0, z: 132.0, rotY: -1.57, width: 4.6, depth: 2.0, awningHex: 0x3f4e59, lanternWarm: true },
  { id: 'sc-umbrella-1', kind: 'umbrella_stall', x: 70.8, z: 120.5, rotY: -1.49, width: 3.4, depth: 2.0, awningHex: 0x2f5a64, lanternWarm: true },
  { id: 'sc-planter-1', kind: 'planter_island', x: 57.2, z: 105.0, rotY: -0.06, width: 1.5, depth: 3.4, awningHex: 0x3b5848, lanternWarm: false },
  { id: 'sc-veranda-2', kind: 'shophouse_veranda', x: 55.8, z: 66.5, rotY: 1.57, width: 4.2, depth: 1.9, awningHex: 0x52453a, lanternWarm: true },
  { id: 'sc-yatai-2', kind: 'ramen_yatai', x: 70.9, z: 84.5, rotY: -1.6, width: 3.6, depth: 2.0, awningHex: 0x8c362c, lanternWarm: true },
  { id: 'sc-kiosk-1', kind: 'checkpoint_kiosk', x: 70.8, z: 52.0, rotY: -1.52, width: 3.2, depth: 2.1, awningHex: 0x384b5c, lanternWarm: false },

  // --- GRAND CANAL PROMENADES (x = ±24.5, canal-side fish/tea stands!) ---
  { id: 'gc-yatai-w', kind: 'ramen_yatai', x: -30.2, z: 128.0, rotY: 1.54, width: 3.5, depth: 1.9, awningHex: 0x8f2e2b, lanternWarm: true },
  { id: 'gc-umbrella-e', kind: 'umbrella_stall', x: 30.2, z: 92.0, rotY: -1.52, width: 3.5, depth: 1.9, awningHex: 0x305868, lanternWarm: true },
];

/**
 * 42 colorful weathered storefront awnings & fluttering Japanese noren doorway curtains
 * jutting organically over sidewalks at 2.9–3.6m eye-framing height.
 */
export const AME_SHOP_AWNINGS: readonly ShopAwningSpec[] = [
  // Neon Market West Side (facing +X toward x=-64 street)
  { id: 'aw-nm-w1', x: -72.8, z: 164.0, rotY: Math.PI * 0.5, width: 5.2, projection: 2.1, mountHeight: 3.2, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-w2', x: -72.8, z: 148.5, rotY: Math.PI * 0.5, width: 4.4, projection: 1.9, mountHeight: 3.0, paletteIndex: 2, hasNoren: false, hasLanterns: true },
  { id: 'aw-nm-w3', x: -72.8, z: 132.5, rotY: Math.PI * 0.5, width: 5.8, projection: 2.2, mountHeight: 3.3, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-w4', x: -72.8, z: 108.0, rotY: Math.PI * 0.5, width: 4.8, projection: 2.0, mountHeight: 3.1, paletteIndex: 3, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-w5', x: -72.8, z: 95.0, rotY: Math.PI * 0.5, width: 6.0, projection: 2.3, mountHeight: 3.35, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-w6', x: -72.8, z: 82.0, rotY: Math.PI * 0.5, width: 4.2, projection: 1.85, mountHeight: 2.95, paletteIndex: 2, hasNoren: false, hasLanterns: false },
  { id: 'aw-nm-w7', x: -72.8, z: 58.0, rotY: Math.PI * 0.5, width: 5.5, projection: 2.2, mountHeight: 3.25, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-w8', x: -72.8, z: 46.5, rotY: Math.PI * 0.5, width: 4.0, projection: 1.8, mountHeight: 3.05, paletteIndex: 1, hasNoren: false, hasLanterns: true },

  // Neon Market East Side (facing -X toward x=-64 street)
  { id: 'aw-nm-e1', x: -55.2, z: 168.0, rotY: -Math.PI * 0.5, width: 5.0, projection: 2.1, mountHeight: 3.25, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-e2', x: -55.2, z: 158.0, rotY: -Math.PI * 0.5, width: 4.2, projection: 1.85, mountHeight: 2.95, paletteIndex: 3, hasNoren: false, hasLanterns: true },
  { id: 'aw-nm-e3', x: -55.2, z: 141.5, rotY: -Math.PI * 0.5, width: 4.6, projection: 2.0, mountHeight: 3.15, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-e4', x: -55.2, z: 124.0, rotY: -Math.PI * 0.5, width: 5.0, projection: 2.15, mountHeight: 3.2, paletteIndex: 2, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-e5', x: -55.2, z: 97.5, rotY: -Math.PI * 0.5, width: 5.6, projection: 2.2, mountHeight: 3.35, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-e6', x: -55.2, z: 68.5, rotY: -Math.PI * 0.5, width: 4.6, projection: 1.95, mountHeight: 3.1, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-nm-e7', x: -55.2, z: 50.0, rotY: -Math.PI * 0.5, width: 5.2, projection: 2.1, mountHeight: 3.2, paletteIndex: 3, hasNoren: true, hasLanterns: true },

  // East Spire Canyon West Side (facing +X toward x=64 street)
  { id: 'aw-sc-w1', x: 55.2, z: 169.5, rotY: Math.PI * 0.5, width: 5.0, projection: 2.0, mountHeight: 3.2, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-w2', x: 55.2, z: 158.0, rotY: Math.PI * 0.5, width: 4.4, projection: 1.9, mountHeight: 3.0, paletteIndex: 2, hasNoren: false, hasLanterns: true },
  { id: 'aw-sc-w3', x: 55.2, z: 132.0, rotY: Math.PI * 0.5, width: 5.4, projection: 2.1, mountHeight: 3.3, paletteIndex: 3, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-w4', x: 55.2, z: 121.5, rotY: Math.PI * 0.5, width: 4.0, projection: 1.85, mountHeight: 2.95, paletteIndex: 0, hasNoren: false, hasLanterns: true },
  { id: 'aw-sc-w5', x: 55.2, z: 85.0, rotY: Math.PI * 0.5, width: 4.6, projection: 1.95, mountHeight: 3.1, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-w6', x: 55.2, z: 68.5, rotY: Math.PI * 0.5, width: 4.8, projection: 2.0, mountHeight: 3.15, paletteIndex: 2, hasNoren: false, hasLanterns: true },

  // East Spire Canyon East Side (facing -X toward x=64 street)
  { id: 'aw-sc-e1', x: 72.8, z: 164.0, rotY: -Math.PI * 0.5, width: 5.2, projection: 2.1, mountHeight: 3.25, paletteIndex: 2, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-e2', x: 72.8, z: 136.5, rotY: -Math.PI * 0.5, width: 5.6, projection: 2.2, mountHeight: 3.35, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-e3', x: 72.8, z: 128.0, rotY: -Math.PI * 0.5, width: 4.2, projection: 1.85, mountHeight: 2.95, paletteIndex: 1, hasNoren: false, hasLanterns: false },
  { id: 'aw-sc-e4', x: 72.8, z: 97.0, rotY: -Math.PI * 0.5, width: 5.4, projection: 2.15, mountHeight: 3.25, paletteIndex: 3, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-e5', x: 72.8, z: 64.0, rotY: -Math.PI * 0.5, width: 5.0, projection: 2.05, mountHeight: 3.15, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-sc-e6', x: 72.8, z: 46.5, rotY: -Math.PI * 0.5, width: 4.4, projection: 1.9, mountHeight: 3.0, paletteIndex: 0, hasNoren: true, hasLanterns: true },

  // Grand Canal Promenade Building Facades
  { id: 'aw-gc-w1', x: -32.2, z: 166.0, rotY: Math.PI * 0.5, width: 4.8, projection: 1.9, mountHeight: 3.15, paletteIndex: 1, hasNoren: true, hasLanterns: true },
  { id: 'aw-gc-w2', x: -32.2, z: 141.0, rotY: Math.PI * 0.5, width: 5.2, projection: 2.0, mountHeight: 3.2, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-gc-w3', x: -32.2, z: 102.5, rotY: Math.PI * 0.5, width: 4.6, projection: 1.85, mountHeight: 3.05, paletteIndex: 2, hasNoren: false, hasLanterns: true },
  { id: 'aw-gc-w4', x: -32.2, z: 61.5, rotY: Math.PI * 0.5, width: 5.0, projection: 1.95, mountHeight: 3.2, paletteIndex: 3, hasNoren: true, hasLanterns: true },
  { id: 'aw-gc-e1', x: 32.2, z: 156.0, rotY: -Math.PI * 0.5, width: 4.6, projection: 1.85, mountHeight: 3.1, paletteIndex: 2, hasNoren: true, hasLanterns: true },
  { id: 'aw-gc-e2', x: 32.2, z: 126.0, rotY: -Math.PI * 0.5, width: 5.2, projection: 2.0, mountHeight: 3.25, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-gc-e3', x: 32.2, z: 72.0, rotY: -Math.PI * 0.5, width: 4.8, projection: 1.9, mountHeight: 3.15, paletteIndex: 1, hasNoren: true, hasLanterns: true },

  // Citadel Forecourt Encroaching Infill Facades (low shop fronts along x ≈ ±9.4 & ±14!)
  { id: 'aw-cit-w1', x: -9.5, z: -22.5, rotY: Math.PI * 0.5, width: 4.8, projection: 1.9, mountHeight: 3.1, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-cit-w2', x: -9.5, z: -38.5, rotY: Math.PI * 0.5, width: 4.4, projection: 1.85, mountHeight: 3.0, paletteIndex: 2, hasNoren: true, hasLanterns: true },
  { id: 'aw-cit-w3', x: -9.5, z: -50.5, rotY: Math.PI * 0.5, width: 4.2, projection: 1.8, mountHeight: 2.95, paletteIndex: 1, hasNoren: false, hasLanterns: true },
  { id: 'aw-cit-e1', x: 9.5, z: -21.0, rotY: -Math.PI * 0.5, width: 4.4, projection: 1.85, mountHeight: 3.05, paletteIndex: 3, hasNoren: true, hasLanterns: true },
  { id: 'aw-cit-e2', x: 9.5, z: -33.0, rotY: -Math.PI * 0.5, width: 4.8, projection: 1.95, mountHeight: 3.15, paletteIndex: 0, hasNoren: true, hasLanterns: true },
  { id: 'aw-cit-e3', x: 9.5, z: -48.0, rotY: -Math.PI * 0.5, width: 4.2, projection: 1.8, mountHeight: 3.0, paletteIndex: 1, hasNoren: false, hasLanterns: true },
];

/**
 * 24 sagging overhead alley & tenement clotheslines strung asymmetrically between lower building stories.
 */
export const AME_LAUNDRY_LINES: readonly LaundryLineSpec[] = [
  // Neon Market crisscrossing clotheslines
  { id: 'll-nm-1', x0: -76, y0: 9.6, z0: 158, x1: -52, y1: 9.0, z1: 153, sag: 0.95, garmentCount: 6, seed: 11 },
  { id: 'll-nm-2', x0: -75, y0: 8.9, z0: 141, x1: -53, y1: 9.5, z1: 145, sag: 0.85, garmentCount: 5, seed: 23 },
  { id: 'll-nm-3', x0: -76, y0: 10.2, z0: 128, x1: -52, y1: 9.2, z1: 123, sag: 0.95, garmentCount: 6, seed: 37 },
  { id: 'll-nm-4', x0: -75, y0: 9.1, z0: 109, x1: -53, y1: 8.6, z1: 112, sag: 0.8, garmentCount: 5, seed: 49 },
  { id: 'll-nm-5', x0: -76, y0: 9.8, z0: 94, x1: -52, y1: 10.4, z1: 89, sag: 1.0, garmentCount: 6, seed: 61 },
  { id: 'll-nm-6', x0: -75, y0: 8.8, z0: 72, x1: -53, y1: 9.4, z1: 68, sag: 0.85, garmentCount: 5, seed: 73 },
  { id: 'll-nm-7', x0: -76, y0: 9.7, z0: 54, x1: -52, y1: 9.1, z1: 59, sag: 0.9, garmentCount: 6, seed: 89 },

  // East Spire Canyon tenement clotheslines
  { id: 'll-sc-1', x0: 52, y0: 9.8, z0: 162, x1: 76, y1: 9.0, z1: 156, sag: 0.95, garmentCount: 6, seed: 101 },
  { id: 'll-sc-2', x0: 53, y0: 8.9, z0: 144, x1: 75, y1: 9.6, z1: 148, sag: 0.85, garmentCount: 5, seed: 113 },
  { id: 'll-sc-3', x0: 52, y0: 10.3, z0: 127, x1: 76, y1: 9.4, z1: 122, sag: 0.95, garmentCount: 6, seed: 127 },
  { id: 'll-sc-4', x0: 53, y0: 9.1, z0: 106, x1: 75, y1: 8.7, z1: 109, sag: 0.8, garmentCount: 5, seed: 139 },
  { id: 'll-sc-5', x0: 52, y0: 9.9, z0: 86, x1: 76, y1: 10.5, z1: 82, sag: 0.95, garmentCount: 6, seed: 151 },
  { id: 'll-sc-6', x0: 53, y0: 9.2, z0: 66, x1: 75, y1: 8.8, z1: 62, sag: 0.85, garmentCount: 5, seed: 163 },
  { id: 'll-sc-7', x0: 52, y0: 9.6, z0: 49, x1: 76, y1: 10.2, z1: 53, sag: 0.9, garmentCount: 6, seed: 179 },

  // Cross-Street & Grand Canal Side-Alley Laundry Lines
  { id: 'll-cs-1', x0: -48, y0: 8.9, z0: 118, x1: -34, y1: 9.3, z1: 108, sag: 0.75, garmentCount: 5, seed: 191 },
  { id: 'll-cs-2', x0: 34, y0: 9.4, z0: 119, x1: 48, y1: 8.8, z1: 109, sag: 0.75, garmentCount: 5, seed: 211 },
  { id: 'll-cs-3', x0: -46, y0: 9.1, z0: 80, x1: -33, y1: 8.6, z1: 72, sag: 0.7, garmentCount: 5, seed: 223 },
  { id: 'll-cs-4', x0: 33, y0: 8.9, z0: 81, x1: 47, y1: 9.5, z1: 71, sag: 0.75, garmentCount: 5, seed: 239 },

  // Citadel Forecourt & Plaza Lower-Story Clotheslines (stretching cleanly between encroaching shophouses!)
  { id: 'll-cit-1', x0: -12.5, y0: 7.4, z0: -25, x1: 12.0, y1: 6.9, z1: -29, sag: 0.75, garmentCount: 6, seed: 251 },
  { id: 'll-cit-2', x0: -12.0, y0: 8.2, z0: -42, x1: 12.2, y1: 7.6, z1: -37, sag: 0.8, garmentCount: 6, seed: 263 },
  { id: 'll-cit-3', x0: -13.0, y0: 9.1, z0: -86, x1: 12.5, y1: 9.7, z1: -92, sag: 0.85, garmentCount: 5, seed: 277 },
  { id: 'll-cit-4', x0: -13.2, y0: 9.4, z0: -98, x1: 12.8, y1: 8.9, z1: -104, sag: 0.8, garmentCount: 5, seed: 293 },
];

/**
 * 30 weathered parked street bicycles, delivery mopeds & loaded market handcarts clustered
 * organically in twos and threes outside shops, vending machines, and canal corners.
 */
export const AME_PARKED_BIKES_AND_CARTS: readonly ParkedCycleSpec[] = [
  { id: 'pk-1', x: -58.4, z: 145.4, rotY: 0.22, kind: 'bicycle', colorHex: 0x3b6073 },
  { id: 'pk-2', x: -58.6, z: 144.2, rotY: -0.14, kind: 'bicycle', colorHex: 0x873832 },
  { id: 'pk-3', x: -58.1, z: 143.1, rotY: 0.31, kind: 'bicycle', colorHex: 0x52645a },
  { id: 'pk-4', x: -69.6, z: 134.8, rotY: 2.95, kind: 'moped', colorHex: 0x2d4854 },
  { id: 'pk-5', x: -69.5, z: 117.5, rotY: 0.35, kind: 'handcart', colorHex: 0x5c4632 },
  { id: 'pk-6', x: -58.3, z: 93.2, rotY: -0.28, kind: 'moped', colorHex: 0x6f3932 },
  { id: 'pk-7', x: -58.5, z: 92.1, rotY: 0.12, kind: 'bicycle', colorHex: 0x455868 },
  { id: 'pk-8', x: -69.7, z: 66.8, rotY: 0.18, kind: 'bicycle', colorHex: 0x456052 },
  { id: 'pk-9', x: -69.9, z: 65.5, rotY: -0.24, kind: 'bicycle', colorHex: 0x764336 },
  { id: 'pk-10', x: 69.6, z: 151.0, rotY: -0.24, kind: 'moped', colorHex: 0x385363 },
  { id: 'pk-11', x: 69.3, z: 149.8, rotY: 0.16, kind: 'bicycle', colorHex: 0x5b503e },
  { id: 'pk-12', x: 58.3, z: 143.5, rotY: 0.31, kind: 'bicycle', colorHex: 0x7a4236 },
  { id: 'pk-13', x: 58.1, z: 142.3, rotY: -0.11, kind: 'bicycle', colorHex: 0x34525e },
  { id: 'pk-14', x: 69.5, z: 116.8, rotY: 0.15, kind: 'handcart', colorHex: 0x564332 },
  { id: 'pk-15', x: 58.4, z: 89.4, rotY: -0.19, kind: 'bicycle', colorHex: 0x34525e },
  { id: 'pk-16', x: 69.6, z: 56.2, rotY: 2.88, kind: 'moped', colorHex: 0x4e5940 },
  { id: 'pk-17', x: -29.2, z: 132.4, rotY: 0.42, kind: 'handcart', colorHex: 0x614935 },
  { id: 'pk-18', x: -29.1, z: 123.5, rotY: -0.18, kind: 'bicycle', colorHex: 0x3b5869 },
  { id: 'pk-19', x: -29.4, z: 122.4, rotY: 0.29, kind: 'bicycle', colorHex: 0x754038 },
  { id: 'pk-20', x: 29.1, z: 96.4, rotY: 0.25, kind: 'bicycle', colorHex: 0x804238 },
  { id: 'pk-21', x: -8.6, z: -28.0, rotY: 0.46, kind: 'handcart', colorHex: 0x5d4734 },
  { id: 'pk-22', x: -8.4, z: -26.4, rotY: -0.18, kind: 'bicycle', colorHex: 0x395866 },
  { id: 'pk-23', x: 7.9, z: -31.8, rotY: -0.35, kind: 'moped', colorHex: 0x2f4352 },
  { id: 'pk-24', x: -8.3, z: -43.2, rotY: 0.16, kind: 'bicycle', colorHex: 0x475c54 },
  { id: 'pk-25', x: 8.2, z: -49.0, rotY: -0.26, kind: 'handcart', colorHex: 0x594433 },
  { id: 'pk-26', x: -7.1, z: -87.8, rotY: 0.62, kind: 'handcart', colorHex: 0x5c4734 },
  { id: 'pk-27', x: 7.4, z: -93.2, rotY: -0.42, kind: 'bicycle', colorHex: 0x415b6a },
  { id: 'pk-28', x: 7.7, z: -94.3, rotY: -0.15, kind: 'bicycle', colorHex: 0x7a3d34 },
  { id: 'pk-29', x: -70.6, z: 159.4, rotY: 0.22, kind: 'moped', colorHex: 0x3a4d5c },
  { id: 'pk-30', x: 58.2, z: 62.5, rotY: -0.28, kind: 'bicycle', colorHex: 0x475d52 },
];

/**
 * 74 clustered lived-in doorway, alley & curb clutter vignettes:
 * outdoor AC condenser units + PVC pipes, chained propane tanks, collections of potted plants/ferns,
 * stacked colorful plastic drink crates, rain-tarped pallets, tied garbage bags, and full wet umbrella stands.
 */
export const AME_LIVED_IN_CLUTTER_CLUSTERS: readonly LivedInClutterClusterSpec[] = [
  // --- CITADEL FORECOURT & PLAZA CLUTTER ---
  { id: 'cl-cit-1', kind: 'delivery_crates', x: -7.6, z: -24.2, rotY: 0.18, seed: 1 },
  { id: 'cl-cit-2', kind: 'potted_garden', x: -8.6, z: -21.8, rotY: 1.54, seed: 2 },
  { id: 'cl-cit-3', kind: 'umbrella_stand_corner', x: -9.1, z: -29.2, rotY: 1.52, seed: 3 },
  { id: 'cl-cit-4', kind: 'gas_and_pipes', x: -9.6, z: -33.6, rotY: 1.57, seed: 4 },
  { id: 'cl-cit-5', kind: 'tarp_cargo_pallet', x: 8.2, z: -23.5, rotY: -0.28, seed: 5 },
  { id: 'cl-cit-6', kind: 'ac_utility_corner', x: 9.6, z: -25.2, rotY: -1.57, seed: 6 },
  { id: 'cl-cit-7', kind: 'trash_and_buckets', x: 8.6, z: -34.2, rotY: -1.45, seed: 7 },
  { id: 'cl-cit-8', kind: 'potted_garden', x: 9.0, z: -38.8, rotY: -1.57, seed: 8 },
  { id: 'cl-cit-9', kind: 'delivery_crates', x: -8.5, z: -48.2, rotY: 0.42, seed: 9 },
  { id: 'cl-cit-10', kind: 'ac_utility_corner', x: -9.5, z: -52.5, rotY: 1.57, seed: 10 },
  { id: 'cl-cit-11', kind: 'tarp_cargo_pallet', x: 7.8, z: -44.2, rotY: -0.19, seed: 11 },
  { id: 'cl-cit-12', kind: 'gas_and_pipes', x: 9.4, z: -54.5, rotY: -1.57, seed: 12 },
  { id: 'cl-cit-13', kind: 'potted_garden', x: -7.5, z: -83.5, rotY: 1.2, seed: 13 },
  { id: 'cl-cit-14', kind: 'delivery_crates', x: -8.9, z: -89.2, rotY: 0.35, seed: 14 },
  { id: 'cl-cit-15', kind: 'tarp_cargo_pallet', x: 7.4, z: -88.2, rotY: -0.32, seed: 15 },
  { id: 'cl-cit-16', kind: 'trash_and_buckets', x: -9.8, z: -99.5, rotY: 1.5, seed: 16 },
  { id: 'cl-cit-17', kind: 'umbrella_stand_corner', x: 8.6, z: -99.0, rotY: -1.57, seed: 17 },
  { id: 'cl-cit-18', kind: 'gas_and_pipes', x: 9.5, z: -103.5, rotY: -1.57, seed: 18 },
  { id: 'cl-cit-19', kind: 'potted_garden', x: -8.4, z: -106.5, rotY: 1.5, seed: 19 },
  { id: 'cl-cit-20', kind: 'ac_utility_corner', x: -10.8, z: -72.0, rotY: 1.57, seed: 20 },
  // Foreground curbside vignette clusters along Citadel Forecourt curbs
  { id: 'cl-cit-21', kind: 'delivery_crates', x: 6.4, z: -29.5, rotY: -0.24, seed: 75 },
  { id: 'cl-cit-22', kind: 'potted_garden', x: 6.8, z: -33.2, rotY: -1.52, seed: 76 },
  { id: 'cl-cit-23', kind: 'trash_and_buckets', x: -6.4, z: -33.8, rotY: 1.48, seed: 77 },
  { id: 'cl-cit-24', kind: 'umbrella_stand_corner', x: 7.4, z: -26.2, rotY: -1.55, seed: 78 },

  // --- NEON MARKET DOORSTEP & ALLEY CLUTTER (x = -73..-55, z = 46..174) ---
  { id: 'cl-nm-1', kind: 'potted_garden', x: -71.8, z: 166.5, rotY: 1.57, seed: 21 },
  { id: 'cl-nm-2', kind: 'delivery_crates', x: -57.2, z: 164.0, rotY: -0.18, seed: 22 },
  { id: 'cl-nm-3', kind: 'trash_and_buckets', x: -71.5, z: 158.0, rotY: 1.5, seed: 23 },
  { id: 'cl-nm-4', kind: 'ac_utility_corner', x: -56.4, z: 155.5, rotY: -1.57, seed: 24 },
  { id: 'cl-nm-5', kind: 'gas_and_pipes', x: -56.6, z: 146.5, rotY: -1.57, seed: 25 },
  { id: 'cl-nm-6', kind: 'umbrella_stand_corner', x: -71.6, z: 146.0, rotY: 1.57, seed: 26 },
  { id: 'cl-nm-7', kind: 'potted_garden', x: -71.6, z: 132.5, rotY: 1.57, seed: 27 },
  { id: 'cl-nm-8', kind: 'delivery_crates', x: -57.4, z: 141.0, rotY: 0.24, seed: 28 },
  { id: 'cl-nm-9', kind: 'tarp_cargo_pallet', x: -71.0, z: 127.0, rotY: 0.36, seed: 29 },
  { id: 'cl-nm-10', kind: 'trash_and_buckets', x: -56.8, z: 123.5, rotY: -1.57, seed: 30 },
  { id: 'cl-nm-11', kind: 'gas_and_pipes', x: -71.5, z: 118.0, rotY: 1.57, seed: 31 },
  { id: 'cl-nm-12', kind: 'ac_utility_corner', x: -56.4, z: 103.5, rotY: -1.57, seed: 32 },
  { id: 'cl-nm-13', kind: 'potted_garden', x: -71.8, z: 98.0, rotY: 1.57, seed: 33 },
  { id: 'cl-nm-14', kind: 'umbrella_stand_corner', x: -56.6, z: 95.5, rotY: -1.57, seed: 34 },
  { id: 'cl-nm-15', kind: 'delivery_crates', x: -71.0, z: 88.5, rotY: 0.14, seed: 35 },
  { id: 'cl-nm-16', kind: 'tarp_cargo_pallet', x: -57.2, z: 82.0, rotY: -0.22, seed: 36 },
  { id: 'cl-nm-17', kind: 'ac_utility_corner', x: -71.6, z: 68.5, rotY: 1.57, seed: 37 },
  { id: 'cl-nm-18', kind: 'potted_garden', x: -56.6, z: 66.5, rotY: -1.57, seed: 38 },
  { id: 'cl-nm-19', kind: 'trash_and_buckets', x: -71.4, z: 58.5, rotY: 1.57, seed: 39 },
  { id: 'cl-nm-20', kind: 'delivery_crates', x: -57.3, z: 58.0, rotY: 0.32, seed: 40 },
  { id: 'cl-nm-21', kind: 'gas_and_pipes', x: -56.4, z: 51.2, rotY: -1.57, seed: 41 },
  { id: 'cl-nm-22', kind: 'umbrella_stand_corner', x: -71.6, z: 47.0, rotY: 1.57, seed: 42 },

  // --- EAST SPIRE CANYON DOORSTEP & ALLEY CLUTTER (x = 55..73, z = 46..174) ---
  { id: 'cl-sc-1', kind: 'potted_garden', x: 56.5, z: 168.0, rotY: 1.57, seed: 43 },
  { id: 'cl-sc-2', kind: 'delivery_crates', x: 71.2, z: 163.5, rotY: -0.25, seed: 44 },
  { id: 'cl-sc-3', kind: 'ac_utility_corner', x: 56.4, z: 158.0, rotY: 1.57, seed: 45 },
  { id: 'cl-sc-4', kind: 'trash_and_buckets', x: 71.4, z: 156.5, rotY: -1.57, seed: 46 },
  { id: 'cl-sc-5', kind: 'gas_and_pipes', x: 71.5, z: 143.5, rotY: -1.57, seed: 47 },
  { id: 'cl-sc-6', kind: 'tarp_cargo_pallet', x: 57.2, z: 146.5, rotY: 0.18, seed: 48 },
  { id: 'cl-sc-7', kind: 'umbrella_stand_corner', x: 71.4, z: 129.0, rotY: -1.57, seed: 49 },
  { id: 'cl-sc-8', kind: 'potted_garden', x: 56.6, z: 129.5, rotY: 1.57, seed: 50 },
  { id: 'cl-sc-9', kind: 'delivery_crates', x: 71.0, z: 124.5, rotY: 0.34, seed: 51 },
  { id: 'cl-sc-10', kind: 'ac_utility_corner', x: 56.4, z: 122.0, rotY: 1.57, seed: 52 },
  { id: 'cl-sc-11', kind: 'trash_and_buckets', x: 71.4, z: 103.5, rotY: -1.57, seed: 53 },
  { id: 'cl-sc-12', kind: 'potted_garden', x: 56.6, z: 100.5, rotY: 1.57, seed: 54 },
  { id: 'cl-sc-13', kind: 'tarp_cargo_pallet', x: 70.8, z: 93.0, rotY: -0.26, seed: 55 },
  { id: 'cl-sc-14', kind: 'gas_and_pipes', x: 71.5, z: 81.5, rotY: -1.57, seed: 56 },
  { id: 'cl-sc-15', kind: 'delivery_crates', x: 57.2, z: 84.0, rotY: 0.19, seed: 57 },
  { id: 'cl-sc-16', kind: 'umbrella_stand_corner', x: 71.4, z: 68.5, rotY: -1.57, seed: 58 },
  { id: 'cl-sc-17', kind: 'potted_garden', x: 56.6, z: 63.5, rotY: 1.57, seed: 59 },
  { id: 'cl-sc-18', kind: 'ac_utility_corner', x: 71.6, z: 61.0, rotY: -1.57, seed: 60 },
  { id: 'cl-sc-19', kind: 'trash_and_buckets', x: 56.8, z: 48.0, rotY: 1.57, seed: 61 },
  { id: 'cl-sc-20', kind: 'delivery_crates', x: 71.2, z: 47.0, rotY: -0.15, seed: 62 },

  // --- GRAND CANAL QUAYS & PROMENADE CLUTTER ---
  { id: 'cl-gc-1', kind: 'tarp_cargo_pallet', x: -30.5, z: 158.0, rotY: 0.25, seed: 63 },
  { id: 'cl-gc-2', kind: 'delivery_crates', x: -30.2, z: 141.5, rotY: -0.18, seed: 64 },
  { id: 'cl-gc-3', kind: 'potted_garden', x: -31.2, z: 122.0, rotY: 1.57, seed: 65 },
  { id: 'cl-gc-4', kind: 'trash_and_buckets', x: -30.8, z: 98.0, rotY: 1.57, seed: 66 },
  { id: 'cl-gc-5', kind: 'ac_utility_corner', x: -31.4, z: 64.0, rotY: 1.57, seed: 67 },
  { id: 'cl-gc-6', kind: 'tarp_cargo_pallet', x: 30.4, z: 152.0, rotY: -0.3, seed: 68 },
  { id: 'cl-gc-7', kind: 'delivery_crates', x: 30.2, z: 126.0, rotY: 0.22, seed: 69 },
  { id: 'cl-gc-8', kind: 'potted_garden', x: 31.2, z: 86.0, rotY: -1.57, seed: 70 },
  { id: 'cl-gc-9', kind: 'gas_and_pipes', x: 31.4, z: 68.0, rotY: -1.57, seed: 71 },
  { id: 'cl-gc-10', kind: 'umbrella_stand_corner', x: -31.2, z: 167.0, rotY: 1.57, seed: 72 },
  { id: 'cl-gc-11', kind: 'potted_garden', x: 31.2, z: 162.0, rotY: -1.57, seed: 73 },
  { id: 'cl-gc-12', kind: 'trash_and_buckets', x: 30.8, z: 118.0, rotY: -1.57, seed: 74 },
  // Extra foreground sidewalk curb clusters in Neon Market & Spire Canyon (x = ±58..70, z = 142..153)
  { id: 'cl-nm-23', kind: 'potted_garden', x: -58.2, z: 152.2, rotY: -1.54, seed: 79 },
  { id: 'cl-nm-24', kind: 'delivery_crates', x: -69.5, z: 147.8, rotY: 0.28, seed: 80 },
  { id: 'cl-nm-25', kind: 'trash_and_buckets', x: -58.4, z: 143.5, rotY: -1.5, seed: 81 },
  { id: 'cl-sc-21', kind: 'potted_garden', x: 58.3, z: 151.0, rotY: 1.54, seed: 82 },
  { id: 'cl-sc-22', kind: 'delivery_crates', x: 69.6, z: 143.5, rotY: -0.22, seed: 83 },
  { id: 'cl-sc-23', kind: 'trash_and_buckets', x: 58.4, z: 148.2, rotY: 1.5, seed: 84 },
];

/**
 * 8 unmanned lantern-lit covered canal sampans & cargo barges gently moored/drifting inside
 * the Grand Central Canal and Cross-City Sluice Canal (zero human boatmen!).
 */
export const AME_CANAL_BOAT_ROUTES: readonly CanalBoatRoute[] = [
  { id: 'boat-gc-1', x0: -1.9, z0: 178, x1: -1.9, z1: 38, speedMps: 0.45, phase: 0.38, canopyHex: 0x3b4856, hasCargo: true },
  { id: 'boat-gc-2', x0: -1.9, z0: 178, x1: -1.9, z1: 38, speedMps: 0.4, phase: 0.78, canopyHex: 0x5c3636, hasCargo: true },
  { id: 'boat-gc-3', x0: 1.9, z0: 38, x1: 1.9, z1: 178, speedMps: 0.42, phase: 0.16, canopyHex: 0x334d54, hasCargo: true },
  { id: 'boat-gc-4', x0: 1.9, z0: 38, x1: 1.9, z1: 178, speedMps: 0.38, phase: 0.64, canopyHex: 0x4c4238, hasCargo: true },

  { id: 'boat-cc-1', x0: -176, z0: 12.2, x1: 176, z1: 12.2, speedMps: 0.46, phase: 0.14, canopyHex: 0x3b4856, hasCargo: true },
  { id: 'boat-cc-2', x0: -176, z0: 12.2, x1: 176, z1: 12.2, speedMps: 0.41, phase: 0.64, canopyHex: 0x593938, hasCargo: true },
  { id: 'boat-cc-3', x0: 176, z0: 21.8, x1: -176, z1: 21.8, speedMps: 0.44, phase: 0.35, canopyHex: 0x36514f, hasCargo: true },
  { id: 'boat-cc-4', x0: 176, z0: 21.8, x1: -176, z1: 21.8, speedMps: 0.39, phase: 0.85, canopyHex: 0x4d453b, hasCargo: true },
];

/**
 * 6 retro 3-wheel Amegakure delivery trikes ("三輪トラック") parked crookedly at curbs
 * beside yatai stalls, alleys, and Citadel Forecourt shops with parking lamps & unloaded crates (NO ghost drivers!).
 */
export const AME_PARKED_DELIVERY_TRUCKS: readonly ParkedDeliveryTruckSpec[] = [
  { id: 'trk-nm-1', x: -67.5, z: 139.0, rotY: 3.08, bodyHex: 0x3a545f, tarpHex: 0x4a5244, hasUnloadingCrates: true },
  { id: 'trk-nm-2', x: -67.8, z: 98.5, rotY: 3.04, bodyHex: 0x5c4138, tarpHex: 0x3e4b52, hasUnloadingCrates: true },
  { id: 'trk-sc-1', x: 67.6, z: 136.0, rotY: -0.14, bodyHex: 0x3c4d44, tarpHex: 0x524c41, hasUnloadingCrates: true },
  { id: 'trk-sc-2', x: 60.2, z: 85.0, rotY: 3.22, bodyHex: 0x4a4554, tarpHex: 0x454e52, hasUnloadingCrates: true },
  { id: 'trk-cit-1', x: 4.5, z: -43.5, rotY: 3.02, bodyHex: 0x3b4d58, tarpHex: 0x4b5346, hasUnloadingCrates: true },
  { id: 'trk-gc-1', x: -27.2, z: 128.5, rotY: 0.08, bodyHex: 0x52403a, tarpHex: 0x3f4c48, hasUnloadingCrates: true },
];

/**
 * 45+ dense street-level steam vents rising from manhole covers, ramen cauldrons,
 * roadside AC/exhaust pipes, storm grates, and Citadel drainage trenches.
 */
export const AME_STREET_STEAM_VENTS: readonly StreetSteamVentSpec[] = [
  // Neon Market ramen stalls & manhole grates
  { x: -57.4, z: 149.0, heightOffset: 1.15, intensity: 1.3, warm: true },
  { x: -70.6, z: 121.0, heightOffset: 1.15, intensity: 1.3, warm: true },
  { x: -57.2, z: 54.0, heightOffset: 1.15, intensity: 1.25, warm: true },
  { x: -61.5, z: 152.0, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: -66.5, z: 136.0, heightOffset: 0.15, intensity: 1.1, warm: false },
  { x: -61.8, z: 114.0, heightOffset: 0.12, intensity: 1.2, warm: false },
  { x: -66.4, z: 96.0, heightOffset: 0.15, intensity: 1.1, warm: true },
  { x: -61.6, z: 76.0, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: -54.2, z: 133.0, heightOffset: 1.3, intensity: 1.35, warm: true },
  { x: -54.8, z: 130.5, heightOffset: 0.6, intensity: 1.2, warm: true },
  { x: -74.0, z: 103.5, heightOffset: 1.1, intensity: 1.25, warm: true },
  { x: -53.8, z: 99.5, heightOffset: 1.1, intensity: 1.2, warm: true },
  { x: -74.0, z: 66.5, heightOffset: 1.1, intensity: 1.2, warm: true },
  { x: -69.5, z: 162.0, heightOffset: 0.2, intensity: 1.0, warm: false },
  { x: -58.5, z: 82.0, heightOffset: 0.2, intensity: 1.0, warm: false },

  // Citadel Forecourt & Plaza drainage trenches, yatai stalls & grates
  { x: -8.8, z: -31.0, heightOffset: 1.15, intensity: 1.3, warm: true },
  { x: -7.8, z: -91.5, heightOffset: 1.15, intensity: 1.3, warm: true },
  { x: -4.2, z: -26.5, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: 4.8, z: -34.0, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: -5.4, z: -48.5, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: 4.8, z: -61.0, heightOffset: 0.12, intensity: 1.2, warm: false },
  { x: -6.2, z: -72.0, heightOffset: 0.15, intensity: 1.15, warm: false },
  { x: 6.4, z: -84.0, heightOffset: 0.15, intensity: 1.2, warm: false },
  { x: -6.6, z: -98.0, heightOffset: 0.15, intensity: 1.15, warm: false },
  { x: 7.4, z: -108.0, heightOffset: 0.15, intensity: 1.1, warm: false },
  { x: -2.2, z: -18.5, heightOffset: 0.12, intensity: 1.1, warm: false },
  { x: 9.2, z: -44.0, heightOffset: 0.6, intensity: 1.05, warm: false },

  // East Spire Canyon street grates, tenement vents & yatai stalls
  { x: 70.6, z: 146.5, heightOffset: 1.15, intensity: 1.3, warm: true },
  { x: 70.6, z: 84.5, heightOffset: 1.15, intensity: 1.25, warm: true },
  { x: 61.5, z: 152.0, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: 66.4, z: 134.0, heightOffset: 0.15, intensity: 1.2, warm: false },
  { x: 61.6, z: 114.0, heightOffset: 0.12, intensity: 1.15, warm: false },
  { x: 66.5, z: 95.0, heightOffset: 0.15, intensity: 1.15, warm: false },
  { x: 61.8, z: 76.0, heightOffset: 0.12, intensity: 1.2, warm: false },
  { x: 66.2, z: 57.0, heightOffset: 0.15, intensity: 1.1, warm: false },
  { x: 58.2, z: 124.0, heightOffset: 0.35, intensity: 1.05, warm: false },
  { x: 69.8, z: 68.0, heightOffset: 0.35, intensity: 1.05, warm: false },

  // Grand Canal Promenades, pipe manifolds & quay vents
  { x: -30.0, z: 128.0, heightOffset: 1.15, intensity: 1.25, warm: true },
  { x: -21.0, z: 142.0, heightOffset: 0.15, intensity: 1.15, warm: false },
  { x: -20.4, z: 114.0, heightOffset: 0.25, intensity: 1.2, warm: false },
  { x: -20.8, z: 86.0, heightOffset: 0.25, intensity: 1.1, warm: false },
  { x: -20.5, z: 58.0, heightOffset: 0.25, intensity: 1.15, warm: false },
  { x: 20.6, z: 138.0, heightOffset: 0.25, intensity: 1.15, warm: false },
  { x: 20.8, z: 102.0, heightOffset: 0.25, intensity: 1.2, warm: false },
  { x: 20.5, z: 72.0, heightOffset: 0.25, intensity: 1.1, warm: false },
  { x: -19.2, z: 162.0, heightOffset: 0.85, intensity: 1.1, warm: false },
  { x: 19.2, z: 122.0, heightOffset: 0.85, intensity: 1.1, warm: false },
];

/**
 * Pure position & heading evaluator for any polyline route (supports ping-pong or closed loop).
 */
export function evaluatePolylineRoute(
  points: ReadonlyArray<readonly [number, number]>,
  loop: boolean,
  speedMps: number,
  phase: number,
  elapsedSec: number,
): { x: number; z: number; headingRad: number } {
  if (points.length < 2) {
    const p = points[0] ?? [0, 0];
    return { x: p[0], z: p[1], headingRad: 0 };
  }
  const segLens: number[] = [];
  let totalLen = 0;
  const count = loop ? points.length : points.length - 1;
  for (let i = 0; i < count; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen <= 1e-4) {
    return { x: points[0][0], z: points[0][1], headingRad: 0 };
  }

  const cycleLen = loop ? totalLen : totalLen * 2;
  let d = (((elapsedSec * speedMps + phase * cycleLen) % cycleLen) + cycleLen) % cycleLen;
  let reverse = false;
  if (!loop && d > totalLen) {
    d = cycleLen - d;
    reverse = true;
  }

  let acc = 0;
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (d <= acc + len || i === segLens.length - 1) {
      const t = len > 1e-4 ? Math.max(0, Math.min(1, (d - acc) / len)) : 0;
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      const dx = reverse ? a[0] - b[0] : b[0] - a[0];
      const dz = reverse ? a[1] - b[1] : b[1] - a[1];
      return { x, z, headingRad: Math.atan2(dx, dz) };
    }
    acc += len;
  }
  return { x: points[0][0], z: points[0][1], headingRad: 0 };
}
