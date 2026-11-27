import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Lock, KeyRound, UserCheck, Plus, Sparkles, Delete } from 'lucide-react';

export const AuthModal = ({ isOpen, onClose, initialMode = 'login' }) => {
  const { login, register, allUsers, switchUser, authError } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  const [username, setUsername] = useState('alex');
  const [pin, setPin] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleKeyPress = (num) => {
    if (pin.length < 4) {
      setPin((prev) => prev + num);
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

    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }

    setLoading(true);
    if (mode === 'login') {
      const res = await login(username, pin);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } else {
      if (!fullName) {
        setError('Full Name is required to register');
        setLoading(false);
        return;
      }
      const res = await register(username, pin, fullName, '₹');
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Registration failed');
      }
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm rounded-3xl bg-[#141829] border border-indigo-500/30 p-6 shadow-2xl animate-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">
                {mode === 'login' ? '4-Digit PIN Access' : 'Create New Profile'}
              </h3>
              <p className="text-[11px] text-slate-400">Isolated per-user data engine</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick User Selection Chips */}
        {allUsers && allUsers.length > 0 && mode === 'login' && (
          <div className="mt-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Quick Pick Profile:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setUsername(u.username);
                    setPin('1234'); // autofill demo pin for easy testing
                  }}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                    username === u.username
                      ? 'border-indigo-500 bg-indigo-500/20 text-white font-bold'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  @{u.username}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-3" autoComplete="off">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Your Full Name</label>
              <input
                type="text"
                required
                autoComplete="off"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Username</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* 4-Digit PIN Glowing Display */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5 text-center">
              Enter 4-Digit Numeric PIN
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
            <p className="text-xs text-rose-400 text-center font-semibold bg-rose-500/10 p-2 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || pin.length !== 4}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 transition-all active:scale-98 disabled:opacity-50"
          >
            {loading ? 'Verifying...' : mode === 'login' ? 'Unlock Dashboard' : 'Register & Launch'}
          </button>
        </form>

        <div className="mt-3 pt-3 border-t border-white/10 text-center">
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
              + Create New User Profile (4-PIN)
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
              ← Back to Sign In
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
