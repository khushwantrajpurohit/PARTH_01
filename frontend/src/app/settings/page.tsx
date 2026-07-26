'use client';

import { motion } from 'framer-motion';
import { FiUser, FiBell, FiLock, FiGlobe, FiChevronRight, FiLogOut } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import { logout } from '@/lib/auth';

const sections = [
  {
    title: 'Profile',
    items: [
      { label: 'Personal Information', description: 'Name, email, and profile photo' },
      { label: 'Study Preferences', description: 'Daily goals, reminder times' },
    ],
    icon: FiUser,
  },
  {
    title: 'Notifications',
    items: [
      { label: 'Push Notifications', description: 'Study reminders and alerts' },
      { label: 'Email Digests', description: 'Weekly progress summaries' },
    ],
    icon: FiBell,
  },
  {
    title: 'Account',
    items: [
      { label: 'Password & Security', description: 'Change password, 2FA' },
      { label: 'Connected Accounts', description: 'Google, GitHub integration' },
    ],
    icon: FiLock,
  },
  {
    title: 'Preferences',
    items: [
      { label: 'Appearance', description: 'Light / Dark / System' },
      { label: 'Language', description: 'English (default)' },
    ],
    icon: FiGlobe,
  },
];

export default function SettingsPage() {
  return (
    <NavShell>
      <AppLayout>
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-base font-semibold text-neutral-900">Settings</h1>
              <p className="text-xs text-neutral-400 mt-0.5">Manage your account and preferences</p>
            </div>
          </motion.div>

          <div className="space-y-4">
            {sections.map((section) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-2xl border border-neutral-100/80 p-5"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center">
                    <section.icon className="w-4 h-4 text-neutral-600" />
                  </div>
                  <h2 className="text-sm font-semibold text-neutral-900">{section.title}</h2>
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => (
                    <button
                      key={item.label}
                      className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-neutral-50 transition-colors group"
                    >
                      <div className="text-left">
                        <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                        <p className="text-xs text-neutral-400 mt-0.5">{item.description}</p>
                      </div>
                      <FiChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500 transition-colors" />
                    </button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <button onClick={logout} className="btn-danger w-full flex items-center justify-center gap-2">
              <FiLogOut className="w-4 h-4" />
              Sign out
            </button>
          </motion.div>
        </div>
      </AppLayout>
    </NavShell>
  );
}
