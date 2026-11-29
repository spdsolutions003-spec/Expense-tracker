import React, { useState } from 'react';
import {
  HandHeart,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Phone,
  Calendar,
  BellRing,
  ArrowDownLeft,
  ArrowUpRight,
  UserCheck,
  CreditCard,
  Layers,
} from 'lucide-react';

export const HelpingHandManager = ({
  loans = [],
  summary = {},
  onOpenNewLoan,
  onOpenRepayLoan,
}) => {
  const [filterDirection, setFilterDirection] = useState('all'); // 'all' | 'lent' | 'borrowed'
  const currency = '₹';

  const filteredLoans = loans.filter((l) => {
    if (filterDirection === 'all') return true;
    return l.direction === filterDirection;
  });

  const activeCount = loans.filter((l) => l.status !== 'settled').length;

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-5 sm:p-6 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-indigo-600/30">
            <HandHeart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Helping Hand Loan & Borrow Manager</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                {activeCount} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Track money you lent to friends to collect back, and money you borrowed to return.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => onOpenNewLoan('lent')}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>+ Lent Money (Give Help)</span>
          </button>

          <button
            onClick={() => onOpenNewLoan('borrowed')}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>+ Borrowed Money (Got Help)</span>
          </button>
        </div>
      </div>

      {/* Two-Way Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Lent */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">
              Lent to Friends
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <p className="text-lg sm:text-xl font-black text-white font-mono-numbers">
            {currency}{(summary.totalLent || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Recovered: <span className="text-emerald-400 font-bold">{currency}{(summary.totalRecovered || 0).toLocaleString('en-IN')}</span>
          </p>
        </div>

        {/* Pending to Collect */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider">
              To Collect Back
            </span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="text-lg sm:text-xl font-black text-amber-300 font-mono-numbers">
            {currency}{(summary.totalPending || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Friends owe you</p>
        </div>

        {/* Total Borrowed */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider">
              Borrowed by You
            </span>
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-lg sm:text-xl font-black text-white font-mono-numbers">
            {currency}{(summary.totalBorrowed || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Returned: <span className="text-emerald-400 font-bold">{currency}{(summary.totalBorrowRepaid || 0).toLocaleString('en-IN')}</span>
          </p>
        </div>

        {/* Pending to Give Back */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-rose-400 uppercase font-bold tracking-wider">
              To Return / Pay Back
            </span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <p className="text-lg sm:text-xl font-black text-rose-300 font-mono-numbers">
            {currency}{(summary.totalBorrowPending || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">You owe friends</p>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/10 self-start w-fit text-xs font-bold">
        <button
          type="button"
          onClick={() => setFilterDirection('all')}
          className={`px-3 py-1.5 rounded-xl transition-all ${
            filterDirection === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          All Records ({loans.length})
        </button>

        <button
          type="button"
          onClick={() => setFilterDirection('lent')}
          className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
            filterDirection === 'lent'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ArrowUpRight className="w-3 h-3 text-indigo-400" />
          <span>Lent (They Owe Me)</span>
        </button>

        <button
          type="button"
          onClick={() => setFilterDirection('borrowed')}
          className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
            filterDirection === 'borrowed'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
          <span>Borrowed (I Owe Them)</span>
        </button>
      </div>

      {/* Loan Cards Grid */}
      {filteredLoans.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/10">
          <HandHeart className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-300">No records found</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Use the buttons above to record money you lent or borrowed to keep all debts synchronized with your bank accounts!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLoans.map((loan) => {
            const isLent = loan.direction === 'lent';
            const original = parseFloat(loan.original_amount);
            const repaid = parseFloat(loan.amount_repaid);
            const remaining = parseFloat(loan.remaining_amount);
            const progress = original > 0 ? Math.min(100, Math.round((repaid / original) * 100)) : 0;
            const isSettled = loan.status === 'settled';

            return (
              <div
                key={loan.id}
                className={`relative rounded-2xl p-4 sm:p-5 border transition-all ${
                  isSettled
                    ? 'border-emerald-500/20 bg-emerald-950/10 opacity-75'
                    : loan.is_overdue
                    ? 'border-rose-500/40 bg-rose-950/20 shadow-lg shadow-rose-950/30'
                    : isLent
                    ? 'border-white/10 bg-white/5 hover:border-indigo-500/40'
                    : 'border-emerald-500/20 bg-emerald-950/15 hover:border-emerald-500/40'
                }`}
              >
                {/* Header: Name + Badges */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-bold text-sm text-white truncate">{loan.person_name}</span>
                    {loan.notify_enabled && (
                      <BellRing className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" title="Reminder notification active" />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {/* Direction Badge */}
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border flex items-center gap-0.5 ${
                        isLent
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      }`}
                    >
                      {isLent ? (
                        <>
                          <ArrowUpRight className="w-2.5 h-2.5" /> Lent
                        </>
                      ) : (
                        <>
                          <ArrowDownLeft className="w-2.5 h-2.5" /> Borrowed
                        </>
                      )}
                    </span>

                    {/* Status Badge */}
                    {isSettled ? (
                      <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Settled
                      </span>
                    ) : loan.is_overdue ? (
                      <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        <AlertTriangle className="w-2.5 h-2.5" /> Overdue
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        <Clock className="w-2.5 h-2.5" /> Pending
                      </span>
                    )}
                  </div>
                </div>

                {/* Amount info */}
                <div className="space-y-1 mb-3.5 text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-400">{isLent ? 'Total Lent:' : 'Total Borrowed:'}</span>
                    <span className="font-bold text-white font-mono-numbers">
                      {currency}{original.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-400">{isLent ? 'Collected Back:' : 'Returned So Far:'}</span>
                    <span className="font-bold text-emerald-400 font-mono-numbers">
                      {currency}{repaid.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1 border-t border-white/5">
                    <span className={`font-bold ${isLent ? 'text-amber-400' : 'text-rose-400'}`}>
                      {isLent ? 'Still to Collect:' : 'Still to Return:'}
                    </span>
                    <span className={`text-base font-extrabold font-mono-numbers ${isLent ? 'text-amber-300' : 'text-rose-300'}`}>
                      {currency}{remaining.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>{isLent ? 'Collection Progress' : 'Repayment Progress'}</span>
                    <span className="font-bold text-white">{progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isSettled
                          ? 'bg-emerald-500'
                          : isLent
                          ? 'bg-gradient-to-r from-indigo-500 to-amber-400'
                          : 'bg-gradient-to-r from-emerald-500 to-rose-400'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Notes */}
                {loan.reason_notes && (
                  <p className="text-[11px] text-slate-400 italic bg-black/20 p-2 rounded-lg mb-3 truncate">
                    "{loan.reason_notes}"
                  </p>
                )}

                {/* Due Date & Phone */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Due: {loan.due_date ? new Date(loan.due_date).toLocaleDateString() : 'No due date'}</span>
                  </div>
                  {loan.person_phone && (
                    <div className="flex items-center gap-1 text-slate-300">
                      <Phone className="w-3 h-3 text-slate-500" />
                      <span>{loan.person_phone}</span>
                    </div>
                  )}
                </div>

                {/* Repay Action Button */}
                {!isSettled && (
                  <button
                    onClick={() => onOpenRepayLoan(loan)}
                    className={`w-full mt-3 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border font-bold text-xs transition-all active:scale-95 cursor-pointer ${
                      isLent
                        ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {isLent ? (
                      <>
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>Record Money Received Back</span>
                      </>
                    ) : (
                      <>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Record Money Returned / Paid Back</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
