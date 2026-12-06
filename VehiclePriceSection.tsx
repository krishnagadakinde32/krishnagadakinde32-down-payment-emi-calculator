import React from 'react';
import { CarFront, RotateCcw } from 'lucide-react';
import { VehiclePriceInput } from '../types/loan';
import { formatINRSmart } from '../utils/formatters';
import { NumericInput } from './NumericInput';

interface VehiclePriceSectionProps {
  value: VehiclePriceInput;
  resolvedOnRoadPrice: number;
  totalVehiclePrice: number;
  onChange: (next: VehiclePriceInput) => void;
}

export const VehiclePriceSection: React.FC<VehiclePriceSectionProps> = ({
  value,
  resolvedOnRoadPrice,
  totalVehiclePrice,
  onChange,
}) => {
  const updateField = <K extends keyof VehiclePriceInput>(
    field: K,
    fieldVal: VehiclePriceInput[K]
  ) => {
    const next: VehiclePriceInput = { ...value, [field]: fieldVal };
    if (
      field === 'exShowroomPrice' ||
      field === 'insuranceAmount' ||
      field === 'registrationAmount'
    ) {
      if (next.autoCalcOnRoad) {
        next.onRoadPrice =
          Math.max(0, next.exShowroomPrice) +
          Math.max(0, next.insuranceAmount) +
          Math.max(0, next.registrationAmount);
      }
    } else if (field === 'onRoadPrice') {
      next.autoCalcOnRoad = false;
    }
    onChange(next);
  };

  const resyncOnRoad = () => {
    const computed =
      Math.max(0, value.exShowroomPrice) +
      Math.max(0, value.insuranceAmount) +
      Math.max(0, value.registrationAmount);
    onChange({
      ...value,
      autoCalcOnRoad: true,
      onRoadPrice: computed,
    });
  };

  return (
    <section
      aria-labelledby="vehicle-price-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <CarFront className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="vehicle-price-heading"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              01. Vehicle Price Details
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ex-showroom, registration, insurance, accessories & on-road total
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Vehicle Price</div>
          <div className="text-lg font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatINRSmart(totalVehiclePrice)}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="vehicle-name"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Vehicle Name / Model
          </label>
          <input
            id="vehicle-name"
            type="text"
            value={value.vehicleName}
            onChange={(e) => updateField('vehicleName', e.target.value)}
            placeholder="e.g. Hyundai Creta SX (O) or Tata Nexon EV"
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-500"
          />
        </div>

        <NumericInput
          id="ex-showroom-price"
          label="Vehicle Ex-Showroom Price"
          prefix="₹"
          value={value.exShowroomPrice}
          onChange={(v) => updateField('exShowroomPrice', v)}
          error={value.exShowroomPrice < 0 ? 'Cannot be negative' : undefined}
        />

        <NumericInput
          id="on-road-price"
          label="On-Road Price"
          prefix="₹"
          value={value.autoCalcOnRoad ? resolvedOnRoadPrice : value.onRoadPrice}
          onChange={(v) => updateField('onRoadPrice', v)}
          error={value.onRoadPrice < 0 ? 'Cannot be negative' : undefined}
          rightBadge={
            value.autoCalcOnRoad ? (
              <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                Auto-summed
              </span>
            ) : (
              <button
                type="button"
                onClick={resyncOnRoad}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Auto-sum
              </button>
            )
          }
          helperText={
            value.autoCalcOnRoad
              ? 'Ex-Showroom + Insurance + Registration (edit directly to override)'
              : 'Manual On-Road Price active (Ex-Showroom/Ins/Reg shown for reference)'
          }
        />

        <NumericInput
          id="insurance-amount"
          label="Insurance Amount"
          prefix="₹"
          value={value.insuranceAmount}
          onChange={(v) => updateField('insuranceAmount', v)}
          error={value.insuranceAmount < 0 ? 'Cannot be negative' : undefined}
        />

        <NumericInput
          id="registration-amount"
          label="Registration Amount (RTO / Road Tax)"
          prefix="₹"
          value={value.registrationAmount}
          onChange={(v) => updateField('registrationAmount', v)}
          error={value.registrationAmount < 0 ? 'Cannot be negative' : undefined}
        />

        <NumericInput
          id="accessories-amount"
          label="Vehicle Accessories"
          prefix="₹"
          value={value.accessoriesAmount}
          onChange={(v) => updateField('accessoriesAmount', v)}
          error={value.accessoriesAmount < 0 ? 'Cannot be negative' : undefined}
        />

        <NumericInput
          id="other-expenses"
          label="Other Expenses (Extended Warranty / Fastag)"
          prefix="₹"
          value={value.otherExpenses}
          onChange={(v) => updateField('otherExpenses', v)}
          error={value.otherExpenses < 0 ? 'Cannot be negative' : undefined}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs dark:bg-slate-800/60">
        <span className="text-slate-600 dark:text-slate-300">
          On-Road ({formatINRSmart(resolvedOnRoadPrice)}) + Accessories & Other (
          {formatINRSmart(Math.max(0, value.accessoriesAmount) + Math.max(0, value.otherExpenses))})
        </span>
        <span className="font-semibold text-slate-900 font-mono-tabular dark:text-white">
          Total: {formatINRSmart(totalVehiclePrice)}
        </span>
      </div>
    </section>
  );
};
