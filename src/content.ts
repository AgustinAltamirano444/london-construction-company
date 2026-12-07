import images from './images.json';

/**
 * Every photo is from London Construction Company's own public Instagram posts
 * (see research/NOTES.md). Project text paraphrases the company's own captions; nothing is invented.
 */
type Manifest = Record<string, [number, number, number[]]>;
const IMG = images as unknown as Manifest;

export const BASE = import.meta.env.BASE_URL;
export const src = (key: string, w = 1200) => {
  const widths = IMG[key][2];
  const best = widths.find((x) => x >= w) ?? widths[widths.length - 1];
  return `${BASE}img/${key}-${best}.webp`;
};
export const srcset = (key: string) => IMG[key][2].map((w) => `${BASE}img/${key}-${w}.webp ${w}w`).join(', ');
export const ratio = (key: string) => IMG[key][0] / IMG[key][1];
export const dims = (key: string) => ({ width: IMG[key][0], height: IMG[key][1] });

export type Category = 'homes' | 'kitchens-bathrooms' | 'gardens' | 'commercial';

export interface Shot { key: string; alt: string; note?: string }
export interface Project {
  id: string;
  title: string;
  place: string;
  categories: Category[];
  summary: string;
  details: string[];
  shots: Shot[];
  source: string;
}

const ig = (id: string) => `https://www.instagram.com/p/${id}/`;

export const PROJECTS: Project[] = [
  {
    id: 'warehouse',
    title: 'Warehouse Apartment',
    place: 'London Fields, Hackney',
    categories: ['homes', 'kitchens-bathrooms'],
    summary:
      'A warehouse apartment stripped back to its original structure and rebuilt around a new mezzanine, with a new kitchen and bathroom and a full electrical and plumbing refit.',
    details: ['New steel-framed mezzanine', 'Kitchen and bathroom', 'Full electrical and plumbing refit', 'Original industrial character kept'],
    shots: [
      { key: 'warehouse-1', alt: 'Open-plan warehouse living space under a black steel mezzanine with a red staircase' },
      { key: 'warehouse-2', alt: 'Timber-topped kitchen island beneath the mezzanine, red tiled splashback' },
      { key: 'warehouse-3', alt: 'Kitchen framed by steel columns, with pendant lights and oak flooring' },
      { key: 'warehouse-4', alt: 'Mezzanine bedroom behind a black steel balustrade under the concrete ceiling' },
      { key: 'warehouse-5', alt: 'Utility area with exposed conduit and pendant light beside the mezzanine stair' },
      { key: 'warehouse-6', alt: 'Bathroom with metro tiles, a backlit round mirror and a vessel basin' },
      { key: 'warehouse-7', alt: 'Glass-block shower wall and backlit mirror in teal light' },
      { key: 'warehouse-8', alt: 'The apartment stripped back to its structure during the works', note: 'During the works' },
    ],
    source: ig('DQ7c75GjFDF'),
  },
  {
    id: 'townhouse-kitchen',
    title: 'Townhouse Kitchen & Living',
    place: 'Columbia Road, Hackney',
    categories: ['homes', 'kitchens-bathrooms'],
    summary:
      'Part of a Hackney townhouse renovation, brought to life through a careful choice of colour, texture and lighting.',
    details: ['Solid wood bespoke kitchen', 'Polished concrete worktops', 'Arabescato marble splashbacks', 'Terrazzo window surrounds', '800 × 800 concrete floor tiles'],
    shots: [
      { key: 'kitchen-1', alt: 'Dark bespoke kitchen with a marble splashback, under-lighting and a glazed roof over the dining space' },
      { key: 'kitchen-2', alt: 'Galley view of the dark kitchen leading to the garden doors' },
      { key: 'kitchen-3', alt: 'Terrazzo window surround above the polished concrete worktop' },
      { key: 'kitchen-4', alt: 'Living room with deep blue walls, a marble fireplace and a terracotta sofa' },
      { key: 'kitchen-5', alt: 'Dining area with a stacked log wall and garden views' },
      { key: 'kitchen-6', alt: 'Living room seen from the hallway, panelled walls in deep blue' },
    ],
    source: ig('DRIZIGdjECb'),
  },
  {
    id: 'townhouse-stair',
    title: 'Staircase & Roof Lights',
    place: 'Hackney townhouse',
    categories: ['homes'],
    summary:
      'A dramatic hall, stair and landing in dark colours and natural light: a solid oak bespoke staircase and floorboards against a glass balustrade and royal blue walls. Every top-floor room has a bespoke roof light; this one is 2.5 m × 1.2 m and weighs 250 kg, so a crane lifted it into place.',
    details: ['Bespoke solid oak staircase', 'Glass balustrade', 'Bespoke roof lights', 'Crane lift for a 250 kg roof light'],
    shots: [
      { key: 'stair-1', alt: 'Landing with oak floorboards, coloured doors and a roof light above' },
      { key: 'stair-2', alt: 'Solid oak staircase with a glass balustrade against dark blue panelling' },
      { key: 'stair-3', alt: 'Looking up through the stairwell to the bespoke roof light' },
      { key: 'stair-4', alt: 'Red and yellow doors along the dark blue landing beneath a roof light' },
      { key: 'stair-5', alt: 'Oak stair treads rising alongside dark vertical panelling' },
      { key: 'stair-6', alt: 'New roof timbers being installed above the terrace', note: 'During the works' },
      { key: 'stair-7', alt: 'Glazed roof structure going in over the stairwell', note: 'During the works' },
      { key: 'stair-8', alt: 'Roof light opening formed in the plastered stairwell', note: 'During the works' },
    ],
    source: ig('DFw1RAHtj8C'),
  },
  {
    id: 'courtyard',
    title: 'Terrace Courtyard Garden',
    place: 'Hackney',
    categories: ['gardens'],
    summary:
      'A small courtyard with a failing party wall and an impractical layout. Designs were sketched with the clients, the wall was rebuilt from salvaged London stock bricks in traditional lime mortar, and channel drains with correct falls keep the patio clear of water.',
    details: ['Party wall rebuilt in lime mortar', 'Original London stock bricks salvaged', 'Low-profile channel drainage', 'L-shaped seating and raised bed'],
    shots: [
      { key: 'courtyard-1', alt: 'Courtyard with rebuilt London stock brick walls, built-in seating and large-format paving' },
      { key: 'courtyard-2', alt: 'L-shaped brick bench with timber top beside a slatted fence' },
      { key: 'courtyard-3', alt: 'The courtyard walls being rebuilt', note: 'During the works' },
      { key: 'courtyard-4', alt: 'The courtyard before the works, with cracked paving and a failing wall', note: 'Before' },
    ],
    source: ig('DeaCoHREW1L'),
  },
  {
    id: 'basement-garden',
    title: 'Basement Garden',
    place: 'London Fields, Hackney',
    categories: ['gardens'],
    summary:
      'With no side or rear access, the team dug out 30 tonnes of soil and rubble by hand and carried it through the house. The patio and steps are reinforced concrete with block retaining walls, finished in reclaimed London stock brick slips and natural marble, built to the architect’s and structural engineer’s drawings.',
    details: ['30 tonnes excavated by hand', 'Reinforced concrete patio and steps', 'Reclaimed London stock brick slips', 'Natural marble slabs'],
    shots: [
      { key: 'basement-garden-1', alt: 'Chequerboard marble terrace outside black-framed glazed doors' },
      { key: 'basement-garden-2', alt: 'Marble steps rising from the lower terrace between brick walls' },
      { key: 'basement-garden-3', alt: 'Chequerboard marble stairs and landing beside a London stock brick wall' },
      { key: 'basement-garden-4', alt: 'Upper terrace with diagonal chequerboard marble and planting' },
      { key: 'basement-garden-5', alt: 'The garden excavated down to the new basement level', note: 'During the works' },
      { key: 'basement-garden-6', alt: 'Block retaining walls forming the new levels', note: 'During the works' },
    ],
    source: ig('DHo0xx6t8Lt'),
  },
  {
    id: 'bathroom-columbia',
    title: 'Townhouse Bathroom',
    place: 'Columbia Road, Hackney',
    categories: ['kitchens-bathrooms'],
    summary:
      'Designed with the clients as part of a full London townhouse refurbishment. The basin was cut on site from a large-format porcelain tile so the veining runs through, and every mitre and all 26 tiled shelves were cut by hand.',
    details: ['Basin cut on site from porcelain', 'Hand-cut mitres throughout', '26 hand-cut tiled shelves', 'Walk-in shower under roof lights'],
    shots: [
      { key: 'bath-lux-1', alt: 'Dark stone-effect bathroom with a living plant wall and a floating veined basin under roof lights' },
      { key: 'bath-lux-2', alt: 'Floating basin cut from a single porcelain slab with the veining running through' },
      { key: 'bath-lux-3', alt: 'Walk-in shower with a recessed niche and glass screen' },
      { key: 'bath-lux-4', alt: 'Ferns and stone pots on the hand-cut tiled shelves' },
    ],
    source: ig('DD2R5FTNwkp'),
  },
  {
    id: 'bathroom-dalston',
    title: 'Dalston Bathroom',
    place: 'Dalston, Hackney',
    categories: ['kitchens-bathrooms'],
    summary:
      'Colours, textures and materials combined for a one-off finish: Rosa Sunset marble, striped and plain wall tiles and contrasting clay floor tiles.',
    details: ['Rosa Sunset marble', 'Striped and plain wall tiling', 'Clay floor tiles', 'Lit shower niche'],
    shots: [
      { key: 'dalston-1', alt: 'Loft bathroom under a roof window, with clay floor tiles and a striped tiled bath wall' },
      { key: 'dalston-2', alt: 'Shower recess lined with striped red and cream tiles' },
      { key: 'dalston-3', alt: 'Basin and wall lights beneath the sloping ceiling' },
      { key: 'dalston-4', alt: 'Exposed shower valve against the striped tiling' },
      { key: 'dalston-5', alt: 'Lit niche set into the striped tile wall' },
      { key: 'dalston-6', alt: 'Close-up of the Rosa Sunset marble around the basin' },
    ],
    source: ig('DcjRVwWClO8'),
  },
  {
    id: 'microcement-pink',
    title: 'Microcement Bathroom',
    place: 'London Fields, Hackney',
    categories: ['kitchens-bathrooms'],
    summary: 'A bespoke microcement bathroom, with every stage planned in detail before work began.',
    details: ['Seamless microcement walls and bench', 'Walk-in shower with niche', 'Bespoke timber vanity'],
    shots: [
      { key: 'micro-pink-1', alt: 'Blush microcement bathroom with a curved timber vanity and a round backlit mirror' },
      { key: 'micro-pink-2', alt: 'Bathroom with a sash window, wall-hung WC and vanity in blush microcement' },
      { key: 'micro-pink-3', alt: 'Microcement shower bench and recessed niche' },
      { key: 'micro-pink-4', alt: 'View from the shower towards the door and window' },
      { key: 'micro-pink-5', alt: 'Seamless curved shower bench in microcement' },
      { key: 'micro-pink-6', alt: 'The room stripped back to brick and joists', note: 'Before' },
    ],
    source: ig('DY7d1cCitrI'),
  },
  {
    id: 'microcement-stone',
    title: 'Microcement Shower Room',
    place: 'London Fields, Hackney',
    categories: ['kitchens-bathrooms'],
    summary:
      'Shared by the team stage by stage: from the strip-out, through formed niches and underfloor heating, to a seamless microcement finish with brushed brass fittings.',
    details: ['Arched niches', 'Underfloor heating', 'Built-in microcement vanity', 'Brushed brass fittings'],
    shots: [
      { key: 'micro-stone-1', alt: 'Microcement shower room with an arched mirror, stone basin and brass fittings' },
      { key: 'micro-stone-2', alt: 'Shower room with frosted window, wall-hung WC and built-in vanity' },
      { key: 'micro-stone-3', alt: 'Arched niche formed in the microcement wall' },
      { key: 'micro-stone-4', alt: 'Brass rainfall shower above an arched niche' },
      { key: 'micro-stone-5', alt: 'Built-in vanity with a brass towel rail' },
      { key: 'micro-stone-6', alt: 'Detail of the microcement vanity shelves and brass tap' },
      { key: 'micro-stone-7', alt: 'Art deco leaded glass door to the shower room' },
      { key: 'micro-stone-8', alt: 'The room stripped back to brick', note: 'Stage 1 · strip-out' },
      { key: 'micro-stone-9', alt: 'Niche framed and boarded with a new lintel', note: 'Stage 2 · forming' },
      { key: 'micro-stone-10', alt: 'Underfloor heating laid across the floor', note: 'Stage 3 · underfloor heating' },
      { key: 'micro-stone-11', alt: 'Walls boarded and the vanity formed ready for finishing', note: 'Stage 4 · boarding' },
    ],
    source: ig('DRNDHLFDGij'),
  },
  {
    id: 'nts-studio',
    title: 'NTS Radio Studio',
    place: 'Gillett Square, Dalston',
    categories: ['commercial'],
    summary:
      'A custom studio for NTS Radio. The shell stands free of its concrete surround so no sound reaches neighbouring buildings, with a twin-frame wall between control and live rooms and every wall and ceiling packed and layered for sound.',
    details: ['Free-standing acoustic shell', '100 mm acoustic insulation and three-layer boarding', 'FD120 acoustic doors', 'Two layers of 30 mm acoustic glass'],
    shots: [
      { key: 'studio-1', alt: 'Radio studio seen through the acoustic glass from the control room' },
      { key: 'studio-2', alt: 'Live room with acoustic panelling, LED cove lighting and a lit NTS sign' },
    ],
    source: ig('C6E0oeDoMHg'),
  },
  {
    id: 'hatton-garden',
    title: 'Jewellery Shop',
    place: 'Hatton Garden',
    categories: ['commercial'],
    summary: 'A shop refurbishment completed in 2023. The clients later asked the team back to refresh it for their customers.',
    details: ['Retail refurbishment', 'Marble-effect stair and floors', 'Feature lighting'],
    shots: [
      { key: 'shop-1', alt: 'Panelled showroom with marble floors and velvet chairs' },
      { key: 'shop-2', alt: 'Lit marble staircase with black edge strips' },
      { key: 'shop-3', alt: 'Consultation room with coffered ceiling and cove lighting' },
      { key: 'shop-4', alt: 'Marble-clad cloakroom with a backlit mirror' },
    ],
    source: ig('C521e3joh_1'),
  },
];

export const CATEGORY_LABEL: Record<Category, string> = {
  homes: 'Homes',
  'kitchens-bathrooms': 'Kitchens & Bathrooms',
  gardens: 'Gardens',
  commercial: 'Commercial',
};

/** Genuine Google reviews, quoted word for word (trimmed where marked …). Names shortened to first name + initial. */
export interface Review { name: string; when: string; quote: string; project: string }
export const REVIEWS: Review[] = [
  {
    name: 'Eddie N.', when: 'Google review', project: 'Full refurbishment of a Victorian house, London Fields',
    quote: 'Managing a full Victorian house renovation is no small task, but Sacha made the whole process feel smooth and stress-free. His experience, attention to detail, and commitment to getting things right gave us confidence every step of the way.',
  },
  {
    name: 'Wilf L.', when: 'Google review', project: 'Bathroom refit for a design client, East London',
    quote: 'The property is historic, and the building fabric threw up several surprises once work had started… Each time, Sacha’s team spotted the issue early and brought it to us, so we could work out a solution together.',
  },
  {
    name: 'Phoenix R.', when: 'Google review', project: 'Warehouse-conversion flat',
    quote: 'Every element — from the structural work to the finishing touches — has been completed with real precision and care… We’re extremely happy with the experience and the outcome.',
  },
  {
    name: 'Ben C.', when: 'Google review', project: 'Structural renovation, Hackney Wick',
    quote: 'Sacha and his team were professional, respectful, and completely trustworthy, with clear communication at every stage.',
  },
  {
    name: 'Matt B.', when: 'Google review', project: 'Rear extension',
    quote: 'We particularly liked that Sacha clearly communicated any unforeseen issues that came up with us straight and let us know up front what the cost & time implications would be so we didn’t end up with a big surprise bill at the end the project.',
  },
  {
    name: 'Dylan S.', when: 'Google review', project: 'Interior renovation with mezzanine, De Beauvoir Town',
    quote: 'He would often take lengths to ensure that the job was done the right way, rather than the quick way.',
  },
];

export const PHONE_DISPLAY = '07902 010974';
export const PHONE_TEL = '+447902010974';
export const WHATSAPP = 'https://wa.me/447902010974';
export const MAPS_URL = 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x680e35296d97d1b5:0x74b6381be2e17be1';
export const REVIEWS_URL = 'https://www.google.com/maps/place//data=!4m2!3m1!1s0x680e35296d97d1b5:0x74b6381be2e17be1';
export const INSTAGRAM = 'https://www.instagram.com/londonconstructioncompany/';
