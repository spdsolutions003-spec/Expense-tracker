import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, CheckCircle2, Loader2 } from 'lucide-react';

export const RepayLoanModal = ({ isOpen, onClose, onRepay, loan, accounts = [] }) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setNotes('');
      if (accounts && accounts.length > 0) {
        setAccountId(accounts[0].id);
      }
    }
  }, [isOpen, accounts]);

  if (!isOpen || !loan) return null;

  const remaining = parseFloat(loan.remaining_amount || loan.original_amount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount) return;

    setLoading(true);
    await onRepay({
      loan_id: loan.id,
      account_id: accountId || accounts[0]?.id,
      amount: parseFloat(amount),
      notes: notes.trim(),
    });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-emerald-500/30 p-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Record Repayment Received</h3>
              <p className="text-xs text-slate-400">From {loan.person_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>Total Remaining Due:</span>
              <button
                type="button"
                onClick={() => setAmount(remaining.toString())}
                className="font-extrabold text-amber-300 font-mono-numbers hover:underline flex items-center gap-1"
                title="Click to fill full amount"
              >
                ₹{remaining.toLocaleString('en-IN')} <span className="text-[10px] text-emerald-400 underline">(Fill full)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Repayment Amount Received (₹)</label>
            <input
              type="number"
              step="0.01"
              required
              max={remaining}
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-emerald-300 font-mono-numbers text-xl font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Deposit To Wallet</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id} className="bg-[#141829]">
                  {a.account_name} (₹{parseFloat(a.balance).toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Repayment Notes</label>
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
            className="w-full mt-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-black" />}
            <span>{loading ? 'Recording...' : 'Deposit Money & Update Status'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};