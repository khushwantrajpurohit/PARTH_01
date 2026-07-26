'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { FiArrowRight, FiZap } from 'react-icons/fi';
import { FloatingExamCard } from './components/FloatingExamCard';
import { TargetRing } from './components/TargetRing';
import { TimelinePicker } from './components/TimelinePicker';
import { HourRing } from './components/HourRing';
import { CinematicFinish } from './components/CinematicFinish';

const STEPS = ['exam', 'goal', 'date', 'hours', 'finish'] as const;
type Step = (typeof STEPS)[number];

const stepLabels = ['Exam', 'Goal', 'Date', 'Hours', 'Finish'];

export default function OnboardingPage() {
  const router = useRouter();
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const [direction, setDirection] = useState(0);

  const [exam, setExam] = useState('');
  const [targetRank, setTargetRank] = useState(500);
  const [examDate, setExamDate] = useState('');
  const [hours, setHours] = useState(4);

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiUnread, setAiUnread] = useState(false);
  const aiTimer = useRef<ReturnType<typeof setTimeout>>();

  const aiTexts: Record<Step, string> = {
    exam: `I recommend GATE — it has the largest question bank (9,000+ PYQs) on our platform, and our AI roadmap is specially optimized for it.`,
    goal: `Top ${((1 - targetRank / 10000) * 100).toFixed(1)}% requires approximately ${Math.round(620 / (1 - targetRank / 10000 + 0.01))} hours of focused study. Ambitious but achievable.`,
    date: `With your target date, you can complete ~4.2 hours/day to finish the syllabus with 2 months of revision buffer.`,
    hours: `At ${hours}h/day, your roadmap will span approximately ${Math.round(36 / hours)} weeks. Consistency is key.`,
    finish: '',
  };

  const notifyAi = useCallback(() => {
    setAiUnread(true);
    if (aiTimer.current) clearTimeout(aiTimer.current);
    aiTimer.current = setTimeout(() => {
      if (!aiOpen) setAiUnread(false);
    }, 8000);
  }, [aiOpen]);

  useEffect(() => {
    if (step !== 'finish') notifyAi();
  }, [stepIdx, step, targetRank, hours, examDate]);

  const goNext = useCallback(() => {
    if (stepIdx < STEPS.length - 1) {
      setDirection(1);
      setStepIdx((p) => p + 1);
    }
  }, [stepIdx]);

  const goBack = useCallback(() => {
    if (stepIdx > 0 && stepIdx < STEPS.length - 1) {
      setDirection(-1);
      setStepIdx((p) => p - 1);
    }
  }, [stepIdx]);

  const handleFinish = useCallback(async () => {
    setSubmitting(true);
    try {
      await api.post('/onboarding', {
        exam,
        target_rank: targetRank,
        exam_date: examDate,
        hours_per_day: hours,
      });
      await new Promise((r) => setTimeout(r, 4000));
      setDone(true);
      await new Promise((r) => setTimeout(r, 2000));
      router.push('/diagnostic-test');
    } catch {
      setSubmitting(false);
    }
  }, [exam, targetRank, examDate, hours, router]);

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 600 : -600, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -600 : 600, opacity: 0 }),
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAFB] overflow-hidden">
      {/* Animated mesh gradient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-[30%] -left-[15%] w-[70%] h-[70%] rounded-full"
          style={{
            background: 'radial-gradient(ellipse at center, #4F46E508 0%, transparent 60%)',
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-[25%] -right-[10%] w-[55%] h-[55%] rounded-full"
          style={{
            background: 'radial-gradient(ellipse at center, #22C55E06 0%, transparent 60%)',
          }}
          animate={{
            x: [0, -25, 20, 0],
            y: [0, 25, -15, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute top-[40%] -right-[5%] w-[30%] h-[30%] rounded-full"
          style={{
            background: 'radial-gradient(ellipse at center, #6366F104 0%, transparent 60%)',
          }}
          animate={{
            x: [0, 15, -10, 0],
            y: [0, 10, -20, 0],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 px-8 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">E</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900/40">Parth</span>
        </div>
        {stepIdx < STEPS.length - 1 && (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              {STEPS.slice(0, -1).map((_, i) => (
                <div key={i} className="flex items-center gap-0.5">
                  {i > 0 && (
                    <motion.div
                      initial={false}
                      animate={{
                        width: i <= stepIdx ? 16 : 8,
                        opacity: i <= stepIdx ? 1 : 0.3,
                      }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="h-px bg-neutral-300"
                    />
                  )}
                  <motion.div
                    initial={false}
                    animate={
                      i < stepIdx
                        ? { scale: 1, backgroundColor: '#111827', width: 6, height: 6 }
                        : i === stepIdx
                        ? { scale: 1.4, backgroundColor: '#111827', width: 8, height: 8 }
                        : { scale: 1, backgroundColor: '#D4D4D4', width: 6, height: 6 }
                    }
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="rounded-full"
                  >
                    {i < stepIdx && (
                      <svg className="w-full h-full p-0.5" viewBox="0 0 12 12" fill="none">
                        <motion.path
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          d="M3 6l2 2 4-4"
                          stroke="white"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </motion.div>
                </div>
              ))}
            </div>
            <span className="text-xs text-neutral-400 tabular-nums font-medium">
              {stepLabels[stepIdx]}
            </span>
          </div>
        )}
      </div>

      {/* AI Assistant - collapsed circular avatar bottom-right */}
      <div className="fixed bottom-8 right-8 z-50">
        <AnimatePresence>
          {aiOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-16 right-0 w-72 p-4 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/30 shadow-elevated"
            >
              <p className="text-xs text-neutral-500 leading-relaxed">
                {aiTexts[step]}
              </p>
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-neutral-100">
                <div className="w-5 h-5 rounded-full bg-neutral-900 flex items-center justify-center">
                  <FiZap className="w-2.5 h-2.5 text-white" />
                </div>
                <span className="text-[10px] text-neutral-400 font-medium">AI Assistant</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setAiOpen(!aiOpen);
            setAiUnread(false);
          }}
          className="relative w-11 h-11 rounded-full bg-neutral-900 shadow-lg flex items-center justify-center"
        >
          <FiZap className="w-4 h-4 text-white" />
          {aiUnread && !aiOpen && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-neutral-900 border-2 border-[#FAFAFB]"
            />
          )}
        </motion.button>
      </div>

      {/* Main slide area */}
      <div className="relative w-full min-h-screen overflow-x-hidden overflow-y-auto pt-28 pb-28">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-[calc(100vh-14rem)] flex items-center justify-center"
          >
            {step === 'exam' && (
              <StepExam value={exam} onChange={setExam} onNext={goNext} />
            )}
            {step === 'goal' && (
              <StepGoal value={targetRank} onChange={setTargetRank} onNext={goNext} onBack={goBack} />
            )}
            {step === 'date' && (
              <StepDate value={examDate} onChange={setExamDate} onNext={goNext} onBack={goBack} />
            )}
            {step === 'hours' && (
              <StepHours value={hours} onChange={setHours} onNext={handleFinish} onBack={goBack} submitting={submitting} />
            )}
            {step === 'finish' && (
              <CinematicFinish done={done} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function PremiumButton({ onClick, children, disabled, loading, arrow = true }: {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  arrow?: boolean;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className="group relative px-8 py-3.5 rounded-full bg-neutral-900 text-white text-sm font-medium overflow-hidden transition-shadow hover:shadow-lg hover:shadow-neutral-900/20 disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <span className="relative z-10 flex items-center gap-2.5">
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            {children}
          </>
        ) : (
          <>
            {children}
            {arrow && (
              <motion.span
                initial={{ x: 0 }}
                whileHover={{ x: 3 }}
                className="inline-flex"
              >
                <FiArrowRight className="w-4 h-4" />
              </motion.span>
            )}
          </>
        )}
      </span>
    </motion.button>
  );
}

function StepHeader({ num, title, subtitle }: { num: string; title: string; subtitle?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="text-center px-4"
    >
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}
        className="text-[11px] font-medium text-neutral-300 uppercase tracking-[0.25em] mb-6"
      >
        {num}
      </motion.p>
      <h1 className="text-[clamp(2.8rem,7vw,5rem)] font-semibold text-neutral-900 leading-[1.06] tracking-[-0.035em] max-w-2xl mx-auto">
        {title}
      </h1>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.6 }}
          className="text-base text-neutral-400 mt-5 max-w-md mx-auto leading-relaxed"
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}

function StepExam({ value, onChange, onNext }: { value: string; onChange: (v: string) => void; onNext: () => void }) {
  const [selected, setSelected] = useState(value);
  return (
    <div className="w-full max-w-6xl mx-auto px-8 lg:px-12">
      <StepHeader
        num="STEP 01"
        title="What are you\npreparing for?"
        subtitle="Select your exam and we will build a personalized AI roadmap."
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto mt-14"
      >
        {exams.map((exam, i) => (
          <FloatingExamCard
            key={exam.name}
            exam={exam}
            index={i}
            selected={selected === exam.name}
            onSelect={() => {
              setSelected(exam.name);
              onChange(exam.name);
              setTimeout(onNext, 500);
            }}
          />
        ))}
      </motion.div>
    </div>
  );
}

function StepGoal({ value, onChange, onNext, onBack }: { value: number; onChange: (v: number) => void; onNext: () => void; onBack: () => void }) {
  return (
    <div className="w-full max-w-5xl mx-auto px-8 lg:px-12">
      <StepHeader
        num="STEP 02"
        title="What is your\ngoal?"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center mt-8"
      >
        <TargetRing value={value} onChange={onChange} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="sticky bottom-6 z-30 flex items-center justify-center gap-5 mt-8 py-3"
      >
        <button onClick={onBack} className="px-6 py-3 rounded-full text-sm text-neutral-400 hover:text-neutral-600 transition-colors">
          Back
        </button>
        <PremiumButton onClick={onNext}>Continue</PremiumButton>
      </motion.div>
    </div>
  );
}

function StepDate({ value, onChange, onNext, onBack }: { value: string; onChange: (v: string) => void; onNext: () => void; onBack: () => void }) {
  return (
    <div className="w-full max-w-5xl mx-auto px-8 lg:px-12">
      <StepHeader
        num="STEP 03"
        title="When is your\nexam?"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center mt-8"
      >
        <TimelinePicker value={value} onChange={onChange} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="sticky bottom-6 z-30 flex items-center justify-center gap-5 mt-8 py-3"
      >
        <button onClick={onBack} className="px-6 py-3 rounded-full text-sm text-neutral-400 hover:text-neutral-600 transition-colors">
          Back
        </button>
        <PremiumButton onClick={onNext}>Continue</PremiumButton>
      </motion.div>
    </div>
  );
}

function StepHours({ value, onChange, onNext, onBack, submitting }: { value: number; onChange: (v: number) => void; onNext: () => void; onBack: () => void; submitting: boolean }) {
  return (
    <div className="w-full max-w-5xl mx-auto px-8 lg:px-12">
      <StepHeader
        num="STEP 04"
        title="How many hours\nper day?"
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center justify-center mt-8"
      >
        <HourRing value={value} onChange={onChange} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="sticky bottom-6 z-30 flex items-center justify-center gap-5 mt-8 py-3"
      >
        <button onClick={onBack} className="px-6 py-3 rounded-full text-sm text-neutral-400 hover:text-neutral-600 transition-colors">
          Back
        </button>
        <PremiumButton onClick={onNext} loading={submitting} arrow={!submitting}>
          {submitting ? 'Creating your plan...' : 'Build my roadmap'}
        </PremiumButton>
      </motion.div>
    </div>
  );
}

const exams = [
  {
    name: 'GATE',
    fullName: 'Graduate Aptitude Test in Engineering',
    icon: '⚡',
    acceptance: '~1M Aspirants',
    duration: '12 months prep',
    difficulty: 'Very Competitive',
    description: 'Engineering post-graduate entrance exam conducted by IITs.',
    color: 'from-indigo-500/10 to-indigo-600/5',
    accent: 'indigo',
  },
  {
    name: 'JEE Advanced',
    fullName: 'Joint Entrance Examination Advanced',
    icon: '🔬',
    acceptance: '~250K Aspirants',
    duration: '24 months prep',
    difficulty: 'Extremely Competitive',
    description: 'Premier engineering entrance exam for IIT admissions.',
    color: 'from-purple-500/10 to-purple-600/5',
    accent: 'purple',
  },
  {
    name: 'NEET PG',
    fullName: 'National Eligibility cum Entrance Test PG',
    icon: '🫀',
    acceptance: '~200K Aspirants',
    duration: '18 months prep',
    difficulty: 'Very Competitive',
    description: 'Post-graduate medical entrance examination in India.',
    color: 'from-emerald-500/10 to-emerald-600/5',
    accent: 'emerald',
  },
  {
    name: 'UPSC CSE',
    fullName: 'Civil Services Examination',
    icon: '🏛️',
    acceptance: '~1M Aspirants',
    duration: '12-18 months prep',
    difficulty: 'Most Competitive',
    description: 'National civil services examination conducted by UPSC.',
    color: 'from-amber-500/10 to-amber-600/5',
    accent: 'amber',
  },
];
