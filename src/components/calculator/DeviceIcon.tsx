"use client";

import {
  Refrigerator,
  Laptop,
  Wifi,
  Flame,
  Satellite,
  Tv,
  Lightbulb,
  Microwave,
  Coffee,
  WashingMachine,
  Monitor,
  Smartphone,
  Gauge,
  AirVent,
  Plug,
  type LucideIcon,
} from "lucide-react";
import type { LucideIconName } from "@/data/devices";

const ICON_MAP: Record<LucideIconName, LucideIcon> = {
  Refrigerator,
  Laptop,
  Wifi,
  Flame,
  Satellite,
  Tv,
  Lightbulb,
  Microwave,
  Coffee,
  WashingMachine,
  Monitor,
  Smartphone,
  Gauge,
  AirVent,
  Plug,
};

interface DeviceIconProps {
  name: LucideIconName;
  className?: string;
}

export function DeviceIcon({ name, className }: DeviceIconProps) {
  const Icon = ICON_MAP[name];
  if (!Icon) return null;
  return <Icon className={className} size={24} />;
}
