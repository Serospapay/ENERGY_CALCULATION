"use client";

import { useState } from "react";
import type { Device } from "@/data/devices";
import { useDevices } from "@/hooks/useDevices";
import { useCalculatorStore } from "@/store/calculatorStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DeviceIcon } from "./DeviceIcon";
import { Trash2, Plus, Check, Pencil } from "lucide-react";

function isCustomDevice(id: string): boolean {
  return id.startsWith("custom-");
}

export function Step1Devices() {
  const {
    selectedItems,
    addDevice,
    addCustomDevice,
    removeDevice,
    removeCustomDeviceFromDb,
    updateCustomDevice,
  } = useCalculatorStore();

  const devices = useDevices();
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  const selectedIds = new Set(selectedItems.map((i) => i.device.id));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          Оберіть пристрої
        </h2>
        <p className="text-base text-slate-600">
          Натисніть на картку, щоб додати пристрій до списку
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 w-full">
        {devices.map((device) => {
          const isSelected = selectedIds.has(device.id);
          const custom = isCustomDevice(device.id);
          return (
            <Card
              key={device.id}
              className={`
                cursor-pointer transition-all duration-200
                bg-white border-slate-200 rounded-lg shadow-sm
                hover:shadow-md hover:border-slate-300
                h-24 flex flex-col justify-center relative
                ${custom ? "border-l-4 border-l-amber-400" : ""}
                ${isSelected ? "ring-2 ring-emerald-600 bg-emerald-50 border-emerald-400" : ""}
              `}
              onClick={() => addDevice(device)}
            >
              <CardContent className="p-2 flex flex-col items-center gap-0.5 relative h-full justify-center">
                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center shadow-sm">
                    <Check size={10} className="text-white" strokeWidth={3} />
                  </div>
                )}
                {custom && (
                  <div className="absolute top-1.5 left-1.5 flex gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingDevice(device);
                      }}
                      className="p-1 rounded hover:bg-slate-200 text-slate-600"
                      aria-label="Редагувати"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCustomDeviceFromDb(device.id);
                      }}
                      className="p-1 rounded hover:bg-red-100 text-slate-600 hover:text-red-600"
                      aria-label="Видалити з бази"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
                <DeviceIcon name={device.icon} className="text-slate-600 size-5" />
                <span className="text-xs font-semibold text-center line-clamp-2 leading-tight text-slate-800">
                  {device.name}
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {device.workingPower} Вт
                </span>
              </CardContent>
            </Card>
          );
        })}
        <AddCustomDeviceCard onSave={addCustomDevice} />
      </div>

      {editingDevice && (
        <EditCustomDeviceDialog
          device={editingDevice}
          onSave={async (name, workingPower, startingPower) => {
            await updateCustomDevice(
              editingDevice.id,
              name,
              workingPower,
              startingPower
            );
            setEditingDevice(null);
          }}
          onClose={() => setEditingDevice(null)}
        />
      )}

      {selectedItems.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Обрано ({selectedItems.length})
          </h3>
          <ul className="space-y-2">
            {selectedItems.map((item) => (
              <li
                key={item.device.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <DeviceIcon
                    name={item.device.icon}
                    className="text-muted-foreground shrink-0 size-5"
                  />
                  <div className="min-w-0">
                    <span className="text-base font-semibold block truncate text-slate-900">
                      {item.device.name}
                    </span>
                    <span className="text-sm text-slate-600 font-medium">
                      {item.quantity} шт. · {item.editableWorkingPower} Вт
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeDevice(item.device.id);
                  }}
                  aria-label="Видалити"
                >
                  <Trash2 size={18} />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

interface AddCustomDeviceCardProps {
  onSave: (name: string, workingPower: number, startingPower: number) => Promise<void>;
}

interface EditCustomDeviceDialogProps {
  device: { id: string; name: string; workingPower: number; startingPower: number };
  onSave: (name: string, workingPower: number, startingPower: number) => Promise<void>;
  onClose: () => void;
}

function EditCustomDeviceDialog({
  device,
  onSave,
  onClose,
}: EditCustomDeviceDialogProps) {
  const [name, setName] = useState(device.name);
  const [workingPower, setWorkingPower] = useState(String(device.workingPower));
  const [startingPower, setStartingPower] = useState(String(device.startingPower));

  const handleSave = async () => {
    const wp = Math.max(1, Number(workingPower) || 1);
    const sp = Math.max(wp, Number(startingPower) || wp);
    if (name.trim()) {
      await onSave(name.trim(), wp, sp);
      onClose();
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[min(90vw,400px)] rounded-2xl border-slate-200 shadow-xl">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            Редагувати пристрій
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name" className="font-semibold text-slate-800">
              Назва
            </Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Наприклад: Піч"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-working" className="font-semibold text-slate-800">
              Робоча потужність (Вт)
            </Label>
            <Input
              id="edit-working"
              type="number"
              min={1}
              value={workingPower}
              onChange={(e) => setWorkingPower(e.target.value)}
              placeholder="100"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-starting" className="font-semibold text-slate-800">
              Пускова потужність (Вт)
            </Label>
            <Input
              id="edit-starting"
              type="number"
              min={1}
              value={startingPower}
              onChange={(e) => setStartingPower(e.target.value)}
              placeholder="150"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="font-semibold" onClick={onClose}>
            Скасувати
          </Button>
          <Button
            className="font-bold bg-emerald-600 hover:bg-emerald-700"
            onClick={handleSave}
            disabled={!name.trim()}
          >
            Зберегти зміни
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddCustomDeviceCard({ onSave }: AddCustomDeviceCardProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [workingPower, setWorkingPower] = useState("");
  const [startingPower, setStartingPower] = useState("");

  const handleSave = async () => {
    const wp = Math.max(1, Number(workingPower) || 1);
    const sp = Math.max(wp, Number(startingPower) || wp);
    if (name.trim()) {
      await onSave(name.trim(), wp, sp);
      setName("");
      setWorkingPower("");
      setStartingPower("");
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Card
          className={`
            cursor-pointer transition-all duration-200
            border-2 border-dashed border-slate-300 rounded-lg
            bg-transparent hover:bg-slate-50 shadow-none
            h-24 flex flex-col justify-center
          `}
        >
          <CardContent className="p-2 flex flex-col justify-center items-center gap-0.5 h-full">
            <Plus className="h-5 w-5 text-slate-600" />
            <span className="text-xs font-semibold text-center text-slate-600">
              Додати свій пристрій
            </span>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-[min(90vw,400px)] rounded-2xl border-slate-200 shadow-xl">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">Додати свій пристрій</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="custom-name" className="font-semibold text-slate-800">Назва</Label>
            <Input
              id="custom-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Наприклад: Піч"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="custom-working" className="font-semibold text-slate-800">Робоча потужність (Вт)</Label>
            <Input
              id="custom-working"
              type="number"
              min={1}
              value={workingPower}
              onChange={(e) => setWorkingPower(e.target.value)}
              placeholder="100"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="custom-starting" className="font-semibold text-slate-800">Пускова потужність (Вт)</Label>
            <Input
              id="custom-starting"
              type="number"
              min={1}
              value={startingPower}
              onChange={(e) => setStartingPower(e.target.value)}
              placeholder="150"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="font-semibold" onClick={() => setOpen(false)}>
            Скасувати
          </Button>
          <Button className="font-bold bg-emerald-600 hover:bg-emerald-700" onClick={handleSave} disabled={!name.trim()}>
            Зберегти
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
