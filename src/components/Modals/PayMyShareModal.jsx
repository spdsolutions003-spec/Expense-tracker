import React, { useState, useEffect } from 'react';
import { X, ArrowUpRight, Building2, CheckCircle2, Loader2, HandCoins } from 'lucide-react';

export const PayMyShareModal = ({
  isOpen,
  onClose,
  onConfirm,
  bill,
  accounts = [],
}) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNotes('');
      setErrorMsg('');
      if (accounts && accounts.length > 0) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts]);

  if (!isOpen || !bill) return null;

  const myShare = parseFloat(bill.my_share || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accountId) {
      setErrorMsg('Please select a bank account to debit your payment from');
      return;
    }

    setLoading(true);
    try {
      await onConfirm({
        bill_id: bill.id,
        paying_account_id: accountId,
        is_paid: true,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || err.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-white/10 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <HandCoins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Pay My Share to Friend</h3>
              <p className="text-xs text-slate-400">Record repayment to {bill.paid_by_name || 'Friend'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          {/* Bill Summary Card */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-white">{bill.title}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Paid by <span className="text-amber-400 font-bold">{bill.paid_by_name}</span> (Total ₹{parseFloat(bill.total_amount).toLocaleString('en-IN')})
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-rose-400 block">Your Share</span>
              <span className="text-base font-black font-mono-numbers text-rose-400">
                ₹{myShare.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Account to Debit */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Deduct From Bank Account
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-rose-500"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#141829]">
                  {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Payment Note (Optional)
            </label>
            <input
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-sm shadow-lg shadow-rose-500/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <ArrowUpRight className="w-4 h-4" />
            )}
            <span>{loading ? 'Deducting...' : `Pay & Deduct ₹${myShare.toLocaleString('en-IN')}`}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
