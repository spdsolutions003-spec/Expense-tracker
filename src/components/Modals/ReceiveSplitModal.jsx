import React, { useState, useEffect } from 'react';
import { X, CheckCircle, ArrowDownLeft, Building2, Loader2 } from 'lucide-react';

export const ReceiveSplitModal = ({
  isOpen,
  onClose,
  onConfirm,
  participant,
  billTitle,
  billAccountId,
  billAccountName,
  accounts = [],
}) => {
  const [receivingAccountId, setReceivingAccountId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Auto-select the same account the bill was debited from
      const defaultId = billAccountId || accounts[0]?.id || '';
      setReceivingAccountId(defaultId);
      setNotes('');
    }
  }, [isOpen, billAccountId, accounts]);

  if (!isOpen || !participant) return null;

  const share = parseFloat(participant.share_amount || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    const targetAccount = receivingAccountId || billAccountId || accounts[0]?.id;

    await onConfirm({
      participant_id: participant.id,
      is_paid: true,
      receiving_account_id: targetAccount,
      notes: notes.trim(),
    });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-emerald-500/40 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 my-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Receive Split Payment</h3>
              <p className="text-xs text-slate-400">Record money received from friend</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          {/* Summary Box */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-400">Friend:</span>
              <span className="text-sm font-bold text-white">{participant.participant_name}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-slate-400">Bill / Outing:</span>
              <span className="text-xs font-semibold text-amber-300">{billTitle}</span>
            </div>
            {billAccountName && (
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-slate-400">Original Debit Bank:</span>
                <span className="text-xs font-bold text-cyan-300">{billAccountName}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-white/5">
              <span className="text-xs font-bold text-emerald-400">Amount Received:</span>
              <span className="text-lg font-black text-emerald-300 font-mono-numbers">
                ₹{share.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Select Bank to deposit into (Defaults to same account debited) */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Deposit Money Into Bank Account
            </label>
            <select
              required
              value={receivingAccountId}
              onChange={(e) => setReceivingAccountId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#141829]">
                  {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')}) {a.id === billAccountId ? '★ [Same Account Debited]' : ''}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-emerald-400/80 mt-1">
              {billAccountName ? `Automatically deposits back to ${billAccountName} (same account bill was debited from).` : 'Select destination bank.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Payment Note (Optional)
            </label>
            <input
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-black" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            <span>{loading ? 'Recording...' : `Confirm Received & Deposit ₹${share.toLocaleString('en-IN')}`}</span>
          </button>
        </form>
      </div>
    </div>
  );
};