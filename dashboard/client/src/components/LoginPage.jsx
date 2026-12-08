import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import { authApi } from '../services/api';

export default function LoginPage({ onLoginSuccess, health }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your admin email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authApi.login(email.trim(), password);
      onLoginSuccess(data.admin);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-apx-stone-50 flex flex-col border-t-4 border-apx-bronze">
      {/* Subtle Architectural Top Bar */}
      <header className="bg-apx-white/95 backdrop-blur border-b border-apx-stone-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <img
              src="/images/logo.png"
              alt="Apex Marble Inc"
              className="apx-brand-logo h-12 w-auto"
            />
            <div className="flex flex-col">
              <span className="font-serif text-xl tracking-[0.04em] text-apx-charcoal-900 font-medium leading-tight">
                APEX MARBLE
              </span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-apx-bronze font-medium mt-0.5">
                Inventory Management Portal
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-apx-muted bg-apx-stone-50 border border-apx-stone-300 px-3.5 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-apx-bronze" />
            <span>Authorized Admin Access Only</span>
          </div>
        </div>
      </header>

      {/* Main Split Architectural Login Stage */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-apx-white border border-apx-stone-300 rounded-lg shadow-apx-hover overflow-hidden">
          {/* Left Architectural Showroom Panel */}
          <div className="lg:col-span-6 relative bg-apx-charcoal-900 min-h-[260px] lg:min-h-[580px] flex flex-col justify-between p-8 sm:p-10 overflow-hidden">
            <img
              src="/images/about-showroom.jpg"
              alt="Apex Marble Natural Stone Showroom"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E130C] via-[#1E130C]/65 to-[#2E1F14]/50" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-apx-stone-100 bg-apx-bronze/85 border border-apx-stone-400/40 px-3.5 py-1.5 rounded-full">
                <Layers className="w-3.5 h-3.5" />
                <span>Silicon Valley&rsquo;s Natural Stone Showroom</span>
              </span>
            </div>

            <div className="relative z-10 space-y-5 mt-8">
              <h1 className="font-serif text-3xl sm:text-4xl text-apx-white leading-tight font-normal">
                Curated Stone Inventory &amp; Catalog Control
              </h1>
              <p className="text-sm sm:text-base text-apx-stone-100/90 leading-relaxed max-w-md">
                Manage slabs, prefab countertops, shower panels, gallery photos,
                promotional discounts, new arrival tags, and showroom availability
                from one unified API-backed workspace.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-apx-stone-400/30">
                <div className="bg-apx-charcoal-800/75 border border-apx-stone-400/25 rounded p-3">
                  <div className="font-serif text-xl text-apx-white">
                    {health?.totalItems ?? '321'}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.1em] text-apx-stone-200 mt-0.5">
                    Catalog Items
                  </div>
                </div>
                <div className="bg-apx-charcoal-800/75 border border-apx-stone-400/25 rounded p-3">
                  <div className="font-serif text-xl text-apx-white">11+</div>
                  <div className="text-[11px] uppercase tracking-[0.1em] text-apx-stone-200 mt-0.5">
                    Material Lines
                  </div>
                </div>
                <div className="bg-apx-charcoal-800/75 border border-apx-stone-400/25 rounded p-3">
                  <div className="font-serif text-xl text-apx-white">18+</div>
                  <div className="text-[11px] uppercase tracking-[0.1em] text-apx-stone-200 mt-0.5">
                    Years Legacy
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Admin Sign-In Form */}
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center bg-apx-white">
            <div className="max-w-md w-full mx-auto">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-apx-bronze bg-apx-bronze-bg border border-apx-stone-300 px-3 py-1 rounded-full mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Admin Sign In</span>
              </div>

              <h2 className="font-serif text-3xl text-apx-charcoal-900 mb-2">
                Welcome Back
              </h2>
              <p className="text-sm text-apx-muted mb-7">
                Sign in with your administrator credentials configured in the server{' '}
                <code className="text-xs bg-apx-stone-50 border border-apx-stone-200 px-1.5 py-0.5 rounded text-apx-charcoal-900">
                  .env
                </code>{' '}
                file to access the inventory dashboard.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded border border-apx-promo/40 bg-apx-promo/10 text-sm text-apx-charcoal-900 flex items-start gap-2.5"
                >
                  <span className="inline-block w-2 h-2 rounded-full bg-apx-promo mt-1.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-apx-muted mb-2"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-apx-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@apexmarbleinc.com"
                      className="w-full pl-10 pr-4 py-3 text-sm bg-apx-stone-50 border border-apx-stone-300 rounded text-apx-charcoal-900 placeholder:text-apx-muted/60 focus:outline-none focus:border-apx-bronze focus:bg-apx-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-apx-muted mb-2"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-apx-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full pl-10 pr-11 py-3 text-sm bg-apx-stone-50 border border-apx-stone-300 rounded text-apx-charcoal-900 placeholder:text-apx-muted/60 focus:outline-none focus:border-apx-bronze focus:bg-apx-white transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-apx-muted hover:text-apx-charcoal-900 p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 bg-apx-bronze hover:bg-apx-bronze-dark disabled:opacity-60 text-apx-white text-xs font-semibold uppercase tracking-[0.12em] rounded border border-apx-bronze shadow-apx-btn transition-all"
                >
                  <span>{submitting ? 'Verifying Credentials...' : 'Sign In to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-apx-stone-200 flex items-center justify-between text-xs text-apx-muted">
                <span>1740 Junction Ave Suite C, San Jose, CA</span>
                <span className="font-medium text-apx-bronze">
                  {health?.storageMode === 'mongodb' ? 'MongoDB Live' : 'API Ready'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
