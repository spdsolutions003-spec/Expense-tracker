import React from 'react';
import { X, Bell, Check, Clock, HandHeart, Split, Trash2 } from 'lucide-react';

export const NotificationsDrawer = ({
  isOpen,
  onClose,
  notifications = [],
  onMarkRead,
  onDismiss,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md h-full bg-[#12162b] border-l border-white/10 p-6 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Alerts & Get-Back Reminders</h3>
              <p className="text-xs text-slate-400">Due dates for loans and split reimbursements</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-300">All caught up!</p>
              <p className="text-xs mt-1">No pending notifications or due reminders right now.</p>
            </div>
          ) : (
            notifications.map((n) => {
              const isLoan = n.type === 'loan_reminder' || n.reference_type === 'loan';
              const isSplit = n.type === 'split_reminder' || n.reference_type === 'split_bill';

              return (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    n.is_read
                      ? 'border-white/5 bg-white/[0.02] opacity-70'
                      : 'border-white/15 bg-white/5 shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`p-2 rounded-xl mt-0.5 ${
                          isLoan
                            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                            : isSplit
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {isLoan ? <HandHeart className="w-4 h-4" /> : <Split className="w-4 h-4" />}
                      </div>

                      <div>
                        <p className="text-xs font-bold text-white">{n.title}</p>
                        <p className="text-xs text-slate-300 mt-0.5">{n.message}</p>
                        <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Reminder: {new Date(n.reminder_date).toLocaleDateString()}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {!n.is_read && (
                        <button
                          onClick={() => onMarkRead(n.id)}
                          className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10"
                          title="Mark Read"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDismiss(n.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Dismiss"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="pt-4 border-t border-white/10 text-center">
          <p className="text-[11px] text-slate-500">
            Notifications are generated automatically when loan due dates or split requests are created.
          </p>
        </div>

      </div>
    </div>
  );
};
