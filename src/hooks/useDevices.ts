"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { BASE_DEVICES } from "@/data/devices";
import { db } from "@/lib/db";
import type { Device } from "@/data/devices";

/** React-хук: базові пристрої (статичні) + кастомні з Dexie */
export function useDevices(): Device[] {
  const customDevices = useLiveQuery(
    async () => {
      if (typeof window === "undefined") return [];
      const records = await db.devices.filter((r) => r.isCustom).toArray();
      return records.map((r) => ({
        id: r.id,
        name: r.name,
        icon: r.icon,
        workingPower: r.workingPower,
        startingPower: r.startingPower,
      }));
    },
    []
  );

  const custom = Array.isArray(customDevices) ? customDevices : [];
  return [...BASE_DEVICES, ...custom];
}
