import React, { useState } from 'react';
import {
  Split,
  PlusCircle,
  Users,
  CheckCircle,
  Clock,
  PartyPopper,
  Calendar,
  Loader2,
} from 'lucide-react';
import ConfirmModal from './Modals/ConfirmModal';

export const SplitBillManager = ({
  splitBills = [],
  summary = {},
  accounts = [],
  onOpenNewSplit,
  onTogglePayment,
}) => {
  const currency = '₹';
  const [settlingId, setSettlingId] = useState(null);
  const [unpaidTarget, setUnpaidTarget] = useState(null);

  // Instant 1-click settlement directly to the bill's debited account
  const handleParticipantClick = async (p, bill) => {
    if (settlingId) return;

    if (!p.is_paid) {
      setSettlingId(p.id);
      try {
        await onTogglePayment(p.id, true, bill.account_id);
      } finally {
        setSettlingId(null);
      }
    } else {
      setUnpaidTarget({ p, bill });
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-[#12162b]/80 p-5 sm:p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
            <PartyPopper className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>Party & Group Outing Split Engine</span>
              <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                {splitBills.filter((b) => b.status !== 'settled').length} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              When you pay full bill, track friends shares and tick them to record received money.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenNewSplit}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-95 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Split a New Bill</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-3 gap-3 my-4 sm:my-5">
        <div className="p-3 sm:p-3.5 rounded-2xl bg-white/5 border border-white/5">
          <p className="text-[10px] sm:text-[11px] text-slate-400 uppercase font-semibold">Total Paid</p>
          <p className="text-base sm:text-lg font-black text-white font-mono-numbers mt-1">
            {currency}{(summary.totalBilled || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="p-3 sm:p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <p className="text-[10px] sm:text-[11px] text-emerald-400 uppercase font-semibold">Collected</p>
          <p className="text-base sm:text-lg font-black text-emerald-300 font-mono-numbers mt-1">
            {currency}{(summary.totalRecovered || 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="p-3 sm:p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <p className="text-[10px] sm:text-[11px] text-amber-400 uppercase font-semibold">Friends Owe</p>
          <p className="text-base sm:text-lg font-black text-amber-300 font-mono-numbers mt-1">
            {currency}{(summary.totalOwedToMe || 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Split Bills List */}
      {splitBills.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-white/10">
          <Split className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-300">No split bills yet</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Paid for petrol, dinner, or tickets? Tap the button above to select total people and split equally!
          </p>
        </div>
      ) : (
        <div className="space-y-4 mt-3">
          {splitBills.map((bill) => {
            const isSettled = bill.status === 'settled';
            const total = parseFloat(bill.total_amount);
            const myShare = parseFloat(bill.my_share);
            const remaining = parseFloat(bill.remainingToCollect || 0);

            return (
              <div
                key={bill.id}
                className={`rounded-2xl p-4 sm:p-5 border transition-all ${
                  isSettled
                    ? 'border-emerald-500/20 bg-emerald-950/10'
                    : 'border-white/10 bg-white/5 hover:border-amber-500/30'
                }`}
              >
                {/* Bill Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-white">{bill.title}</h3>
                      {isSettled ? (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Fully Settled
                        </span>
                      ) : (
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          Collecting
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(bill.bill_date).toLocaleDateString()}
                      </span>
                      <span>Paid via: {bill.account_name || 'Primary Wallet'}</span>
                    </div>
                  </div>

                  <div className="sm:text-right mt-1 sm:mt-0">
                    <p className="text-[11px] text-slate-400">Total Paid by You:</p>
                    <p className="text-base sm:text-lg font-black text-white font-mono-numbers">
                      {currency}{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Your Share: <span className="text-indigo-300 font-bold">{currency}{myShare.toLocaleString('en-IN')}</span> | Still Due from Friends:{' '}
                      <span className="text-amber-400 font-bold">{currency}{remaining.toLocaleString('en-IN')}</span>
                    </p>
                  </div>
                </div>

                {bill.notes && (
                  <p className="text-xs text-slate-400 italic mt-2">"{bill.notes}"</p>
                )}

                {/* Participants Grid */}
                <div className="mt-3.5">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Click a friend to tick and record received money:</span>
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                    {bill.participants?.map((p) => {
                      const share = parseFloat(p.share_amount);

                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={settlingId === p.id}
                          onClick={() => handleParticipantClick(p, bill)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                            p.is_paid
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                              : 'border-white/10 bg-white/5 text-slate-300 hover:border-amber-500/50 hover:bg-white/10'
                          } ${settlingId === p.id ? 'opacity-60 cursor-wait' : ''}`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <div className="flex-shrink-0">
                              {settlingId === p.id ? (
                                <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
                              ) : p.is_paid ? (
                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <div className="w-5 h-5 rounded-md border-2 border-amber-400/80 flex items-center justify-center hover:bg-amber-400/20 transition-colors" />
                              )}
                            </div>
                            <div className="truncate">
                              <p className="text-xs font-bold text-white truncate">{p.participant_name}</p>
                              <p className="text-[10px] text-slate-400">
                                {settlingId === p.id
                                  ? 'Recording...'
                                  : p.is_paid
                                  ? `✓ Paid to ${bill.account_name || 'Bank'}`
                                  : `Tap to mark paid into ${bill.account_name || 'Bank'}`}
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0 ml-2">
                            <span className="text-xs sm:text-sm font-black font-mono-numbers text-amber-300">
                              {currency}{share.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mark Unpaid Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(unpaidTarget)}
        onClose={() => {
          if (!settlingId) setUnpaidTarget(null);
        }}
        onConfirm={async () => {
          if (!unpaidTarget || settlingId) return;
          const { p, bill } = unpaidTarget;
          try {
            setSettlingId(p.id);
            await onTogglePayment(p.id, false, bill.account_id);
            setUnpaidTarget(null);
          } finally {
            setSettlingId(null);
          }
        }}
        title="Mark as Unpaid"
        message={`Mark ${unpaidTarget?.p?.participant_name}'s payment as unpaid? This will reverse the credit to ${unpaidTarget?.bill?.account_name || 'your bank account'}.`}
        itemTitle={unpaidTarget?.p?.participant_name}
        itemAmount={unpaidTarget ? parseFloat(unpaidTarget.p.share_amount) : undefined}
        itemSubtitle={unpaidTarget?.bill?.title}
        confirmText="Mark Unpaid"
        variant="warning"
        loading={settlingId === unpaidTarget?.p?.id}
      />
    </div>
  );
};
