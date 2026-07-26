'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiCpu, FiLoader, FiChevronDown, FiZap } from 'react-icons/fi';
import { api } from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  docs?: { text: string; score: number; source: string }[];
}

export default function AILabPage() {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: "Hi! I'm your AI study mentor. Ask me anything about GATE CSE — concepts, practice questions, study strategies, or topic explanations.",
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSources, setShowSources] = useState<Record<number, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    setLoading(true);

    try {
      const res = await api.post<{
        answer: string;
        docs: { text: string; score: number; source: string }[];
      }>('/rag/ask', { query: q, top_k: 4, include_ml_context: true });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answer,
          docs: res.docs?.filter((d) => d.text) || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "Sorry, I couldn't process that request right now. Make sure Ollama is running and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
        <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center">
          <FiCpu className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-neutral-900">AI Knowledge Lab</h1>
          <p className="text-[11px] text-neutral-400">RAG-powered GATE CSE mentor — local LLM</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'order-1' : 'order-1'}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-neutral-900 text-white rounded-br-md'
                      : 'bg-neutral-100 text-neutral-800 rounded-bl-md'
                  }`}
                >
                  {msg.content}
                </div>

                {/* Sources toggle */}
                {msg.role === 'assistant' && msg.docs && msg.docs.length > 0 && (
                  <div className="mt-2">
                    <button
                      onClick={() => setShowSources((s) => ({ ...s, [i]: !s[i] }))}
                      className="flex items-center gap-1.5 text-[11px] text-neutral-400 hover:text-neutral-600 transition-colors"
                    >
                      <FiChevronDown className={`w-3 h-3 transition-transform ${showSources[i] ? 'rotate-180' : ''}`} />
                      {msg.docs.length} source{msg.docs.length > 1 ? 's' : ''} retrieved
                    </button>
                    <AnimatePresence>
                      {showSources[i] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-2 space-y-1.5">
                            {msg.docs.map((doc, j) => (
                              <div key={j} className="text-[11px] text-neutral-400 bg-neutral-50 rounded-lg px-3 py-2 border border-neutral-100">
                                <span className="text-[10px] font-medium uppercase text-neutral-300">{doc.source}</span>
                                <span className="mx-1">·</span>
                                <span className="text-neutral-500">{(doc.score * 100).toFixed(0)}%</span>
                                <p className="mt-0.5 text-neutral-600 line-clamp-2">{doc.text}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3"
          >
            <div className="w-7 h-7 rounded-full bg-neutral-100 flex items-center justify-center">
              <FiCpu className="w-3.5 h-3.5 text-neutral-500" />
            </div>
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-neutral-100 rounded-bl-md">
              <FiLoader className="w-4 h-4 text-neutral-400 animate-spin" />
              <span className="text-sm text-neutral-400">Thinking...</span>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-neutral-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
            placeholder="Ask a GATE CSE question..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-100 border border-neutral-200 text-sm text-neutral-900 placeholder-neutral-400 outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-300 transition-all"
            disabled={loading}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiSend className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-[10px] text-neutral-300 mt-2 text-center">
          Powered by Ollama (qwen3:8b) + TF-IDF RAG over { } GATE CSE question corpus
        </p>
      </div>
    </div>
  );
}
