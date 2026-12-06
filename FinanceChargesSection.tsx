import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Receipt } from 'lucide-react';
import {
  AdditionalChargeItem,
  ChargeAmountMode,
  ChargeKey,
  ChargeTreatment,
  ComputedChargeItem,
} from '../types/loan';
import { formatINRSmart } from '../utils/formatters';
import { NumericInput } from './NumericInput';

interface FinanceChargesSectionProps {
  charges: AdditionalChargeItem[];
  computedCharges: ComputedChargeItem[];
  upfrontChargesTotal: number;
  financedChargesTotal: number;
  totalFinanceCharges: number;
  remainingVehicleLoan: number;
  onChange: (next: AdditionalChargeItem[]) => void;
}

export const FinanceChargesSection: React.FC<FinanceChargesSectionProps> = ({
  charges,
  computedCharges,
  upfrontChargesTotal,
  financedChargesTotal,
  totalFinanceCharges,
  remainingVehicleLoan,
  onChange,
}) => {
  const [showZeroCharges, setShowZeroCharges] = useState(true);

  const updateCharge = (
    key: ChargeKey,
    patch: Partial<Pick<AdditionalChargeItem, 'mode' | 'value' | 'treatment'>>
  ) => {
    onChange(
      charges.map((c) => {
        if (c.key !== key) return c;
        return { ...c, ...patch };
      })
    );
  };

  const setAllTreatment = (treatment: ChargeTreatment) => {
    onChange(charges.map((c) => ({ ...c, treatment })));
  };

  const visibleItems = showZeroCharges
    ? computedCharges
    : computedCharges.filter((c) => c.value > 0);

  return (
    <section
      aria-labelledby="finance-charges-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="finance-charges-heading"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              03. Additional Finance Charges
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All 9 loan fees · % is based on Vehicle Loan ({formatINRSmart(remainingVehicleLoan)}) · No double counting
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Finance Charges</div>
          <div className="text-lg font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatINRSmart(totalFinanceCharges)}
          </div>
        </div>
      </div>

      {/* Quick bulk controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAllTreatment('upfront')}
            className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            Mark All Upfront
          </button>
          <button
            type="button"
            onClick={() => setAllTreatment('add_to_loan')}
            className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            Add All to Loan
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowZeroCharges((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
        >
          {showZeroCharges ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              Hide zero-value fees
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              Show all 9 fees
            </>
          )}
        </button>
      </div>

      {/* Charge rows */}
      <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
        {visibleItems.map((item, idx) => (
          <div
            key={item.key}
            className="py-3.5 first:pt-1 last:pb-1"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {idx + 1}. {item.label}
                  </span>
                  <span className="text-xs font-bold text-slate-900 font-mono-tabular dark:text-white">
                    {formatINRSmart(item.resolvedAmount)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                  {/* Mode toggle: ₹ vs % */}
                  <div className="flex rounded-xl bg-slate-100 p-1 sm:col-span-3 dark:bg-slate-800">
                    {(['fixed', 'percent'] as ChargeAmountMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateCharge(item.key, { mode })}
                        className={`flex-1 min-h-[36px] rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          item.mode === mode
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {mode === 'fixed' ? '₹ Fixed' : '% Rate'}
                      </button>
                    ))}
                  </div>

                  {/* Amount / Percent input */}
                  <div className="sm:col-span-4">
                    <NumericInput
                      id={`charge-${item.key}`}
                      label=""
                      prefix={item.mode === 'fixed' ? '₹' : undefined}
                      suffix={item.mode === 'percent' ? '%' : undefined}
                      value={item.value}
                      onChange={(val) => updateCharge(item.key, { value: val })}
                      error={item.value < 0 ? 'Cannot be negative' : undefined}
                    />
                  </div>

                  {/* Treatment toggle: Paid Upfront vs Add to Loan */}
                  <div className="flex rounded-xl bg-slate-100 p-1 sm:col-span-5 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => updateCharge(item.key, { treatment: 'upfront' })}
                      className={`flex-1 min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        item.treatment === 'upfront'
                          ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-700 dark:text-teal-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      Paid Upfront
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCharge(item.key, { treatment: 'add_to_loan' })}
                      className={`flex-1 min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                        item.treatment === 'add_to_loan'
                          ? 'bg-white text-amber-800 shadow-xs dark:bg-slate-700 dark:text-amber-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      Add to Loan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Footer */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-slate-800">
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">Paid Upfront (Initial Cash)</div>
          <div className="mt-0.5 text-sm font-bold text-teal-700 font-mono-tabular dark:text-teal-400">
            {formatINRSmart(upfrontChargesTotal)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">Added to Loan Principal</div>
          <div className="mt-0.5 text-sm font-bold text-amber-700 font-mono-tabular dark:text-amber-400">
            {formatINRSmart(financedChargesTotal)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Additional Charges</div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatINRSmart(totalFinanceCharges)}
          </div>
        </div>
      </div>
    </section>
  );
};
