import { create } from "zustand";
import type { Device } from "@/data/devices";
import { addCustomDeviceToDb, removeCustomDevice, updateCustomDeviceInDb } from "@/lib/db";

/** Обраний пристрій у кошику калькулятора */
export interface CartItem {
  device: Device;
  /** Кількість пристроїв (за замовчуванням 1) */
  quantity: number;
  /** Час роботи в годинах (за замовчуванням 4) */
  hours: number;
  /** Редагована робоча потужність (Вт) */
  editableWorkingPower: number;
  /** Редагована пускова потужність (Вт) */
  editableStartingPower: number;
}

type CalculatorStep = 1 | 2 | 3;

interface CalculatorState {
  selectedItems: CartItem[];
  step: CalculatorStep;
  /** Кількість годин, коли є світло (для розрахунку заряду) */
  hoursOfLight: number;
  addDevice: (device: Device) => void;
  addCustomDevice: (name: string, workingPower: number, startingPower: number) => Promise<void>;
  removeDevice: (deviceId: string) => void;
  removeCustomDeviceFromDb: (deviceId: string) => Promise<void>;
  updateCustomDevice: (deviceId: string, name: string, workingPower: number, startingPower: number) => Promise<void>;
  updateDeviceQuantity: (deviceId: string, quantity: number) => void;
  updateDeviceHours: (deviceId: string, hours: number) => void;
  updateItemPower: (id: string, newWorkingPower: number) => void;
  setStep: (step: CalculatorStep) => void;
  setHoursOfLight: (hours: number) => void;
}

const DEFAULT_QUANTITY = 1;
const DEFAULT_HOURS = 4;
const DEFAULT_HOURS_OF_LIGHT = 4;
const MIN_HOURS_OF_LIGHT = 1;
const MAX_HOURS_OF_LIGHT = 24;

function clampStep(step: number): CalculatorStep {
  if (step < 1) return 1;
  if (step > 3) return 3;
  return step as CalculatorStep;
}

function clampHoursOfLight(hours: number): number {
  return Math.max(MIN_HOURS_OF_LIGHT, Math.min(MAX_HOURS_OF_LIGHT, Math.round(hours)));
}

export const useCalculatorStore = create<CalculatorState>((set) => ({
  selectedItems: [],
  step: 1,
  hoursOfLight: DEFAULT_HOURS_OF_LIGHT,

  addDevice: (device) =>
    set((state) => {
      const existing = state.selectedItems.find(
        (item) => item.device.id === device.id
      );
      if (existing) {
        return {
          selectedItems: state.selectedItems.map((item) =>
            item.device.id === device.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return {
        selectedItems: [
          ...state.selectedItems,
          {
            device,
            quantity: DEFAULT_QUANTITY,
            hours: DEFAULT_HOURS,
            editableWorkingPower: device.workingPower,
            editableStartingPower: device.startingPower,
          },
        ],
      };
    }),

  addCustomDevice: async (name, workingPower, startingPower) => {
    const customDevice = await addCustomDeviceToDb(name, workingPower, startingPower);
    set((state) => ({
      selectedItems: [
        ...state.selectedItems,
        {
          device: customDevice,
          quantity: DEFAULT_QUANTITY,
          hours: DEFAULT_HOURS,
          editableWorkingPower: workingPower,
          editableStartingPower: startingPower,
        },
      ],
    }));
  },

  removeDevice: (deviceId) =>
    set((state) => ({
      selectedItems: state.selectedItems.filter(
        (item) => item.device.id !== deviceId
      ),
    })),

  removeCustomDeviceFromDb: async (deviceId) => {
    await removeCustomDevice(deviceId);
    set((state) => ({
      selectedItems: state.selectedItems.filter(
        (item) => item.device.id !== deviceId
      ),
    }));
  },

  updateCustomDevice: async (deviceId, name, workingPower, startingPower) => {
    const updated = await updateCustomDeviceInDb(
      deviceId,
      name,
      workingPower,
      startingPower
    );
    if (!updated) return;
    set((state) => ({
      selectedItems: state.selectedItems.map((item) =>
        item.device.id === deviceId
          ? {
              ...item,
              device: updated,
              editableWorkingPower: workingPower,
              editableStartingPower: startingPower,
            }
          : item
      ),
    }));
  },

  updateDeviceQuantity: (deviceId, quantity) =>
    set((state) => ({
      selectedItems: state.selectedItems.map((item) =>
        item.device.id === deviceId
          ? { ...item, quantity: Math.max(1, Math.floor(quantity)) }
          : item
      ),
    })),

  updateDeviceHours: (deviceId, hours) =>
    set((state) => ({
      selectedItems: state.selectedItems.map((item) =>
        item.device.id === deviceId
          ? { ...item, hours: Math.max(0, hours) }
          : item
      ),
    })),

  updateItemPower: (id, newWorkingPower) =>
    set((state) => ({
      selectedItems: state.selectedItems.map((item) =>
        item.device.id === id
          ? {
              ...item,
              editableWorkingPower: Math.max(1, newWorkingPower),
              editableStartingPower: item.editableStartingPower,
            }
          : item
      ),
    })),

  setStep: (step) => set({ step: clampStep(step) }),
  setHoursOfLight: (hours) =>
    set({ hoursOfLight: clampHoursOfLight(hours) }),
}));
