'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowRight, Eye, EyeOff, Zap } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('djpalace01@gmail.com');
  const [password, setPassword] = useState('djpalace_admin_2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fillAdminCredentials = () => {
    setEmail('djpalace01@gmail.com');
    setPassword('djpalace_admin_2026');
    setError('');
  };

  const handleAdminLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.user?.role !== 'admin') {
        throw new Error('Access denied. This account does not have Admin privileges.');
      }

      if (data.token) {
        localStorage.setItem('rs_auth_token', data.token);
      }

      window.location.href = '/admin';
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 pb-28">
      <div className="max-w-md w-full obsidian-card rounded-3xl p-8 shadow-obsidian space-y-6 text-white">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-red-600 to-black p-[1.5px] shadow-[0_0_20px_rgba(220,38,38,0.45)]">
            <div className="w-full h-full bg-[#09090C] rounded-[14px] flex items-center justify-center">
              <span className="font-serif font-black text-lg text-white">
                DJ<span className="text-red-500">P</span>
              </span>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/60 border border-red-700/50 text-red-400 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Staff & Management
          </div>
          <h1 className="text-2xl font-serif font-black text-white">Admin Control Portal</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Sign in to verify UPI payments, manage rooms, and update rates.
          </p>
        </div>

        {/* Quick Fill Button */}
        <button
          type="button"
          onClick={fillAdminCredentials}
          className="w-full py-2 px-3 bg-red-950/50 border border-red-700/50 hover:bg-red-900/50 text-red-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-red-400 fill-red-400" />
          <span>Auto-Fill Verified Admin Details</span>
        </button>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1">
              Admin Email or Phone
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="djpalace01@gmail.com or 7008048190"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
                required
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-300 mb-1">Admin Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs p-3 pl-9 pr-10 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
                required
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-xl shadow-red-950/60 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? <span>Authenticating...</span> : <span>Enter Admin Dashboard</span>}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center text-[11px] text-zinc-400 space-y-1">
          <p>
            Admin ID: <strong className="text-red-400 font-mono">djpalace01@gmail.com</strong> or <strong className="text-red-400 font-mono">admin</strong>
          </p>
          <p>
            Password: <strong className="text-red-400 font-mono">djpalace_admin_2026</strong> or <strong className="text-red-400 font-mono">admin123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
