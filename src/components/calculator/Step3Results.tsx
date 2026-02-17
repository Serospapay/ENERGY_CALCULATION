"use client";

import { useCallback, useRef, useState } from "react";
import { useCalculatorStore } from "@/store/calculatorStore";
import {
  calculateRequirements,
  calculateBatteryOptions,
  calculateTCO,
  calculateSafetyRequirements,
  generateDischargeChartData,
} from "@/lib/calculator";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Zap,
  Battery,
  BatteryMedium,
  TrendingDown,
  AlertTriangle,
  FileDown,
  Check,
  Plus,
} from "lucide-react";
import { DischargeChart } from "./DischargeChart";

function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("uk-UA");
}

export function Step3Results() {
  const { selectedItems } = useCalculatorStore();
  const pdfRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPdf = useCallback(async () => {
    const element = pdfRef.current;
    if (!element) return;

    setIsExporting(true);
    element.classList.add("pdf-exporting");

    await new Promise((r) => setTimeout(r, 100));

    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png", 1.0);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save("energetychnyy-pasport.pdf");
    } finally {
      element.classList.remove("pdf-exporting");
      setIsExporting(false);
    }
  }, []);

  if (selectedItems.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <p className="text-slate-600 text-base font-medium text-center py-8">
          Оберіть пристрої на попередніх кроках
        </p>
      </div>
    );
  }

  const requirements = calculateRequirements(selectedItems);
  const batteryOptions = calculateBatteryOptions(
    requirements.requiredWhWithInverterLoss
  );
  const tco = calculateTCO(
    batteryOptions.leadAcidAh,
    batteryOptions.lifepo4Ah
  );
  const safety = calculateSafetyRequirements(requirements.peakWatts, 12);

  const peakWatts = requirements.peakWatts;
  const requiredWh = requirements.requiredWhWithInverterLoss;

  function formatCurrency(n: number): string {
    return Math.round(n).toLocaleString("uk-UA");
  }

  return (
    <div className="space-y-6 min-h-full">
      <div id="pdf-export-content" ref={pdfRef} className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Результати розрахунку
          </h2>
          <p className="text-base text-slate-600 font-medium">
            На основі обраних пристроїв та часу роботи
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 border-0 shadow-lg overflow-hidden">
            <CardContent className="p-5">
              <p className="text-base text-slate-200 font-semibold mb-4">
                Вам потрібна станція або інвертор
              </p>
              <div className="flex flex-wrap gap-x-8 gap-y-3">
                <div>
                  <p className="text-3xl sm:text-4xl font-bold text-white drop-shadow-sm">
                    {formatNumber(peakWatts)} Вт
                  </p>
                  <p className="text-sm text-slate-300 font-medium mt-0.5">пікова потужність</p>
                </div>
                <div>
                  <p className="text-3xl sm:text-4xl font-bold text-white drop-shadow-sm">
                    {formatNumber(requiredWh)} Вт·год
                  </p>
                  <p className="text-sm text-slate-300 font-medium mt-0.5">ємність</p>
                </div>
              </div>
              <p className="text-sm text-slate-300 font-medium mt-4">
                Пікова потужність враховує пусковий струм (наприклад, холодильника).
                Ємність вже з урахуванням втрат інвертора (85%).
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-1 border-2 border-amber-500 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-600 rounded-xl shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold flex items-center gap-2 text-amber-900 dark:text-amber-100">
                <AlertTriangle className="size-5 shrink-0" />
                Вимоги до безпеки збірки
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-base text-amber-900 dark:text-amber-200 font-medium leading-relaxed">
                Для підключення інвертора до акумулятора використовуйте ТІЛЬКИ мідний
                кабель перерізом не менше{" "}
                <strong>{safety.recommendedCableMm2} мм²</strong> та обов&apos;язково
                встановіть запобіжник на{" "}
                <strong>{safety.recommendedFuseA} Ампер</strong> біля плюсової
                клеми. Інакше є ризик пожежі!
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Варіанти рішення
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white border-slate-200 rounded-xl shadow-sm h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900">
                  <Zap className="size-5 text-emerald-600 shrink-0" />
                  Готова станція
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                <p className="text-base text-slate-600 font-medium">
                  Типу EcoFlow, Bluetti, Jackery. Шукайте в магазині:
                </p>
                <ul className="text-base space-y-2">
                  <li className="flex items-start gap-2">
                    <Check size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Потужність: від {formatNumber(peakWatts)} Вт</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Ємність: від {formatNumber(requiredWh)} Вт·год</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Plus size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Зручно: все в одному корпусі, готово до роботи</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border-slate-200 rounded-xl shadow-sm h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900">
                  <Battery className="size-5 text-emerald-600 shrink-0" />
                  Збірка LiFePO4
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                <p className="text-base text-slate-600 font-medium">
                  Надійний варіант: акумулятор + інвертор окремо
                </p>
                <ul className="text-base space-y-2">
                  <li className="flex items-start gap-2">
                    <Check size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Акумулятор: від {formatNumber(batteryOptions.lifepo4Ah)} А·год (12В)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Plus size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">LiFePO4 можна розряджати майже повністю, тому ємність менша</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Plus size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Понад 3000 циклів — довговічність</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border-slate-200 rounded-xl shadow-sm h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-900">
                  <BatteryMedium className="size-5 text-emerald-600 shrink-0" />
                  Бюджетна збірка AGM/GEL
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 flex-1">
                <p className="text-base text-slate-600 font-medium">
                  Свинцеві акумулятори — дешевше, але менш ефективні
                </p>
                <ul className="text-base space-y-2">
                  <li className="flex items-start gap-2">
                    <Check size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Акумулятор: від {formatNumber(batteryOptions.leadAcidAh)} А·год (12В)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Plus size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Свинцеві акумулятори можна розряджати лише наполовину, тому беремо з запасом</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Plus size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-800">Близько 400 циклів — менший термін служби</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="bg-white border-slate-200 rounded-xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">
              Розряд батареї по годинах
            </CardTitle>
            <p className="text-base text-slate-600 font-medium mt-1">
              Як змінюється заряд акумулятора протягом часу роботи пристроїв
            </p>
          </CardHeader>
          <CardContent>
            <DischargeChart
              data={generateDischargeChartData(
                selectedItems,
                requirements.requiredWhWithInverterLoss
              )}
            />
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 rounded-xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-slate-900">
              Економіка на дистанції 3 роки
            </CardTitle>
            <p className="text-base text-slate-600 font-medium mt-1">
              Свинцевий акумулятор проживе близько 400 циклів (трохи більше року
              при щоденних відключеннях), після чого доведеться купувати новий.
              LiFePO4 витримує понад 3000 циклів.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <div className="rounded-xl border-2 border-slate-200 p-4 space-y-2 bg-slate-50">
                <p className="text-sm font-bold text-slate-700">
                  AGM / свинець
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(tco.agm.totalCost3Years)} у.о.
                </p>
                <p className="text-base text-slate-600 font-medium">
                  Витрати за 3 роки ({tco.agm.numberOfBatteries}{" "}
                  {tco.agm.numberOfBatteries === 1 ? "акумулятор" : "акумулятори"})
                </p>
                <p className="text-base font-semibold text-slate-800">
                  Ціна 1 циклу: {formatCurrency(tco.agm.costPerCycle)} у.о.
                </p>
              </div>
              <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50 p-4 space-y-2 relative">
                <div className="absolute top-3 right-3">
                  <TrendingDown className="size-5 text-emerald-600" />
                </div>
                <p className="text-sm font-bold text-emerald-800">
                  LiFePO4 — вигідніша інвестиція
                </p>
                <p className="text-2xl font-bold text-emerald-800">
                  {formatCurrency(tco.lifepo4.totalCost3Years)} у.о.
                </p>
                <p className="text-base text-emerald-700 font-medium">
                  Витрати за 3 роки ({tco.lifepo4.numberOfBatteries}{" "}
                  {tco.lifepo4.numberOfBatteries === 1
                    ? "акумулятор"
                    : "акумулятори"}
                  )
                </p>
                <p className="text-base font-bold text-emerald-800">
                  Ціна 1 циклу: {formatCurrency(tco.lifepo4.costPerCycle)} у.о.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="pt-2">
        <Button
          variant="outline"
          className="h-12 font-semibold border-slate-300"
          onClick={handleExportPdf}
          disabled={isExporting}
        >
          <FileDown className="size-4 mr-2" />
          {isExporting ? "Формування..." : "Завантажити енергетичний паспорт (PDF)"}
        </Button>
      </div>
    </div>
  );
}
