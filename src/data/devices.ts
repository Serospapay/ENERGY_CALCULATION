/**
 * Типи та базові пристрої для калькулятора енергонезалежності.
 * Базові пристрої — статичний масив (завжди доступні).
 * Кастомні пристрої зберігаються в Dexie (IndexedDB).
 */

/** Назва іконки з бібліотеки lucide-react (PascalCase) */
export type LucideIconName =
  | "Refrigerator"
  | "Laptop"
  | "Wifi"
  | "Flame"
  | "Satellite"
  | "Tv"
  | "Lightbulb"
  | "Microwave"
  | "Coffee"
  | "WashingMachine"
  | "Monitor"
  | "Smartphone"
  | "Gauge"
  | "AirVent"
  | "Plug";

export interface Device {
  /** Унікальний ідентифікатор пристрою */
  id: string;
  /** Назва пристрою для відображення */
  name: string;
  /** Назва іконки з lucide-react */
  icon: LucideIconName;
  /** Робоча потужність у Вт (середнє споживання під час роботи) */
  workingPower: number;
  /** Пускова потужність у Вт (пік при увімкненні — важливо для холодильників, насосів) */
  startingPower: number;
}

/** Базові пристрої — завжди доступні, не залежать від БД */
export const BASE_DEVICES: readonly Device[] = [
  { id: "refrigerator", name: "Холодильник", icon: "Refrigerator", workingPower: 150, startingPower: 1200 },
  { id: "laptop", name: "Ноутбук", icon: "Laptop", workingPower: 60, startingPower: 60 },
  { id: "router", name: "Роутер + Оптика", icon: "Wifi", workingPower: 15, startingPower: 15 },
  { id: "gas-boiler", name: "Газовий котел", icon: "Flame", workingPower: 120, startingPower: 150 },
  { id: "starlink", name: "Starlink", icon: "Satellite", workingPower: 50, startingPower: 75 },
  { id: "tv", name: "Телевізор", icon: "Tv", workingPower: 100, startingPower: 100 },
  { id: "led-lighting", name: "LED освітлення", icon: "Lightbulb", workingPower: 20, startingPower: 20 },
  { id: "microwave", name: "Мікрохвильовка", icon: "Microwave", workingPower: 1000, startingPower: 1500 },
  { id: "kettle", name: "Електрочайник", icon: "Coffee", workingPower: 2000, startingPower: 2000 },
  { id: "washing-machine", name: "Пральна машина", icon: "WashingMachine", workingPower: 2000, startingPower: 2500 },
  { id: "pc-monitor", name: "ПК + Монітор", icon: "Monitor", workingPower: 300, startingPower: 400 },
  { id: "phone-charger", name: "Зарядка телефону", icon: "Smartphone", workingPower: 15, startingPower: 15 },
  { id: "circulation-pump", name: "Циркуляційний насос", icon: "Gauge", workingPower: 60, startingPower: 180 },
  { id: "air-conditioner", name: "Кондиціонер інверторний", icon: "AirVent", workingPower: 800, startingPower: 1200 },
  { id: "boiler", name: "Бойлер", icon: "Flame", workingPower: 1500, startingPower: 1500 },
];
