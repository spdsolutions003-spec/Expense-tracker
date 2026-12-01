import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, CheckCircle2, Loader2, CreditCard, ShieldCheck, Tag } from 'lucide-react';
import { getDefaultLoanCategoryId } from '../../utils/categoryDefaults';

export const RepayLoanModal = ({ isOpen, onClose, onRepay, loan, accounts = [], categories = [] }) => {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && loan) {
      const rem = parseFloat(loan.remaining_amount ?? loan.original_amount ?? 0);
      setAmount(rem > 0 ? rem.toString() : '');
      setNotes('');
      setAccountId(loan.account_id ? String(loan.account_id) : (accounts[0]?.id ? String(accounts[0].id) : ''));
      setCategoryId(getDefaultLoanCategoryId(categories, loan.direction, 'repay'));
    }
  }, [isOpen, loan, accounts, categories]);

  if (!isOpen || !loan) return null;

  const isLent = loan.direction === 'lent';
  const isSafekeeping = loan.direction === 'safekeeping';
  const isBorrowed = loan.direction === 'borrowed';
  const remaining = parseFloat(loan.remaining_amount || loan.original_amount);
  const selectedAcc = accounts.find((a) => a.id.toString() === accountId?.toString()) || accounts[0];
  const numAmount = parseFloat(amount) || 0;
  const relevantCategories = categories.filter((c) => c.type === (isLent ? 'income' : 'expense'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount) return;

    setLoading(true);
    try {
      await onRepay({
        loan_id: loan.id,
        account_id: accountId || loan.account_id || accounts[0]?.id,
        category_id: categoryId ? parseInt(categoryId, 10) : null,
        amount: parseFloat(amount),
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      console.error('Failed to record repayment/return:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className={`w-full max-w-md rounded-3xl bg-[#141829] border p-6 shadow-2xl animate-in zoom-in-95 ${
        isSafekeeping
          ? 'border-amber-500/30'
          : isLent
          ? 'border-emerald-500/30'
          : 'border-rose-500/30'
      }`}>
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${
              isSafekeeping
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : isLent
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
            }`}>
              {isSafekeeping ? (
                <ShieldCheck className="w-5 h-5" />
              ) : isLent ? (
                <ArrowDownLeft className="w-5 h-5" />
              ) : (
                <ArrowUpRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">
                {isSafekeeping
                  ? `Return Vault Funds to ${loan.person_name}`
                  : isLent
                  ? 'Record Repayment Received'
                  : 'Record Money Returned'}
              </h3>
              <p className="text-xs text-slate-400">
                {isSafekeeping
                  ? `Sending back stored funds to ${loan.person_name}`
                  : isLent
                  ? `Received from ${loan.person_name}`
                  : `Paying back to ${loan.person_name}`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Due Info */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>{isLent ? 'Remaining to Collect:' : isSafekeeping ? 'Remaining to Return to Friend:' : 'Remaining to Pay Back:'}</span>
              <button
                type="button"
                onClick={() => setAmount(remaining.toString())}
                className="font-extrabold text-amber-300 font-mono-numbers hover:underline flex items-center gap-1 cursor-pointer"
                title="Click to fill full remaining amount"
              >
                ₹{remaining.toLocaleString('en-IN')} <span className="text-[10px] text-emerald-400 underline">(Fill full)</span>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              {isLent ? 'Amount Received (₹)' : isSafekeeping ? 'Amount Returning (₹)' : 'Amount Paid Back (₹)'}
            </label>
            <input
              type="number"
              step="0.01"
              required
              max={remaining}
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 font-mono-numbers text-xl font-bold focus:outline-none ${
                isSafekeeping
                  ? 'text-amber-300 focus:border-amber-500'
                  : isLent
                  ? 'text-emerald-300 focus:border-emerald-500'
                  : 'text-rose-300 focus:border-rose-500'
              }`}
            />
          </div>

          {/* Bank Account & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isLent ? 'Deposit Into Bank' : 'Deduct From Bank'}</span>
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#141829]">
                    {a.account_name} (₹{parseFloat(a.balance || 0).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-400" />
                <span>Ledger Category</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="" className="bg-[#141829]">Auto-Categorize</option>
                {relevantCategories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#141829]">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Bank Balance Impact Preview */}
          <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between ${
            isLent
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}>
            <span className="font-semibold">
              {isLent
                ? `💰 +₹${numAmount.toLocaleString('en-IN')} will be credited to ${selectedAcc?.account_name || 'Bank'}`
                : `💸 -₹${numAmount.toLocaleString('en-IN')} will be deducted from ${selectedAcc?.account_name || 'Bank'}`}
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/10">
              Synced with Ledger ✓
            </span>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Settlement Notes (Optional)
            </label>
            <input
              type="text"
              autoComplete="off"
              placeholder={isSafekeeping ? 'e.g. Sent via UPI to friend' : 'e.g. Cleared full balance'}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-2 py-3 rounded-xl text-white font-extrabold text-sm shadow-lg transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 ${
              isSafekeeping
                ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
                : isLent
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
            }`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
            <span>
              {loading
                ? 'Recording...'
                : isSafekeeping
                ? `Send ₹${numAmount.toLocaleString('en-IN')} Back to ${loan.person_name} & Deduct Bank`
                : isLent
                ? 'Deposit Received Money to Bank'
                : 'Deduct Repayment from Bank'}
            </span>
          </button>

        </form>
      </div>
    </div>
  );
};
