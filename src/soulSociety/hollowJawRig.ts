import * as THREE from 'three';

/**
 * Weapon-ready, articulated Hollow mask teeth & jaw rig.
 *
 * Every Hollow mask exposes clean, separated scene-graph nodes that survive .glb export
 * unchanged so game engines (Unreal / Unity / Godot / Blender) can attach bite hitboxes
 * directly to `Mask_UpperTeeth` and `Mask_LowerTeeth` and drive `Mask_LowerJawPivot`
 * (plus `Mask_PincerPivot_L` / `Mask_PincerPivot_R` on insectoid masks).
 */
export interface HollowJawRig {
  maskRoot: THREE.Group;
  craniumGroup: THREE.Group;
  oralCavityGroup: THREE.Group;
  upperTeethGroup: THREE.Group;
  lowerJawPivot: THREE.Group;
  lowerJawBoneGroup: THREE.Group;
  lowerTeethGroup: THREE.Group;
  pincerLeftPivot?: THREE.Group;
  pincerRightPivot?: THREE.Group;
  upperToothMeshes: THREE.Mesh[];
  lowerToothMeshes: THREE.Mesh[];
  maxOpenRad: number;
  maxPincerSpreadRad: number;
  baseHeadRotX: number;
  baseHeadRotY: number;
  restUpperTeethPosY: number;
  restOralScaleY: number;
}

export interface BiteChompSample {
  /**
   * Normalized jaw gape:
   * - 0 = rest grin
   * - 1.0..1.34 = monstrous unhinged predatory gape / Cero roar
   * - < 0 = bone-crushing clenched bite overshoot
   */
  jawOpen: number;
  /** Normalized pincer spread for insectoid mandibles (0 = rest, 1.25 = wide flare, < 0 = scissor clamp). */
  pincerSpread: number;
  /** Predatory skull pitch recoil in radians (rears up on coil-back, snaps down on impact). */
  headPitch: number;
  /** Feral skull yaw whip in radians (weighty side-to-side rip-and-tear death-roll while fangs are locked). */
  headYaw: number;
  /** Feral skull roll tilt in radians (predator head-cock on windup + twisting tear torque during thrash). */
  headRoll: number;
  /** Upper-fang snarl flare in local mask units. */
  upperFangLift: number;
  /** Normalized forward strike lunge impulse (-1 = deep coiled pull-back, +1 = explosive forward pounce). */
  lungeImpulse: number;
  /** Normalized crouch/drop impulse (-1 = compressed coil crouch, +1 = lunging apex). */
  crouchImpulse: number;
  /** Normalized rip-and-tear thrash intensity [0..1] while fangs are buried in prey. */
  thrashIntensity: number;
  /** True during the high-velocity bite impact / crunch window (ideal weapon hitbox active frame). */
  isBiteImpact: boolean;
}

export type ShowAttackJawMode = 'attack' | 'groundSlam' | 'colossalSweep' | 'ceroRoar';

export type AnimEase =
  | 'smooth'
  | 'sineInOut'
  | 'quadIn'
  | 'quadOut'
  | 'cubicIn'
  | 'cubicOut'
  | 'linear';

export interface AnimKey {
  p: number;
  v: number;
  ease?: AnimEase;
}

function applyEase(u: number, ease: AnimEase): number {
  const t = Math.max(0, Math.min(1, u));
  switch (ease) {
    case 'linear':
      return t;
    case 'sineInOut':
      return 0.5 - 0.5 * Math.cos(t * Math.PI);
    case 'quadIn':
      return t * t;
    case 'quadOut':
      return 1 - (1 - t) * (1 - t);
    case 'cubicIn':
      return t * t * t;
    case 'cubicOut':
      return 1 - Math.pow(1 - t, 3);
    case 'smooth':
    default:
      return t * t * (3 - 2 * t);
  }
}

/**
 * Evaluates a contiguous C0/C1-continuous eased keyframe curve on cyclic phase `phase01` in [0, 1).
 * Because every segment explicitly connects `keys[i].v -> keys[i+1].v` with smooth easing and
 * wraps cleanly at `0.0 === 1.0`, discontinuous teleports and high-frequency stutter are impossible.
 */
export function evalSmoothKeys(keys: ReadonlyArray<AnimKey>, phase01: number): number {
  const p = ((phase01 % 1) + 1) % 1;
  const lastIdx = keys.length - 1;
  if (lastIdx <= 0) return keys[0]?.v ?? 0;
  if (p <= keys[0].p) return keys[0].v;
  if (p >= keys[lastIdx].p) return keys[lastIdx].v;

  for (let i = 0; i < lastIdx; i++) {
    const k0 = keys[i];
    const k1 = keys[i + 1];
    if (p <= k1.p) {
      const span = k1.p - k0.p;
      if (span <= 1e-8) return k1.v;
      const u = (p - k0.p) / span;
      return k0.v + (k1.v - k0.v) * applyEase(u, k1.ease ?? 'smooth');
    }
  }
  return keys[lastIdx].v;
}

// ============================================================================
// C1-CONTINUOUS SHONEN BITE_CHOMP KEYFRAME CURVES (1.35s weighty predator cycle)
//  - 0.00..0.15 : Predatory crouch & snarl crack (coils low, bares fangs)
//  - 0.15..0.36 : Monstrous unhinged jaw tear-open + deep coiled spring
//  - 0.36..0.43 : Smooth dramatic anticipation tension creep (ZERO buzz/jitter)
//  - 0.43..0.50 : Explosive smooth forward lunge + guillotine chomp slam!
//  - 0.50..0.56 : Solid bone-crushing impact crunch hold
//  - 0.56..0.78 : Fluid, heavy 2-swing rip-and-tear death-roll shake (Left -> Right)
//  - 0.78..0.84 : Quick predatory follow-up re-open
//  - 0.84..0.90 : Crisp second finisher crunch
//  - 0.90..1.00 : Silky stalker settle back to rest grin (0.00)
// ============================================================================

const BITE_JAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: 0.34, ease: 'smooth' },
  { p: 0.36, v: 1.24, ease: 'quadOut' },
  { p: 0.43, v: 1.28, ease: 'sineInOut' },
  { p: 0.5, v: -0.15, ease: 'cubicIn' },
  { p: 0.56, v: -0.12, ease: 'smooth' },
  { p: 0.76, v: -0.1, ease: 'smooth' },
  { p: 0.83, v: 0.78, ease: 'quadOut' },
  { p: 0.89, v: -0.12, ease: 'cubicIn' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_PINCER_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: 0.4, ease: 'smooth' },
  { p: 0.36, v: 1.2, ease: 'quadOut' },
  { p: 0.43, v: 1.24, ease: 'sineInOut' },
  { p: 0.5, v: -0.3, ease: 'cubicIn' },
  { p: 0.56, v: -0.26, ease: 'smooth' },
  { p: 0.76, v: -0.22, ease: 'smooth' },
  { p: 0.83, v: 0.84, ease: 'quadOut' },
  { p: 0.89, v: -0.24, ease: 'cubicIn' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_HEAD_PITCH_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: -0.08, ease: 'smooth' },
  { p: 0.36, v: -0.24, ease: 'quadOut' },
  { p: 0.43, v: -0.26, ease: 'sineInOut' },
  { p: 0.5, v: 0.2, ease: 'cubicIn' },
  { p: 0.56, v: 0.18, ease: 'smooth' },
  { p: 0.76, v: 0.12, ease: 'smooth' },
  { p: 0.83, v: -0.16, ease: 'quadOut' },
  { p: 0.89, v: 0.16, ease: 'cubicIn' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_HEAD_YAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: -0.1, ease: 'smooth' },
  { p: 0.36, v: -0.06, ease: 'smooth' },
  { p: 0.43, v: -0.04, ease: 'smooth' },
  { p: 0.5, v: 0.06, ease: 'smooth' },
  { p: 0.56, v: 0.06, ease: 'smooth' },
  { p: 0.63, v: -0.36, ease: 'sineInOut' },
  { p: 0.71, v: 0.34, ease: 'sineInOut' },
  { p: 0.78, v: -0.06, ease: 'sineInOut' },
  { p: 0.83, v: -0.12, ease: 'smooth' },
  { p: 0.89, v: 0.08, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_HEAD_ROLL_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: 0.14, ease: 'smooth' },
  { p: 0.36, v: -0.08, ease: 'smooth' },
  { p: 0.43, v: -0.08, ease: 'smooth' },
  { p: 0.5, v: 0.08, ease: 'smooth' },
  { p: 0.56, v: 0.08, ease: 'smooth' },
  { p: 0.63, v: 0.24, ease: 'sineInOut' },
  { p: 0.71, v: -0.22, ease: 'sineInOut' },
  { p: 0.78, v: 0.06, ease: 'sineInOut' },
  { p: 0.83, v: 0.12, ease: 'smooth' },
  { p: 0.89, v: -0.08, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_FANG_LIFT_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: 0.008, ease: 'smooth' },
  { p: 0.36, v: 0.022, ease: 'quadOut' },
  { p: 0.43, v: 0.024, ease: 'sineInOut' },
  { p: 0.5, v: 0.0, ease: 'cubicIn' },
  { p: 0.78, v: 0.0, ease: 'smooth' },
  { p: 0.83, v: 0.016, ease: 'quadOut' },
  { p: 0.89, v: 0.0, ease: 'cubicIn' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_LUNGE_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: -0.4, ease: 'smooth' },
  { p: 0.36, v: -0.92, ease: 'quadOut' },
  { p: 0.43, v: -0.96, ease: 'sineInOut' },
  { p: 0.5, v: 0.98, ease: 'cubicIn' },
  { p: 0.56, v: 0.92, ease: 'smooth' },
  { p: 0.76, v: 0.62, ease: 'smooth' },
  { p: 0.83, v: -0.18, ease: 'smooth' },
  { p: 0.89, v: 0.58, ease: 'cubicIn' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_CROUCH_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.15, v: -0.52, ease: 'smooth' },
  { p: 0.36, v: -0.95, ease: 'quadOut' },
  { p: 0.43, v: -0.98, ease: 'sineInOut' },
  { p: 0.5, v: 0.18, ease: 'cubicIn' },
  { p: 0.56, v: -0.1, ease: 'smooth' },
  { p: 0.76, v: -0.24, ease: 'smooth' },
  { p: 0.83, v: -0.45, ease: 'smooth' },
  { p: 0.89, v: 0.06, ease: 'cubicIn' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const BITE_THRASH_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.5, v: 0.0, ease: 'smooth' },
  { p: 0.56, v: 0.65, ease: 'smooth' },
  { p: 0.66, v: 1.0, ease: 'smooth' },
  { p: 0.76, v: 0.25, ease: 'smooth' },
  { p: 0.82, v: 0.0, ease: 'smooth' },
  { p: 0.89, v: 0.3, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

// Quick-bite C1-continuous curves (0.56s lightning counter-chomp)
const QUICK_BITE_JAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.28, v: 1.22, ease: 'quadOut' },
  { p: 0.38, v: 1.26, ease: 'sineInOut' },
  { p: 0.5, v: -0.16, ease: 'cubicIn' },
  { p: 0.62, v: -0.12, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const QUICK_BITE_PITCH_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.28, v: -0.22, ease: 'quadOut' },
  { p: 0.38, v: -0.24, ease: 'sineInOut' },
  { p: 0.5, v: 0.22, ease: 'cubicIn' },
  { p: 0.66, v: 0.14, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const QUICK_BITE_YAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.34, v: -0.12, ease: 'smooth' },
  { p: 0.5, v: 0.14, ease: 'smooth' },
  { p: 0.68, v: -0.24, ease: 'sineInOut' },
  { p: 0.82, v: 0.12, ease: 'sineInOut' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const QUICK_BITE_ROLL_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.34, v: 0.12, ease: 'smooth' },
  { p: 0.5, v: -0.12, ease: 'smooth' },
  { p: 0.68, v: 0.18, ease: 'sineInOut' },
  { p: 0.82, v: -0.1, ease: 'sineInOut' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

// Idle snarl smooth breath + grin-clench curves
const IDLE_SNARL_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.32, v: 0.24, ease: 'sineInOut' },
  { p: 0.56, v: 0.06, ease: 'sineInOut' },
  { p: 0.72, v: -0.07, ease: 'smooth' },
  { p: 0.84, v: 0.12, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

// Show-accurate attack jaw roar curves (synced to Attack_Slash, Huge_GroundSlam, Huge_ColossalSweep, Huge_CeroRoar)
const ATTACK_ROAR_JAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.16, v: 0.64, ease: 'smooth' },
  { p: 0.28, v: 0.22, ease: 'smooth' },
  { p: 0.46, v: 0.42, ease: 'smooth' },
  { p: 0.58, v: 1.06, ease: 'quadOut' },
  { p: 0.72, v: 0.86, ease: 'smooth' },
  { p: 0.84, v: 0.18, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const SLAM_ROAR_JAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.16, v: 0.42, ease: 'smooth' },
  { p: 0.34, v: 1.18, ease: 'quadOut' }, // Towering war-roar at peak overhead raise
  { p: 0.44, v: 1.12, ease: 'sineInOut' },
  { p: 0.52, v: -0.12, ease: 'cubicIn' }, // Teeth clamp shut on earth-shattering fist impact!
  { p: 0.64, v: -0.08, ease: 'smooth' },
  { p: 0.78, v: 0.58, ease: 'smooth' }, // Heavy triumphant bellow on heave-up
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const SLAM_ROAR_PITCH_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.34, v: -0.22, ease: 'quadOut' },
  { p: 0.44, v: -0.2, ease: 'sineInOut' },
  { p: 0.52, v: 0.16, ease: 'cubicIn' },
  { p: 0.66, v: 0.14, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const SWEEP_ROAR_JAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.24, v: 0.54, ease: 'smooth' },
  { p: 0.44, v: 1.04, ease: 'quadOut' }, // Roaring horizontal haymaker sweep!
  { p: 0.6, v: 0.72, ease: 'smooth' },
  { p: 0.78, v: 0.24, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const SWEEP_ROAR_YAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.26, v: -0.24, ease: 'smooth' },
  { p: 0.5, v: 0.28, ease: 'sineInOut' },
  { p: 0.72, v: 0.16, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

// Iconic Bleach Huge Hollow / Adjuchas CERO MOUTH-BLAST ROAR!
const CERO_ROAR_JAW_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.14, v: 0.26, ease: 'smooth' },
  { p: 0.3, v: 0.54, ease: 'smooth' }, // Charging reiatsu orb inside parted jaws
  { p: 0.4, v: 1.32, ease: 'quadOut' }, // Explosive unhinged Cero firing roar!
  { p: 0.56, v: 1.35, ease: 'sineInOut' }, // Sustained thunderous Cero beam blast
  { p: 0.72, v: 1.28, ease: 'sineInOut' },
  { p: 0.82, v: -0.1, ease: 'cubicIn' }, // Crisp jaw snap-shut cutting off the beam
  { p: 0.9, v: -0.06, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

const CERO_ROAR_PITCH_KEYS: readonly AnimKey[] = [
  { p: 0.0, v: 0.0 },
  { p: 0.14, v: 0.06, ease: 'smooth' },
  { p: 0.3, v: 0.12, ease: 'smooth' }, // Hunched inward charge
  { p: 0.4, v: -0.24, ease: 'quadOut' }, // Flings head up firing Cero!
  { p: 0.58, v: -0.26, ease: 'sineInOut' },
  { p: 0.72, v: -0.2, ease: 'sineInOut' },
  { p: 0.82, v: 0.08, ease: 'smooth' },
  { p: 1.0, v: 0.0, ease: 'smooth' },
];

/**
 * Evaluates a silky-smooth, weighty, shonen-anime-coded Adjuchas / Huge Hollow bite attack cycle
 * at normalized phase `phase01` in [0, 1). 100% C0/C1-continuous with zero stutter or frame pops.
 */
export function evaluateBiteChompCycle(phase01: number): BiteChompSample {
  const p = ((phase01 % 1) + 1) % 1;
  return {
    jawOpen: evalSmoothKeys(BITE_JAW_KEYS, p),
    pincerSpread: evalSmoothKeys(BITE_PINCER_KEYS, p),
    headPitch: evalSmoothKeys(BITE_HEAD_PITCH_KEYS, p),
    headYaw: evalSmoothKeys(BITE_HEAD_YAW_KEYS, p),
    headRoll: evalSmoothKeys(BITE_HEAD_ROLL_KEYS, p),
    upperFangLift: evalSmoothKeys(BITE_FANG_LIFT_KEYS, p),
    lungeImpulse: evalSmoothKeys(BITE_LUNGE_KEYS, p),
    crouchImpulse: evalSmoothKeys(BITE_CROUCH_KEYS, p),
    thrashIntensity: evalSmoothKeys(BITE_THRASH_KEYS, p),
    isBiteImpact: (p >= 0.485 && p <= 0.565) || (p >= 0.875 && p <= 0.915),
  };
}

/**
 * Evaluates synchronized jaw/roar poses for full-body slash & Huge Hollow show signature attacks
 * (`Attack_Slash`, `Huge_GroundSlam`, `Huge_ColossalSweep`, `Huge_CeroRoar`).
 */
export function evaluateShowAttackJawPose(
  mode: ShowAttackJawMode,
  phase01: number,
): Pick<BiteChompSample, 'jawOpen' | 'pincerSpread' | 'headPitch' | 'headYaw' | 'headRoll' | 'upperFangLift'> {
  const p = ((phase01 % 1) + 1) % 1;
  if (mode === 'ceroRoar') {
    const jawOpen = evalSmoothKeys(CERO_ROAR_JAW_KEYS, p);
    const openPos = Math.max(0, jawOpen);
    return {
      jawOpen,
      pincerSpread: jawOpen > 0 ? Math.min(1.32, jawOpen * 0.98) : jawOpen * 1.4,
      headPitch: evalSmoothKeys(CERO_ROAR_PITCH_KEYS, p),
      headYaw: 0,
      headRoll: 0,
      upperFangLift: openPos * 0.019,
    };
  }
  if (mode === 'groundSlam') {
    const jawOpen = evalSmoothKeys(SLAM_ROAR_JAW_KEYS, p);
    const openPos = Math.max(0, jawOpen);
    return {
      jawOpen,
      pincerSpread: jawOpen > 0 ? jawOpen * 0.96 : jawOpen * 1.6,
      headPitch: evalSmoothKeys(SLAM_ROAR_PITCH_KEYS, p),
      headYaw: 0,
      headRoll: 0,
      upperFangLift: openPos * 0.018,
    };
  }
  if (mode === 'colossalSweep') {
    const jawOpen = evalSmoothKeys(SWEEP_ROAR_JAW_KEYS, p);
    const yaw = evalSmoothKeys(SWEEP_ROAR_YAW_KEYS, p);
    return {
      jawOpen,
      pincerSpread: jawOpen * 0.92,
      headPitch: -0.1 * jawOpen,
      headYaw: yaw,
      headRoll: -yaw * 0.35,
      upperFangLift: Math.max(0, jawOpen) * 0.016,
    };
  }
  // 'attack' (3-hit slash combo battle roar)
  const jawOpen = evalSmoothKeys(ATTACK_ROAR_JAW_KEYS, p);
  return {
    jawOpen,
    pincerSpread: jawOpen * 0.95,
    headPitch: -0.12 * jawOpen,
    headYaw: 0,
    headRoll: 0,
    upperFangLift: Math.max(0, jawOpen) * 0.016,
  };
}

/**
 * Applies a bite/chomp or battle-roar pose cleanly to a HollowJawRig with zero per-frame heap allocations.
 */
export function applyHollowBitePose(
  rig: HollowJawRig,
  sample: Pick<BiteChompSample, 'jawOpen' | 'pincerSpread' | 'headPitch' | 'upperFangLift'> &
    Partial<Pick<BiteChompSample, 'headYaw' | 'headRoll'>>,
): void {
  // Allow monstrous unhinged opening up to 1.38x and bone-crushing clench overshoot down to -0.20x
  const clampedJaw = Math.max(-0.2, Math.min(1.38, sample.jawOpen));
  // Positive X rotation swings +Z front chin & lower teeth downward around the TMJ jaw hinge.
  rig.lowerJawPivot.rotation.x = clampedJaw * rig.maxOpenRad * 1.14;

  // Pivot the curved obsidian throat bridge at half the jaw angle around the TMJ hinge so it
  // seals the open maw seamlessly behind both tooth rows without ever protruding past lip or chin.
  const openPos = Math.max(0, clampedJaw);
  rig.oralCavityGroup.rotation.x = openPos * rig.maxOpenRad * 1.14 * 0.5;
  rig.oralCavityGroup.scale.y = rig.restOralScaleY;

  // Aggressive upper-fang snarl flare.
  rig.upperTeethGroup.position.y = rig.restUpperTeethPosY + sample.upperFangLift;

  // Articulated lateral pincer mandibles for insectoid masks.
  if (rig.pincerLeftPivot && rig.pincerRightPivot) {
    const spread = Math.max(-0.42, Math.min(1.35, sample.pincerSpread)) * rig.maxPincerSpreadRad * 1.15;
    rig.pincerLeftPivot.rotation.y = -spread;
    rig.pincerRightPivot.rotation.y = spread;
  }

  // Smooth predatory skull pitch, yaw whip, and death-roll twist layered cleanly on base head angle.
  rig.maskRoot.rotation.x = rig.baseHeadRotX + sample.headPitch;
  rig.maskRoot.rotation.y = rig.baseHeadRotY + (sample.headYaw ?? 0);
  rig.maskRoot.rotation.z = sample.headRoll ?? 0;
}

/**
 * Resets a HollowJawRig cleanly to its rest pose (all weapon teeth/jaw/skull offsets zeroed).
 */
export function resetHollowBitePose(rig: HollowJawRig): void {
  applyHollowBitePose(rig, {
    jawOpen: 0,
    pincerSpread: 0,
    headPitch: 0,
    headYaw: 0,
    headRoll: 0,
    upperFangLift: 0,
  });
}

const _tmpEuler = new THREE.Euler();
const _tmpQuat = new THREE.Quaternion();

function pushQuatTrackSample(out: number[], rx: number, ry: number, rz: number): void {
  _tmpEuler.set(rx, ry, rz, 'XYZ');
  _tmpQuat.setFromEuler(_tmpEuler);
  out.push(_tmpQuat.x, _tmpQuat.y, _tmpQuat.z, _tmpQuat.w);
}

/**
 * Samples synchronized jaw, oral cavity, mask head, upper teeth, and pincer KeyframeTracks
 * for show-accurate attack clips (`Attack_Slash`, `Huge_GroundSlam`, `Huge_ColossalSweep`, `Huge_CeroRoar`).
 */
export function sampleShowAttackJawTracks(
  rig: HollowJawRig,
  mode: ShowAttackJawMode,
  duration: number,
  steps: number,
): THREE.KeyframeTrack[] {
  const times: number[] = [];
  const jawQuats: number[] = [];
  const oralQuats: number[] = [];
  const maskQuats: number[] = [];
  const upperPos: number[] = [];
  const pincerLQuats: number[] = [];
  const pincerRQuats: number[] = [];
  const baseUpperX = rig.upperTeethGroup.position.x;
  const baseUpperY = rig.restUpperTeethPosY;
  const baseUpperZ = rig.upperTeethGroup.position.z;

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const sample = evaluateShowAttackJawPose(mode, u === 1 ? 0 : u);
    const clampedJaw = Math.max(-0.2, Math.min(1.38, sample.jawOpen));
    times.push(Number((u * duration).toFixed(4)));
    pushQuatTrackSample(jawQuats, clampedJaw * rig.maxOpenRad * 1.14, 0, 0);
    pushQuatTrackSample(oralQuats, Math.max(0, clampedJaw) * rig.maxOpenRad * 1.14 * 0.5, 0, 0);
    pushQuatTrackSample(
      maskQuats,
      rig.baseHeadRotX + sample.headPitch,
      rig.baseHeadRotY + sample.headYaw,
      sample.headRoll,
    );
    upperPos.push(baseUpperX, baseUpperY + sample.upperFangLift, baseUpperZ);
    if (rig.pincerLeftPivot && rig.pincerRightPivot) {
      const sp = Math.max(-0.42, Math.min(1.35, sample.pincerSpread)) * rig.maxPincerSpreadRad * 1.15;
      pushQuatTrackSample(pincerLQuats, 0, -sp, 0);
      pushQuatTrackSample(pincerRQuats, 0, sp, 0);
    }
  }

  const tracks: THREE.KeyframeTrack[] = [
    new THREE.QuaternionKeyframeTrack(`${rig.lowerJawPivot.name}.quaternion`, times, jawQuats),
    new THREE.QuaternionKeyframeTrack(`${rig.oralCavityGroup.name}.quaternion`, times, oralQuats),
    new THREE.QuaternionKeyframeTrack(`${rig.maskRoot.name}.quaternion`, times, maskQuats),
    new THREE.VectorKeyframeTrack(`${rig.upperTeethGroup.name}.position`, times, upperPos),
  ];
  if (rig.pincerLeftPivot && rig.pincerRightPivot) {
    tracks.push(
      new THREE.QuaternionKeyframeTrack(`${rig.pincerLeftPivot.name}.quaternion`, times, pincerLQuats),
      new THREE.QuaternionKeyframeTrack(`${rig.pincerRightPivot.name}.quaternion`, times, pincerRQuats),
    );
  }
  return tracks;
}

/**
 * Generates standard glTF-exportable Three.js `AnimationClip`s (`Bite_Chomp`, `Bite_QuickSnap`,
 * `Jaw_IdleSnarl`) directly targeting the separated jaw, teeth, skull thrash, AND (when `bodyTrackSampler`
 * is provided) the full-body predatory lunge & slash rig so exported `.glb` models ship with
 * silky-smooth, weighty shonen-anime bite attacks ready to play in Blender, Unreal Engine, Unity, and Godot.
 */
export function createHollowBiteAnimationClips(
  rig: HollowJawRig,
  bodyTrackSampler?: (
    mode: 'bite' | 'quickBite',
    duration: number,
    steps: number,
  ) => THREE.KeyframeTrack[],
): THREE.AnimationClip[] {
  const clips: THREE.AnimationClip[] = [];
  const baseUpperX = rig.upperTeethGroup.position.x;
  const baseUpperY = rig.restUpperTeethPosY;
  const baseUpperZ = rig.upperTeethGroup.position.z;

  // 1. Primary savage bite attack clip: Bite_Chomp (1.35s, 60 smooth keyframes)
  {
    const duration = 1.35;
    const steps = 60;
    const times: number[] = [];
    const jawQuats: number[] = [];
    const oralQuats: number[] = [];
    const maskQuats: number[] = [];
    const upperPos: number[] = [];
    const pincerLQuats: number[] = [];
    const pincerRQuats: number[] = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sample = evaluateBiteChompCycle(u === 1 ? 0 : u);
      const clampedJaw = Math.max(-0.2, Math.min(1.38, sample.jawOpen));
      times.push(Number((u * duration).toFixed(4)));
      pushQuatTrackSample(jawQuats, clampedJaw * rig.maxOpenRad * 1.14, 0, 0);
      pushQuatTrackSample(oralQuats, Math.max(0, clampedJaw) * rig.maxOpenRad * 1.14 * 0.5, 0, 0);
      pushQuatTrackSample(
        maskQuats,
        rig.baseHeadRotX + sample.headPitch,
        rig.baseHeadRotY + sample.headYaw,
        sample.headRoll,
      );
      upperPos.push(baseUpperX, baseUpperY + sample.upperFangLift, baseUpperZ);
      if (rig.pincerLeftPivot && rig.pincerRightPivot) {
        const sp = Math.max(-0.42, Math.min(1.35, sample.pincerSpread)) * rig.maxPincerSpreadRad * 1.15;
        pushQuatTrackSample(pincerLQuats, 0, -sp, 0);
        pushQuatTrackSample(pincerRQuats, 0, sp, 0);
      }
    }

    const tracks: THREE.KeyframeTrack[] = [
      new THREE.QuaternionKeyframeTrack(`${rig.lowerJawPivot.name}.quaternion`, times, jawQuats),
      new THREE.QuaternionKeyframeTrack(`${rig.oralCavityGroup.name}.quaternion`, times, oralQuats),
      new THREE.QuaternionKeyframeTrack(`${rig.maskRoot.name}.quaternion`, times, maskQuats),
      new THREE.VectorKeyframeTrack(`${rig.upperTeethGroup.name}.position`, times, upperPos),
    ];
    if (rig.pincerLeftPivot && rig.pincerRightPivot) {
      tracks.push(
        new THREE.QuaternionKeyframeTrack(`${rig.pincerLeftPivot.name}.quaternion`, times, pincerLQuats),
        new THREE.QuaternionKeyframeTrack(`${rig.pincerRightPivot.name}.quaternion`, times, pincerRQuats),
      );
    }
    if (bodyTrackSampler) {
      tracks.push(...bodyTrackSampler('bite', duration, steps));
    }
    clips.push(new THREE.AnimationClip('Bite_Chomp', duration, tracks));
  }

  // 2. Smooth lightning counter-bite clip: Bite_QuickSnap (0.56s, 28 smooth keyframes)
  {
    const duration = 0.56;
    const steps = 28;
    const times: number[] = [];
    const jawQuats: number[] = [];
    const oralQuats: number[] = [];
    const maskQuats: number[] = [];
    const upperPos: number[] = [];
    const pincerLQuats: number[] = [];
    const pincerRQuats: number[] = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const p = u === 1 ? 0 : u;
      const jaw = evalSmoothKeys(QUICK_BITE_JAW_KEYS, p);
      const pitch = evalSmoothKeys(QUICK_BITE_PITCH_KEYS, p);
      const yaw = evalSmoothKeys(QUICK_BITE_YAW_KEYS, p);
      const roll = evalSmoothKeys(QUICK_BITE_ROLL_KEYS, p);
      const lift = Math.max(0, jaw) * 0.018;
      const pincer = jaw > 0 ? jaw * 0.98 : jaw * 1.8;

      times.push(Number((u * duration).toFixed(4)));
      pushQuatTrackSample(jawQuats, jaw * rig.maxOpenRad * 1.14, 0, 0);
      pushQuatTrackSample(oralQuats, Math.max(0, jaw) * rig.maxOpenRad * 1.14 * 0.5, 0, 0);
      pushQuatTrackSample(maskQuats, rig.baseHeadRotX + pitch, rig.baseHeadRotY + yaw, roll);
      upperPos.push(baseUpperX, baseUpperY + lift, baseUpperZ);
      if (rig.pincerLeftPivot && rig.pincerRightPivot) {
        const sp = pincer * rig.maxPincerSpreadRad * 1.15;
        pushQuatTrackSample(pincerLQuats, 0, -sp, 0);
        pushQuatTrackSample(pincerRQuats, 0, sp, 0);
      }
    }

    const tracks: THREE.KeyframeTrack[] = [
      new THREE.QuaternionKeyframeTrack(`${rig.lowerJawPivot.name}.quaternion`, times, jawQuats),
      new THREE.QuaternionKeyframeTrack(`${rig.oralCavityGroup.name}.quaternion`, times, oralQuats),
      new THREE.QuaternionKeyframeTrack(`${rig.maskRoot.name}.quaternion`, times, maskQuats),
      new THREE.VectorKeyframeTrack(`${rig.upperTeethGroup.name}.position`, times, upperPos),
    ];
    if (rig.pincerLeftPivot && rig.pincerRightPivot) {
      tracks.push(
        new THREE.QuaternionKeyframeTrack(`${rig.pincerLeftPivot.name}.quaternion`, times, pincerLQuats),
        new THREE.QuaternionKeyframeTrack(`${rig.pincerRightPivot.name}.quaternion`, times, pincerRQuats),
      );
    }
    if (bodyTrackSampler) {
      tracks.push(...bodyTrackSampler('quickBite', duration, steps));
    }
    clips.push(new THREE.AnimationClip('Bite_QuickSnap', duration, tracks));
  }

  // 3. Smooth menacing snarl & grin-clench idle clip: Jaw_IdleSnarl (1.80s, 28 smooth keyframes)
  {
    const duration = 1.8;
    const steps = 28;
    const times: number[] = [];
    const jawQuats: number[] = [];
    const oralQuats: number[] = [];
    const upperPos: number[] = [];
    const pincerLQuats: number[] = [];
    const pincerRQuats: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const snarl = evalSmoothKeys(IDLE_SNARL_KEYS, u === 1 ? 0 : u);
      times.push(Number((u * duration).toFixed(4)));
      pushQuatTrackSample(jawQuats, snarl * rig.maxOpenRad * 1.14, 0, 0);
      pushQuatTrackSample(oralQuats, Math.max(0, snarl) * rig.maxOpenRad * 1.14 * 0.5, 0, 0);
      upperPos.push(baseUpperX, baseUpperY + Math.max(0, snarl) * 0.018, baseUpperZ);
      if (rig.pincerLeftPivot && rig.pincerRightPivot) {
        const sp = snarl * 0.9 * rig.maxPincerSpreadRad * 1.15;
        pushQuatTrackSample(pincerLQuats, 0, -sp, 0);
        pushQuatTrackSample(pincerRQuats, 0, sp, 0);
      }
    }
    const tracks: THREE.KeyframeTrack[] = [
      new THREE.QuaternionKeyframeTrack(`${rig.lowerJawPivot.name}.quaternion`, times, jawQuats),
      new THREE.QuaternionKeyframeTrack(`${rig.oralCavityGroup.name}.quaternion`, times, oralQuats),
      new THREE.VectorKeyframeTrack(`${rig.upperTeethGroup.name}.position`, times, upperPos),
    ];
    if (rig.pincerLeftPivot && rig.pincerRightPivot) {
      tracks.push(
        new THREE.QuaternionKeyframeTrack(`${rig.pincerLeftPivot.name}.quaternion`, times, pincerLQuats),
        new THREE.QuaternionKeyframeTrack(`${rig.pincerRightPivot.name}.quaternion`, times, pincerRQuats),
      );
    }
    clips.push(new THREE.AnimationClip('Jaw_IdleSnarl', duration, tracks));
  }

  return clips;
}
