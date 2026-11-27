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
                <span>Help</span>
              </button>

              <button
                onClick={() => {
                  setIsActionMenuOpen(false);
                  onOpenCommitment();
                }}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-orange-500/15 border border-orange-500/30 text-orange-300 font-bold text-xs active:scale-95"
              >
                <CalendarClock className="w-5 h-5 text-orange-400" />
                <span>RD & EMIs</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0c0f1d]/95 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex items-center justify-around lg:hidden shadow-2xl">
        {/* 1. Overview */}
        <button
          onClick={() => onSelectTab('overview')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'overview' ? 'text-indigo-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[10px]">Overview</span>
        </button>

        {/* 2. RD & EMIs */}
        <button
          onClick={() => onSelectTab('commitments')}
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'commitments' ? 'text-orange-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <CalendarClock className="w-5 h-5" />
          <span className="text-[10px]">RD & EMIs</span>
          {commitmentsCount > 0 && (
            <span className="absolute -top-1 right-2 w-4 h-4 rounded-full bg-rose-500 text-[9px] font-black text-white flex items-center justify-center">
              {commitmentsCount}
            </span>
          )}
        </button>

        {/* 3. Floating Quick Action Central Button */}
        <div className="relative -top-3">
          <button
            onClick={() => setIsActionMenuOpen(!isActionMenuOpen)}
            className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-xl shadow-indigo-600/40 border-2 border-[#0c0f1d] active:scale-90 transition-transform"
          >
            <Plus className={`w-6 h-6 transition-transform duration-200 ${isActionMenuOpen ? 'rotate-45' : ''}`} />
          </button>
        </div>

        {/* 4. Split Bills */}
        <button
          onClick={() => onSelectTab('split')}
          className={`relative flex flex-col items-center gap-1 transition-all ${activeTab === 'split' ? 'text-amber-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
            }`}
        >
          <Split className="w-5 h-5" />
          <span className="text-[10px]">Split Bills</span>
          {splitCount > 0 && (
            <span className="absolute -top-1 right-1 w-4 h-4 rounded-full bg-amber-500 text-[9px] font-black text-black flex items-center justify-center">
              {splitCount}
            </span>
          )}
        </button>

        {/* 5. Deep Financial Analytics & KPI Dashboards */}
        <button
          onClick={() => onSelectTab('analytics')}
          className={`relative flex flex-col items-center gap-1 transition-all ${
            activeTab === 'analytics' ? 'text-emerald-400 font-bold scale-105' : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px]">Analytics</span>
        </button>
      </nav>
    </>
  );
};
