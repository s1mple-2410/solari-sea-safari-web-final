export interface Centre {
  id: 'jbr-1' | 'jbr-2';
  name: string;
  short: string;
  description: string;
  landmark: string;
  lat: number;
  lng: number;
  mapsLink: string;
  mapsEmbed: string;
  focus: string;
  hours: string | null;
}

const q = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
const dir = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
const embed = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`;

export const centres: Centre[] = [
  {
    id: 'jbr-1',
    name: 'JBR Boarding Pier – Sea Safari',
    short: 'Pier · JBR Sea Safari',
    description:
      'Coastal sea safari boarding point on the JBR beachfront beside Sheraton Jumeirah Beach Resort, looking across to Bluewaters Island.',
    landmark: 'Beside Sheraton Jumeirah Beach Resort · JBR',
    lat: 25.0746,
    lng: 55.1282,
    mapsLink: dir(25.0746, 55.1282),
    mapsEmbed: embed(25.0746, 55.1282),
    focus: 'Full Day Experience & Sea Safari coastal boat journeys',
    hours: '10:00 AM – 10:30 PM daily',
  },
  {
    id: 'jbr-2',
    name: 'Solari Beach Camp – JBR',
    short: 'Camp · JBR Beachfront',
    description:
      'Beachfront sunset camp at JBR with timber pergolas, soft seating, BBQ buffet dinner and live evening entertainment.',
    landmark: 'JBR Beachfront · Facing Bluewaters Island',
    lat: 25.0751,
    lng: 55.1289,
    mapsLink: dir(25.0751, 55.1289),
    mapsEmbed: embed(25.0751, 55.1289),
    focus: 'Beach Camp Experience, BBQ dinner & live fire show',
    hours: '04:00 PM – 11:00 PM daily',
  },
];

export const centreById = (id: string) => centres.find((c) => c.id === id) ?? centres[0];
export { q as mapsSearch };
