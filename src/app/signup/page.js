'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { User, Mail, Phone, Lock, ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams ? searchParams.get('redirect') : null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cleanPhone = phone.trim();
    if (cleanPhone.replace(/[^0-9]/g, '').length < 10) {
      setError('Please enter a valid 10-digit WhatsApp / Mobile phone number.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: cleanPhone,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      if (data.token && typeof window !== 'undefined') {
        localStorage.setItem('rs_auth_token', data.token);
      }

      if (redirect) {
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
      <div className="text-center">
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-red-600 to-black p-[1.5px] shadow-[0_0_20px_rgba(220,38,38,0.4)]">
          <div className="w-full h-full bg-[#09090C] rounded-[14px] flex items-center justify-center">
            <span className="font-serif font-black text-lg text-white">
              DJ<span className="text-red-500">P</span>
            </span>
          </div>
        </div>
        <h1 className="text-2xl font-serif font-black text-white">Create Account</h1>
        <p className="text-xs text-zinc-400 mt-1">
          {redirect
            ? 'Create an account to confirm your reservation & invoice.'
            : 'Register to track bookings, receive alerts & download invoices.'}
        </p>
      </div>

      {redirect && (
        <div className="p-3 rounded-xl bg-red-950/50 border border-red-700/50 text-red-200 text-xs flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-red-400 shrink-0" />
          <span>Registration required to complete your booking.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-300 mb-1">Full Name *</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <User className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-300 mb-1">Email Address *</label>
          <div className="relative">
            <input
              type="email"
              placeholder="rahul@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-300 mb-1">Phone Number (WhatsApp) *</label>
          <div className="relative">
            <input
              type="tel"
              placeholder="+91 7008048190"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
              required
            />
            <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-300 mb-1">Create Password *</label>
          <div className="relative">
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-xs p-3 pl-9 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
              required
              minLength={6}
            />
            <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3.5" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-lg shadow-red-950/60 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
        >
          {loading ? <span>Creating Account...</span> : <span>Complete Registration & Continue</span>}
        </button>
      </form>

      <div className="pt-4 border-t border-white/10 text-center text-xs text-zinc-400">
        Already have an account?{' '}
        <Link
          href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}
          className="font-bold text-red-400 hover:underline"
        >
          Log In
        </Link>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#070709] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 pb-28">
      <Suspense fallback={<div className="text-xs text-zinc-400">Loading Registration...</div>}>
        <SignupForm />
      </Suspense>
    </div>
  );
}
