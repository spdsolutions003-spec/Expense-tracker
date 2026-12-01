import React, { useState, useEffect } from 'react';
import {
  X,
  CalendarClock,
  ShieldCheck,
  Landmark,
  PiggyBank,
  Banknote,
  TrendingUp,
  History,
  Calendar,
  Check,
  Loader2,
  Tag,
} from 'lucide-react';
import { getDefaultCommitmentCategoryId } from '../../utils/categoryDefaults';

export const NewCommitmentModal = ({ isOpen, onClose, onAdd, accounts = [], categories = [] }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('rd');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [yearlyMonth, setYearlyMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedCustomMonths, setSelectedCustomMonths] = useState([new Date().getMonth() + 1]);
  const [dueDay, setDueDay] = useState(5);
  const [totalInstallments, setTotalInstallments] = useState(24);
  const [interestRate, setInterestRate] = useState(7.1);
  const [alreadyPaidMonths, setAlreadyPaidMonths] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [policyOrLoanNumber, setPolicyOrLoanNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setType('rd');
      setCategoryId(getDefaultCommitmentCategoryId(categories, 'rd'));
      setAmount('');
      setFrequency('monthly');
      setYearlyMonth(new Date().getMonth() + 1);
      setSelectedCustomMonths([new Date().getMonth() + 1]);
      setDueDay(5);
      setTotalInstallments(24);
      setInterestRate(7.1);
      setAlreadyPaidMonths('');
      setPolicyOrLoanNumber('');
      setNotes('');
      if (accounts && accounts.length > 0) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts, categories]);

  if (!isOpen) return null;

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const handleTypeSelect = (selectedType) => {
    setType(selectedType);
    setCategoryId(getDefaultCommitmentCategoryId(categories, selectedType));
    if (selectedType === 'sip') setInterestRate(12.0);
    else if (selectedType === 'rd') setInterestRate(7.1);
    else if (selectedType === 'lic') {
      setInterestRate(6.0);
      setFrequency('yearly'); // LIC policies are frequently yearly / half-yearly
    } else if (selectedType === 'loan_emi') setInterestRate(9.5);
  };

  const monthsList = [
    { num: 1, name: 'Jan', full: 'January' },
    { num: 2, name: 'Feb', full: 'February' },
    { num: 3, name: 'Mar', full: 'March' },
    { num: 4, name: 'Apr', full: 'April' },
    { num: 5, name: 'May', full: 'May' },
    { num: 6, name: 'Jun', full: 'June' },
    { num: 7, name: 'Jul', full: 'July' },
    { num: 8, name: 'Aug', full: 'August' },
    { num: 9, name: 'Sep', full: 'September' },
    { num: 10, name: 'Oct', full: 'October' },
    { num: 11, name: 'Nov', full: 'November' },
    { num: 12, name: 'Dec', full: 'December' },
  ];

  const toggleCustomMonth = (monthNum) => {
    if (selectedCustomMonths.includes(monthNum)) {
      if (selectedCustomMonths.length > 1) {
        setSelectedCustomMonths(selectedCustomMonths.filter((m) => m !== monthNum));
      }
    } else {
      setSelectedCustomMonths([...selectedCustomMonths, monthNum].sort((a, b) => a - b));
    }
  };

  // Compute due_months string based on frequency
  let dueMonthsString = 'all';
  if (frequency === 'yearly') {
    dueMonthsString = String(yearlyMonth);
  } else if (frequency === 'half_yearly') {
    // 6-month offset
    const nextHalf = ((yearlyMonth + 5) % 12) + 1;
    dueMonthsString = `${yearlyMonth},${nextHalf}`;
  } else if (frequency === 'quarterly') {
    // 3-month cycle
    const qMonths = [0, 3, 6, 9].map((offset) => ((yearlyMonth - 1 + offset) % 12) + 1).sort((a, b) => a - b);
    dueMonthsString = qMonths.join(',');
  } else if (frequency === 'custom') {
    dueMonthsString = selectedCustomMonths.join(',');
  }

  // Live calculation for preview
  const numP = parseFloat(amount) || 0;
  const numMonths = parseInt(totalInstallments, 10) || 0;
  const numRate = parseFloat(interestRate) || 0;
  const numPaidMonths = parseInt(alreadyPaidMonths, 10) || 0;
  const alreadyDepositedMoney = numPaidMonths * numP;

  let livePreview = null;
  if (numP > 0 && numMonths > 0) {
    if (type === 'rd') {
      let mat = 0;
      for (let k = 1; k <= numMonths; k++) {
        mat += numP * Math.pow(1 + numRate / 400, (numMonths - k + 1) / 3);
      }
      const dep = numP * numMonths;
      const interest = Math.max(0, mat - dep);
      livePreview = {
        deposited: Math.round(dep),
        interest: Math.round(interest),
        total: Math.round(mat),
      };
    } else if (type === 'sip') {
      const i = (numRate / 100) / 12;
      const dep = numP * numMonths;
      let mat = dep;
      if (i > 0) {
        mat = numP * ((Math.pow(1 + i, numMonths) - 1) / i) * (1 + i);
      }
      const interest = Math.max(0, mat - dep);
      livePreview = {
        deposited: Math.round(dep),
        interest: Math.round(interest),
        total: Math.round(mat),
      };
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    setLoading(true);
    await onAdd({
      title: title.trim(),
      type,
      category_id: categoryId ? parseInt(categoryId, 10) : null,
      amount: parseFloat(amount),
      frequency,
      due_day: parseInt(dueDay, 10) || 5,
      due_months: dueMonthsString,
      total_installments: parseInt(totalInstallments, 10) || 24,
      already_paid_months: numPaidMonths,
      previous_credit: alreadyDepositedMoney,
      interest_rate: parseFloat(interestRate) || 7.1,
      account_id: accountId || accounts[0]?.id,
      policy_or_loan_number: policyOrLoanNumber.trim() || null,
      notes: notes.trim() || null,
    });
    setLoading(false);
    onClose();
  };

  const commitmentTypes = [
    { id: 'rd', label: 'RD (Recurring Deposit)', icon: PiggyBank, color: 'text-amber-400 bg-amber-500/15 border-amber-500/30' },
    { id: 'sip', label: 'SIP / Investment', icon: TrendingUp, color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' },
    { id: 'lic', label: 'LIC / Insurance', icon: ShieldCheck, color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
    { id: 'loan_emi', label: 'Loan EMI', icon: Banknote, color: 'text-rose-400 bg-rose-500/15 border-rose-500/30' },
    { id: 'bill', label: 'Recurring Bill', icon: Landmark, color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md">
      {/* Fixed Viewport Modal Container */}
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col rounded-3xl bg-[#141829] border border-indigo-500/40 shadow-2xl overflow-hidden animate-in zoom-in-95">
        
        {/* Fixed Header */}
        <div className="flex-shrink-0 px-4 sm:px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#111424]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-amber-500/20 to-purple-500/20 text-amber-400 border border-amber-500/30">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-sm sm:text-base leading-tight">
                New RD, SIP, LIC or Loan EMI
              </h3>
              <p className="text-[11px] text-slate-400">
                Track tenures, compound interests, and custom payment schedules
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="commitment-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5"
          autoComplete="off"
        >
          {/* 1. Type Selector Pills */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Select Commitment Type
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {commitmentTypes.map((t) => {
                const Icon = t.icon;
                const isSelected = type === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTypeSelect(t.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                      isSelected
                        ? `${t.color} shadow-md scale-[1.02]`
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Title & Linked Bank Account */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Title / Name
              </label>
              <input
                type="text"
                required
                autoComplete="off"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Deduct From Bank Account
              </label>
              <select
                required
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#141829]">
                    {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2B. Transaction Category for Every Paid Due */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>Debit Transaction Category (Applied automatically when paying dues)</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-amber-500/30 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="" className="bg-[#141829]">Auto-Categorize by Type</option>
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#141829]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Installment Amount & Payment Frequency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Installment Amount (₹)
              </label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                required
                autoComplete="off"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-amber-300 font-mono-numbers text-base font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Payment Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="monthly" className="bg-[#141829]">Monthly (Every Month)</option>
                <option value="yearly" className="bg-[#141829]">Yearly (Once a Year • LIC / Annual Policy)</option>
                <option value="half_yearly" className="bg-[#141829]">Half-Yearly (Every 6 Months)</option>
                <option value="quarterly" className="bg-[#141829]">Quarterly (Every 3 Months)</option>
                <option value="custom" className="bg-[#141829]">Particular Months Only (Custom Schedule)</option>
              </select>
            </div>
          </div>

          {/* 3B. Particular Due Month Schedule (Conditional for Yearly / Half-Yearly / Custom) */}
          {frequency === 'yearly' && (
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <label className="block text-[11px] font-bold text-emerald-300 uppercase">
                Which Month of the Year is this Due? (e.g. LIC Policy Month)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {monthsList.map((m) => (
                  <button
                    key={m.num}
                    type="button"
                    onClick={() => setYearlyMonth(m.num)}
                    className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      yearlyMonth === m.num
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-300 shadow-md'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Due every year in <strong className="text-emerald-300">{monthsList.find((m) => m.num === yearlyMonth)?.full}</strong> on Day {dueDay}.
              </p>
            </div>
          )}

          {frequency === 'custom' && (
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <label className="block text-[11px] font-bold text-indigo-300 uppercase">
                Select Particular Months When Payment is Due (Tap to toggle)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                {monthsList.map((m) => {
                  const isSelected = selectedCustomMonths.includes(m.num);
                  return (
                    <button
                      key={m.num}
                      type="button"
                      onClick={() => toggleCustomMonth(m.num)}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        isSelected
                          ? 'border-indigo-400 bg-indigo-500/30 text-indigo-200 shadow-md'
                          : 'border-white/10 bg-white/5 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Due in {selectedCustomMonths.map((m) => monthsList.find((x) => x.num === m)?.name).join(', ')} ({selectedCustomMonths.length} payments/year).
              </p>
            </div>
          )}

          {/* 4. Total Tenure & Due Day */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-300 uppercase">
                  Total Tenure (Installments / Months)
                </label>
                <span className="text-[10px] text-indigo-400 font-mono font-bold">
                  {Math.round((totalInstallments / 12) * 10) / 10} Yrs
                </span>
              </div>
              <div className="flex items-center gap-1 mb-1.5">
                {[
                  { label: '1Y', count: 12 },
                  { label: '2Y', count: 24 },
                  { label: '3Y', count: 36 },
                  { label: '5Y', count: 60 },
                ].map((pill) => (
                  <button
                    key={pill.count}
                    type="button"
                    onClick={() => setTotalInstallments(pill.count)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
                      totalInstallments === pill.count
                        ? 'border-indigo-500 bg-indigo-500/25 text-indigo-300'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="1"
                max="360"
                required
                autoComplete="off"
                value={totalInstallments}
                onChange={(e) => setTotalInstallments(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-numbers text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Due Day of the Month
              </label>
              <input
                type="number"
                min="1"
                max="31"
                required
                autoComplete="off"
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-numbers text-white focus:outline-none focus:border-indigo-500 mt-5"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">e.g. 5 means 5th of the due month</span>
            </div>
          </div>

          {/* 5. Interest Rate & Months Already Paid (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Interest Rate */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-300 uppercase">
                  {type === 'sip' ? 'Expected Return (% p.a.)' : 'Interest Rate (% p.a.)'}
                </label>
                <span className="text-[10px] text-amber-300 font-mono font-bold">
                  {interestRate}%
                </span>
              </div>
              <div className="flex items-center gap-1 mb-1.5">
                {(type === 'sip'
                  ? [
                      { label: '10%', val: 10.0 },
                      { label: '12%', val: 12.0 },
                      { label: '15%', val: 15.0 },
                    ]
                  : [
                      { label: '6.8%', val: 6.8 },
                      { label: '7.1%', val: 7.1 },
                      { label: '7.5%', val: 7.5 },
                    ]
                ).map((r) => (
                  <button
                    key={r.val}
                    type="button"
                    onClick={() => setInterestRate(r.val)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
                      interestRate === r.val
                        ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                required
                autoComplete="off"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-numbers text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Months Already Paid (Optional) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-300 uppercase flex items-center gap-1">
                  <History className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Months Already Paid</span>
                </label>
                <span className="text-[10px] text-slate-400 font-medium">Optional</span>
              </div>
              <p className="text-[10px] text-slate-400 mb-1.5">
                How many months previously paid before today
              </p>
              <input
                type="number"
                min="0"
                max={totalInstallments}
                autoComplete="off"
                value={alreadyPaidMonths}
                onChange={(e) => setAlreadyPaidMonths(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white/5 border border-cyan-500/30 text-xs font-mono-numbers text-cyan-300 focus:outline-none focus:border-cyan-400"
              />
              {numPaidMonths > 0 && numP > 0 && (
                <span className="text-[10px] text-cyan-400 mt-1 block font-semibold">
                  ✓ ₹{alreadyDepositedMoney.toLocaleString('en-IN')} already deposited ({numPaidMonths} of {totalInstallments} paid, {Math.max(0, numMonths - numPaidMonths)} left)
                </span>
              )}
            </div>
          </div>

          {/* 6. Policy / Loan # & Notes (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Policy / Account # (Optional)
              </label>
              <input
                type="text"
                autoComplete="off"
                value={policyOrLoanNumber}
                onChange={(e) => setPolicyOrLoanNumber(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                autoComplete="off"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* 7. Live Maturity Preview Card */}
          {livePreview && (
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-amber-500/10 to-indigo-500/10 border border-emerald-500/25 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Calculated Maturity ({numMonths} Mos):</span>
                </span>
                <span className="text-amber-300 font-mono text-[11px]">@{numRate}% p.a.</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-0.5">
                <div className="p-1.5 rounded-xl bg-black/40 border border-white/5">
                  <p className="text-[9px] text-slate-400 uppercase font-semibold">Deposited</p>
                  <p className="text-xs font-bold text-white font-mono-numbers mt-0.5">
                    ₹{livePreview.deposited.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
                  <p className="text-[9px] text-emerald-400 uppercase font-bold">Interest Profit</p>
                  <p className="text-xs font-black text-emerald-300 font-mono-numbers mt-0.5">
                    +₹{livePreview.interest.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="p-1.5 rounded-xl bg-amber-950/40 border border-amber-500/30">
                  <p className="text-[9px] text-amber-400 uppercase font-bold">Total Maturity</p>
                  <p className="text-xs font-black text-amber-300 font-mono-numbers mt-0.5">
                    ₹{livePreview.total.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Fixed Sticky Footer */}
        <div className="flex-shrink-0 p-3 sm:p-4 border-t border-white/10 bg-[#0e1224] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 font-bold text-xs transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="commitment-form"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
            <span>{loading ? 'Creating Commitment...' : 'Create Recurring Commitment'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
