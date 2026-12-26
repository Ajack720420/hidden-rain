import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHiddenRainOpenWorld, isAmeWaterAt } from './hiddenRainWorld';
import { isAmegakureWalkable } from './ameWalkPhysics';
import { resolveAmegakureVenuePortals } from './amegakureVenueInteriors';
import * as streetLifeLayout from './ameStreetLifeLayout';
import {
  AME_ASYMMETRIC_KIOSKS_AND_STALLS,
  AME_CANAL_BOAT_ROUTES,
  AME_LAUNDRY_LINES,
  AME_LIVED_IN_CLUTTER_CLUSTERS,
  AME_PARKED_BIKES_AND_CARTS,
  AME_PARKED_DELIVERY_TRUCKS,
  AME_SHOP_AWNINGS,
  AME_STREET_STEAM_VENTS,
} from './ameStreetLifeLayout';

test('zero outdoor NPC routes or stationary NPC spots exist in street life layout', () => {
  assert.equal('AME_WALKING_NPC_ROUTES' in streetLifeLayout, false);
  assert.equal('AME_STATIONARY_NPC_SPOTS' in streetLifeLayout, false);
});

test('all canal boat routes glide strictly inside Amegakure canal water', () => {
  assert.ok(AME_CANAL_BOAT_ROUTES.length >= 6);
  for (const b of AME_CANAL_BOAT_ROUTES) {
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const x = b.x0 + (b.x1 - b.x0) * t;
      const z = b.z0 + (b.z1 - b.z0) * t;
      assert.equal(
        isAmeWaterAt(x, z),
        true,
        `canal boat ${b.id} clips dry land at (${x.toFixed(1)}, ${z.toFixed(1)})`,
      );
    }
  }
});

test('all parked delivery trucks, lived-in clutter clusters & bikes sit cleanly on dry ground and never block venue portals', () => {
  const world = buildHiddenRainOpenWorld();
  const portals = resolveAmegakureVenuePortals(world.assets, world.terrain);

  assert.ok(AME_PARKED_DELIVERY_TRUCKS.length >= 5);
  assert.ok(AME_LIVED_IN_CLUTTER_CLUSTERS.length >= 60);
  assert.ok(AME_PARKED_BIKES_AND_CARTS.length >= 24);
  assert.ok(AME_ASYMMETRIC_KIOSKS_AND_STALLS.length >= 24);
  assert.ok(AME_SHOP_AWNINGS.length >= 36);
  assert.ok(AME_LAUNDRY_LINES.length >= 20);
  assert.ok(AME_STREET_STEAM_VENTS.length >= 40);

  const checkDryAndClear = (label: string, x: number, z: number, minPortalDist = 4.2) => {
    assert.equal(
      isAmegakureWalkable(world.terrain, x, z),
      true,
      `${label} sits in unwalkable water at (${x}, ${z})`,
    );
    for (const portal of portals) {
      const dist = Math.hypot(x - portal.doorwayPos.x, z - portal.doorwayPos.z);
      assert.ok(
        dist >= minPortalDist,
        `${label} too close (${dist.toFixed(1)}m) to venue portal ${portal.spec.id}`,
      );
    }
  };

  for (const truck of AME_PARKED_DELIVERY_TRUCKS) {
    checkDryAndClear(`parked truck ${truck.id}`, truck.x, truck.z, 5.0);
  }
  for (const cl of AME_LIVED_IN_CLUTTER_CLUSTERS) {
    checkDryAndClear(`clutter cluster ${cl.id}`, cl.x, cl.z, 3.8);
  }
  for (const bike of AME_PARKED_BIKES_AND_CARTS) {
    checkDryAndClear(`parked cycle ${bike.id}`, bike.x, bike.z, 3.8);
  }
  for (const kiosk of AME_ASYMMETRIC_KIOSKS_AND_STALLS) {
    checkDryAndClear(`kiosk ${kiosk.id}`, kiosk.x, kiosk.z, 4.2);
  }
});
