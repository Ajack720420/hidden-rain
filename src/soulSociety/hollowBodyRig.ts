import * as THREE from 'three';
import { HollowArchetypeId } from './hollowDNA';
import { evaluateBiteChompCycle } from './hollowJawRig';

/**
 * Articulated arm / pedipalp joint chain (Shoulder -> Elbow -> Hand/Weapon).
 * Every pivot is anchored at its exact anatomical joint center so exported .glb models
 * can be animated directly in Blender, Unity, Unreal Engine, Godot, or Roblox.
 */
export interface ArticulatedArmChain {
  id: string;
  side: -1 | 1;
  tier: 'primary' | 'secondary' | 'pedipalp';
  shoulderPivot: THREE.Group;
  elbowPivot: THREE.Group;
  handPivot: THREE.Group;
}

/**
 * Articulated leg joint chain covering bipedal, digitigrade, quadruped, and 8-legged arachnid legs.
 */
export interface ArticulatedLegChain {
  id: string;
  side: -1 | 1;
  kind: 'biped' | 'quadFront' | 'quadBack' | 'arachnid';
  /** 0..3 front-to-back ordering for multi-legged alternating gaits. */
  pairIndex: number;
  hipPivot: THREE.Group;
  kneePivot: THREE.Group;
  hockPivot?: THREE.Group;
  anklePivot: THREE.Group;
}

/**
 * Articulated wing joint chain (Shoulder -> Elbow/Outer Blade).
 */
export interface ArticulatedWingChain {
  id: string;
  side: -1 | 1;
  shoulderPivot: THREE.Group;
  elbowPivot: THREE.Group;
}

/**
 * Articulated segmented tail or serpent-coil chain (`Seg00 -> Seg01 -> ... -> Tip`).
 */
export interface ArticulatedTailChain {
  id: string;
  side: -1 | 0 | 1;
  kind: 'serpentCoil' | 'whip' | 'club' | 'blade' | 'stinger' | 'fork' | 'reptile';
  segments: THREE.Group[];
}

export interface HollowBodyRig {
  archetype: HollowArchetypeId;
  torsoGroup: THREE.Group;
  neckPivot: THREE.Group;
  arms: ArticulatedArmChain[];
  legs: ArticulatedLegChain[];
  wings: ArticulatedWingChain[];
  tailChains: ArticulatedTailChain[];
  abdomenPivot?: THREE.Group;
  capePivot?: THREE.Group;
}

export type HollowBodyAnimMode = 'idle' | 'walk' | 'attack' | 'bite' | 'quickBite';

export interface HollowBodyRigManifest {
  archetype: HollowArchetypeId;
  torso: string;
  neck: string;
  arms: Array<{ id: string; shoulder: string; elbow: string; hand: string }>;
  legs: Array<{ id: string; hip: string; knee: string; hock?: string; ankle: string }>;
  wings: Array<{ id: string; shoulder: string; elbow: string }>;
  tailChains: Array<{ id: string; segments: string[] }>;
  abdomen?: string;
  cape?: string;
}

export function buildHollowBodyRigManifest(rig: HollowBodyRig): HollowBodyRigManifest {
  return {
    archetype: rig.archetype,
    torso: rig.torsoGroup.name,
    neck: rig.neckPivot.name,
    arms: rig.arms.map((a) => ({
      id: a.id,
      shoulder: a.shoulderPivot.name,
      elbow: a.elbowPivot.name,
      hand: a.handPivot.name,
    })),
    legs: rig.legs.map((l) => ({
      id: l.id,
      hip: l.hipPivot.name,
      knee: l.kneePivot.name,
      ...(l.hockPivot ? { hock: l.hockPivot.name } : {}),
      ankle: l.anklePivot.name,
    })),
    wings: rig.wings.map((w) => ({
      id: w.id,
      shoulder: w.shoulderPivot.name,
      elbow: w.elbowPivot.name,
    })),
    tailChains: rig.tailChains.map((tc) => ({
      id: tc.id,
      segments: tc.segments.map((s) => s.name),
    })),
    ...(rig.abdomenPivot ? { abdomen: rig.abdomenPivot.name } : {}),
    ...(rig.capePivot ? { cape: rig.capePivot.name } : {}),
  };
}

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function easeOutQuart(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 4);
}

function easeInExpo(t: number): number {
  const c = clamp01(t);
  return c === 0 ? 0 : Math.pow(2, 10 * (c - 1));
}

/** Sharpened anime wave: snappy fast transitions with crisp posed holds at extremes. */
function animeWave(rad: number, sharpness = 0.62): number {
  const s = Math.sin(rad);
  return Math.sign(s) * Math.pow(Math.abs(s), sharpness);
}

/**
 * Resets every articulated body joint pivot AND `Body_Torso` root transform cleanly
 * back to its exact rest pose `(0, 0, 0)`.
 */
export function resetHollowBodyPose(rig: HollowBodyRig): void {
  rig.torsoGroup.position.set(0, 0, 0);
  rig.torsoGroup.rotation.set(0, 0, 0);
  rig.neckPivot.rotation.set(0, 0, 0);
  if (rig.abdomenPivot) rig.abdomenPivot.rotation.set(0, 0, 0);
  if (rig.capePivot) rig.capePivot.rotation.set(0, 0, 0);

  for (const arm of rig.arms) {
    arm.shoulderPivot.rotation.set(0, 0, 0);
    arm.elbowPivot.rotation.set(0, 0, 0);
    arm.handPivot.rotation.set(0, 0, 0);
  }
  for (const leg of rig.legs) {
    leg.hipPivot.rotation.set(0, 0, 0);
    leg.kneePivot.rotation.set(0, 0, 0);
    if (leg.hockPivot) leg.hockPivot.rotation.set(0, 0, 0);
    leg.anklePivot.rotation.set(0, 0, 0);
  }
  for (const wing of rig.wings) {
    wing.shoulderPivot.rotation.set(0, 0, 0);
    wing.elbowPivot.rotation.set(0, 0, 0);
  }
  for (const tc of rig.tailChains) {
    for (const seg of tc.segments) {
      seg.rotation.set(0, 0, 0);
    }
  }
}

/**
 * Applies a shonen-anime-coded full-body procedural animation pose at normalized phase `phase01` in [0, 1).
 *
 * Modes:
 * - `idle`: Menacing feral predator breathing, ragged chest heave, claw twitch, sharp tail flicks.
 * - `walk`: Heavy, aggressive shonen stalk/charge with stomp-weight torso drops, shoulder counter-torque,
 *           bounding feline trot (quadrupeds), razor-fast 8-leg spider skitter (arachnid), and cobra slither (serpent).
 * - `attack`: 3-hit shonen berserker combo (coiled windup -> overhead cleave -> reverse cross-rend ->
 *             explosive dual/quad-arm + tail/wing slam finisher with hit-stop shudder!).
 * - `bite` / `quickBite`: Full-body savage predator lunge + bone-crushing chomp + death-roll head/torso thrash
 *                         100% phase-synchronized with `evaluateBiteChompCycle`!
 */
export function applyHollowBodyPose(
  rig: HollowBodyRig,
  mode: HollowBodyAnimMode,
  phase01: number,
): void {
  const p = ((phase01 % 1) + 1) % 1;
  const tau = p * Math.PI * 2;
  const sinT = Math.sin(tau);
  const cosT = Math.cos(tau);
  const isSerpent = rig.archetype === 'serpentWyrm';
  const isArachnid = rig.archetype === 'arachnidStalker';
  const isQuad = rig.archetype === 'quadrupedBeast';

  // Reset torso baseline before applying mode offsets
  rig.torsoGroup.position.set(0, 0, 0);
  rig.torsoGroup.rotation.set(0, 0, 0);

  // ============================================================================
  // 1. BITE & QUICK-BITE: SAVAGE FULL-BODY SHONEN PREDATOR LUNGE + DEATH-ROLL!
  // ============================================================================
  if (mode === 'bite' || mode === 'quickBite') {
    const sample =
      mode === 'bite'
        ? evaluateBiteChompCycle(p)
        : evaluateBiteChompCycle(
            p < 0.38
              ? (p / 0.38) * 0.44
              : p < 0.50
                ? 0.44 + ((p - 0.38) / 0.12) * 0.08
                : p < 0.76
                  ? 0.52 + ((p - 0.50) / 0.26) * 0.20
                  : 0.85 + ((p - 0.76) / 0.24) * 0.15,
          );

    const lunge = sample.lungeImpulse; // -1.0 coil back -> +1.08 explosive forward lunge!
    const crouch = sample.crouchImpulse; // -1.0 deep crouch -> +0.35 strike apex
    const thrash = sample.thrashIntensity; // 0..1 violent death-roll rip-and-tear!
    const coilPos = Math.max(0, -lunge); // 1 during coiled anticipation
    const strikePos = Math.max(0, lunge); // 1 during explosive forward bite & thrash

    // Whole-body explosive forward pounce & coil-back (scaled gently for grounded serpent coil)
    const lungeScale = isSerpent ? 0.26 : isArachnid ? 0.42 : 0.58;
    // Keep bent legs heavily planted on the sand during coil crouch & death-roll brace,
    // with a crisp explosive leap right during the 2-frame forward lunge!
    const groundedY = isSerpent
      ? Math.min(0.02, crouch * 0.06)
      : isArachnid
        ? -coilPos * 0.14 - strikePos * 0.08
        : -coilPos * 0.34 + Math.max(0, crouch) * 0.12 - strikePos * 0.14;
    rig.torsoGroup.position.set(
      sample.headYaw * (isSerpent ? 0.08 : 0.16) * thrash,
      groundedY,
      lunge * lungeScale,
    );
    // Torso rears back on anticipation, slams violently forward on lunge, then wrenches side-to-side during death-roll!
    rig.torsoGroup.rotation.set(
      -coilPos * (isSerpent ? 0.22 : 0.16) + strikePos * (isSerpent ? 0.34 : 0.32),
      -sample.headYaw * (0.42 * thrash + 0.14),
      -sample.headRoll * (0.34 * thrash + 0.12),
    );

    // Neck drives extra feral extension + whip torque beneath the mask
    rig.neckPivot.rotation.set(
      -coilPos * 0.24 + strikePos * 0.28,
      sample.headYaw * 0.52,
      sample.headRoll * 0.40,
    );

    if (rig.abdomenPivot) {
      rig.abdomenPivot.rotation.set(
        coilPos * 0.28 - strikePos * 0.24,
        -sample.headYaw * 0.45 * thrash,
        0,
      );
    }
    if (rig.capePivot) {
      rig.capePivot.rotation.set(
        0.18 + coilPos * 0.12 + strikePos * 0.52,
        -sample.headYaw * 0.35,
        -sample.headRoll * 0.3,
      );
    }

    // ARMS & CLAWS: Flare wide & cock back during anticipation, then SLASH INWARD to pin/shred on chomp!
    for (const arm of rig.arms) {
      const tierMult = arm.tier === 'secondary' ? 0.85 : 1.0;
      const rakeJitter = thrash > 0.05 ? Math.sin(p * Math.PI * 16 + arm.side) * 0.22 * thrash : 0;
      if (arm.tier === 'pedipalp') {
        arm.shoulderPivot.rotation.set(
          -coilPos * 0.48 + strikePos * 0.58 + rakeJitter,
          arm.side * (coilPos * 0.55 - strikePos * 0.45),
          arm.side * (coilPos * 0.35 - strikePos * 0.22),
        );
        arm.elbowPivot.rotation.set(-0.35 - strikePos * 0.52 - rakeJitter * 0.6, 0, 0);
        arm.handPivot.rotation.set(strikePos * 0.42, 0, arm.side * strikePos * 0.28);
      } else {
        arm.shoulderPivot.rotation.set(
          (coilPos * 0.62 - strikePos * 1.18 + rakeJitter) * tierMult,
          arm.side * (-coilPos * 0.42 + strikePos * 0.54),
          arm.side * (coilPos * 0.58 - strikePos * 0.24),
        );
        arm.elbowPivot.rotation.set(-0.24 - coilPos * 0.42 - strikePos * 0.58 - rakeJitter * 0.5, 0, 0);
        arm.handPivot.rotation.set(-coilPos * 0.26 + strikePos * 0.44, 0, arm.side * strikePos * 0.26);
      }
    }

    // LEGS: Coil deep on anticipation, drive explosively on lunge, brace hard during death-roll!
    for (const leg of rig.legs) {
      if (leg.kind === 'arachnid') {
        const frontFlare = leg.pairIndex === 0 ? coilPos * 0.62 + strikePos * 0.28 : 0;
        const crouchBend = coilPos * 0.34 + strikePos * 0.16;
        leg.hipPivot.rotation.set(
          0,
          leg.side * (-coilPos * 0.22 + strikePos * 0.28),
          leg.side * (crouchBend + frontFlare),
        );
        leg.kneePivot.rotation.set(0, 0, -leg.side * (crouchBend * 1.15 + frontFlare * 0.5));
        leg.anklePivot.rotation.set(0, 0, leg.side * crouchBend * 0.6);
      } else if (leg.kind === 'quadFront' || leg.kind === 'quadBack') {
        const isFront = leg.kind === 'quadFront';
        leg.hipPivot.rotation.set(
          isFront ? -coilPos * 0.55 + strikePos * 0.48 : coilPos * 0.42 - strikePos * 0.52,
          0,
          0,
        );
        leg.kneePivot.rotation.set(
          (isFront ? -1 : 1) * (coilPos * 0.52 + strikePos * 0.28),
          0,
          0,
        );
        if (leg.hockPivot) leg.hockPivot.rotation.set(-coilPos * 0.42 - strikePos * 0.2, 0, 0);
        leg.anklePivot.rotation.set(coilPos * 0.25 - strikePos * 0.22, 0, 0);
      } else {
        // Staggered feral fighting stance: right leg drives forward on lunge, left leg braces!
        const leadBias = leg.side > 0 ? 1 : -1;
        leg.hipPivot.rotation.set(
          -coilPos * 0.46 - strikePos * (0.28 + leadBias * 0.26),
          0,
          leg.side * 0.08,
        );
        leg.kneePivot.rotation.set(coilPos * 0.78 + strikePos * (0.42 + leadBias * 0.16), 0, 0);
        if (leg.hockPivot) leg.hockPivot.rotation.set(-coilPos * 0.48 - strikePos * 0.26, 0, 0);
        leg.anklePivot.rotation.set(-coilPos * 0.28 + strikePos * (0.14 - leadBias * 0.12), 0, 0);
      }
    }

    // WINGS: Flare skyward on anticipation roar, then WHIP FORWARD with concussive downstroke on bite!
    for (const wing of rig.wings) {
      wing.shoulderPivot.rotation.set(
        0.10 + strikePos * 0.26,
        wing.side * (-0.52 * coilPos + 0.34 * strikePos),
        wing.side * (0.52 * coilPos - 0.28 * strikePos),
      );
      wing.elbowPivot.rotation.set(0, wing.side * (-0.36 * coilPos + 0.28 * strikePos), 0);
    }

    // TAILS & SERPENT COIL: Tense arch on coil -> lightning whip/stinger strike on chomp -> thrash!
    for (const tc of rig.tailChains) {
      const n = tc.segments.length;
      for (let i = 0; i < n; i++) {
        const frac = n > 1 ? i / (n - 1) : 1;
        if (tc.kind === 'serpentCoil') {
          // Grounded viper recoil & strike: horizontal S-coil compresses back, then shoots forward!
          const strikeWave = Math.sin(p * Math.PI * 4 - i * 0.75);
          const tipLift = i >= 5 ? -coilPos * 0.14 + strikePos * 0.12 : 0;
          tc.segments[i].rotation.set(
            tipLift,
            (coilPos * -0.18 + strikePos * 0.14) * (i % 2 === 0 ? 1 : -1) +
              strikeWave * (0.10 + i * 0.025) * (0.4 + 0.6 * thrash),
            0,
          );
        } else if (tc.kind === 'stinger') {
          // Scorpion stinger curls back tight, then STABS OVERHEAD right as the fangs clamp down!
          tc.segments[i].rotation.set(
            -coilPos * (0.18 + frac * 0.14) + strikePos * (0.28 + frac * 0.22),
            sample.headYaw * -0.3 * frac,
            0,
          );
        } else {
          const thrashWhip = Math.sin(p * Math.PI * 10 - i * 0.85) * (0.24 + frac * 0.28) * thrash;
          tc.segments[i].rotation.set(
            -coilPos * 0.14 + strikePos * 0.18,
            (coilPos * 0.18 - strikePos * 0.24) * (tc.side || 1) + thrashWhip,
            0,
          );
        }
      }
    }
    return;
  }

  // ============================================================================
  // 2. IDLE_PROWL: MENACING FERAL SHONEN COMBAT STANCE (RAGGED BREATH & TWITCH)
  // ============================================================================
  if (mode === 'idle') {
    // Ragged predator breathing: sharp inhale rise, heavy crouched exhale drop
    const breath = Math.pow((1 - Math.cos(tau)) * 0.5, 1.45);
    const twitch = p > 0.72 && p < 0.84 ? Math.sin(((p - 0.72) / 0.12) * Math.PI) : 0;

    rig.torsoGroup.position.set(0, -0.05 + breath * 0.07, 0.04 * breath);
    rig.torsoGroup.rotation.set(
      0.08 - breath * 0.07,
      Math.sin(tau * 0.5) * 0.06 + twitch * 0.14,
      twitch * -0.06,
    );

    rig.neckPivot.rotation.set(-0.04 + breath * 0.08, cosT * 0.09 - twitch * 0.22, twitch * 0.16);
    if (rig.abdomenPivot) {
      rig.abdomenPivot.rotation.set(0.04 + breath * 0.10, 0, 0);
    }
    if (rig.capePivot) {
      rig.capePivot.rotation.set(0.08 + breath * 0.09 + twitch * 0.08, 0, cosT * 0.04);
    }

    for (const arm of rig.arms) {
      const tierOffset = arm.tier === 'secondary' ? 0.85 : 0;
      const w = animeWave(tau + tierOffset + (arm.side > 0 ? 0.35 : 0), 0.75);
      arm.shoulderPivot.rotation.set(-0.14 + w * 0.12, arm.side * 0.08, arm.side * (0.10 + breath * 0.08));
      arm.elbowPivot.rotation.set(-0.22 - breath * 0.12 - w * 0.08, 0, 0);
      arm.handPivot.rotation.set(w * 0.12 + twitch * 0.16, 0, arm.side * 0.08);
    }

    for (const leg of rig.legs) {
      if (leg.kind === 'arachnid') {
        const legPhase = tau + leg.pairIndex * 0.9 + (leg.side > 0 ? Math.PI : 0);
        const lift = Math.max(0, Math.sin(legPhase)) * 0.07;
        leg.hipPivot.rotation.set(0, Math.cos(legPhase) * 0.05, leg.side * (0.04 + lift));
        leg.kneePivot.rotation.set(0, 0, -leg.side * (0.05 + lift * 1.15));
        leg.anklePivot.rotation.set(0, 0, leg.side * lift * 0.6);
      } else {
        const crouch = 0.05 + (1 - breath) * 0.06;
        leg.hipPivot.rotation.set(-crouch, 0, leg.side * 0.03);
        leg.kneePivot.rotation.set(crouch * 1.6, 0, 0);
        if (leg.hockPivot) leg.hockPivot.rotation.set(-crouch * 1.1, 0, 0);
        leg.anklePivot.rotation.set(-crouch * 0.5, 0, 0);
      }
    }

    for (const wing of rig.wings) {
      const flap = animeWave(tau, 0.72);
      wing.shoulderPivot.rotation.set(0.08, wing.side * (-0.18 - flap * 0.24), wing.side * (0.10 + flap * 0.18));
      wing.elbowPivot.rotation.set(0, wing.side * (-0.12 - Math.cos(tau) * 0.18), 0);
    }

    for (const tc of rig.tailChains) {
      const n = tc.segments.length;
      for (let i = 0; i < n; i++) {
        const lag = tau - i * 0.7 + (tc.side > 0 ? 0.9 : 0);
        if (tc.kind === 'serpentCoil') {
          tc.segments[i].rotation.set(0, animeWave(lag, 0.72) * (0.06 + i * 0.014), 0);
        } else {
          // Sharp predator tail whip-flick!
          const flick = animeWave(lag, 0.55);
          tc.segments[i].rotation.set(Math.cos(lag) * 0.06, flick * (0.14 + i * 0.055), 0);
        }
      }
    }
    return;
  }

  // ============================================================================
  // 3. WALK_LOCOMOTION: AGGRESSIVE SHONEN PREDATOR STALK / CHARGE / SKITTER
  // ============================================================================
  if (mode === 'walk') {
    const stompBounce = Math.abs(Math.sin(tau)); // 0 at ground stomp impact, 1 at stride apex
    const stompDrop = Math.pow(1 - stompBounce, 1.8); // sharp grounded impact thud!
    const sharpTwist = animeWave(tau, 0.65);

    // Heavy forward combat hunch + stomp impact drop + powerful shoulder counter-torque
    if (isSerpent) {
      rig.torsoGroup.position.set(sharpTwist * 0.10, -0.02 + Math.cos(tau * 2) * 0.03, 0.12 + stompBounce * 0.08);
      rig.torsoGroup.rotation.set(0.14, -sharpTwist * 0.22, sharpTwist * 0.08);
    } else if (isArachnid) {
      rig.torsoGroup.position.set(sharpTwist * 0.05, -0.06 - stompDrop * 0.08, 0.08 + stompBounce * 0.06);
      rig.torsoGroup.rotation.set(0.10 + stompDrop * 0.06, sharpTwist * 0.10, -sharpTwist * 0.08);
    } else if (isQuad) {
      // Predatory panther bound/prowl
      rig.torsoGroup.position.set(0, -0.05 - stompDrop * 0.12, 0.10 + stompBounce * 0.10);
      rig.torsoGroup.rotation.set(0.08 + Math.sin(tau * 2) * 0.12, sharpTwist * 0.12, -sharpTwist * 0.06);
    } else {
      // Heavy anime predator charge stride
      rig.torsoGroup.position.set(sharpTwist * 0.06, -0.06 - stompDrop * 0.12, 0.08 + stompBounce * 0.08);
      rig.torsoGroup.rotation.set(0.16 + stompDrop * 0.07, -sharpTwist * 0.22, sharpTwist * 0.08);
    }

    rig.neckPivot.rotation.set(-0.08 + stompDrop * 0.12, sharpTwist * 0.16, -sharpTwist * 0.08);
    if (rig.abdomenPivot) {
      rig.abdomenPivot.rotation.set(0.08 + stompDrop * 0.12, -sharpTwist * 0.14, 0);
    }
    if (rig.capePivot) {
      rig.capePivot.rotation.set(0.26 + stompBounce * 0.14, -sharpTwist * 0.12, sharpTwist * 0.10);
    }

    for (const leg of rig.legs) {
      if (leg.kind === 'arachnid') {
        // Razor-fast 8-leg alternating tetrapod spider skitter!
        const isGroupA = (leg.pairIndex + (leg.side > 0 ? 1 : 0)) % 2 === 0;
        const lp = tau + (isGroupA ? 0 : Math.PI);
        const swing = animeWave(lp, 0.58);
        const lift = Math.pow(Math.max(0, Math.cos(lp)), 0.72);
        leg.hipPivot.rotation.set(0, leg.side * swing * 0.32, leg.side * lift * 0.34);
        leg.kneePivot.rotation.set(0, 0, -leg.side * lift * 0.42);
        leg.anklePivot.rotation.set(0, 0, leg.side * lift * 0.26);
      } else if (leg.kind === 'quadFront' || leg.kind === 'quadBack') {
        // Explosive bounding predator feline prowl
        const isDiagA = (leg.kind === 'quadFront') === (leg.side > 0);
        const lp = tau + (isDiagA ? 0 : Math.PI);
        const stride = animeWave(lp, 0.62);
        const lift = Math.pow(Math.max(0, Math.cos(lp)), 0.75);
        leg.hipPivot.rotation.set(stride * 0.52, 0, 0);
        leg.kneePivot.rotation.set((leg.kind === 'quadFront' ? -1 : 1) * (0.14 + lift * 0.58), 0, 0);
        if (leg.hockPivot) leg.hockPivot.rotation.set(-lift * 0.48, 0, 0);
        leg.anklePivot.rotation.set(-stride * 0.28 + lift * 0.32, 0, 0);
      } else {
        // Heavy anime stalking stomp: fast knee-drive whip forward, slammed grounded plant
        const lp = tau + (leg.side > 0 ? 0 : Math.PI);
        const stride = animeWave(lp, 0.60);
        const lift = Math.pow(Math.max(0, Math.cos(lp)), 0.72);
        leg.hipPivot.rotation.set(-stride * 0.50 - 0.08, 0, leg.side * 0.04);
        leg.kneePivot.rotation.set(0.12 + lift * 0.64, 0, 0);
        if (leg.hockPivot) leg.hockPivot.rotation.set(-lift * 0.44, 0, 0);
        leg.anklePivot.rotation.set(stride * 0.24 - lift * 0.24, 0, 0);
      }
    }

    for (const arm of rig.arms) {
      if (arm.tier === 'pedipalp') {
        const pp = tau + (arm.side > 0 ? Math.PI : 0);
        const sw = animeWave(pp, 0.62);
        arm.shoulderPivot.rotation.set(-0.22 + sw * 0.36, arm.side * Math.cos(pp) * 0.26, 0);
        arm.elbowPivot.rotation.set(-0.34 + Math.cos(pp) * 0.34, 0, 0);
        arm.handPivot.rotation.set(sw * 0.28, 0, 0);
      } else {
        // Fierce predatory claw swing (elbows cocked aggressively, ready to rip!)
        const phaseOffset = (arm.side > 0 ? Math.PI : 0) + (arm.tier === 'secondary' ? Math.PI * 0.65 : 0);
        const swing = animeWave(tau + phaseOffset, 0.62);
        const curl = Math.max(0, -swing);
        arm.shoulderPivot.rotation.set(-0.18 + swing * 0.48, arm.side * -swing * 0.14, arm.side * (0.12 + curl * 0.12));
        arm.elbowPivot.rotation.set(-0.32 - curl * 0.46, 0, 0);
        arm.handPivot.rotation.set(-swing * 0.22, 0, arm.side * 0.10);
      }
    }

    for (const wing of rig.wings) {
      // Heavy thunderous downstroke + crisp recovery fold
      const beat = animeWave(tau, 0.58);
      const trail = animeWave(tau - 0.55, 0.65);
      wing.shoulderPivot.rotation.set(0.14, wing.side * (-0.22 - beat * 0.52), wing.side * (beat * 0.36));
      wing.elbowPivot.rotation.set(0, wing.side * (-0.16 - trail * 0.42), 0);
    }

    for (const tc of rig.tailChains) {
      const n = tc.segments.length;
      for (let i = 0; i < n; i++) {
        const wave = tau - i * 0.72 + (tc.side > 0 ? Math.PI * 0.5 : 0);
        if (tc.kind === 'serpentCoil') {
          // Grounded aggressive travelling horizontal S-wave slither + cobra-whip tip sway!
          const tipPitch = i >= 5 ? Math.cos(wave) * 0.10 : 0;
          tc.segments[i].rotation.set(
            tipPitch,
            animeWave(wave, 0.68) * (0.16 + i * 0.026),
            0,
          );
        } else {
          tc.segments[i].rotation.set(
            Math.cos(wave) * 0.10,
            animeWave(wave, 0.62) * (0.20 + i * 0.06),
            0,
          );
        }
      }
    }
    return;
  }

  // ============================================================================
  // 4. ATTACK_SLASH: SHONEN BERSERKER 3-HIT COMBO (CLEAVE -> CROSS-REND -> SLAM!)
  // ============================================================================
  // Timeline:
  //  - 0.00..0.18 : Coiled windup (twist right -0.48, right arm cocks overhead)
  //  - 0.18..0.28 : HIT 1 — Explosive Right Overhead Cleave + hit-stop!
  //  - 0.28..0.46 : HIT 2 — Reverse Left Cross-Rend + torso counter-whip!
  //  - 0.46..0.64 : HIT 3 — Dual/Quad-Arm + Tail/Wing + Roar Finisher Slam!
  //  - 0.64..0.76 : Impact shockwave shudder & hit-stop hold
  //  - 0.76..1.00 : Snappy recoil back to fighting stance
  let torsoYaw = 0;
  let torsoPitch = 0;
  let torsoRoll = 0;
  let torsoZ = 0;
  let torsoY = 0;
  let rightSlash = 0; // -1 = cocked high/back, +1 = slashed violently down/forward
  let leftSlash = 0;
  let slamImpact = 0;

  if (p < 0.18) {
    const t = easeOutQuart(p / 0.18);
    torsoYaw = -0.48 * t;
    torsoPitch = -0.18 * t;
    torsoRoll = 0.14 * t;
    torsoZ = -0.28 * t;
    torsoY = -0.16 * t;
    rightSlash = -1.0 * t;
    leftSlash = -0.35 * t;
  } else if (p < 0.28) {
    // HIT 1: Supersonic Right Cleave
    const t = easeInExpo((p - 0.18) / 0.10);
    torsoYaw = -0.48 + 0.92 * t; // whips to +0.44!
    torsoPitch = -0.18 + 0.46 * t;
    torsoRoll = 0.14 - 0.34 * t;
    torsoZ = -0.28 + 0.68 * t; // lunges to +0.40
    torsoY = -0.16 + 0.08 * t;
    rightSlash = -1.0 + 2.15 * t; // rips to +1.15!
    leftSlash = -0.35 - 0.65 * t; // cocks left arm back for Hit 2!
    slamImpact = t > 0.75 ? 0.55 : 0;
  } else if (p < 0.46) {
    // HIT 2: Reverse Left Cross-Rend
    const raw = (p - 0.28) / 0.18;
    const t = raw < 0.28 ? 0 : easeInExpo((raw - 0.28) / 0.72);
    torsoYaw = 0.44 - 0.92 * t; // counter-whips to -0.48!
    torsoPitch = 0.28 - 0.06 * t;
    torsoRoll = -0.20 + 0.40 * t;
    torsoZ = 0.40 + 0.14 * t;
    torsoY = -0.08 - 0.06 * t;
    rightSlash = 1.15 - 1.95 * t; // re-cocks right arm back for dual slam!
    leftSlash = -1.0 + 2.15 * t; // rips left arm across to +1.15!
    slamImpact = raw < 0.22 ? 0.4 : t > 0.78 ? 0.65 : 0;
  } else if (p < 0.64) {
    // HIT 3: Dual/Quad-Arm + Tail/Wing Finisher Slam!
    const raw = (p - 0.46) / 0.18;
    if (raw < 0.45) {
      // Rear high both arms overhead
      const u = easeOutQuart(raw / 0.45);
      torsoYaw = -0.48 * (1 - u);
      torsoPitch = 0.22 - 0.48 * u; // rears up to -0.26!
      torsoRoll = 0.20 * (1 - u);
      torsoZ = 0.54 - 0.36 * u;
      torsoY = -0.14 + 0.18 * u; // rises before slam!
      rightSlash = -0.80 - 0.35 * u;
      leftSlash = 1.15 - 2.30 * u; // cocks left high overhead too!
    } else {
      // EXPLOSIVE DOWNWARD SHOCKWAVE SLAM!
      const u = easeInExpo((raw - 0.45) / 0.55);
      torsoYaw = 0;
      torsoPitch = -0.26 + 0.68 * u; // smashes down to +0.42!
      torsoRoll = 0;
      torsoZ = 0.18 + 0.48 * u; // rockets to +0.66!
      torsoY = 0.04 - 0.28 * u; // slams low into ground (-0.24)!
      rightSlash = -1.15 + 2.40 * u; // +1.25!
      leftSlash = -1.15 + 2.40 * u; // +1.25!
      slamImpact = u > 0.65 ? 1.0 : 0;
    }
  } else if (p < 0.76) {
    // Hit-stop impact shudder!
    const t = (p - 0.64) / 0.12;
    const shake = Math.sin(t * Math.PI * 10) * 0.06 * (1 - t);
    torsoYaw = shake * 1.4;
    torsoPitch = 0.42 + shake;
    torsoRoll = -shake;
    torsoZ = 0.66 - t * 0.10;
    torsoY = -0.24 + t * 0.04;
    rightSlash = 1.25 - t * 0.15;
    leftSlash = 1.25 - t * 0.15;
    slamImpact = 1.0 - t * 0.5;
  } else {
    // Snappy recovery to ready stance
    const inv = 1 - smoothstep01((p - 0.76) / 0.24);
    torsoYaw = 0;
    torsoPitch = 0.42 * inv;
    torsoRoll = 0;
    torsoZ = 0.56 * inv;
    torsoY = -0.20 * inv;
    rightSlash = 1.10 * inv;
    leftSlash = 1.10 * inv;
    slamImpact = 0;
  }

  const slashScaleZ = isSerpent ? 0.22 : isArachnid ? 0.36 : 0.52;
  rig.torsoGroup.position.set(0, torsoY * (isSerpent ? 0.4 : 1.0), torsoZ * slashScaleZ);
  rig.torsoGroup.rotation.set(torsoPitch, torsoYaw, torsoRoll);

  rig.neckPivot.rotation.set(-torsoPitch * 0.35 + slamImpact * 0.24, -torsoYaw * 0.45, -torsoRoll * 0.35);
  if (rig.abdomenPivot) {
    rig.abdomenPivot.rotation.set(0.18 - slamImpact * 0.32, -torsoYaw * 0.35, 0);
  }
  if (rig.capePivot) {
    rig.capePivot.rotation.set(0.24 + Math.max(0, torsoZ) * 0.55 + slamImpact * 0.22, -torsoYaw * 0.4, 0);
  }

  for (const arm of rig.arms) {
    const drive = arm.side > 0 ? rightSlash : leftSlash;
    const tierDelay = arm.tier === 'secondary' ? 0.86 : 1.0;
    const d = drive * tierDelay;
    const cocked = Math.max(0, -d);
    const slashed = Math.max(0, d);
    arm.shoulderPivot.rotation.set(
      -cocked * 1.38 + slashed * 0.82 - 0.15,
      arm.side * (-cocked * 0.48 + slashed * 0.52),
      arm.side * (0.36 + cocked * 0.52 - slashed * 0.22),
    );
    arm.elbowPivot.rotation.set(-0.26 - cocked * 0.56 - slashed * 0.28, 0, 0);
    arm.handPivot.rotation.set(-cocked * 0.34 + slashed * 0.46, 0, arm.side * slashed * 0.28);
  }

  for (const leg of rig.legs) {
    if (leg.kind === 'arachnid') {
      const frontStrike = leg.pairIndex === 0 ? (leg.side > 0 ? rightSlash : leftSlash) : 0;
      const lift = Math.max(0, -frontStrike) * 0.72 + slamImpact * 0.24;
      leg.hipPivot.rotation.set(0, leg.side * frontStrike * 0.36, leg.side * (0.14 + lift));
      leg.kneePivot.rotation.set(0, 0, -leg.side * (0.18 + lift * 0.65));
      leg.anklePivot.rotation.set(0, 0, leg.side * (0.10 + lift * 0.4));
    } else {
      const crouch = Math.max(0, -torsoY) * 2.2;
      const lead = leg.side > 0 ? 1 : -1;
      leg.hipPivot.rotation.set(-crouch * 0.65 - lead * Math.max(0, torsoZ) * 0.28, 0, leg.side * 0.08);
      leg.kneePivot.rotation.set(crouch * 1.15 + 0.16, 0, 0);
      if (leg.hockPivot) leg.hockPivot.rotation.set(-crouch * 0.75, 0, 0);
      leg.anklePivot.rotation.set(-crouch * 0.38, 0, 0);
    }
  }

  for (const wing of rig.wings) {
    const spread = Math.max(0, -torsoPitch) * 1.4;
    wing.shoulderPivot.rotation.set(
      0.16 + slamImpact * 0.28,
      wing.side * (-0.42 - spread * 0.45 + slamImpact * 0.58),
      wing.side * (0.36 * spread - slamImpact * 0.32),
    );
    wing.elbowPivot.rotation.set(0, wing.side * (-0.32 * spread + slamImpact * 0.36), 0);
  }

  for (const tc of rig.tailChains) {
    const n = tc.segments.length;
    for (let i = 0; i < n; i++) {
      const frac = n > 1 ? i / (n - 1) : 1;
      const lag = tau - i * 0.48;
      if (tc.kind === 'serpentCoil') {
        const tipLift = i >= 5 ? slamImpact * 0.16 : 0;
        tc.segments[i].rotation.set(
          tipLift,
          animeWave(lag, 0.58) * (0.20 + i * 0.03) - torsoYaw * 0.22,
          0,
        );
      } else if (tc.kind === 'stinger') {
        tc.segments[i].rotation.set(
          -Math.max(0, -torsoPitch) * 0.35 + (slamImpact * 0.44 + Math.sin(lag) * 0.22) * (0.7 + frac * 0.5),
          -torsoYaw * 0.35 * frac,
          0,
        );
      } else {
        tc.segments[i].rotation.set(
          Math.cos(lag) * 0.14 + slamImpact * 0.18,
          animeWave(lag, 0.55) * (0.28 + frac * 0.26) - torsoYaw * 0.35,
          0,
        );
      }
    }
  }
}

const _tmpQuat = new THREE.Quaternion();

function collectAnimatablePivots(rig: HollowBodyRig): THREE.Group[] {
  const nodes: THREE.Group[] = [rig.torsoGroup, rig.neckPivot];
  if (rig.abdomenPivot) nodes.push(rig.abdomenPivot);
  if (rig.capePivot) nodes.push(rig.capePivot);
  for (const a of rig.arms) {
    nodes.push(a.shoulderPivot, a.elbowPivot, a.handPivot);
  }
  for (const l of rig.legs) {
    nodes.push(l.hipPivot, l.kneePivot);
    if (l.hockPivot) nodes.push(l.hockPivot);
    nodes.push(l.anklePivot);
  }
  for (const w of rig.wings) {
    nodes.push(w.shoulderPivot, w.elbowPivot);
  }
  for (const tc of rig.tailChains) {
    for (const seg of tc.segments) {
      nodes.push(seg);
    }
  }
  return nodes;
}

/**
 * Samples full-body KeyframeTracks (`Body_Torso.position`, `Body_Torso.quaternion`, and every
 * articulated limb, leg, wing, tail, abdomen, cape, and neck pivot `.quaternion`) for any mode,
 * then immediately restores the exact rest pose.
 */
export function sampleHollowBodyTracks(
  rig: HollowBodyRig,
  mode: HollowBodyAnimMode,
  duration: number,
  steps: number,
): THREE.KeyframeTrack[] {
  const pivots = collectAnimatablePivots(rig);
  const times: number[] = [];
  const torsoPositions: number[] = [];
  const quatsByNode: number[][] = pivots.map(() => []);

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    times.push(Number((u * duration).toFixed(4)));
    applyHollowBodyPose(rig, mode, u === 1 ? 0 : u);
    torsoPositions.push(
      rig.torsoGroup.position.x,
      rig.torsoGroup.position.y,
      rig.torsoGroup.position.z,
    );
    for (let j = 0; j < pivots.length; j++) {
      _tmpQuat.setFromEuler(pivots[j].rotation);
      quatsByNode[j].push(_tmpQuat.x, _tmpQuat.y, _tmpQuat.z, _tmpQuat.w);
    }
  }

  // Restore clean rest pose immediately after baking keyframes
  resetHollowBodyPose(rig);

  const tracks: THREE.KeyframeTrack[] = [
    new THREE.VectorKeyframeTrack(`${rig.torsoGroup.name}.position`, times, torsoPositions),
  ];
  for (let j = 0; j < pivots.length; j++) {
    tracks.push(
      new THREE.QuaternionKeyframeTrack(`${pivots[j].name}.quaternion`, times, quatsByNode[j]),
    );
  }
  return tracks;
}

function sampleBodyClip(
  rig: HollowBodyRig,
  clipName: string,
  mode: HollowBodyAnimMode,
  duration: number,
  steps: number,
): THREE.AnimationClip {
  return new THREE.AnimationClip(clipName, duration, sampleHollowBodyTracks(rig, mode, duration, steps));
}

/**
 * Generates standard glTF-exportable full-body shonen-anime animation clips (`Idle_Prowl`,
 * `Walk_Locomotion`, `Attack_Slash`) targeting `Body_Torso` plus every articulated leg, arm,
 * extra arm, wing, tail segment, abdomen, cape, and neck pivot on the Hollow creature!
 */
export function createHollowBodyAnimationClips(rig: HollowBodyRig): THREE.AnimationClip[] {
  return [
    sampleBodyClip(rig, 'Idle_Prowl', 'idle', 2.0, 24),
    sampleBodyClip(rig, 'Walk_Locomotion', 'walk', 1.05, 28),
    sampleBodyClip(rig, 'Attack_Slash', 'attack', 1.12, 40),
  ];
}
