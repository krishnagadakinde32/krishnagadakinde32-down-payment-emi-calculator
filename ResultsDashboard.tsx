import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Calculator,
  ChevronDown,
  ChevronUp,
  FileDown,
  Info,
  Printer,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { LoanCalculationSummary, LoanCalculatorInput } from '../types/loan';
import { formatINRSmart, formatTenureLabel } from '../utils/formatters';

interface ResultsDashboardProps {
  input: LoanCalculatorInput;
  summary: LoanCalculationSummary;
  onCalculateClick: () => void;
  onResetClick: () => void;
  onSaveClick: () => void;
  onShareClick: () => void;
  onPrintClick: () => void;
  onDownloadPdfClick: () => void;
  onViewSchedule: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  input,
  summary,
  onCalculateClick,
  onResetClick,
  onSaveClick,
  onShareClick,
  onPrintClick,
  onDownloadPdfClick,
  onViewSchedule,
}) => {
  const [showAssumptions, setShowAssumptions] = useState(false);
  const { activeResult } = summary;

  // Composition breakdown of Total Cost to Customer
  const totalCost = Math.max(1, summary.totalCostToCustomer);
  const downPct = (summary.downPaymentAmount / totalCost) * 100;
  const chargesPct = (summary.totalFinanceCharges / totalCost) * 100;
  const loanVehiclePct = (summary.remainingVehicleLoan / totalCost) * 100;
  const interestPct = (activeResult.totalInterest / totalCost) * 100;

  // Donut SVG geometry (radius 54, circumference = 2 * pi * 54 ≈ 339.292)
  const r = 54;
  const circ = 2 * Math.PI * r;
  const segPrincipal = (summary.netLoanPrincipal / Math.max(1, activeResult.totalLoanRepayment)) * circ;
  const segInterest = (activeResult.totalInterest / Math.max(1, activeResult.totalLoanRepayment)) * circ;

  const hasFloatingVariation =
    activeResult.method === 'floating' &&
    Math.abs(activeResult.initialEmi - activeResult.finalEmi) >= 1;

  return (
    <div className="space-y-5">
      {/* Validation Issues Banner */}
      {summary.validationIssues.length > 0 && (
        <div
          role="alert"
          className={`rounded-2xl border p-4 text-xs ${
            summary.hasErrors
              ? 'border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200'
              : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <ul className="space-y-1">
              {summary.validationIssues.map((issue, idx) => (
                <li key={`${issue.field}-${idx}`}>
                  <span className="font-semibold">
                    {issue.severity === 'error' ? 'Error: ' : 'Advisory: '}
                  </span>
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Primary Results Dashboard */}
      <section
        aria-labelledby="results-dashboard-heading"
        className="print-only-clean rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="results-dashboard-heading"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Loan Results Dashboard
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {input.vehicle.vehicleName.trim() || 'Vehicle Estimate'} · {activeResult.methodLabel} ·{' '}
              {activeResult.annualRate}% p.a.
            </p>
          </div>
          <button
            type="button"
            onClick={onCalculateClick}
            className="no-print inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 whitespace-nowrap shrink-0"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Calculate EMI
          </button>
        </div>

        {/* Hero Monthly EMI + Donut Visual */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
          <div className="sm:col-span-7 space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {hasFloatingVariation ? 'Initial Monthly EMI' : 'Monthly EMI'}
            </div>
            <div className="text-3xl font-extrabold tracking-tight text-teal-700 font-mono-tabular sm:text-4xl dark:text-teal-400">
              {formatINRSmart(activeResult.initialEmi)}
            </div>
            {hasFloatingVariation && (
              <div className="text-xs font-medium text-slate-600 font-mono-tabular dark:text-slate-300">
                Final EMI after revision: {formatINRSmart(activeResult.finalEmi)} · Avg:{' '}
                {formatINRSmart(activeResult.averageEmi)}
              </div>
            )}
            <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
              Tenure: {formatTenureLabel(input.tenure.years, input.tenure.months, input.tenure.days)}{' '}
              ({summary.totalInstallments} installments)
            </div>
          </div>

          <div className="sm:col-span-5 flex items-center justify-center sm:justify-end">
            <div className="relative flex items-center justify-center">
              <svg width="136" height="136" viewBox="0 0 136 136" aria-label="Loan repayment split">
                <circle
                  cx="68"
                  cy="68"
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="14"
                  className="text-slate-100 dark:text-slate-800"
                />
                {activeResult.totalLoanRepayment > 0 && (
                  <>
                    <circle
                      cx="68"
                      cy="68"
                      r={r}
                      fill="none"
                      stroke="#0f766e"
                      strokeWidth="14"
                      strokeDasharray={`${segPrincipal} ${circ}`}
                      transform="rotate(-90 68 68)"
                    />
                    <circle
                      cx="68"
                      cy="68"
                      r={r}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="14"
                      strokeDasharray={`${segInterest} ${circ}`}
                      strokeDashoffset={-segPrincipal}
                      transform="rotate(-90 68 68)"
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Interest Share
                </span>
                <span className="text-sm font-bold text-slate-900 font-mono-tabular dark:text-white">
                  {activeResult.totalLoanRepayment > 0
                    ? `${Math.round(
                        (activeResult.totalInterest / activeResult.totalLoanRepayment) * 100
                      )}%`
                    : '0%'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Core Dashboard Metric Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Total Loan Amount
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900 font-mono-tabular sm:text-base dark:text-white">
              {formatINRSmart(summary.netLoanPrincipal)}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Total Interest
            </div>
            <div className="mt-1 text-sm font-bold text-amber-700 font-mono-tabular sm:text-base dark:text-amber-400">
              {formatINRSmart(activeResult.totalInterest)}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Total Charges
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900 font-mono-tabular sm:text-base dark:text-white">
              {formatINRSmart(summary.totalFinanceCharges)}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Down Payment
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900 font-mono-tabular sm:text-base dark:text-white">
              {formatINRSmart(summary.downPaymentAmount)}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Total Loan Repayment
            </div>
            <div className="mt-1 text-sm font-bold text-slate-900 font-mono-tabular sm:text-base dark:text-white">
              {formatINRSmart(activeResult.totalLoanRepayment)}
            </div>
          </div>

          <div className="rounded-xl bg-teal-50 p-3.5 dark:bg-teal-950/50">
            <div className="text-[11px] font-medium text-teal-800 dark:text-teal-300">
              Total Customer Payment
            </div>
            <div className="mt-1 text-sm font-bold text-teal-900 font-mono-tabular sm:text-base dark:text-teal-200">
              {formatINRSmart(summary.totalCostToCustomer)}
            </div>
          </div>
        </div>

        {/* Visual Composition Bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Total Outflow Composition</span>
            <span className="font-semibold text-slate-900 font-mono-tabular dark:text-white">
              {formatINRSmart(summary.totalCostToCustomer)}
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              style={{ width: `${downPct}%` }}
              className="bg-sky-600 transition-all"
              title={`Down Payment: ${formatINRSmart(summary.downPaymentAmount)}`}
            />
            <div
              style={{ width: `${loanVehiclePct}%` }}
              className="bg-teal-600 transition-all"
              title={`Vehicle Loan Principal: ${formatINRSmart(summary.remainingVehicleLoan)}`}
            />
            <div
              style={{ width: `${chargesPct}%` }}
              className="bg-slate-500 transition-all"
              title={`Finance Charges: ${formatINRSmart(summary.totalFinanceCharges)}`}
            />
            <div
              style={{ width: `${interestPct}%` }}
              className="bg-amber-500 transition-all"
              title={`Total Interest: ${formatINRSmart(activeResult.totalInterest)}`}
            />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-sky-600" aria-hidden="true" />
              Down Payment
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" aria-hidden="true" />
              Vehicle Principal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-500" aria-hidden="true" />
              Charges
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" aria-hidden="true" />
              Interest
            </span>
          </div>
        </div>

        {/* Complete 10-Point Summary Ledger */}
        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Complete Cost & Finance Statement
          </h3>
          <dl className="mt-2.5 divide-y divide-slate-100 text-xs dark:divide-slate-800">
            {[
              ['Total Vehicle Price', formatINRSmart(summary.totalVehiclePrice)],
              [
                `Total Down Payment (${summary.downPaymentPercent}%)`,
                formatINRSmart(summary.downPaymentAmount),
              ],
              ['Remaining Vehicle Loan', formatINRSmart(summary.remainingVehicleLoan)],
              [
                'Financed Charges Added to Loan',
                formatINRSmart(summary.financedChargesTotal),
              ],
              ['Net Loan Principal', formatINRSmart(summary.netLoanPrincipal)],
              [
                'Total Finance Charges (Upfront + Loan)',
                formatINRSmart(summary.totalFinanceCharges),
              ],
              ['Annual Interest Rate', `${activeResult.annualRate}% p.a.`],
              ['Monthly EMI', formatINRSmart(activeResult.initialEmi)],
              ['Total Interest Payable', formatINRSmart(activeResult.totalInterest)],
              ['Total Loan Repayment', formatINRSmart(activeResult.totalLoanRepayment)],
              [
                'Total Upfront Payment (Down Payment + Upfront Fees)',
                formatINRSmart(summary.totalUpfrontPayment),
              ],
              ['Total Cost to Customer', formatINRSmart(summary.totalCostToCustomer)],
            ].map(([label, val], idx, arr) => (
              <div
                key={label}
                className={`flex items-center justify-between gap-4 py-2 ${
                  idx === arr.length - 1 ? 'font-bold text-slate-900 dark:text-white' : ''
                }`}
              >
                <dt className="text-slate-600 dark:text-slate-400">{label}</dt>
                <dd className="text-right font-semibold text-slate-900 font-mono-tabular dark:text-slate-100">
                  {val}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Action Buttons Bar */}
        <div className="no-print mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onSaveClick}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <BookmarkPlus className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            Save
          </button>

          <button
            type="button"
            onClick={onDownloadPdfClick}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-teal-700 dark:hover:bg-teal-600 whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </button>

          <button
            type="button"
            onClick={onPrintClick}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>

          <button
            type="button"
            onClick={onShareClick}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            Share
          </button>

          <button
            type="button"
            onClick={onViewSchedule}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-900/50 whitespace-nowrap"
          >
            EMI Schedule
          </button>

          <button
            type="button"
            onClick={onResetClick}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        {/* Calculation Assumptions Toggle */}
        <div className="no-print mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowAssumptions((s) => !s)}
            className="flex w-full min-h-[40px] items-center justify-between text-xs font-semibold text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400"
          >
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              Calculation Formulas & Assumptions
            </span>
            {showAssumptions ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {showAssumptions && (
            <div className="mt-2.5 space-y-2 rounded-xl bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
              <p>
                <strong>Vehicle Total & Zero Double Counting:</strong> Total Vehicle Price equals
                On-Road Price + Accessories + Other Expenses. Each of the 9 finance charges is
                strictly assigned either to Paid Upfront (added to Initial Customer Payment) or Added
                to Loan (added to Net Loan Principal), never both.
              </p>
              <p>
                <strong>Reducing Balance Formula:</strong> EMI = [P × r × (1+r)^n] / [(1+r)^n − 1],
                where r = Annual Rate / 12 / 100 and n = total months (days converted at 30
                days/month). The final installment adjusts exact paise so closing balance equals ₹0.
              </p>
              <p>
                <strong>Flat Rate Formula:</strong> Total Interest = P × (Flat Rate / 100) × (n /
                12); EMI = (P + Total Interest) / n. Flat and reducing rates are never treated as
                equivalent—effective reducing APR is shown separately.
              </p>
              <p>
                <strong>Floating Rate Revisions:</strong> When a revision date is reached, the new
                annual rate applies directly to the remaining outstanding principal balance—either
                recomputing the future EMI over remaining months or keeping EMI constant and
                adjusting the remaining tenure.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
