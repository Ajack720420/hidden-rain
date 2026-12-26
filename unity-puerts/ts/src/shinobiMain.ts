import { ShinobiKitPuertsRuntime } from './shinobiKitLoader.js';
import { CSharpShinobiBridgeHost } from './shinobiTypes.js';

let activeRuntime: ShinobiKitPuertsRuntime | null = null;

/**
 * Entry point invoked by ShinobiPuertsBootstrap.cs in Unity.
 * Loads shinobi_master_manifest.json and spawns the requested 1:1 village layout automatically.
 */
export async function bootstrapShinobiKit(
  host: CSharpShinobiBridgeHost,
  defaultLayoutId = 'konohaGreatClansQuarter',
): Promise<ShinobiKitPuertsRuntime> {
  activeRuntime = new ShinobiKitPuertsRuntime(host);
  const { villages, pieces, layouts } = activeRuntime.manifest.totals;
  console.log(
    `[ShinobiKit Puerts] Loaded ${pieces} modular 1:1 assets across ${villages} kits and ${layouts} starter layouts.`,
  );

  if (defaultLayoutId) {
    await activeRuntime.spawnLayout(defaultLayoutId);
    console.log(`[ShinobiKit Puerts] Spawned 1:1 layout: ${defaultLayoutId}`);
  }
  return activeRuntime;
}

export function getShinobiRuntime(): ShinobiKitPuertsRuntime | null {
  return activeRuntime;
}
