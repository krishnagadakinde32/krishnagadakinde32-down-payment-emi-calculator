import React from 'react';
import { Wallet } from 'lucide-react';
import { DownPaymentInput } from '../types/loan';
import { formatINRSmart, round2 } from '../utils/formatters';
import { NumericInput } from './NumericInput';

interface DownPaymentSectionProps {
  value: DownPaymentInput;
  totalVehiclePrice: number;
  computedAmount: number;
  computedPercent: number;
  remainingVehicleLoan: number;
  upfrontChargesTotal: number;
  totalUpfrontPayment: number;
  onChange: (next: DownPaymentInput) => void;
}

const PRESET_PERCENTS = [10, 15, 20, 25, 30, 40];

export const DownPaymentSection: React.FC<DownPaymentSectionProps> = ({
  value,
  totalVehiclePrice,
  computedAmount,
  computedPercent,
  remainingVehicleLoan,
  upfrontChargesTotal,
  totalUpfrontPayment,
  onChange,
}) => {
  const handleAmountChange = (newAmount: number) => {
    const safeAmount = Math.max(0, newAmount);
    const pct = totalVehiclePrice > 0 ? round2((safeAmount / totalVehiclePrice) * 100) : 0;
    onChange({
      amount: safeAmount,
      percent: pct,
      anchor: 'amount',
    });
  };

  const handlePercentChange = (newPercent: number) => {
    const safePct = Math.max(0, newPercent);
    const amt = round2((totalVehiclePrice * Math.min(100, safePct)) / 100);
    onChange({
      amount: amt,
      percent: safePct,
      anchor: 'percent',
    });
  };

  return (
    <section
      aria-labelledby="down-payment-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="down-payment-heading"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              02. Down Payment Calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter amount or percentage — the other updates automatically
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-500 dark:text-slate-400">Remaining Vehicle Loan</div>
          <div className="text-lg font-bold text-teal-700 font-mono-tabular dark:text-teal-400">
            {formatINRSmart(remainingVehicleLoan)}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumericInput
          id="down-payment-amount"
          label="Down Payment Amount"
          prefix="₹"
          value={value.anchor === 'amount' ? value.amount : computedAmount}
          onChange={handleAmountChange}
          error={
            value.amount < 0
              ? 'Cannot be negative'
              : value.amount > totalVehiclePrice && totalVehiclePrice > 0
                ? 'Exceeds total vehicle price (loan capped at ₹0)'
                : undefined
          }
          rightBadge={
            value.anchor === 'amount' ? (
              <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                Locked input
              </span>
            ) : undefined
          }
        />

        <NumericInput
          id="down-payment-percent"
          label="Down Payment Percentage"
          suffix="%"
          value={value.anchor === 'percent' ? value.percent : computedPercent}
          onChange={handlePercentChange}
          max={100}
          error={
            value.percent < 0
              ? 'Cannot be negative'
              : value.percent > 100
                ? 'Cannot exceed 100%'
                : undefined
          }
          rightBadge={
            value.anchor === 'percent' ? (
              <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
                Locked input
              </span>
            ) : undefined
          }
        />
      </div>

      {/* Slider & Presets */}
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <input
            type="range"
            aria-label="Down payment percentage slider"
            min={0}
            max={90}
            step={1}
            value={Math.min(90, Math.round(computedPercent))}
            onChange={(e) => handlePercentChange(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-teal-700 dark:bg-slate-700 dark:accent-teal-400"
          />
          <span className="w-14 text-right text-xs font-semibold text-slate-700 font-mono-tabular dark:text-slate-300">
            {computedPercent}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_PERCENTS.map((pct) => {
            const active = Math.abs(computedPercent - pct) < 0.1;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => handlePercentChange(pct)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>
      </div>

      {/* Initial payment breakdown */}
      <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-slate-800">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Down Payment</div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatINRSmart(computedAmount)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Upfront Finance Charges</div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatINRSmart(upfrontChargesTotal)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Customer&apos;s Total Initial Payment
          </div>
          <div className="mt-0.5 text-sm font-bold text-teal-700 font-mono-tabular dark:text-teal-400">
            {formatINRSmart(totalUpfrontPayment)}
          </div>
        </div>
      </div>
    </section>
  );
};
