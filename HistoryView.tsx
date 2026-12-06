import React from 'react';
import { BookmarkPlus, Clock, FolderOpen, Trash2 } from 'lucide-react';
import { SavedCalculation } from '../types/loan';
import { formatDateDisplay, formatINRSmart } from '../utils/formatters';

interface HistoryViewProps {
  items: SavedCalculation[];
  onLoad: (item: SavedCalculation) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onSaveCurrent: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  items,
  onLoad,
  onDelete,
  onClearAll,
  onSaveCurrent,
}) => {
  return (
    <section
      aria-labelledby="history-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="history-heading" className="text-lg font-bold text-slate-900 dark:text-white">
              Saved Calculation History
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stored locally on your device · {items.length}{' '}
              {items.length === 1 ? 'saved quote' : 'saved quotes'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            Save Current
          </button>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40 whitespace-nowrap shrink-0"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">
          <Clock className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
            No saved calculations yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Save vehicle quotes for customers to reload, compare, or export anytime—even offline.
          </p>
          <button
            type="button"
            onClick={onSaveCurrent}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            Save Current Calculation
          </button>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <span className="truncate">{item.snapshot.vehicleName || 'Untitled Vehicle'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>{formatDateDisplay(item.savedAt.slice(0, 10))}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{item.snapshot.method} rate</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{item.snapshot.annualRate}% p.a.</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{item.snapshot.totalTenureMonthsExact} mos</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs">
                  <span>
                    <span className="text-slate-500 dark:text-slate-400">EMI: </span>
                    <strong className="text-teal-700 font-mono-tabular dark:text-teal-400">
                      {formatINRSmart(item.snapshot.monthlyEmi)}
                    </strong>
                  </span>
                  <span>
                    <span className="text-slate-500 dark:text-slate-400">Loan: </span>
                    <strong className="text-slate-900 font-mono-tabular dark:text-white">
                      {formatINRSmart(item.snapshot.netLoanPrincipal)}
                    </strong>
                  </span>
                  <span>
                    <span className="text-slate-500 dark:text-slate-400">Down Payment: </span>
                    <strong className="text-slate-900 font-mono-tabular dark:text-white">
                      {formatINRSmart(item.snapshot.downPaymentAmount)}
                    </strong>
                  </span>
                  <span>
                    <span className="text-slate-500 dark:text-slate-400">Total Cost: </span>
                    <strong className="text-slate-900 font-mono-tabular dark:text-white">
                      {formatINRSmart(item.snapshot.totalCostToCustomer)}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onLoad(item)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-teal-700 dark:hover:bg-teal-600 whitespace-nowrap"
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Load
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Delete ${item.snapshot.vehicleName || 'saved calculation'}`}
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-red-300 hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
