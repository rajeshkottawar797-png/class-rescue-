import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  Clock,
  BookOpen,
  Coffee,
  Sparkles,
  CheckCircle2,
  X,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Logo } from '../components/Logo';
import { JSPMLogo } from '../components/JSPMLogo';
import { IS_DEMO_MODE } from '../api';
import { apiFetch } from '../api';

const DEMO_ACCOUNTS: Record<
  UserRole,
  { email: string; password: string; name: string; subtitle: string }
> = {
  student: {
    email: 'aditya.kadam@rscoe.edu.in',
    password: 'Student@2026',
    name: 'Aditya Kadam',
    subtitle: 'Division A · Student',
  },
  faculty: {
    email: 'suresh.patil@rscoe.edu.in',
    password: 'Faculty@2026',
    name: 'Prof. Suresh Patil',
    subtitle: 'Operating System · Faculty',
  },
  coordinator: {
    email: 'ananya.kulkarni@rscoe.edu.in',
    password: 'Rescue@2026',
    name: 'Ananya Kulkarni',
    subtitle: 'Timetable Coordinator',
  },
};

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState(DEMO_ACCOUNTS.student.email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS.student.password);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotErr, setForgotErr] = useState('');

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setEmail(DEMO_ACCOUNTS[nextRole].email);
    setPassword(DEMO_ACCOUNTS[nextRole].password);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password, role, remember);
      if (loggedUser.role === 'faculty') {
        navigate('/faculty');
      } else {
        navigate('/timetable');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotErr('');
    setForgotMsg('');
    try {
      const res = await apiFetch<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail }),
      });
      setForgotMsg(res.message);
    } catch (err) {
      setForgotErr(err instanceof Error ? err.message : 'Could not process request');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#EAF4FF] flex flex-col">
      {/* Subtle animated background accents */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#6246EA]/20 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#00B8D9]/25 blur-3xl"
      />

      {/* Top Navigation Bar */}
      <header className="relative z-10 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Logo />
            {IS_DEMO_MODE && (
              <span className="rounded-full bg-[#6246EA]/10 border border-[#6246EA]/30 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#6246EA]">
                DEMO MODE
              </span>
            )}
          </div>
          <div className="hidden sm:flex items-center gap-2.5 rounded-full bg-[#EAF4FF] border border-[#00B8D9]/25 pl-2 pr-3.5 py-1 text-xs font-semibold text-[#111827]">
            <JSPMLogo size="sm" />
            <span>Rajarshi Shahu College of Engineering, Pune</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white shadow-2xl shadow-[#111827]/10 border border-slate-200/80 overflow-hidden"
        >
          {/* Left: Sign In Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="mb-6">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
                  Sign in to ClassRescue
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                  Choose your role to access live schedules, faculty leave notices, or AI rescue tools.
                </p>
              </div>

              {/* Role Selector */}
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#EAF4FF] p-1.5 mb-6 border border-[#00B8D9]/15">
                {(['student', 'faculty', 'coordinator'] as UserRole[]).map((r) => {
                  const active = role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleChange(r)}
                      className={`relative py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold capitalize transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-[#111827]/70 hover:text-[#111827]'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="loginRolePill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#6246EA] to-[#00B8D9] shadow-md shadow-[#6246EA]/25"
                        />
                      )}
                      <span className="relative z-10">{r}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    College Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@rscoe.edu.in"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-sm font-medium text-[#111827] focus:border-[#6246EA] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#6246EA]/15 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-11 py-2.5 text-sm font-medium text-[#111827] focus:border-[#6246EA] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#6246EA]/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#6246EA] transition-colors cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#6246EA] focus:ring-[#6246EA]"
                    />
                    Keep me signed in
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotMsg('');
                      setForgotErr('');
                      setForgotOpen(true);
                    }}
                    className="text-xs font-semibold text-[#6246EA] hover:text-[#00B8D9] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-[#FF6B35]/30 bg-[#FF6B35]/10 px-3.5 py-2.5 text-xs font-semibold text-[#FF6B35]"
                  >
                    {error}
                  </motion.div>
                )}

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6246EA] via-[#6246EA] to-[#00B8D9] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#6246EA]/25 hover:shadow-xl hover:shadow-[#6246EA]/30 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Signing in...
                    </span>
                  ) : (
                    <>
                      <span className="capitalize">{role}</span> Sign In
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </motion.button>
              </form>
            </div>

            {/* Demo Credentials Quick-Fill */}
            <div className="mt-7 pt-5 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                <UserCheck className="h-3.5 w-3.5 text-[#20C997]" />
                Demo Accounts (1-Click Fill)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['student', 'faculty', 'coordinator'] as UserRole[]).map((r) => {
                  const acc = DEMO_ACCOUNTS[r];
                  const isSelected = role === r && email === acc.email;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleChange(r)}
                      className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#6246EA] bg-[#EAF4FF]/70'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-[#00B8D9]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#111827] capitalize">{r}</p>
                      <p className="text-[11px] text-slate-500 truncate">{acc.email}</p>
                      <p className="text-[10px] font-mono text-[#6246EA] mt-0.5">{acc.password}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Futuristic College Showcase Panel */}
          <div className="lg:col-span-5 relative bg-[#111827] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
            <div className="pointer-events-none absolute top-0 right-0 h-64 w-64 rounded-full bg-gradient-to-br from-[#6246EA]/40 to-[#00B8D9]/30 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-56 w-56 rounded-full bg-[#FF6B35]/20 blur-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#00B8D9] mb-6">
                <Sparkles className="h-3.5 w-3.5 text-[#FF6B35]" />
                AI-Powered Smart Scheduling
              </div>

              <div className="flex items-center gap-4 mb-5">
                <JSPMLogo size="lg" />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#00B8D9]">
                    JSPM Group of Institutes
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold leading-snug">
                    Rajarshi Shahu College of Engineering, Pune
                  </h2>
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Your day, clearly planned. Zero-conflict timetables across Divisions A, B, and C with instant AI faculty rescue.
              </p>
            </div>

            <div className="relative z-10 mt-10 space-y-3">
              <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <Clock className="h-4 w-4 text-[#00B8D9] shrink-0" />
                <span className="text-xs font-medium text-slate-200">
                  Classes run 9:00 AM – 4:00 PM
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <BookOpen className="h-4 w-4 text-[#20C997] shrink-0" />
                <span className="text-xs font-medium text-slate-200">
                  Six one-hour lectures across 3 divisions
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <Coffee className="h-4 w-4 text-[#FF6B35] shrink-0" />
                <span className="text-xs font-medium text-slate-200">
                  Break 11:00–11:15 AM · Lunch 1:15–2:00 PM
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 backdrop-blur-xs p-4"
            onClick={() => setForgotOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  Reset ClassRescue Password
                </h3>
                <button
                  onClick={() => setForgotOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:text-[#111827]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Enter your registered RSCOE college email to verify your account and receive reset instructions.
              </p>
              <form onSubmit={handleForgotSubmit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="your.name@rscoe.edu.in"
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm focus:border-[#6246EA] focus:outline-none"
                />
                {forgotMsg && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#20C997]/10 border border-[#20C997]/30 p-3 text-xs font-medium text-[#111827]">
                    <CheckCircle2 className="h-4 w-4 text-[#20C997] shrink-0 mt-0.5" />
                    <span>{forgotMsg}</span>
                  </div>
                )}
                {forgotErr && (
                  <div className="rounded-xl bg-[#FF6B35]/10 border border-[#FF6B35]/30 p-3 text-xs font-semibold text-[#FF6B35]">
                    {forgotErr}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#6246EA] py-2.5 text-sm font-bold text-white hover:bg-[#5235d8] transition-colors cursor-pointer"
                >
                  Send Reset Link
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
