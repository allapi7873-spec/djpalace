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
    <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-red-200 shadow-2xl space-y-6 text-gray-950">
      {/* Brand Header */}
      <div className="text-center">
        <div className="relative w-14 h-14 mx-auto mb-3 rounded-2xl bg-white border border-red-200 p-1 overflow-hidden shadow-sm">
          <Image src="/djp-logo.png" alt="Hotel DJ Palace" fill className="object-contain" />
        </div>
        <h1 className="text-2xl font-serif font-black text-black">Guest Login</h1>
        <p className="text-xs text-gray-600 mt-1">
          {redirect
            ? 'Sign in to confirm your room reservation & invoice.'
            : 'Access your bookings, live verification status & invoices.'}
        </p>
      </div>

      {redirect && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-red-600 shrink-0" />
          <span>Login required to complete booking and receive your invoice.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-black mb-1">Email Address</label>
          <div className="relative">
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-gray-50 border border-gray-200 text-black rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <User className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-black mb-1">Password</label>
          <div className="relative">
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-gray-50 border border-gray-200 text-black rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-black hover:from-red-700 hover:to-gray-900 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? <span>Logging in...</span> : <span>Sign In &amp; Continue</span>}
        </button>
      </form>

      <div className="pt-4 border-t border-gray-100 text-center text-xs text-gray-600">
        <p>
          Don&apos;t have an account yet?{' '}
          <Link
            href={redirect ? `/signup?redirect=${encodeURIComponent(redirect)}` : '/signup'}
            className="font-bold text-red-600 hover:underline"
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 pb-28">
      <Suspense fallback={<div className="text-xs text-gray-500">Loading Login...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
