import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Wallet,
  Bell,
  PlusCircle,
  MinusCircle,
  ArrowRightLeft,
  Users,
  HandHeart,
  Split,
  CalendarClock,
  ChevronDown,
  LogOut,
  ShieldAlert,
  Building2,
  Plus,
  Target,
} from 'lucide-react';

export const Navbar = ({
  onOpenIncome,
  onOpenExpense,
  onOpenTransfer,
  onOpenLoan,
  onOpenSplit,
  onOpenCommitment,
  onOpenTarget,
  dailyTarget,
  onOpenAddAccount,
  onOpenNotifications,
  onOpenAuth,
  onNavigateTab,
  unreadCount = 0,
}) => {
  const { user, allUsers, switchUser, logout } = useAuth();
  const [userDropdown, setUserDropdown] = useState(false);
  const isTargetLimitHit = Boolean(dailyTarget?.isActive && (dailyTarget?.isLimitReached || dailyTarget?.isExceeded));

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c0f1d]/95 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">

          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0c0f1d] animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-base sm:text-xl tracking-tight text-white">EXPENSE</span>
                <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-black uppercase rounded-md bg-gradient-to-r from-amber-400 to-pink-500 text-black tracking-wider">
                  MAX
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons (Desktop pills) */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={onOpenIncome}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold text-xs transition-all hover:scale-105 active:scale-95 shadow-sm shadow-emerald-500/10"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              <span>Credit</span>
            </button>

            <button
              onClick={onOpenExpense}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold text-xs transition-all hover:scale-105 active:scale-95 shadow-sm shadow-rose-500/10"
            >
              <MinusCircle className="w-4 h-4 text-rose-400" />
              <span>Debit</span>
            </button>

            <button
              onClick={onOpenTransfer}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-semibold text-xs transition-all hover:scale-105 active:scale-95"
            >
              <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
              <span>Transfers</span>
            </button>

            <button
              onClick={onOpenLoan}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold text-xs transition-all hover:scale-105 active:scale-95"
            >
              <HandHeart className="w-4 h-4 text-indigo-400" />
              <span>Help</span>
            </button>

            <button
              onClick={onOpenSplit}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold text-xs transition-all hover:scale-105 active:scale-95"
            >
              <Split className="w-4 h-4 text-amber-400" />
              <span>Split</span>
            </button>

            <button
              onClick={onOpenCommitment}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 font-semibold text-xs transition-all hover:scale-105 active:scale-95"
            >
              <CalendarClock className="w-4 h-4 text-orange-400" />
              <span>RD & EMIs</span>
            </button>

            {onOpenTarget && (
              <button
                onClick={onOpenTarget}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold text-xs transition-all hover:scale-105 active:scale-95 border cursor-pointer ${isTargetLimitHit
                  ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border-rose-500/45 animate-pulse'
                  : 'bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                  }`}
                title="Set daily spend target & rollover limit"
              >
                <Target className={`w-4 h-4 ${isTargetLimitHit ? 'text-rose-400' : 'text-cyan-400'}`} />
                <span>
                  {dailyTarget?.isActive
                    ? isTargetLimitHit
                      ? 'Limit Hit!'
                      : `Target ₹${Math.max(0, Math.round(dailyTarget.remainingToday || 0)).toLocaleString('en-IN')}`
                    : 'Target'}
                </span>
              </button>
            )}
          </div>

          {/* Right Controls: Mobile Target + Notification Bell + User Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {onOpenTarget && (
              <button
                onClick={onOpenTarget}
                className={`lg:hidden flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-bold active:scale-95 transition-all cursor-pointer ${isTargetLimitHit
                  ? 'bg-rose-500/20 border-rose-500/45 text-rose-200 animate-pulse'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-500/30 text-cyan-300'
                  }`}
                title="Daily Spend Target"
              >
                <Target className={`w-4 h-4 ${isTargetLimitHit ? 'text-rose-400' : 'text-cyan-400'}`} />
                <span>Target</span>
              </button>
            )}

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all active:scale-95"
              title="View Reminders & Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-[9px] sm:text-[10px] font-black text-white shadow-md shadow-pink-500/40 animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Active User Switcher Pill */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdown(!userDropdown)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-xl bg-gradient-to-r from-white/10 to-white/5 border border-white/15 hover:border-indigo-500/50 transition-all text-left"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-md">
                    {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                      <span>{user.full_name || user.username}</span>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1 py-0.2 rounded">PIN:✓</span>
                    </div>
                    <div className="text-[10px] text-slate-400">@{user.username}</div>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {/* Dropdown for Active User */}
                {userDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#141829] border border-white/15 shadow-2xl shadow-black/80 py-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-4 py-2 border-b border-white/10">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Signed In As</p>
                      <p className="text-sm font-bold text-white truncate">{user.full_name || user.username}</p>
                      <p className="text-xs text-indigo-400 font-mono">@{user.username}</p>
                    </div>

                    <div className="pt-2 px-2 space-y-1">
                      <button
                        onClick={() => {
                          setUserDropdown(false);
                          onOpenAddAccount();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-emerald-400 hover:bg-emerald-500/10 transition-colors flex items-center gap-2"
                      >
                        <Building2 className="w-4 h-4" />
                        <span>+ Add Bank Account</span>
                      </button>

                      <button
                        onClick={() => {
                          logout();
                          setUserDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all"
              >
                Sign In with PIN
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
