"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { setSession } from '@/lib/auth';
import { loginUser } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await loginUser({ email, password });
      setSession(result.token, result.user);
      router.push('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F1EB] p-4 font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=DM+Sans:wght@300;400;500&display=swap');
        .font-serif-display { font-family: 'Playfair Display', serif; }
        .font-dm-sans { font-family: 'DM Sans', sans-serif; }
        .gold-gradient { background: linear-gradient(135deg, #C4A050, #E8C878); }
        .gold-text { color: #C4A050; }
        .gold-border-focus:focus { border-color: #C4A050 !important; box-shadow: 0 0 0 3px rgba(196,160,80,0.12) !important; }
        .btn-dark-gold { position: relative; overflow: hidden; background: #0D1B2A; }
        .btn-dark-gold::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, #C4A050, #E8C878); }
        .btn-dark-gold:hover { background: #162637; }
        .panel-left { background: #0D1B2A; }
        .panel-left::before { content: ''; position: absolute; width: 380px; height: 380px; border-radius: 50%; border: 1px solid rgba(196,160,80,0.1); top: -100px; right: -100px; }
        .panel-left::after { content: ''; position: absolute; width: 240px; height: 240px; border-radius: 50%; border: 1px solid rgba(196,160,80,0.07); bottom: 60px; left: -80px; }
        .stat-border { border-top: 1px solid rgba(196,160,80,0.22); }
        .secure-btn:hover { border-color: rgba(196,160,80,0.4) !important; }
        .custom-checkbox { accent-color: #C4A050; width: 14px; height: 14px; }
      `}</style>

      <div className="w-full max-w-4xl flex rounded-2xl overflow-hidden shadow-2xl font-dm-sans" style={{ minHeight: 580 }}>

        {/* ── Left Panel ── */}
        <div className="panel-left relative flex flex-col justify-between p-10 w-[42%] shrink-0">
          {/* Logo */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="gold-gradient w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L16 6V7H2V6L9 2Z" fill="#0D1B2A"/>
                <rect x="3" y="8" width="2" height="6" fill="#0D1B2A"/>
                <rect x="8" y="8" width="2" height="6" fill="#0D1B2A"/>
                <rect x="13" y="8" width="2" height="6" fill="#0D1B2A"/>
                <rect x="2" y="14" width="14" height="2" fill="#0D1B2A"/>
              </svg>
            </div>
            <span className="font-serif-display text-lg text-[#F5F0E8] tracking-wide">Aurum Bank</span>
          </div>

          {/* Hero copy */}
          <div className="relative z-10">
            <div className="w-10 h-0.5 gold-gradient rounded mb-5" />
            <h2 className="font-serif-display text-[1.75rem] leading-snug text-[#F5F0E8] font-normal mb-3">
              Your wealth,<br />expertly managed.
            </h2>
            <p className="text-sm text-[#F5F0E8]/50 leading-relaxed max-w-[200px]">
              Trusted by over 2 million clients worldwide for secure, intelligent banking.
            </p>
          </div>

          {/* Stats */}
          <div className="relative z-10 flex gap-6">
            {[
              { num: '2M+', label: 'Clients' },
              { num: '98%', label: 'Satisfaction' },
              { num: '256-bit', label: 'Encryption' },
            ].map(({ num, label }) => (
              <div key={label} className="stat-border pt-3">
                <div className="font-serif-display text-xl gold-text font-medium">{num}</div>
                <div className="text-[10px] text-[#F5F0E8]/40 uppercase tracking-widest mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel ── */}
        <div className="flex-1 bg-white flex flex-col justify-center px-10 py-10">
          {/* Eyebrow */}
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] gold-text mb-1">Secure Access</p>
          <h1 className="font-serif-display text-[1.75rem] text-slate-900 font-normal mb-1">Welcome back</h1>
          <p className="text-sm text-slate-500 mb-8">Sign in to your account dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-300 outline-none transition-all gold-border-focus"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-300 outline-none transition-all gold-border-focus"
              />
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  className="custom-checkbox"
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                />
                Remember this device
              </label>
              <Link href="/forgot-password" className="text-xs gold-text font-medium hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5">
                <svg className="w-4 h-4 text-red-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-dark-gold w-full py-3 text-[#F5F0E8] text-sm font-medium tracking-wide rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In to Dashboard'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-[11px] text-slate-300 uppercase tracking-widest">or</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          {/* Security key */}
          <button className="secure-btn w-full flex items-center justify-center gap-2 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-500 hover:text-slate-700 transition-colors bg-slate-50">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <rect x="3" y="7" width="10" height="8" rx="1.5" stroke="currentColor" strokeWidth="1"/>
              <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
            </svg>
            Authenticate with Security Key
          </button>

          {/* Footer */}
          <p className="text-center text-xs text-slate-400 mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="gold-text font-medium hover:underline">
              Open one today
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}