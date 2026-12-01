import React, { useState } from 'react';
import {
  CalendarClock,
  PlusCircle,
  ShieldCheck,
  PiggyBank,
  Banknote,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Landmark,
  Trash2,
  CreditCard,
  Calendar,
  Check,
  Loader2,
  Tag,
  X,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';
import { getDefaultCommitmentCategoryId } from '../utils/categoryDefaults';

export const CommitmentsManager = ({
  commitments = [],
  summary = {},
  accounts = [],
  categories = [],
  onOpenNewCommitment,
  onPayInstallment,
  onDeleteCommitment,
}) => {
  const currency = '₹';
  const [filter, setFilter] = useState('all');
  const [payingId, setPayingId] = useState(null);
  const [payTarget, setPayTarget] = useState(null);
  const [payCategoryId, setPayCategoryId] = useState('');
  const [payAccountId, setPayAccountId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const typeConfig = {
    rd: { label: 'Recurring Deposit', icon: PiggyBank, color: 'text-amber-400 bg-amber-500/15 border-amber-500/30' },
    lic: { label: 'LIC / Insurance', icon: ShieldCheck, color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
    loan_emi: { label: 'Loan EMI', icon: Banknote, color: 'text-rose-400 bg-rose-500/15 border-rose-500/30' },
    sip: { label: 'SIP / Investment', icon: TrendingUp, color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' },
    bill: { label: 'Recurring Bill', icon: Landmark, color: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30' },
    other: { label: 'Commitment', icon: CalendarClock, color: 'text-purple-400 bg-purple-500/15 border-purple-500/30' },
  };

  const filtered = commitments.filter((c) => {
    if (filter === 'rd') return c.type === 'rd';
    if (filter === 'sip') return c.type === 'sip';
    if (filter === 'lic') return c.type === 'lic';
    if (filter === 'loan_emi') return c.type === 'loan_emi';
    if (filter === 'pending') return !c.is_paid_this_month && c.status === 'active';
    return true;
  });

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const handlePay = (c) => {
    if (payingId) return;
    setPayTarget(c);
    setPayAccountId(c.account_id ? String(c.account_id) : (accounts[0]?.id ? String(accounts[0].id) : ''));
    setPayCategoryId(
      c.category_id ? String(c.category_id) : getDefaultCommitmentCategoryId(categories, c.type)
    );
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-5 sm:p-6 shadow-xl space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
            <CalendarClock className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>RD, LIC & Loan EMIs Manager</span>
              {summary.pendingDueCount > 0 && (
                <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30 animate-pulse">
                  {summary.pendingDueCount} Due This Month
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400">
              Track recurring deposits, insurance policies, and monthly loan EMIs with payment status checkers.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenNewCommitment}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Add RD / LIC / Loan EMI</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 sm:p-3.5 rounded-2xl bg-white/5 border border-white/5">
          <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase font-semibold">Total Monthly Commitments</p>
          <p className="text-base sm:text-lg font-black text-white font-mono-numbers mt-1">
            {currency}{(summary.totalMonthlyObligation || 0).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-[10px] sm:text-[11px] text-emerald-400 uppercase font-semibold">Paid This Month</p>
          <p className="text-base sm:text-lg font-black text-emerald-300 font-mono-numbers mt-1">
            {currency}{(summary.paidThisMonth || 0).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20">
          <p className="text-[10px] sm:text-[11px] text-rose-400 uppercase font-semibold">Due to Pay This Month</p>
          <p className="text-base sm:text-lg font-black text-rose-300 font-mono-numbers mt-1">
            {currency}{(summary.dueThisMonth || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* RD & SIP Total Savings & Interest Portfolio Banner */}
      {(summary.totalPrincipalSaved > 0 || summary.totalInterestEarned > 0) && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#141b36] via-[#112429] to-[#1a1436] border border-emerald-500/30 shadow-lg space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" />
              <span>RD & SIP Wealth Portfolio (Savings + Compound Interests)</span>
            </div>
            <span className="text-[11px] text-slate-400">
              Principal saved and interest earned calculated separately
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <div className="p-3 rounded-xl bg-black/40 border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Total Principal Saved</p>
              <p className="text-sm sm:text-lg font-black text-white font-mono-numbers mt-0.5">
                {currency}{(summary.totalPrincipalSaved || 0).toLocaleString('en-IN')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
              <p className="text-[10px] text-emerald-400 uppercase font-bold">Total Interest Earned</p>
              <p className="text-sm sm:text-lg font-black text-emerald-300 font-mono-numbers mt-0.5">
                +{currency}{(summary.totalInterestEarned || 0).toLocaleString('en-IN')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30">
              <p className="text-[10px] text-cyan-400 uppercase font-bold">Current Wealth Value</p>
              <p className="text-sm sm:text-lg font-black text-cyan-300 font-mono-numbers mt-0.5">
                {currency}{(summary.totalAccumulatedWealth || 0).toLocaleString('en-IN')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30">
              <p className="text-[10px] text-amber-400 uppercase font-bold">Projected Maturity Total</p>
              <p className="text-sm sm:text-lg font-black text-amber-300 font-mono-numbers mt-0.5">
                {currency}{(summary.totalProjectedMaturity || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {[
          { id: 'all', label: `All (${commitments.length})` },
          { id: 'pending', label: `Pending This Month (${commitments.filter((c) => !c.is_paid_this_month && c.status === 'active').length})` },
          { id: 'rd', label: 'RDs' },
          { id: 'sip', label: 'SIPs & Investments' },
          { id: 'lic', label: 'LIC & Insurance' },
          { id: 'loan_emi', label: 'Loan EMIs' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filter === tab.id
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white/5 border border-white/5 text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Commitments List */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/10">
          <CalendarClock className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-300">No recurring commitments found</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Tap the button above to add a 2-Year RD, LIC Insurance Premium, or Bike/Home Loan EMI.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => {
            const conf = typeConfig[c.type] || typeConfig.other;
            const Icon = conf.icon;
            const isPaid = c.is_paid_this_month;
            const isCompleted = c.status === 'completed';
            const amount = parseFloat(c.amount || 0);
            const total = parseInt(c.total_installments, 10) || 0;
            const paid = parseInt(c.installments_paid, 10) || 0;

            return (
              <div
                key={c.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isCompleted
                    ? 'border-emerald-500/20 bg-emerald-950/10'
                    : isPaid
                    ? 'border-emerald-500/30 bg-[#0e211b]/50'
                    : 'border-white/10 bg-white/5 hover:border-amber-500/30'
                }`}
              >
                {/* Top Row: Type Badge + Payment Checker Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl border ${conf.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-extrabold text-sm sm:text-base text-white">{c.title}</h3>
                        {c.category_name && (
                          <span
                            className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider border"
                            style={{
                              backgroundColor: `${c.category_color || '#f59e0b'}20`,
                              color: c.category_color || '#fbbf24',
                              borderColor: `${c.category_color || '#f59e0b'}40`,
                            }}
                          >
                            {c.category_name}
                          </span>
                        )}
                        {c.due_months_display && c.due_months_display !== 'Monthly' && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-bold uppercase tracking-wider">
                            {c.frequency === 'yearly' ? 'Yearly' : 'Schedule'}: {c.due_months_display}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <CreditCard className="w-3 h-3 text-slate-500" />
                        <span>Deducted from: <strong className="text-slate-300">{c.account_name || 'Primary Bank'}</strong></span>
                      </span>
                    </div>
                  </div>

                  {/* Payment Checker Live Badge */}
                  {isCompleted ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Tenure Completed</span>
                    </span>
                  ) : isPaid ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 shadow-sm">
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>{c.next_due_label || 'Paid for this Month'}</span>
                    </span>
                  ) : c.is_due_now ? (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 animate-pulse">
                      <AlertCircle className="w-3 h-3 text-rose-400" />
                      <span>{c.next_due_label || `Due on Day ${c.due_day}`}</span>
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-indigo-400" />
                      <span>{c.next_due_label}</span>
                    </span>
                  )}
                </div>

                {/* Amount & Due Info */}
                <div className="mt-3.5 p-3 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Monthly Installment</p>
                    <p className="text-lg font-black text-amber-300 font-mono-numbers">
                      {currency}{amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Tenure Progress</p>
                    <p className="text-xs font-bold text-white font-mono-numbers">
                      {paid} of {total} Paid ({c.progress_percent}%)
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, c.progress_percent)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                    <span>Paid: {currency}{(paid * amount).toLocaleString('en-IN')}</span>
                    <span>Remaining: {currency}{c.remaining_amount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Savings & Interest Wealth Breakdown (Calculated Separately) */}
                {c.is_savings_or_investment && (
                  <div className="mt-3.5 p-3 rounded-2xl bg-[#090b14]/75 border border-emerald-500/25 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>{c.type === 'sip' ? 'SIP Returns & Growth' : 'RD Savings & Compound Interest'}:</span>
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold">
                        {c.interest_rate}% p.a.
                      </span>
                    </div>

                    {/* Current Accumulated Value Box */}
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center pt-0.5">
                      <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                        <p className="text-[9px] sm:text-[10px] text-slate-400 uppercase font-semibold">You Saved</p>
                        <p className="text-xs sm:text-sm font-bold text-white font-mono-numbers mt-0.5">
                          {currency}{(c.invested_so_far || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                        <p className="text-[9px] sm:text-[10px] text-emerald-400 uppercase font-bold">Interest Profit</p>
                        <p className="text-xs sm:text-sm font-black text-emerald-300 font-mono-numbers mt-0.5">
                          +{currency}{(c.interest_earned_so_far || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
                        <p className="text-[9px] sm:text-[10px] text-cyan-400 uppercase font-bold">Current Value</p>
                        <p className="text-xs sm:text-sm font-black text-cyan-300 font-mono-numbers mt-0.5">
                          {currency}{(c.current_wealth_value || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {/* Projected Maturity Breakdown Footer */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[10px] sm:text-[11px] pt-1.5 border-t border-white/10 text-slate-400 gap-1">
                      <span>Maturity ({total} Mos):</span>
                      <span className="font-mono text-slate-300">
                        Principal: <strong className="text-white">{currency}{(c.projected_investment || 0).toLocaleString('en-IN')}</strong> + Interest: <strong className="text-emerald-400">+{currency}{(c.projected_interest || 0).toLocaleString('en-IN')}</strong> = <strong className="text-amber-300 font-black">{currency}{(c.projected_maturity_value || 0).toLocaleString('en-IN')}</strong>
                      </span>
                    </div>
                  </div>
                )}

                {/* Account / Policy # & Notes */}
                {(c.policy_or_loan_number || c.notes || parseFloat(c.previous_credit) > 0) && (
                  <div className="mt-2 text-[11px] text-slate-400 space-y-0.5">
                    {parseFloat(c.previous_credit) > 0 && (
                      <p><span className="text-slate-500">Initial / Previous Deposit:</span> <strong className="text-cyan-300 font-mono">{currency}{parseFloat(c.previous_credit).toLocaleString('en-IN')}</strong></p>
                    )}
                    {c.policy_or_loan_number && (
                      <p><span className="text-slate-500">Ref / Policy #:</span> <strong className="text-indigo-300 font-mono">{c.policy_or_loan_number}</strong></p>
                    )}
                    {c.notes && <p className="italic text-slate-400">"{c.notes}"</p>}
                  </div>
                )}

                {/* Action Buttons: 1-Click Pay & Delete */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  {isCompleted ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>All installments settled</span>
                    </span>
                  ) : isPaid ? (
                    <button
                      disabled
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1.5 opacity-90 cursor-default"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Payment Completed for This Month</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={payingId === c.id}
                      onClick={() => handlePay(c)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {payingId === c.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Debiting...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{c.is_due_now ? `Pay Due (₹${amount.toLocaleString('en-IN')})` : `Pay Installment (₹${amount.toLocaleString('en-IN')})`}</span>
                        </>
                      )}
                    </button>
                  )}

                  {onDeleteCommitment && (
                    <button
                      type="button"
                      disabled={deletingId === c.id}
                      onClick={() => setDeleteTarget(c)}
                      className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                      title="Delete commitment"
                    >
                      {deletingId === c.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pay Installment & Categorize Modal */}
      {Boolean(payTarget) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-amber-500/40 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base">Pay Due & Categorize</h3>
                  <p className="text-xs text-slate-400">
                    Installment #{(payTarget.installments_paid || 0) + 1} of {payTarget.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { if (!payingId) setPayTarget(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Amount to Debit</p>
                <p className="text-xl font-black text-amber-300 font-mono-numbers">
                  {currency}{parseFloat(payTarget.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold uppercase">
                {payTarget.type?.replace('_', ' ')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span>Transaction Category</span>
              </label>
              <select
                value={payCategoryId}
                onChange={(e) => setPayCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-amber-500/30 text-xs text-white focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="" className="bg-[#141829]">Auto-Categorize ({payTarget.type?.toUpperCase()})</option>
                {expenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#141829]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
                <span>Debit From Bank Account</span>
              </label>
              <select
                value={payAccountId}
                onChange={(e) => setPayAccountId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#141829]">
                    {a.account_name} ({a.currency}{parseFloat(a.balance || 0).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={Boolean(payingId)}
                onClick={() => setPayTarget(null)}
                className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={payingId === payTarget.id}
                onClick={async () => {
                  if (!payTarget || payingId) return;
                  try {
                    setPayingId(payTarget.id);
                    await onPayInstallment(payTarget.id, {
                      category_id: payCategoryId ? parseInt(payCategoryId, 10) : null,
                      account_id: payAccountId ? parseInt(payAccountId, 10) : null,
                    });
                    setPayTarget(null);
                  } finally {
                    setPayingId(null);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {payingId === payTarget.id ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-black" />
                    <span>Paying...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm & Pay Due</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Commitment Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deletingId) setDeleteTarget(null);
        }}
        onConfirm={async () => {
          if (!deleteTarget || deletingId) return;
          try {
            setDeletingId(deleteTarget.id);
            await onDeleteCommitment(deleteTarget.id);
            setDeleteTarget(null);
          } finally {
            setDeletingId(null);
          }
        }}
        title="Delete Commitment"
        message="Are you sure you want to delete this recurring commitment? Past debit entries already recorded in your ledger will remain safe."
        itemTitle={deleteTarget?.title}
        itemAmount={deleteTarget ? parseFloat(deleteTarget.amount) : undefined}
        itemSubtitle={`${deleteTarget?.type?.toUpperCase()} • Tenure: ${deleteTarget?.total_tenure_months || 0} mos`}
        confirmText="Delete Commitment"
        variant="danger"
        loading={deletingId === deleteTarget?.id}
      />
    </div>
  );
};
