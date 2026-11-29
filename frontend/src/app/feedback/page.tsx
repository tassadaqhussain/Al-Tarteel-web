'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquareHeart, Star } from 'lucide-react';
import { Header } from '@/components/Header';
import { ApiError, feedbackApi, type FeedbackCategory } from '@/lib/api';
import { trackFormSubmit } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

const CATEGORIES: { id: FeedbackCategory; label: string; hint: string }[] = [
  { id: 'idea', label: 'Idea', hint: 'A feature or improvement' },
  { id: 'bug', label: 'Bug', hint: 'Something is broken' },
  { id: 'hifz', label: 'Hifz', hint: 'Memorization practice' },
  { id: 'translation', label: 'Translation', hint: 'Text accuracy' },
  { id: 'other', label: 'Other', hint: 'Anything else' },
];

export default function FeedbackPage() {
  const user = useAuthStore((s) => s.user);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('idea');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.name || '');
    setEmail((prev) => prev || user.email || '');
  }, [user]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setDone(null);
    if (message.trim().length < 10) {
      setError('Please write at least a short message (10+ characters).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await feedbackApi.submit({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        category,
        message: message.trim(),
        rating: rating ?? undefined,
        pageUrl: typeof window !== 'undefined' ? window.location.href : undefined,
      });
      setDone(res.message);
      trackFormSubmit('feedback', true);
      setMessage('');
      setRating(null);
    } catch (err) {
      trackFormSubmit('feedback', false);
      if (err instanceof ApiError && err.status === 429) {
        setError('Too many submissions. Please wait a moment and try again.');
      } else if (err instanceof ApiError) {
        setError(err.message || 'Could not send feedback.');
      } else {
        setError('Could not send feedback. Is the API running?');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)]">
      <Header />
      <main className="mx-auto w-full max-w-[822px] flex-1 px-5 pb-40 pt-16 sm:px-0 sm:pt-20">
        <div className="mb-11">
          <div className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
            <MessageSquareHeart className="h-3.5 w-3.5" />
            Feedback
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-[42px] sm:leading-[1.1]">Help us improve QuranPilot</h1>
          <p className="mt-4 max-w-[790px] text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Share bugs, ideas, or anything about reading, hifz, audio, or translations. We read every
            message.
          </p>
        </div>

        {done ? (
          <div className="rounded-2xl border border-brand/25 bg-brand/10 p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brand" />
              <div>
                <p className="font-semibold text-brand">{done}</p>
                <p className="mt-2 text-sm text-brand/80">
                  Your note is saved. You can send another anytime.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setDone(null)}
                    className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-brand-contrast"
                  >
                    Send more feedback
                  </button>
                  <Link
                    href="/"
                    className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold"
                  >
                    Back home
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="space-y-7 rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_18px_45px_-38px_rgba(0,0,0,0.8)] sm:p-9"
          >
            <div>
              <p className="mb-3 text-sm font-semibold">Topic</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={cn(
                      'min-h-[77px] rounded-2xl border px-4 py-3 text-left transition',
                      category === c.id
                        ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                        : 'border-[var(--border)] hover:border-[var(--accent)]/50',
                    )}
                  >
                    <span className="block text-sm font-semibold">{c.label}</span>
                    <span className="block text-xs text-[var(--muted)]">{c.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-semibold">How is QuranPilot overall? (optional)</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(rating === n ? null : n)}
                    className="rounded-lg p-1 transition hover:bg-surface-3"
                    aria-label={`${n} stars`}
                  >
                    <Star
                      className={cn(
                        'h-8 w-8',
                        rating && n <= rating
                          ? 'fill-[var(--accent-gold)] text-[var(--accent-gold)]'
                          : 'text-ink-faint',
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold" htmlFor="fb-name">
                  Name <span className="font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="fb-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3.5 text-sm outline-none focus:border-[var(--accent)]"
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold" htmlFor="fb-email">
                  Email <span className="font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="fb-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3.5 text-sm outline-none focus:border-[var(--accent)]"
                  autoComplete="email"
                  placeholder="If you want a reply"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold" htmlFor="fb-message">
                Your feedback
              </label>
              <textarea
                id="fb-message"
                required
                minLength={10}
                rows={7}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What worked well? What should we fix or add?"
                className="mt-2 w-full resize-y rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3.5 text-sm leading-relaxed outline-none focus:border-[var(--accent)]"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-danger-surface px-3 py-2 text-sm text-rose-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={cn(
                'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 text-sm font-bold text-brand-contrast hover:opacity-90 sm:w-auto',
                submitting && 'opacity-70',
              )}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Send feedback
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
