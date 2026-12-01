import React, { useState } from 'react';
import {
  Wallet,
  HandHeart,
  Split,
  BarChart3,
  CalendarClock,
  Plus,
  X,
  PlusCircle,
  MinusCircle,
  ArrowRightLeft,
  Building2,
  Target,
} from 'lucide-react';

export const MobileBottomNav = ({
  activeTab,
  onSelectTab,
  loanCount = 0,
  splitCount = 0,
  commitmentsCount = 0,
  onOpenIncome,
  onOpenExpense,
  onOpenTransfer,
  onOpenLoan,
  onOpenSplit,
  onOpenCommitment,
  onOpenTarget,
  onOpenAddAccount,
}) => {
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Floating Action Sheet Backdrop */}
      {isActionMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden animate-in fade-in"
          onClick={() => setIsActionMenuOpen(false)}
        >
          <div
            className="absolute bottom-20 left-4 right-4 bg-[#141829] border border-white/15 rounded-3xl p-4 shadow-2xl space-y-2 animate-in slide-in-from-bottom-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10 px-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Quick Actions</span>
              <button onClick={() => setIsActionMenuOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenIncome();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-xs active:scale-95"
              >
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <span>Credit</span>
              </button>

              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenExpense();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 font-bold text-xs active:scale-95"
              >
                <MinusCircle className="w-5 h-5 text-rose-400" />
                <span>Debit</span>
              </button>

              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenTransfer();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-bold text-xs active:scale-95"
              >
                <ArrowRightLeft className="w-5 h-5 text-cyan-400" />
                <span>Transfer</span>
              </button>

              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenSplit();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs active:scale-95"
              >
                <Split className="w-5 h-5 text-amber-400" />
                <span>Split</span>
              </button>

              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenLoan();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-bold text-xs active:scale-95"
              >
                <HandHeart className="w-5 h-5 text-indigo-400" />
                <span>+ New Help Entry</span>
              </button>

              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenCommitment();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-orange-500/15 border border-orange-500/30 text-orange-300 font-bold text-xs active:scale-95"
              >
                <CalendarClock className="w-5 h-5 text-orange-400" />
                <span>+ RD & EMIs</span>
              </button>

              {onOpenTarget && (
                <button
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    onOpenTarget();
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-200 font-bold text-xs active:scale-95"
                >
                  <Target className="w-4 h-4 text-cyan-400" />
                  <span>Daily Spend Target &amp; Carry-Forward</span>
                </button>
              )}
            </div>

            {/* Direct Dashboard Page Switcher on Mobile */}
            <div className="pt-2 border-t border-white/10">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 mb-1.5">
                Go to Dashboard Page
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    onSelectTab('loans');
                  }}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-200 font-bold text-xs active:scale-95"
                >
                  <span className="flex items-center gap-1.5">
                    <HandHeart className="w-4 h-4 text-indigo-400" />
                    <span>Helping Hand Page</span>
                  </span>
                  {loanCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-indigo-500 text-white text-[9px] font-black">
                      {loanCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    setIsActionMenuOpen(false);
                    onSelectTab('commitments');
                  }}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-orange-600/15 border border-orange-500/35 text-orange-200 font-bold text-xs active:scale-95"
                >
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-orange-400" />
                    <span>RD & EMIs Page</span>
                  </span>
                  {commitmentsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black">
                      {commitmentsCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar (6-column layout with direct Help tab + central + button) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0c0f1d]/95 backdrop-blur-xl border-t border-white/10 px-1.5 py-2 grid grid-cols-6 items-center lg:hidden shadow-2xl">
        {/* 1. Overview */}
        <button
          onClick={() => onSelectTab('overview')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'overview' ? 'text-indigo-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9px] sm:text-[10px]">Ledger</span>
        </button>

        {/* 2. Helping Hand (Direct Help Dashboard Access!) */}
        <button
          onClick={() => onSelectTab('loans')}
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'loans' ? 'text-indigo-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <HandHeart className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9px] sm:text-[10px]">Help</span>
          {loanCount > 0 && (
            <span className="absolute -top-1 right-1.5 w-3.5 h-3.5 rounded-full bg-indigo-500 text-[8px] font-black text-white flex items-center justify-center">
              {loanCount}
            </span>
          )}
        </button>

        {/* 3. RD & EMIs */}
        <button
          onClick={() => onSelectTab('commitments')}
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'commitments' ? 'text-orange-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9px] sm:text-[10px]">RD/EMI</span>
          {commitmentsCount > 0 && (
            <span className="absolute -top-1 right-1.5 w-3.5 h-3.5 rounded-full bg-rose-500 text-[8px] font-black text-white flex items-center justify-center">
              {commitmentsCount}
            </span>
          )}
        </button>

        {/* 4. Floating Quick Action Central Button */}
        <div className="relative -top-2.5 flex justify-center">
          <button
            onClick={() => setIsActionMenuOpen(!isActionMenuOpen)}
            className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-xl shadow-indigo-600/40 border-2 border-[#0c0f1d] active:scale-90 transition-transform"
          >
            <Plus className={`w-5 h-5 transition-transform duration-200 ${isActionMenuOpen ? 'rotate-45' : ''}`} />
          </button>
        </div>

        {/* 5. Split Bills */}
        <button
          onClick={() => onSelectTab('split')}
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'split' ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <Split className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9px] sm:text-[10px]">Split</span>
          {splitCount > 0 && (
            <span className="absolute -top-1 right-1.5 w-3.5 h-3.5 rounded-full bg-amber-500 text-[8px] font-black text-black flex items-center justify-center">
              {splitCount}
            </span>
          )}
        </button>

        {/* 6. Deep Financial Analytics & KPI Dashboards */}
        <button
          onClick={() => onSelectTab('analytics')}
          className={`relative flex flex-col items-center gap-1 transition-all ${
            activeTab === 'analytics' ? 'text-emerald-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9px] sm:text-[10px]">Stats</span>
        </button>
      </nav>
    </>
  );
};
