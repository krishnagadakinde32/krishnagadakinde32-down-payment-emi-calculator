import React from 'react';
import { CalendarClock, Percent, Plus, Trash2 } from 'lucide-react';
import {
  FloatingAdjustmentMode,
  InterestInput,
  InterestMethod,
  MethodCalculationResult,
  RateRevision,
  TenureInput,
} from '../types/loan';
import { formatDateDisplay, formatINRSmart, formatTenureLabel } from '../utils/formatters';
import { NumericInput } from './NumericInput';

interface InterestTenureSectionProps {
  tenure: TenureInput;
  interest: InterestInput;
  totalTenureMonthsExact: number;
  totalInstallments: number;
  activeResult: MethodCalculationResult;
  onTenureChange: (next: TenureInput) => void;
  onInterestChange: (next: InterestInput) => void;
}

export const InterestTenureSection: React.FC<InterestTenureSectionProps> = ({
  tenure,
  interest,
  totalTenureMonthsExact,
  totalInstallments,
  activeResult,
  onTenureChange,
  onInterestChange,
}) => {
  const updateTenure = <K extends keyof TenureInput>(key: K, val: TenureInput[K]) => {
    onTenureChange({ ...tenure, [key]: val });
  };

  const setMethod = (method: InterestMethod) => {
    onInterestChange({ ...interest, method });
  };

  const addRevision = () => {
    const lastDate =
      interest.rateRevisions.length > 0
        ? interest.rateRevisions[interest.rateRevisions.length - 1].effectiveDate
        : tenure.startDate;
    const parts = lastDate.split('-').map(Number);
    const dt =
      parts.length === 3 && !parts.some(isNaN)
        ? new Date(parts[0] + 1, parts[1] - 1, parts[2])
        : new Date();
    const nextIso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;

    const newRev: RateRevision = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      effectiveDate: nextIso,
      newRate: Math.max(0, Number((interest.floatingInitialRate - 0.5).toFixed(2))),
    };
    onInterestChange({
      ...interest,
      rateRevisions: [...interest.rateRevisions, newRev],
    });
  };

  const updateRevision = (id: string, patch: Partial<RateRevision>) => {
    onInterestChange({
      ...interest,
      rateRevisions: interest.rateRevisions.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const removeRevision = (id: string) => {
    onInterestChange({
      ...interest,
      rateRevisions: interest.rateRevisions.filter((r) => r.id !== id),
    });
  };

  const tenureZero = tenure.years * 12 + tenure.months + tenure.days / 30 <= 0;

  return (
    <div className="space-y-5">
      {/* Section 04: Loan Tenure Calculator */}
      <section
        aria-labelledby="tenure-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="tenure-heading" className="text-base font-bold text-slate-900 dark:text-white">
                04. Loan Tenure Calculator
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Years, months & days · Automatically converts to exact EMI duration
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Duration</div>
            <div className="text-base font-bold text-slate-900 font-mono-tabular dark:text-white">
              {totalTenureMonthsExact} Months
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <NumericInput
            id="tenure-years"
            label="Years"
            integer
            value={tenure.years}
            onChange={(v) => updateTenure('years', v)}
            suffix="Yrs"
            error={tenure.years < 0 ? 'Invalid' : undefined}
          />
          <NumericInput
            id="tenure-months"
            label="Months"
            integer
            value={tenure.months}
            onChange={(v) => updateTenure('months', v)}
            suffix="Mos"
            error={tenure.months < 0 ? 'Invalid' : undefined}
          />
          <NumericInput
            id="tenure-days"
            label="Days"
            integer
            value={tenure.days}
            onChange={(v) => updateTenure('days', v)}
            suffix="Days"
            error={tenure.days < 0 ? 'Invalid' : undefined}
          />
          <div className="space-y-1.5">
            <label
              htmlFor="loan-start-date"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Loan Start Date
            </label>
            <input
              id="loan-start-date"
              type="date"
              value={tenure.startDate}
              onChange={(e) => updateTenure('startDate', e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>
        </div>

        {tenureZero && (
          <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
            Loan tenure must be at least 1 month or 1 day to compute EMI.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs dark:bg-slate-800/60">
          <span className="text-slate-600 dark:text-slate-300">
            Duration: {formatTenureLabel(tenure.years, tenure.months, tenure.days)} ·{' '}
            {totalInstallments} scheduled {totalInstallments === 1 ? 'installment' : 'installments'}
          </span>
          <span className="font-medium text-slate-700 dark:text-slate-300">
            Starts {formatDateDisplay(tenure.startDate)}
          </span>
        </div>
      </section>

      {/* Section 05: Interest Rate Calculator */}
      <section
        aria-labelledby="interest-rate-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
              <Percent className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="interest-rate-heading"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                05. Interest Rate Method
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose Reducing Balance, Flat Rate, or Floating Rate with revisions
              </p>
            </div>
          </div>
        </div>

        {/* Method Selector Tabs */}
        <div
          role="tablist"
          aria-label="Interest calculation method"
          className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800"
        >
          {(
            [
              { id: 'reducing', label: 'Reducing' },
              { id: 'flat', label: 'Flat Rate' },
              { id: 'floating', label: 'Floating' },
            ] as { id: InterestMethod; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={interest.method === tab.id}
              onClick={() => setMethod(tab.id)}
              className={`min-h-[42px] rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                interest.method === tab.id
                  ? 'bg-white text-teal-800 shadow-xs dark:bg-slate-700 dark:text-teal-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Method Controls */}
        <div className="mt-5 space-y-4">
          {interest.method === 'reducing' && (
            <div className="space-y-3">
              <NumericInput
                id="reducing-annual-rate"
                label="Annual Reducing Interest Rate (p.a.)"
                suffix="% p.a."
                value={interest.reducingAnnualRate}
                onChange={(v) => onInterestChange({ ...interest, reducingAnnualRate: v })}
                helperText="Interest is calculated monthly on the outstanding principal balance."
              />
            </div>
          )}

          {interest.method === 'flat' && (
            <div className="space-y-3">
              <NumericInput
                id="flat-annual-rate"
                label="Annual Flat Interest Rate (p.a.)"
                suffix="% p.a."
                value={interest.flatAnnualRate}
                onChange={(v) => onInterestChange({ ...interest, flatAnnualRate: v })}
                helperText="Interest is charged on the full initial principal throughout the tenure."
              />
              {activeResult.effectiveReducingApr > 0 && (
                <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  Flat {interest.flatAnnualRate}% p.a. equals an effective reducing APR of{' '}
                  <strong className="font-mono-tabular">
                    {activeResult.effectiveReducingApr}% p.a.
                  </strong>
                </div>
              )}
            </div>
          )}

          {interest.method === 'floating' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <NumericInput
                  id="floating-initial-rate"
                  label="Initial Floating Interest Rate (p.a.)"
                  suffix="% p.a."
                  value={interest.floatingInitialRate}
                  onChange={(v) => onInterestChange({ ...interest, floatingInitialRate: v })}
                />

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    When Rate Changes
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        { id: 'recalculate_emi', label: 'Revise EMI' },
                        { id: 'adjust_tenure', label: 'Revise Tenure' },
                      ] as { id: FloatingAdjustmentMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onInterestChange({ ...interest, floatingAdjustmentMode: opt.id })
                        }
                        className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          interest.floatingAdjustmentMode === opt.id
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rate Revision List */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Scheduled Rate Revisions
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Add one or more rate revision dates during the loan period
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addRevision}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Revision
                  </button>
                </div>

                {interest.rateRevisions.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    No rate revisions added. Loan will run at {interest.floatingInitialRate}% p.a.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {interest.rateRevisions.map((rev, idx) => (
                      <div
                        key={rev.id}
                        className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-end dark:border-slate-700 dark:bg-slate-800/50"
                      >
                        <div className="flex-1 space-y-1">
                          <label
                            htmlFor={`rev-date-${rev.id}`}
                            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                          >
                            Revision #{idx + 1} Date
                          </label>
                          <input
                            id={`rev-date-${rev.id}`}
                            type="date"
                            value={rev.effectiveDate}
                            onChange={(e) =>
                              updateRevision(rev.id, { effectiveDate: e.target.value })
                            }
                            className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                        </div>

                        <div className="w-full sm:w-40">
                          <NumericInput
                            id={`rev-rate-${rev.id}`}
                            label="New Rate (p.a.)"
                            suffix="%"
                            value={rev.newRate}
                            onChange={(v) => updateRevision(rev.id, { newRate: v })}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => removeRevision(rev.id)}
                          aria-label={`Remove rate revision ${idx + 1}`}
                          className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Effect of Interest Rate Changes */}
                {activeResult.revisionImpacts.length > 0 && (
                  <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs dark:border-teal-900 dark:bg-teal-950/30">
                    <div className="font-bold text-teal-900 dark:text-teal-200">
                      Effect of Rate Revisions
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <span className="text-slate-600 dark:text-slate-400">Interest Impact: </span>
                        <span className="font-bold text-slate-900 font-mono-tabular dark:text-white">
                          {activeResult.totalInterest - activeResult.baselineInterest <= 0
                            ? `Saves ${formatINRSmart(
                                Math.abs(activeResult.totalInterest - activeResult.baselineInterest)
                              )}`
                            : `Adds ${formatINRSmart(
                                activeResult.totalInterest - activeResult.baselineInterest
                              )}`}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-600 dark:text-slate-400">
                          {interest.floatingAdjustmentMode === 'recalculate_emi'
                            ? 'EMI Shift: '
                            : 'Tenure Shift: '}
                        </span>
                        <span className="font-bold text-slate-900 font-mono-tabular dark:text-white">
                          {interest.floatingAdjustmentMode === 'recalculate_emi'
                            ? `${formatINRSmart(activeResult.initialEmi)} → ${formatINRSmart(
                                activeResult.finalEmi
                              )}`
                            : `${activeResult.baselineMonths} mos → ${activeResult.actualMonths} mos`}
                        </span>
                      </div>
                    </div>
                    <ul className="mt-2 space-y-1 border-t border-teal-200/70 pt-2 text-[11px] text-slate-700 dark:border-teal-800/70 dark:text-slate-300">
                      {activeResult.revisionImpacts.map((imp) => (
                        <li key={imp.id} className="font-mono-tabular">
                          EMI #{imp.appliedAtEmi} ({formatDateDisplay(imp.effectiveDate)}):{' '}
                          {imp.oldRate}% → {imp.newRate}% on balance{' '}
                          {formatINRSmart(imp.balanceAtRevision)}
                          {interest.floatingAdjustmentMode === 'recalculate_emi'
                            ? ` (EMI ${formatINRSmart(imp.previousEmi)} → ${formatINRSmart(
                                imp.revisedEmi
                              )})`
                            : ''}
                        </li>
                      ))}
                    </ul>
                    {activeResult.negativeAmortizationWarning && (
                      <p className="mt-2 font-medium text-amber-700 dark:text-amber-300">
                        Note: A sharp rate increase caused monthly interest to meet or exceed the
                        original EMI; minimum EMI floor was applied to ensure loan payoff.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
