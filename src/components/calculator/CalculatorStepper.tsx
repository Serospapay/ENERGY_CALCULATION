"use client";

import { Fragment, useCallback, useEffect } from "react";
import { useCalculatorStore } from "@/store/calculatorStore";
import { Step1Devices } from "./Step1Devices";
import { Step2Usage } from "./Step2Usage";
import { Step3Results } from "./Step3Results";
import { Button } from "@/components/ui/button";
import { Check, ChevronLeft, ChevronRight, Calculator, RotateCcw } from "lucide-react";

const STEPS = [
  { num: 1, label: "Пристрої" },
  { num: 2, label: "Налаштування" },
  { num: 3, label: "Результат" },
] as const;

export function CalculatorStepper() {
  const { step, setStep, selectedItems } = useCalculatorStore();

  const goBack = useCallback(() => {
    if (step > 1) setStep((step - 1) as 1 | 2 | 3);
  }, [step, setStep]);

  const goNext = useCallback(() => {
    if (step === 1 && selectedItems.length > 0) setStep(2);
    else if (step === 2) setStep(3);
  }, [step, setStep, selectedItems.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") goBack();
      if (e.key === "Enter" && !e.repeat && step < 3) {
        const target = e.target as HTMLElement;
        if (!target.closest("input, textarea, [role='dialog']")) goNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goBack, goNext, step]);

  const canGoToStep = (targetStep: number) =>
    targetStep < step || (targetStep === step);

  return (
    <div className="h-full flex flex-col min-h-0">
      <header className="shrink-0 bg-white border-b border-slate-200 z-10 py-4 px-4 md:px-6">
        <div className="max-w-7xl mx-auto w-full">
          <p className="text-sm text-slate-600 font-semibold text-center mb-3">
            Крок {step} з 3
          </p>
          <div className="flex flex-col items-center">
            {/* Ряд кружечків і ліній — однакова висота для ідеального вирівнювання */}
            <div className="flex items-center w-full">
              {STEPS.map((s, i) => (
                <Fragment key={s.num}>
                  <div className="flex flex-col items-center z-10 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => canGoToStep(s.num) && setStep(s.num)}
                      disabled={!canGoToStep(s.num)}
                      className={`
                        w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold
                        transition-all duration-200
                        disabled:cursor-default
                        ${canGoToStep(s.num) ? "cursor-pointer hover:opacity-90" : "cursor-default"}
                        ${
                          step > s.num
                            ? "bg-emerald-600 text-white shadow-sm"
                            : step === s.num
                              ? "bg-white ring-2 ring-slate-900 text-slate-900 border-2 border-white shadow-md"
                              : "bg-white border-2 border-slate-300 text-slate-500"
                        }
                      `}
                      aria-label={`Крок ${s.num}: ${s.label}`}
                      aria-current={step === s.num ? "step" : undefined}
                    >
                      {step > s.num ? (
                        <Check size={20} strokeWidth={2.5} />
                      ) : (
                        s.num
                      )}
                    </button>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`
                        flex-1 h-[2px] mx-2 min-w-[1rem]
                        transition-colors duration-200
                        ${step > s.num ? "bg-emerald-600" : "bg-slate-200"}
                      `}
                      aria-hidden
                    />
                  )}
                </Fragment>
              ))}
            </div>
            {/* Ряд підписів — та сама flex-структура для вирівнювання під кружечками */}
            <div className="flex w-full mt-2">
              {STEPS.map((s, i) => (
                <Fragment key={s.num}>
                  <div className="flex flex-col items-center flex-shrink-0 w-11">
                    <span
                      className={`
                        text-xs text-center leading-tight
                        hidden sm:block
                        ${
                          step > s.num
                            ? "text-emerald-700 font-bold"
                            : step === s.num
                              ? "text-slate-900 font-bold"
                              : "text-slate-500 font-medium"
                        }
                      `}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && <div className="flex-1 min-w-0 mx-2" aria-hidden />}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 min-h-0">
        <div className="w-full max-w-7xl mx-auto h-full">
          {step === 1 && <Step1Devices />}
          {step === 2 && <Step2Usage />}
          {step === 3 && <Step3Results />}
        </div>
      </main>

      <footer className="shrink-0 bg-white border-t border-slate-200 py-4 px-4 md:px-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex justify-between items-center gap-3 max-w-7xl mx-auto w-full">
          {step === 1 ? (
            <Button
              className="w-full h-12 text-base font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl border-0 gap-2 shadow-md"
              onClick={() => setStep(2)}
              disabled={selectedItems.length === 0}
            >
              Далі — налаштувати час
              <ChevronRight size={20} />
            </Button>
          ) : step === 2 ? (
            <>
              <Button
                variant="outline"
                className="h-12 px-4 rounded-xl gap-2 border-slate-300 font-semibold"
                onClick={() => setStep(1)}
              >
                <ChevronLeft size={18} />
                До пристроїв
              </Button>
              <Button
                className="h-12 px-6 rounded-xl gap-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                onClick={() => setStep(3)}
              >
                <Calculator size={18} />
                Розрахувати
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="h-12 px-4 rounded-xl gap-2 border-slate-300 font-semibold"
                onClick={() => setStep(2)}
              >
                <ChevronLeft size={18} />
                До налаштувань
              </Button>
              <Button
                className="h-12 px-6 rounded-xl gap-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                onClick={() => setStep(1)}
              >
                <RotateCcw size={18} />
                Новий розрахунок
              </Button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
