import React, { useState, useEffect } from 'react';
import { X, CheckCircle, ArrowDownLeft, ArrowUpRight, Scale, Loader2 } from 'lucide-react';

export const SettleFriendModal = ({
  isOpen,
  onClose,
  onSettle,
  friendBalance,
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

  if (!isOpen || !friendBalance) return null;

  const isOwedToMe = friendBalance.status === 'owes_you';
  const netAmount = Math.abs(friendBalance.netBalance || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accountId) {
      setErrorMsg('Please select a bank account');
      return;
    }

    setLoading(true);
    try {
      await onSettle({
        friend_name: friendBalance.friendName,
        settlement_type: isOwedToMe ? 'receive' : 'pay',
        account_id: accountId,
        amount: netAmount,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || err.message || 'Settlement failed');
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
            <div className={`p-2 rounded-xl border ${
              isOwedToMe
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
            }`}>
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">GPay Net Settlement</h3>
              <p className="text-xs text-slate-400">Settle all group outing splits with {friendBalance.friendName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          {/* GPay Split Calculation Breakdown Card */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">They owe you across bills:</span>
              <span className="font-bold font-mono-numbers text-emerald-400">
                +₹{(friendBalance.theyOweYou || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">You owe them across bills:</span>
              <span className="font-bold font-mono-numbers text-rose-400">
                -₹{(friendBalance.youOweThem || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs font-black uppercase text-white">
                {isOwedToMe ? 'Net Amount to Collect' : 'Net Amount to Pay'}
              </span>
              <span className={`text-lg font-black font-mono-numbers ${
                isOwedToMe ? 'text-emerald-400' : 'text-rose-400'
              }`}>
                {isOwedToMe ? '+' : '-'}₹{netAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Account to Credit / Debit */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              {isOwedToMe ? 'Deposit Received Money Into' : 'Deduct Payment From'}
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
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
              Settlement Note (Optional)
            </label>
            <input
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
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
            className={`w-full py-3 rounded-xl font-extrabold text-sm shadow-lg transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 ${
              isOwedToMe
                ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20'
                : 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/20'
            }`}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-current" />
            ) : isOwedToMe ? (
              <ArrowDownLeft className="w-4 h-4" />
            ) : (
              <ArrowUpRight className="w-4 h-4" />
            )}
            <span>
              {loading
                ? 'Settling...'
                : isOwedToMe
                ? `Confirm Received & Deposit ₹${netAmount.toLocaleString('en-IN')}`
                : `Confirm Paid & Deduct ₹${netAmount.toLocaleString('en-IN')}`}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
