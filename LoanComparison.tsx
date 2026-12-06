import React from 'react';
import { ArrowDownRight, ArrowUpRight, Scale } from 'lucide-react';
import { InterestInput, InterestMethod, LoanCalculationSummary } from '../types/loan';
import { formatINRSmart, round2 } from '../utils/formatters';
import { NumericInput } from './NumericInput';

interface LoanComparisonProps {
  interest: InterestInput;
  summary: LoanCalculationSummary;
  onInterestChange: (next: InterestInput) => void;
  onSelectMethod: (method: InterestMethod) => void;
}

export const LoanComparison: React.FC<LoanComparisonProps> = ({
  interest,
  summary,
  onInterestChange,
  onSelectMethod,
}) => {
  const { comparison } = summary;
  const rows = [comparison.flat, comparison.reducing, comparison.floating];
  const maxRepayment = Math.max(1, ...rows.map((r) => r.totalLoanRepayment));

  const cheapest = rows.find((r) => r.method === comparison.cheapestMethod)!;
  const costliest = rows.find((r) => r.method === comparison.costliestMethod)!;

  return (
    <section
      aria-labelledby="comparison-heading"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="comparison-heading" className="text-lg font-bold text-slate-900 dark:text-white">
              Loan Method Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Flat vs Reducing vs Floating on Net Principal {formatINRSmart(summary.netLoanPrincipal)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Rate Inputs for Direct Side-by-Side Comparison */}
      <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3 dark:bg-slate-800/60">
        <NumericInput
          id="cmp-flat-rate"
          label="Flat Rate (p.a.)"
          suffix="%"
          value={interest.flatAnnualRate}
          onChange={(v) => onInterestChange({ ...interest, flatAnnualRate: v })}
        />
        <NumericInput
          id="cmp-reducing-rate"
          label="Reducing Rate (p.a.)"
          suffix="%"
          value={interest.reducingAnnualRate}
          onChange={(v) => onInterestChange({ ...interest, reducingAnnualRate: v })}
        />
        <NumericInput
          id="cmp-floating-rate"
          label="Floating Initial Rate (p.a.)"
          suffix="%"
          value={interest.floatingInitialRate}
          onChange={(v) => onInterestChange({ ...interest, floatingInitialRate: v })}
          helperText={`${interest.rateRevisions.length} revision(s) applied`}
        />
      </div>

      {/* Cost Winner & Costliest Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-900 dark:bg-teal-950/30">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300">
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            Lowest Cost Option
          </div>
          <div className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            {cheapest.methodLabel}
          </div>
          <div className="mt-1 text-xs text-slate-600 font-mono-tabular dark:text-slate-300">
            Total Repayment: {formatINRSmart(cheapest.totalLoanRepayment)}
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            Highest Cost Option
          </div>
          <div className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            {costliest.methodLabel}
          </div>
          <div className="mt-1 text-xs text-slate-600 font-mono-tabular dark:text-slate-300">
            Total Repayment: {formatINRSmart(costliest.totalLoanRepayment)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Interest & Repayment Spread
          </div>
          <div className="mt-1 text-base font-bold text-slate-900 font-mono-tabular dark:text-white">
            {formatINRSmart(comparison.interestSpread)}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Difference between highest & lowest interest
          </div>
        </div>
      </div>

      {/* Visual Bar Comparison */}
      <div className="space-y-3">
        {rows.map((item) => {
          const widthPct = (item.totalLoanRepayment / maxRepayment) * 100;
          const principalPct =
            item.totalLoanRepayment > 0
              ? (summary.netLoanPrincipal / item.totalLoanRepayment) * widthPct
              : 0;
          const intPct = Math.max(0, widthPct - principalPct);
          const diffFromCheapest = round2(item.totalInterest - cheapest.totalInterest);

          return (
            <div
              key={item.method}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.methodLabel}
                  </span>
                  <span className="ml-2 text-xs text-slate-500 font-mono-tabular dark:text-slate-400">
                    ({item.annualRate}% p.a.
                    {item.method === 'flat' && item.effectiveReducingApr > 0
                      ? ` · Effective APR ${item.effectiveReducingApr}%`
                      : ''}
                    )
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-700 font-mono-tabular dark:text-slate-300">
                    {diffFromCheapest === 0
                      ? 'Lowest Total Interest'
                      : `+${formatINRSmart(diffFromCheapest)} more interest`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectMethod(item.method)}
                    className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      interest.method === item.method
                        ? 'bg-teal-700 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {interest.method === item.method ? 'Active' : 'Use This'}
                  </button>
                </div>
              </div>

              <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div style={{ width: `${principalPct}%` }} className="bg-teal-600" />
                <div style={{ width: `${intPct}%` }} className="bg-amber-500" />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Monthly EMI: </span>
                  <strong className="text-slate-900 font-mono-tabular dark:text-white">
                    {formatINRSmart(item.initialEmi)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Total Interest: </span>
                  <strong className="text-amber-700 font-mono-tabular dark:text-amber-400">
                    {formatINRSmart(item.totalInterest)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Loan Repayment: </span>
                  <strong className="text-slate-900 font-mono-tabular dark:text-white">
                    {formatINRSmart(item.totalLoanRepayment)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Customer Total: </span>
                  <strong className="text-slate-900 font-mono-tabular dark:text-white">
                    {formatINRSmart(summary.totalUpfrontPayment + item.totalLoanRepayment)}
                  </strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pairwise Difference Matrix */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3 text-right">Monthly EMI</th>
              <th className="px-4 py-3 text-right">Total Interest</th>
              <th className="px-4 py-3 text-right">Total Repayment</th>
              <th className="px-4 py-3 text-right">Diff vs Lowest</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => {
              const diff = round2(r.totalLoanRepayment - cheapest.totalLoanRepayment);
              return (
                <tr key={r.method}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    {r.methodLabel}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-slate-800 dark:text-slate-200">
                    {formatINRSmart(r.initialEmi)}
                    {r.method === 'floating' && Math.abs(r.finalEmi - r.initialEmi) >= 1
                      ? ` → ${formatINRSmart(r.finalEmi)}`
                      : ''}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-tabular text-amber-700 dark:text-amber-400">
                    {formatINRSmart(r.totalInterest)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold font-mono-tabular text-slate-900 dark:text-white">
                    {formatINRSmart(r.totalLoanRepayment)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold font-mono-tabular text-slate-700 dark:text-slate-300">
                    {diff === 0 ? 'Lowest' : `+${formatINRSmart(diff)}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
