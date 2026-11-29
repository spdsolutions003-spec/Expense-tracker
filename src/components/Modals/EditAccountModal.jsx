import React, { useState, useEffect } from 'react';
import { X, Building2, Save, Trash2, Loader2 } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export const EditAccountModal = ({ isOpen, onClose, onUpdate, onDelete, account }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('main');
  const [balance, setBalance] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (account) {
      setName(account.account_name || '');
      setType(account.account_type || 'main');
      setNotes(account.notes || '');
      setBalance(account.balance !== undefined ? parseFloat(account.balance || 0).toFixed(2) : '');
    }
  }, [account]);

  if (!isOpen || !account) return null;

  const initialBal = parseFloat(account.balance || 0);
  const parsedBal = parseFloat(balance) || 0;
  const delta = Math.round((parsedBal - initialBal) * 100) / 100;

  const handleQuickAdjust = (diff) => {
    const nextVal = Math.round((parsedBal + diff) * 100) / 100;
    setBalance(nextVal.toFixed(2));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    await onUpdate(account.id, {
      account_name: name.trim(),
      account_type: type,
      notes: notes.trim(),
      balance: balance !== '' ? parsedBal : undefined,
    });
    setLoading(false);
    onClose();
  };

  const handleDelete = () => {
    if (!onDelete) return;
    setShowDeleteConfirm(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-white/10 p-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Edit Bank Account</h3>
              <p className="text-xs text-slate-400">Update name, type or description</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Bank / Account Name
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Account Role / Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="main" className="bg-[#141829]">Primary Salary / Spending Account</option>
              <option value="savings" className="bg-[#141829]">Safety Savings Bank / Vault</option>
              <option value="cash" className="bg-[#141829]">Cash Wallet</option>
              <option value="credit_card" className="bg-[#141829]">Credit Card</option>
              <option value="investment" className="bg-[#141829]">Investment Account</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-300 uppercase">
                Account Balance ({account.currency || '₹'})
              </label>
              {delta !== 0 && (
                <span className={`text-[11px] font-bold ${delta > 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  Delta: {delta > 0 ? `+₹${delta.toLocaleString('en-IN')}` : `-₹${Math.abs(delta).toLocaleString('en-IN')}`}
                </span>
              )}
            </div>

            <input
              type="number"
              step="0.01"
              required
              autoComplete="off"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 font-mono-numbers text-base font-bold text-white focus:outline-none focus:border-indigo-500"
            />

            {/* Quick Adjustment Pills */}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[11px]">
              <span className="text-slate-400">Quick adjust:</span>
              <button
                type="button"
                onClick={() => handleQuickAdjust(100)}
                className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-bold transition-all cursor-pointer"
                title="Add ₹100 shortage"
              >
                +₹100
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdjust(500)}
                className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-bold transition-all cursor-pointer"
              >
                +₹500
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdjust(-100)}
                className="px-2 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold transition-all cursor-pointer"
              >
                -₹100
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdjust(-500)}
                className="px-2 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold transition-all cursor-pointer"
              >
                -₹500
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5">
              Type your exact real bank balance or use quick adjust. Any difference will automatically be recorded as an adjustment in your ledger.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Account Purpose / Notes
            </label>
            <textarea
              rows={2}
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={loading || deleting}
              className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>

            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading || deleting}
                className="px-3.5 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                title="Delete this bank account"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>Delete</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Delete Account Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => {
          if (!deleting) setShowDeleteConfirm(false);
        }}
        onConfirm={async () => {
          if (deleting) return;
          try {
            setDeleting(true);
            await onDelete(account.id);
            setShowDeleteConfirm(false);
            onClose();
          } finally {
            setDeleting(false);
          }
        }}
        title="Delete Bank Account"
        message={`Are you sure you want to delete bank account "${account.account_name}"? Transactions associated with this account may lose their bank reference.`}
        itemTitle={account.account_name}
        itemAmount={parseFloat(account.balance || 0)}
        itemSubtitle={account.account_type?.toUpperCase()}
        confirmText="Delete Account"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
};
