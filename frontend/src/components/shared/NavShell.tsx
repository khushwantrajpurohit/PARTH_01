'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome,
  FiMap,
  FiBookOpen,
  FiHelpCircle,
  FiBarChart2,
  FiRefreshCw,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiZap,
  FiCpu,
  FiTarget,
} from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { logout } from '@/lib/auth';
import { RAGLatency } from '@/components/shared/RAGLatency';
import clsx from 'clsx';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard',      href: '/dashboard', icon: <FiHome className="w-[18px] h-[18px]" /> },
  { label: 'Roadmap',        href: '/roadmap',   icon: <FiMap className="w-[18px] h-[18px]" /> },
  { label: 'Study',          href: '/study',     icon: <FiBookOpen className="w-[18px] h-[18px]" /> },
  { label: 'AI Knowledge Lab', href: '/ai-lab',  icon: <FiCpu className="w-[18px] h-[18px]" /> },
  { label: 'Quiz',           href: '/quiz',      icon: <FiHelpCircle className="w-[18px] h-[18px]" /> },
  { label: 'GATE Test',      href: '/gate-test', icon: <FiTarget className="w-[18px] h-[18px]" /> },
  { label: 'Progress',       href: '/progress',  icon: <FiBarChart2 className="w-[18px] h-[18px]" /> },
  { label: 'Revision',       href: '/revision',  icon: <FiRefreshCw className="w-[18px] h-[18px]" /> },
  { label: 'Settings',       href: '/settings',  icon: <FiSettings className="w-[18px] h-[18px]" /> },
];

// Collapsed rail width (icon only) and expanded width
const RAIL_W  = 'w-[60px]';
const OPEN_W  = 'w-[220px]';

export function NavShell({ children }: { children: React.ReactNode }) {
  // Mobile drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Desktop hover-expand state
  const [railExpanded, setRailExpanded] = useState(false);

  const pathname = usePathname();
  const { user } = useAuth();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="flex h-screen overflow-hidden">

        {/* ── Mobile backdrop ─────────────────────────────────── */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setDrawerOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* ── Mobile full-width drawer ─────────────────────────── */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.aside
              key="mobile-drawer"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-[220px] bg-white border-r border-neutral-100 flex flex-col shadow-xl lg:hidden"
            >
              <DrawerContent
                user={user}
                isActive={isActive}
                onClose={() => setDrawerOpen(false)}
                expanded
              />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Desktop icon rail (hover to expand) ─────────────── */}
        <motion.aside
          animate={{ width: railExpanded ? 220 : 60 }}
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          onMouseEnter={() => setRailExpanded(true)}
          onMouseLeave={() => setRailExpanded(false)}
          className={clsx(
            'hidden lg:flex flex-col shrink-0',
            'bg-white border-r border-neutral-100',
            'relative z-30 overflow-hidden',
          )}
          style={{ width: 60 }} // initial SSR width; motion overrides
        >
          <DrawerContent
            user={user}
            isActive={isActive}
            onClose={() => {}}
            expanded={railExpanded}
          />
        </motion.aside>

        {/* ── Main content area ────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-neutral-100">
            <div className="flex items-center justify-between px-4 lg:px-6 h-14">
              {/* Hamburger — mobile only */}
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-lg hover:bg-neutral-100 transition-colors lg:hidden"
                aria-label="Open menu"
              >
                <FiMenu className="w-5 h-5 text-neutral-600" />
              </button>

              {/* Logo text — shows on mobile since rail is hidden */}
              <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
                <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">E</span>
                </div>
                <span className="text-sm font-semibold text-neutral-900">Parth</span>
              </Link>

              <div className="flex items-center gap-3 ml-auto">
                <div className="hidden sm:flex items-center gap-2 bg-neutral-100 rounded-full px-3 py-1">
                  <FiZap className="w-3 h-3 text-neutral-500" />
                  <span className="text-xs font-medium text-neutral-600">
                    {user?.streak_count || 0} day streak
                  </span>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   Shared drawer / rail content
   `expanded` controls whether labels, user card, and sign-out text show.
───────────────────────────────────────────────────────────────────────── */
function DrawerContent({
  user,
  isActive,
  onClose,
  expanded,
}: {
  user: { name: string; email: string } | null;
  isActive: (href: string) => boolean;
  onClose: () => void;
  expanded: boolean;
}) {
  return (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-[18px] h-14 border-b border-neutral-100 shrink-0 overflow-hidden">
        <div className="w-6 h-6 rounded-lg bg-neutral-900 flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">E</span>
        </div>
        <AnimatePresence>
          {expanded && (
            <motion.div
              key="logo-text"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <span className="text-sm font-semibold text-neutral-900">Parth</span>
              <p className="text-[9px] text-neutral-400 font-medium uppercase tracking-wider leading-none mt-0.5">Learning OS</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile close button */}
        {expanded && (
          <button
            onClick={onClose}
            className="ml-auto p-1.5 rounded-lg hover:bg-neutral-100 transition-colors lg:hidden"
          >
            <FiX className="w-4 h-4 text-neutral-400" />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              title={!expanded ? item.label : undefined}
              className={clsx(
                'relative flex items-center gap-3 mx-2 my-0.5 rounded-xl',
                'transition-all duration-200 ease-out group',
                expanded ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center',
                active
                  ? 'bg-neutral-100 text-neutral-900'
                  : 'text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50'
              )}
            >
              {/* Active indicator bar */}
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-neutral-900 rounded-r-full"
                />
              )}

              {/* Icon — always visible */}
              <span className="shrink-0">{item.icon}</span>

              {/* Label — fades in on expand */}
              <AnimatePresence>
                {expanded && (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{ duration: 0.13 }}
                    className="text-sm font-medium whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* RAG latency indicator */}
      <div className="border-t border-neutral-100 pt-2">
        <RAGLatency expanded={expanded} />
      </div>

      {/* User + Sign out */}
      <div className="border-t border-neutral-100 py-3 overflow-hidden shrink-0">
        {/* Avatar row */}
        <div className={clsx('flex items-center mx-2 mb-1 rounded-xl', expanded ? 'gap-3 px-3 py-2 bg-neutral-50' : 'justify-center py-2')}>
          <div className="w-7 h-7 rounded-full bg-neutral-900 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() ?? '?'}
          </div>
          <AnimatePresence>
            {expanded && (
              <motion.div
                key="user-text"
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.13 }}
                className="flex-1 min-w-0 overflow-hidden"
              >
                <p className="text-xs font-medium text-neutral-900 truncate">{user?.name}</p>
                <p className="text-[10px] text-neutral-400 truncate">{user?.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sign out */}
        <button
          onClick={logout}
          title={!expanded ? 'Sign out' : undefined}
          className={clsx(
            'flex items-center gap-3 mx-2 rounded-xl text-neutral-400',
            'hover:text-red-600 hover:bg-red-50 transition-all duration-200 w-[calc(100%-16px)]',
            expanded ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center',
          )}
        >
          <FiLogOut className="w-[18px] h-[18px] shrink-0" />
          <AnimatePresence>
            {expanded && (
              <motion.span
                key="signout-label"
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.13 }}
                className="text-sm font-medium whitespace-nowrap"
              >
                Sign out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </>
  );
}
