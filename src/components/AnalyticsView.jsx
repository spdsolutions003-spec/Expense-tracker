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
  Clock,
  Landmark,
  Zap,
  Sliders,
  CalendarDays,
  Layers,
  ArrowRightLeft,
  FileText,
  AlignLeft,
  Scissors,
  Target,
  Wallet,
  ChevronLeft,
  ChevronRight,
  X,
  Coffee,
  CalendarRange,
} from 'lucide-react';

// Reusable Interactive SVG Donut / Pie Chart Component with click-to-filter support
const CategoryPieChart = ({
  categories = [],
  currency = '₹',
  title = 'Category Breakdown',
  selectedCategory = null,
  onSelectCategory = null,
}) => {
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

  const radius = 68;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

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

  const selectedSlice = selectedCategory
    ? slices.find((s) => s.category === selectedCategory) || null
    : null;
  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : selectedSlice;

  const handleSliceClick = (catName) => {
    if (!onSelectCategory) return;
    onSelectCategory(selectedCategory === catName ? null : catName);
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4 shadow-xl">
      {/* Title & Chart Mode Switcher */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-indigo-400" />
            <span>{title}</span>
          </h3>
          {onSelectCategory && (
            <p className="text-[10px] text-slate-400 mt-0.5">
              Tap any category slice or item to filter transactions
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {selectedCategory && onSelectCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="px-2.5 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-[10px] font-bold text-indigo-200 flex items-center gap-1 cursor-pointer"
            >
              <span>{selectedCategory}</span>
              <X className="w-3 h-3" />
            </button>
          )}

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
      </div>

      {chartMode === 'pie' ? (
        <div className="space-y-4">
          {/* Interactive SVG Donut / Pie Chart */}
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 mx-auto flex items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transform -rotate-90 overflow-visible"
            >
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth={strokeWidth}
              />

              {slices.map((slice, idx) => {
                const isHovered = hoveredIdx === idx;
                const isSelected = selectedCategory === slice.category;
                const dimmed = Boolean(selectedCategory && !isSelected && !isHovered);
                return (
                  <circle
                    key={idx}
                    cx="100"
                    cy="100"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isSelected || isHovered ? strokeWidth + 5 : strokeWidth}
                    strokeDasharray={`${slice.dash} ${slice.gap}`}
                    strokeDashoffset={slice.offset}
                    className="transition-all duration-300 cursor-pointer"
                    style={{
                      opacity: dimmed ? 0.35 : 1,
                      filter: isSelected || isHovered ? `drop-shadow(0 0 10px ${slice.color}95)` : 'none',
                    }}
                    onClick={() => handleSliceClick(slice.category)}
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

          {/* Clickable Category Legend Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/5">
            {slices.map((slice, idx) => {
              const isHovered = hoveredIdx === idx;
              const isSelected = selectedCategory === slice.category;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSliceClick(slice.category)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`p-2 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-500/20 border-indigo-400/60 scale-[1.02] shadow-md'
                      : isHovered
                      ? 'bg-white/10 border-white/15 scale-[1.01]'
                      : 'bg-white/[0.03] border-transparent hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="text-xs font-semibold text-slate-200 truncate">
                      {slice.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0 text-xs">
                    <span className="text-[10px] text-slate-400">{slice.pctRounded}%</span>
                    <span className="font-bold text-white font-mono-numbers">
                      {currency}{slice.amt.toLocaleString('en-IN')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Interactive Progress Bars View */
        <div className="space-y-2.5 pt-1">
          {slices.map((c, idx) => {
            const isSelected = selectedCategory === c.category;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSliceClick(c.category)}
                className={`w-full text-left p-2 rounded-xl border transition-all space-y-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-500/20 border-indigo-400/50'
                    : 'bg-white/[0.02] border-transparent hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200 flex items-center gap-2">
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
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Reusable Transactions List filtered by selected Pie Chart Category
const AnalyticsTransactionsPanel = ({
  transactions = [],
  selectedCategory = null,
  onClearCategory = null,
  title = 'Transactions',
  currency = '₹',
  formatCalendarDate,
  emptyText = 'No transactions recorded for this period.',
}) => {
  const filtered = selectedCategory
    ? transactions.filter(
        (t) => t.type === 'expense' && (t.category_name || 'Uncategorized') === selectedCategory
      )
    : transactions;

  const filteredTotal = filtered.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

  return (
    <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>{title}</span>
            {selectedCategory && (
              <span className="text-[11px] font-black normal-case px-2.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 border border-indigo-400/40">
                Category: {selectedCategory}
              </span>
            )}
          </h3>
          {selectedCategory && (
            <p className="text-[11px] text-slate-400 mt-0.5">
              Showing only <strong className="text-white">{selectedCategory}</strong> expenses (Total:{' '}
              <strong className="text-rose-300 font-mono-numbers">{currency}{filteredTotal.toLocaleString('en-IN')}</strong>)
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {selectedCategory && onClearCategory && (
            <button
              type="button"
              onClick={onClearCategory}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Show All ({transactions.length})</span>
            </button>
          )}
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-bold">
            {filtered.length} Shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500">
          {selectedCategory
            ? `No expense transactions found in "${selectedCategory}".`
            : emptyText}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
          {filtered.map((t) => {
            const isIncome = t.type === 'income';
            const isExpense = t.type === 'expense';
            const isTransfer = t.type === 'transfer';
            const amt = parseFloat(t.amount) || 0;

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
                      {isIncome && <ArrowDownRight className="w-3.5 h-3.5" />}
                      {isExpense && <ArrowUpRight className="w-3.5 h-3.5" />}
                      {isTransfer && <ArrowRightLeft className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{t.title}</p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        {(t.category_name || selectedCategory) && (
                          <span className="inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-slate-300">
                            {t.category_name || 'Uncategorized'}
                          </span>
                        )}
                        {t.transaction_date && (
                          <span className="text-[9px] text-slate-400 font-mono">
                            {formatCalendarDate(t.transaction_date, { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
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
                  {t.notes && <span className="italic truncate max-w-[140px]">"{t.notes}"</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Reusable Daily Target Analysis + Savings Till Next Salary + Cut & Corners Audit
const TargetAndCutCornersSection = ({
  dailyTarget,
  spendInsights,
  onOpenTargetModal,
  onSelectCategoryFilter,
  currency = '₹',
}) => {
  const history = dailyTarget?.history || [];
  const salaryProj = dailyTarget?.salaryProjection;

  const totalDaysTracked = history.length;
  const savedDays = history.filter((h) => !h.isExceeded && h.spent <= h.availableLimit).length;
  const exceededDays = history.filter((h) => h.isExceeded).length;
  const doubleDays = history.filter((h) => h.availableLimit > 0 && h.spent >= h.availableLimit * 2).length;
  const compliancePct = totalDaysTracked > 0 ? Math.round((savedDays / totalDaysTracked) * 100) : 0;
  const avgDailyTargetSpend = totalDaysTracked > 0
    ? Math.round(history.reduce((s, h) => s + h.spent, 0) / totalDaysTracked)
    : 0;
  const maxChartVal = Math.max(
    ...history.slice(0, 14).map((h) => Math.max(h.availableLimit, h.spent)),
    dailyTarget?.dailyAmount || 100
  );

  const weekendData = spendInsights?.weekendVsWeekday || {};
  const repeatItems = spendInsights?.repeatItems || [];
  const topTrimCategories = spendInsights?.topTrimCategories || [];

  return (
    <div className="space-y-6">
      {/* A. Daily Target Performance & Till-Next-Salary Savings Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Target Analysis */}
        <div className="p-5 sm:p-6 rounded-3xl bg-[#12162b]/85 border border-cyan-500/25 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" />
              <span>Daily Target Performance Analysis</span>
            </h3>
            {onOpenTargetModal && (
              <button
                type="button"
                onClick={onOpenTargetModal}
                className="px-2.5 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-bold cursor-pointer"
              >
                {dailyTarget?.isActive ? 'Configure' : 'Set Target'}
              </button>
            )}
          </div>

          {!dailyTarget?.isActive ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Set a Daily Spend Target to see compliance scores, day-by-day spend vs limit bars, and rollover performance.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-2.5 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">On-Target Rate</p>
                  <p className={`text-lg font-black font-mono-numbers mt-0.5 ${compliancePct >= 70 ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {compliancePct}%
                  </p>
                  <p className="text-[10px] text-slate-500">{savedDays}/{totalDaysTracked} days</p>
                </div>

                <div className="p-2.5 rounded-2xl bg-black/30 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Avg / Day</p>
                  <p className="text-lg font-black text-cyan-300 font-mono-numbers mt-0.5">
                    {currency}{avgDailyTargetSpend.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[10px] text-slate-500">Target: {currency}{dailyTarget.dailyAmount}</p>
                </div>

                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-[10px] text-emerald-400 uppercase font-bold">Days Saved</p>
                  <p className="text-lg font-black text-emerald-300 font-mono-numbers mt-0.5">
                    🎉 {savedDays}
                  </p>
                  <p className="text-[10px] text-slate-400">Under limit</p>
                </div>

                <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                  <p className="text-[10px] text-rose-400 uppercase font-bold">Days Over</p>
                  <p className="text-lg font-black text-rose-300 font-mono-numbers mt-0.5">
                    {doubleDays > 0 ? '😡' : '😭'} {exceededDays}
                  </p>
                  <p className="text-[10px] text-slate-400">{doubleDays > 0 ? `${doubleDays} double!` : 'Exceeded'}</p>
                </div>
              </div>

              {/* Last 14 Days Spend vs Limit Visual Bars */}
              {history.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Recent Days: Actual Spend vs Available Target
                  </p>
                  <div className="flex items-end gap-1.5 h-28 pt-2">
                    {[...history].slice(0, 14).reverse().map((h) => {
                      const spentH = Math.max(4, Math.round((h.spent / maxChartVal) * 100));
                      const limitH = Math.max(4, Math.round((h.availableLimit / maxChartVal) * 100));
                      return (
                        <div
                          key={h.date}
                          className="flex-1 flex flex-col items-center justify-end h-full group"
                          title={`${h.date}: Spent ₹${h.spent} vs Limit ₹${h.availableLimit}`}
                        >
                          <div className="w-full flex items-end justify-center gap-0.5 h-20">
                            <div
                              style={{ height: `${limitH}%` }}
                              className="w-1.5 rounded-t bg-cyan-500/40"
                            />
                            <div
                              style={{ height: `${h.spent > 0 ? spentH : 3}%` }}
                              className={`w-2 rounded-t transition-all ${
                                h.isExceeded ? 'bg-rose-500' : 'bg-emerald-400'
                              }`}
                            />
                          </div>
                          <span className="text-[9px] text-slate-500 mt-1 font-mono">
                            {h.date.slice(8)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-4 text-[10px] text-slate-400">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-cyan-500/50" /> Available Limit</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-400" /> Under Target</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-rose-500" /> Exceeded</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Savings Goal Till Next Salary */}
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-950/35 via-[#12192f] to-[#12162b] border border-emerald-500/30 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span>Savings Till Next Salary</span>
            </h3>
            {salaryProj && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                {salaryProj.daysUntilSalary}d till {salaryProj.nextSalaryDate}
              </span>
            )}
          </div>

          {salaryProj ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-black/35 border border-white/5">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Total Bank Balance</p>
                  <p className="text-base font-black text-white font-mono-numbers mt-0.5">
                    {currency}{(salaryProj.totalBankBalance || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-black/35 border border-white/5">
                  <p className="text-[10px] text-rose-400 uppercase font-bold">Pending RD / EMIs</p>
                  <p className="text-base font-black text-rose-300 font-mono-numbers mt-0.5">
                    -{currency}{(salaryProj.pendingCommitmentsDue || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-black/35 border border-white/5">
                  <p className="text-[10px] text-amber-400 uppercase font-bold">
                    Target Budget ({salaryProj.daysUntilSalary}d)
                  </p>
                  <p className="text-base font-black text-amber-300 font-mono-numbers mt-0.5">
                    -{currency}{(salaryProj.remainingTargetSpendTillSalary || 0).toLocaleString('en-IN')}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-2xl border ${
                    salaryProj.projectedCashLeftTillSalary >= 0
                      ? 'bg-emerald-500/15 border-emerald-500/40'
                      : 'bg-rose-500/15 border-rose-500/40'
                  }`}
                >
                  <p className="text-[10px] text-slate-200 uppercase font-bold">Est. Free Savings Left</p>
                  <p
                    className={`text-base sm:text-lg font-black font-mono-numbers mt-0.5 ${
                      salaryProj.projectedCashLeftTillSalary >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {salaryProj.projectedCashLeftTillSalary >= 0 ? '+' : '-'}{currency}
                    {Math.abs(salaryProj.projectedCashLeftTillSalary || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-black/30 border border-white/10 text-xs text-slate-300 space-y-1">
                {salaryProj.monthlySalaryEstimate > 0 ? (
                  <p>
                    At <strong className="text-cyan-300">{currency}{(dailyTarget?.dailyAmount || 0).toLocaleString('en-IN')}/day</strong> target +{' '}
                    <strong className="text-slate-200">{currency}{(salaryProj.totalMonthlyCommitments || 0).toLocaleString('en-IN')}</strong> commitments, monthly savings out of{' '}
                    <strong className="text-white">{currency}{salaryProj.monthlySalaryEstimate.toLocaleString('en-IN')}</strong> salary ={' '}
                    <strong className={salaryProj.projectedMonthlyTargetSavings >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                      {salaryProj.projectedMonthlyTargetSavings >= 0 ? '+' : '-'}{currency}
                      {Math.abs(salaryProj.projectedMonthlyTargetSavings).toLocaleString('en-IN')}/mo
                    </strong>.
                  </p>
                ) : (
                  <p>
                    Keeping daily spending under <strong className="text-cyan-300">{currency}{(dailyTarget?.dailyAmount || 0).toLocaleString('en-IN')}/day</strong> leaves{' '}
                    <strong className={salaryProj.projectedCashLeftTillSalary >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                      {currency}{Math.abs(salaryProj.projectedCashLeftTillSalary || 0).toLocaleString('en-IN')}
                    </strong>{' '}
                    when your next salary arrives on <strong>{salaryProj.nextSalaryDate}</strong>.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">
              Configure your Daily Target &amp; Next Salary Date to compute how much you will save before payday.
            </p>
          )}
        </div>
      </div>

      {/* B. Cut & Corners — Spend Audit & Leak Finder */}
      {spendInsights && (
        <div className="p-5 sm:p-6 rounded-3xl bg-[#12162b]/85 border border-amber-500/25 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Scissors className="w-4 h-4 text-amber-400" />
                <span>Cut &amp; Corners — Spend Check &amp; Savings Opportunities</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Where small corners can be trimmed to boost your savings before next salary
              </p>
            </div>
            {spendInsights.potentialMonthlyTrimSavings > 0 && (
              <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
                Potential Extra Save: +{currency}{spendInsights.potentialMonthlyTrimSavings.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* 1. Small Frequent Purchases */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Coffee className="w-4 h-4" />
                  <span>Small Frequent Spends (≤₹300)</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">{spendInsights.smallBuysCount || 0} txns</span>
              </div>
              <p className="text-xl font-black text-white font-mono-numbers">
                {currency}{(spendInsights.smallBuysTotal || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[11px] text-slate-400">
                Cutting 25% of small snacks/impulse buys frees{' '}
                <strong className="text-emerald-300">+{currency}{(spendInsights.smallBuysTrim25Save || 0).toLocaleString('en-IN')}</strong>.
              </p>
            </div>

            {/* 2. Weekend vs Weekday Pace */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <CalendarRange className="w-4 h-4" />
                  <span>Weekend vs Weekday Avg</span>
                </span>
                {weekendData.weekendSpikePct > 0 && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                    +{weekendData.weekendSpikePct}% Weekend
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-3 font-mono-numbers">
                <span className="text-sm font-black text-white">
                  Wknd: {currency}{(weekendData.weekendAvg || 0).toLocaleString('en-IN')}/d
                </span>
                <span className="text-xs font-bold text-slate-400">
                  Wkday: {currency}{(weekendData.weekdayAvg || 0).toLocaleString('en-IN')}/d
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {weekendData.weekendSpikePct > 20
                  ? 'Weekend spending spikes significantly — cap weekend outings to protect daily rollover.'
                  : 'Your weekend and weekday daily spend rate is balanced.'}
              </p>
            </div>

            {/* 3. Repeated Purchases / Top Corner */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>Most Repeated Expenses</span>
              </span>
              {repeatItems.length === 0 ? (
                <p className="text-xs text-slate-500 pt-2">No repeated expense titles found in this period.</p>
              ) : (
                <div className="space-y-1 pt-0.5">
                  {repeatItems.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 truncate max-w-[140px]">
                        {item.title} <span className="text-[10px] text-slate-400">({item.count}×)</span>
                      </span>
                      <span className="font-bold text-rose-300 font-mono-numbers">
                        {currency}{item.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Clickable Cut-Corner Categories */}
          {topTrimCategories.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Top Categories Where You Can Cut Corners (Click to Inspect Transactions)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {topTrimCategories.map((c) => (
                  <button
                    key={c.category}
                    type="button"
                    onClick={() => onSelectCategoryFilter && onSelectCategoryFilter(c.category)}
                    className="p-3 rounded-2xl bg-black/30 hover:bg-indigo-500/15 border border-white/10 hover:border-indigo-400/50 text-left transition-all cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{c.category}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{c.count}×</span>
                    </div>
                    <p className="text-sm font-black text-rose-300 font-mono-numbers">
                      {currency}{c.amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-emerald-300 font-semibold">
                      Trim 25% &rarr; Save {currency}{c.trim25Save.toLocaleString('en-IN')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const AnalyticsView = ({
  analyticsData,
  dailyTarget,
  onOpenTargetModal,
  selectedYear,
  selectedMonth,
  selectedDate,
  onChangeYear,
  onChangeMonth,
  onChangeDate,
}) => {
  const [viewMode, setViewMode] = useState('month'); // 'day' | 'week' | 'month' | 'year'
  const [selectedCategory, setSelectedCategory] = useState(null);

  const currency = '₹';
  const daily = analyticsData?.daily || {};
  const weekly = analyticsData?.weekly || {};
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

  const shiftDateStr = (dateStr, deltaDays) => {
    const clean = getCleanDateStr(dateStr || new Date());
    const [y, m, d] = clean.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return getCleanDateStr(dt);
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
  const getYesterdayStr = () => shiftDateStr(getTodayStr(), -1);
  const getLastWeekDateStr = () => shiftDateStr(getTodayStr(), -7);

  const handleModeSwitch = (mode) => {
    setViewMode(mode);
    setSelectedCategory(null);
  };

  const maxYearlyValue = Math.max(
    ...monthlyTrend.map((m) => Math.max(m.income, m.expense)),
    1000
  );

  const weeklyBars = weekly.dailyBars || [];
  const maxWeeklyBarVal = Math.max(
    ...weeklyBars.map((b) => Math.max(b.income, b.expense)),
    dailyTarget?.dailyAmount || 200
  );

  // 50/30/20 Rule Estimator
  const needsKeywords = ['rent', 'house', 'housing', 'bill', 'utilities', 'grocery', 'groceries', 'transport', 'fuel', 'petrol', 'medical', 'health'];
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

      {/* 1. Header with View Mode Switcher (Day / Week / Month / Year) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-[#12162b]/90 border border-white/10 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-indigo-600/30">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              Financial Intelligence &amp; Analytics
            </h2>
            <p className="text-xs text-slate-400">
              Click any Pie category to filter transactions across Day, Week, Month &amp; Year
            </p>
          </div>
        </div>

        {/* View Mode Switcher Pills */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-black/40 border border-white/10 self-start md:self-auto flex-wrap">
          <button
            type="button"
            onClick={() => handleModeSwitch('day')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'day'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Single Day</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('week')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'week'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Week</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('month')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'month'
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Month</span>
          </button>

          <button
            type="button"
            onClick={() => handleModeSwitch('year')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${viewMode === 'year'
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
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Day Income</span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(daily.income || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Inflows received today</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Day Expenses</span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(daily.expense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Outflows spent today</p>
            </div>

            <div
              className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${(daily.netSavings || 0) >= 0
                ? 'bg-indigo-500/10 border-indigo-500/20'
                : 'bg-amber-500/10 border-amber-500/20'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${(daily.netSavings || 0) >= 0 ? 'text-indigo-400' : 'text-amber-400'}`}>
                  Day Net Position
                </span>
                <div className={`p-1.5 rounded-lg ${(daily.netSavings || 0) >= 0 ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-xl sm:text-2xl font-black font-mono-numbers ${(daily.netSavings || 0) >= 0 ? 'text-indigo-300' : 'text-amber-300'}`}>
                {(daily.netSavings || 0) >= 0 ? '+' : '-'}{currency}{Math.abs(daily.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                {(daily.netSavings || 0) >= 0 ? 'Surplus retained today' : 'Deficit today'}
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Vault Deposited</span>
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

          {/* Interactive Day Pie Chart & Category-Filtered Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <CategoryPieChart
                categories={daily.categories || []}
                currency={currency}
                title="Day's Category Pie"
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
            </div>

            <div className="lg:col-span-2">
              <AnalyticsTransactionsPanel
                transactions={daily.transactions || []}
                selectedCategory={selectedCategory}
                onClearCategory={() => setSelectedCategory(null)}
                title={`Transactions on ${selectedDate ? formatCalendarDate(selectedDate, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) : 'Selected Day'}`}
                currency={currency}
                formatCalendarDate={formatCalendarDate}
                emptyText="No transactions recorded on this specific day."
              />
            </div>
          </div>

          <TargetAndCutCornersSection
            dailyTarget={dailyTarget}
            spendInsights={monthly.spendInsights}
            onOpenTargetModal={onOpenTargetModal}
            onSelectCategoryFilter={setSelectedCategory}
            currency={currency}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: WEEKLY ANALYSIS & WEEKLY TRANSACTIONS FILTER */}
      {/* ========================================================================= */}
      {viewMode === 'week' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Week Navigator Toolbar */}
          <div className="p-4 rounded-3xl bg-[#12162b]/80 border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <CalendarRange className="w-4 h-4 text-indigo-400" />
                <span>Week Window:</span>
              </span>
              <span className="text-xs font-black px-3 py-1 rounded-xl bg-indigo-500/20 text-indigo-200 border border-indigo-500/35">
                {weekly.startDate ? formatCalendarDate(weekly.startDate, { month: 'short', day: 'numeric' }) : '...'}
                {' — '}
                {weekly.endDate ? formatCalendarDate(weekly.endDate, { month: 'short', day: 'numeric', year: 'numeric' }) : '...'}
              </span>
              <button
                type="button"
                onClick={() => onChangeDate(getTodayStr())}
                className="px-2.5 py-1 rounded-xl text-xs font-bold border border-emerald-500/35 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 cursor-pointer"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => onChangeDate(getLastWeekDateStr())}
                className="px-2.5 py-1 rounded-xl text-xs font-bold border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Last Week
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeDate(shiftDateStr(selectedDate || getTodayStr(), -7))}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                autoComplete="off"
                value={selectedDate || getTodayStr()}
                onChange={(e) => onChangeDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold focus:outline-none focus:border-indigo-500 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => onChangeDate(shiftDateStr(selectedDate || getTodayStr(), 7))}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekly 4 Primary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Week Income</span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(weekly.income || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">7-day inflows</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Week Expenses</span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(weekly.expense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Avg {currency}{Math.round((weekly.expense || 0) / 7).toLocaleString('en-IN')} / day
              </p>
            </div>

            <div
              className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${(weekly.netSavings || 0) >= 0
                ? 'bg-indigo-500/10 border-indigo-500/20'
                : 'bg-amber-500/10 border-amber-500/20'
                }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${(weekly.netSavings || 0) >= 0 ? 'text-indigo-400' : 'text-amber-400'}`}>
                  Week Net
                </span>
                <div className={`p-1.5 rounded-lg ${(weekly.netSavings || 0) >= 0 ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-xl sm:text-2xl font-black font-mono-numbers ${(weekly.netSavings || 0) >= 0 ? 'text-indigo-300' : 'text-amber-300'}`}>
                {(weekly.netSavings || 0) >= 0 ? '+' : '-'}{currency}{Math.abs(weekly.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Weekly balance</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Vault Saved</span>
                <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-cyan-300 font-mono-numbers">
                {currency}{(weekly.saved || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Transferred to vault</p>
            </div>
          </div>

          {/* 7-Day Weekly Bar Chart (Mon..Sun) */}
          {weeklyBars.length > 0 && (
            <div className="p-5 sm:p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>Day-by-Day Weekly Cashflow (Tap any day to inspect)</span>
                </h3>
                {dailyTarget?.isActive && (
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    Daily Target: {currency}{dailyTarget.dailyAmount.toLocaleString('en-IN')}/day
                  </span>
                )}
              </div>

              <div className="h-48 flex items-end justify-between gap-2 pt-4 pb-1">
                {weeklyBars.map((b) => {
                  const incH = Math.max(4, Math.round((b.income / maxWeeklyBarVal) * 100));
                  const expH = Math.max(4, Math.round((b.expense / maxWeeklyBarVal) * 100));
                  const isToday = b.date === getTodayStr();
                  const overTarget = dailyTarget?.isActive && b.expense > dailyTarget.dailyAmount;

                  return (
                    <button
                      key={b.date}
                      type="button"
                      onClick={() => {
                        onChangeDate(b.date);
                        handleModeSwitch('day');
                      }}
                      className={`flex-1 flex flex-col items-center h-full justify-end p-1.5 rounded-xl cursor-pointer transition-all ${
                        isToday ? 'bg-indigo-500/15 border border-indigo-500/40' : 'hover:bg-white/5 border border-transparent'
                      }`}
                      title={`${b.date}: In +₹${b.income} | Out -₹${b.expense}`}
                    >
                      <div className="w-full flex items-end justify-center gap-1 h-32">
                        <div
                          style={{ height: `${b.income > 0 ? incH : 3}%` }}
                          className="w-2.5 sm:w-3.5 bg-emerald-500/80 rounded-t-sm"
                        />
                        <div
                          style={{ height: `${b.expense > 0 ? expH : 3}%` }}
                          className={`w-2.5 sm:w-3.5 rounded-t-sm ${overTarget ? 'bg-rose-500' : 'bg-amber-400'}`}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 mt-1.5">{b.label}</span>
                      <span className="text-[9px] text-slate-500 font-mono">{b.date.slice(8)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clickable Week Pie Chart + Filtered Week Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <CategoryPieChart
                categories={weekly.categories || []}
                currency={currency}
                title="Week Category Pie"
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
            </div>

            <div className="lg:col-span-2">
              <AnalyticsTransactionsPanel
                transactions={weekly.transactions || []}
                selectedCategory={selectedCategory}
                onClearCategory={() => setSelectedCategory(null)}
                title="Week Transactions"
                currency={currency}
                formatCalendarDate={formatCalendarDate}
                emptyText="No transactions recorded in this week."
              />
            </div>
          </div>

          <TargetAndCutCornersSection
            dailyTarget={dailyTarget}
            spendInsights={weekly.spendInsights || monthly.spendInsights}
            onOpenTargetModal={onOpenTargetModal}
            onSelectCategoryFilter={setSelectedCategory}
            currency={currency}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: MONTHLY DEEP-DIVE ANALYSIS */}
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
                onChange={(e) => {
                  setSelectedCategory(null);
                  onChangeMonth(parseInt(e.target.value, 10));
                }}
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
                onChange={(e) => {
                  setSelectedCategory(null);
                  onChangeYear(parseInt(e.target.value, 10));
                }}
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
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Total Income</span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(monthly.income || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Salary &amp; credits this month</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Total Expenses</span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(monthly.expense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Living costs &amp; debits</p>
            </div>

            <div className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${monthly.netSavings >= 0 ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-amber-500/10 border-amber-500/20'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${monthly.netSavings >= 0 ? 'text-indigo-400' : 'text-amber-400'}`}>
                  Net Surplus
                </span>
                <div className={`p-1.5 rounded-lg ${monthly.netSavings >= 0 ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-xl sm:text-2xl font-black font-mono-numbers ${monthly.netSavings >= 0 ? 'text-indigo-300' : 'text-amber-300'}`}>
                {monthly.netSavings >= 0 ? '+' : '-'}{currency}{Math.abs(monthly.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Savings rate: <strong className="text-white">{monthly.savingsRate || 0}%</strong>
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Vault Saved</span>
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

          {/* Daily Target Performance, Savings Till Next Salary & Cut-Corners Audit */}
          <TargetAndCutCornersSection
            dailyTarget={dailyTarget}
            spendInsights={monthly.spendInsights}
            onOpenTargetModal={onOpenTargetModal}
            onSelectCategoryFilter={setSelectedCategory}
            currency={currency}
          />

          {/* Interactive Monthly Spend Pie Chart + Filtered Monthly Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <CategoryPieChart
                categories={categories}
                currency={currency}
                title="Monthly Spend Pie Chart"
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
            </div>

            <div className="lg:col-span-2">
              <AnalyticsTransactionsPanel
                transactions={monthly.transactions || []}
                selectedCategory={selectedCategory}
                onClearCategory={() => setSelectedCategory(null)}
                title={`${currentMonthName} Transactions`}
                currency={currency}
                formatCalendarDate={formatCalendarDate}
                emptyText="No transactions recorded in this month."
              />
            </div>
          </div>

          {/* Cashflow Velocity, Burn Rate & Commitments Burden */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                Mandatory RD, LIC, &amp; EMI commitments pledged each cycle.
              </p>
            </div>
          </div>

          {/* 50/30/20 Rule Diagnostic & Top Outflows */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-400" />
                <span>50 / 30 / 20 Budget Diagnostic</span>
              </h3>

              <div className="space-y-3.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Needs &amp; Essentials (Target: ≤ 50%)</span>
                    <span className="font-bold text-amber-400 font-mono-numbers">{needsPct}% ({currency}{needsAmount.toLocaleString('en-IN')})</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${needsPct <= 50 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${Math.min(100, needsPct)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Wants &amp; Discretionary (Target: ≤ 30%)</span>
                    <span className="font-bold text-purple-400 font-mono-numbers">{wantsPct}% ({currency}{wantsAmount.toLocaleString('en-IN')})</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${wantsPct <= 30 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, wantsPct)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">Savings &amp; Growth (Target: ≥ 20%)</span>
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

            <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Largest Outflows This Month</span>
              </h3>

              {topExpenses.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No expense transactions recorded yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {topExpenses.map((t, idx) => (
                    <div key={t.id || idx} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{t.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                          {t.transaction_date ? formatCalendarDate(t.transaction_date) : 'This month'}
                          {t.category_name && <span className="ml-1 text-indigo-300">• {t.category_name}</span>}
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

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 4: YEARLY OVERVIEW & 12-MONTH TREND */}
      {/* ========================================================================= */}
      {viewMode === 'year' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Year Selector Toolbar */}
          <div className="flex items-center justify-between p-4 rounded-3xl bg-[#12162b]/80 border border-white/10 shadow-lg">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Annual Statement Year:</span>
            </span>
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedCategory(null);
                onChangeYear(parseInt(e.target.value, 10));
              }}
              className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y} className="bg-[#12162b]">
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Annual 4 Primary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Total Annual Income</span>
                <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers">
                +{currency}{(yearly.totalIncome || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Cumulative inflows for {selectedYear}</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Total Annual Outflows</span>
                <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers">
                -{currency}{(yearly.totalExpense || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Total spending for {selectedYear}</p>
            </div>

            <div className={`p-4 sm:p-5 rounded-2xl border shadow-sm ${(yearly.netSavings || 0) >= 0 ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-amber-500/10 border-amber-500/20'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${(yearly.netSavings || 0) >= 0 ? 'text-indigo-400' : 'text-amber-400'}`}>
                  Annual Net Savings
                </span>
                <div className={`p-1.5 rounded-lg ${(yearly.netSavings || 0) >= 0 ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-xl sm:text-2xl font-black font-mono-numbers ${(yearly.netSavings || 0) >= 0 ? 'text-indigo-300' : 'text-amber-300'}`}>
                {(yearly.netSavings || 0) >= 0 ? '+' : '-'}{currency}{Math.abs(yearly.netSavings || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Net accumulated over 12 months</p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Vault Saved ({selectedYear})</span>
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

          {/* Clickable Annual Category Pie + Annual Filtered Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <CategoryPieChart
                categories={yearly.categories || []}
                currency={currency}
                title={`Annual Pie (${selectedYear})`}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
              />
            </div>

            <div className="lg:col-span-2">
              <AnalyticsTransactionsPanel
                transactions={yearly.transactions || []}
                selectedCategory={selectedCategory}
                onClearCategory={() => setSelectedCategory(null)}
                title={`${selectedYear} Transactions`}
                currency={currency}
                formatCalendarDate={formatCalendarDate}
                emptyText={`No transactions recorded in ${selectedYear}.`}
              />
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
                      handleModeSwitch('month');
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
                    <span className={`text-[10px] font-bold mt-2 truncate ${isSelected ? 'text-indigo-400 font-extrabold' : 'text-slate-400'}`}>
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
                      handleModeSwitch('month');
                    }}
                    className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {m.month}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${net >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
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
