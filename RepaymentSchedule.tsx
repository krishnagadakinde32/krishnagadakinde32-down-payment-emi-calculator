import React, { useMemo, useState } from 'react';
import { Calendar, Download, FileSpreadsheet, Search } from 'lucide-react';
import { LoanCalculationSummary, LoanCalculatorInput } from '../types/loan';
import { formatDateDisplay, formatINRSmart } from '../utils/formatters';

interface RepaymentScheduleProps {
  input: LoanCalculatorInput;
  summary: LoanCalculationSummary;
  onDownloadPdf: () => void;
}

export const RepaymentSchedule: React.FC<RepaymentScheduleProps> = ({
  input,
  summary,
  onDownloadPdf,
}) => {
  const { activeResult } = summary;
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [query, setQuery] = useState('');

  const yearsAvailable = useMemo(() => {
    const count = Math.ceil(activeResult.schedule.length / 12);
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [activeResult.schedule.length]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeResult.schedule.filter((row) => {
      if (selectedYear !== 'all') {
        const yearNum = Number(selectedYear);
        const startEmi = (yearNum - 1) * 12 + 1;
        const endEmi = yearNum * 12;
        if (row.emiNumber < startEmi || row.emiNumber > endEmi) return false;
      }
      if (q) {
        const matchEmi = String(row.emiNumber).includes(q);
        const matchDate =
          row.paymentDate.toLowerCase().includes(q) ||
          formatDateDisplay(row.paymentDate).toLowerCase().includes(q);
        return matchEmi || matchDate;
      }
      return true;
    });
  }, [activeResult.schedule, selectedYear, query]);

  const exportCsv = () => {
    const headers = [
      'EMI Number',
      'Payment Date',
      'Opening Balance',
      'Principal Amount',
      'Interest Amount',
      'EMI Amount',
      'Closing Balance',
      'Applied Rate (%)',
    ];
    const lines = [
      headers.join(','),
      ...activeResult.schedule.map((r) =>
        [
          r.emiNumber,
          r.paymentDate,
          r.openingBalance.toFixed(2),
          r.principalAmount.toFixed(2),
          r.interestAmount.toFixed(2),
          r.emiAmount.toFixed(2),
          r.closingBalance.toFixed(2),
          r.appliedRate.toFixed(2),
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (input.vehicle.vehicleName || 'vehicle-loan')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.download = `${slug}-emi-schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-labelledby="schedule-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 id="schedule-heading" className="text-lg font-bold text-slate-900 dark:text-white">
            EMI Repayment Schedule
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeResult.methodLabel} · {activeResult.schedule.length} installments · Final closing
            balance: {formatINRSmart(activeResult.schedule.at(-1)?.closingBalance ?? 0)}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={activeResult.schedule.length === 0}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={activeResult.schedule.length === 0}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedYear('all')}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedYear === 'all'
                ? 'bg-slate-900 text-white dark:bg-teal-600'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All ({activeResult.schedule.length})
          </button>
          {yearsAvailable.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(String(yr))}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedYear === String(yr)
                  ? 'bg-slate-900 text-white dark:bg-teal-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Year {yr}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by EMI # or month..."
            className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Empty State */}
      {activeResult.schedule.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">
          <Calendar className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            No repayment schedule generated
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ensure Net Loan Principal and Loan Tenure are greater than zero to view monthly EMIs.
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
                <th className="px-3.5 py-3">EMI #</th>
                <th className="px-3.5 py-3">Payment Date</th>
                <th className="px-3.5 py-3 text-right">Opening Balance</th>
                <th className="px-3.5 py-3 text-right">Principal</th>
                <th className="px-3.5 py-3 text-right">Interest</th>
                <th className="px-3.5 py-3 text-right">EMI Amount</th>
                <th className="px-3.5 py-3 text-right">Closing Balance</th>
                <th className="px-3.5 py-3 text-right">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRows.map((row) => (
                <tr
                  key={row.emiNumber}
                  className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                    row.rateChanged ? 'bg-teal-50/60 dark:bg-teal-950/30' : ''
                  }`}
                >
                  <td className="px-3.5 py-2.5 font-semibold text-slate-900 font-mono-tabular dark:text-white">
                    {row.emiNumber}
                    {row.isPartialPeriod ? ' (Partial)' : ''}
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {formatDateDisplay(row.paymentDate)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-700 font-mono-tabular dark:text-slate-300">
                    {formatINRSmart(row.openingBalance)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-medium text-teal-700 font-mono-tabular dark:text-teal-400">
                    {formatINRSmart(row.principalAmount)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-medium text-amber-700 font-mono-tabular dark:text-amber-400">
                    {formatINRSmart(row.interestAmount)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-bold text-slate-900 font-mono-tabular dark:text-white">
                    {formatINRSmart(row.emiAmount)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900 font-mono-tabular dark:text-slate-100">
                    {formatINRSmart(row.closingBalance)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600 font-mono-tabular dark:text-slate-400">
                    {row.appliedRate}%{row.rateChanged ? ' *' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
