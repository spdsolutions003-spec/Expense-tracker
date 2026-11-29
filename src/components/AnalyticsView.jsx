import React, { useState } from 'react';
import {
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  PieChart,
  BarChart3,
  Calendar,
  Flame,
  Award,
  Clock,
  Landmark,
  AlertTriangle,
  Zap,
  CheckCircle2,
  Sliders,
  DollarSign,
  CalendarDays,
  Layers,
  ArrowRightLeft,
  Tag,
  CreditCard,
  FileText,
  AlignLeft,
} from 'lucide-react';

// Reusable SVG Donut / Pie Chart Component with dynamic center KPIs & legend
const CategoryPieChart = ({ categories = [], currency = '₹', title = 'Category Breakdown' }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [chartMode, setChartMode] = useState('pie'); // 'pie' | 'bars'

  const totalAmount = categories.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);

  if (!categories || categories.length === 0 || totalAmount <= 0) {
    return (
      <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <PieChart className="w-4 h-4 text-indigo-400" />
          <span>{title}</span>
        </h3>
        <p className="text-xs text-slate-500 py-10 text-center">No expense categories recorded for this period.</p>
      </div>
    );
  }

  // Pre-calculate cumulative percentages & SVG circumference offsets
  const radius = 68;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius; // ~427.25

  let accumulatedPct = 0;
  const slices = categories.map((c, idx) => {
    const amt = parseFloat(c.amount) || 0;
    const pct = totalAmount > 0 ? (amt / totalAmount) * 100 : 0;
    const dash = (pct / 100) * circumference;
    const gap = circumference - dash;
    const offset = -(accumulatedPct / 100) * circumference;
    accumulatedPct += pct;

    const fallbackColors = [
      '#6366f1', '#ec4899', '#f59e0b', '#10b981',
      '#06b6d4', '#8b5cf6', '#f43f5e', '#14b8a6',
    ];
    const color = c.color || c.category_color || fallbackColors[idx % fallbackColors.length];

    return {
      ...c,
      amt,
      pctRounded: Math.round(pct * 10) / 10,
      dash,
      gap,
      offset,
      color,
    };
  });

  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4 shadow-xl">
      {/* Title & Chart Mode Switcher */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <PieChart className="w-4 h-4 text-indigo-400" />
          <span>{title}</span>
        </h3>

        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white/5 border border-white/10 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setChartMode('pie')}
            className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${chartMode === 'pie'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <PieChart className="w-3 h-3" />
            <span>Pie</span>
          </button>
          <button
            type="button"
            onClick={() => setChartMode('bars')}
            className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${chartMode === 'bars'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <AlignLeft className="w-3 h-3" />
            <span>Bars</span>
          </button>
        </div>
      </div>

      {chartMode === 'pie' ? (
        <div className="space-y-4">
          {/* Visual SVG Donut / Pie Chart */}
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 mx-auto flex items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transform -rotate-90 overflow-visible"
            >
              {/* Background track */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth={strokeWidth}
              />

              {/* Slices */}
              {slices.map((slice, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <circle
                    key={idx}
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                    strokeDasharray={`${slice.dash} ${slice.gap}`}
                    strokeDashoffset={slice.offset}
                    className="transition-all duration-300 cursor-pointer"
                    style={{
                      filter: isHovered ? `drop-shadow(0 0 8px ${slice.color}80)` : 'none',
                    }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                );
              })}
            </svg>

            {/* Donut Center Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none">
              {activeSlice ? (
                <div className="animate-in fade-in zoom-in-95 duration-200">
                  <span
                    className="text-[10px] font-extrabold uppercase tracking-wider block truncate max-w-[110px]"
                    style={{ color: activeSlice.color }}
                  >
                    {activeSlice.category}
                  </span>
                  <span className="text-base sm:text-lg font-black text-white font-mono-numbers block">
                    {currency}{activeSlice.amt.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    {activeSlice.pctRounded}% of total
                  </span>
                </div>
              ) : (
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold block tracking-wider">
                    Total Spend
                  </span>
                  <span className="text-base sm:text-lg font-black text-white font-mono-numbers block">
                    {currency}{totalAmount.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">
                    {categories.length} Categories
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Category Legend Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/5">
            {slices.map((slice, idx) => {
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`p-2 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer ${isHovered ? 'bg-white/10 scale-[1.02]' : 'bg-white/[0.03] hover:bg-white/[0.06]'
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="text-xs font-semibold text-slate-300 truncate">
                      {slice.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 text-xs">
                    <span className="text-[10px] text-slate-400">{slice.pctRounded}%</span>
                    <span className="font-bold text-white font-mono-numbers">
                      {currency}{slice.amt.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Progress Bars View */
        <div className="space-y-3 pt-1">
          {slices.map((c, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  {c.category}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">{c.pctRounded}%</span>
                  <span className="font-bold text-white font-mono-numbers">
                    {currency}{c.amt.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${c.pctRounded}%`,
                    backgroundColor: c.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AnalyticsView = ({
  analyticsData,
  selectedYear,
  selectedMonth,
  selectedDate,
  onChangeYear,
  onChangeMonth,
  onChangeDate,
}) => {
  const [viewMode, setViewMode] = useState('month'); // 'day' | 'month' | 'year'

  const currency = '₹';
  const daily = analyticsData?.daily || {};
  const monthly = analyticsData?.monthly || {};
  const yearly = analyticsData?.yearly || {};
  const kpis = analyticsData?.kpis || {};
  const categories = monthly.categories || [];
  const monthlyTrend = yearly.monthlyTrend || [];
  const topExpenses = kpis.topExpenses || [];

  const months = [
    { num: 1, name: 'January' },
    { num: 2, name: 'February' },
    { num: 3, name: 'March' },
    { num: 4, name: 'April' },
    { num: 5, name: 'May' },
    { num: 6, name: 'June' },
    { num: 7, name: 'July' },
    { num: 8, name: 'August' },
    { num: 9, name: 'September' },
    { num: 10, name: 'October' },
    { num: 11, name: 'November' },
    { num: 12, name: 'December' },
  ];

  const getCleanDateStr = (val) => {
    if (!val) return '';
    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return val;
    }
    const d = new Date(val);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatCalendarDate = (val, options) => {
    if (!val) return '';
    const dateStr = getCleanDateStr(val);
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    return d.toLocaleDateString(undefined, options);
  };

  const getTodayStr = () => getCleanDateStr(new Date());
  const getYesterdayStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getCleanDateStr(d);
  };

  // Find max value in yearly trend for proportional bar heights
  const maxYearlyValue = Math.max(
    ...monthlyTrend.map((m) => Math.max(m.income, m.expense)),
    1000
  );

  // 50/30/20 Rule Estimator from categorized expenses
  const needsKeywords = ['rent', 'house', 'housing', 'bill', 'utilities', 'grocery', 'groceries', 'transport', 'fuel', 'medical', 'health'];
  let needsAmount = 0;
  let wantsAmount = 0;

  categories.forEach((c) => {
    const nameLower = (c.category || '').toLowerCase();
    const amt = parseFloat(c.amount) || 0;
    if (needsKeywords.some((k) => nameLower.includes(k))) {
      needsAmount += amt;
    } else {
      wantsAmount += amt;
    }
  });

  const totalInflow = monthly.income > 0 ? monthly.income : (monthly.expense || 1);
  const needsPct = Math.round((needsAmount / totalInflow) * 100);
  const wantsPct = Math.round((wantsAmount / totalInflow) * 100);
  const savingsPct = monthly.income > 0 ? Math.max(0, monthly.savingsRate || 0) : 0;

  const currentMonthName = months.find((m) => m.num === selectedMonth)?.name || 'Month';

  return (
    <div className="space-y-6">

      {/* 1. Header with View Mode Switcher (Day / Month / Year) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-[#12162b]/90 border border-white/10 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-indigo-600/30">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              Financial Intelligence & Analytics
            </h2>
            <p className="text-xs text-slate-400">
              Analyze cashflow, category pie breakdowns, and balances across Day, Month, or Year
            </p>
          </div>
        </div>

        {/* View Mode Switcher Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/10 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('day')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'day'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Single Day</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('month')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'month'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Month</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('year')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'year'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Year</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: SINGLE DAY ANALYSIS */}
      {/* ========================================================================= */}
      {viewMode === 'day' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Day Toolbar */}
          <div className="p-4 rounded-3xl bg-[#12162b]/80 border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>Selected Day:</span>
              </span>
              <button
                type="button"
                onClick={() => onChangeDate(getTodayStr())}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${selectedDate === getTodayStr()
                  ? 'border-emerald-500 bg-emerald-500/25 text-emerald-300 shadow-sm'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => onChangeDate(getYesterdayStr())}
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${selectedDate === getYesterdayStr()
                  ? 'border-cyan-500 bg-cyan-500/25 text-cyan-300 shadow-sm'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
              >
                Yesterday
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                autoComplete="off"
                value={selectedDate || getTodayStr()}
                onChange={(e) => onChangeDate(e.target.value)}
                className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold focus:outline-none focus:border-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Daily 4 Primary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Day Income */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  Day Income
                </span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(daily.income || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Inflows received today</p>
            </div>

            {/* Day Expense */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                  Day Expenses
                </span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(daily.expense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Outflows spent today</p>
            </div>

            {/* Day Net */}
            <div
              className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${(daily.netSavings || 0) >= 0
                ? 'bg-indigo-500/10 border-indigo-500/20'
                : 'bg-amber-500/10 border-amber-500/20'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${(daily.netSavings || 0) >= 0 ? 'text-indigo-400' : 'text-amber-400'
                    }`}
                >
                  Day Net Position
                </span>
                <div
                  className={`p-1.5 rounded-lg ${(daily.netSavings || 0) >= 0
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'bg-amber-500/20 text-amber-400'
                    }`}
                >
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p
                className={`text-xl sm:text-2xl font-black font-mono-numbers ${(daily.netSavings || 0) >= 0 ? 'text-indigo-300' : 'text-amber-300'
                  }`}
              >
                {(daily.netSavings || 0) >= 0 ? '+' : '-'}
                {currency}
                {Math.abs(daily.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                {(daily.netSavings || 0) >= 0 ? 'Surplus retained today' : 'Deficit today'}
              </p>
            </div>

            {/* Day Vault Saved */}
            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                  Vault Deposited
                </span>
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-cyan-300 font-mono-numbers">
                {currency}{(daily.saved || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Locked in vault today</p>
            </div>
          </div>

          {/* Daily Category Spend Pie Chart & Transactions List */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Category Pie Chart for Selected Day */}
            <div className="lg:col-span-1">
              <CategoryPieChart
                categories={daily.categories || []}
                currency={currency}
                title="Day's Category Pie"
              />
            </div>

            {/* Transactions on Selected Day */}
            <div className="lg:col-span-2 p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>
                    Transactions on {selectedDate ? formatCalendarDate(selectedDate, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Selected Day'}
                  </span>
                </h3>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-bold">
                  {(daily.transactions || []).length} Recorded
                </span>
              </div>

              {(!daily.transactions || daily.transactions.length === 0) ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No transactions recorded on this specific day.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
                  {daily.transactions.map((t) => {
                    const isIncome = t.type === 'income';
                    const isExpense = t.type === 'expense';
                    const isTransfer = t.type === 'transfer';
                    const amt = parseFloat(t.amount);

                    return (
                      <div
                        key={t.id}
                        className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between gap-2 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div
                              className={`p-1.5 rounded-xl flex-shrink-0 mt-0.5 ${isIncome
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : isExpense
                                  ? 'bg-rose-500/20 text-rose-400'
                                  : 'bg-cyan-500/20 text-cyan-400'
                                }`}
                            >
                              {isIncome && <ArrowUpRight className="w-3.5 h-3.5" />}
                              {isExpense && <ArrowDownRight className="w-3.5 h-3.5" />}
                              {isTransfer && <ArrowRightLeft className="w-3.5 h-3.5" />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{t.title}</p>
                              {t.category_name && (
                                <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-slate-300 mt-1">
                                  {t.category_name}
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-xs font-black font-mono-numbers whitespace-nowrap ${isIncome ? 'text-emerald-400' : isExpense ? 'text-rose-400' : 'text-cyan-400'
                              }`}
                          >
                            {isIncome ? '+' : isExpense ? '-' : ''}
                            {currency}{amt.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
                          <span className="truncate">{t.account_name || 'Account'}</span>
                          {t.notes && <span className="italic truncate max-w-[130px]">"{t.notes}"</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: MONTHLY DEEP-DIVE ANALYSIS */}
      {/* ========================================================================= */}
      {viewMode === 'month' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Month & Year Selector Toolbar */}
          <div className="flex items-center justify-between p-4 rounded-3xl bg-[#12162b]/80 border border-white/10 shadow-lg">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-indigo-400" />
              <span>Select Statement Period:</span>
            </span>
            <div className="flex items-center gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => onChangeMonth(parseInt(e.target.value, 10))}
                className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {months.map((m) => (
                  <option key={m.num} value={m.num} className="bg-[#12162b]">
                    {m.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => onChangeYear(parseInt(e.target.value, 10))}
                className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y} className="bg-[#12162b]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Executive Financial Health Score Banner */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#131735] via-[#10202e] to-[#1e1335] border border-white/15 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">

              {/* Health Score Gauge */}
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-black/40 border border-white/10 flex flex-col items-center justify-center p-2 shadow-inner">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Health</span>
                  <span
                    className="text-2xl sm:text-3xl font-black font-mono-numbers"
                    style={{ color: kpis.healthColor || '#10b981' }}
                  >
                    {kpis.healthScore || 75}
                  </span>
                  <span className="text-[9px] text-slate-500">/ 100</span>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border shadow-sm"
                      style={{
                        backgroundColor: `${kpis.healthColor || '#10b981'}20`,
                        borderColor: `${kpis.healthColor || '#10b981'}40`,
                        color: kpis.healthColor || '#10b981',
                      }}
                    >
                      {kpis.healthStatus || 'Healthy Financial Discipline'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {currentMonthName} {selectedYear}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1.5 max-w-lg leading-snug">
                    {monthly.netSavings >= 0 ? (
                      <>
                        Operating with a <strong className="text-emerald-400 font-bold">Cashflow Surplus of {currency}{monthly.netSavings.toLocaleString('en-IN')}</strong>. You are retaining <strong className="text-indigo-300">{monthly.savingsRate || 0}%</strong> of inflows.
                      </>
                    ) : (
                      <>
                        Operating with an <strong className="text-rose-400 font-bold">Excess Deficit of {currency}{Math.abs(monthly.netSavings).toLocaleString('en-IN')}</strong>. Outflows exceeded inflows this month.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Quick Metrics Pills */}
              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="p-3 rounded-2xl bg-black/35 border border-white/10">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Total Net Worth</p>
                  <p className="text-base sm:text-lg font-black text-white font-mono-numbers mt-0.5">
                    {currency}{(kpis.netWorth || 0).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-cyan-950/40 border border-cyan-500/30">
                  <p className="text-[10px] text-cyan-400 uppercase font-bold">Vault Buffer</p>
                  <p className="text-base sm:text-lg font-black text-cyan-300 font-mono-numbers mt-0.5">
                    {currency}{(kpis.vaultBalance || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Primary Monthly Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Month Credits / Income */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  Total Income
                </span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(monthly.income || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Salary & credits this month</p>
            </div>

            {/* Month Debits / Expenses */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                  Total Expenses
                </span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(monthly.expense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Living costs & debits</p>
            </div>

            {/* Net Savings Surplus / Deficit */}
            <div
              className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${monthly.netSavings >= 0
                ? 'bg-indigo-500/10 border-indigo-500/20'
                : 'bg-amber-500/10 border-amber-500/20'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${monthly.netSavings >= 0 ? 'text-indigo-400' : 'text-amber-400'
                    }`}
                >
                  Net Surplus
                </span>
                <div
                  className={`p-1.5 rounded-lg ${monthly.netSavings >= 0
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'bg-amber-500/20 text-amber-400'
                    }`}
                >
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p
                className={`text-xl sm:text-2xl font-black font-mono-numbers ${monthly.netSavings >= 0 ? 'text-indigo-300' : 'text-amber-300'
                  }`}
              >
                {monthly.netSavings >= 0 ? '+' : '-'}
                {currency}
                {Math.abs(monthly.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Savings rate: <strong className="text-white">{monthly.savingsRate || 0}%</strong>
              </p>
            </div>

            {/* Saved to Vault */}
            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                  Vault Saved
                </span>
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-cyan-300 font-mono-numbers">
                {currency}{(monthly.saved || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Transferred to savings</p>
            </div>
          </div>

          {/* Cashflow Velocity, Burn Rate & Commitments Burden */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Daily Burn Rate */}
            <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>Daily Burn Rate</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">{kpis.elapsedDays || 1}d elapsed</span>
              </div>
              <p className="text-2xl font-black text-white font-mono-numbers">
                {currency}{Math.round(kpis.dailyBurnRate || 0).toLocaleString('en-IN')}
                <span className="text-xs font-normal text-slate-400"> / day</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Pacing towards <strong className="text-orange-300">{currency}{Math.round(kpis.projectedMonthEndExpense || 0).toLocaleString('en-IN')}</strong> by month end.
              </p>
            </div>

            {/* Emergency Runway Index */}
            <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <span>Runway Buffer</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Liquid Shield</span>
              </div>
              <p className="text-2xl font-black text-emerald-300 font-mono-numbers">
                {kpis.emergencyRunwayMonths || '∞'}
                <span className="text-xs font-normal text-slate-400"> months</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Net worth covers living expenses for {kpis.emergencyRunwayMonths || 12}+ months without income.
              </p>
            </div>

            {/* Fixed Commitments Burden */}
            <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-purple-400" />
                  <span>Commitments Burden</span>
                </span>
                <span className="text-[10px] text-purple-300 font-mono">{kpis.commitmentBurdenRatio || 0}% inflow</span>
              </div>
              <p className="text-2xl font-black text-white font-mono-numbers">
                {currency}{(kpis.fixedCommitments || 0).toLocaleString('en-IN')}
                <span className="text-xs font-normal text-slate-400"> / mo</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Mandatory RD, LIC, & EMI commitments pledged each cycle.
              </p>
            </div>
          </div>

          {/* 50/30/20 Budget Diagnostic & Monthly Category Pie Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 50/30/20 Rule Breakdown */}
            <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  <span>50 / 30 / 20 Budget Diagnostic</span>
                </h3>
              </div>

              <div className="space-y-3.5">
                {/* Needs */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Needs & Essentials (Target: ≤ 50%)</span>
                    <span className="font-bold text-amber-400 font-mono-numbers">{needsPct}% ({currency}{needsAmount.toLocaleString('en-IN')})</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${needsPct <= 50 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${Math.min(100, needsPct)}%` }}
                    />
                  </div>
                </div>

                {/* Wants */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Wants & Discretionary (Target: ≤ 30%)</span>
                    <span className="font-bold text-purple-400 font-mono-numbers">{wantsPct}% ({currency}{wantsAmount.toLocaleString('en-IN')})</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${wantsPct <= 30 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, wantsPct)}%` }}
                    />
                  </div>
                </div>

                {/* Savings */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Savings & Growth (Target: ≥ 20%)</span>
                    <span className="font-bold text-emerald-400 font-mono-numbers">{savingsPct}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, savingsPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Category Pie Chart */}
            <CategoryPieChart
              categories={categories}
              currency={currency}
              title="Monthly Spend Pie Chart"
            />
          </div>

          {/* Top Outflows / Peak Expense Transactions */}
          <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Largest Outflows This Month</span>
            </h3>

            {topExpenses.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No expense transactions recorded yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {topExpenses.map((t, idx) => (
                  <div key={t.id || idx} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{t.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                        {t.transaction_date ? formatCalendarDate(t.transaction_date) : 'This month'}
                        {t.notes && <span className="italic ml-1 text-slate-500">"{t.notes}"</span>}
                      </p>
                    </div>
                    <span className="text-sm font-black text-rose-400 font-mono-numbers whitespace-nowrap">
                      -{currency}{parseFloat(t.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: YEARLY OVERVIEW & 12-MONTH TREND */}
      {/* ========================================================================= */}
      {viewMode === 'year' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Year Selector Toolbar */}
          <div className="flex items-center justify-between p-4 rounded-3xl bg-[#12162b]/80 border border-white/10 shadow-lg">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Annual Statement Year:</span>
            </span>
            <div className="flex items-center gap-2">
              <select
                value={selectedYear}
                onChange={(e) => onChangeYear(parseInt(e.target.value, 10))}
                className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y} className="bg-[#12162b]">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Annual 4 Primary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Year Income */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  Total Annual Income
                </span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(yearly.totalIncome || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Cumulative inflows for {selectedYear}</p>
            </div>

            {/* Year Expense */}
            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                  Total Annual Outflows
                </span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(yearly.totalExpense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Total spending for {selectedYear}</p>
            </div>

            {/* Year Net Savings */}
            <div
              className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${(yearly.netSavings || 0) >= 0
                ? 'bg-indigo-500/10 border-indigo-500/20'
                : 'bg-amber-500/10 border-amber-500/20'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${(yearly.netSavings || 0) >= 0 ? 'text-indigo-400' : 'text-amber-400'
                    }`}
                >
                  Annual Net Savings
                </span>
                <div
                  className={`p-1.5 rounded-lg ${(yearly.netSavings || 0) >= 0
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'bg-amber-500/20 text-amber-400'
                    }`}
                >
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p
                className={`text-xl sm:text-2xl font-black font-mono-numbers ${(yearly.netSavings || 0) >= 0 ? 'text-indigo-300' : 'text-amber-300'
                  }`}
              >
                {(yearly.netSavings || 0) >= 0 ? '+' : '-'}
                {currency}
                {Math.abs(yearly.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Net accumulated over 12 months</p>
            </div>

            {/* Year Vault Savings */}
            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                  Vault Saved ({selectedYear})
                </span>
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-cyan-300 font-mono-numbers">
                {currency}{(yearly.totalSaved || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Transferred into vault savings</p>
            </div>
          </div>

          {/* 12-Month Yearly Cashflow Interactive Trend Chart */}
          <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <span>12-Month Cashflow Performance ({selectedYear})</span>
              </h3>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Income
                </span>
                <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Expense
                </span>
              </div>
            </div>

            {/* Bar Chart Container */}
            <div className="h-60 flex items-end justify-between gap-1 sm:gap-2 pt-6 pb-2">
              {monthlyTrend.map((m, idx) => {
                const incomeHeight = Math.max(6, Math.round((m.income / maxYearlyValue) * 100));
                const expenseHeight = Math.max(6, Math.round((m.expense / maxYearlyValue) * 100));
                const isSelected = m.monthNum === selectedMonth;

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      onChangeMonth(m.monthNum);
                      setViewMode('month');
                    }}
                    className={`flex-1 flex flex-col items-center h-full justify-end cursor-pointer group transition-all p-1 rounded-xl ${isSelected ? 'bg-indigo-500/20 border border-indigo-500/40' : 'hover:bg-white/5'
                      }`}
                  >
                    <div className="w-full flex items-end justify-center gap-1 h-44">
                      <div
                        style={{ height: `${m.income > 0 ? incomeHeight : 4}%` }}
                        className="w-2 sm:w-3.5 bg-emerald-500 rounded-t-sm transition-all group-hover:brightness-125"
                        title={`${m.month} Income: ₹${m.income.toLocaleString('en-IN')}`}
                      />
                      <div
                        style={{ height: `${m.expense > 0 ? expenseHeight : 4}%` }}
                        className="w-2 sm:w-3.5 bg-rose-500 rounded-t-sm transition-all group-hover:brightness-125"
                        title={`${m.month} Expense: ₹${m.expense.toLocaleString('en-IN')}`}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-bold mt-2 truncate ${isSelected ? 'text-indigo-400 font-extrabold' : 'text-slate-400'
                        }`}
                    >
                      {m.month.slice(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
              <span>Annual Inflow: <strong className="text-emerald-400 font-mono">{currency}{(yearly.totalIncome || 0).toLocaleString('en-IN')}</strong></span>
              <span>Annual Outflow: <strong className="text-rose-400 font-mono">{currency}{(yearly.totalExpense || 0).toLocaleString('en-IN')}</strong></span>
              <span>Annual Net: <strong className="text-indigo-300 font-mono">{currency}{(yearly.netSavings || 0).toLocaleString('en-IN')}</strong></span>
            </div>
          </div>

          {/* Month-by-Month Breakdown Table/Grid */}
          <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              <span>Month-by-Month Statement Summary</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {monthlyTrend.map((m, idx) => {
                const net = m.income - m.expense;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      onChangeMonth(m.monthNum);
                      setViewMode('month');
                    }}
                    className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {m.month}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${net >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                          }`}
                      >
                        {net >= 0 ? 'Surplus' : 'Deficit'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono-numbers">
                      <span className="text-emerald-400">+{currency}{m.income.toLocaleString('en-IN')}</span>
                      <span className="text-rose-400">-{currency}{m.expense.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-white/5">
                      <span className="text-slate-400">Net:</span>
                      <span className={`font-bold font-mono-numbers ${net >= 0 ? 'text-indigo-300' : 'text-rose-300'}`}>
                        {net >= 0 ? '+' : '-'}{currency}{Math.abs(net).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
