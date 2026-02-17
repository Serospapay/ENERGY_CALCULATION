"use client";

import {
  useCalculatorStore,
  type CartItem,
} from "@/store/calculatorStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { DeviceIcon } from "./DeviceIcon";
import { Minus, Plus } from "lucide-react";
import { useState, useEffect } from "react";

const MIN_HOURS = 1;
const MAX_HOURS = 24;

export function Step2Usage() {
  const {
    selectedItems,
    updateDeviceQuantity,
    updateDeviceHours,
    updateItemPower,
  } = useCalculatorStore();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          Час роботи та кількість
        </h2>
        <p className="text-base text-slate-600 font-medium">
          Вкажіть скільки годин працюватиме кожен пристрій
        </p>
        <p className="text-base text-slate-600 font-medium mt-1">
          Ви можете уточнити потужність вашого приладу (дивіться на блоці живлення)
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-5">
        {selectedItems.map((item) => (
          <UsageItem
            key={item.device.id}
            item={item}
            onQuantityChange={(q) =>
              updateDeviceQuantity(item.device.id, q)
            }
            onHoursChange={(h) => updateDeviceHours(item.device.id, h)}
            onPowerChange={(p) => updateItemPower(item.device.id, p)}
          />
        ))}
      </div>
    </div>
  );
}

interface UsageItemProps {
  item: CartItem;
  onQuantityChange: (quantity: number) => void;
  onHoursChange: (hours: number) => void;
  onPowerChange: (workingPower: number) => void;
}

function UsageItem({ item, onQuantityChange, onHoursChange, onPowerChange }: UsageItemProps) {
  const [hoursInput, setHoursInput] = useState(String(item.hours));
  const [powerInput, setPowerInput] = useState(String(item.editableWorkingPower));

  useEffect(() => {
    setHoursInput(String(item.hours));
  }, [item.hours]);

  useEffect(() => {
    setPowerInput(String(item.editableWorkingPower));
  }, [item.editableWorkingPower]);

  const displayHours =
    hoursInput === "" ? item.hours : Math.min(MAX_HOURS, Math.max(MIN_HOURS, Number(hoursInput) || MIN_HOURS));

  const handleSliderChange = (value: number[]) => {
    const h = value[0] ?? MIN_HOURS;
    setHoursInput(String(h));
    onHoursChange(h);
  };

  const handleInputBlur = () => {
    const parsed = Number(hoursInput);
    const clamped = Number.isNaN(parsed)
      ? MIN_HOURS
      : Math.min(MAX_HOURS, Math.max(MIN_HOURS, Math.round(parsed)));
    setHoursInput(String(clamped));
    onHoursChange(clamped);
  };

  const handlePowerBlur = () => {
    const parsed = Number(powerInput);
    const clamped = Number.isNaN(parsed) || parsed < 1
      ? 1
      : Math.round(parsed);
    setPowerInput(String(clamped));
    onPowerChange(clamped);
  };

  return (
    <Card className="bg-white border-slate-200 rounded-xl shadow-sm">
      <CardContent className="p-5">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <DeviceIcon
              name={item.device.icon}
              className="text-slate-600 shrink-0 size-6"
            />
            <span className="font-semibold text-base truncate text-slate-900">{item.device.name}</span>
          </div>

          <div className="flex flex-wrap md:flex-nowrap items-center gap-4 md:gap-5">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-medium md:sr-only">Кількість</span>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0"
                onClick={() => onQuantityChange(Math.max(1, item.quantity - 1))}
                disabled={item.quantity <= 1}
                aria-label="Зменшити"
              >
                <Minus size={18} />
              </Button>
              <span className="min-w-[2.5rem] text-center text-base font-medium">
                {item.quantity}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0"
                onClick={() => onQuantityChange(item.quantity + 1)}
                aria-label="Збільшити"
              >
                <Plus size={18} />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-base text-slate-600 font-semibold shrink-0">Вт</span>
              <Input
                type="number"
                min={1}
                value={powerInput}
                onChange={(e) => setPowerInput(e.target.value)}
                onBlur={handlePowerBlur}
                className="w-24 h-10 text-center text-base"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-base text-slate-600 font-semibold shrink-0">год</span>
              <Input
                type="number"
                min={MIN_HOURS}
                max={MAX_HOURS}
                value={hoursInput}
                onChange={(e) => setHoursInput(e.target.value)}
                onBlur={handleInputBlur}
                className="w-20 h-10 text-center text-base shrink-0"
              />
              <Slider
                value={[displayHours]}
                onValueChange={handleSliderChange}
                min={MIN_HOURS}
                max={MAX_HOURS}
                step={1}
                className="flex-1 min-w-0 max-w-40 md:max-w-36"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
