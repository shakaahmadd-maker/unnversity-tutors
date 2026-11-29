import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { apiFetch, getFriendlyErrorMessage } from '../lib/apiClient';
import { store } from '../lib/store';
import { parsePermissions } from '../lib/adminPermissions';

interface VerifyEmailPageProps {
  code: string;
  onVerifiedLogin: (user: any, redirectPath?: string) => void;
  onNavigate: (view: string) => void;
}

export default function VerifyEmailPage({
  code,
  onVerifiedLogin,
  onNavigate,
}: VerifyEmailPageProps) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Confirming your email address...');
  const [resendEmail, setResendEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    const cleanCode = (code || '').trim();
    if (!cleanCode) {
      setStatus('error');
      setMessage('This verification link is incomplete or invalid.');
      return;
    }

    (async () => {
      try {
        const res = await apiFetch('/api/auth/verify-email', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: cleanCode }),
          skipAuthEvent: true,
        });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok) {
          setStatus('error');
          setMessage(data?.error || 'This verification link is invalid or has expired.');
          return;
        }

        if (data?.user?.id) {
          const normalizedUser = {
            ...data.user,
            permissions: parsePermissions(data.user.permissions),
            isActive: data.user.isActive !== false && !data.user.suspended,
            roleLabel: data.user.roleLabel || undefined,
          };
          store.currentUser = normalizedUser;
          store.sessionExpiredMessage = null;
          store.isSessionInitialized = true;
          try {
            if (typeof window !== 'undefined' && data.token) {
              window.localStorage.setItem(
                'ut_current_user',
                JSON.stringify({ id: normalizedUser.id, role: normalizedUser.role, token: data.token })
              );
            }
            if (typeof document !== 'undefined') {
              document.cookie = 'ut_session_active=1; path=/; SameSite=Lax';
            }
          } catch {
            // ignore storage errors
          }
          store.ensureBackgroundTimersStarted();
          store.fetchData(true).catch(() => {});
          store.notify();
          setStatus('success');
          setMessage(data?.message || 'Your email has been verified!');
          setTimeout(() => {
            if (active) {
              onVerifiedLogin(normalizedUser, data.redirectUrl || '/student/dashboard');
            }
          }, 900);
          return;
        }

        setStatus('success');
        setMessage(data?.message || 'Your email address is verified. You can now sign in.');
      } catch (err: any) {
        if (!active) return;
        setStatus('error');
        setMessage(getFriendlyErrorMessage(err, 'Unable to verify your email link right now.'));
      }
    })();

    return () => {
      active = false;
    };
  }, [code, onVerifiedLogin]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = resendEmail.trim().toLowerCase();
    if (!clean || isResending) return;
    setIsResending(true);
    setResendFeedback(null);
    try {
      const res = await apiFetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
        skipAuthEvent: true,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResendFeedback({ ok: false, text: data?.error || 'Could not send verification link.' });
      } else {
        setResendFeedback({
          ok: true,
          text: data?.message || 'Verification link sent. Please check your inbox.',
        });
      }
    } catch (err: any) {
      setResendFeedback({ ok: false, text: getFriendlyErrorMessage(err) });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#f8fafc] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-xl p-7 sm:p-9 text-center space-y-5">
        <img
          src="/logo.webp"
          alt="University Tutors"
          className="h-12 w-auto max-w-[200px] object-contain mx-auto"
        />

        {status === 'verifying' && (
          <div className="space-y-3 py-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6 text-orange-600 animate-spin" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">Verifying Your Email</h1>
            <p className="text-xs text-slate-500 leading-relaxed">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 py-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Email Verified!</h1>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{message}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(store.currentUser ? 'dashboard' : 'auth')}
              className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{store.currentUser ? 'Open Student Dashboard' : 'Continue to Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 text-left">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h1 className="text-sm font-extrabold text-rose-900">Verification Link Expired or Invalid</h1>
                <p className="text-xs text-rose-700 mt-1 leading-relaxed">{message}</p>
              </div>
            </div>

            <form onSubmit={handleResend} className="space-y-3 pt-1">
              <label className="block text-xs font-bold text-slate-700" htmlFor="resend-verif-email">
                Need a new short verification link?
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="resend-verif-email"
                  type="email"
                  required
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="Enter your registered student email"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                />
              </div>

              {resendFeedback && (
                <div
                  className={`text-xs p-3 rounded-xl border font-medium ${
                    resendFeedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  {resendFeedback.text}
                </div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="submit"
                  disabled={isResending}
                  className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-60"
                >
                  {isResending ? 'Sending...' : 'Resend Short Link'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
