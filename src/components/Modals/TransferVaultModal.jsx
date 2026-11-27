import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft, ArrowRight, Building2, Lock, ArrowDownUp, Loader2 } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export const TransferVaultModal = ({ isOpen, onClose, onTransfer, accounts = [] }) => {
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showOverdraftConfirm, setShowOverdraftConfirm] = useState(false);

  // Reset inputs when opened so previous data is never shown
  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setNotes('');
      setErrorMsg('');
      if (accounts && accounts.length > 0) {
        setFromId(accounts[0]?.id);
        const dest = accounts.find((a) => a.id !== accounts[0]?.id) || accounts[1] || accounts[0];
        setToId(dest?.id);
      }
    }
  }, [isOpen, accounts]);

  if (!isOpen) return null;

  const sourceAccount = accounts.find((a) => a.id === parseInt(fromId, 10)) || accounts[0];
  const destAccount = accounts.find((a) => a.id === parseInt(toId, 10)) || accounts.find((a) => a.id !== sourceAccount?.id) || accounts[1];

  // Quick swap from and to
  const handleSwap = () => {
    setErrorMsg('');
    const temp = fromId;
    setFromId(toId);
    setToId(temp);
  };

  const executeTransfer = async () => {
    setLoading(true);
    try {
      await onTransfer({
        from_account_id: fromId,
        to_account_id: toId,
        amount: parseFloat(amount),
        title: `Transfer: ${sourceAccount?.account_name} ➔ ${destAccount?.account_name}`,
        notes,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!amount || !fromId || !toId) return;

    if (fromId === toId) {
      setErrorMsg('Source and destination bank accounts must be different!');
      return;
    }

    const numAmount = parseFloat(amount);
    if (numAmount > parseFloat(sourceAccount?.balance || 0)) {
      setShowOverdraftConfirm(true);
      return;
    }

    await executeTransfer();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-cyan-500/30 p-5 sm:p-6 shadow-2xl animate-in zoom-in-95 my-4">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Transfer Between Accounts</h3>
              <p className="text-xs text-slate-400">Move money between salary, safety vault, or other banks</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          {/* Amount Input */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Transfer Amount (₹)</label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              required
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-cyan-300 font-mono-numbers text-xl font-black focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Source Account (From) */}
          <div className="space-y-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Transfer From (Source Bank / Account)
              </label>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} className="bg-[#141829]">
                    {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Swap Button */}
            <div className="flex justify-center -my-1">
              <button
                type="button"
                onClick={handleSwap}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-[11px] font-bold transition-all active:scale-95"
              >
                <ArrowDownUp className="w-3.5 h-3.5" />
                <span>Swap Direction</span>
              </button>
            </div>

            {/* Destination Account (To) */}
            <div>
              <label className="block text-[11px] font-bold text-cyan-400 uppercase mb-1">
                Transfer To (Destination Bank / Safety Account)
              </label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/5 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id} disabled={a.id === parseInt(fromId, 10)} className="bg-[#141829]">
                    {a.account_name} ({a.currency}{parseFloat(a.balance).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Transfer Visual Route Preview */}
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">From</p>
              <p className="font-bold text-white text-xs truncate max-w-[140px]">{sourceAccount?.account_name}</p>
              <p className="text-[11px] text-slate-400 font-mono-numbers">
                ₹{parseFloat(sourceAccount?.balance || 0).toLocaleString('en-IN')}
              </p>
            </div>

            <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0" />

            <div className="text-right">
              <p className="text-[10px] text-cyan-400 font-bold uppercase">To</p>
              <p className="font-bold text-cyan-200 text-xs truncate max-w-[140px]">{destAccount?.account_name}</p>
              <p className="text-[11px] text-cyan-400 font-mono-numbers">
                ₹{parseFloat(destAccount?.balance || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Transfer Note / Reason (Optional)</label>
            <input
              type="text"
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading || accounts.length < 2}
            className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-extrabold text-sm shadow-lg shadow-cyan-500/20 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-black" />
            ) : null}
            <span>{loading ? 'Transferring...' : 'Confirm & Move Funds'}</span>
          </button>
        </form>
      </div>

      {/* Overdraft Warning Confirmation Modal */}
      <ConfirmModal
        isOpen={showOverdraftConfirm}
        onClose={() => setShowOverdraftConfirm(false)}
        onConfirm={async () => {
          setShowOverdraftConfirm(false);
          await executeTransfer();
        }}
        title="Account Balance Warning"
        message={`Source account "${sourceAccount?.account_name}" currently has ₹${parseFloat(sourceAccount?.balance || 0).toLocaleString('en-IN')}, which is less than the requested transfer amount. Do you want to proceed anyway?`}
        itemTitle={`Transfer to ${destAccount?.account_name}`}
        itemAmount={parseFloat(amount || 0)}
        itemSubtitle={`Source: ${sourceAccount?.account_name} (Balance: ₹${parseFloat(sourceAccount?.balance || 0).toLocaleString('en-IN')})`}
        confirmText="Proceed With Transfer"
        variant="warning"
        loading={loading}
      />
    </div>
  );
};
