import React from 'react';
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
} from 'lucide-react';

export const AnalyticsView = ({
  analyticsData,
  selectedYear,
  selectedMonth,
  onChangeYear,
  onChangeMonth,
}) => {
  const currency = '₹';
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

  // Find max value in yearly trend for proportional bar heights
  const maxYearlyValue = Math.max(
    ...monthlyTrend.map((m) => Math.max(m.income, m.expense)),
    1000
  );

  // 50/30/20 Rule Estimator from categorized expenses
  const needsKeywords = ['rent', 'house', 'housing', 'bill', 'utilities', 'grocery', 'groceries', 'transport', 'fuel', 'medical', 'health'];
  const wantsKeywords = ['food', 'dining', 'party', 'entertainment', 'shopping', 'personal', 'music', 'gift'];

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
      
      {/* 1. Header & Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-[#12162b]/90 border border-white/10 shadow-xl backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-indigo-600/30">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                Financial Intelligence & Deep KPI Cockpit
              </h2>
              <p className="text-xs text-slate-400">
                Cashflow pace, burn rates, runway index, and 50/30/20 budget diagnostic
              </p>
            </div>
          </div>
        </div>

        {/* Month & Year Selectors */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <select
            value={selectedMonth}
            onChange={(e) => onChangeMonth(parseInt(e.target.value, 10))}
            className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-indigo-500"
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
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-indigo-500"
          >
            {[2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y} className="bg-[#12162b]">
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Executive Financial Health Score Banner */}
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
              <p className="text-[10px] text-cyan-400 uppercase font-bold">Vault Safety Buffer</p>
              <p className="text-base sm:text-lg font-black text-cyan-300 font-mono-numbers mt-0.5">
                {currency}{(kpis.vaultBalance || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Primary Monthly Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Month Credits / Income */}
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-400 uppercase">
            <span>Total Income</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-300 font-mono-numbers mt-2">
            {currency}{(monthly.income || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Salary + Inflows</p>
        </div>

        {/* Month Debits / Expenses */}
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-rose-400 uppercase">
            <span>Total Debits</span>
            <ArrowDownRight className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-rose-300 font-mono-numbers mt-2">
            {currency}{(monthly.expense || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">All Recorded Outflows</p>
        </div>

        {/* Transferred to Vault */}
        <div className="p-4 sm:p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 shadow-sm">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-cyan-400 uppercase">
            <span>Vault Transfers</span>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-cyan-300 font-mono-numbers mt-2">
            {currency}{(monthly.saved || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">Transferred to Buffer</p>
        </div>

        {/* Net Savings Rate */}
        <div className="p-4 sm:p-5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-sm">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-indigo-400 uppercase">
            <span>Savings Rate</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-indigo-300 font-mono-numbers mt-2">
            {monthly.savingsRate || 0}%
          </p>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1">
            Net: {currency}{(monthly.netSavings || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* 4. Deep-Dive Financial KPI Dashboards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* KPI 1: Daily Burn Rate & Month-End Projected Spend */}
        <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>Daily Burn Rate & Pace</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-mono font-bold">
              {kpis.elapsedDays || 1} Days Active
            </span>
          </div>

          <div className="pt-1">
            <p className="text-2xl font-black text-white font-mono-numbers">
              {currency}{(kpis.dailyBurnRate || 0).toLocaleString('en-IN')}
              <span className="text-xs text-slate-400 font-normal"> / day</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Projected month-end spend at this pace: <strong className="text-amber-300 font-mono">{currency}{(kpis.projectedMonthEndExpense || 0).toLocaleString('en-IN')}</strong>
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Days Left in Month:</span>
            <strong className="text-white font-mono">{kpis.remainingDays || 0} Days</strong>
          </div>
        </div>

        {/* KPI 2: Safety Vault Runway (Months of Survival) */}
        <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Emergency Vault Runway</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold">
              Survival Index
            </span>
          </div>

          <div className="pt-1">
            <p className="text-2xl font-black text-cyan-300 font-mono-numbers">
              {kpis.emergencyRunwayMonths || 0}
              <span className="text-xs text-slate-400 font-normal"> Months</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              You can survive {kpis.emergencyRunwayMonths || 0} months with zero income based on current vault balance ({currency}{(kpis.vaultBalance || 0).toLocaleString('en-IN')}).
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Recommended Target:</span>
            <strong className="text-emerald-400 font-bold">3 - 6 Months Buffer</strong>
          </div>
        </div>

        {/* KPI 3: Fixed RD, LIC & EMI Burden Ratio */}
        <div className="p-5 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-purple-400" />
              <span>Commitment Load Ratio</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono font-bold">
              RD, LIC & EMIs
            </span>
          </div>

          <div className="pt-1">
            <p className="text-2xl font-black text-purple-300 font-mono-numbers">
              {kpis.commitmentBurdenRatio || 0}%
              <span className="text-xs text-slate-400 font-normal"> of Income</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Active commitments: <strong className="text-white font-mono">{currency}{(kpis.fixedCommitments || 0).toLocaleString('en-IN')} / month</strong>
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Discretionary Free Cash:</span>
            <strong className="text-emerald-400 font-mono">{currency}{Math.max(0, (monthly.income || 0) - (kpis.fixedCommitments || 0)).toLocaleString('en-IN')}</strong>
          </div>
        </div>

      </div>

      {/* 5. 50/30/20 Budgeting Rule Diagnostic */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>50 / 30 / 20 Budget Health Diagnostic</span>
            </h3>
            <p className="text-xs text-slate-400">
              Comparing your real spending against the benchmark: 50% Needs, 30% Wants, 20% Savings.
            </p>
          </div>
          <span className="text-xs text-indigo-400 font-bold self-start sm:self-auto">
            Month: {currentMonthName}
          </span>
        </div>

        {/* 3 Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {/* Needs */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Needs (Target: ≤50%)</span>
              <span className="font-mono font-bold text-cyan-300">{needsPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, needsPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Total: {currency}{needsAmount.toLocaleString('en-IN')} (Housing, Groceries, Bills, Transport)
            </p>
          </div>

          {/* Wants */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Wants (Target: ≤30%)</span>
              <span className="font-mono font-bold text-pink-300">{wantsPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-pink-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, wantsPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Total: {currency}{wantsAmount.toLocaleString('en-IN')} (Dining, Shopping, Party, Leisure)
            </p>
          </div>

          {/* Savings */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Savings & Wealth (Target: ≥20%)</span>
              <span className="font-mono font-bold text-emerald-300">{savingsPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, savingsPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Net Saved: {currency}{(monthly.netSavings > 0 ? monthly.netSavings : 0).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* 6. Main Analysis Grid: Category Breakdown + Peak Expense Outflows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Breakdown (Donut-style list) */}
        <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-pink-400" />
            <span>Category Breakdown ({currentMonthName})</span>
          </h3>

          {categories.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">No categorized expenses this month.</p>
          ) : (
            <div className="space-y-3.5 max-h-[320px] overflow-y-auto pr-1">
              {categories.map((c, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color || '#6366f1' }} />
                      {c.category}
                    </span>
                    <span className="font-mono-numbers text-slate-300 font-bold">
                      {currency}{parseFloat(c.amount).toLocaleString('en-IN')} ({c.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${c.percentage}%`,
                        backgroundColor: c.color || '#6366f1',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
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
            <div className="space-y-2.5">
              {topExpenses.map((t, idx) => (
                <div key={t.id || idx} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white leading-tight">{t.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {t.transaction_date ? new Date(t.transaction_date).toLocaleDateString() : 'This month'}
                      {t.notes && <span className="italic ml-1 text-slate-500">"{t.notes}"</span>}
                    </p>
                  </div>
                  <span className="text-sm font-black text-rose-400 font-mono-numbers">
                    -{currency}{parseFloat(t.amount).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 12-Month Yearly Cashflow Trend Chart */}
        <div className="p-6 rounded-3xl bg-[#12162b]/80 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>12-Month Cashflow ({selectedYear})</span>
            </h3>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-sm bg-emerald-500" /> Income
              </span>
              <span className="flex items-center gap-1 text-rose-400">
                <span className="w-2 h-2 rounded-sm bg-rose-500" /> Expense
              </span>
            </div>
          </div>

          {/* Bar Chart Container */}
          <div className="h-52 flex items-end justify-between gap-1 pt-4 pb-1">
            {monthlyTrend.map((m, idx) => {
              const incomeHeight = Math.max(6, Math.round((m.income / maxYearlyValue) * 100));
              const expenseHeight = Math.max(6, Math.round((m.expense / maxYearlyValue) * 100));
              const isSelected = m.monthNum === selectedMonth;

              return (
                <div
                  key={idx}
                  onClick={() => onChangeMonth(m.monthNum)}
                  className={`flex-1 flex flex-col items-center h-full justify-end cursor-pointer group transition-all p-0.5 rounded-lg ${
                    isSelected ? 'bg-indigo-500/20 border border-indigo-500/40' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="w-full flex items-end justify-center gap-0.5 h-36">
                    <div
                      style={{ height: `${m.income > 0 ? incomeHeight : 4}%` }}
                      className="w-1.5 sm:w-2 bg-emerald-500 rounded-t-sm transition-all group-hover:brightness-125"
                      title={`${m.month} Income: ₹${m.income.toLocaleString('en-IN')}`}
                    />
                    <div
                      style={{ height: `${m.expense > 0 ? expenseHeight : 4}%` }}
                      className="w-1.5 sm:w-2 bg-rose-500 rounded-t-sm transition-all group-hover:brightness-125"
                      title={`${m.month} Expense: ₹${m.expense.toLocaleString('en-IN')}`}
                    />
                  </div>
                  <span
                    className={`text-[9px] font-bold mt-1.5 ${
                      isSelected ? 'text-indigo-400 font-extrabold' : 'text-slate-400'
                    }`}
                  >
                    {m.month[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span>Year Income: <strong className="text-emerald-400 font-mono">{currency}{(yearly.totalIncome || 0).toLocaleString('en-IN')}</strong></span>
            <span>Year Net: <strong className="text-indigo-300 font-mono">{currency}{(yearly.netSavings || 0).toLocaleString('en-IN')}</strong></span>
          </div>

        </div>

      </div>

    </div>
  );
};
