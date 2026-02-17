import { CalculatorStepper } from "@/components/calculator/CalculatorStepper";

export default function Home() {
  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-slate-50">
      <CalculatorStepper />
    </div>
  );
}
