import React, { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calculator,
  CalendarDays,
  Clock,
  Moon,
  PieChart,
  Printer,
  RotateCcw,
  Scale,
  Share2,
  Sun,
} from 'lucide-react';
import { DownPaymentSection } from './components/DownPaymentSection';
import { FinanceChargesSection } from './components/FinanceChargesSection';
import { AppSection, Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { InterestTenureSection } from './components/InterestTenureSection';
import { LoanComparison } from './components/LoanComparison';
import { OfflineBanner } from './components/OfflineBanner';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RepaymentSchedule } from './components/RepaymentSchedule';
import { ResultsDashboard } from './components/ResultsDashboard';
import { VehiclePriceSection } from './components/VehiclePriceSection';
import { InterestMethod, LoanCalculatorInput, SavedCalculation } from './types/loan';
import { formatINRSmart, formatTenureLabel } from './utils/formatters';
import { calculateLoanSummary, createDefaultInput } from './utils/loanEngine';
import { downloadLoanSchedulePDF } from './utils/pdfExport';

const HISTORY_STORAGE_KEY = 'dpec_saved_calculations_v1';
const DRAFT_STORAGE_KEY = 'dpec_current_draft_v1';
const THEME_STORAGE_KEY = 'dpec_theme_v1';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [input, setInput] = useState<LoanCalculatorInput>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LoanCalculatorInput;
        if (parsed && parsed.vehicle && parsed.downPayment && Array.isArray(parsed.charges)) {
          return parsed;
        }
      }
    } catch {
      // Ignore corrupt draft
    }
    return createDefaultInput();
  });

  const [history, setHistory] = useState<SavedCalculation[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedCalculation[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore corrupt history
    }
    return [];
  });

  const [activeSection, setActiveSection] = useState<AppSection>('calculator');
  const [toast, setToast] = useState<string | null>(null);

  // Sync dark mode class on <html> and Android status bar theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', darkMode ? '#0f172a' : '#0f766e');
    }
  }, [darkMode]);

  // Persist current working draft locally
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(input));
    } catch {
      // ignore
    }
  }, [input]);

  // Persist history
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const summary = useMemo(() => calculateLoanSummary(input), [input]);

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCalculateClick = () => {
    if (summary.hasErrors) {
      showToast('Please fix the highlighted input errors first.');
      return;
    }
    if (window.innerWidth < 1024) {
      setActiveSection('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById('results-dashboard-heading');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    showToast(
      `EMI calculated: ${formatINRSmart(summary.activeResult.initialEmi)} / month`
    );
  };

  const handleReset = () => {
    const fresh = createDefaultInput();
    setInput(fresh);
    showToast('Calculator reset to default values.');
  };

  const handleSaveCalculation = () => {
    const vehicleLabel = input.vehicle.vehicleName.trim() || 'Vehicle Loan Estimate';
    const entry: SavedCalculation = {
      id: `calc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      input: JSON.parse(JSON.stringify(input)) as LoanCalculatorInput,
      snapshot: {
        vehicleName: vehicleLabel,
        totalVehiclePrice: summary.totalVehiclePrice,
        downPaymentAmount: summary.downPaymentAmount,
        netLoanPrincipal: summary.netLoanPrincipal,
        monthlyEmi: summary.activeResult.initialEmi,
        totalInterest: summary.activeResult.totalInterest,
        totalCostToCustomer: summary.totalCostToCustomer,
        method: summary.activeResult.method,
        annualRate: summary.activeResult.annualRate,
        totalTenureMonthsExact: summary.totalTenureMonthsExact,
      },
    };
    setHistory((prev) => [entry, ...prev].slice(0, 50));
    showToast(`Saved "${vehicleLabel}" to Calculation History.`);
  };

  const handleLoadCalculation = (item: SavedCalculation) => {
    setInput(JSON.parse(JSON.stringify(item.input)) as LoanCalculatorInput);
    setActiveSection('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Loaded "${item.snapshot.vehicleName}".`);
  };

  const handleDeleteCalculation = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Removed calculation from history.');
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Cleared all saved calculations.');
  };

  const handleShare = async () => {
    const name = input.vehicle.vehicleName.trim() || 'Vehicle Loan Quote';
    const shareText = [
      `Down Payment EMI Calculator — ${name}`,
      `Total Vehicle Price: ${formatINRSmart(summary.totalVehiclePrice)}`,
      `Down Payment (${summary.downPaymentPercent}%): ${formatINRSmart(summary.downPaymentAmount)}`,
      `Net Loan Principal: ${formatINRSmart(summary.netLoanPrincipal)}`,
      `Interest Method: ${summary.activeResult.methodLabel} (${summary.activeResult.annualRate}% p.a.)`,
      `Tenure: ${formatTenureLabel(input.tenure.years, input.tenure.months, input.tenure.days)}`,
      `Monthly EMI: ${formatINRSmart(summary.activeResult.initialEmi)}`,
      `Total Interest: ${formatINRSmart(summary.activeResult.totalInterest)}`,
      `Total Upfront Payment: ${formatINRSmart(summary.totalUpfrontPayment)}`,
      `Total Cost to Customer: ${formatINRSmart(summary.totalCostToCustomer)}`,
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: `EMI Quote — ${name}`,
          text: shareText,
        });
        showToast('Loan quote shared.');
        return;
      } catch {
        // User cancelled or share unsupported in iframe -> fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Loan quote summary copied to clipboard.');
    } catch {
      showToast('Unable to copy automatically — use Download PDF or Print.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    downloadLoanSchedulePDF(input, summary);
    showToast('EMI schedule PDF downloaded.');
  };

  const handleSelectMethodFromCompare = (method: InterestMethod) => {
    setInput((prev) => ({
      ...prev,
      interest: { ...prev.interest, method },
    }));
    setActiveSection('calculator');
    showToast(`Switched active method to ${method.toUpperCase()} rate.`);
  };

  const mobileTabs: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'calculator', label: 'Inputs', icon: Calculator },
    { id: 'results', label: 'Results', icon: PieChart },
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'compare', label: 'Compare', icon: Scale },
    { id: 'history', label: 'History', icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onDownloadPdf={handleDownloadPdf}
      />

      {/* Workspace Utility Strip (below header to preserve strict 3-zone header contract) */}
      <div className="no-print border-b border-slate-200/80 bg-white/60 dark:border-slate-800/80 dark:bg-slate-900/50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {input.vehicle.vehicleName.trim() || 'New Vehicle Quote'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              EMI {formatINRSmart(summary.activeResult.initialEmi)}/mo
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              Principal {formatINRSmart(summary.netLoanPrincipal)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCalculation}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <BookmarkPlus className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              Save
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              Share
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shrink-0"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
              )}
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:pb-12">
        {/* Desktop Calculator + Sticky Results OR Mobile Split Tabs */}
        {(activeSection === 'calculator' || activeSection === 'results') && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div
              className={`space-y-6 lg:col-span-7 ${
                activeSection === 'results' ? 'hidden lg:block' : 'block'
              }`}
            >
              <VehiclePriceSection
                value={input.vehicle}
                resolvedOnRoadPrice={summary.resolvedOnRoadPrice}
                totalVehiclePrice={summary.totalVehiclePrice}
                onChange={(vehicle) => setInput((prev) => ({ ...prev, vehicle }))}
              />

              <DownPaymentSection
                value={input.downPayment}
                totalVehiclePrice={summary.totalVehiclePrice}
                computedAmount={summary.downPaymentAmount}
                computedPercent={summary.downPaymentPercent}
                remainingVehicleLoan={summary.remainingVehicleLoan}
                upfrontChargesTotal={summary.upfrontChargesTotal}
                totalUpfrontPayment={summary.totalUpfrontPayment}
                onChange={(downPayment) => setInput((prev) => ({ ...prev, downPayment }))}
              />

              <FinanceChargesSection
                charges={input.charges}
                computedCharges={summary.computedCharges}
                upfrontChargesTotal={summary.upfrontChargesTotal}
                financedChargesTotal={summary.financedChargesTotal}
                totalFinanceCharges={summary.totalFinanceCharges}
                remainingVehicleLoan={summary.remainingVehicleLoan}
                onChange={(charges) => setInput((prev) => ({ ...prev, charges }))}
              />

              <InterestTenureSection
                tenure={input.tenure}
                interest={input.interest}
                totalTenureMonthsExact={summary.totalTenureMonthsExact}
                totalInstallments={summary.totalInstallments}
                activeResult={summary.activeResult}
                onTenureChange={(tenure) => setInput((prev) => ({ ...prev, tenure }))}
                onInterestChange={(interest) => setInput((prev) => ({ ...prev, interest }))}
              />

              {/* Mobile Calculate Jump CTA */}
              <div className="no-print lg:hidden">
                <button
                  type="button"
                  onClick={handleCalculateClick}
                  className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  Calculate &amp; View EMI Dashboard
                </button>
              </div>
            </div>

            <div
              className={`lg:sticky lg:top-20 lg:col-span-5 ${
                activeSection === 'calculator' ? 'hidden lg:block' : 'block'
              }`}
            >
              <ResultsDashboard
                input={input}
                summary={summary}
                onCalculateClick={handleCalculateClick}
                onResetClick={handleReset}
                onSaveClick={handleSaveCalculation}
                onShareClick={handleShare}
                onPrintClick={handlePrint}
                onDownloadPdfClick={handleDownloadPdf}
                onViewSchedule={() => handleNavigate('schedule')}
              />
            </div>
          </div>
        )}

        {activeSection === 'schedule' && (
          <RepaymentSchedule
            input={input}
            summary={summary}
            onDownloadPdf={handleDownloadPdf}
          />
        )}

        {activeSection === 'compare' && (
          <LoanComparison
            interest={input.interest}
            summary={summary}
            onInterestChange={(interest) => setInput((prev) => ({ ...prev, interest }))}
            onSelectMethod={handleSelectMethodFromCompare}
          />
        )}

        {activeSection === 'history' && (
          <HistoryView
            items={history}
            onLoad={handleLoadCalculation}
            onDelete={handleDeleteCalculation}
            onClearAll={handleClearHistory}
            onSaveCurrent={handleSaveCalculation}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (Natural Thumb Zone, <= 15% combined sticky height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavigate(tab.id)}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                  active
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 right-4 z-50 max-w-xs rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900 lg:bottom-6"
        >
          {toast}
        </div>
      )}

      <OfflineBanner />
    </div>
  );
}
