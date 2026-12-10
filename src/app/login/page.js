'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { User, Lock, ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams ? searchParams.get('redirect') : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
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

      if (data.token) {
        localStorage.setItem('rs_auth_token', data.token);
      }

      if (data.user?.role === 'admin') {
        router.push('/admin');
      } else if (redirect) {
        router.push(redirect);
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full obsidian-card rounded-3xl p-8 shadow-obsidian space-y-6 text-zinc-100">
      {/* Brand Header */}
      <div className="text-center">
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-red-600 to-black p-[1.5px] shadow-[0_0_20px_rgba(220,38,38,0.4)]">
          <div className="w-full h-full bg-[#09090C] rounded-[14px] flex items-center justify-center">
            <span className="font-serif font-black text-lg text-white">
              DJ<span className="text-red-500">P</span>
            </span>
          </div>
        </div>
        <h1 className="text-2xl font-serif font-black text-white">Guest Login</h1>
        <p className="text-xs text-zinc-400 mt-1">
          {redirect
            ? 'Sign in to confirm your room reservation & invoice.'
            : 'Access your bookings, live verification status & invoices.'}
        </p>
      </div>

      {redirect && (
        <div className="p-3 rounded-xl bg-red-950/50 border border-red-700/50 text-red-200 text-xs flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-red-400 shrink-0" />
          <span>Login required to complete booking and receive your invoice.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-300 mb-1">Email Address</label>
          <div className="relative">
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <User className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-300 mb-1">Password</label>
          <div className="relative">
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-lg shadow-red-950/60 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? <span>Logging in...</span> : <span>Sign In & Continue</span>}
        </button>
      </form>

      <div className="pt-4 border-t border-white/10 text-center text-xs text-zinc-400">
        <p>
          Don&apos;t have an account yet?{' '}
          <Link
            href={redirect ? `/signup?redirect=${encodeURIComponent(redirect)}` : '/signup'}
            className="font-bold text-red-400 hover:underline"
          >
            Create New Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#070709] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 pb-28">
      <Suspense fallback={<div className="text-xs text-zinc-400">Loading Login...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
