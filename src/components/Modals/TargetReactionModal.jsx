import React, { useEffect, useState, useRef } from 'react';
import { X, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { AnimatedStatusEmoji } from '../AnimatedStatusEmoji';
import { getTargetReactionMood } from '../../utils/targetMood';

const FULLSCREEN_CONFETTI = Array.from({ length: 42 }, (_, idx) => {
  const colors = ['#10b981', '#06b6d4', '#f59e0b', '#ec4899', '#8b5cf6', '#fde047'];
  return {
    id: idx,
    left: `${(idx * 2.4 + 1) % 98}%`,
    delay: `${(idx % 9) * 0.14}s`,
    duration: `${2.2 + (idx % 5) * 0.35}s`,
    color: colors[idx % colors.length],
    rotate: `${(idx * 53) % 360}deg`,
  };
});

const RAINDROPS = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 4.2 + 2) % 97}%`,
  delay: `${(idx % 6) * 0.2}s`,
  duration: `${1.1 + (idx % 4) * 0.25}s`,
}));

export const TargetReactionModal = ({ isOpen, onClose, onEditTarget, target }) => {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || !target) return;
    setSecondsLeft(5);

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    const timer = setTimeout(() => {
      onCloseRef.current();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [isOpen, target]);

  if (!isOpen || !target) return null;

  const reaction = getTargetReactionMood(target);
  if (!reaction) return null;

  const { mood, emojiVariant, badgeText, headline, message } = reaction;
  const currency = '₹';
  const {
    availableLimit = 0,
    spentToday = 0,
    remainingToday = 0,
    carriedIn = 0,
    overAmount = 0,
    selectedCategories = [],
  } = target;

  const theme =
    mood === 'angry'
      ? {
        cardBorder: 'border-red-500/60',
        cardBg: 'bg-gradient-to-b from-[#330d12] via-[#1c0c14] to-[#0d0c16]',
        badge: 'bg-red-500 text-white',
        glow: 'bg-red-500/25',
        btn: 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-600/35',
      }
      : mood === 'cry'
        ? {
          cardBorder: 'border-rose-500/55',
          cardBg: 'bg-gradient-to-b from-[#2b1022] via-[#151226] to-[#0d0e1a]',
          badge: 'bg-rose-500/25 text-rose-200 border border-rose-500/45',
          glow: 'bg-sky-500/20',
          btn: 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white shadow-rose-600/30',
        }
        : mood === 'nervous'
          ? {
            cardBorder: 'border-amber-500/55',
            cardBg: 'bg-gradient-to-b from-[#2a1e0e] via-[#17182b] to-[#0d101f]',
            badge: 'bg-amber-500/25 text-amber-200 border border-amber-400/50',
            glow: 'bg-amber-500/20',
            btn: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black shadow-amber-500/30',
          }
          : {
            cardBorder: 'border-emerald-500/55',
            cardBg: 'bg-gradient-to-b from-[#0d2b22] via-[#101c2f] to-[#0c1020]',
            badge: 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50',
            glow: 'bg-emerald-500/25',
            btn: 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black shadow-emerald-500/30',
          };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in"
      onClick={onClose}
    >
      <style>{`
        @keyframes modalConfettiDrop {
          0% { transform: translateY(-40px) rotate(0deg) scale(1); opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateY(105vh) rotate(720deg) scale(0.8); opacity: 0; }
        }
        @keyframes modalTearRain {
          0% { transform: translateY(-20px); opacity: 0; }
          25% { opacity: 0.7; }
          100% { transform: translateY(105vh); opacity: 0; }
        }
        @keyframes shrinkBar5s {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>

      {/* Full-Screen Mood Particle Backdrop */}
      {mood === 'happy' && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          {FULLSCREEN_CONFETTI.map((p) => (
            <span
              key={p.id}
              className="absolute top-0 w-3 h-4 rounded-sm"
              style={{
                left: p.left,
                backgroundColor: p.color,
                transform: `rotate(${p.rotate})`,
                animation: `modalConfettiDrop ${p.duration} linear ${p.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {mood === 'cry' && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          {RAINDROPS.map((r) => (
            <span
              key={r.id}
              className="absolute top-0 w-1 h-6 rounded-full bg-gradient-to-b from-sky-200 to-sky-500/70"
              style={{
                left: r.left,
                animation: `modalTearRain ${r.duration} linear ${r.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Centered Hero Modal Card */}
      <div
        className={`relative z-10 w-full max-w-md rounded-3xl border ${theme.cardBorder} ${theme.cardBg} p-6 sm:p-8 shadow-2xl text-center space-y-5 animate-in zoom-in-95`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close X */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Status Pill */}
        <div className="pt-1">
          <span className={`inline-block text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${theme.badge}`}>
            {badgeText}
          </span>
        </div>

        {/* GIANT Animated 3D Emoji */}
        <div className="relative flex items-center justify-center py-2">
          <div className={`absolute w-36 h-36 rounded-full blur-2xl ${theme.glow}`} />
          <AnimatedStatusEmoji
            variant={emojiVariant}
            className="w-32 h-32 sm:w-40 sm:h-40 relative z-10"
          />
        </div>

        {/* Headline & Explanation */}
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {headline}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Quick 3-Metric Summary */}
        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="p-2.5 rounded-2xl bg-black/35 border border-white/10">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Today Limit</p>
            <p className="text-sm font-black text-cyan-300 font-mono-numbers mt-0.5">
              {currency}{availableLimit.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-2.5 rounded-2xl bg-black/35 border border-white/10">
            <p className="text-[10px] text-slate-400 uppercase font-bold">Spent Today</p>
            <p className="text-sm font-black text-white font-mono-numbers mt-0.5">
              {currency}{spentToday.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="p-2.5 rounded-2xl bg-black/35 border border-white/10">
            <p className="text-[10px] text-slate-400 uppercase font-bold">
              {overAmount > 0 ? 'Over Limit' : carriedIn > 0 ? 'Carried In' : 'Left Today'}
            </p>
            <p
              className={`text-sm font-black font-mono-numbers mt-0.5 ${overAmount > 0 ? 'text-rose-400' : 'text-emerald-300'
                }`}
            >
              {overAmount > 0
                ? `-${currency}${overAmount.toLocaleString('en-IN')}`
                : carriedIn > 0
                  ? `+${currency}${carriedIn.toLocaleString('en-IN')}`
                  : `${currency}${Math.max(0, remainingToday).toLocaleString('en-IN')}`}
            </p>
          </div>
        </div>

        {/* Tracked Categories Chips */}
        {selectedCategories && selectedCategories.length > 0 && (
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {selectedCategories.map((cat) => (
              <span
                key={cat.id}
                className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/15 bg-white/5 text-slate-200"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 pt-2">
          {onEditTarget && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditTarget();
              }}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Edit Target</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`flex-1 py-3 px-5 rounded-2xl font-extrabold text-xs sm:text-sm shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${theme.btn}`}
          >
            <span>Continue ({secondsLeft}s)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 5-second Auto-Close Progress Bar */}
        <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden mt-2">
          <div
            className="h-full bg-white/50 rounded-full"
            style={{ animation: 'shrinkBar5s 5s linear forwards' }}
          />
        </div>
      </div>
    </div>
  );
};
