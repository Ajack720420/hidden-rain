export interface AmegakureReferenceImage {
  id: string;
  index: number;
  title: string;
  sceneTag: string;
  publicPath: string;
  workspacePath: string;
  sourceAssetPath: string;
  description: string;
  architecturalCues: string[];
}

/**
 * Curated archive of the 9 anime reference frames saved locally in
 * `/public/references/amegakure/` so they can be viewed inside the app
 * and referenced directly by path in future prompts.
 */
export const AMEGAKURE_REFERENCES: readonly AmegakureReferenceImage[] = [
  {
    id: 'ref-01-rain-spire-low-angle',
    index: 1,
    title: 'Pipe-Organ Spire in Heavy Storm',
    sceneTag: 'Exterior · Skyline',
    publicPath: '/references/amegakure/01-rain-spire-low-angle.png',
    workspacePath: '/public/references/amegakure/01-rain-spire-low-angle.png',
    sourceAssetPath: '/assets/aistudio/image_c8e83688.png',
    description:
      'Low-angle view of towering weathered concrete monoliths bundled in thick verdigris exterior pipe stacks, cross-bar radio masts, pagoda rain-skirts, and dense angled rainfall beneath brooding storm clouds.',
    architecturalCues: [
      'Thick pale verdigris vertical pipe bundles',
      'Overhanging concrete cornice eaves',
      'Slanted storm rainfall & dark steel cloud ceiling',
    ],
  },
  {
    id: 'ref-02-jiraiya-lake-skyline',
    index: 2,
    title: 'Rain Lake Approach & Glowing Skyline',
    sceneTag: 'Exterior · Lake Vista',
    publicPath: '/references/amegakure/02-jiraiya-lake-skyline.png',
    workspacePath: '/public/references/amegakure/02-jiraiya-lake-skyline.png',
    sourceAssetPath: '/assets/aistudio/image_3fbba7a5.png',
    description:
      'Wide water-level view across the rain-rippled lake toward the dense jagged Amegakure tower wall rising out of low mist, dotted with crimson and emerald tower aviation beacons.',
    architecturalCues: [
      'Dense wall of staggered industrial needle spires',
      'Low mist band hugging the water surface',
      'Red and green warning beacons across tower flanks',
    ],
  },
  {
    id: 'ref-03-pain-citadel-gargoyle-crown',
    index: 3,
    title: "Pain's Citadel Gargoyle Crown",
    sceneTag: 'Landmark · Citadel',
    publicPath: '/references/amegakure/03-pain-citadel-gargoyle-crown.png',
    workspacePath: '/public/references/amegakure/03-pain-citadel-gargoyle-crown.png',
    sourceAssetPath: '/assets/aistudio/image_77285528.png',
    description:
      "Close-up of the summit of Pain's central citadel showing sculpted purple-stone gargoyle faces (projecting tongue balcony and horned visages) gripped by riveted iron pipes and antenna arrays.",
    architecturalCues: [
      'Sculpted stone mask & tongue perch balconies',
      'Riveted flanged steel conduits climbing the crown',
      'Stepped purple-slate spire pinnacle & masts',
    ],
  },
  {
    id: 'ref-04-pain-rooftop-kanji-vista',
    index: 4,
    title: 'Akatsuki Rooftop & Kanji Canopy',
    sceneTag: 'Exterior · Rooftops',
    publicPath: '/references/amegakure/04-pain-rooftop-kanji-vista.png',
    workspacePath: '/public/references/amegakure/04-pain-rooftop-kanji-vista.png',
    sourceAssetPath: '/assets/aistudio/image_86bc335f.png',
    description:
      'Elevated rooftop vista across layered Amegakure steel buildings linked by skybridges, catenary power cables, rooftop kanji signboards, red warning lights, and gargoyle sculptures in the rain.',
    architecturalCues: [
      'Crisscrossing catenary utility cables between towers',
      'Kanji sign plaques & elevated timber-steel skybridges',
      'Misty multi-tier urban canyon depth',
    ],
  },
  {
    id: 'ref-05-purple-dusk-skyline',
    index: 5,
    title: 'Violet Twilight Silhouette & Cables',
    sceneTag: 'Atmosphere · Dusk',
    publicPath: '/references/amegakure/05-purple-dusk-skyline.png',
    workspacePath: '/public/references/amegakure/05-purple-dusk-skyline.png',
    sourceAssetPath: '/assets/aistudio/image_94bf04f7.png',
    description:
      'Signature purple-violet Amegakure dusk sky framing dark silhouetted pipe stacks, overhead transmission wires, glowing vertical signage, and a jagged 360-degree industrial skyline horizon.',
    architecturalCues: [
      'Deep violet-indigo twilight cloud gradient',
      'Continuous jagged distant spire silhouette',
      'Heavy curving pipe elbows & rooftop kanji boxes',
    ],
  },
  {
    id: 'ref-06-flooded-lake-outskirts',
    index: 6,
    title: 'Flooded Lake Outskirts & Broken Pipes',
    sceneTag: 'Exterior · Perimeter',
    publicPath: '/references/amegakure/06-flooded-lake-outskirts.png',
    workspacePath: '/public/references/amegakure/06-flooded-lake-outskirts.png',
    sourceAssetPath: '/assets/aistudio/image_35e7210b.png',
    description:
      'Outer storm-lashed lake surface studded with corroded steel domes and ruptured concrete pipe piers looking back toward the mist-veiled Amegakure skyscraper skyline.',
    architecturalCues: [
      'Submerged steel domes & ruptured concrete pipe piers',
      'Dark chop-rippled lake water',
      'Ghostly distant skyline towers through heavy rain',
    ],
  },
  {
    id: 'ref-07-frog-house-pillars',
    index: 7,
    title: 'Toad Cottage Beneath Giant Pillars',
    sceneTag: 'District · Lower Deck',
    publicPath: '/references/amegakure/07-frog-house-pillars.png',
    workspacePath: '/public/references/amegakure/07-frog-house-pillars.png',
    sourceAssetPath: '/assets/aistudio/image_c6190035.png',
    description:
      'Compact corrugated-roof dwelling with twin dormer gables and curved side pipes nestled on wet concrete decking between colossal moss-stained tower support pillars.',
    architecturalCues: [
      'Massive weathered concrete support columns',
      'Corrugated zinc pitched roof & curved elbow ducts',
      'Wet reflective concrete plaza under rain splash',
    ],
  },
  {
    id: 'ref-08-interior-pipe-chamber',
    index: 8,
    title: 'Interior Riveted Steel & Pipe Chamber',
    sceneTag: 'Interior · Industrial',
    publicPath: '/references/amegakure/08-interior-pipe-chamber.png',
    workspacePath: '/public/references/amegakure/08-interior-pipe-chamber.png',
    sourceAssetPath: '/assets/aistudio/image_4caabed5.png',
    description:
      'Cavernous tower interior bounded by massive riveted concrete-and-steel bulkhead panels, floor-to-ceiling vertical conduit pipes, and warm amber-copper ambient bounce light.',
    architecturalCues: [
      'Tall paneled concrete-steel chamber walls',
      'Floor-to-ceiling banded conduit risers',
      'Warm fire/lantern glow contrasting industrial steel',
    ],
  },
  {
    id: 'ref-09-interior-lattice-hall',
    index: 9,
    title: 'Interior Angled Steel-Lattice Sanctum',
    sceneTag: 'Interior · Sanctum',
    publicPath: '/references/amegakure/09-interior-lattice-hall.png',
    workspacePath: '/public/references/amegakure/09-interior-lattice-hall.png',
    sourceAssetPath: '/assets/aistudio/image_5a536078.png',
    description:
      'High-security upper tower interior defined by canted dark steel lattice grid windows casting moody twilight illumination across the command chamber.',
    architecturalCues: [
      'Angled dark steel-grid window walls',
      'High-contrast shadowed interior silhouette',
      'Muted twilight slate & steel palette',
    ],
  },
] as const;

/**
 * Formats all 9 saved reference paths as a ready-to-paste prompt context block.
 */
export function formatReferencesForPrompt(refs: readonly AmegakureReferenceImage[] = AMEGAKURE_REFERENCES): string {
  const lines = [
    'Use these saved Hidden Rain Village (Amegakure) reference images in this project:',
    ...refs.map(
      (r) => `${r.index}. ${r.workspacePath} — ${r.title} (${r.sceneTag})`,
    ),
  ];
  return lines.join('\n');
}
