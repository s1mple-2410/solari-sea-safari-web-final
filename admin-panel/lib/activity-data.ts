/**
 * SOLARI SEA SAFARI EXPERIENCE CATALOG
 * Matches the three JBR packages on https://solariseasafari.ae/experience
 */

export type Category = 'adrenaline' | 'relaxation' | 'sea';
export type Tag = 'group' | 'beginner-friendly';

export interface PriceOption {
  id: string;
  label: string;
  durationMin: number | null;
  price: number; // AED
  unit: 'person' | 'jetski' | 'group';
  minGuests?: number;
  maxGuests?: number;
  fromPrice?: boolean;
  note?: string;
}

export interface Activity {
  slug: string;
  name: string;
  category: Category;
  tags: Tag[];
  icon: string;
  popular?: boolean;
  short: string;
  description: string;
  centre: 'jbr-1' | 'jbr-2';
  options: PriceOption[];
  ageRule: string | null;
  requirements: string[];
  included: string[];
  notIncluded: string[];
  notSuitable: string[];
  safety: string[];
  policy: 'standard' | 'jetski' | 'jetboat';
  verify: string[];
  originalUrl: string;
  image?: string | null;
}

export const categoryMeta: Record<Category, { label: string; blurb: string; original: string }> = {
  sea: {
    label: 'Sea Safari & Full Day',
    blurb: 'Coastal boat journey along JBR paired with beach bed and camp access.',
    original: 'Sea & Shore',
  },
  relaxation: {
    label: 'Beach Camp & Evening',
    blurb: 'Sunset camp, open-air BBQ buffet dinner and live evening entertainment.',
    original: 'An Evening Together',
  },
  adrenaline: {
    label: 'Coastal Experiences',
    blurb: 'Full coastal-to-camp JBR sea safari experiences.',
    original: 'Coastal Adventures',
  },
};

const generalRules = [
  'Check-in pin and exact boarding timing are shared upon booking confirmation.',
  'Beach sunbed access for Full Day Experience opens from 10:00 GST.',
  'Share any child ages, dietary requirements or mobility needs when booking.',
  'Experiences are subject to sea and weather conditions.',
];
const generalNotIncluded = [
  'Alcoholic beverages (available to purchase on-site for guests aged 21+)',
  'Hotel pick-up and drop-off (unless arranged separately with the reservations team)',
];
const generalSafety = [
  'Life jackets and safety briefing provided prior to boat departure',
  'Trained maritime crew on board throughout the coastal journey',
  'Subject to Coast Guard & official maritime advisories',
];

const activities: Activity[] = [
  {
    slug: 'full-day-experience',
    name: 'Full Day Experience',
    category: 'sea',
    tags: ['group', 'beginner-friendly'],
    icon: 'ship',
    popular: true,
    short: 'Beach bed & umbrella from 10:00 GST, coastal boat journey, BBQ buffet dinner and live evening show.',
    description:
      'Make a day of it at JBR. Arrive to your reserved beach bed and umbrella, set out on the coastal sea safari boat journey along JBR and Bluewaters, return to Solari Beach Camp as daylight softens, gather for an open-air BBQ buffet dinner, and stay for live drummers, dancers and fire performers.',
    centre: 'jbr-1',
    options: [
      {
        id: 'standard',
        label: 'Full Day Experience · Approx. 6 hrs',
        durationMin: 360,
        price: 500,
        unit: 'person',
        minGuests: 1,
        maxGuests: 20,
        note: 'Includes beach bed & umbrella, boat journey, camp, BBQ buffet & live show',
      },
    ],
    ageRule: 'Families are welcome; alcoholic beverages on-site are strictly restricted to guests aged 21+.',
    requirements: [...generalRules],
    included: [
      'Beach bed and umbrella access',
      'Solari Beach Camp access at JBR',
      'Sea safari coastal boat journey along the JBR shoreline',
      'Open-air BBQ buffet dinner by the water',
      'Live evening entertainment — drummers, dancers and fire performers',
      'Soft drinks, tea and coffee included throughout',
    ],
    notIncluded: [...generalNotIncluded],
    notSuitable: [],
    safety: [...generalSafety],
    policy: 'jetboat',
    verify: [],
    originalUrl: 'https://solariseasafari.ae/experience',
  },
  {
    slug: 'full-experience',
    name: 'Full Experience',
    category: 'sea',
    tags: ['group', 'beginner-friendly'],
    icon: 'waves',
    popular: true,
    short: 'Sea and shore: coastal boat journey followed by sunset beach camp, BBQ buffet dinner and live show.',
    description:
      'Sea and shore in one evening. Begin with the coastal sea safari boat journey from JBR, then settle into Solari Beach Camp for an open-air BBQ buffet dinner, soft drinks and live evening entertainment after dark.',
    centre: 'jbr-1',
    options: [
      {
        id: 'standard',
        label: 'Full Experience · Sea & Shore',
        durationMin: 240,
        price: 450,
        unit: 'person',
        minGuests: 1,
        maxGuests: 20,
        note: 'Includes boat journey, beach camp, BBQ buffet, live show & soft drinks',
      },
    ],
    ageRule: 'Families are welcome; alcoholic beverages on-site are strictly restricted to guests aged 21+.',
    requirements: [...generalRules],
    included: [
      'Boat experience',
      'Beach camp access',
      'Buffet dinner',
      'Live entertainment',
      'Soft drinks included',
    ],
    notIncluded: ['Beach bed and umbrella access', ...generalNotIncluded],
    notSuitable: [],
    safety: [...generalSafety],
    policy: 'jetboat',
    verify: [],
    originalUrl: 'https://solariseasafari.ae/experience',
  },
  {
    slug: 'beach-camp-experience',
    name: 'Beach Camp Experience',
    category: 'relaxation',
    tags: ['group', 'beginner-friendly'],
    icon: 'sparkles',
    popular: true,
    short: 'An evening together at Solari Beach Camp with sunset views, BBQ buffet dinner and live fire show.',
    description:
      'An evening together by the shore at JBR. Relax into Solari Beach Camp at golden hour, enjoy an open-air BBQ buffet dinner with soft drinks, and stay for live drummers, dancers and fire performers under the lights (boat experience not included).',
    centre: 'jbr-2',
    options: [
      {
        id: 'standard',
        label: 'Beach Camp Experience · Evening',
        durationMin: 240,
        price: 350,
        unit: 'person',
        minGuests: 1,
        maxGuests: 20,
        note: 'Boat experience not included',
      },
    ],
    ageRule: 'Families are welcome; alcoholic beverages on-site are strictly restricted to guests aged 21+.',
    requirements: [...generalRules],
    included: [
      'Beach camp access',
      'Buffet dinner',
      'Live entertainment',
      'Soft drinks included',
    ],
    notIncluded: ['Boat experience', 'Beach bed and umbrella access', ...generalNotIncluded],
    notSuitable: [],
    safety: ['Beachfront camp staff and fire-show safety perimeter maintained throughout the evening'],
    policy: 'standard',
    verify: [],
    originalUrl: 'https://solariseasafari.ae/experience',
  },
];

export { activities };
