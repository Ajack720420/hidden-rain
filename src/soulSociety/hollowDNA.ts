export type HollowClass = 'adjuchas' | 'hugeHollow';
export type HollowClassFilter = 'all' | HollowClass;
export type HollowViewMode = 'single' | 'lineup';
export type HollowPhysiqueId = 'male' | 'female';

export type HollowArchetypeId =
  | 'muscularBiped'
  | 'gorillaKnuckle'
  | 'serpentWyrm'
  | 'quadrupedBeast'
  | 'insectoidMantis'
  | 'fourArmedTitan'
  | 'wingedFiend'
  | 'arachnidStalker'
  | 'hoodedStalker'
  | 'colossalJuggernaut';

export type HollowMaskStyleId =
  | 'wingedBrow'
  | 'obeliskSlab'
  | 'beakedAvian'
  | 'gorillaSnout'
  | 'fangSerpent'
  | 'predatorFeline'
  | 'bullMinotaur'
  | 'insectMandible'
  | 'oniSplitJaw'
  | 'crownedSkull'
  | 'cyclopsVisor'
  | 'tricornPlate';

export type HollowHornStyleId =
  | 'none'
  | 'sweptBack'
  | 'twinVerticalSpikes'
  | 'ramCurl'
  | 'crownSpikes'
  | 'bullForward'
  | 'dorsalFinCrest'
  | 'antlerFork'
  | 'singleRhinoHorn'
  | 'tripleBladeCrest';

export type HollowMaskMarkingId =
  | 'none'
  | 'twinBrowSwirls'
  | 'tearStreaks'
  | 'crimsonWarStripes'
  | 'fractureCracks'
  | 'eyeRings'
  | 'foreheadSigil'
  | 'cheekTattoos';

export type HollowEyeColorId =
  | 'hollowGold'
  | 'ceroCrimson'
  | 'reishiCyan'
  | 'venomGreen'
  | 'paleWhite'
  | 'abyssViolet'
  | 'emberOrange';

export type HollowWeaponLimbId =
  | 'razorClaws'
  | 'boneScythes'
  | 'oversizedFists'
  | 'spikedClubs'
  | 'twinPincers'
  | 'boneShieldGauntlets'
  | 'elongatedTalons'
  | 'whipTendrils'
  | 'serratedBlades';

export type HollowBackFeatureId =
  | 'none'
  | 'whiteBoneShell'
  | 'jaggedSpineRidge'
  | 'exposedRibCage'
  | 'twinBoneSpikes'
  | 'tatteredMane'
  | 'crystalClusters'
  | 'batWings'
  | 'shoulderPauldrons';

export type HollowTailStyleId =
  | 'none'
  | 'whipTail'
  | 'spikedClubTail'
  | 'bladeTipTail'
  | 'scorpionStinger'
  | 'twinForkTail'
  | 'thickReptileTail';

export type HollowHolePositionId =
  | 'chestCenter'
  | 'chestLeft'
  | 'chestRight'
  | 'abdomen'
  | 'throatNeck'
  | 'shoulder';

export type HollowSkinPaletteId =
  | 'violetBruise'
  | 'oliveMoss'
  | 'charcoalSlate'
  | 'abyssBlack'
  | 'rustCrimson'
  | 'ashTeal'
  | 'midnightIndigo'
  | 'desertOchre'
  | 'toxicOlive'
  | 'obsidianViolet'
  | 'bloodMahogany'
  | 'stormSteel';

export type HollowBoneToneId = 'alabaster' | 'weatheredIvory' | 'paleLavender' | 'ashBone';

export interface HollowSkinPaletteSpec {
  id: HollowSkinPaletteId;
  label: string;
  skinPrimary: number;
  skinSecondary: number;
  carapace: number;
  markingHex: string;
  markingColor: number;
}

export interface HollowBoneToneSpec {
  id: HollowBoneToneId;
  label: string;
  boneColor: number;
  boneShade: number;
}

export interface HollowEyeColorSpec {
  id: HollowEyeColorId;
  label: string;
  hex: number;
  emissive: number;
}

export interface HollowOptionMeta<T extends string> {
  id: T;
  label: string;
  preferredClass?: HollowClass | 'both';
}

export const HOLLOW_ARCHETYPES: HollowOptionMeta<HollowArchetypeId>[] = [
  { id: 'muscularBiped', label: 'Muscular Brute', preferredClass: 'both' },
  { id: 'gorillaKnuckle', label: 'Ape Knuckle-Dragger', preferredClass: 'hugeHollow' },
  { id: 'serpentWyrm', label: 'Serpent Wyrm', preferredClass: 'hugeHollow' },
  { id: 'quadrupedBeast', label: 'Quadruped Predator', preferredClass: 'adjuchas' },
  { id: 'insectoidMantis', label: 'Insectoid Mantis', preferredClass: 'both' },
  { id: 'fourArmedTitan', label: 'Four-Armed Titan', preferredClass: 'hugeHollow' },
  { id: 'wingedFiend', label: 'Winged Aerial Fiend', preferredClass: 'both' },
  { id: 'arachnidStalker', label: 'Arachnid Stalker', preferredClass: 'adjuchas' },
  { id: 'hoodedStalker', label: 'Hooded Stalker', preferredClass: 'both' },
  { id: 'colossalJuggernaut', label: 'Armored Juggernaut', preferredClass: 'hugeHollow' },
];

export const HOLLOW_MASK_STYLES: HollowOptionMeta<HollowMaskStyleId>[] = [
  { id: 'wingedBrow', label: 'Winged-Brow Grin' },
  { id: 'obeliskSlab', label: 'Obelisk Tall Slab' },
  { id: 'beakedAvian', label: 'Beaked Twin-Ear' },
  { id: 'gorillaSnout', label: 'Heavy Primate Jaw' },
  { id: 'fangSerpent', label: 'Twin-Fanged Serpent' },
  { id: 'predatorFeline', label: 'Predator Feline' },
  { id: 'bullMinotaur', label: 'Bovine Skull' },
  { id: 'insectMandible', label: 'Insect Mandible' },
  { id: 'oniSplitJaw', label: 'Oni Split-Jaw' },
  { id: 'crownedSkull', label: 'Crowned Skull' },
  { id: 'cyclopsVisor', label: 'Cyclops Slit Visor' },
  { id: 'tricornPlate', label: 'Tricorn Bone Shield' },
];

export const HOLLOW_HORN_STYLES: HollowOptionMeta<HollowHornStyleId>[] = [
  { id: 'none', label: 'None' },
  { id: 'sweptBack', label: 'Swept-Back Horns' },
  { id: 'twinVerticalSpikes', label: 'Twin Vertical Ear-Spikes' },
  { id: 'ramCurl', label: 'Curled Ram Horns' },
  { id: 'crownSpikes', label: 'Jagged Bone Crown' },
  { id: 'bullForward', label: 'Forward Bull Horns' },
  { id: 'dorsalFinCrest', label: 'Dorsal Fin Crest' },
  { id: 'antlerFork', label: 'Forked Antlers' },
  { id: 'singleRhinoHorn', label: 'Central Rhino Horn' },
  { id: 'tripleBladeCrest', label: 'Triple Blade Crest' },
];

export const HOLLOW_MASK_MARKINGS: HollowOptionMeta<HollowMaskMarkingId>[] = [
  { id: 'none', label: 'Clean Bone' },
  { id: 'twinBrowSwirls', label: 'Twin Brow Swirls' },
  { id: 'tearStreaks', label: 'Hollow Tear Streaks' },
  { id: 'crimsonWarStripes', label: 'Crimson War Stripes' },
  { id: 'fractureCracks', label: 'Skull Fractures' },
  { id: 'eyeRings', label: 'Dark Eye Rings' },
  { id: 'foreheadSigil', label: 'Forehead Rune' },
  { id: 'cheekTattoos', label: 'Cheek Fang Marks' },
];

export const HOLLOW_EYE_COLORS: HollowEyeColorSpec[] = [
  { id: 'hollowGold', label: 'Hollow Gold', hex: 0xf7c948, emissive: 0xd99b00 },
  { id: 'ceroCrimson', label: 'Cero Crimson', hex: 0xff3b52, emissive: 0xd91834 },
  { id: 'reishiCyan', label: 'Reishi Cyan', hex: 0x52ecff, emissive: 0x0ea5e9 },
  { id: 'venomGreen', label: 'Venom Green', hex: 0x84f542, emissive: 0x3ba816 },
  { id: 'paleWhite', label: 'Spectral White', hex: 0xf8fafc, emissive: 0xcbd5e1 },
  { id: 'abyssViolet', label: 'Abyss Violet', hex: 0xc084fc, emissive: 0x7e22ce },
  { id: 'emberOrange', label: 'Ember Orange', hex: 0xff7b29, emissive: 0xea580c },
];

export const HOLLOW_WEAPON_LIMBS: HollowOptionMeta<HollowWeaponLimbId>[] = [
  { id: 'razorClaws', label: 'Razor Claws' },
  { id: 'boneScythes', label: 'Bone Scythes' },
  { id: 'oversizedFists', label: 'Crusher Fists' },
  { id: 'spikedClubs', label: 'Spiked Bone Clubs' },
  { id: 'twinPincers', label: 'Chitin Pincers' },
  { id: 'boneShieldGauntlets', label: 'Bone-Plate Gauntlets' },
  { id: 'elongatedTalons', label: 'Elongated Talons' },
  { id: 'whipTendrils', label: 'Lashing Tendrils' },
  { id: 'serratedBlades', label: 'Serrated Forearm Blades' },
];

export const HOLLOW_BACK_FEATURES: HollowOptionMeta<HollowBackFeatureId>[] = [
  { id: 'none', label: 'Smooth Back' },
  { id: 'whiteBoneShell', label: 'White Bone Shell' },
  { id: 'jaggedSpineRidge', label: 'Jagged Spine Ridge' },
  { id: 'exposedRibCage', label: 'Exposed Dorsal Ribs' },
  { id: 'twinBoneSpikes', label: 'Twin Shoulder Spikes' },
  { id: 'tatteredMane', label: 'Spiked Fur Mane' },
  { id: 'crystalClusters', label: 'Hueco Quartz Spires' },
  { id: 'batWings', label: 'Bone-Ribbed Wings' },
  { id: 'shoulderPauldrons', label: 'Heavy Bone Pauldrons' },
];

export const HOLLOW_TAIL_STYLES: HollowOptionMeta<HollowTailStyleId>[] = [
  { id: 'none', label: 'No Tail' },
  { id: 'whipTail', label: 'Whip Tail' },
  { id: 'spikedClubTail', label: 'Spiked Mace Tail' },
  { id: 'bladeTipTail', label: 'Bone-Blade Tail' },
  { id: 'scorpionStinger', label: 'Arching Stinger' },
  { id: 'twinForkTail', label: 'Twin Forked Tail' },
  { id: 'thickReptileTail', label: 'Heavy Reptile Tail' },
];

export const HOLLOW_HOLE_POSITIONS: HollowOptionMeta<HollowHolePositionId>[] = [
  { id: 'chestCenter', label: 'Sternum Center' },
  { id: 'chestLeft', label: 'Left Chest' },
  { id: 'chestRight', label: 'Right Chest' },
  { id: 'abdomen', label: 'Abdomen' },
  { id: 'throatNeck', label: 'Throat / Collar' },
  { id: 'shoulder', label: 'Left Shoulder' },
];

export const HOLLOW_SKIN_PALETTES: HollowSkinPaletteSpec[] = [
  {
    id: 'violetBruise',
    label: 'Violet Bruise',
    skinPrimary: 0x523778,
    skinSecondary: 0x331f52,
    carapace: 0x1d1130,
    markingHex: '#b32d68',
    markingColor: 0xb32d68,
  },
  {
    id: 'oliveMoss',
    label: 'Olive Brute',
    skinPrimary: 0x4b5c3d,
    skinSecondary: 0x2e3b25,
    carapace: 0x1b2416,
    markingHex: '#9c2d3e',
    markingColor: 0x9c2d3e,
  },
  {
    id: 'charcoalSlate',
    label: 'Charcoal Slate',
    skinPrimary: 0x3d4854,
    skinSecondary: 0x242c36,
    carapace: 0x141921,
    markingHex: '#a82942',
    markingColor: 0xa82942,
  },
  {
    id: 'abyssBlack',
    label: 'Abyss Black',
    skinPrimary: 0x242838,
    skinSecondary: 0x151824,
    carapace: 0x373c52,
    markingHex: '#c42442',
    markingColor: 0xc42442,
  },
  {
    id: 'rustCrimson',
    label: 'Rust Stalker',
    skinPrimary: 0x693435,
    skinSecondary: 0x421d20,
    carapace: 0x261013,
    markingHex: '#1b1116',
    markingColor: 0x1b1116,
  },
  {
    id: 'ashTeal',
    label: 'Serpent Teal',
    skinPrimary: 0x2e535e,
    skinSecondary: 0x1b343d,
    carapace: 0x102027,
    markingHex: '#7e254c',
    markingColor: 0x7e254c,
  },
  {
    id: 'midnightIndigo',
    label: 'Midnight Indigo',
    skinPrimary: 0x2f3961,
    skinSecondary: 0x1c2240,
    carapace: 0x11152b,
    markingHex: '#c82d52',
    markingColor: 0xc82d52,
  },
  {
    id: 'desertOchre',
    label: 'Hueco Sand Ochre',
    skinPrimary: 0x6e5945,
    skinSecondary: 0x48382a,
    carapace: 0x2c2119,
    markingHex: '#8a1e2a',
    markingColor: 0x8a1e2a,
  },
  {
    id: 'toxicOlive',
    label: 'Swamp Moss',
    skinPrimary: 0x405234,
    skinSecondary: 0x27331e,
    carapace: 0x161f12,
    markingHex: '#8f2c4a',
    markingColor: 0x8f2c4a,
  },
  {
    id: 'obsidianViolet',
    label: 'Obsidian Violet',
    skinPrimary: 0x3e2459,
    skinSecondary: 0x241338,
    carapace: 0x150a24,
    markingHex: '#c92e64',
    markingColor: 0xc92e64,
  },
  {
    id: 'bloodMahogany',
    label: 'Blood Mahogany',
    skinPrimary: 0x5c262d,
    skinSecondary: 0x38141a,
    carapace: 0x210b0f,
    markingHex: '#9e2a4a',
    markingColor: 0x9e2a4a,
  },
  {
    id: 'stormSteel',
    label: 'Storm Steel',
    skinPrimary: 0x45556e,
    skinSecondary: 0x2a3548,
    carapace: 0x181f2c,
    markingHex: '#b32846',
    markingColor: 0xb32846,
  },
];

export const HOLLOW_BONE_TONES: HollowBoneToneSpec[] = [
  { id: 'alabaster', label: 'Pure Alabaster', boneColor: 0xf5f3ef, boneShade: 0xd0cedb },
  { id: 'weatheredIvory', label: 'Weathered Ivory', boneColor: 0xeae4d6, boneShade: 0xc4bdd0 },
  { id: 'paleLavender', label: 'Moonlit Lavender Bone', boneColor: 0xe7e2f4, boneShade: 0xbab1d6 },
  { id: 'ashBone', label: 'Ash Bone', boneColor: 0xdce0e8, boneShade: 0xb0b7c7 },
];

export const HOLLOW_PHYSIQUES: HollowOptionMeta<HollowPhysiqueId>[] = [
  { id: 'female', label: 'Female Huntress' },
  { id: 'male', label: 'Male Brute' },
];

export interface HollowDNA {
  seed: string;
  name: string;
  hollowClass: HollowClass;
  physique?: HollowPhysiqueId;
  archetype: HollowArchetypeId;
  maskStyle: HollowMaskStyleId;
  hornStyle: HollowHornStyleId;
  maskMarking: HollowMaskMarkingId;
  eyeColor: HollowEyeColorId;
  weaponLimb: HollowWeaponLimbId;
  backFeature: HollowBackFeatureId;
  tailStyle: HollowTailStyleId;
  holePosition: HollowHolePositionId;
  skinPalette: HollowSkinPaletteId;
  boneTone: HollowBoneToneId;
  /** Target height in meters (Adjuchas: ~2.7–5.6m, Huge Hollow: ~5.8–10.8m) */
  heightMeters: number;
  /** Body musculature / width multiplier (0.78–1.34) */
  bulk: number;
  /** Female bust size multiplier (0.70–1.50, default ~1.20) */
  bustScale?: number;
  /** Arm / limb length multiplier (0.85–1.32) */
  limbReach: number;
  /** Mask scale multiplier (0.88–1.28) */
  maskScale: number;
  /** Forward hunched posture angle in radians (0.05–0.48) */
  hunch: number;
  /** Subtle organic asymmetry (-1..1) */
  asymmetry: number;
}

export type LockableHollowTrait =
  | 'hollowClass'
  | 'physique'
  | 'archetype'
  | 'maskStyle'
  | 'hornStyle'
  | 'maskMarking'
  | 'eyeColor'
  | 'weaponLimb'
  | 'backFeature'
  | 'tailStyle'
  | 'holePosition'
  | 'skinPalette'
  | 'boneTone';

export type HollowTraitLocks = Partial<Record<LockableHollowTrait, boolean>>;

// Fast deterministic PRNG (Mulberry32) + string seed hash (FNV-1a 32-bit)
export function hashSeedString(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function createSeededRng(seed: string | number): () => number {
  let state = typeof seed === 'number' ? seed >>> 0 : hashSeedString(seed);
  if (state === 0) state = 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRandomSeedCode(hollowClass: HollowClass, entropy?: number): string {
  const prefix = hollowClass === 'adjuchas' ? 'ADJ' : 'HUG';
  const raw =
    entropy !== undefined
      ? (entropy >>> 0)
      : Math.floor(Math.random() * 0xffffffff) >>> 0;
  const hex = raw.toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
  return `${prefix}-${hex}`;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function range(min: number, max: number, rng: () => number): number {
  return min + (max - min) * rng();
}

const NAME_SYLLABLES_A = [
  'Kar',
  'Zor',
  'Mal',
  'Vex',
  'Gra',
  'Nok',
  'Dhu',
  'Rha',
  'Vor',
  'Ska',
  'Bel',
  'Tor',
  'Kha',
  'Drak',
  'Yul',
  'Fen',
  'Ash',
  'Mor',
  'Gorr',
  'Xul',
  'Vra',
  'Shun',
  'Orr',
  'Thal',
];

const NAME_SYLLABLES_B = [
  'gath',
  'mok',
  'vok',
  'riss',
  'dorn',
  'kesh',
  'thar',
  'nuk',
  'zeth',
  'braw',
  'skul',
  'fang',
  'maw',
  'kral',
  'vein',
  'rosh',
  'dusk',
  'grim',
  'lux',
  'gorn',
  'rak',
  'morn',
];

const ARCHETYPE_EPITHETS: Record<HollowArchetypeId, string[]> = {
  muscularBiped: ['Crusher', 'Ravager', 'Breaker', 'Mauler'],
  gorillaKnuckle: ['Behemoth', 'Ape-Hulk', 'Earthshaker', 'Knuckle-Colossus'],
  serpentWyrm: ['Coil-Wyrm', 'Serpent', 'Abyss-Eel', 'Devourer'],
  quadrupedBeast: ['Panther', 'Hound', 'Prowler', 'Fang-Runner'],
  insectoidMantis: ['Mantis', 'Scythe-Stalker', 'Carapace-Hunter', 'Reaper'],
  fourArmedTitan: ['Four-Arm Titan', 'Asura', 'Juggernaut', 'War-Fiend'],
  wingedFiend: ['Nightwing', 'Sky-Shriek', 'Harpy', 'Dread-Bat'],
  arachnidStalker: ['Arachnid', 'Brood-Crawler', 'Venom-Walker', 'Scorpion'],
  hoodedStalker: ['Shroud-Stalker', 'Beak-Hunter', 'Gloom-Reaver', 'Prowler'],
  colossalJuggernaut: ['Bastion', 'Shell-Titan', 'Siege-Hulk', 'Dreadnought'],
};

export function generateHollowName(
  archetype: HollowArchetypeId,
  hollowClass: HollowClass,
  rng: () => number,
): string {
  const base = `${pick(NAME_SYLLABLES_A, rng)}${pick(NAME_SYLLABLES_B, rng)}`;
  const epithet = pick(ARCHETYPE_EPITHETS[archetype], rng);
  return hollowClass === 'hugeHollow' ? `${base} the ${epithet}` : `${base} (${epithet})`;
}

/**
 * Picks an archetype weighted by Hollow class while allowing wild cross-class diversity.
 * Strictly NEVER generates Menos Grande / Gillians!
 */
function pickArchetypeForClass(hollowClass: HollowClass, rng: () => number): HollowArchetypeId {
  const preferred = HOLLOW_ARCHETYPES.filter(
    (a) => a.preferredClass === hollowClass || a.preferredClass === 'both',
  );
  // 85% class-native silhouette, 15% rare cross-class mutation for extra surprise
  if (rng() < 0.85 && preferred.length > 0) {
    return pick(preferred, rng).id;
  }
  return pick(HOLLOW_ARCHETYPES, rng).id;
}

export function getHollowSignature(dna: HollowDNA): string {
  return [
    dna.hollowClass,
    dna.archetype,
    dna.maskStyle,
    dna.hornStyle,
    dna.weaponLimb,
    dna.backFeature,
    dna.skinPalette,
  ].join('|');
}

export interface GenerateHollowOptions {
  seed?: string;
  classFilter?: HollowClassFilter;
  locks?: HollowTraitLocks;
  base?: HollowDNA;
}

interface ArchetypeDesignAffinity {
  masks: readonly HollowMaskStyleId[];
  horns: readonly HollowHornStyleId[];
  weapons: readonly HollowWeaponLimbId[];
  backs: readonly HollowBackFeatureId[];
  palettes: readonly HollowSkinPaletteId[];
  bulkRange: [number, number];
  limbReachRange: [number, number];
  maskScaleRange: [number, number];
  hunchRange: [number, number];
}

const ARCHETYPE_DESIGN_AFFINITIES: Record<HollowArchetypeId, ArchetypeDesignAffinity> = {
  muscularBiped: {
    masks: ['wingedBrow', 'crownedSkull', 'oniSplitJaw', 'predatorFeline', 'tricornPlate'],
    horns: ['twinVerticalSpikes', 'sweptBack', 'tripleBladeCrest', 'crownSpikes', 'none'],
    weapons: ['razorClaws', 'elongatedTalons', 'serratedBlades', 'boneShieldGauntlets'],
    backs: ['shoulderPauldrons', 'whiteBoneShell', 'jaggedSpineRidge', 'twinBoneSpikes', 'none'],
    palettes: ['violetBruise', 'obsidianViolet', 'midnightIndigo', 'abyssBlack', 'bloodMahogany'],
    bulkRange: [0.88, 1.12],
    limbReachRange: [1.0, 1.2],
    maskScaleRange: [0.86, 1.02],
    hunchRange: [0.08, 0.2],
  },
  gorillaKnuckle: {
    masks: ['gorillaSnout', 'obeliskSlab', 'bullMinotaur', 'oniSplitJaw'],
    horns: ['bullForward', 'ramCurl', 'singleRhinoHorn', 'none'],
    weapons: ['oversizedFists', 'spikedClubs', 'boneShieldGauntlets'],
    backs: ['exposedRibCage', 'jaggedSpineRidge', 'shoulderPauldrons', 'tatteredMane'],
    palettes: ['charcoalSlate', 'oliveMoss', 'bloodMahogany', 'abyssBlack', 'stormSteel'],
    bulkRange: [1.04, 1.24],
    limbReachRange: [1.08, 1.26],
    maskScaleRange: [0.9, 1.08],
    hunchRange: [0.22, 0.38],
  },
  serpentWyrm: {
    masks: ['fangSerpent', 'crownedSkull', 'beakedAvian', 'tricornPlate'],
    horns: ['crownSpikes', 'sweptBack', 'dorsalFinCrest', 'tripleBladeCrest'],
    weapons: ['elongatedTalons', 'serratedBlades', 'whipTendrils', 'razorClaws'],
    backs: ['jaggedSpineRidge', 'crystalClusters', 'twinBoneSpikes', 'whiteBoneShell'],
    palettes: ['ashTeal', 'midnightIndigo', 'obsidianViolet', 'toxicOlive', 'abyssBlack'],
    bulkRange: [0.92, 1.12],
    limbReachRange: [1.02, 1.22],
    maskScaleRange: [0.9, 1.08],
    hunchRange: [0.08, 0.2],
  },
  quadrupedBeast: {
    masks: ['predatorFeline', 'bullMinotaur', 'fangSerpent', 'wingedBrow'],
    horns: ['sweptBack', 'bullForward', 'antlerFork', 'twinVerticalSpikes'],
    weapons: ['razorClaws', 'elongatedTalons', 'serratedBlades'],
    backs: ['jaggedSpineRidge', 'tatteredMane', 'twinBoneSpikes', 'none'],
    palettes: ['midnightIndigo', 'abyssBlack', 'violetBruise', 'bloodMahogany', 'desertOchre'],
    bulkRange: [0.88, 1.1],
    limbReachRange: [0.96, 1.18],
    maskScaleRange: [0.88, 1.06],
    hunchRange: [0.06, 0.18],
  },
  insectoidMantis: {
    masks: ['insectMandible', 'cyclopsVisor', 'beakedAvian', 'tricornPlate'],
    horns: ['twinVerticalSpikes', 'antlerFork', 'tripleBladeCrest', 'dorsalFinCrest'],
    weapons: ['boneScythes', 'twinPincers', 'serratedBlades', 'elongatedTalons'],
    backs: ['whiteBoneShell', 'crystalClusters', 'twinBoneSpikes', 'exposedRibCage'],
    palettes: ['toxicOlive', 'ashTeal', 'obsidianViolet', 'abyssBlack', 'stormSteel'],
    bulkRange: [0.82, 1.04],
    limbReachRange: [1.04, 1.24],
    maskScaleRange: [0.86, 1.04],
    hunchRange: [0.1, 0.24],
  },
  fourArmedTitan: {
    masks: ['oniSplitJaw', 'crownedSkull', 'bullMinotaur', 'wingedBrow'],
    horns: ['crownSpikes', 'tripleBladeCrest', 'bullForward', 'ramCurl'],
    weapons: ['serratedBlades', 'boneShieldGauntlets', 'razorClaws', 'spikedClubs'],
    backs: ['shoulderPauldrons', 'jaggedSpineRidge', 'twinBoneSpikes', 'exposedRibCage'],
    palettes: ['stormSteel', 'obsidianViolet', 'bloodMahogany', 'charcoalSlate', 'midnightIndigo'],
    bulkRange: [0.98, 1.18],
    limbReachRange: [1.0, 1.18],
    maskScaleRange: [0.86, 1.04],
    hunchRange: [0.1, 0.24],
  },
  wingedFiend: {
    masks: ['wingedBrow', 'beakedAvian', 'crownedSkull', 'insectMandible'],
    horns: ['sweptBack', 'twinVerticalSpikes', 'antlerFork', 'tripleBladeCrest'],
    weapons: ['elongatedTalons', 'razorClaws', 'boneScythes', 'serratedBlades'],
    backs: ['batWings'],
    palettes: ['obsidianViolet', 'bloodMahogany', 'violetBruise', 'abyssBlack', 'midnightIndigo'],
    bulkRange: [0.84, 1.04],
    limbReachRange: [1.04, 1.24],
    maskScaleRange: [0.84, 1.0],
    hunchRange: [0.08, 0.2],
  },
  arachnidStalker: {
    masks: ['insectMandible', 'fangSerpent', 'cyclopsVisor', 'tricornPlate'],
    horns: ['crownSpikes', 'twinVerticalSpikes', 'none', 'tripleBladeCrest'],
    weapons: ['twinPincers', 'boneScythes', 'elongatedTalons'],
    backs: ['crystalClusters', 'jaggedSpineRidge', 'whiteBoneShell', 'exposedRibCage'],
    palettes: ['abyssBlack', 'charcoalSlate', 'obsidianViolet', 'ashTeal', 'rustCrimson'],
    bulkRange: [0.86, 1.08],
    limbReachRange: [0.98, 1.18],
    maskScaleRange: [0.88, 1.06],
    hunchRange: [0.08, 0.2],
  },
  hoodedStalker: {
    masks: ['beakedAvian', 'obeliskSlab', 'cyclopsVisor', 'wingedBrow'],
    horns: ['twinVerticalSpikes', 'sweptBack', 'dorsalFinCrest', 'none'],
    weapons: ['boneScythes', 'elongatedTalons', 'whipTendrils', 'razorClaws'],
    backs: ['tatteredMane', 'twinBoneSpikes', 'jaggedSpineRidge', 'none'],
    palettes: ['rustCrimson', 'abyssBlack', 'obsidianViolet', 'midnightIndigo', 'charcoalSlate'],
    bulkRange: [0.82, 1.0],
    limbReachRange: [1.02, 1.22],
    maskScaleRange: [0.84, 1.0],
    hunchRange: [0.1, 0.22],
  },
  colossalJuggernaut: {
    masks: ['bullMinotaur', 'tricornPlate', 'obeliskSlab', 'oniSplitJaw'],
    horns: ['bullForward', 'ramCurl', 'singleRhinoHorn', 'crownSpikes'],
    weapons: ['boneShieldGauntlets', 'oversizedFists', 'spikedClubs'],
    backs: ['whiteBoneShell', 'shoulderPauldrons', 'crystalClusters', 'exposedRibCage'],
    palettes: ['charcoalSlate', 'stormSteel', 'bloodMahogany', 'oliveMoss', 'desertOchre'],
    bulkRange: [1.04, 1.24],
    limbReachRange: [0.96, 1.14],
    maskScaleRange: [0.88, 1.06],
    hunchRange: [0.18, 0.34],
  },
};

function pickWeighted<T>(preferred: readonly T[], fallback: readonly T[], rng: () => number, bias = 0.78): T {
  return rng() < bias && preferred.length > 0 ? pick(preferred, rng) : pick(fallback, rng);
}

/**
 * Generates a fully deterministic, art-directed Adjuchas or Huge Hollow DNA with
 * archetype-cohesive mask, horn, armor, and proportion affinities.
 * Strictly excludes Menos Grande / Gillians by design.
 */
export function generateRandomHollowDNA(options: GenerateHollowOptions = {}): HollowDNA {
  const { classFilter = 'all', locks = {}, base } = options;

  // Determine class first (honoring lock or filter)
  const initialSeed = options.seed ?? makeRandomSeedCode(classFilter === 'hugeHollow' ? 'hugeHollow' : 'adjuchas');
  const rng = createSeededRng(initialSeed);

  let hollowClass: HollowClass;
  if (locks.hollowClass && base) {
    hollowClass = base.hollowClass;
  } else if (classFilter === 'adjuchas' || classFilter === 'hugeHollow') {
    hollowClass = classFilter;
  } else {
    hollowClass = rng() < 0.5 ? 'adjuchas' : 'hugeHollow';
  }

  const seed = options.seed ?? makeRandomSeedCode(hollowClass, Math.floor(rng() * 0xffffffff));

  const archetype =
    locks.archetype && base ? base.archetype : pickArchetypeForClass(hollowClass, rng);
  const affinity = ARCHETYPE_DESIGN_AFFINITIES[archetype];

  const maskStyle =
    locks.maskStyle && base
      ? base.maskStyle
      : pickWeighted(
          affinity.masks,
          HOLLOW_MASK_STYLES.map((m) => m.id),
          rng,
        );
  const hornStyle =
    locks.hornStyle && base
      ? base.hornStyle
      : pickWeighted(
          affinity.horns,
          HOLLOW_HORN_STYLES.map((h) => h.id),
          rng,
        );
  const maskMarking =
    locks.maskMarking && base ? base.maskMarking : pick(HOLLOW_MASK_MARKINGS, rng).id;
  const eyeColor = locks.eyeColor && base ? base.eyeColor : pick(HOLLOW_EYE_COLORS, rng).id;
  const weaponLimb =
    locks.weaponLimb && base
      ? base.weaponLimb
      : pickWeighted(
          affinity.weapons,
          HOLLOW_WEAPON_LIMBS.map((w) => w.id),
          rng,
        );

  // Archetype-aware back feature & tail choices so silhouettes stay cohesive and non-cluttered
  let backFeature: HollowBackFeatureId;
  if (locks.backFeature && base) {
    backFeature = base.backFeature;
  } else if (archetype === 'wingedFiend') {
    backFeature = 'batWings';
  } else {
    const candidates = HOLLOW_BACK_FEATURES.filter((b) =>
      archetype === 'serpentWyrm' ? b.id !== 'batWings' : true,
    ).map((b) => b.id);
    backFeature = pickWeighted(affinity.backs, candidates, rng);
  }

  let tailStyle: HollowTailStyleId;
  if (locks.tailStyle && base) {
    tailStyle = base.tailStyle;
  } else if (archetype === 'serpentWyrm') {
    tailStyle = 'none'; // Serpent body IS the massive tail
  } else if (archetype === 'arachnidStalker') {
    tailStyle = rng() < 0.72 ? 'scorpionStinger' : 'bladeTipTail';
  } else if (archetype === 'quadrupedBeast') {
    tailStyle = pick(['whipTail', 'bladeTipTail', 'spikedClubTail', 'twinForkTail', 'thickReptileTail'], rng);
  } else {
    tailStyle = pick(HOLLOW_TAIL_STYLES, rng).id;
  }

  const holePosition =
    locks.holePosition && base ? base.holePosition : pick(HOLLOW_HOLE_POSITIONS, rng).id;
  const skinPalette =
    locks.skinPalette && base
      ? base.skinPalette
      : pickWeighted(
          affinity.palettes,
          HOLLOW_SKIN_PALETTES.map((p) => p.id),
          rng,
          0.72,
        );
  const boneTone = locks.boneTone && base ? base.boneTone : pick(HOLLOW_BONE_TONES, rng).id;

  // Class- and archetype-calibrated heroic anime proportions (prevents inflated balloon torsos & bobbleheads!)
  const heightMeters =
    hollowClass === 'adjuchas'
      ? Number(range(2.9, 5.4, rng).toFixed(2))
      : Number(range(6.2, 10.6, rng).toFixed(2));

  const classBulkBoost = hollowClass === 'hugeHollow' ? 0.06 : 0.0;
  const bulk = Number(
    Math.min(1.26, range(affinity.bulkRange[0], affinity.bulkRange[1], rng) + classBulkBoost).toFixed(2),
  );
  const limbReach = Number(range(affinity.limbReachRange[0], affinity.limbReachRange[1], rng).toFixed(2));
  const maskScale = Number(range(affinity.maskScaleRange[0], affinity.maskScaleRange[1], rng).toFixed(2));
  const hunch = Number(range(affinity.hunchRange[0], affinity.hunchRange[1], rng).toFixed(2));
  const asymmetry = Number(range(-0.35, 0.35, rng).toFixed(2));

  const name = generateHollowName(archetype, hollowClass, rng);

  // Deterministic physique & bustScale derivation without perturbing main trait RNG stream
  const physRng = createSeededRng(`${seed}:physique:${archetype}`);
  const femaleChance =
    archetype === 'wingedFiend' ||
    archetype === 'serpentWyrm' ||
    archetype === 'hoodedStalker' ||
    archetype === 'muscularBiped' ||
    archetype === 'insectoidMantis' ||
    archetype === 'arachnidStalker'
      ? 0.52
      : 0.34;
  const physique: HollowPhysiqueId =
    locks.physique && base?.physique
      ? base.physique
      : physRng() < femaleChance
        ? 'female'
        : 'male';
  const bustScale = Number(range(1.04, 1.38, physRng).toFixed(2));

  return {
    seed,
    name,
    hollowClass,
    physique,
    archetype,
    maskStyle,
    hornStyle,
    maskMarking,
    eyeColor,
    weaponLimb,
    backFeature,
    tailStyle,
    holePosition,
    skinPalette,
    boneTone,
    heightMeters,
    bulk,
    bustScale,
    limbReach,
    maskScale,
    hunch,
    asymmetry,
  };
}

/**
 * Generates a guaranteed-diverse batch of N Hollows with zero duplicate signatures,
 * maximizing archetype, mask, and skin palette variety for game randomizer packs.
 */
export function generateHollowBatch(
  count: number,
  classFilter: HollowClassFilter = 'all',
  batchSeed?: string,
): HollowDNA[] {
  const masterSeed = batchSeed ?? `BATCH-${Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase()}`;
  const rng = createSeededRng(masterSeed);

  // Shuffled archetype, mask, and palette decks to prevent repeating silhouettes in small batches!
  const shuffle = <T,>(arr: readonly T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const archetypeDeck = shuffle(HOLLOW_ARCHETYPES.map((a) => a.id));
  const maskDeck = shuffle(HOLLOW_MASK_STYLES.map((m) => m.id));
  const paletteDeck = shuffle(HOLLOW_SKIN_PALETTES.map((p) => p.id));

  const seenSignatures = new Set<string>();
  const results: HollowDNA[] = [];

  for (let i = 0; i < count; i++) {
    let candidate: HollowDNA | null = null;

    for (let attempt = 0; attempt < 24; attempt++) {
      const subClass: HollowClass =
        classFilter === 'all'
          ? i % 2 === 0
            ? 'hugeHollow'
            : 'adjuchas'
          : classFilter;

      const subSeed = `${subClass === 'adjuchas' ? 'ADJ' : 'HUG'}-${hashSeedString(
        `${masterSeed}:${i}:${attempt}`,
      )
        .toString(16)
        .toUpperCase()
        .padStart(6, '0')
        .slice(0, 6)}`;

      const forcedArchetype = archetypeDeck[(i + attempt) % archetypeDeck.length];
      const forcedMask = maskDeck[(i + attempt * 3) % maskDeck.length];
      const forcedPalette = paletteDeck[(i + attempt * 5) % paletteDeck.length];

      const rolled = generateRandomHollowDNA({
        seed: subSeed,
        classFilter: subClass,
      });

      const dna: HollowDNA = {
        ...rolled,
        archetype: forcedArchetype,
        maskStyle: forcedMask,
        skinPalette: forcedPalette,
        backFeature: forcedArchetype === 'wingedFiend' ? 'batWings' : rolled.backFeature,
        tailStyle:
          forcedArchetype === 'serpentWyrm'
            ? 'none'
            : forcedArchetype === 'arachnidStalker'
              ? 'scorpionStinger'
              : rolled.tailStyle,
      };
      dna.name = generateHollowName(dna.archetype, dna.hollowClass, createSeededRng(`${subSeed}:name`));

      const sig = getHollowSignature(dna);
      if (!seenSignatures.has(sig)) {
        seenSignatures.add(sig);
        candidate = dna;
        break;
      }
    }

    if (candidate) {
      results.push(candidate);
    }
  }

  return results;
}

export function getSkinPaletteSpec(id: HollowSkinPaletteId): HollowSkinPaletteSpec {
  return HOLLOW_SKIN_PALETTES.find((p) => p.id === id) ?? HOLLOW_SKIN_PALETTES[0];
}

export function getBoneToneSpec(id: HollowBoneToneId): HollowBoneToneSpec {
  return HOLLOW_BONE_TONES.find((b) => b.id === id) ?? HOLLOW_BONE_TONES[0];
}

export function getEyeColorSpec(id: HollowEyeColorId): HollowEyeColorSpec {
  return HOLLOW_EYE_COLORS.find((e) => e.id === id) ?? HOLLOW_EYE_COLORS[0];
}

export function formatHollowFileName(dna: HollowDNA): string {
  const cls = dna.hollowClass === 'adjuchas' ? 'Adjuchas' : 'HugeHollow';
  const arch = dna.archetype.charAt(0).toUpperCase() + dna.archetype.slice(1);
  const mask = dna.maskStyle.charAt(0).toUpperCase() + dna.maskStyle.slice(1);
  const safeSeed = dna.seed.replace(/[^A-Za-z0-9_-]/g, '');
  return `${cls}_${arch}_${mask}_${safeSeed}`;
}

export function serializeHollowDNA(dna: HollowDNA): string {
  return JSON.stringify(dna, null, 2);
}

export function parseHollowDNA(raw: string): HollowDNA | null {
  try {
    const parsed = JSON.parse(raw) as Partial<HollowDNA>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.hollowClass !== 'adjuchas' && parsed.hollowClass !== 'hugeHollow') return null;
    const arch = HOLLOW_ARCHETYPES.find((a) => a.id === parsed.archetype)?.id;
    const mask = HOLLOW_MASK_STYLES.find((m) => m.id === parsed.maskStyle)?.id;
    if (!arch || !mask) return null;
    const base = generateRandomHollowDNA({
      seed: typeof parsed.seed === 'string' && parsed.seed.length > 0 ? parsed.seed : undefined,
      classFilter: parsed.hollowClass,
    });
    return {
      ...base,
      ...parsed,
      hollowClass: parsed.hollowClass,
      archetype: arch,
      maskStyle: mask,
    };
  } catch {
    return null;
  }
}

export interface HollowPreset {
  id: string;
  label: string;
  dna: HollowDNA;
}

/**
 * Curated anime-inspired Adjuchas & Huge Hollow presets (zero Menos Grande / Gillians!)
 * spanning iconic silhouettes: Winged-Brow Violet Brute, Coiled Serpent Wyrm,
 * Obelisk-Faced Hulk, Beaked Stalker, Ape Knuckle-Dragger, and Feral Panther Adjuchas.
 */
export const HOLLOW_PRESETS: HollowPreset[] = [
  {
    id: 'violetWingedBrute',
    label: 'Winged Huntress ♀',
    dna: {
      seed: 'ADJ-92E7D1',
      name: 'Vorgath the Huntress',
      hollowClass: 'adjuchas',
      physique: 'female',
      archetype: 'muscularBiped',
      maskStyle: 'wingedBrow',
      hornStyle: 'twinVerticalSpikes',
      maskMarking: 'crimsonWarStripes',
      eyeColor: 'paleWhite',
      weaponLimb: 'razorClaws',
      backFeature: 'shoulderPauldrons',
      tailStyle: 'bladeTipTail',
      holePosition: 'abdomen',
      skinPalette: 'violetBruise',
      boneTone: 'alabaster',
      heightMeters: 4.2,
      bulk: 1.0,
      bustScale: 1.26,
      limbReach: 1.12,
      maskScale: 0.94,
      hunch: 0.1,
      asymmetry: 0.04,
    },
  },
  {
    id: 'crimsonSirenFiend',
    label: 'Harribel Siren ♀',
    dna: {
      seed: 'ADJ-77B4F2',
      name: 'Vespera (Siren-Empress)',
      hollowClass: 'adjuchas',
      physique: 'female',
      archetype: 'wingedFiend',
      maskStyle: 'crownedSkull',
      hornStyle: 'sweptBack',
      maskMarking: 'tearStreaks',
      eyeColor: 'reishiCyan',
      weaponLimb: 'elongatedTalons',
      backFeature: 'batWings',
      tailStyle: 'bladeTipTail',
      holePosition: 'abdomen',
      skinPalette: 'obsidianViolet',
      boneTone: 'alabaster',
      heightMeters: 3.9,
      bulk: 0.98,
      bustScale: 1.32,
      limbReach: 1.14,
      maskScale: 0.92,
      hunch: 0.08,
      asymmetry: 0.0,
    },
  },
  {
    id: 'serpentColossus',
    label: 'Serpent Empress ♀',
    dna: {
      seed: 'HUG-A37C01',
      name: 'Khariss the Coil-Empress',
      hollowClass: 'hugeHollow',
      physique: 'female',
      archetype: 'serpentWyrm',
      maskStyle: 'fangSerpent',
      hornStyle: 'crownSpikes',
      maskMarking: 'eyeRings',
      eyeColor: 'abyssViolet',
      weaponLimb: 'elongatedTalons',
      backFeature: 'jaggedSpineRidge',
      tailStyle: 'none',
      holePosition: 'chestCenter',
      skinPalette: 'ashTeal',
      boneTone: 'paleLavender',
      heightMeters: 9.2,
      bulk: 1.02,
      bustScale: 1.28,
      limbReach: 1.14,
      maskScale: 0.98,
      hunch: 0.1,
      asymmetry: -0.06,
    },
  },
  {
    id: 'obeliskHulk',
    label: 'Obelisk-Face Huge ♂',
    dna: {
      seed: 'HUG-A37C04',
      name: 'Maldorn the Behemoth',
      hollowClass: 'hugeHollow',
      physique: 'male',
      archetype: 'gorillaKnuckle',
      maskStyle: 'obeliskSlab',
      hornStyle: 'none',
      maskMarking: 'fractureCracks',
      eyeColor: 'paleWhite',
      weaponLimb: 'oversizedFists',
      backFeature: 'exposedRibCage',
      tailStyle: 'none',
      holePosition: 'chestCenter',
      skinPalette: 'charcoalSlate',
      boneTone: 'paleLavender',
      heightMeters: 8.8,
      bulk: 1.16,
      bustScale: 1.15,
      limbReach: 1.18,
      maskScale: 1.02,
      hunch: 0.28,
      asymmetry: 0.04,
    },
  },
  {
    id: 'beakedStalker',
    label: 'Beaked Twin-Ear ♀',
    dna: {
      seed: 'ADJ-92E7D3',
      name: 'Zorkesh (Beak-Huntress)',
      hollowClass: 'adjuchas',
      physique: 'female',
      archetype: 'hoodedStalker',
      maskStyle: 'beakedAvian',
      hornStyle: 'twinVerticalSpikes',
      maskMarking: 'tearStreaks',
      eyeColor: 'ceroCrimson',
      weaponLimb: 'boneScythes',
      backFeature: 'tatteredMane',
      tailStyle: 'bladeTipTail',
      holePosition: 'chestCenter',
      skinPalette: 'rustCrimson',
      boneTone: 'alabaster',
      heightMeters: 3.4,
      bulk: 0.92,
      bustScale: 1.24,
      limbReach: 1.14,
      maskScale: 0.92,
      hunch: 0.12,
      asymmetry: 0.0,
    },
  },
  {
    id: 'pantherAdjuchas',
    label: 'Panther Adjuchas ♂',
    dna: {
      seed: 'ADJ-6F4A19',
      name: 'Grakral (Fang-Runner)',
      hollowClass: 'adjuchas',
      physique: 'male',
      archetype: 'quadrupedBeast',
      maskStyle: 'predatorFeline',
      hornStyle: 'sweptBack',
      maskMarking: 'crimsonWarStripes',
      eyeColor: 'reishiCyan',
      weaponLimb: 'razorClaws',
      backFeature: 'jaggedSpineRidge',
      tailStyle: 'bladeTipTail',
      holePosition: 'abdomen',
      skinPalette: 'midnightIndigo',
      boneTone: 'alabaster',
      heightMeters: 3.2,
      bulk: 0.98,
      bustScale: 1.15,
      limbReach: 1.08,
      maskScale: 0.96,
      hunch: 0.1,
      asymmetry: 0.04,
    },
  },
  {
    id: 'wingedMothFiend',
    label: 'Crimson Winged Huge ♀',
    dna: {
      seed: 'HUG-A37C05',
      name: 'Vexmaw the Night-Queen',
      hollowClass: 'hugeHollow',
      physique: 'female',
      archetype: 'wingedFiend',
      maskStyle: 'insectMandible',
      hornStyle: 'antlerFork',
      maskMarking: 'foreheadSigil',
      eyeColor: 'emberOrange',
      weaponLimb: 'elongatedTalons',
      backFeature: 'batWings',
      tailStyle: 'twinForkTail',
      holePosition: 'abdomen',
      skinPalette: 'bloodMahogany',
      boneTone: 'weatheredIvory',
      heightMeters: 7.4,
      bulk: 0.96,
      bustScale: 1.3,
      limbReach: 1.18,
      maskScale: 0.94,
      hunch: 0.1,
      asymmetry: -0.04,
    },
  },
];
