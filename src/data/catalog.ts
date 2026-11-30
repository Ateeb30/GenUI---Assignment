// All site content. Wording follows the structure of haier.com/pk; products, dealers and news are dummy data.

export type CategoryGroup = 'household' | 'business';

export interface Category {
  slug: string;
  name: string;
  group: CategoryGroup;
  art: ArtKind;
  color: string; // placeholder block colour
}

export type ArtKind =
  | 'fridge'
  | 'freezer'
  | 'washer'
  | 'ac'
  | 'tv'
  | 'small'
  | 'kitchen'
  | 'microwave'
  | 'commercial-ac'
  | 'laptop';

export const categories: Category[] = [
  { slug: 'refrigerators', name: 'Refrigerators', group: 'household', art: 'fridge', color: '#d7e6f5' },
  { slug: 'freezers', name: 'Freezers', group: 'household', art: 'freezer', color: '#dceef0' },
  { slug: 'washing-machines', name: 'Washing Machines', group: 'household', art: 'washer', color: '#e3e4f4' },
  { slug: 'air-conditioners', name: 'Air Conditioners', group: 'household', art: 'ac', color: '#dbeefa' },
  { slug: 'led-tv', name: 'LED TV', group: 'household', art: 'tv', color: '#e2e5ea' },
  { slug: 'small-appliances', name: 'Small Appliances', group: 'household', art: 'small', color: '#f3e6da' },
  { slug: 'kitchen-appliances', name: 'Kitchen Appliance', group: 'household', art: 'kitchen', color: '#efe3e0' },
  { slug: 'microwave-ovens', name: 'Microwave Ovens', group: 'household', art: 'microwave', color: '#ece8dc' },
  { slug: 'commercial-ac', name: 'Commercial Air Conditioners', group: 'business', art: 'commercial-ac', color: '#dfe8ee' },
  { slug: 'laptops', name: 'Laptops', group: 'business', art: 'laptop', color: '#e4e2ec' },
];

export const household = categories.filter((c) => c.group === 'household');
export const business = categories.filter((c) => c.group === 'business');
export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

export interface Product {
  model: string;
  title: string;
  feature: string;
  price: string;
}

const P = (model: string, title: string, feature: string, price: string): Product => ({ model, title, feature, price });

// 6–8 dummy products per category (model codes are invented placeholders).
export const products: Record<string, Product[]> = {
  refrigerators: [
    P('HRF-X01', 'Side-by-Side Inverter Refrigerator', 'Precision cooling, smart control', 'PKR 489,000'),
    P('HRF-X02', 'French Door Refrigerator', 'Multi-zone fresh keeping', 'PKR 412,000'),
    P('HRF-X03', 'Glass Door Inverter Refrigerator', 'Twin inverter compressor', 'PKR 236,000'),
    P('HRF-X04', 'Bottom Freezer Refrigerator', 'Humidity-controlled crisper', 'PKR 198,000'),
    P('HRF-X05', 'Top Mount Refrigerator', 'Low-voltage start-up', 'PKR 142,000'),
    P('HRF-X06', 'Compact Refrigerator', 'Space-saving design', 'PKR 96,000'),
    P('HRF-X07', 'Digital Inverter Refrigerator', 'Touch panel temperature control', 'PKR 254,000'),
  ],
  freezers: [
    P('HDF-X01', 'Deep Freezer 385 L', 'Convertible freezer / chiller', 'PKR 132,000'),
    P('HDF-X02', 'Inverter Deep Freezer', 'Up to 50% energy saving', 'PKR 158,000'),
    P('HDF-X03', 'Glass Top Freezer', 'Commercial display lid', 'PKR 171,000'),
    P('HDF-X04', 'Single Door Freezer', 'Fast freeze mode', 'PKR 104,000'),
    P('HDF-X05', 'Double Door Freezer', 'Dual temperature zones', 'PKR 149,000'),
    P('HDF-X06', 'Upright Freezer', 'Seven drawer storage', 'PKR 186,000'),
  ],
  'washing-machines': [
    P('HWM-X01', 'Dual Drum Washer', 'Dual drum, double efficiency', 'PKR 389,000'),
    P('HWM-X02', 'Front Load Inverter Washer 10 kg', 'Direct drive motor', 'PKR 265,000'),
    P('HWM-X03', 'Fully Automatic Top Load 12 kg', 'Magic filter', 'PKR 148,000'),
    P('HWM-X04', 'Twin Tub Washer 10 kg', 'Rust-proof body', 'PKR 52,000'),
    P('HWM-X05', 'Washer Dryer Combo', 'Wash and dry in one', 'PKR 312,000'),
    P('HWM-X06', 'Top Load Inverter 15 kg', 'Quiet inverter motor', 'PKR 176,000'),
    P('HWM-X07', 'Semi Automatic Washer 8 kg', 'Easy-spin dryer', 'PKR 41,000'),
    P('HWM-X08', 'Front Load 8 kg', 'Steam hygiene programme', 'PKR 219,000'),
  ],
  'air-conditioners': [
    P('HSU-X01', 'Smart Clean Expert Inverter AC 1.5 Ton', 'Self-cleaning evaporator', 'PKR 214,000'),
    P('HSU-X02', 'Pearl Inverter AC 1 Ton', 'Wi-Fi smart control', 'PKR 172,000'),
    P('HSU-X03', 'Turbo Cool Inverter AC 2 Ton', 'Fast cooling at 50 °C', 'PKR 268,000'),
    P('HSU-X04', 'Floor Standing AC 4 Ton', 'Wide-angle airflow', 'PKR 455,000'),
    P('HSU-X05', 'Heat & Cool Inverter AC 1.5 Ton', 'All-season comfort', 'PKR 226,000'),
    P('HSU-X06', 'Window AC 1.5 Ton', 'Easy installation', 'PKR 118,000'),
    P('HSU-X07', 'Portable AC 1 Ton', 'Move room to room', 'PKR 132,000'),
  ],
  'led-tv': [
    P('HTV-X01', '65" 4K Google TV', 'Dolby Vision & Atmos', 'PKR 298,000'),
    P('HTV-X02', '55" QLED Android TV', 'Quantum dot colour', 'PKR 189,000'),
    P('HTV-X03', '50" 4K Smart TV', 'Bezel-less design', 'PKR 132,000'),
    P('HTV-X04', '43" Full HD Smart TV', 'Built-in Chromecast', 'PKR 86,000'),
    P('HTV-X05', '32" HD LED TV', 'Compact and efficient', 'PKR 48,000'),
    P('HTV-X06', '75" 4K Mini-LED TV', 'Local dimming zones', 'PKR 465,000'),
  ],
  'small-appliances': [
    P('HSA-X01', 'Electric Kettle 1.7 L', 'Auto shut-off', 'PKR 7,500'),
    P('HSA-X02', 'Steam Iron', 'Ceramic soleplate', 'PKR 6,200'),
    P('HSA-X03', 'Blender 1.5 L', 'Six-speed control', 'PKR 11,800'),
    P('HSA-X04', 'Air Fryer 5 L', 'Oil-free frying', 'PKR 24,500'),
    P('HSA-X05', 'Vacuum Cleaner', 'Cyclone suction', 'PKR 32,000'),
    P('HSA-X06', 'Water Dispenser', 'Hot, cold and normal', 'PKR 38,500'),
  ],
  'kitchen-appliances': [
    P('HKA-X01', 'Built-in Hob, 5 Burner', 'Tempered glass top', 'PKR 96,000'),
    P('HKA-X02', 'Kitchen Hood 90 cm', 'Touch control', 'PKR 84,000'),
    P('HKA-X03', 'Built-in Oven 70 L', 'Convection baking', 'PKR 142,000'),
    P('HKA-X04', 'Dishwasher 13 Place', 'Eco wash cycle', 'PKR 178,000'),
    P('HKA-X05', 'Built-in Hob, 3 Burner', 'Flame failure safety', 'PKR 58,000'),
    P('HKA-X06', 'Chimney Hood 60 cm', 'Auto-clean filter', 'PKR 66,000'),
  ],
  'microwave-ovens': [
    P('HMN-X01', 'Microwave Oven 20 L', 'Six power levels', 'PKR 28,000'),
    P('HMN-X02', 'Grill Microwave 25 L', 'Quartz grill', 'PKR 36,000'),
    P('HMN-X03', 'Convection Microwave 30 L', 'Bake, grill and heat', 'PKR 52,000'),
    P('HMN-X04', 'Digital Microwave 23 L', 'Auto-cook menus', 'PKR 31,000'),
    P('HMN-X05', 'Solo Microwave 20 L', 'Mechanical dial', 'PKR 22,000'),
    P('HMN-X06', 'Air Fry Microwave 32 L', 'Air fry in a microwave', 'PKR 64,000'),
  ],
  'commercial-ac': [
    P('HCA-X01', 'Ceiling Cassette AC 4 Ton', '360° airflow', 'PKR 520,000'),
    P('HCA-X02', 'Ducted Split AC 5 Ton', 'Concealed installation', 'PKR 610,000'),
    P('HCA-X03', 'VRF Outdoor Unit', 'Multi-zone control', 'Quote on request'),
    P('HCA-X04', 'Ceiling & Floor AC 4 Ton', 'Flexible mounting', 'PKR 498,000'),
    P('HCA-X05', 'Rooftop Packaged Unit', 'For large spaces', 'Quote on request'),
    P('HCA-X06', 'Chiller System', 'Industrial cooling', 'Quote on request'),
  ],
  laptops: [
    P('HLT-X01', 'Haier Laptop 14" i5', 'Lightweight aluminium body', 'PKR 168,000'),
    P('HLT-X02', 'Haier Laptop 15.6" i7', '16 GB RAM, 512 GB SSD', 'PKR 229,000'),
    P('HLT-X03', 'Haier Laptop 14" i3', 'All-day battery', 'PKR 119,000'),
    P('HLT-X04', 'Haier Laptop 13.3" Slim', 'Full HD IPS display', 'PKR 142,000'),
    P('HLT-X05', 'Haier Laptop 15.6" Ryzen 5', 'Backlit keyboard', 'PKR 158,000'),
    P('HLT-X06', 'Haier Education Laptop 11.6"', 'Rugged for students', 'PKR 74,000'),
  ],
};

export interface NewsItem {
  id: string;
  date: string;
  title: string;
  body: string;
}

export const news: NewsItem[] = [
  {
    id: 'n1',
    date: '2026-10-28',
    title: 'Haier named the world’s No.1 major appliances brand again',
    body: 'Placeholder article. Haier keeps its position as the leading major appliances brand worldwide.',
  },
  {
    id: 'n2',
    date: '2026-10-12',
    title: 'Haier Pakistan introduces new Smart Clean Expert inverter ACs',
    body: 'Placeholder article. The new range adds self-cleaning and Wi-Fi control for Pakistani summers.',
  },
  {
    id: 'n3',
    date: '2026-09-30',
    title: 'Dual Drum washing machine wins international design award',
    body: 'Placeholder article. The dual drum design lets families run two washes at once.',
  },
  {
    id: 'n4',
    date: '2026-09-14',
    title: 'Haier expands its service network across Pakistan',
    body: 'Placeholder article. More service centres and technicians now cover major cities.',
  },
  {
    id: 'n5',
    date: '2026-08-22',
    title: 'Haier Pakistan celebrates 25 years of local manufacturing',
    body: 'Placeholder article. Local factories in Lahore produce appliances for homes across Pakistan.',
  },
];

export const cities = [
  { slug: 'karachi', name: 'Karachi' },
  { slug: 'lahore', name: 'Lahore' },
  { slug: 'islamabad', name: 'Islamabad' },
  { slug: 'rawalpindi', name: 'Rawalpindi' },
  { slug: 'faisalabad', name: 'Faisalabad' },
  { slug: 'multan', name: 'Multan' },
  { slug: 'peshawar', name: 'Peshawar' },
  { slug: 'hyderabad', name: 'Hyderabad' },
  { slug: 'quetta', name: 'Quetta' },
];

const areas: Record<string, string[]> = {
  karachi: ['Tariq Road', 'Saddar', 'Gulshan-e-Iqbal', 'Clifton', 'North Nazimabad', 'DHA Phase 6'],
  lahore: ['Hall Road', 'Gulberg', 'Johar Town', 'DHA Phase 3', 'Model Town'],
  islamabad: ['Blue Area', 'F-10 Markaz', 'G-9 Markaz', 'I-8 Markaz'],
  rawalpindi: ['Saddar', 'Commercial Market', 'Bahria Town', 'Chandni Chowk'],
  faisalabad: ['D Ground', 'Kohinoor City', 'Susan Road', 'Jinnah Colony'],
  multan: ['Cantt', 'Gulgasht Colony', 'Bosan Road', 'Hussain Agahi'],
  peshawar: ['University Road', 'Saddar', 'Hayatabad', 'Gulbahar'],
  hyderabad: ['Saddar', 'Latifabad', 'Qasimabad', 'Auto Bhan Road'],
  quetta: ['Jinnah Road', 'Prince Road', 'Satellite Town', 'Samungli Road'],
};
const shopNames = ['City Electronics', 'Star Appliances', 'Royal Home Store', 'Prime Electronics', 'Al-Noor Traders', 'Metro Appliances'];

export const dealersFor = (city: string) =>
  (areas[city] ?? []).map((area, i) => ({
    name: `${shopNames[i % shopNames.length]} (dummy dealer)`,
    address: `Shop ${10 + i * 7}, ${area}, ${cities.find((c) => c.slug === city)?.name ?? ''}`,
    phone: `0300-00000${String(i + 1).padStart(2, '0')} (dummy)`,
    hours: 'Mon–Sat, 10:00–21:00',
  }));

export const troubleshooting: Record<string, { q: string; a: string }[]> = Object.fromEntries(
  categories.map((c) => [
    c.slug,
    [
      { q: `My ${c.name.toLowerCase()} product does not turn on`, a: 'Check the power cable, the wall socket and the voltage stabiliser. If the problem continues, book a service appointment.' },
      { q: 'An error code appears on the display', a: 'Note the code, switch the unit off for 5 minutes and switch it on again. If the code stays, contact Haier service.' },
      { q: 'The product makes an unusual noise', a: 'Make sure the unit stands level and nothing touches the body. Some noise during start-up is normal.' },
      { q: 'Performance is lower than expected', a: 'Clean filters and vents, check the settings and keep the unit away from direct heat sources.' },
    ],
  ]),
);

export const manualsFor = (slug: string) => (products[slug] ?? []).slice(0, 3).map((p) => ({ model: p.model, title: `${p.title} – User Manual`, file: `manuals/${slug}.pdf` }));

export const supportItems = [
  { slug: 'demo-videos', name: 'Demo Videos', desc: 'Watch how to use your Haier products' },
  { slug: 'troubleshooting', name: 'Troubleshooting', desc: 'Fix common problems by product category' },
  { slug: 'product-registration', name: 'Product Registration', desc: 'Register your new Haier product' },
  { slug: 'service-appointment', name: 'Service Appointment', desc: 'Book a technician visit' },
  { slug: 'warranty', name: 'Warranty Declaration', desc: 'Warranty terms and declaration form' },
  { slug: 'haismart', name: 'Haismart App', desc: 'Control your smart appliances' },
  { slug: 'manuals', name: 'Manual Download', desc: 'User manuals by product category' },
];
export const supportPath = (slug: string) => `/support/${slug}`;

export const buyItems = [
  { slug: 'shop', name: 'Shop Now', desc: 'Buy online at Haier Mall' },
  { slug: 'dealers', name: 'Nearest Dealers', desc: 'Find a dealer in your city' },
];

export const aboutItems = [
  { slug: 'group', name: 'Haier Group', desc: 'A global leader in smart home solutions' },
  { slug: 'brand', name: 'Haier Brand', desc: 'Our brand story and values' },
  { slug: 'investors', name: 'Investor Relations', desc: 'Reports and announcements' },
  { slug: 'pakistan', name: 'Haier Pakistan', desc: 'Haier in Pakistan since 2001' },
];

export const aboutContent: Record<string, { title: string; paragraphs: string[] }> = {
  group: {
    title: 'Haier Group',
    paragraphs: [
      'Placeholder text. Haier Group is a global company focused on smart home appliances and connected living.',
      'The group operates research centres, industrial parks and sales networks across many countries.',
    ],
  },
  brand: {
    title: 'Haier Brand',
    paragraphs: [
      'Placeholder text. The Haier brand stands for reliable products designed around users’ needs.',
      'Haier’s honors include 50+ international standards, 38k+ patents and 170+ Red Dot and iF design awards.',
    ],
  },
  investors: {
    title: 'Investor Relations',
    paragraphs: ['Placeholder text. Annual reports, quarterly results and announcements would be listed here.'],
  },
  pakistan: {
    title: 'Haier Pakistan',
    paragraphs: [
      'Placeholder text. Haier Pakistan manufactures and sells home appliances for Pakistani households.',
      'Its industrial park in Lahore produces refrigerators, air conditioners, washing machines and more.',
    ],
  },
};

export const flagship = [
  { slug: 'refrigerators', title: 'Refrigerators', subtitle: 'Precision Cooling System, Smart Control' },
  { slug: 'washing-machines', title: 'Washing Machines', subtitle: 'Dual Drum, Double Efficiency' },
  { slug: 'air-conditioners', title: 'Air Conditioners', subtitle: 'Smart Clean Expert' },
];

export const honors = [
  { value: '50+', label: 'International standards' },
  { value: '38k+', label: 'Patents' },
  { value: '170+', label: 'Red Dot / iF design awards' },
];
