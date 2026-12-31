import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Sparkles,
  GraduationCap,
  LogOut,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';
import { JSPMLogo } from './JSPMLogo';
import { IS_DEMO_MODE } from '../api';

interface SidebarLayoutProps {
  children: React.ReactNode;
  pendingNoticesCount?: number;
}

export function SidebarLayout({ children, pendingNoticesCount = 0 }: SidebarLayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems = [
    {
      to: '/timetable',
      label: 'College Timetable',
      icon: CalendarDays,
      roles: ['student', 'faculty', 'coordinator'],
      badge: 0,
    },
    {
      to: '/rescue',
      label: 'AI Rescue',
      icon: Sparkles,
      roles: ['coordinator'],
      badge: pendingNoticesCount,
    },
    {
      to: '/faculty',
      label: 'Faculty Portal',
      icon: GraduationCap,
      roles: ['faculty'],
      badge: 0,
    },
  ].filter((item) => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadgeColor =
    user.role === 'coordinator'
      ? 'bg-[#FF6B35]/20 text-[#FF6B35] border-[#FF6B35]/30'
      : user.role === 'faculty'
      ? 'bg-[#00B8D9]/20 text-[#00B8D9] border-[#00B8D9]/30'
      : 'bg-[#20C997]/20 text-[#20C997] border-[#20C997]/30';

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#111827] text-white p-4">
      <div>
        <div className="px-2 pt-1 pb-5">
          <Logo dark />
        </div>

        <div className="mb-6 rounded-xl bg-white/5 border border-white/10 p-3">
          <div className="flex items-center gap-2.5">
            <JSPMLogo size="sm" />
            <div>
              <p className="text-xs font-semibold text-white leading-snug">
                Rajarshi Shahu College of Engineering, Pune
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Computer Engg · Div A, B & C
              </p>
            </div>
          </div>
        </div>

        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors"
              >
                {active && (
                  <motion.div
                    layoutId="activeSidebarPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#6246EA] to-[#00B8D9] shadow-lg shadow-[#6246EA]/25"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-3 ${
                    active ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="relative z-10 inline-flex items-center justify-center rounded-full bg-[#FF6B35] px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6246EA] to-[#00B8D9] text-sm font-bold text-white shadow">
            {user.avatar_initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBadgeColor}`}
              >
                {user.role}
              </span>
              {user.division && (
                <span className="text-[11px] text-slate-400">Div {user.division}</span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-[#FF6B35]/15 hover:text-[#FF6B35] hover:border-[#FF6B35]/30 transition-all cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#111827]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-[#111827]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-72 h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-full">
                <button
                  onClick={() => setMobileOpen(false)}
                  className="absolute top-4 right-4 z-10 rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
                <SidebarContent />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md px-4 sm:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl border border-slate-200 p-2 text-[#111827] hover:bg-[#EAF4FF]"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span className="font-semibold text-[#6246EA]">Scheduling</span>
                <span className="text-slate-300">/</span>
                <span className="font-medium text-slate-600">Friday, 14 August 2026</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {IS_DEMO_MODE && (
                <span className="rounded-full bg-[#6246EA]/10 border border-[#6246EA]/30 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#6246EA]">
                  DEMO MODE
                </span>
              )}
              <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-[#20C997]/10 border border-[#20C997]/25 px-3 py-1 text-xs font-semibold text-[#111827]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#20C997]" />
                <span>All changes saved</span>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111827] text-xs font-bold text-white shadow-sm">
                {user.avatar_initials}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
