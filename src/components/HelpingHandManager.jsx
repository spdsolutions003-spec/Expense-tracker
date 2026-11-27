import React from 'react';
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
} from 'lucide-react';

export const HelpingHandManager = ({
  loans = [],
  summary = {},
  onOpenNewLoan,
  onOpenRepayLoan,
}) => {
  const currency = '₹';

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-400">
            <HandHeart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Helping Hand Loan Tracker</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                {loans.filter((l) => l.status !== 'settled').length} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Track money sent to help friends & family with due dates and get-back notifications.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenNewLoan}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all active:scale-95 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Record Money Lent for Help</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-3 gap-3 my-5">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
          <p className="text-[11px] text-slate-400 uppercase font-semibold">Total Lent for Help</p>
          <p className="text-lg font-black text-white font-mono-numbers mt-1">
            {currency}{(summary.totalLent || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-[11px] text-emerald-400 uppercase font-semibold">Recovered Back</p>
          <p className="text-lg font-black text-emerald-300 font-mono-numbers mt-1">
            {currency}{(summary.totalRecovered || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <p className="text-[11px] text-amber-400 uppercase font-semibold">Pending to Collect</p>
          <p className="text-lg font-black text-amber-300 font-mono-numbers mt-1">
            {currency}{(summary.totalPending || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Loan Cards Grid */}
      {loans.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/10">
          <HandHeart className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-300">No active help records</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            When you send money to help someone, add it here with a due date so you get reminded to collect it back!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {loans.map((loan) => {
            const original = parseFloat(loan.original_amount);
            const repaid = parseFloat(loan.amount_repaid);
            const remaining = parseFloat(loan.remaining_amount);
            const progress = original > 0 ? Math.min(100, Math.round((repaid / original) * 100)) : 0;
            const isSettled = loan.status === 'settled';

            return (
              <div
                key={loan.id}
                className={`relative rounded-2xl p-5 border transition-all ${
                  isSettled
                    ? 'border-emerald-500/20 bg-emerald-950/10 opacity-75'
                    : loan.is_overdue
                    ? 'border-rose-500/40 bg-rose-950/20 shadow-lg shadow-rose-950/30'
                    : 'border-white/10 bg-white/5 hover:border-indigo-500/40'
                }`}
              >
                {/* Status Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-white">{loan.person_name}</span>
                    {loan.notify_enabled && (
                      <BellRing className="w-3.5 h-3.5 text-amber-400" title="Get-back notification active" />
                    )}
                  </div>
                  {isSettled ? (
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" /> Settled
                    </span>
                  ) : loan.is_overdue ? (
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      <AlertTriangle className="w-3 h-3" /> Overdue
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  )}
                </div>

                {/* Amount info */}
                <div className="space-y-1 mb-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs text-slate-400">Original Sent:</span>
                    <span className="text-sm font-bold text-white font-mono-numbers">
                      {currency}{original.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs text-slate-400">Repaid So Far:</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono-numbers">
                      {currency}{repaid.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1 border-t border-white/5">
                    <span className="text-xs font-bold text-indigo-300">Still Due:</span>
                    <span className="text-base font-extrabold text-amber-300 font-mono-numbers">
                      {currency}{remaining.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Repayment Progress</span>
                    <span className="font-bold text-white">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isSettled ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Notes & Details */}
                {loan.reason_notes && (
                  <p className="text-[11px] text-slate-400 italic bg-black/20 p-2 rounded-lg mb-3">
                    "{loan.reason_notes}"
                  </p>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Due: {loan.due_date ? new Date(loan.due_date).toLocaleDateString() : 'No date'}</span>
                  </div>
                  {loan.person_phone && (
                    <div className="flex items-center gap-1 text-slate-300">
                      <Phone className="w-3 h-3 text-slate-500" />
                      <span>{loan.person_phone}</span>
                    </div>
                  )}
                </div>

                {/* Record Repayment Button */}
                {!isSettled && (
                  <button
                    onClick={() => onOpenRepayLoan(loan)}
                    className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-xs transition-all active:scale-95"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>Record Money Received Back</span>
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
