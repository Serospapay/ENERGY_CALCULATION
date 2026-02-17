import type { CartItem } from "@/store/calculatorStore";

/** Результати розрахунку енергопотреб */
export interface CalculationResult {
  /** Загальна робоча потужність (Вт) */
  totalWorkingWatts: number;
  /** Пікова потужність інвертора (Вт) — для вибору інвертора */
  peakWatts: number;
  /** Спожита енергія (Вт·год) */
  totalWattHours: number;
  /** Необхідна ємність з урахуванням втрат інвертора (Вт·год) */
  requiredWhWithInverterLoss: number;
}

/** Ємність акумуляторів для 12V системи (А·год) */
export interface BatteryOptions {
  /** LiFePO4 — корисна ємність 90% (DoD) */
  lifepo4Ah: number;
  /** Свинцевий AGM/GEL — корисна ємність 50% (DoD) */
  leadAcidAh: number;
}

/** Тип акумулятора для розрахунку заряду */
export type BatteryType = "AGM" | "LiFePO4";

/** Результат перевірки можливості заряду */
export interface ChargingFeasibilityResult {
  /** Необхідний струм зарядки (А) */
  requiredAmps: number;
  /** Максимально допустимий струм зарядки для цього типу (А) */
  maxAllowedAmps: number;
  /** Чи встигне акумулятор зарядитися за наявний час */
  isFeasible: boolean;
  /** Попередження, якщо isFeasible === false */
  warningMessage: string | null;
}

const INVERTER_EFFICIENCY = 0.85;
const SYSTEM_VOLTAGE = 12;
const LIFEPO4_DOD = 0.9;
const LEAD_ACID_DOD = 0.5;

/**
 * Розраховує енергопотребу та необхідну ємність для обраних пристроїв.
 *
 * @param items — список обраних пристроїв з кількістю та часом роботи
 * @returns об'єкт з потужностями та енергією
 */
export function calculateRequirements(items: CartItem[]): CalculationResult {
  let totalWorkingWatts = 0;
  let peakWatts = 0;
  let totalWattHours = 0;

  for (const item of items) {
    const { quantity, hours, editableWorkingPower, editableStartingPower } = item;

    // Загальна робоча потужність = сума (робоча потужність × кількість)
    totalWorkingWatts += editableWorkingPower * quantity;

    // Пікова потужність = сума пускових потужностей (усі прилади можуть стартувати одночасно)
    peakWatts += editableStartingPower * quantity;

    // Спожита енергія = сума (робоча потужність × кількість × години)
    totalWattHours += editableWorkingPower * quantity * hours;
  }

  // Ємність з урахуванням втрат інвертора (ККД ~85%)
  // Частина енергії губиться на перетворенні DC → AC
  const requiredWhWithInverterLoss = totalWattHours / INVERTER_EFFICIENCY;

  return {
    totalWorkingWatts,
    peakWatts,
    totalWattHours,
    requiredWhWithInverterLoss,
  };
}

/**
 * Розраховує необхідну ємність акумуляторів для 12V системи.
 *
 * Формула: Ємність [А·год] = (Потрібна енергія [Вт·год] / 12V) / DoD
 * DoD (Depth of Discharge) — глибина розряду, тобто яку частину ємності можна використати.
 *
 * @param requiredWh — потрібна енергія в Вт·год (вже з урахуванням втрат інвертора)
 * @returns ємність в А·год для LiFePO4 та свинцевих акумуляторів
 */
export function calculateBatteryOptions(requiredWh: number): BatteryOptions {
  // Базовий розрахунок: енергія [Вт·год] / напруга [V] = заряд [А·год]
  const baseAh = requiredWh / SYSTEM_VOLTAGE;

  // LiFePO4: можна розряджати до 90%, тому беремо з коефіцієнтом 1/0.9
  const lifepo4Ah = baseAh / LIFEPO4_DOD;

  // Свинець (AGM/GEL): можна розряджати лише до 50%, інакше шкодимо акумулятору
  const leadAcidAh = baseAh / LEAD_ACID_DOD;

  return {
    lifepo4Ah,
    leadAcidAh,
  };
}

/** Максимальний струм заряду для AGM (20% від ємності, 0.2C) */
const AGM_MAX_CHARGE_RATE = 0.2;

/** Максимальний струм заряду для LiFePO4 (50% від ємності, 0.5C) */
const LIFEPO4_MAX_CHARGE_RATE = 0.5;

/**
 * Перевіряє, чи встигне акумулятор зарядитися за час, поки є світло.
 *
 * @param capacityAh — ємність акумулятора в А·год
 * @param hoursOfLight — кількість годин, коли є світло
 * @param batteryType — тип акумулятора (AGM або LiFePO4)
 * @returns результат з requiredAmps, maxAllowedAmps, isFeasible та warningMessage
 */
export function calculateChargingFeasibility(
  capacityAh: number,
  hoursOfLight: number,
  batteryType: BatteryType
): ChargingFeasibilityResult {
  const safeHours = Math.max(0.1, hoursOfLight);
  const requiredAmps = capacityAh / safeHours;

  const maxChargeRate =
    batteryType === "AGM" ? AGM_MAX_CHARGE_RATE : LIFEPO4_MAX_CHARGE_RATE;
  const maxAllowedAmps = capacityAh * maxChargeRate;

  const isFeasible = requiredAmps <= maxAllowedAmps;

  let warningMessage: string | null = null;
  if (!isFeasible) {
    warningMessage = `Увага! Цей акумулятор не встигне зарядитися за ${Math.round(hoursOfLight)} годин. Йому потрібен зарядний пристрій на ${requiredAmps.toFixed(1)} Ампер, але його максимум — ${maxAllowedAmps.toFixed(1)} Ампер. Він швидко деградує. Рекомендуємо LiFePO4 або зменшити навантаження.`;
  }

  return {
    requiredAmps,
    maxAllowedAmps,
    isFeasible,
    warningMessage,
  };
}

/** Ціна AGM 100А·год 12В (умовні одиниці) */
const PRICE_AGM_100AH = 150;

/** Ціна LiFePO4 100А·год 12В (умовні одиниці) */
const PRICE_LIFEPO4_100AH = 350;

/** Кількість циклів AGM при глибокому розряді до вичерпання */
const CYCLES_AGM = 400;

/** Кількість циклів LiFePO4 при глибокому розряді до вичерпання */
const CYCLES_LIFEPO4 = 3000;

/** Циклів на рік при щоденних відключеннях */
const CYCLES_PER_YEAR = 365;

/** Років для розрахунку TCO */
const TCO_YEARS = 3;

/** Результат розрахунку TCO для одного типу акумулятора */
export interface TCOBatteryResult {
  totalCost3Years: number;
  costPerCycle: number;
  numberOfBatteries: number;
}

/** Повний результат TCO */
export interface TCOResult {
  agm: TCOBatteryResult;
  lifepo4: TCOBatteryResult;
  totalCycles3Years: number;
}

/**
 * Розраховує загальну вартість володіння (TCO) за 3 роки.
 * Свинцевий акумулятор проживе ~400 циклів, LiFePO4 — ~3000.
 * При щоденних відключеннях (365 циклів/рік) за 3 роки — 1095 циклів.
 *
 * @param agmCapacityAh — ємність AGM в А·год (для масштабування ціни)
 * @param lifepo4CapacityAh — ємність LiFePO4 в А·год (для масштабування ціни)
 * @returns витрати за 3 роки та ціна одного циклу для обох технологій
 */
export function calculateTCO(
  agmCapacityAh: number,
  lifepo4CapacityAh: number
): TCOResult {
  const totalCycles3Years = CYCLES_PER_YEAR * TCO_YEARS;

  const priceAgmUnit =
    PRICE_AGM_100AH * (Math.max(0.1, agmCapacityAh) / 100);
  const priceLifepo4Unit =
    PRICE_LIFEPO4_100AH * (Math.max(0.1, lifepo4CapacityAh) / 100);

  const agmBatteriesNeeded = Math.ceil(totalCycles3Years / CYCLES_AGM);
  const lifepo4BatteriesNeeded = Math.ceil(totalCycles3Years / CYCLES_LIFEPO4);

  const agmTotalCost = priceAgmUnit * agmBatteriesNeeded;
  const lifepo4TotalCost = priceLifepo4Unit * lifepo4BatteriesNeeded;

  return {
    totalCycles3Years,
    agm: {
      totalCost3Years: agmTotalCost,
      costPerCycle: agmTotalCost / totalCycles3Years,
      numberOfBatteries: agmBatteriesNeeded,
    },
    lifepo4: {
      totalCost3Years: lifepo4TotalCost,
      costPerCycle: lifepo4TotalCost / totalCycles3Years,
      numberOfBatteries: lifepo4BatteriesNeeded,
    },
  };
}

/** Результат розрахунку вимог безпеки */
export interface SafetyRequirementsResult {
  /** Максимальний струм (А) */
  maxAmps: number;
  /** Рекомендований переріз мідного кабелю (мм²) */
  recommendedCableMm2: number;
  /** Рекомендований номінал запобіжника (А) */
  recommendedFuseA: number;
}

/** Таблиця перерізів мідного кабелю для постійного струму (верхня межа струму -> мм²) */
const CABLE_CROSS_SECTION_TABLE: ReadonlyArray<{ maxAmps: number; mm2: number }> =
  [
    { maxAmps: 40, mm2: 6 },
    { maxAmps: 60, mm2: 10 },
    { maxAmps: 80, mm2: 16 },
    { maxAmps: 100, mm2: 25 },
    { maxAmps: 150, mm2: 35 },
    { maxAmps: 200, mm2: 50 },
    { maxAmps: Infinity, mm2: 70 },
  ];

/** Стандартні номінали запобіжників (А) */
const FUSE_STANDARD_AMPS: readonly number[] = [
  40, 50, 60, 80, 100, 150, 200, 250,
];

function getCableCrossSectionMm2(amps: number): number {
  for (const row of CABLE_CROSS_SECTION_TABLE) {
    if (amps <= row.maxAmps) return row.mm2;
  }
  return 70;
}

function getNearestFuseAmps(amps: number): number {
  for (const fuse of FUSE_STANDARD_AMPS) {
    if (fuse >= amps) return fuse;
  }
  return 250;
}

const SAFETY_MARGIN = 1.25;

/**
 * Розраховує вимоги безпеки для підключення інвертора до акумулятора.
 * I = P/U, з запасом 25% для надійності.
 *
 * @param peakWatts — пікова потужність інвертора (Вт)
 * @param systemVoltage — напруга системи (за замовчуванням 12В)
 * @returns переріз кабелю та номінал запобіжника
 */
/** Точка даних для графіка розряду батареї */
export interface DischargeChartPoint {
  name: string;
  remainingPercent: number;
  consumptionWh: number;
}

/**
 * Генерує дані для графіка розряду батареї по годинах.
 * На годині 0 заряд = 100%. Для кожної години віднімається споживання пристроїв,
 * які ще працюють (device.hours >= поточна_година).
 *
 * @param items — обрані пристрої з кількістю та часом роботи
 * @param totalCapacityWh — загальна ємність батареї (Вт·год), з урахуванням втрат інвертора
 * @returns масив точок для графіка
 */
export function generateDischargeChartData(
  items: CartItem[],
  totalCapacityWh: number
): DischargeChartPoint[] {
  const maxHours =
    items.length > 0
      ? Math.max(...items.map((i) => i.hours))
      : 0;

  if (totalCapacityWh <= 0) {
    return Array.from({ length: maxHours + 1 }, (_, h) => ({
      name: `Година ${h}`,
      remainingPercent: 100,
      consumptionWh: 0,
    }));
  }

  const points: DischargeChartPoint[] = [];
  let remainingWh = totalCapacityWh;

  for (let h = 0; h <= maxHours; h++) {
    const consumptionWh =
      h === 0
        ? 0
        : items
            .filter((i) => i.hours >= h)
            .reduce(
              (sum, i) => sum + i.quantity * i.editableWorkingPower,
              0
            );

    if (h > 0) {
      remainingWh -= consumptionWh;
    }

    const remainingPercent = Math.max(
      0,
      Math.min(100, (remainingWh / totalCapacityWh) * 100)
    );

    points.push({
      name: `Година ${h}`,
      remainingPercent,
      consumptionWh,
    });
  }

  return points;
}

export function calculateSafetyRequirements(
  peakWatts: number,
  systemVoltage: number = 12
): SafetyRequirementsResult {
  const safeVoltage = Math.max(1, systemVoltage);
  const maxAmps = (peakWatts / safeVoltage) * SAFETY_MARGIN;
  const recommendedCableMm2 = getCableCrossSectionMm2(maxAmps);
  const recommendedFuseA = getNearestFuseAmps(maxAmps);

  return {
    maxAmps,
    recommendedCableMm2,
    recommendedFuseA,
  };
}
