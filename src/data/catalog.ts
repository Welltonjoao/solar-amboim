export type FlavorId = 'cacau' | 'seda' | 'tangerina' | 'rubi' | 'ananas' | 'azul';

export interface FlavorExperienceSpec {
  id: FlavorId;
  monumentWord: string;
  name: string;
  subtitle: string;
  origin: string;
  ingredientsLabel: string;
  extraction: string;
  priceAOA: number;
  themeColorHex: string;
  modelType: 'espresso' | 'coldbrew' | 'goblet-ruby' | 'pineapple' | 'blue-layered';
  ceramicHex: string;
  cremaTexture: string;
  rimLightHex: string;
  keyLightHex: string;
  ambientIntensity: number;
  isLightBg?: boolean;
}

export const FLAVOR_EXPERIENCES: FlavorExperienceSpec[] = [
  {
    id: 'cacau',
    monumentWord: 'CACAU',
    name: 'Cacau Amboim',
    subtitle: 'Espresso duplo de altitude 1.280 m com notas densas de cacau 80% de Cabinda.',
    origin: 'Planalto do Amboim, Kwanza Sul',
    ingredientsLabel: 'Grão Arábica / Cacau 80% / Torra Média',
    extraction: '9 bar / 29 s / 93 °C',
    priceAOA: 2400,
    themeColorHex: '#1E0F0A',
    modelType: 'espresso',
    ceramicHex: '#19100C',
    cremaTexture: '/textures/crema-espresso.png',
    rimLightHex: '#E8A456',
    keyLightHex: '#FFE8CC',
    ambientIntensity: 0.48,
  },
  {
    id: 'seda',
    monumentWord: 'CANELA',
    name: 'Seda & Canela',
    subtitle: 'Flat White de microespuma aveludada infundido com canela em pau e estrela de anis.',
    origin: 'Gabela & Amboim, Lote da Casa',
    ingredientsLabel: 'Leite Vaporizado / Canela / Estrela de Anis',
    extraction: '9 bar / 63 °C / Microespuma',
    priceAOA: 3600,
    themeColorHex: '#E8D9C4',
    modelType: 'espresso',
    ceramicHex: '#F2EAE0',
    cremaTexture: '/textures/latte-rosetta.png',
    rimLightHex: '#D88E4A',
    keyLightHex: '#FFF6E8',
    ambientIntensity: 0.72,
    isLightBg: true,
  },
  {
    id: 'tangerina',
    monumentWord: 'TANGERINA',
    name: 'Âmbar Tangerina',
    subtitle: 'Cold Brew extraído a frio durante 18 horas com rodela fresca de tangerina e folha botânica.',
    origin: 'Serra da Gabela, Colheita Natural',
    ingredientsLabel: 'Infusão 18h / Tangerina Fresca / Gelo Cristal',
    extraction: '18 h / 4 °C / Filtragem Lenta',
    priceAOA: 4200,
    themeColorHex: '#0E241C',
    modelType: 'coldbrew',
    ceramicHex: '#19100C',
    cremaTexture: '/textures/crema-espresso.png',
    rimLightHex: '#EF7E32',
    keyLightHex: '#F3FAFF',
    ambientIntensity: 0.56,
  },
  {
    id: 'rubi',
    monumentWord: 'HIBISCO',
    name: 'Rubi Hibisco & Lima',
    subtitle: 'Infusão gelada de flor de hibisco e frutos vermelhos servida em taça alta com lima fresca.',
    origin: 'Botânica Tropical, Luanda',
    ingredientsLabel: 'Hibisco Rubi / Frutos Vermelhos / Lima Fresca',
    extraction: 'Prensagem a Frio / 3 °C',
    priceAOA: 3800,
    themeColorHex: '#270712',
    modelType: 'goblet-ruby',
    ceramicHex: '#270712',
    cremaTexture: '/textures/crema-espresso.png',
    rimLightHex: '#FF5B7F',
    keyLightHex: '#FFF0F3',
    ambientIntensity: 0.62,
  },
  {
    id: 'ananas',
    monumentWord: 'ANANÁS',
    name: 'Sol de Ananás',
    subtitle: 'Néctar natural prensado na hora com espuma aveludada e gomo de ananás maduro na borda.',
    origin: 'Pomar Nacional, Colheita Fresca',
    ingredientsLabel: 'Ananás Maduro / Espuma Natural / Gelo',
    extraction: 'Prensado na Hora / 100% Fruta',
    priceAOA: 3500,
    themeColorHex: '#F3E2BA',
    modelType: 'pineapple',
    ceramicHex: '#F3E2BA',
    cremaTexture: '/textures/crema-espresso.png',
    rimLightHex: '#F5B82E',
    keyLightHex: '#FFFDF5',
    ambientIntensity: 0.78,
    isLightBg: true,
  },
  {
    id: 'azul',
    monumentWord: 'OCEANO',
    name: 'Brisa Azul & Ouro',
    subtitle: 'Dupla camada efervescente de curaçau botânico azul e infusão dourada de chá gelado sobre carvalho.',
    origin: 'Assinatura de Bar, Luanda',
    ingredientsLabel: 'Soda Azul Botânica / Infusão Dourada / Gelo',
    extraction: 'Dupla Camada / 3 °C / Efervescente',
    priceAOA: 4600,
    themeColorHex: '#061A2B',
    modelType: 'blue-layered',
    ceramicHex: '#061A2B',
    cremaTexture: '/textures/crema-espresso.png',
    rimLightHex: '#38C6FF',
    keyLightHex: '#F0FAFF',
    ambientIntensity: 0.62,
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
  price250gAOA: number;
  tastingNotes: string[];
  tinBodyHex: string;
  labelBgHex: string;
  labelInkHex: string;
  accentHex: string;
  beanHex: string;
  beanRoughness: number;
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
    price250gAOA: 14500,
    tastingNotes: ['Flor de Laranjeira', 'Tangerina', 'Mel de Cana'],
    tinBodyHex: '#1E1612',
    labelBgHex: '#F6EFE4',
    labelInkHex: '#1E1009',
    accentHex: '#C57432',
    beanHex: '#5E341C',
    beanRoughness: 0.44,
    description:
      'Torra luminosa de baixa temperatura para preservar a acidez cítrica e o aroma floral das encostas húmidas da Gabela.',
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
    price250gAOA: 16500,
    tastingNotes: ['Caramelo', 'Cacau 80%', 'Avelã'],
    tinBodyHex: '#130B08',
    labelBgHex: '#EFE5D6',
    labelInkHex: '#1A0E08',
    accentHex: '#D89649',
    beanHex: '#3D1E10',
    beanRoughness: 0.34,
    description:
      'O microlote assinatura da casa. Doçura envolvente de caramelo queimado, corpo sedoso e final longo de cacau.',
  },
  {
    id: 'uige',
    lotCode: 'LOTE 03 / UÍGE',
    name: 'Reserva do Uíge',
    roastLevel: 'Torra Intensa',
    region: 'Terras Altas do Uíge, Angola',
    altitudeM: 980,
    process: 'Terreiro Suspenso',
    cuppingScore: 87.4,
    roastTempC: 217,
    price250gAOA: 13800,
    tastingNotes: ['Chocolate Negro', 'Canela', 'Especiarias'],
    tinBodyHex: '#1A0E0A',
    labelBgHex: '#231610',
    labelInkHex: '#FAF2E8',
    accentHex: '#E8A456',
    beanHex: '#241109',
    beanRoughness: 0.24,
    description:
      'Desenvolvimento profundo para espresso de crema atigrada espessa e notas quentes de especiarias e madeira nobre.',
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
    id: 'cacau-amboim',
    name: 'Cacau Amboim Duplo',
    category: 'quentes',
    description: 'Extração curta de microlote Amboim Honey com crema densa e cacau de Cabinda.',
    detail: '36 ml / 9 bar',
    prepMinutes: 2,
    priceAOA: 2400,
  },
  {
    id: 'seda-canela',
    name: 'Seda & Canela (Flat White)',
    category: 'quentes',
    description: 'Duplo espresso equilibrado com microespuma de baunilha, canela e anis.',
    detail: '160 ml / 63 °C',
    prepMinutes: 3,
    priceAOA: 3600,
  },
  {
    id: 'v60-gabela',
    name: 'V60 Serra da Gabela',
    category: 'quentes',
    description: 'Filtrado manual servido à mesa em jarra de borossilicato.',
    detail: '250 ml / 92 °C',
    prepMinutes: 5,
    priceAOA: 4500,
  },
  {
    id: 'ambar-tangerina',
    name: 'Âmbar Tangerina (Cold Brew)',
    category: 'gelados',
    description: 'Infusão a frio de 18 horas sobre gelo cristalino, tangerina fresca e folha botânica.',
    detail: '240 ml / 4 °C',
    prepMinutes: 2,
    priceAOA: 4200,
  },
  {
    id: 'rubi-hibisco',
    name: 'Rubi Hibisco & Lima',
    category: 'gelados',
    description: 'Infusão botânica gelada de hibisco e frutos vermelhos servida com rodela de lima.',
    detail: '300 ml / Gelado',
    prepMinutes: 2,
    priceAOA: 3800,
  },
  {
    id: 'sol-ananas',
    name: 'Sol de Ananás Natural',
    category: 'gelados',
    description: 'Sumo 100% natural prensado na hora com espuma aveludada e gomo fresco.',
    detail: '300 ml / 100% Fruta',
    prepMinutes: 3,
    priceAOA: 3500,
  },
  {
    id: 'brisa-azul',
    name: 'Brisa Azul & Ouro',
    category: 'gelados',
    description: 'Dupla camada refrescante de soda botânica azul e chá dourado gelado.',
    detail: '320 ml / Dupla Camada',
    prepMinutes: 3,
    priceAOA: 4600,
  },
  {
    id: 'croissant-manteiga',
    name: 'Croissant de Manteiga 48h',
    category: 'pastelaria',
    description: 'Fermentação lenta, 27 camadas douradas e miolo aerado.',
    detail: 'Fornada 07:00 e 11:00',
    prepMinutes: 1,
    priceAOA: 3200,
  },
  {
    id: 'tarte-cacau',
    name: 'Tartelete de Cacau & Flor de Sal',
    category: 'pastelaria',
    description: 'Ganache de cacau 72% de Cabinda com flor de sal do Namibe.',
    detail: 'Artesanal',
    prepMinutes: 1,
    priceAOA: 4400,
  },
  {
    id: 'lata-amboim-250',
    name: 'Lata 250g Planalto do Amboim',
    category: 'graos',
    description: 'Lata hermética preta e tampa em latão com microlote de torra média.',
    detail: '250 g / 90,2 pts',
    prepMinutes: 2,
    priceAOA: 16500,
  },
];

export function formatAOA(value: number): string {
  return `${new Intl.NumberFormat('pt-AO').format(value)} AOA`;
}
