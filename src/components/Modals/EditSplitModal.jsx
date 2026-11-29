import React, { useState, useEffect } from 'react';
import { X, Edit3, Loader2, Calendar, FileText } from 'lucide-react';

export const EditSplitModal = ({
  isOpen,
  onClose,
  onUpdate,
  splitBill,
}) => {
  const [title, setTitle] = useState('');
  const [billDate, setBillDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (splitBill && isOpen) {
      setTitle(splitBill.title || '');
      let dStr = '';
      if (splitBill.bill_date) {
        if (typeof splitBill.bill_date === 'string') {
          const m = splitBill.bill_date.match(/^(\d{4}-\d{2}-\d{2})/);
          if (m) dStr = m[1];
        }
        if (!dStr) {
          const d = new Date(splitBill.bill_date);
          if (!isNaN(d.getTime())) {
            const y = d.getFullYear();
            const mo = String(d.getMonth() + 1).padStart(2, '0');
            const da = String(d.getDate()).padStart(2, '0');
            dStr = `${y}-${mo}-${da}`;
          }
        }
      }
      setBillDate(dStr);
      setNotes(splitBill.notes || '');
    }
  }, [splitBill, isOpen]);

  if (!isOpen || !splitBill) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      await onUpdate(splitBill.id, {
        title: title.trim(),
        bill_date: billDate || undefined,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      console.error('Failed to update split bill:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl bg-[#141829] border border-amber-500/30 p-6 shadow-2xl animate-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Edit Split Bill</h3>
              <p className="text-xs text-slate-400">Update outing title, date, or notes</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mt-4" autoComplete="off">
          
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
              Party / Outing Title
            </label>
            <input
              type="text"
              required
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-amber-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Bill Date</span>
            </label>
            <input
              type="date"
              autoComplete="off"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Notes (Optional)</span>
            </label>
            <textarea
              rows={2}
              autoComplete="off"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white font-bold text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs shadow-lg shadow-amber-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />}
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
