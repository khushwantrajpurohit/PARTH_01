'use client';

/**
 * RAGLatency
 * ----------
 * Polls /api/rag/status every 30 s and shows a colour-coded latency pill
 * inside the NavShell sidebar.
 *
 * Collapsed rail  →  colour dot only (with tooltip)
 * Expanded rail   →  dot + "RAG • 312 ms" label
 *
 * Colour coding
 *   green  < 300 ms   — fast
 *   amber  300–800 ms — acceptable
 *   red    > 800 ms   — slow
 *   grey   — unreachable / no sources active
 */

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';

interface RAGStatus {
  sources: {
    pinecone: { available: boolean };
    tfidf: { available: boolean; doc_count?: number };
    helix: { available: boolean };
  };
  overall_healthy: boolean;
  message: string;
}

interface Props {
  expanded: boolean;
}

type HealthColour = 'green' | 'amber' | 'red' | 'grey';

function useRAGLatency(pollMs = 30_000) {
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [status, setStatus] = useState<RAGStatus | null>(null);
  const [error, setError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ping = async () => {
    const start = performance.now();
    try {
      const data = await api.get<RAGStatus>('/rag/status');
      const elapsed = performance.now() - start;
      setLatencyMs(Math.round(elapsed));
      setStatus(data);
      setError(false);
    } catch {
      setError(true);
      setLatencyMs(null);
      setStatus(null);
    }
  };

  useEffect(() => {
    ping();
    timerRef.current = setInterval(ping, pollMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pollMs]);

  return { latencyMs, status, error };
}

function colour(latencyMs: number | null, healthy: boolean): HealthColour {
  if (!healthy || latencyMs === null) return 'grey';
  if (latencyMs < 300) return 'green';
  if (latencyMs < 800) return 'amber';
  return 'red';
}

const DOT_CLASS: Record<HealthColour, string> = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-400',
  red:   'bg-red-500',
  grey:  'bg-neutral-400',
};

const TEXT_CLASS: Record<HealthColour, string> = {
  green: 'text-emerald-600',
  amber: 'text-amber-500',
  red:   'text-red-500',
  grey:  'text-neutral-400',
};

export function RAGLatency({ expanded }: Props) {
  const { latencyMs, status, error } = useRAGLatency();
  const healthy = status?.overall_healthy ?? false;
  const c = colour(latencyMs, healthy);

  // Active source names for tooltip
  const activeSources = status
    ? Object.entries(status.sources)
        .filter(([, v]) => v.available)
        .map(([k]) => k)
    : [];

  const tooltipText = error
    ? 'RAG unreachable'
    : latencyMs === null
    ? 'Checking RAG…'
    : `RAG ${latencyMs} ms · ${activeSources.join(', ') || 'no sources'}`;

  return (
    <div
      className="flex items-center gap-2 px-[18px] py-2 cursor-default select-none"
      title={tooltipText}
    >
      {/* Pulsing dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        {healthy && (
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${DOT_CLASS[c]}`}
          />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${DOT_CLASS[c]}`} />
      </span>

      {/* Label — only in expanded state */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="rag-label"
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: 0.13 }}
            className="overflow-hidden whitespace-nowrap"
          >
            <span className={`text-[10px] font-medium ${TEXT_CLASS[c]}`}>
              {error
                ? 'RAG offline'
                : latencyMs === null
                ? 'RAG…'
                : `RAG · ${latencyMs} ms`}
            </span>
            {expanded && activeSources.length > 0 && (
              <p className="text-[9px] text-neutral-400 leading-none mt-0.5">
                {activeSources.join(' · ')}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
