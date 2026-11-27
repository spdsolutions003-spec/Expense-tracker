import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Wallet, KeyRound, UserCheck, Plus, Sparkles, Delete, ShieldCheck, ArrowRight } from 'lucide-react';

export const AuthScreen = () => {
  const { login, register, allUsers, loading } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(null);

  const handleKeyPress = (num) => {
    if (pin.length < 4) {
      setPin((prev) => prev + num);
      setError(null);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setPin('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError('Please enter your username');
      return;
    }

    if (pin.length !== 4) {
      setError('Please enter a 4-digit numeric PIN');
      return;
    }

    if (mode === 'login') {
      const res = await login(username, pin);
      if (!res.success) {
        setError(res.error || 'Invalid username or PIN');
      }
    } else {
      if (!fullName.trim()) {
        setError('Please enter your full name');
        return;
      }
      const res = await register(username, pin, fullName, '₹');
      if (!res.success) {
        setError(res.error || 'Registration failed');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#090b14] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm rounded-3xl bg-[#141829]/95 border border-white/10 p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative z-10 animate-in zoom-in-95">
        
        {/* Brand Header */}
        <div className="text-center pb-4 border-b border-white/10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center mx-auto mb-3 shadow-xl shadow-indigo-600/30">
            <Wallet className="w-7 h-7 text-white" />
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="text-xl font-black text-white tracking-tight">EXPENSE</h1>
            <span className="px-1.5 py-0.5 text-[10px] font-black uppercase rounded-md bg-gradient-to-r from-amber-400 to-pink-500 text-black tracking-wider">
              MAX
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'login' ? 'Sign in with your 4-digit PIN' : 'Create your account to start'}
          </p>
        </div>

        {/* Quick User Selection Chips (if any users exist) */}
        {allUsers && allUsers.length > 0 && mode === 'login' && (
          <div className="mt-3.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Select Your Profile:
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setUsername(u.username);
                    setPin('');
                    setError(null);
                  }}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-xl border transition-all ${
                    username.toLowerCase() === u.username.toLowerCase()
                      ? 'border-indigo-500 bg-indigo-500/25 text-white font-bold shadow-sm shadow-indigo-500/20'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  @{u.username}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-4" autoComplete="off">
          {mode === 'register' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Your Full Name</label>
              <input
                type="text"
                required
                autoComplete="off"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Username</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 4-Digit PIN Glowing Display */}
          <div>
            <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1 text-center">
              4-Digit Numeric PIN
            </label>
            <div className="flex items-center justify-center gap-3 py-2">
              {[0, 1, 2, 3].map((idx) => {
                const filled = pin.length > idx;
                return (
                  <div
                    key={idx}
                    className={`w-11 h-12 rounded-xl border flex items-center justify-center text-lg font-black transition-all ${
                      filled
                        ? 'border-indigo-400 bg-indigo-500/30 text-white shadow-lg shadow-indigo-500/30 scale-105'
                        : 'border-white/15 bg-white/5 text-slate-600'
                    }`}
                  >
                    {filled ? '●' : '—'}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tactile Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleKeyPress(n.toString())}
                className="py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white font-extrabold text-sm transition-all active:scale-95"
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              className="py-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-xs font-bold text-slate-400 hover:text-rose-400 transition-all active:scale-95"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleKeyPress('0')}
              className="py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white font-extrabold text-sm transition-all active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white flex items-center justify-center transition-all active:scale-95 text-slate-400 hover:text-white"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>

          {error && (
            <p className="text-xs text-rose-400 text-center font-semibold bg-rose-500/10 p-2 rounded-xl border border-rose-500/20">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || pin.length !== 4 || !username}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-500 hover:from-indigo-500 hover:to-emerald-400 text-white font-extrabold text-sm shadow-xl shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Processing...' : mode === 'login' ? 'Sign In & Unlock' : 'Register Profile'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-4 pt-3.5 border-t border-white/10 text-center">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setPin('');
                setError(null);
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold"
            >
              + New User? Register with 4-Digit PIN
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setPin('');
                setError(null);
              }}
              className="text-xs text-slate-400 hover:text-white font-bold"
            >
              ← Already registered? Sign In
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
