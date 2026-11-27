import React, { useState } from 'react';
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  itemTitle,
  itemAmount,
  itemSubtitle,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  variant = 'danger', // 'danger' | 'warning' | 'primary'
  loading: externalLoading,
}) => {
  const [internalLoading, setInternalLoading] = useState(false);

  if (!isOpen) return null;

  const isSubmitting = externalLoading || internalLoading;

  const handleConfirm = async () => {
    if (isSubmitting) return;
    try {
      setInternalLoading(true);
      await onConfirm();
    } catch (err) {
      console.error('Confirmation action failed:', err);
    } finally {
      setInternalLoading(false);
    }
  };

  const isDanger = variant === 'danger';
  const isWarning = variant === 'warning';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-white/10 p-6 shadow-2xl animate-in zoom-in-95 duration-150">
        
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-2xl border ${
                isDanger
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  : isWarning
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
              }`}
            >
              {isDanger ? (
                <Trash2 className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>

            <div>
              <h3 className="font-black text-white text-base tracking-tight">{title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">Please confirm to proceed</p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message */}
        <div className="py-4 space-y-3">
          {message && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {message}
            </p>
          )}

          {/* Highlighted Item Badge (e.g. Transaction Title + Amount) */}
          {(itemTitle || itemAmount !== undefined) && (
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                {itemTitle && (
                  <p className="text-xs font-bold text-white truncate">{itemTitle}</p>
                )}
                {itemSubtitle && (
                  <p className="text-[10px] text-slate-400 mt-0.5">{itemSubtitle}</p>
                )}
              </div>

              {itemAmount !== undefined && (
                <span className="text-sm font-black font-mono-numbers text-rose-400 whitespace-nowrap">
                  {typeof itemAmount === 'number'
                    ? `₹${itemAmount.toLocaleString('en-IN')}`
                    : itemAmount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 font-bold text-xs transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 ${
              isDanger
                ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/25'
                : isWarning
                ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/25'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25'
            }`}
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSubmitting ? 'Processing...' : confirmText}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmModal;
