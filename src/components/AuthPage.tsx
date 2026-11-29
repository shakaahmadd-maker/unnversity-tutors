import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  LogIn,
  ChevronRight,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Check,
  ArrowRight,
  ArrowLeft,
  Send,
  KeyRound,
  Info,
} from 'lucide-react';
import { UserRole } from '../types';
import { store } from '../lib/store';
import { apiFetch, getFriendlyErrorMessage, isAbortError } from '../lib/apiClient';

interface RegisterOutcomeLike {
  ok?: boolean;
  requiresEmailVerification?: boolean;
  verificationEmailSent?: boolean;
  email?: string;
  message?: string;
}

interface AuthPageProps {
  onLogin: (email: string, password?: string) => Promise<boolean>;
  onRegister: (name: string, email: string, role: UserRole, extra?: any) => Promise<boolean | RegisterOutcomeLike>;
  onNavigate: (view: string) => void;
}

// Minimal, clean SVG icons for One-Click Social Registration & Login
const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
  </svg>
);

const InstagramIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" stroke="currentColor" strokeWidth="2" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="currentColor" strokeWidth="2" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const XIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const AppleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.67-.82 1.13-1.96 1.01-3.1-.97.04-2.15.65-2.85 1.47-.61.71-1.15 1.87-1.01 2.98 1.09.08 2.19-.55 2.85-1.35z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#0A66C2">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.77v8.37H6.46v-8.37M7.85 6.26c-.96 0-1.74.78-1.74 1.74s.78 1.74 1.74 1.74 1.74-.78 1.74-1.74-.78-1.74-1.74-1.74Z" />
  </svg>
);

type SocialProviderKey = 'google' | 'apple' | 'instagram' | 'x' | 'linkedin';

export default function AuthPage({ onLogin, onRegister, onNavigate }: AuthPageProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [providersLoaded, setProvidersLoaded] = useState(false);
  const [providers, setProviders] = useState<
    Record<
      SocialProviderKey,
      { configured: boolean; name: string; redirectUri?: string; missingVars?: string[]; error?: string | null }
    >
  >({
    google: { configured: false, name: 'Google' },
    apple: { configured: false, name: 'Apple' },
    instagram: { configured: false, name: 'Instagram' },
    x: { configured: false, name: 'X' },
    linkedin: { configured: false, name: 'LinkedIn' },
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberSession, setRememberSession] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);
  
  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status & error messages
  const [errorMsg, setErrorMsg] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [toastText, setToastText] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeOAuthProvider, setActiveOAuthProvider] = useState<SocialProviderKey | null>(null);
  const authRequestLockRef = useRef<boolean>(false);

  // Forgot password & reset password state
  const [isForgotPasswordView, setIsForgotPasswordView] = useState(false);
  const [isResetPasswordView, setIsResetPasswordView] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Pending email verification state after signup
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [verificationEmailDispatched, setVerificationEmailDispatched] = useState<boolean>(true);
  const [isResendingVerification, setIsResendingVerification] = useState<boolean>(false);

  // Read any server OAuth callback error (?oauth_error=...) or email reset link (?reset_token=...&email=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const oauthErr = params.get('oauth_error');
    const resetToken = params.get('reset_token');
    const resetEmailParam = params.get('email');
    let changed = false;

    if (oauthErr) {
      setErrorMsg(oauthErr);
      setErrorCode('');
      params.delete('oauth_error');
      changed = true;
    }
    if (resetToken) {
      setIsForgotPasswordView(false);
      setIsResetPasswordView(true);
      setResetTokenInput(resetToken);
      if (resetEmailParam) {
        setResetEmail(resetEmailParam);
        setEmail(resetEmailParam);
      }
      params.delete('reset_token');
      params.delete('email');
      changed = true;
    }

    if (changed) {
      const nextQuery = params.toString();
      const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, []);

  // Surface session expiry notice if redirected from dashboard
  useEffect(() => {
    if (store.sessionExpiredMessage) {
      setErrorMsg(store.sessionExpiredMessage);
    }
  }, []);

  // Fetch configured OAuth providers from backend on mount
  useEffect(() => {
    const controller = new AbortController();
    apiFetch('/api/auth/providers', { credentials: 'include', signal: controller.signal })
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!controller.signal.aborted && data?.providers) {
          setProviders(prev => ({ ...prev, ...data.providers }));
        }
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          console.warn('OAuth providers lookup error:', err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setProvidersLoaded(true);
        }
      });
    return () => {
      controller.abort();
    };
  }, []);

  // Listen for OAuth postMessage events (if initiated in popup) and verify backend session before redirecting
  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      if (event.origin && event.origin !== window.location.origin) {
        return;
      }

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const verifiedUser = await store.verifySession(true, true);
        if (!verifiedUser) {
          authRequestLockRef.current = false;
          setActiveOAuthProvider(null);
          setIsSubmitting(false);
          setErrorMsg('Unable to verify server session after authentication. Please try signing in again.');
          return;
        }
        showToast(`Authenticated successfully as ${verifiedUser.name || 'Student'}!`);
        setSuccessMsg(`Welcome, ${verifiedUser.name || 'Student'}! Redirecting to your dashboard...`);
        authRequestLockRef.current = false;
        setActiveOAuthProvider(null);
        setIsSubmitting(false);

        const redirectUrl = typeof event.data.redirectUrl === 'string' ? event.data.redirectUrl : '';
        if (redirectUrl) {
          onNavigate(redirectUrl.replace(/^\//, ''));
        } else {
          onNavigate(verifiedUser.role === 'admin' ? 'admin' : verifiedUser.role === 'tutor' ? 'tutor/dashboard' : 'student/dashboard');
        }
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        authRequestLockRef.current = false;
        setActiveOAuthProvider(null);
        setIsSubmitting(false);
        setErrorMsg(event.data.error || 'Authentication failed. Please try again.');
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [onNavigate]);

  const showToast = (text: string) => {
    setToastText(text);
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 4000);
  };

  const handleTabSwitch = (mode: 'signin' | 'signup') => {
    setErrorMsg('');
    setErrorCode('');
    setSuccessMsg('');
    setPendingVerificationEmail(null);
    setIsForgotPasswordView(false);
    setIsResetPasswordView(false);
    setActiveTab(mode);
  };

  const handleResendVerification = async (targetEmail: string) => {
    const clean = targetEmail.trim().toLowerCase();
    if (!clean || isResendingVerification) return;
    setIsResendingVerification(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiFetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
        skipAuthEvent: true,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Could not resend verification link right now.');
        return;
      }
      if (data?.alreadyVerified) {
        setPendingVerificationEmail(null);
        setErrorCode('');
        setActiveTab('signin');
        setSuccessMsg('Your email is already verified! You can sign in now.');
        return;
      }
      setVerificationEmailDispatched(data?.verificationEmailSent !== false);
      setSuccessMsg(data?.message || `A fresh short verification link has been sent to ${clean}.`);
      showToast('Verification link sent to your inbox');
    } catch (err: any) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setIsResendingVerification(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (!resetEmail.trim()) {
      setErrorMsg('Please input your registered email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await store.requestPasswordReset(resetEmail.trim());
      setSuccessMsg(`If an account exists for ${resetEmail.trim()}, a password reset token has been sent to that email address.`);
      showToast('Check your email for the recovery token');
      setIsForgotPasswordView(false);
      setIsResetPasswordView(true);
      setResetTokenInput('');
    } catch (err: any) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (!resetTokenInput.trim()) {
      setErrorMsg('Please enter your recovery token.');
      return;
    }

    if (newPasswordInput.length < 8 || !/[A-Za-z]/.test(newPasswordInput) || !/[0-9]/.test(newPasswordInput)) {
      setErrorMsg('New password must contain at least 8 characters and include both letters and numbers.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await store.resetPassword(
        resetEmail.trim(),
        resetTokenInput.trim(),
        newPasswordInput,
        newPasswordInput
      );

      if (success) {
        const verifiedUser = store.currentUser || (await store.verifySession());
        showToast('Password updated successfully!');
        setIsResetPasswordView(false);
        const targetView = verifiedUser?.role === 'admin' ? 'admin' : verifiedUser?.role === 'tutor' ? 'tutor/dashboard' : 'student/dashboard';
        onNavigate(targetView);
      } else {
        setErrorMsg('Invalid or expired security token. Please request a new token.');
      }
    } catch (err: any) {
      setErrorMsg(getFriendlyErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authRequestLockRef.current || isSubmitting) {
      return;
    }
    setErrorMsg('');
    setErrorCode('');
    setSuccessMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please supply both your registered email and security password.');
      return;
    }

    authRequestLockRef.current = true;
    setIsSubmitting(true);
    try {
      const success = await onLogin(email.trim(), password);
      if (success) {
        showToast('Sign In Successful! Redirecting...');
        onNavigate('dashboard');
      } else {
        setErrorMsg('Authentication failed: Invalid credentials or account not registered.');
      }
    } catch (err: any) {
      setErrorCode(typeof err?.code === 'string' ? err.code : '');
      setErrorMsg(err.message || 'Authentication error. Please check credentials.');
    } finally {
      authRequestLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authRequestLockRef.current || isSubmitting) {
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim() || !email.trim() || !password) {
      setErrorMsg('Full name, email, and security password are required.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Password confirmation does not match the entered password.');
      return;
    }

    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMsg('Security password must contain at least 8 characters and include both letters and numbers.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('You must agree to the Terms of Service and Escrow payment terms to register.');
      return;
    }

    authRequestLockRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await onRegister(
        name.trim(),
        email.trim(),
        UserRole.STUDENT,
        {
          password: password,
          confirmPassword: confirmPassword,
          termsAccepted: agreeTerms,
          signupMethod: 'email',
        }
      );

      if (typeof result === 'object' && result !== null && result.requiresEmailVerification) {
        const cleanRegEmail = result.email || email.trim().toLowerCase();
        setPendingVerificationEmail(cleanRegEmail);
        setVerificationEmailDispatched(result.verificationEmailSent !== false);
        setSuccessMsg(
          result.message ||
            `We sent a short verification link to ${cleanRegEmail}. Please click it to activate your student account.`
        );
        setPassword('');
        setConfirmPassword('');
        showToast('Verification email sent! Check your inbox.');
      } else if (result === true || (typeof result === 'object' && result?.ok)) {
        showToast('Student account created successfully! Welcome to your dashboard.');
        onNavigate('student/dashboard');
      } else {
        setErrorMsg('Something went wrong establishing your student account.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      authRequestLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  // Secure OAuth 2.0 Authorization Code Flow Handler (Backend-Verified Only — Zero Local/Offline Fallbacks)
  const handleSocialAuth = async (providerKey: SocialProviderKey) => {
    if (authRequestLockRef.current || isSubmitting) {
      return;
    }

    const p = providers[providerKey];
    const providerName = p?.name || providerKey.toUpperCase();

    // Do not initiate OAuth if backend reports provider is not configured
    if (!providersLoaded || !p?.configured) {
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');

    authRequestLockRef.current = true;
    setIsSubmitting(true);
    setActiveOAuthProvider(providerKey);

    try {
      const res = await apiFetch(`/api/auth/${providerKey}/url`, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || typeof data?.url !== 'string' || !data.url) {
        throw new Error(data?.error || p?.error || `${providerName} login is not configured on this server.`);
      }

      // Redirect to OAuth provider; backend callback validates state, exchanges code,
      // creates the HTTP-only session cookie, and redirects to /student/dashboard.
      window.location.assign(data.url);
    } catch (err: any) {
      authRequestLockRef.current = false;
      setActiveOAuthProvider(null);
      setIsSubmitting(false);
      setErrorMsg(err?.message || `${providerName} sign-in failed.`);
    }
  };

  // Primary Google & Instagram OAuth buttons are always rendered on the public login/signup page;
  // secondary providers appear dynamically when configured on the backend.
  const visibleProviderKeys: SocialProviderKey[] = [
    'google',
    'instagram',
    ...(['apple', 'x', 'linkedin'] as SocialProviderKey[]).filter(
      (key) => providersLoaded && providers[key]?.configured === true
    ),
  ];

  const renderSocialProviderIcon = (key: SocialProviderKey) => {
    switch (key) {
      case 'google':
        return <GoogleIcon />;
      case 'apple':
        return <AppleIcon />;
      case 'instagram':
        return <InstagramIcon />;
      case 'x':
        return <XIcon />;
      case 'linkedin':
        return <LinkedInIcon />;
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-[85vh] flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 font-sans text-slate-800 antialiased selection:bg-orange-500 selection:text-white relative">
      
      {/* Toast Notification */}
      {toastVisible && (
        <div 
          id="toast-message" 
          className="fixed bottom-6 right-6 max-w-sm bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 z-50 transition-all animate-bounce"
        >
          <Info className="w-4 h-4 text-orange-400 shrink-0" />
          <span id="toast-text" className="font-medium">{toastText}</span>
        </div>
      )}

      {/* Main Minimal Authentication Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 p-6 sm:p-9 relative">
        
        {/* Brand Header with Official Logo */}
        <div className="text-center mb-6 flex flex-col items-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-block cursor-pointer group transition-transform hover:scale-105 mb-1 focus:outline-none"
            aria-label="University Tutors Home"
          >
            <picture>
              <source
                type="image/avif"
                srcSet="/logo-220.avif 220w, /logo-440.avif 440w"
                sizes="220px"
              />
              <source
                type="image/webp"
                srcSet="/logo-220.webp 220w, /logo-440.webp 440w"
                sizes="220px"
              />
              <img 
                src="/logo.webp" 
                alt="University Tutors" 
                width={220}
                height={84}
                decoding="async"
                className="h-12 sm:h-14 w-auto max-w-[200px] sm:max-w-[230px] object-contain mx-auto"
              />
            </picture>
          </button>
          <p className="text-xs text-slate-500 font-medium">
            Student &amp; Academic Portal
          </p>
        </div>

        {/* Minimal Tab Switcher */}
        {!isForgotPasswordView && !isResetPasswordView && !pendingVerificationEmail && (
          <div className="flex p-1 bg-slate-100 rounded-xl mb-6 border border-slate-200">
            <button 
              id="tab-btn-signin"
              onClick={() => handleTabSwitch('signin')} 
              type="button" 
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === 'signin'
                  ? 'shadow-xs bg-white text-slate-900'
                  : 'text-slate-500 hover:text-slate-800'
              } focus:outline-none`}
            >
              Sign In
            </button>
            <button 
              id="tab-btn-signup"
              onClick={() => handleTabSwitch('signup')} 
              type="button" 
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === 'signup'
                  ? 'shadow-xs bg-white text-slate-900'
                  : 'text-slate-500 hover:text-slate-800'
              } focus:outline-none`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Alerts: Error & Success */}
        {errorMsg && (
          <div id="auth-error-msg" className="bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl mb-5 space-y-2.5">
            <div className="flex items-start gap-2">
              <span className="shrink-0 text-amber-600 text-sm font-bold">⚠️</span>
              <p className="font-semibold leading-relaxed">{errorMsg}</p>
            </div>
            {errorCode === 'EMAIL_NOT_VERIFIED' && email.trim() && (
              <div className="flex flex-wrap gap-2 pl-6">
                <button
                  type="button"
                  disabled={isResendingVerification}
                  onClick={() => handleResendVerification(email.trim())}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-orange-50 text-orange-700 border border-orange-200 font-bold text-[11px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{isResendingVerification ? 'Sending link...' : 'Resend Short Verification Link'}</span>
                </button>
              </div>
            )}
            {errorCode !== 'ADMIN_AUTH_NOT_CONFIGURED' &&
              (errorCode === 'PASSWORD_RESET_REQUIRED' ||
                errorCode === 'PASSWORD_NOT_SET' ||
                errorCode === 'SOCIAL_OR_NO_PASSWORD' ||
                errorMsg.toLowerCase().includes('password reset') ||
                errorMsg.toLowerCase().includes('social login')) && (
              <div className="flex flex-wrap gap-2 pl-6">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setErrorCode('');
                    setResetEmail(email.trim());
                    setIsForgotPasswordView(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-orange-50 text-orange-700 border border-orange-200 font-bold text-[11px] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Set Password via Email Reset</span>
                </button>
                {providersLoaded && providers.google?.configured && (
                  <button
                    type="button"
                    onClick={() => handleSocialAuth('google')}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-[11px] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <GoogleIcon />
                    <span>Sign in with Google</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {successMsg && !pendingVerificationEmail && (
          <div id="auth-success-msg" className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs p-3 rounded-xl mb-5 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {pendingVerificationEmail ? (
          <div id="verify-email-pending-view" className="space-y-4 text-center py-2">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center mx-auto">
              <Mail className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Verify Your Email Address</h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {verificationEmailDispatched
                  ? 'We sent a short verification link to:'
                  : 'Your account is saved. Verify your email address to sign in:'}
              </p>
              <p className="text-xs font-bold text-orange-700 bg-orange-50 border border-orange-200/80 rounded-lg px-3 py-1.5 mt-2 inline-block">
                {pendingVerificationEmail}
              </p>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Open the email and click the short link to activate your student portal. Checking prevents fake-email accounts and unlocks your dashboard.
            </p>
            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-2.5 rounded-xl font-medium">
                {successMsg}
              </div>
            )}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={isResendingVerification}
                onClick={() => handleResendVerification(pendingVerificationEmail)}
                className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-60"
              >
                {isResendingVerification ? 'Sending Verification Link...' : 'Resend Short Verification Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const verifiedEmailTarget = pendingVerificationEmail;
                  setPendingVerificationEmail(null);
                  setSuccessMsg('');
                  setErrorMsg('');
                  setEmail(verifiedEmailTarget);
                  setActiveTab('signin');
                }}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Already Verified? Sign In
              </button>
            </div>
          </div>
        ) : isForgotPasswordView ? (
          <div className="space-y-4">
            <div className="mb-4">
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-orange-600" />
                Reset Password
              </h2>
              <p className="text-slate-500 text-xs mt-1">
                Enter your registered email to receive a recovery key.
              </p>
            </div>

            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Email
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="student@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPasswordView(false);
                    setActiveTab('signin');
                  }}
                  className="w-1/3 bg-slate-100 text-slate-700 font-bold text-xs py-2.5 rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Send className="w-4 h-4 text-white" />
                  <span>Send Recovery Key</span>
                </button>
              </div>
            </form>
          </div>
        ) : isResetPasswordView ? (
          /* ============================================== */
          /* VIEW: RESET PASSWORD CODE VERIFICATION         */
          /* ============================================== */
          <div className="space-y-4">
            <div className="mb-4">
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                New Password
              </h2>
              <p className="text-slate-500 text-xs mt-1">
                Enter recovery key dispatched to <strong className="text-orange-600">{resetEmail}</strong>.
              </p>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recovery Token
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <KeyRound className="w-4 h-4 text-orange-500" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Paste recovery token from email"
                    value={resetTokenInput}
                    onChange={(e) => setResetTokenInput(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-orange-50/30 border border-orange-200 rounded-xl text-sm font-mono font-semibold tracking-wide text-orange-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="At least 8 chars (letters & numbers)"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsResetPasswordView(false);
                    setIsForgotPasswordView(true);
                  }}
                  className="w-1/3 bg-slate-100 text-slate-700 font-bold text-xs py-2.5 rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Check className="w-4 h-4 text-white" />
                  <span>Save Password</span>
                </button>
              </div>
            </form>
          </div>
        ) : activeTab === 'signin' ? (
          /* ============================================== */
          /* VIEW 1: SIGN IN VIEW                           */
          /* ============================================== */
          <div id="signin-view" className="space-y-4">

            <form onSubmit={handleSignInSubmit} className="space-y-3.5">
              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="login-email">
                  Email Address
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    id="login-email"
                    required
                    placeholder="name@university.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700" htmlFor="login-password">
                    Password
                  </label>
                  <button 
                    type="button"
                    id="forgot-password-link"
                    onClick={() => {
                      setResetEmail(email || '');
                      setIsForgotPasswordView(true);
                    }} 
                    className="text-[11px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="login-password"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Session */}
              <div className="flex items-center text-xs pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={rememberSession}
                    onChange={(e) => setRememberSession(e.target.checked)}
                    className="w-3.5 h-3.5 text-orange-600 border-slate-300 rounded focus:ring-orange-500" 
                  />
                  <span>Remember me</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-70 text-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>

            {/* Social Authentication Section */}
            <div className="relative my-5 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Or continue with
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {visibleProviderKeys.map((providerKey) => {
                const providerInfo = providers[providerKey];
                const providerName = providerInfo?.name || providerKey;
                const isProviderConfigured = providersLoaded && providerInfo?.configured === true;
                const isLoadingThis = activeOAuthProvider === providerKey && isSubmitting;
                return (
                  <button
                    key={providerKey}
                    type="button"
                    id={`social-login-${providerKey}`}
                    disabled={!isProviderConfigured || isSubmitting}
                    aria-disabled={!isProviderConfigured || isSubmitting}
                    onClick={() => handleSocialAuth(providerKey)}
                    title={
                      isProviderConfigured
                        ? `Continue with ${providerName}`
                        : providerInfo?.error || `${providerName} login is not configured`
                    }
                    aria-label={`Continue with ${providerName}`}
                    className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2.5 px-3.5 border rounded-xl transition-all duration-150 text-xs font-bold ${
                      isProviderConfigured
                        ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 hover:shadow-xs active:scale-95 text-slate-800 cursor-pointer'
                        : 'bg-slate-100/70 border-slate-200/70 text-slate-400 opacity-55 cursor-not-allowed'
                    } disabled:cursor-not-allowed`}
                  >
                    {renderSocialProviderIcon(providerKey)}
                    <span>{isLoadingThis ? 'Redirecting...' : providerName}</span>
                  </button>
                );
              })}
            </div>

            {/* Toggle to Signup */}
            <p className="text-center text-xs text-slate-500 pt-3">
              Don't have an account?{' '}
              <button 
                type="button"
                onClick={() => handleTabSwitch('signup')} 
                className="font-bold text-orange-600 hover:text-orange-700 underline underline-offset-2 cursor-pointer"
              >
                Create Account
              </button>
            </p>
          </div>
        ) : (
          /* ============================================== */
          /* VIEW 2: CREATE ACCOUNT (REGISTRATION) VIEW     */
          /* ============================================== */
          <div id="signup-view" className="space-y-3.5">
            <form onSubmit={handleSignUpSubmit} className="space-y-3">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="reg-name">
                  Full Name
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <UserIcon className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    id="reg-name"
                    required
                    placeholder="e.g. Alexander Hamilton"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="reg-email">
                  Student Email
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    id="reg-email"
                    required
                    placeholder="student@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                  />
                </div>
              </div>

              {/* Password & Confirmation */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="reg-pass">
                    Password
                  </label>
                  <div className="relative rounded-xl shadow-xs">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="reg-pass"
                      required
                      minLength={8}
                      placeholder="Min 8 chars (letters+numbers)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="reg-pass-confirm">
                    Confirm
                  </label>
                  <div className="relative rounded-xl shadow-xs">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="reg-pass-confirm"
                      required
                      placeholder="Re-enter"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="pt-0.5">
                <label className="flex items-start gap-2 cursor-pointer text-[11px] text-slate-600 leading-snug">
                  <input 
                    type="checkbox" 
                    required 
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-3.5 h-3.5 mt-0.5 text-orange-600 border-slate-300 rounded focus:ring-orange-500" 
                  />
                  <span>
                    I accept the <button type="button" onClick={() => onNavigate('terms')} className="text-orange-600 underline font-medium">Terms</button> &amp; academic guidelines.
                  </span>
                </label>
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-1.5 py-3 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-70 text-sm"
              >
                <GraduationCap className="w-4 h-4" />
                <span>{isSubmitting ? 'Registering...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Social Authentication Section */}
            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Or sign up with
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {visibleProviderKeys.map((providerKey) => {
                const providerInfo = providers[providerKey];
                const providerName = providerInfo?.name || providerKey;
                const isProviderConfigured = providersLoaded && providerInfo?.configured === true;
                const isLoadingThis = activeOAuthProvider === providerKey && isSubmitting;
                return (
                  <button
                    key={providerKey}
                    type="button"
                    id={`social-signup-${providerKey}`}
                    disabled={!isProviderConfigured || isSubmitting}
                    aria-disabled={!isProviderConfigured || isSubmitting}
                    onClick={() => handleSocialAuth(providerKey)}
                    title={
                      isProviderConfigured
                        ? `Continue with ${providerName}`
                        : providerInfo?.error || `${providerName} login is not configured`
                    }
                    aria-label={`Continue with ${providerName}`}
                    className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-2.5 px-3.5 border rounded-xl transition-all duration-150 text-xs font-bold ${
                      isProviderConfigured
                        ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 hover:shadow-xs active:scale-95 text-slate-800 cursor-pointer'
                        : 'bg-slate-100/70 border-slate-200/70 text-slate-400 opacity-55 cursor-not-allowed'
                    } disabled:cursor-not-allowed`}
                  >
                    {renderSocialProviderIcon(providerKey)}
                    <span>{isLoadingThis ? 'Redirecting...' : providerName}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-center text-xs text-slate-500 pt-2">
              Already have an account?{' '}
              <button 
                type="button"
                onClick={() => handleTabSwitch('signin')} 
                className="font-bold text-orange-600 hover:text-orange-700 underline underline-offset-2 cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
