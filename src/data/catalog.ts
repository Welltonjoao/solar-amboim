export type HeroDrinkId = 'espresso' | 'flatwhite' | 'coldbrew';

export interface HeroDrinkSpec {
  id: HeroDrinkId;
  name: string;
  subtitle: string;
  origin: string;
  extraction: string;
  notes: string;
  priceAOA: number;
  tempC: string;
  volumeMl: string;
  modelType: 'espresso' | 'coldbrew';
  ceramicHex: string;
  cremaTexture: string;
}

export const HERO_DRINKS: HeroDrinkSpec[] = [
  {
    id: 'espresso',
    name: 'Espresso Amboim',
    subtitle: 'Duplo ristretto de microlote lavado a 1.280 m',
    origin: 'Planalto do Amboim, Kwanza Sul',
    extraction: '9 bar / 29 s / 18 g',
    notes: 'Cacau negro, caramelo torrado e avelã doce',
    priceAOA: 2400,
    tempC: '93 °C',
    volumeMl: '36 ml',
    modelType: 'espresso',
    ceramicHex: '#18110E',
    cremaTexture: '/textures/crema-espresso.png',
  },
  {
    id: 'flatwhite',
    name: 'Flat White Seda',
    subtitle: 'Microespuma aveludada sobre extração Amboim Reserva',
    origin: 'Gabela e Amboim, Lote da Casa',
    extraction: '9 bar / 62 °C vapor',
    notes: 'Baunilha natural, biscoito amanteigado e noz-moscada',
    priceAOA: 3600,
    tempC: '64 °C',
    volumeMl: '160 ml',
    modelType: 'espresso',
    ceramicHex: '#EAE0D2',
    cremaTexture: '/textures/latte-rosetta.png',
  },
  {
    id: 'coldbrew',
    name: 'Cold Brew Âmbar',
    subtitle: 'Infusão a frio durante 18 horas em cristal lapidado',
    origin: 'Serra da Gabela, Colheita Natural',
    extraction: '18 h / 4 °C / Filtragem lenta',
    notes: 'Tangerina madura, mel silvestre e final limpo',
    priceAOA: 4200,
    tempC: '4 °C',
    volumeMl: '240 ml',
    modelType: 'coldbrew',
    ceramicHex: '#18110E',
    cremaTexture: '/textures/crema-espresso.png',
  },
];

export type RoastProfileId = 'gabela' | 'amboim' | 'uige';

export interface RoastLotSpec {
  id: RoastProfileId;
  lotCode: string;
  name: string;
  roastLevel: string;
  region: string;
  altitudeM: number;
  process: string;
  cuppingScore: number;
  roastTempC: number;
  roastDurationMin: string;
  price250gAOA: number;
  tastingNotes: string[];
  // 3D Tin & Bean PBR parameters
  tinBodyHex: string;
  labelBgHex: string;
  labelInkHex: string;
  accentHex: string;
  beanHex: string;
  beanRoughness: number;
  // Sensory telemetry 0-100
  acidity: number;
  sweetness: number;
  body: number;
  aroma: number;
  description: string;
}

export const ROAST_LOTS: RoastLotSpec[] = [
  {
    id: 'gabela',
    lotCode: 'LOTE 01 / GABELA',
    name: 'Serra da Gabela',
    roastLevel: 'Torra Clara',
    region: 'Kwanza Sul, Angola',
    altitudeM: 1150,
    process: 'Lavado em Nascente',
    cuppingScore: 88.5,
    roastTempC: 201,
    roastDurationMin: '10m 20s',
    price250gAOA: 14500,
    tastingNotes: ['Flor de Laranjeira', 'Tangerina', 'Mel de Cana'],
    tinBodyHex: '#1F1713',
    labelBgHex: '#F3EADB',
    labelInkHex: '#1A110C',
    accentHex: '#C57B3A',
    beanHex: '#5A331C',
    beanRoughness: 0.44,
    acidity: 84,
    sweetness: 88,
    body: 66,
    aroma: 92,
    description:
      'Desenvolvimento delicado em tambor de ferro fundido para preservar a doçura floral e cítrica típica das encostas húmidas da Gabela.',
  },
  {
    id: 'amboim',
    lotCode: 'LOTE 02 / AMBOIM',
    name: 'Planalto do Amboim',
    roastLevel: 'Torra Média',
    region: 'Kwanza Sul, Angola',
    altitudeM: 1280,
    process: 'Honey Natural',
    cuppingScore: 90.2,
    roastTempC: 209,
    roastDurationMin: '11m 45s',
    price250gAOA: 16500,
    tastingNotes: ['Caramelo Queimado', 'Avelã', 'Ameixa Preta'],
    tinBodyHex: '#110B09',
    labelBgHex: '#EAE0D2',
    labelInkHex: '#160E0A',
    accentHex: '#D49B54',
    beanHex: '#3D1E10',
    beanRoughness: 0.34,
    acidity: 68,
    sweetness: 94,
    body: 86,
    aroma: 90,
    description:
      'O nosso lote assinatura. Equilíbrio estrutural entre doçura de caramelo, corpo sedoso e retrogosto prolongado de frutos secos.',
  },
  {
    id: 'uige',
    lotCode: 'LOTE 03 / UÍGE',
    name: 'Reserva do Uíge',
    roastLevel: 'Torra Intensa',
    region: 'Terras Altas do Uíge, Angola',
    altitudeM: 980,
    process: 'Secagem em Terreiro Suspenso',
    cuppingScore: 87.4,
    roastTempC: 217,
    roastDurationMin: '13m 10s',
    price250gAOA: 13800,
    tastingNotes: ['Cacau 80%', 'Cravinho', 'Madeira Fumada'],
    tinBodyHex: '#1A0E0A',
    labelBgHex: '#231712',
    labelInkHex: '#F5EFE6',
    accentHex: '#D49B54',
    beanHex: '#241109',
    beanRoughness: 0.24,
    acidity: 46,
    sweetness: 76,
    body: 96,
    aroma: 85,
    description:
      'Torra profunda e brilhante, pensada para espresso denso de crema atigrada ou moka clássica com notas marcantes de chocolate amargo.',
  },
];

export interface BrewMethodSpec {
  id: string;
  name: string;
  ratio: number; // 1 : ratio
  waterTempC: number;
  grindLabel: string;
  timeLabel: string;
  defaultDoseG: number;
  minG: number;
  maxG: number;
}

export const BREW_METHODS: BrewMethodSpec[] = [
  {
    id: 'espresso',
    name: 'Espresso 9 bar',
    ratio: 2.0,
    waterTempC: 93,
    grindLabel: 'Fina de precisão',
    timeLabel: '28 a 31 s',
    defaultDoseG: 18,
    minG: 14,
    maxG: 22,
  },
  {
    id: 'v60',
    name: 'V60 Filtrado',
    ratio: 16.0,
    waterTempC: 92,
    grindLabel: 'Média fina',
    timeLabel: '2m 45s',
    defaultDoseG: 16,
    minG: 12,
    maxG: 30,
  },
  {
    id: 'chemex',
    name: 'Chemex Jarra',
    ratio: 15.5,
    waterTempC: 94,
    grindLabel: 'Média grossa',
    timeLabel: '4m 10s',
    defaultDoseG: 26,
    minG: 18,
    maxG: 36,
  },
  {
    id: 'coldbrew',
    name: 'Cold Brew 18h',
    ratio: 8.5,
    waterTempC: 4,
    grindLabel: 'Grossa uniforme',
    timeLabel: '18 horas',
    defaultDoseG: 30,
    minG: 20,
    maxG: 48,
  },
];

export type MenuCategory = 'todos' | 'quentes' | 'gelados' | 'pastelaria' | 'graos';

export interface MenuItemSpec {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'todos'>;
  description: string;
  detail: string;
  prepMinutes: number;
  priceAOA: number;
}

export const MENU_ITEMS: MenuItemSpec[] = [
  {
    id: 'espresso-amboim',
    name: 'Espresso Amboim Duplo',
    category: 'quentes',
    description: 'Extração curta de microlote Amboim Honey com crema densa atigrada.',
    detail: '36 ml / 9 bar',
    prepMinutes: 2,
    priceAOA: 2400,
  },
  {
    id: 'flat-white-seda',
    name: 'Flat White Seda',
    category: 'quentes',
    description: 'Duplo espresso equilibrado com leite vaporizado em microespuma fina.',
    detail: '160 ml / 64 °C',
    prepMinutes: 3,
    priceAOA: 3600,
  },
  {
    id: 'v60-gabela',
    name: 'V60 Serra da Gabela',
    category: 'quentes',
    description: 'Filtrado manual preparado à mesa em jarra de vidro borossilicato.',
    detail: '250 ml / 92 °C',
    prepMinutes: 5,
    priceAOA: 4500,
  },
  {
    id: 'cortado-latino',
    name: 'Cortado de Cobre',
    category: 'quentes',
    description: 'Partes iguais de espresso intenso do Uíge e creme de leite quente.',
    detail: '90 ml / 65 °C',
    prepMinutes: 2,
    priceAOA: 2900,
  },
  {
    id: 'cold-brew-ambar',
    name: 'Cold Brew Âmbar 18h',
    category: 'gelados',
    description: 'Infusão a frio servida sobre gelo cristalino lapidado à mão.',
    detail: '240 ml / 4 °C',
    prepMinutes: 2,
    priceAOA: 4200,
  },
  {
    id: 'espresso-tonica',
    name: 'Espresso Tónica & Tangerina',
    category: 'gelados',
    description: 'Shot de Gabela sobre água tónica artesanal e casca fresca de tangerina.',
    detail: '260 ml / Cítrico',
    prepMinutes: 3,
    priceAOA: 4800,
  },
  {
    id: 'croissant-manteiga',
    name: 'Croissant de Manteiga Francesa',
    category: 'pastelaria',
    description: 'Fermentação lenta de 48 horas, 27 camadas crocantes e miolo dourado.',
    detail: 'Fornada 07:00 e 11:00',
    prepMinutes: 1,
    priceAOA: 3200,
  },
  {
    id: 'tarte-cacau-flor-sal',
    name: 'Tartelete de Cacau & Flor de Sal',
    category: 'pastelaria',
    description: 'Ganache de cacau de Cabinda 72%, massa sablée e flor de sal do Namibe.',
    detail: 'Sem corantes',
    prepMinutes: 1,
    priceAOA: 4400,
  },
  {
    id: 'lata-gabela-250',
    name: 'Lata 250g Serra da Gabela',
    category: 'graos',
    description: 'Torra clara em grão inteiro ou moído na hora. Lata hermética reutilizável.',
    detail: '250 g / 88,5 pts',
    prepMinutes: 2,
    priceAOA: 14500,
  },
  {
    id: 'lata-amboim-250',
    name: 'Lata 250g Planalto do Amboim',
    category: 'graos',
    description: 'O nosso microlote assinatura de torra média. Lata preta e tampa em latão.',
    detail: '250 g / 90,2 pts',
    prepMinutes: 2,
    priceAOA: 16500,
  },
];

export function formatAOA(value: number): string {
  return `${new Intl.NumberFormat('pt-AO').format(value)} AOA`;
}
