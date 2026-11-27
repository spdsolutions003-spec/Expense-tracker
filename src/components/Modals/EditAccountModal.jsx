import React, { useState, useEffect } from 'react';
import { X, Building2, Save, Trash2, Loader2 } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export const EditAccountModal = ({ isOpen, onClose, onUpdate, onDelete, account }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('main');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (account) {
      setName(account.account_name || '');
      setType(account.account_type || 'main');
      setNotes(account.notes || '');
    }
  }, [account]);

  if (!isOpen || !account) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    await onUpdate(account.id, {
      account_name: name.trim(),
      account_type: type,
      notes: notes.trim(),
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
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Current Balance
            </label>
            <div className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-mono-numbers text-slate-300">
              {account.currency || '₹'}{parseFloat(account.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              <span className="text-[11px] text-slate-500 ml-2">(Use Transfer or Credit/Debit to change balance)</span>
            </div>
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
