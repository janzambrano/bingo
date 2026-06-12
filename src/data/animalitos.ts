export type Confidence = 'alta' | 'mediana' | 'baja';

export interface AnimalitoEntry {
  number: number;
  canonical: string;
  oralCall: string | null;
  alternatives: string[];
  confidence: Confidence;
  support: string[];
  ttsAlias?: string;
}

export type AnimalitosConfig = Record<number, string>;

const entries: AnimalitoEntry[] = [
  { number: 1, canonical: 'Carnero', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 2, canonical: 'Toro', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 3, canonical: 'Ciempiés', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 4, canonical: 'Alacrán', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 5, canonical: 'León', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 6, canonical: 'Rana', oralCall: null, alternatives: ['Sapo'], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 7, canonical: 'Perico', oralCall: null, alternatives: ['Loro'], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 8, canonical: 'Ratón', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 9, canonical: 'Águila', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 10, canonical: 'Tigre', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 11, canonical: 'Gato', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 12, canonical: 'Caballo', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 13, canonical: 'Mono', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 14, canonical: 'Paloma', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 15, canonical: 'Zorro', oralCall: 'La niña bonita', alternatives: ['Zorra'], confidence: 'alta', support: ['V', 'G', 'E', 'O15'] },
  { number: 16, canonical: 'Oso', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 17, canonical: 'Pavo', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 18, canonical: 'Burro', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 19, canonical: 'Chivo', oralCall: null, alternatives: ['Cabra'], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 20, canonical: 'Cochino', oralCall: null, alternatives: ['Puerco'], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 21, canonical: 'Gallo', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 22, canonical: 'Camello', oralCall: 'Los dos paticos', alternatives: ['Los dos patitos', 'Par de patos'], confidence: 'alta', support: ['V', 'G', 'E', 'O22'] },
  { number: 23, canonical: 'Cebra', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 24, canonical: 'Iguana', oralCall: 'Noche Buena', alternatives: [], confidence: 'alta', support: ['V', 'G', 'E', 'O24'] },
  { number: 25, canonical: 'Gallina', oralCall: 'Navidad', alternatives: [], confidence: 'alta', support: ['V', 'G', 'E', 'O25'] },
  { number: 26, canonical: 'Vaca', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 27, canonical: 'Perro', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 28, canonical: 'Zamuro', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 29, canonical: 'Elefante', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 30, canonical: 'Caimán', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 31, canonical: 'Lapa', oralCall: null, alternatives: [], confidence: 'alta', support: ['V', 'G', 'E'] },
  { number: 32, canonical: 'Ardilla', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 33, canonical: 'Pescado', oralCall: 'La edad de Cristo', alternatives: [], confidence: 'alta', support: ['G', 'E', 'O33'] },
  { number: 34, canonical: 'Venado', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 35, canonical: 'Jirafa', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 36, canonical: 'Culebra', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 37, canonical: 'Tortuga', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 38, canonical: 'Búfalo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 39, canonical: 'Lechuza', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 40, canonical: 'Avispa', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 41, canonical: 'Canguro', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 42, canonical: 'Tucán', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 43, canonical: 'Mariposa', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 44, canonical: 'Chigüire', oralCall: 'Guangara con guangara', alternatives: [], confidence: 'alta', support: ['G', 'E', 'O44'] },
  { number: 45, canonical: 'Garza', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 46, canonical: 'Puma', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 47, canonical: 'Pavo real', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 48, canonical: 'Puercoespín', oralCall: 'La guerra', alternatives: [], confidence: 'alta', support: ['G', 'E', 'O48'] },
  { number: 49, canonical: 'Pereza', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 50, canonical: 'Canario', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 51, canonical: 'Pelícano', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 52, canonical: 'Pulpo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 53, canonical: 'Caracol', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 54, canonical: 'Grillo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 55, canonical: 'Oso hormiguero', oralCall: 'Los dos civiles', alternatives: [], confidence: 'alta', support: ['G', 'E', 'O55'] },
  { number: 56, canonical: 'Tiburón', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 57, canonical: 'Pato', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 58, canonical: 'Hormiga', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 59, canonical: 'Pantera', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 60, canonical: 'Camaleón', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 61, canonical: 'Panda', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 62, canonical: 'Cachicamo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 63, canonical: 'Cangrejo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 64, canonical: 'Gavilán', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 65, canonical: 'Araña', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 66, canonical: 'Lobo', oralCall: 'Las dos preñadas', alternatives: [], confidence: 'alta', support: ['G', 'E', 'O66'] },
  { number: 67, canonical: 'Avestruz', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 68, canonical: 'Jaguar', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 69, canonical: 'Conejo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 70, canonical: 'Bisonte', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 71, canonical: 'Guacamaya', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 72, canonical: 'Gorila', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 73, canonical: 'Hipopótamo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 74, canonical: 'Turpial', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 75, canonical: 'Guácharo', oralCall: null, alternatives: [], confidence: 'alta', support: ['G', 'E'] },
  { number: 76, canonical: 'Rinoceronte', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 77, canonical: 'Pingüino', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 78, canonical: 'Antílope', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 79, canonical: 'Calamar', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 80, canonical: 'Murciélago', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 81, canonical: 'Cuervo', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 82, canonical: 'Cucaracha', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 83, canonical: 'Búho', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 84, canonical: 'Camarón', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 85, canonical: 'Hámster', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 86, canonical: 'Buey', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 87, canonical: 'Cabra', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 88, canonical: 'Erizo de mar', oralCall: 'Las dos calabazas', alternatives: [], confidence: 'mediana', support: ['E', 'O88'] },
  { number: 89, canonical: 'Anguila', oralCall: null, alternatives: [], confidence: 'mediana', support: ['E'] },
  { number: 90, canonical: 'Hurón', oralCall: 'El abuelo', alternatives: [], confidence: 'mediana', support: ['E', 'O90'] },
];

export const animalitoEntries = entries;
export const animalitos = Object.fromEntries(entries.map((entry) => [entry.number, entry.canonical])) as AnimalitosConfig;
export const oralCalls = Object.fromEntries(entries.filter((entry) => entry.oralCall).map((entry) => [entry.number, entry.oralCall])) as AnimalitosConfig;

export const getAnimalitoEntry = (number: number): AnimalitoEntry | undefined => entries.find((entry) => entry.number === number);
export const getAnimalito = (number: number, config: AnimalitosConfig = {}): string => config[number] ?? animalitos[number] ?? `Animalito ${number}`;
export const getOralCall = (number: number): string | null => oralCalls[number] ?? null;
export const getSpokenAnimalito = (number: number, config: AnimalitosConfig = {}): string => config[number] ?? getOralCall(number) ?? getAnimalito(number);
