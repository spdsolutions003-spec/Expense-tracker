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
  ShieldCheck,
  RefreshCw,
  Trash2,
  Edit3,
  Loader2,
  CheckSquare,
  RotateCcw,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';

export const HelpingHandManager = ({
  loans = [],
  summary = {},
  onOpenNewLoan,
  onOpenRepayLoan,
  onQuickToggleSettle,
  onUndoRepayment,
  onSyncWithBank,
  onEditLoan,
  onDeleteLoan,
}) => {
  const [filterDirection, setFilterDirection] = useState('all'); // 'all' | 'lent' | 'safekeeping' | 'borrowed'
  const [isSyncing, setIsSyncing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [undoTarget, setUndoTarget] = useState(null);
  const currency = '₹';

  const filteredLoans = loans.filter((l) => {
    if (filterDirection === 'all') return true;
    return l.direction === filterDirection;
  });

  const activeCount = loans.filter((l) => l.status !== 'settled').length;

  const handleSync = async () => {
    if (!onSyncWithBank || isSyncing) return;
    setIsSyncing(true);
    try {
      await onSyncWithBank();
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDelete = async (loan) => {
    if (!onDeleteLoan || deletingId) return;
    const confirmMsg = `Are you sure you want to delete this record with ${loan.person_name}? This will reverse its balance impact on ${loan.account_name || 'your bank account'}.`;
    if (!window.confirm(confirmMsg)) return;

    setDeletingId(loan.id);
    try {
      await onDeleteLoan(loan.id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleQuickChecklistToggle = async (loan) => {
    if (!onQuickToggleSettle || togglingId) return;
    setTogglingId(loan.id);
    try {
      await onQuickToggleSettle(loan);
    } finally {
      setTogglingId(null);
    }
  };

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
              <span>Helping Hand Loan & Safekeeping Vault</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
                {activeCount} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Track money you lent, safekeeping vault funds held for friends, and borrowed funds — 100% synchronized with your bank accounts.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {onSyncWithBank && (
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 border border-cyan-500/30 font-bold text-xs shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Audit and synchronize all loan & safekeeping transactions with your bank accounts"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync with Bank'}</span>
            </button>
          )}

          <button
            onClick={() => onOpenNewLoan('lent')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+ Lent (Give Help)</span>
          </button>

          <button
            onClick={() => onOpenNewLoan('safekeeping')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs shadow-md shadow-amber-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>+ Safekeeping Vault</span>
          </button>

          <button
            onClick={() => onOpenNewLoan('borrowed')}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>+ Borrowed</span>
          </button>
        </div>
      </div>

      {/* Metrics Dashboard */}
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
        <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-900/30 border border-indigo-400/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider">
              To Collect Back
            </span>
            <Clock className="w-3.5 h-3.5 text-indigo-300" />
          </div>
          <p className="text-lg sm:text-xl font-black text-indigo-300 font-mono-numbers">
            {currency}{(summary.totalPending || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Friends owe you</p>
        </div>

        {/* Safekeeping Vault Held */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider">
              Safekeeping Vault
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <p className="text-lg sm:text-xl font-black text-amber-300 font-mono-numbers">
            {currency}{(summary.totalSafekeepingPending || summary.totalSafekeeping || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Holding for friends to return
          </p>
        </div>

        {/* Borrowed / To Pay Back */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] text-rose-400 uppercase font-bold tracking-wider">
              Borrowed (To Repay)
            </span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <p className="text-lg sm:text-xl font-black text-rose-300 font-mono-numbers">
            {currency}{(summary.totalBorrowPending || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">Money you borrowed to repay</p>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/10 self-start w-fit text-xs font-bold flex-wrap">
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
          onClick={() => setFilterDirection('safekeeping')}
          className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 ${
            filterDirection === 'safekeeping'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-3 h-3 text-amber-300" />
          <span>Safekeeping Vault</span>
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
          <span>Borrowed (I Owe)</span>
        </button>
      </div>

      {/* Loan Cards Grid */}
      {filteredLoans.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/10">
          <HandHeart className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-300">No records found</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Use the buttons above to record money you lent, safekeeping vault funds held for a friend, or borrowed funds to keep all records synchronized with your bank accounts!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLoans.map((loan) => {
            const isLent = loan.direction === 'lent';
            const isSafekeeping = loan.direction === 'safekeeping';
            const isBorrowed = loan.direction === 'borrowed';
            const original = parseFloat(loan.original_amount);
            const repaid = parseFloat(loan.amount_repaid);
            const remaining = parseFloat(loan.remaining_amount);
            const progress = original > 0 ? Math.min(100, Math.round((repaid / original) * 100)) : 0;
            const isSettled = loan.status === 'settled';

            return (
              <div
                key={loan.id}
                className={`relative rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between ${
                  isSettled
                    ? 'border-emerald-500/20 bg-emerald-950/10 opacity-75'
                    : loan.is_overdue
                    ? 'border-rose-500/40 bg-rose-950/20 shadow-lg shadow-rose-950/30'
                    : isSafekeeping
                    ? 'border-amber-500/30 bg-amber-950/15 hover:border-amber-500/50'
                    : isLent
                    ? 'border-white/10 bg-white/5 hover:border-indigo-500/40'
                    : 'border-emerald-500/20 bg-emerald-950/15 hover:border-emerald-500/40'
                }`}
              >
                <div>
                  {/* Header: Name + Badges + Edit/Delete Actions */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-sm text-white truncate">{loan.person_name}</span>
                        {loan.notify_enabled && (
                          <BellRing className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" title="Reminder notification active" />
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
                      {/* Direction Badge */}
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border flex items-center gap-0.5 ${
                          isSafekeeping
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : isLent
                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {isSafekeeping ? (
                          <>
                            <ShieldCheck className="w-2.5 h-2.5" /> Safekeeping Vault
                          </>
                        ) : isLent ? (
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

                      {/* Edit & Delete Action Buttons */}
                      <div className="flex items-center gap-1 pl-1 ml-0.5 border-l border-white/10">
                        {onEditLoan && (
                          <button
                            type="button"
                            onClick={() => onEditLoan(loan)}
                            className="p-1 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/20 transition-colors cursor-pointer"
                            title="Edit record details, amounts, or linked bank"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {onDeleteLoan && (
                          <button
                            type="button"
                            disabled={deletingId === loan.id}
                            onClick={() => handleDelete(loan)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
                            title="Delete record & reverse bank balance"
                          >
                            {deletingId === loan.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bank Account Tag */}
                  {loan.account_name && (
                    <div className="flex items-center gap-1.5 text-[11px] text-cyan-300 mb-2.5 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg w-fit">
                      <CreditCard className="w-3 h-3 text-cyan-400" />
                      <span>Linked Bank: <strong>{loan.account_name}</strong></span>
                      <span className="text-[9px] text-emerald-400 font-bold ml-1">✓ Synced</span>
                    </div>
                  )}

                  {/* Amount info */}
                  <div className="space-y-1 mb-3.5 text-xs">
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400">
                        {isSafekeeping ? 'Vault Stash Held:' : isLent ? 'Total Lent:' : 'Total Borrowed:'}
                      </span>
                      <span className="font-bold text-white font-mono-numbers">
                        {currency}{original.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400">
                        {isSafekeeping ? 'Returned to Friend:' : isLent ? 'Collected Back:' : 'Returned So Far:'}
                      </span>
                      <span className="font-bold text-emerald-400 font-mono-numbers">
                        {currency}{repaid.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-1 border-t border-white/5">
                      <span className={`font-bold ${isLent ? 'text-indigo-400' : isSafekeeping ? 'text-amber-400' : 'text-rose-400'}`}>
                        {isSafekeeping ? 'Still to Return to Friend:' : isLent ? 'Still to Collect:' : 'Still to Return:'}
                      </span>
                      <span className={`text-base font-extrabold font-mono-numbers ${
                        isLent ? 'text-indigo-300' : isSafekeeping ? 'text-amber-300' : 'text-rose-300'
                      }`}>
                        {currency}{remaining.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>{isSafekeeping ? 'Return Progress' : isLent ? 'Collection Progress' : 'Repayment Progress'}</span>
                      <span className="font-bold text-white">{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isSettled
                            ? 'bg-emerald-500'
                            : isSafekeeping
                            ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                            : isLent
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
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
                      <span>{isSafekeeping ? 'Return by: ' : 'Due: '}{loan.due_date ? new Date(loan.due_date).toLocaleDateString() : 'No due date'}</span>
                    </div>
                    {loan.person_phone && (
                      <div className="flex items-center gap-1 text-slate-300">
                        <Phone className="w-3 h-3 text-slate-500" />
                        <span>{loan.person_phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Interactive Return / Paid Back / Got Back Checklist */}
                <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <CheckSquare className="w-3 h-3 text-indigo-400" />
                    <span>
                      {isSafekeeping
                        ? 'Locker Return Checklist'
                        : isLent
                        ? 'Got-Back Collection Checklist'
                        : 'Pay-Back Checklist'}
                    </span>
                  </p>

                  {/* Pending full/remaining checkbox row */}
                  {!isSettled && remaining > 0 && (
                    <button
                      type="button"
                      disabled={togglingId === loan.id}
                      onClick={() => handleQuickChecklistToggle(loan)}
                      className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.99] ${
                        isSafekeeping
                          ? 'border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20'
                          : isLent
                          ? 'border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20'
                          : 'border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20'
                      } disabled:opacity-60`}
                      title="Tick to mark full remaining amount settled & log bank transaction"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {togglingId === loan.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-amber-300 flex-shrink-0" />
                        ) : (
                          <div
                            className={`w-4 h-4 rounded border-2 flex-shrink-0 ${
                              isSafekeeping
                                ? 'border-amber-400'
                                : isLent
                                ? 'border-emerald-400'
                                : 'border-rose-400'
                            }`}
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {isSafekeeping
                              ? `Returned back to ${loan.person_name}`
                              : isLent
                              ? `Got back from ${loan.person_name}`
                              : `Paid back to ${loan.person_name}`}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            Tap to check & record in {loan.account_name || 'Bank'} ledger
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-black font-mono-numbers text-white flex-shrink-0">
                        {currency}{remaining.toLocaleString('en-IN')}
                      </span>
                    </button>
                  )}

                  {/* Checked / Completed Repayment History Rows */}
                  {loan.repayments && loan.repayments.length > 0 && (
                    <div className="space-y-1.5">
                      {loan.repayments.map((rep) => (
                        <div
                          key={rep.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs"
                        >
                          <button
                            type="button"
                            disabled={togglingId === rep.id}
                            onClick={() => onUndoRepayment && setUndoTarget({ rep, loan })}
                            className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer group"
                            title="Tap to uncheck and reverse this transaction"
                          >
                            {togglingId === rep.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-400 flex-shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 group-hover:scale-110 transition-transform" />
                            )}
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-emerald-300 truncate">
                                {isSafekeeping
                                  ? 'Returned to friend'
                                  : isLent
                                  ? 'Got back'
                                  : 'Paid back'}{' '}
                                • {currency}{parseFloat(rep.amount || 0).toLocaleString('en-IN')}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {rep.account_name || loan.account_name || 'Bank'} •{' '}
                                {rep.payment_date ? new Date(rep.payment_date).toLocaleDateString() : 'Recorded'}
                              </p>
                            </div>
                          </button>

                          {onUndoRepayment && (
                            <button
                              type="button"
                              onClick={() => setUndoTarget({ rep, loan })}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer flex-shrink-0"
                              title="Uncheck & remove transaction"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Legacy settled fallback when no repayment row exists */}
                  {isSettled && (!loan.repayments || loan.repayments.length === 0) && (
                    <div className="flex items-center justify-between p-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs">
                      <span className="flex items-center gap-2 font-bold text-emerald-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>
                          {isSafekeeping
                            ? `Returned ${currency}${original.toLocaleString('en-IN')} to ${loan.person_name}`
                            : isLent
                            ? `Got back ${currency}${original.toLocaleString('en-IN')}`
                            : `Paid back ${currency}${original.toLocaleString('en-IN')}`}
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Partial / Custom Bank & Category Action Button */}
                {!isSettled && (
                  <button
                    onClick={() => onOpenRepayLoan(loan)}
                    className={`w-full mt-2.5 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border font-bold text-xs transition-all active:scale-95 cursor-pointer ${
                      isSafekeeping
                        ? 'bg-white/5 hover:bg-amber-500/15 border-white/10 hover:border-amber-500/30 text-amber-300'
                        : isLent
                        ? 'bg-white/5 hover:bg-emerald-500/15 border-white/10 hover:border-emerald-500/30 text-emerald-300'
                        : 'bg-white/5 hover:bg-rose-500/15 border-white/10 hover:border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {isSafekeeping ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Partial Return / Choose Bank & Category</span>
                      </>
                    ) : isLent ? (
                      <>
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>Partial Collection / Choose Bank</span>
                      </>
                    ) : (
                      <>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Partial Pay Back / Choose Bank</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Undo Checklist Repayment Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(undoTarget)}
        onClose={() => {
          if (!togglingId) setUndoTarget(null);
        }}
        onConfirm={async () => {
          if (!undoTarget || !onUndoRepayment || togglingId) return;
          try {
            setTogglingId(undoTarget.rep.id);
            await onUndoRepayment(undoTarget.rep.id);
            setUndoTarget(null);
          } finally {
            setTogglingId(null);
          }
        }}
        title="Uncheck Checklist Entry"
        message={`Uncheck ₹${parseFloat(undoTarget?.rep?.amount || 0).toLocaleString('en-IN')} with ${undoTarget?.loan?.person_name}? Its transaction will be removed from your ledger and your bank balance will be re-synced.`}
        confirmText="Yes, Uncheck & Reverse"
        variant="danger"
        loading={Boolean(togglingId)}
      />

    </div>
  );
};
