import React, { useState, useEffect } from 'react';
import {
  X,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  RotateCcw,
  Loader2,
  ArrowRight,
  Tag,
  Check,
  Wallet,
} from 'lucide-react';
import { getTodayDate } from '../../utils/date';

function addDaysLocal(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getEndOfMonthLocal(dateStr) {
  const [y, m] = dateStr.split('-').map(Number);
  const dt = new Date(y, m, 0);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getNextMonthFirstLocal(dateStr) {
  const [y, m] = dateStr.split('-').map(Number);
  const dt = new Date(y, m, 1);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export const DailyTargetModal = ({ isOpen, onClose, onSave, target, categories = [] }) => {
  const today = getTodayDate();
  const [dailyAmount, setDailyAmount] = useState('');
  const [carryForwardEnabled, setCarryForwardEnabled] = useState(true);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState('');
  const [nextSalaryDate, setNextSalaryDate] = useState(getNextMonthFirstLocal(today));
  const [expectedSalary, setExpectedSalary] = useState('');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  useEffect(() => {
    if (isOpen) {
      if (target && target.isConfigured) {
        setDailyAmount(target.dailyAmount ? String(target.dailyAmount) : '');
        setCarryForwardEnabled(target.carryForwardEnabled !== false);
        setStartDate(target.startDate || today);
        setEndDate(target.endDate || '');
        setNextSalaryDate(target.nextSalaryDate || getNextMonthFirstLocal(today));
        setExpectedSalary(target.expectedSalary > 0 ? String(target.expectedSalary) : '');
        setSelectedCategoryIds(Array.isArray(target.categoryIds) ? target.categoryIds.map(Number) : []);
        setIsActive(target.isActive !== false);
      } else {
        setDailyAmount('');
        setCarryForwardEnabled(true);
        setStartDate(today);
        setEndDate(getEndOfMonthLocal(today));
        setNextSalaryDate(target?.salaryProjection?.nextSalaryDate || getNextMonthFirstLocal(today));
        setExpectedSalary('');
        setSelectedCategoryIds([]);
        setIsActive(true);
      }
    }
  }, [isOpen, target, today]);

  if (!isOpen) return null;

  const firstOfMonth = `${today.slice(0, 8)}01`;
  const currency = '₹';

  const toggleCategory = (id) => {
    const numId = Number(id);
    setSelectedCategoryIds((prev) =>
      prev.includes(numId) ? prev.filter((x) => x !== numId) : [...prev, numId]
    );
  };

  const selectDailyEssentials = () => {
    const matched = expenseCategories
      .filter((c) => {
        const n = (c.name || '').toLowerCase();
        return n.includes('food') || n.includes('transport') || n.includes('petrol') || n.includes('fuel');
      })
      .map((c) => Number(c.id));
    setSelectedCategoryIds(matched);
  };

  // Live range preview calculation
  const numDaily = parseFloat(dailyAmount) || 0;
  let totalDaysPreview = 0;
  if (startDate && endDate && endDate >= startDate) {
    const [sy, sm, sd] = startDate.split('-').map(Number);
    const [ey, em, ed] = endDate.split('-').map(Number);
    totalDaysPreview = Math.floor((Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd)) / 86400000) + 1;
  }

  // Live Till-Next-Salary Savings Preview
  const salCtx = target?.salaryProjection || {};
  const effSalDate = nextSalaryDate && nextSalaryDate >= today ? nextSalaryDate : getNextMonthFirstLocal(today);
  const [ty, tm, td] = today.split('-').map(Number);
  const [sy2, sm2, sd2] = effSalDate.split('-').map(Number);
  const daysTillSalaryPreview = effSalDate === today
    ? 0
    : Math.max(0, Math.floor((Date.UTC(sy2, sm2 - 1, sd2) - Date.UTC(ty, tm - 1, td)) / 86400000));
  const totalBankBal = Number(salCtx.totalBankBalance || 0);
  const pendingComm = Number(salCtx.pendingCommitmentsDue || 0);
  const totalMonthlyComm = Number(salCtx.totalMonthlyCommitments || 0);
  const spendBudgetTillSalary = daysTillSalaryPreview * numDaily;
  const estLeftTillSalary = Math.round((totalBankBal - pendingComm - spendBudgetTillSalary) * 100) / 100;
  const effMonthlySal = parseFloat(expectedSalary) > 0 ? parseFloat(expectedSalary) : Number(salCtx.monthlySalaryEstimate || 0);
  const estMonthlyGoalSavings = effMonthlySal > 0
    ? Math.round((effMonthlySal - numDaily * 30 - totalMonthlyComm) * 100) / 100
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isActive && (!numDaily || numDaily <= 0)) return;

    setLoading(true);
    try {
      await onSave({
        daily_amount: numDaily || 0,
        carry_forward_enabled: carryForwardEnabled,
        start_date: startDate || today,
        end_date: endDate || null,
        next_salary_date: effSalDate,
        expected_salary: parseFloat(expectedSalary) || 0,
        category_ids: selectedCategoryIds,
        is_active: isActive,
        today,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const history = target?.history || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-3xl bg-[#141829] border border-cyan-500/35 shadow-2xl overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="flex-shrink-0 px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#101424]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Daily Spend Target &amp; Date Range</h3>
              <p className="text-xs text-slate-400">
                Set daily limit from Start Date to End Date with next-day carry-forward
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form id="daily-target-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4" autoComplete="off">
          {/* Enable / Active Toggle */}
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-white">Enable Daily Spend Target</p>
              <p className="text-[11px] text-slate-400">Alerts you when you reach or exceed today&apos;s max spend</p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 text-cyan-500 rounded bg-white/10 border-white/20 cursor-pointer"
            />
          </div>

          {/* Daily Amount Input + Quick Presets */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
              Daily Spend Target Limit (₹ per Day)
            </label>
            <div className="flex items-center gap-1.5 mb-2 flex-wrap">
              {[200, 300, 500, 1000, 1500, 2000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setDailyAmount(String(preset));
                    setIsActive(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    Number(dailyAmount) === preset
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  ₹{preset.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
            <input
              type="number"
              step="1"
              min="1"
              required={isActive}
              disabled={!isActive}
              placeholder="e.g. 500"
              value={dailyAmount}
              onChange={(e) => setDailyAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-cyan-500/30 text-cyan-300 font-mono-numbers text-xl font-black focus:outline-none focus:border-cyan-400 disabled:opacity-50"
            />
          </div>

          {/* Carry-Forward Toggle */}
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <TrendingUp className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-emerald-300">Carry Forward Unspent Amount to Next Day</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Save money today &rarr; get a 🎉 celebratory boost carried forward tomorrow until End Date!
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={carryForwardEnabled}
              onChange={(e) => setCarryForwardEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-500 rounded bg-white/10 border-white/20 cursor-pointer flex-shrink-0"
            />
          </div>

          {/* Start Date & End Date Window */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Target Period (Start &rarr; End Date)</span>
              </label>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setStartDate(today);
                    setEndDate(addDaysLocal(today, 6));
                  }}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-cyan-300 cursor-pointer"
                >
                  7 Days
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartDate(today);
                    setEndDate(addDaysLocal(today, 14));
                  }}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-cyan-300 cursor-pointer"
                >
                  15 Days
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartDate(firstOfMonth);
                    setEndDate(getEndOfMonthLocal(today));
                  }}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-indigo-300 cursor-pointer"
                >
                  Full Month
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartDate(today);
                    setEndDate('');
                  }}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer flex items-center gap-0.5"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Start Date</label>
                <input
                  type="date"
                  max={today}
                  value={startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate && nextStart > endDate) {
                      setEndDate(nextStart);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">End Date</label>
                  {endDate && (
                    <button
                      type="button"
                      onClick={() => setEndDate('')}
                      className="text-[10px] text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <input
                  type="date"
                  min={startDate || today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <p className="text-[10px] text-slate-400">
              {totalDaysPreview > 0 && numDaily > 0 ? (
                <span className="text-[11px] text-cyan-300 font-semibold block">
                  Moving across <strong>{totalDaysPreview} day(s)</strong> till <strong>{endDate}</strong> • Total Target Pool:{' '}
                  <strong>{currency}{(totalDaysPreview * numDaily).toLocaleString('en-IN')}</strong>
                </span>
              ) : (
                'Leave End Date empty for ongoing daily carry-forward, or pick an End Date to finish on that day.'
              )}
            </p>
          </div>

          {/* Categories Filter (e.g. Food, Transport, Petrol) */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span>Categories Checked Against Target</span>
              </label>
              <div className="flex items-center gap-1.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={selectDailyEssentials}
                  className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 cursor-pointer"
                >
                  Food &amp; Transport / Petrol
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategoryIds([])}
                  className={`px-2 py-0.5 rounded border cursor-pointer ${
                    selectedCategoryIds.length === 0
                      ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400/50'
                      : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/20'
                  }`}
                >
                  All Expenses
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
              {expenseCategories.map((cat) => {
                const active = selectedCategoryIds.includes(Number(cat.id));
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                      active
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-sm'
                        : 'bg-black/30 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 text-cyan-300" />}
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-slate-400">
              {selectedCategoryIds.length === 0
                ? 'Currently checking ALL expense categories. Tap categories above (e.g. Food & Dining, Transport & Fuel, Petrol & Fuel) to check only those.'
                : `Checking ONLY ${selectedCategoryIds.length} selected categor${selectedCategoryIds.length === 1 ? 'y' : 'ies'} (other debits like RD, EMI, Rent won't reduce this target).`}
            </p>
          </div>

          {/* Savings Till Next Salary Goal Calculator */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/50 via-emerald-950/30 to-[#141829] border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-bold text-emerald-300 uppercase flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                <span>Savings Till Next Salary Calculator</span>
              </label>
              <span className="text-[10px] font-mono font-bold text-cyan-300">
                {daysTillSalaryPreview}d until salary
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Next Salary Date
                </label>
                <input
                  type="date"
                  min={today}
                  value={nextSalaryDate}
                  onChange={(e) => setNextSalaryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Monthly Salary (₹ Optional)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder={salCtx.monthlySalaryEstimate ? `Auto: ₹${salCtx.monthlySalaryEstimate}` : 'e.g. 30000'}
                  value={expectedSalary}
                  onChange={(e) => setExpectedSalary(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs font-mono-numbers text-emerald-300 font-bold focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-center">
              <div className="p-2 rounded-xl bg-black/35 border border-white/5">
                <p className="text-[9px] text-slate-400 uppercase font-bold">Target Spend ({daysTillSalaryPreview}d)</p>
                <p className="text-xs font-black text-amber-300 font-mono-numbers mt-0.5">
                  -{currency}{spendBudgetTillSalary.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="p-2 rounded-xl bg-black/35 border border-white/5">
                <p className="text-[9px] text-slate-400 uppercase font-bold">Pending RD/EMIs</p>
                <p className="text-xs font-black text-rose-300 font-mono-numbers mt-0.5">
                  -{currency}{pendingComm.toLocaleString('en-IN')}
                </p>
              </div>
              <div className={`col-span-2 sm:col-span-1 p-2 rounded-xl border ${estLeftTillSalary >= 0 ? 'bg-emerald-500/15 border-emerald-500/35' : 'bg-rose-500/15 border-rose-500/35'}`}>
                <p className="text-[9px] text-slate-300 uppercase font-bold">Est. Saved Till Salary</p>
                <p className={`text-xs font-black font-mono-numbers mt-0.5 ${estLeftTillSalary >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {estLeftTillSalary >= 0 ? '+' : '-'}{currency}{Math.abs(estLeftTillSalary).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {effMonthlySal > 0 && (
              <p className="text-[11px] text-emerald-200 font-semibold">
                Full-Month Pace: At <strong>{currency}{numDaily.toLocaleString('en-IN')}/day</strong>, monthly target savings ={' '}
                <strong className={estMonthlyGoalSavings >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                  {estMonthlyGoalSavings >= 0 ? '+' : '-'}{currency}{Math.abs(estMonthlyGoalSavings).toLocaleString('en-IN')}/mo
                </strong>{' '}
                (Salary {currency}{effMonthlySal.toLocaleString('en-IN')} − Target − Commitments).
              </p>
            )}
          </div>

          {/* Live Status Summary if already active */}
          {target?.isActive && (
            <div
              className={`p-3.5 rounded-2xl border space-y-2 ${
                target.isExceeded || target.isLimitReached
                  ? 'bg-rose-500/15 border-rose-500/35'
                  : 'bg-cyan-500/10 border-cyan-500/25'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                {target.isExceeded ? (
                  <span className="text-lg leading-none" role="img" aria-label="cry">😭</span>
                ) : target.isLimitReached ? (
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                )}
                <span className={target.isExceeded || target.isLimitReached ? 'text-rose-200' : 'text-emerald-200'}>
                  {target.statusMessage}
                </span>
              </div>

              {history.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Recent Day-by-Day Carry-Forward Ledger
                  </p>
                  {history.map((h) => (
                    <div
                      key={h.date}
                      className="flex items-center justify-between text-[11px] p-2 rounded-xl bg-black/30 border border-white/5 gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-white">
                          {h.date === today ? 'Today' : h.date}
                          {h.carriedIn > 0 && (
                            <span className="text-[10px] text-emerald-400 ml-1.5 font-mono">
                              (+{currency}{h.carriedIn.toLocaleString('en-IN')} carried)
                            </span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Limit: {currency}{h.availableLimit.toLocaleString('en-IN')} • Spent: {currency}{h.spent.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {h.isExceeded ? (
                          <span className="text-[10px] font-black text-rose-400">
                            😢 Over {currency}{Math.abs(h.remaining).toLocaleString('en-IN')}
                          </span>
                        ) : h.isLimitReached ? (
                          <span className="text-[10px] font-black text-rose-300">Max Reached</span>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-300 flex items-center gap-0.5">
                            <ArrowRight className="w-3 h-3" />
                            <span>🎉 +{currency}{h.carryOut.toLocaleString('en-IN')}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex-shrink-0 p-4 border-t border-white/10 bg-[#0e1224] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 font-bold text-xs cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="daily-target-form"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{loading ? 'Saving...' : 'Save Daily Target'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
