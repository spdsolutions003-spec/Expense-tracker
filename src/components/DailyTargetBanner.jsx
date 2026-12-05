import React, { useState, useEffect } from 'react';
import {
  Target,
  AlertTriangle,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  SlidersHorizontal,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { AnimatedStatusEmoji } from './AnimatedStatusEmoji';
import { getTargetReactionMood } from '../utils/targetMood';

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, idx) => {
  const colors = ['#10b981', '#06b6d4', '#f59e0b', '#ec4899', '#8b5cf6', '#fde047'];
  return {
    id: idx,
    left: `${(idx * 3.6 + 2) % 96}%`,
    delay: `${(idx % 7) * 0.12}s`,
    duration: `${1.8 + (idx % 5) * 0.25}s`,
    color: colors[idx % colors.length],
    rotate: `${(idx * 47) % 360}deg`,
  };
});

export const DailyTargetBanner = ({ target, onOpenTargetModal, onOpenReaction }) => {
  const [showHistory, setShowHistory] = useState(false);
  const [showPopper, setShowPopper] = useState(false);
  const currency = '₹';

  const savedForToday = Boolean(
    target?.isActive && !target?.isExpired && (target?.carriedIn > 0 || target?.yesterdaySaved > 0)
  );

  // Trigger celebratory popper burst once per day when user views next day with carried-forward savings
  useEffect(() => {
    if (!savedForToday || !target?.today) return;
    const seenKey = `target_popper_seen_${target.today}_${target.carriedIn}_${target.yesterdaySaved}`;
    try {
      if (!localStorage.getItem(seenKey)) {
        localStorage.setItem(seenKey, '1');
        setShowPopper(true);
        const timer = setTimeout(() => setShowPopper(false), 3200);
        return () => clearTimeout(timer);
      }
    } catch {
      setShowPopper(true);
      const timer = setTimeout(() => setShowPopper(false), 3200);
      return () => clearTimeout(timer);
    }
  }, [savedForToday, target?.today, target?.carriedIn, target?.yesterdaySaved]);

  const triggerReplayPopper = () => {
    setShowPopper(false);
    setTimeout(() => setShowPopper(true), 20);
    setTimeout(() => setShowPopper(false), 3200);
  };

  if (!target || !target.isActive || target.dailyAmount <= 0) {
    return (
      <div className="rounded-2xl border border-dashed border-cyan-500/30 bg-[#12162b]/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-white">Daily Spend Target &amp; Carry-Forward</p>
            <p className="text-[11px] text-slate-400">
              Set a daily spend limit with Start &rarr; End Date — get alerted if maxed out &amp; carry savings forward.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenTargetModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-cyan-500/20 transition-all active:scale-95 cursor-pointer"
        >
          <Target className="w-3.5 h-3.5" />
          <span>Set Daily Target</span>
        </button>
      </div>
    );
  }

  const {
    baseTarget = 0,
    carriedIn = 0,
    availableLimit = 0,
    spentToday = 0,
    remainingToday = 0,
    nextDayCarryForward = 0,
    percentUsed = 0,
    isLimitReached = false,
    isExceeded = false,
    overAmount = 0,
    yesterdaySaved = 0,
    yesterdayExceeded = false,
    yesterdayOverAmount = 0,
    carryForwardEnabled = true,
    statusMessage = '',
    history = [],
    today = '',
    startDate = '',
    endDate = null,
    selectedCategories = [],
    salaryProjection = null,
    isExpired = false,
    isLastDay = false,
    daysRemaining = 0,
  } = target;

  const reaction = getTargetReactionMood(target);
  const emojiVariant = reaction?.emojiVariant || (carriedIn > 0 ? 'popper' : 'party');
  const isAngry = reaction?.mood === 'angry';
  const isNervous = reaction?.mood === 'nervous';
  const isWarning = isNervous || (!isLimitReached && !isExceeded && percentUsed >= 75);
  const barWidth = Math.min(100, Math.max(0, percentUsed));
  const celebrateAmount = carriedIn > 0 ? carriedIn : yesterdaySaved;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border p-4 sm:p-5 shadow-xl space-y-3.5 transition-all ${isExceeded || isLimitReached
          ? 'border-rose-500/50 bg-gradient-to-r from-rose-950/50 via-[#1b1224] to-[#12162b]'
          : savedForToday
            ? 'border-emerald-500/45 bg-gradient-to-r from-emerald-950/35 via-[#111d2f] to-[#12162b]'
            : isWarning
              ? 'border-amber-500/40 bg-gradient-to-r from-amber-950/35 via-[#191629] to-[#12162b]'
              : 'border-cyan-500/30 bg-gradient-to-r from-cyan-950/35 via-[#131932] to-[#12162b]'
        }`}
    >
      {/* Keyframes for Confetti Popper + Huge Box Emoji Animations */}
      <style>{`
        @keyframes popperFall {
          0% { transform: translateY(-20px) rotate(0deg) scale(1); opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(230px) rotate(540deg) scale(0.75); opacity: 0; }
        }
        @keyframes partyEmojiPop {
          0%, 100% { transform: translateY(0) scale(1) rotate(-6deg); }
          50% { transform: translateY(-5px) scale(1.16) rotate(8deg); }
        }
        @keyframes cryEmojiSob {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          25% { transform: translateY(2px) rotate(-6deg) scale(1.06); }
          50% { transform: translateY(-2px) rotate(6deg) scale(1.1); }
          75% { transform: translateY(2px) rotate(-4deg) scale(1.04); }
        }
      `}</style>

      {/* Animated Confetti Party Popper Overlay */}
      {showPopper && (
        <div className="pointer-events-none fixed inset-x-0 top-12 z-50 h-60 overflow-hidden">
          {CONFETTI_PIECES.map((p) => (
            <span
              key={p.id}
              className="absolute top-0 w-2.5 h-3.5 rounded-sm"
              style={{
                left: p.left,
                backgroundColor: p.color,
                transform: `rotate(${p.rotate})`,
                animation: `popperFall ${p.duration} ease-out ${p.delay} forwards`,
              }}
            />
          ))}
          <div className="mx-auto mt-3 w-fit px-4 py-2 rounded-full bg-emerald-600/95 border border-emerald-300/60 text-white font-black text-xs shadow-2xl flex items-center gap-2 animate-bounce">
            <span className="text-base" role="img" aria-label="popper">🎉</span>
            <span>
              {celebrateAmount > 0
                ? `Money Saved! +${currency}${celebrateAmount.toLocaleString('en-IN')} Carried Forward to Today!`
                : `Awesome! Saving ${currency}${Math.max(0, remainingToday).toLocaleString('en-IN')} today!`}
            </span>
            <span className="text-base" role="img" aria-label="confetti">🎊</span>
          </div>
        </div>
      )}

      {/* Top Row: Title + Window Date Badge + Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className={`p-2 rounded-xl border ${isExceeded || isLimitReached
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
                : savedForToday
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                  : isWarning
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                    : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
              }`}
          >
            <AnimatedStatusEmoji variant={emojiVariant} className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-white">Today&apos;s Spend Target</h3>

              {endDate && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${isExpired
                      ? 'bg-slate-500/20 text-slate-300 border-slate-500/40'
                      : 'bg-indigo-500/20 text-indigo-200 border-indigo-500/35'
                    }`}
                >
                  <Calendar className="w-3 h-3" />
                  <span>
                    {isExpired
                      ? `Ended ${endDate}`
                      : isLastDay
                        ? `Ends Today (${endDate})`
                        : `Till ${endDate} • ${daysRemaining}d left`}
                  </span>
                </span>
              )}

              {isAngry ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse">
                  😡 DOUBLE TARGET SPENT ({percentUsed}%)!
                </span>
              ) : isExceeded ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                  😭 SPENT {currency}{overAmount.toLocaleString('en-IN')} MORE!
                </span>
              ) : isLimitReached ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-200 border border-amber-500/40 animate-pulse">
                  😰 MAX LIMIT REACHED (100%)
                </span>
              ) : isNervous ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  😰 NEARING LIMIT ({percentUsed}%)
                </span>
              ) : carriedIn > 0 ? (
                <button
                  type="button"
                  onClick={triggerReplayPopper}
                  className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/35 flex items-center gap-1 cursor-pointer"
                  title="Tap to replay party popper celebration!"
                >
                  <span>🎉</span>
                  <span>+{currency}{carriedIn.toLocaleString('en-IN')} Saved &amp; Carried In</span>
                </button>
              ) : remainingToday > 0 ? (
                <button
                  type="button"
                  onClick={triggerReplayPopper}
                  className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 cursor-pointer"
                  title="Tap for celebration popper!"
                >
                  <span>🥳</span>
                  <span>Saving {currency}{remainingToday.toLocaleString('en-IN')} today</span>
                </button>
              ) : null}
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">{statusMessage}</p>
            {selectedCategories && selectedCategories.length > 0 && (
              <div className="flex items-center gap-1 flex-wrap mt-1.5">
                <span className="text-[9px] font-bold uppercase text-slate-400 mr-0.5">Tracking:</span>
                {selectedCategories.map((cat) => (
                  <span
                    key={cat.id}
                    className="text-[9px] font-bold px-1.5 py-0.5 rounded-md border"
                    style={{
                      backgroundColor: `${cat.color_hex || '#06b6d4'}20`,
                      color: cat.color_hex || '#67e8f9',
                      borderColor: `${cat.color_hex || '#06b6d4'}40`,
                    }}
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {savedForToday && (
            <button
              type="button"
              onClick={triggerReplayPopper}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
              title="Celebrate saved target!"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>🎉 Popper</span>
            </button>
          )}
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory((s) => !s)}
              className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>Rollover Log</span>
              {showHistory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenTargetModal}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Target</span>
          </button>
        </div>
      </div>

      {/* Next-Day Savings Celebration Banner 🎉 */}
      {!isExpired && savedForToday && !isExceeded && (
        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-between gap-2 text-xs text-emerald-200 font-bold">
          <div className="flex items-center gap-2">
            <span className="text-lg leading-none" role="img" aria-label="party popper">🎉</span>
            <span>
              Next-Day Bonus Unlocked! You saved{' '}
              <strong className="text-white">{currency}{celebrateAmount.toLocaleString('en-IN')}</strong> from previous day(s) — carried forward into today&apos;s limit!
            </span>
          </div>
          <TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        </div>
      )}

      {/* Cry / Angry Emoji 😭 / 😡 Alert Box when Spent More than Target (Today OR Yesterday) */}
      {(isExceeded || isLimitReached || yesterdayExceeded) && (
        <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center gap-2.5 text-xs text-rose-100 font-bold">
          <span className="text-2xl leading-none flex-shrink-0" role="img" aria-label="reaction face">
            {isAngry ? '😡' : isExceeded ? '😭' : yesterdayExceeded ? '😢' : '😰'}
          </span>
          <span>
            {isAngry
              ? `Double Target Blown! You've spent ${currency}${spentToday.toLocaleString('en-IN')} today — 2x or more than your ${currency}${availableLimit.toLocaleString('en-IN')} target!`
              : isExceeded
                ? `Oh no! You spent ${currency}${overAmount.toLocaleString('en-IN')} MORE than today's ${currency}${availableLimit.toLocaleString('en-IN')} target! Try to hold back extra spending today.`
                : isLimitReached
                  ? `Max daily limit reached! You used 100% of today's ${currency}${availableLimit.toLocaleString('en-IN')} target — ₹0 remaining today.`
                  : `Yesterday you spent ${currency}${yesterdayOverAmount.toLocaleString('en-IN')} more than your target, so ₹0 carried forward into today.`}
          </span>
        </div>
      )}

      {/* 4 KPI Numbers Row (when not expired) */}
      {!isExpired ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase font-bold">Daily Base Target</p>
              <p className="text-sm sm:text-base font-black text-white font-mono-numbers mt-0.5">
                {currency}{baseTarget.toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-500">{startDate}{endDate ? ` → ${endDate}` : ''}</p>
            </div>

            {/* Box 2: Carried Forward In (Shows 😎 when carried forward, or Waiting for pending tomorrow amount ⏳) */}
            <div
              onClick={() => {
                if (onOpenReaction) onOpenReaction();
              }}
              className={`relative overflow-hidden p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${carriedIn > 0
                  ? 'bg-emerald-500/15 border-emerald-500/35 hover:border-emerald-400'
                  : 'bg-cyan-500/10 border-cyan-500/25 hover:border-cyan-400/50'
                }`}
              title={
                carriedIn > 0
                  ? `₹${carriedIn.toLocaleString('en-IN')} carried forward into today!`
                  : `Waiting for ₹${nextDayCarryForward.toLocaleString('en-IN')} to carry forward tomorrow`
              }
            >
              <div className="min-w-0 z-10">
                <p className="text-[10px] text-emerald-400 uppercase font-bold truncate">
                  {carriedIn > 0 ? 'Carried Forward!' : 'Carry Forward'}
                </p>
                <p className="text-sm sm:text-base font-black text-emerald-300 font-mono-numbers mt-0.5">
                  +{currency}{carriedIn.toLocaleString('en-IN')}
                </p>
                {carriedIn === 0 && !isLastDay && nextDayCarryForward > 0 ? (
                  <p className="text-[10px] text-cyan-300 font-bold truncate mt-0.5">
                    Waiting: {currency}{nextDayCarryForward.toLocaleString('en-IN')}
                  </p>
                ) : carriedIn > 0 && !isLastDay && nextDayCarryForward > 0 ? (
                  <p className="text-[10px] text-emerald-200/80 truncate mt-0.5">
                    Next waiting: {currency}{nextDayCarryForward.toLocaleString('en-IN')}
                  </p>
                ) : null}
              </div>

              {(carriedIn > 0 || (!isLastDay && nextDayCarryForward > 0)) && (
                <div className="flex-shrink-0">
                  <AnimatedStatusEmoji
                    variant={carriedIn > 0 ? 'cool' : 'waiting'}
                    className="w-12 h-12 sm:w-14 sm:h-14"
                  />
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
              <p className="text-[10px] text-cyan-300 uppercase font-bold">Today&apos;s Expenses</p>
              <p className="text-sm sm:text-base font-black text-cyan-200 font-mono-numbers mt-0.5">
                {currency}{availableLimit.toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-slate-400">Spent: {currency}{spentToday.toLocaleString('en-IN')}</p>
            </div>

            <div
              onClick={() => {
                if (onOpenReaction) onOpenReaction();
                else if (!isExceeded && !isLimitReached) triggerReplayPopper();
              }}
              className={`relative overflow-hidden p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${isAngry
                  ? 'bg-red-500/20 border-red-500/50 hover:border-red-400'
                  : isExceeded || isLimitReached
                    ? 'bg-rose-500/15 border-rose-500/35 hover:border-rose-400'
                    : isNervous
                      ? 'bg-amber-500/15 border-amber-500/40 hover:border-amber-400'
                      : 'bg-indigo-500/15 border-indigo-500/35 hover:border-emerald-400/50'
                }`}
              title="Tap to view full-screen target reaction!"
            >
              <div className="min-w-0 z-10">
                <p className="text-[10px] text-slate-300 uppercase font-bold truncate">
                  {isAngry
                    ? '😡 Double Limit!'
                    : isExceeded
                      ? 'Used More!'
                      : isNervous
                        ? '😰 Nearing Limit!'
                        : isLastDay
                          ? 'Final Day Saved'
                          : carryForwardEnabled
                            ? 'Carries to Tomorrow'
                            : 'Saved Today'}
                </p>
                <p
                  className={`text-sm sm:text-base font-black font-mono-numbers mt-0.5 ${isExceeded || isLimitReached
                      ? 'text-rose-300'
                      : isNervous
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}
                >
                  {isExceeded
                    ? `-${currency}${overAmount.toLocaleString('en-IN')}`
                    : isLimitReached
                      ? `${currency}0`
                      : `${currency}${(isLastDay || !carryForwardEnabled ? Math.max(0, remainingToday) : nextDayCarryForward).toLocaleString('en-IN')}`}
                </p>
              </div>

              {/* HUGE Expressive Animated Emoji (Microsoft Teams / WhatsApp style) */}
              <div className="flex-shrink-0">
                <AnimatedStatusEmoji
                  variant={emojiVariant}
                  className="w-14 h-14 sm:w-16 sm:h-16"
                />
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-400 font-semibold">
                Spent {currency}{spentToday.toLocaleString('en-IN')} of {currency}{availableLimit.toLocaleString('en-IN')} today
              </span>
              <span
                className={`font-black font-mono ${isExceeded || isLimitReached ? 'text-rose-400' : isWarning ? 'text-amber-300' : 'text-cyan-300'
                  }`}
              >
                {percentUsed}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${isExceeded || isLimitReached
                    ? 'bg-gradient-to-r from-rose-500 to-pink-500'
                    : isWarning
                      ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                      : 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                  }`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="p-3 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-between gap-2 text-xs">
          <span className="text-indigo-200 font-bold">
            Target period ({startDate} &rarr; {endDate}) completed! Tap Target to start a new date window.
          </span>
          <button
            type="button"
            onClick={onOpenTargetModal}
            className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs cursor-pointer flex-shrink-0"
          >
            Set New Range
          </button>
        </div>
      )}

          {/* Expandable Day-by-Day Carry-Forward History */}
      {salaryProjection && (
        <div className="p-2.5 sm:p-3 rounded-2xl bg-black/30 border border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-sm" role="img" aria-label="money">💰</span>
            <span className="text-slate-300">
              Till Next Salary (<strong className="text-white">{salaryProjection.nextSalaryDate}</strong> •{' '}
              <strong className="text-cyan-300">{salaryProjection.daysUntilSalary}d</strong>):
            </span>
          </div>
          <div className="flex items-center gap-3 flex-wrap font-mono-numbers">
            <span className="text-slate-400">
              Need: <strong className="text-amber-300">{currency}{(salaryProjection.remainingTargetSpendTillSalary || 0).toLocaleString('en-IN')}</strong>
            </span>
            <span className={salaryProjection.projectedCashLeftTillSalary >= 0 ? 'text-emerald-300 font-black' : 'text-rose-300 font-black'}>
              Est. Savings Left: {salaryProjection.projectedCashLeftTillSalary >= 0 ? '+' : '-'}{currency}
              {Math.abs(salaryProjection.projectedCashLeftTillSalary || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      )}

      {showHistory && history.length > 0 && (
        <div className="pt-2 border-t border-white/10 space-y-1.5 animate-in fade-in">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Daily Rollover Breakdown (Unspent balance carried forward till End Date)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
            {history.map((h) => (
              <div
                key={h.date}
                className="flex items-center justify-between p-2.5 rounded-xl bg-black/30 border border-white/5 text-[11px] gap-2"
              >
                <div className="min-w-0">
                  <p className="font-bold text-white">
                    {h.date === today ? 'Today' : h.date}
                    {h.carriedIn > 0 && (
                      <span className="text-[10px] text-emerald-400 ml-1">
                        (+{currency}{h.carriedIn.toLocaleString('en-IN')} prev)
                      </span>
                    )}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Limit: {currency}{h.availableLimit.toLocaleString('en-IN')} • Spent: {currency}{h.spent.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  {h.isExceeded ? (
                    <span className="text-[10px] font-black text-rose-400">
                      😭 Over {currency}{Math.abs(h.remaining).toLocaleString('en-IN')}
                    </span>
                  ) : h.isLimitReached ? (
                    <span className="text-[10px] font-black text-rose-300">Max Limit</span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-300 flex items-center gap-0.5">
                      <ArrowRight className="w-3 h-3" />
                      <span>🎉 +{currency}{h.carryOut.toLocaleString('en-IN')}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
