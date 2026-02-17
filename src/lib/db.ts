import Dexie, { type EntityTable } from "dexie";
import type { Device, LucideIconName } from "@/data/devices";

/** Запис пристрою в БД (Device + isCustom) */
export interface DeviceRecord extends Device {
  isCustom: boolean;
}

export class EnergyCalcDB extends Dexie {
  devices!: EntityTable<DeviceRecord, "id">;

  constructor() {
    super("EnergyCalcDB");
    this.version(1).stores({
      devices: "id, name, isCustom, workingPower",
    });
  }
}

export const db = new EnergyCalcDB();

/** Додати кастомний пристрій до БД */
export async function addCustomDeviceToDb(
  name: string,
  workingPower: number,
  startingPower: number
): Promise<Device> {
  const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const record: DeviceRecord = {
    id,
    name,
    icon: "Plug" as LucideIconName,
    workingPower,
    startingPower,
    isCustom: true,
  };
  await db.devices.add(record);
  return {
    id: record.id,
    name: record.name,
    icon: record.icon,
    workingPower: record.workingPower,
    startingPower: record.startingPower,
  };
}

/** Видалити кастомний пристрій за id */
export async function removeCustomDevice(id: string): Promise<void> {
  const rec = await db.devices.get(id);
  if (rec?.isCustom) {
    await db.devices.delete(id);
  }
}

/** Оновити кастомний пристрій */
export async function updateCustomDeviceInDb(
  id: string,
  name: string,
  workingPower: number,
  startingPower: number
): Promise<Device | null> {
  const rec = await db.devices.get(id);
  if (!rec?.isCustom) return null;
  const updated: DeviceRecord = {
    ...rec,
    name,
    workingPower,
    startingPower,
  };
  await db.devices.put(updated);
  return {
    id: updated.id,
    name: updated.name,
    icon: updated.icon,
    workingPower: updated.workingPower,
    startingPower: updated.startingPower,
  };
}
