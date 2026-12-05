export type VideoCategory = 'all' | 'drone' | 'commercial' | 'documentary';
export type PhotoCategory = 'all' | 'concerts' | 'portraits' | 'events' | 'landscape';

export interface VideoProduction {
  id: string;
  title: string;
  category: Exclude<VideoCategory, 'all'>;
  categoryLabel: string;
  meta: string;
  summary: string;
  thumb: string;
  fallbackThumb: string;
  fallbackPoster: string;
  durationHint: string;
}

export interface PhotoItem {
  id: string;
  src: string;
  title: string;
  category: Exclude<PhotoCategory, 'all'>;
  categoryLabel: string;
  width: number;
  height: number;
  featured?: boolean;
}

export interface StatMetric {
  value: number;
  suffix: string;
  label: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  iconName: 'drone' | 'film' | 'camera' | 'layers';
}

export interface GearItem {
  id: string;
  name: string;
  role: string;
  image: string;
  specs: string;
}

export interface CoverageHub {
  id: string;
  city: string;
  county: string;
  driveTime: string;
  focus: string;
  x: number;
  y: number;
  isPrimary?: boolean;
}

export const SITE_CONFIG = {
  brandName: 'PunctualVideo',
  legalEntity: 'S.C. Mezidin Logistics S.R.L.',
  phoneDisplay: '0740 013 808',
  phoneRaw: '0740013808',
  phoneHref: 'tel:+40740013808',
  whatsappBase: 'https://wa.me/40740013808',
  email: 'mezidinlogistics@yahoo.com',
  instagramUrl: 'https://instagram.com/arthur_popa',
  instagramHandle: '@arthur_popa',
  baseCity: 'Arad',
  coverageSummary: 'Alba, Arad, Cluj, Deva, Oradea, Sibiu, Timișoara și oriunde în România',
} as const;

export const HERO_METRICS: StatMetric[] = [
  { value: 150, suffix: '+', label: 'Proiecte livrate la termen' },
  { value: 50, suffix: '+', label: 'Clienți și parteneri recurenți' },
  { value: 7, suffix: '', label: 'Județe acoperite direct' },
  { value: 5, suffix: '+', label: 'Ani de filmare și montaj' },
];

export const FEATURED_COLLABORATIONS: string[] = [
  'TEDx Mețianu Street Youth Arad',
  'Colegiul Național „Moise Nicoară”',
  'Costa Utilaje · LiuGong România',
  'Cartografiere & Delimitări 405 ha',
  'Documentar Aerian Râpa Roșie',
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'drone',
    title: 'Filmări Aeriene cu Drona 4K',
    description:
      'Perspective aeriene curate pentru șantiere în evoluție, suprafețe mari de teren, hale industriale și proiecte imobiliare.',
    deliverables: [
      'Hyperlapse-uri urbane și evoluție șantier',
      'Delimitări grafice pentru terenuri de sute de hectare',
      'Inspecții vizuale și panorame 4K stabilizate',
    ],
    iconName: 'drone',
  },
  {
    id: 'commercial',
    title: 'Producție Video & Spoturi',
    description:
      'Conținut video comercial și de prezentare filmat la sol cu rig stabilizat, gândit să convingă clienții din primele secunde.',
    deliverables: [
      'Spoturi pentru utilaje, companii și imobiliare',
      'Acoperire conferințe, gale și concerte live',
      'Formate 16:9 pentru web și 9:16 pentru social media',
    ],
    iconName: 'film',
  },
  {
    id: 'photo',
    title: 'Fotografie de Eveniment & Arhitectură',
    description:
      'Fotografii clare din aer și de la sol pentru evenimente corporate, artiști pe scenă, clădiri de patrimoniu și portrete.',
    deliverables: [
      'Selecție și editare de culoare unitară',
      'Fotografie de scenă în condiții dificile de lumină',
      'Livrare rapidă în format web și rezoluție de tipar',
    ],
    iconName: 'camera',
  },
  {
    id: 'post',
    title: 'Montaj, Colorizare & Grafică',
    description:
      'Post-producție completă, sincronizare audio curată și suprapuneri grafice precise pentru proiecte tehnice și promoționale.',
    deliverables: [
      'Color grading dedicat identității vizuale',
      'Trasare limite de proprietate direct pe filmare',
      'Termen ferm de predare stabilit din prima zi',
    ],
    iconName: 'layers',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Stabilim reperele & cadrul',
    detail: 'Clarificăm locația, momentele cheie și formatul final încă din prima discuție.',
  },
  {
    step: '02',
    title: 'Filmare la oră fixă, sol & aer',
    detail: 'Ajungem pregătiți cu drona, camera stabilizată și echipamentul de rezervă.',
  },
  {
    step: '03',
    title: 'Montaj și predare la termen',
    detail: 'Primești materialul editat, colorizat și gata de publicat exact la data promisă.',
  },
] as const;

export const VIDEO_CATEGORIES: { key: VideoCategory; label: string }[] = [
  { key: 'all', label: 'Toate' },
  { key: 'drone', label: 'Dronă & Terenuri' },
  { key: 'commercial', label: 'Comercial & Evenimente' },
  { key: 'documentary', label: 'Documentar & Travel' },
];

export const VIDEO_PRODUCTIONS: VideoProduction[] = [
  {
    id: 'kxyix_-_4sA',
    title: 'Aradul din Dronă — Hyperlapse 4K',
    category: 'drone',
    categoryLabel: 'Dronă & Urban',
    meta: 'DJI Mavic 3 · 4K Hyperlapse · Arad',
    summary:
      'Panorame aeriene și secvențe hyperlapse de zi și de noapte realizate deasupra reperelor din Arad.',
    thumb: 'https://i.ytimg.com/vi/kxyix_-_4sA/maxresdefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/kxyix_-_4sA/hqdefault.jpg',
    fallbackPoster: '/photos/photo-01.webp',
    durationHint: '4K UHD',
  },
  {
    id: 'J_aRqlP7hEI',
    title: 'TEDx Mețianu Street Youth Arad',
    category: 'commercial',
    categoryLabel: 'Eveniment & Dronă',
    meta: 'Cadre Aeriene & Eveniment · Arad',
    summary:
      'Secvențe oficiale cu drona și atmosferă din centrul orașului pentru conferința TEDx din Arad.',
    thumb: 'https://i.ytimg.com/vi/J_aRqlP7hEI/maxresdefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/J_aRqlP7hEI/hqdefault.jpg',
    fallbackPoster: '/photos/photo-24.webp',
    durationHint: 'Eveniment',
  },
  {
    id: '4diGipRG7Kg',
    title: 'Excavator LiuGong — Spot Costa Utilaje',
    category: 'commercial',
    categoryLabel: 'Spot Comercial',
    meta: 'Reclamă Utilaje · Dronă + Gimbal',
    summary:
      'Spot video de prezentare industrială filmat pe teren pentru livrarea unui utilaj greu LiuGong.',
    thumb: 'https://i.ytimg.com/vi/4diGipRG7Kg/maxresdefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/4diGipRG7Kg/hqdefault.jpg',
    fallbackPoster: '/photos/photo-02.webp',
    durationHint: 'Spot B2B',
  },
  {
    id: 'SWFaAp_vD8I',
    title: 'Delimitare Proprietate — Teren 405 ha',
    category: 'drone',
    categoryLabel: 'Terenuri & Cadastru',
    meta: 'Cartografiere Vizuală · 405 Hectare',
    summary:
      'Filmare aeriană cu trasare grafică clară a limitelor pentru suprafețe agricole și industriale mari.',
    thumb: 'https://i.ytimg.com/vi/SWFaAp_vD8I/maxresdefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/SWFaAp_vD8I/hqdefault.jpg',
    fallbackPoster: '/photos/photo-04.webp',
    durationHint: '405 ha',
  },
  {
    id: 'Oxdr92Uu6F4',
    title: 'Colegiul Național „Moise Nicoară” Arad',
    category: 'commercial',
    categoryLabel: 'Film Instituțional',
    meta: 'Film de Prezentare · 4K Sol & Dronă',
    summary:
      'Prezentare arhitecturală și instituțională filmată la sol și din aer în rezoluție 4K.',
    thumb: 'https://i.ytimg.com/vi/Oxdr92Uu6F4/sddefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/Oxdr92Uu6F4/hqdefault.jpg',
    fallbackPoster: '/photos/photo-25.webp',
    durationHint: '4K Sol+Aer',
  },
  {
    id: 'ml35Pa45cto',
    title: 'Râpa Roșie — Documentar Aerian 4K',
    category: 'documentary',
    categoryLabel: 'Documentar 4K',
    meta: 'Documentar Natură · Județul Alba',
    summary:
      'Explorare cinematografică din dronă a formațiunilor geologice spectaculoase de la Râpa Roșie, Sebeș.',
    thumb: 'https://i.ytimg.com/vi/ml35Pa45cto/sddefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/ml35Pa45cto/hqdefault.jpg',
    fallbackPoster: '/photos/photo-04.webp',
    durationHint: 'Documentar',
  },
  {
    id: 'OZZF1y2cla8',
    title: 'Is Gen Z Actually Different?',
    category: 'documentary',
    categoryLabel: 'Editorial & Montaj',
    meta: 'Storytelling & Ritm Dinamic',
    summary:
      'Producție editorială cu montaj alert, captare audio clară și structură narativă modernă.',
    thumb: 'https://i.ytimg.com/vi/OZZF1y2cla8/sddefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/OZZF1y2cla8/hqdefault.jpg',
    fallbackPoster: '/photos/photo-18.webp',
    durationHint: 'Editorial',
  },
  {
    id: '5paXTYE7TzA',
    title: 'Český Krumlov — Film de Călătorie',
    category: 'documentary',
    categoryLabel: 'Travel & Arhitectură',
    meta: 'Travel & Arhitectură Medievală',
    summary:
      'Poveste vizuală și cadre atmosferice dintr-unul dintre cele mai bine păstrate orașe medievale europene.',
    thumb: 'https://i.ytimg.com/vi/5paXTYE7TzA/sddefault.jpg',
    fallbackThumb: 'https://i.ytimg.com/vi/5paXTYE7TzA/hqdefault.jpg',
    fallbackPoster: '/photos/photo-01.webp',
    durationHint: 'Travel 4K',
  },
];

/** The single flagship film shown in the scroll-expanding showreel (never repeated below). */
export const SHOWREEL = {
  videoId: 'kxyix_-_4sA',
  title: 'Aradul din Dronă',
  subtitle: 'Hyperlapse 4K · DJI Mavic 3',
  poster: 'https://i.ytimg.com/vi/kxyix_-_4sA/maxresdefault.jpg',
  fallbackPoster: '/photos/photo-01.webp',
} as const;

export const PHOTO_CATEGORIES: { key: PhotoCategory; label: string }[] = [
  { key: 'all', label: 'Toate' },
  { key: 'concerts', label: 'Concerte & Scenă' },
  { key: 'portraits', label: 'Portrete & Artiști' },
  { key: 'events', label: 'Evenimente & Dans' },
  { key: 'landscape', label: 'Arhitectură & Peisaj' },
];

export const PHOTOS: PhotoItem[] = [
  { id: 'p01', src: '/photos/photo-01.webp', title: 'Roma la Apus — Forumul Roman & Colosseum', category: 'landscape', categoryLabel: 'Arhitectură & Peisaj', width: 1400, height: 1400, featured: true },
  { id: 'p02', src: '/photos/photo-02.webp', title: 'Arcul lui Constantin — Fotografie de Arhitectură', category: 'landscape', categoryLabel: 'Arhitectură & Peisaj', width: 1400, height: 1400, featured: true },
  { id: 'p03', src: '/photos/photo-03.webp', title: 'Detalii Botanice în Lumină Naturală', category: 'landscape', categoryLabel: 'Arhitectură & Peisaj', width: 1400, height: 933 },
  { id: 'p04', src: '/photos/photo-04.webp', title: 'Insula Bled & Alpii Julieni — Cadru de Toamnă', category: 'landscape', categoryLabel: 'Arhitectură & Peisaj', width: 1400, height: 1400, featured: true },
  { id: 'p05', src: '/photos/photo-05.webp', title: 'Lebede pe Lac — Compoziție Minimalistă', category: 'landscape', categoryLabel: 'Arhitectură & Peisaj', width: 1024, height: 1024 },
  { id: 'p06', src: '/photos/photo-06.webp', title: 'Concert Live — Show de Lumini și Lasere', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 1400, featured: true },
  { id: 'p07', src: '/photos/photo-07.webp', title: 'Spectacol Laser — Energie Live', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 1400, featured: true },
  { id: 'p08', src: '/photos/photo-08.webp', title: 'Atmosferă de Scenă în Lumină Albastră', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 933 },
  { id: 'p09', src: '/photos/photo-09.webp', title: 'Coregrafie de Scenă — Ansamblu', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 1400 },
  { id: 'p10', src: '/photos/photo-10.webp', title: 'Dans Contemporan — Mișcare Înghețată', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 933, featured: true },
  { id: 'p11', src: '/photos/photo-11.webp', title: 'Spectacol Coregrafic de Grup', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 1400 },
  { id: 'p12', src: '/photos/photo-12.webp', title: 'Dans de Societate — Eleganță pe Scenă', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 933 },
  { id: 'p13', src: '/photos/photo-13.webp', title: 'Interpretare Vocală și Pian Live', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 1400, height: 1050, featured: true },
  { id: 'p14', src: '/photos/photo-14.webp', title: 'Portret de Scenă — Solist Vocal', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 1400, height: 1400, featured: true },
  { id: 'p15', src: '/photos/photo-15.webp', title: 'Recital Live — Expresie Vocală', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 1400, height: 1400 },
  { id: 'p16', src: '/photos/photo-16.webp', title: 'Solistă pe Scenă — Lumină Dramatică', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 1400, height: 1400 },
  { id: 'p17', src: '/photos/photo-17.webp', title: 'Artistă Live — Portret Vertical', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 933, height: 1400 },
  { id: 'p18', src: '/photos/photo-18.webp', title: 'Portret Editorial de Eveniment', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 1400, height: 1400, featured: true },
  { id: 'p19', src: '/photos/photo-19.webp', title: 'Recital de Pian în Sala de Spectacol', category: 'portraits', categoryLabel: 'Portrete & Artiști', width: 1400, height: 1400 },
  { id: 'p20', src: '/photos/photo-20.webp', title: 'Formație Live — Cadru Larg de Scenă', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 933, featured: true },
  { id: 'p21', src: '/photos/photo-21.webp', title: 'Ansamblu Muzical pe Scenă', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 933 },
  { id: 'p22', src: '/photos/photo-22.webp', title: 'Atmosferă și Public la Concert', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 1400 },
  { id: 'p23', src: '/photos/photo-23.webp', title: 'Siluetă în Contralumină pe Scenă', category: 'concerts', categoryLabel: 'Concerte & Scenă', width: 1400, height: 1400 },
  { id: 'p24', src: '/photos/photo-24.webp', title: 'TEDx Mețianu Street Youth Arad — Speaker', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 1050, featured: true },
  { id: 'p25', src: '/photos/photo-25.webp', title: 'Conferință & Eveniment Educațional', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 1050, featured: true },
  { id: 'p26', src: '/photos/photo-26.webp', title: 'Moment Emoționant în Culise / Eveniment', category: 'events', categoryLabel: 'Evenimente & Dans', width: 1400, height: 1400 },
];

export const GEAR_ITEMS: GearItem[] = [
  {
    id: 'mavic3',
    name: 'DJI Mavic 3',
    role: 'Filmare aeriană 4K & Hyperlapse',
    image: '/gear/dji-mavic-3.webp',
    specs: 'Senzor Hasselblad 4/3 · 4K stabilizat · Autonomie extinsă pe șantiere și terenuri',
  },
  {
    id: 'sony-ronin',
    name: 'Rig Mirrorless + DJI Ronin',
    role: 'Filmare de la sol & Evenimente',
    image: '/gear/sony-ronin-rig.webp',
    specs: 'Stabilizare pe 3 axe · Obiective luminoase pentru concerte, conferințe și spoturi',
  },
  {
    id: 'insta360',
    name: 'Insta360 X5',
    role: '360° · 8K & Unghiuri imposibile',
    image: '/gear/insta360-x5.webp',
    specs: 'Filmare 360° în 8K · Reîncadrare liberă în montaj · Cadre „third-person” fără operator vizibil',
  },
  {
    id: 'gopro',
    name: 'GoPro Hero 10 Black',
    role: 'Unghiuri de acțiune & Time-lapse',
    image: '/gear/gopro-hero-10.webp',
    specs: '5.3K · Monturi pe utilaje, vehicule sau în culise dinamice',
  },
];

export const COVERAGE_HUBS: CoverageHub[] = [
  {
    id: 'arad',
    city: 'Arad',
    county: 'Jud. Arad',
    driveTime: 'Bază operațională · Răspuns în aceeași zi',
    focus: 'Șantiere, evenimente culturale, imobiliare, hyperlapse-uri urbane și fotografie.',
    x: 108,
    y: 138,
    isPrimary: true,
  },
  {
    id: 'oradea',
    city: 'Oradea',
    county: 'Jud. Bihor',
    driveTime: '~1h 30m deplasare din Arad',
    focus: 'Parcuri industriale, arhitectură, spoturi comerciale și monitorizare construcții.',
    x: 132,
    y: 44,
  },
  {
    id: 'timisoara',
    city: 'Timișoara',
    county: 'Jud. Timiș',
    driveTime: '~45 min pe autostrada A1',
    focus: 'Conferințe, lansări corporate, dezvoltări rezidențiale și filmări cu drona.',
    x: 102,
    y: 214,
  },
  {
    id: 'deva',
    city: 'Deva',
    county: 'Jud. Hunedoara',
    driveTime: '~1h 30m pe autostrada A1',
    focus: 'Infrastructură, utilaje grele, delimitări de terenuri mari și proiecte industriale.',
    x: 204,
    y: 184,
  },
  {
    id: 'cluj',
    city: 'Cluj-Napoca',
    county: 'Jud. Cluj',
    driveTime: '~2h 45m · Proiecte dedicate',
    focus: 'Conferințe tech, festivaluri, branduri comerciale și producție foto-video completă.',
    x: 242,
    y: 78,
  },
  {
    id: 'alba',
    city: 'Alba Iulia',
    county: 'Jud. Alba',
    driveTime: '~2h pe autostrada A1 / A10',
    focus: 'Documentare aeriene, patrimoniu, Râpa Roșie și monitorizare evoluție șantier.',
    x: 258,
    y: 158,
  },
  {
    id: 'sibiu',
    city: 'Sibiu',
    county: 'Jud. Sibiu',
    driveTime: '~2h 30m pe autostrada A1',
    focus: 'Evenimente publice, turism, hale logistice și prezentări de companii.',
    x: 318,
    y: 204,
  },
];

export const PROJECT_TYPES = [
  'Filmare cu Drona / Șantier',
  'Spot Comercial / Imobiliare',
  'Eveniment / Conferință / Concert',
  'Fotografie Profesională',
  'Pachet Complet Foto + Video',
] as const;

export const LOCATION_OPTIONS = [
  'Arad',
  'Timișoara',
  'Oradea',
  'Cluj-Napoca',
  'Deva',
  'Alba Iulia',
  'Sibiu',
  'Altă locație în România',
] as const;
