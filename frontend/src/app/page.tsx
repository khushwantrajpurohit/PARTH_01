'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import { FiArrowRight, FiTrendingUp, FiTarget, FiBookOpen, FiZap, FiBarChart2, FiCalendar, FiCheckCircle, FiChevronRight } from 'react-icons/fi';

const stats = [
  { value: '9,000+', label: 'Real GATE PYQs' },
  { value: '79', label: 'CSE Subjects' },
  { value: '94%', label: 'Success Rate' },
  { value: '4.9', label: 'User Rating' },
];

const features = [
  {
    icon: FiTarget,
    title: 'AI Study Roadmap',
    description: 'Personalized study plan tailored to your strengths, weaknesses, and target rank.',
    color: 'bg-primary-50 text-primary-600',
  },
  {
    icon: FiBookOpen,
    title: 'RAG-Powered PYQs',
    description: '9,000+ real GATE questions with AI-generated explanations grounded in curriculum.',
    color: 'bg-accent-50 text-accent-600',
  },
  {
    icon: FiZap,
    title: 'Adaptive Quizzes',
    description: 'Smart difficulty progression — easy, medium, hard — based on your performance.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: FiBarChart2,
    title: 'Rank Prediction',
    description: 'ML model predicts your GATE rank from quiz performance and topic mastery.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: FiTrendingUp,
    title: 'Progress Analytics',
    description: 'Detailed heatmaps, accuracy trends, and subject-wise breakdowns.',
    color: 'bg-sky-50 text-sky-600',
  },
  {
    icon: FiCalendar,
    title: 'Smart Revision',
    description: 'Spaced repetition schedules what to revise and when, based on forgetting curves.',
    color: 'bg-rose-50 text-rose-600',
  },
];

const AnimatedCounter = ({ value, suffix = '' }: { value: string; suffix?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const num = parseInt(value.replace(/\D/g, ''));
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 2000;
    const steps = 60;
    const increment = num / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        setCount(num);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, num]);

  const displayValue = value.includes('+') ? `${count}+` : value.includes('%') ? `${count}%` : value.includes('.') ? `${(count / 10).toFixed(1)}` : `${count}`;
  return <div ref={ref}>{displayValue}{suffix}</div>;
};

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const mouseX = useRef(0);
  const mouseY = useRef(0);
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      mouseX.current = (e.clientX / window.innerWidth - 0.5) * 20;
      mouseY.current = (e.clientY / window.innerHeight - 0.5) * 20;
      setParallaxOffset({ x: mouseX.current, y: mouseY.current });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div className="min-h-screen bg-surface">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center">
                <span className="text-white text-xs font-bold">E</span>
              </div>
              <span className="text-lg font-semibold text-neutral-900">Parth</span>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/login" className="btn-ghost">Sign in</Link>
              <Link href="/signup" className="btn-primary">
                Get started
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <motion.section style={{ scale: heroScale, opacity: heroOpacity }} className="relative pt-32 pb-24 overflow-hidden">
        <div className="absolute inset-0 aurora opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-surface/50 to-surface pointer-events-none" />

        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-neutral-100 border border-card-border mb-8">
              <FiZap className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs font-medium text-neutral-600">AI-Powered GATE Preparation</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-display text-neutral-900 mb-6 text-balance leading-[1.1]"
            style={{
              transform: `translate(${parallaxOffset.x * 0.5}px, ${parallaxOffset.y * 0.5}px)`,
            }}
          >
            Your personal{' '}
            <span className="text-gradient">learning OS</span>
            <br />
            for GATE CSE
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg text-neutral-500 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI study roadmaps, 9,000+ real PYQs with RAG explanations, adaptive quizzes,
            and ML-based rank prediction — all in one platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center gap-4"
          >
            <Link href="/signup" className="btn-primary btn-lg">
              Start free
              <FiArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="btn-secondary btn-lg">
              Sign in
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-semibold text-neutral-900">
                  <AnimatedCounter value={s.value} />
                </div>
                <div className="text-sm text-neutral-500 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-neutral-300/30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 3 + Math.random() * 4,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </motion.section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-16"
          >
            <h2 className="text-h1 text-neutral-900 mb-4">Everything you need to ace GATE</h2>
            <p className="text-neutral-500 max-w-xl mx-auto">
              From AI study plans to rank prediction — built by toppers, for toppers.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -2 }}
                className="card-hover p-6"
              >
                <div className={`w-10 h-10 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-3xl bg-neutral-900 p-12 md:p-16 text-center"
          >
            <div className="absolute inset-0 aurora opacity-30" />
            <div className="relative z-10">
              <h2 className="text-h1 text-white mb-4">Ready to crack GATE?</h2>
              <p className="text-neutral-400 max-w-md mx-auto mb-8">
                Join thousands of aspirants using Parth to master GATE CSE.
              </p>
              <Link href="/signup" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-neutral-900 text-sm font-semibold hover:bg-neutral-100 transition-all duration-400 ease-apple active:scale-[0.97]">
                Start your journey
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-card-border">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-neutral-900 flex items-center justify-center">
              <span className="text-white text-[8px] font-bold">E</span>
            </div>
            <span className="text-sm font-medium text-neutral-900">Parth</span>
          </div>
          <div className="flex items-center gap-6">
            {['Terms', 'Privacy', 'Contact'].map((l) => (
              <button key={l} className="text-xs text-neutral-500 hover:text-neutral-700 transition-colors">{l}</button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
