import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Loader2, Send, Sparkles, X } from 'lucide-react';
import type { StudyDay, StudyPlan } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
}

interface AiTutorDrawerProps {
  open: boolean;
  plan: StudyPlan | null;
  focusDay: StudyDay | null;
  idToken: string | null;
  onClose: () => void;
}

function FormattedReply({ text }: { text: string }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2.5 text-[13px] leading-relaxed sc-ink-secondary">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={bIdx}
              className="sc-linen overflow-x-auto border sc-rule p-3 font-mono-tech text-[11.5px] leading-relaxed sc-ink"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }
        return block
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((line, lIdx) => {
            const trimmed = line.trim();
            if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
              return (
                <div
                  key={`${bIdx}_${lIdx}`}
                  className="pt-1 font-serif-display text-lg sc-ink"
                >
                  {trimmed.replace(/^#+\s*/, '')}
                </div>
              );
            }
            if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
              return (
                <div key={`${bIdx}_${lIdx}`} className="flex gap-2 pl-1">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{trimmed.slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}</span>
                </div>
              );
            }
            return (
              <p key={`${bIdx}_${lIdx}`}>{trimmed.replace(/\*\*(.*?)\*\*/g, '$1')}</p>
            );
          });
      })}
    </div>
  );
}

export function AiTutorDrawer({ open, plan, focusDay, idToken, onClose }: AiTutorDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, errorNote]);

  const contextLabel = focusDay
    ? `Day ${focusDay.day}: ${focusDay.topic}`
    : plan?.exam || 'General Study';

  const quickPrompts = focusDay
    ? [
        `Explain "${focusDay.topic}" simply with an example.`,
        `Give me 3 practice check questions on ${focusDay.subject}.`,
        `What are the most common mistakes in ${focusDay.topic}?`,
      ]
    : [
        `Give me a concise study strategy for ${plan?.exam || 'this roadmap'}.`,
        'How should I run active recall at the end of a session?',
        'Break today into a 50-minute deep-work plan.',
      ];

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorNote(null);
    setLoading(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;

      const res = await fetch('/api/ask', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          context: {
            exam: plan?.exam,
            subject: focusDay?.subject,
            topic: focusDay?.topic,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.reply === 'string' && data.reply.trim()) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: data.reply.trim(),
            provider: data.provider,
          },
        ]);
      } else if (data?.code === 'NO_PROVIDER' || res.status === 503 || res.status === 404) {
        setErrorNote(
          'Live AI tutoring requires a server-side GROQ_API_KEY or GEMINI_API_KEY on Vercel (not available in local static preview). Use the verified study links below in the meantime.'
        );
      } else {
        setErrorNote(data?.error || 'Could not reach the AI tutor right now. Please try again.');
      }
    } catch {
      setErrorNote(
        'Unable to reach /api/ask in this environment. Use the curated YouTube, HackerRank, and documentation links below.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="tutor-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="no-print fixed inset-0 z-40 bg-black/35 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          <motion.aside
            key="tutor-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            aria-label="AI Study Tutor"
            className="no-print fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l sc-rule bg-[var(--surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b sc-rule px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Study Assistant · Live API</span>
                </div>
                <h2 className="font-serif-display mt-1 truncate text-2xl sc-ink">
                  {contextLabel}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI tutor"
                className="rounded-sm border sc-rule p-1.5 sc-ink-muted transition hover:border-[var(--ink)] hover:sc-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Thread */}
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {messages.length === 0 && !errorNote && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed sc-ink-secondary">
                    Ask a concept question, request practice drills, or clarify a mistake from your
                    current day. Replies come straight from the configured Groq or Gemini backend—no
                    canned answers.
                  </p>

                  <div className="space-y-2">
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] sc-ink-muted">
                      Suggested questions
                    </div>
                    {quickPrompts.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => sendQuestion(p)}
                        className="block w-full rounded-sm border sc-rule px-3.5 py-2.5 text-left text-xs leading-relaxed sc-ink-secondary transition hover:border-[var(--accent)] hover:bg-[var(--bg-subtle)] hover:sc-ink"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === 'user'
                      ? 'ml-8 rounded-sm border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3.5 py-2.5 text-[13px] sc-ink'
                      : 'mr-4 border sc-rule bg-[var(--bg-elevated)] px-4 py-3'
                  }
                >
                  {m.role === 'assistant' ? (
                    <>
                      <div className="mb-1.5 font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[var(--accent)]">
                        StudyCraft Tutor {m.provider ? `· ${m.provider}` : ''}
                      </div>
                      <FormattedReply text={m.content} />
                    </>
                  ) : (
                    <span>{m.content}</span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="mr-8 flex items-center gap-2 border sc-rule bg-[var(--bg-elevated)] px-4 py-3 text-xs sc-ink-muted">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent)]" />
                  <span>Thinking through your question…</span>
                </div>
              )}

              {errorNote && (
                <div className="space-y-3 border border-[var(--brass)]/40 bg-[var(--brass-soft)] p-3.5 text-xs leading-relaxed sc-ink-secondary">
                  <p>{errorNote}</p>
                  {focusDay && focusDay.resources.length > 0 && (
                    <div className="space-y-1.5 border-t border-[var(--brass)]/30 pt-2.5">
                      <div className="font-mono-tech text-[9px] uppercase tracking-[0.14em] sc-ink">
                        Verified Day {focusDay.day} references
                      </div>
                      {focusDay.resources.map((r, i) => (
                        <a
                          key={`${r.url}_${i}`}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-2 font-medium text-[var(--accent)] hover:underline"
                        >
                          <span className="truncate">{r.label}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="border-t sc-rule bg-[var(--bg-elevated)] p-4"
            >
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendQuestion(input);
                    }
                  }}
                  placeholder={`Ask about ${focusDay ? focusDay.topic : plan?.exam || 'your topic'}…`}
                  className="sc-sheet flex-1 resize-none rounded-sm px-3 py-2 text-xs sc-ink placeholder:sc-ink-muted focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send question"
                  className="sc-accent-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-sm disabled:opacity-45"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
