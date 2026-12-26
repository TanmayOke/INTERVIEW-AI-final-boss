import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';

function getReadinessBadge(score) {
  if (score >= 80) {
    return {
      label: 'Strong Readiness',
      classes: 'bg-success/15 border-success/40 text-success',
    };
  }
  if (score >= 60) {
    return {
      label: 'Solid Progress',
      classes: 'bg-secondary/15 border-secondary/40 text-secondary',
    };
  }
  return {
    label: 'Needs Practice',
    classes: 'bg-warning/15 border-warning/40 text-warning',
  };
}

function getScoreBadgeClasses(score, skipped) {
  if (skipped) return 'bg-warning/15 border-warning/40 text-warning';
  if (score >= 80) return 'bg-success/15 border-success/40 text-success';
  if (score >= 60) return 'bg-secondary/15 border-secondary/40 text-secondary';
  return 'bg-error/15 border-error/40 text-error';
}

export default function ResultsPage() {
  const { id } = useParams();
  const location = useLocation();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [evalError, setEvalError] = useState(location.state?.evalError || '');
  const [retrying, setRetrying] = useState(false);
  const [expandedMap, setExpandedMap] = useState({ 0: true });

  const loadInterview = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await apiFetch(`/api/interviews/${id}`);
      setInterview(data.interview);
    } catch (err) {
      setLoadError(err.message || 'Failed to load interview results.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadInterview();
  }, [loadInterview]);

  async function handleRetryEvaluation() {
    setRetrying(true);
    setEvalError('');
    try {
      const data = await apiFetch(`/api/interviews/${id}/finish`, {
        method: 'POST',
      });
      setInterview(data.interview);
    } catch (err) {
      setEvalError(err.message || 'Evaluation failed. Your answers are saved.');
    } finally {
      setRetrying(false);
    }
  }

  function toggleQuestion(index) {
    setExpandedMap((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-ground flex items-center justify-center p-gutter-lg">
        <div className="flex items-center gap-gutter-sm text-on-surface-variant font-label text-label-lg">
          <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
          <span>Loading interview report…</span>
        </div>
      </div>
    );
  }

  if (loadError || !interview) {
    return (
      <div className="min-h-screen bg-navy-ground flex items-center justify-center p-gutter-lg">
        <div className="max-w-md w-full p-gutter-xl rounded-xl bg-surface-container/60 border border-outline-variant/50 flex flex-col gap-gutter-md text-center">
          <span className="material-symbols-outlined text-[32px] text-error mx-auto" aria-hidden="true">
            error
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">
            Unable to load results
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {loadError || 'Interview not found.'}
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isCompleted = interview.status === 'completed';
  const totalScore = interview.totalScore ?? 0;
  const circumference = 2 * Math.PI * 66;
  const dashOffset = circumference - (Math.max(0, Math.min(100, totalScore)) / 100) * circumference;
  const readiness = getReadinessBadge(totalScore);

  const rubricItems = [
    { label: 'Relevance', score: interview.rubric?.relevance ?? 0, max: 30 },
    { label: 'Technical accuracy', score: interview.rubric?.accuracy ?? 0, max: 30 },
    { label: 'Clarity', score: interview.rubric?.clarity ?? 0, max: 20 },
    { label: 'Depth', score: interview.rubric?.depth ?? 0, max: 20 },
  ];

  const dateLabel = new Date(interview.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col bg-navy-ground text-on-surface overflow-x-hidden">
      <header className="sticky top-0 z-40 bg-navy-ground/85 backdrop-blur-md border-b border-outline-variant/40">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-md px-2 py-1"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to dashboard</span>
          </Link>

          <div className="flex items-center gap-gutter-sm">
            {!isCompleted && (
              <Link
                to={`/interview/${interview.id}`}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface font-label text-label-md hover:bg-surface-container-high transition-colors"
              >
                <span>Resume room</span>
              </Link>
            )}
            <Link
              to="/setup"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-md shadow-lg shadow-violet-accent/20 hover:opacity-95 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                replay
              </span>
              <span>New interview</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-gutter-md sm:px-page-margin py-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Interview Results Report
              </h1>
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                {interview.type} • {interview.difficulty} • {dateLabel} •{' '}
                {interview.questions.length} questions
              </p>
            </div>
            {isCompleted ? (
              <span
                role="status"
                className={`shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full border font-label text-label-sm ${readiness.classes}`}
              >
                {readiness.label}
              </span>
            ) : (
              <span
                role="status"
                className="shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-warning/15 border border-warning/40 text-warning font-label text-label-sm"
              >
                Evaluation pending
              </span>
            )}
          </div>
        </div>

        {/* Evaluation Failed / Retry Banner */}
        {!isCompleted && (
          <section
            role="alert"
            className="p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/70 backdrop-blur-xl border border-warning/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg"
          >
            <div className="flex items-start gap-gutter-md">
              <span className="material-symbols-outlined text-[24px] text-warning shrink-0 mt-0.5" aria-hidden="true">
                warning
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md text-on-surface">
                  {evalError || 'Your answers are saved, and this session has not been scored yet.'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Retry evaluation now to generate your rubric score, strengths, and per-question feedback.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={retrying}
              onClick={handleRetryEvaluation}
              className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-md shadow-lg shadow-violet-accent/20 hover:opacity-95 disabled:opacity-60"
            >
              {retrying ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-surface-dim border-t-transparent animate-spin" />
                  <span>Evaluating…</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    refresh
                  </span>
                  <span>Retry Evaluation</span>
                </>
              )}
            </button>
          </section>
        )}

        {/* Score Overview */}
        {isCompleted && (
          <>
            <section
              aria-label="Score overview"
              className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
            >
              <article className="lg:col-span-5 h-full flex flex-col items-center justify-center text-center gap-gutter-md p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
                <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center">
                  <svg
                    viewBox="0 0 160 160"
                    className="w-full h-full -rotate-90"
                    role="img"
                    aria-label={`Overall score ${totalScore} out of 100`}
                  >
                    <defs>
                      <linearGradient id="scoreRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#D2BBFF" />
                        <stop offset="100%" stopColor="#4CD7F6" />
                      </linearGradient>
                    </defs>
                    <circle cx="80" cy="80" r="66" fill="none" stroke="#1E2642" strokeWidth="12" />
                    <circle
                      cx="80"
                      cy="80"
                      r="66"
                      fill="none"
                      stroke="url(#scoreRingGrad)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-display-lg-mobile md:text-display-lg text-on-surface tabular-nums">
                      {totalScore}
                    </span>
                    <span className="font-label text-label-sm text-outline tabular-nums">
                      out of 100
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-title text-title-lg text-on-surface">Overall Score</h2>
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    Average across all {interview.questions.length} questions (skipped = 0).
                  </p>
                </div>
              </article>

              <article className="lg:col-span-7 h-full flex flex-col justify-between gap-gutter-lg p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
                <header>
                  <h2 className="font-title text-title-lg text-on-surface">Rubric breakdown</h2>
                  <p className="font-body text-body-sm text-outline">
                    Server-computed averages across all {interview.questions.length} questions
                  </p>
                </header>

                <div className="flex flex-col gap-gutter-lg">
                  {rubricItems.map((item) => {
                    const pct = Math.round((item.score / item.max) * 100);
                    return (
                      <div key={item.label} className="flex flex-col gap-gutter-xs">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-md text-on-surface">
                            {item.label}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                            {item.score}/{item.max} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-dim overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            </section>

            {/* Strengths & Improvements */}
            <section
              aria-label="Coaching summary"
              className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch"
            >
              <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50">
                <header className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">
                    check_circle
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface">Strengths</h2>
                </header>
                {interview.strengths?.length > 0 ? (
                  <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-variant">
                    {interview.strengths.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-gutter-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-success mt-2.5 shrink-0" />
                        <span className="text-pretty">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-body text-body-sm text-outline">
                    Answer more questions in your next session to highlight strengths.
                  </p>
                )}
              </article>

              <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50">
                <header className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">
                    bolt
                  </span>
                  <h2 className="font-title text-title-lg text-on-surface">Areas to improve</h2>
                </header>
                {interview.improvements?.length > 0 ? (
                  <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-variant">
                    {interview.improvements.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-gutter-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning mt-2.5 shrink-0" />
                        <span className="text-pretty">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-body text-body-sm text-outline">
                    No specific improvement notes recorded.
                  </p>
                )}
              </article>
            </section>
          </>
        )}

        {/* Question-by-question breakdown */}
        <section aria-label="Question breakdown" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-lg text-on-surface">
              Question-by-question breakdown
            </h2>
            <span className="font-label text-label-sm text-outline">
              Click any question to expand
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {interview.questions.map((q, idx) => {
              const expanded = Boolean(expandedMap[idx]);
              const scoreDisplay = q.skipped
                ? 'Skipped • 0'
                : isCompleted
                ? `${q.score ?? 0} / 100`
                : q.answer?.trim()
                ? 'Saved'
                : 'Unanswered';

              return (
                <article
                  key={idx}
                  className="rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => toggleQuestion(idx)}
                    className="w-full p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md text-left hover:bg-surface-container-high/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-state-change"
                  >
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <span className="font-label text-label-sm text-secondary tabular-nums">
                        Question {idx + 1} • {q.skill}
                      </span>
                      <h3 className="font-title text-title-md text-on-surface text-pretty">
                        {q.text}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-gutter-sm sm:gap-gutter-md shrink-0">
                      <span
                        className={`shrink-0 inline-flex items-center px-3 py-1 rounded-full border font-label text-label-sm tabular-nums ${getScoreBadgeClasses(
                          q.score ?? 0,
                          q.skipped
                        )}`}
                      >
                        {scoreDisplay}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[20px] text-outline transition-transform duration-state-change ${
                          expanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </div>
                  </button>

                  {expanded && (
                    <div className="px-gutter-md sm:px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-outline-variant/40 flex flex-col gap-gutter-md">
                      <div className="p-gutter-md rounded-lg bg-surface-dim/70 border border-outline-variant/40 flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm text-outline">Your answer</span>
                        <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                          {q.skipped
                            ? 'You skipped this question.'
                            : q.answer?.trim() || 'No answer saved.'}
                        </p>
                      </div>

                      {isCompleted && (
                        <>
                          <div className="p-gutter-md rounded-lg bg-surface-container-high/60 border border-outline-variant/40 flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-sm text-secondary">
                              AI Coach feedback
                            </span>
                            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                              {q.feedback || 'No feedback provided.'}
                            </p>
                          </div>

                          {q.sampleAnswer && (
                            <div className="p-gutter-md rounded-lg bg-primary-container/15 border border-primary/30 flex flex-col gap-gutter-xs">
                              <span className="font-label text-label-sm text-primary">
                                Better sample answer
                              </span>
                              <p className="font-body text-body-sm text-on-surface text-pretty">
                                {q.sampleAnswer}
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
