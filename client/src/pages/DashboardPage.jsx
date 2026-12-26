import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import BrandLogo from '../components/BrandLogo';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name) {
  if (!name) return 'PP';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function getScoreBadgeClass(score) {
  if (score >= 80) return 'bg-success/15 border-success/40 text-success';
  if (score >= 60) return 'bg-secondary/15 border-secondary/40 text-secondary';
  return 'bg-warning/15 border-warning/40 text-warning';
}

function ScoreTrendChart({ sessions }) {
  if (sessions.length === 0) {
    return (
      <div className="h-44 rounded-lg bg-surface-dim/50 border border-outline-variant/40 flex flex-col items-center justify-center text-center p-gutter-md gap-gutter-xs">
        <span className="material-symbols-outlined text-[24px] text-outline" aria-hidden="true">
          show_chart
        </span>
        <p className="font-body text-body-sm text-on-surface-variant">
          Complete a mock interview to unlock your score trend chart.
        </p>
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const left = 48;
  const right = 612;
  const top = 24;
  const bottom = 174;
  const spanX = right - left;
  const spanY = bottom - top;

  const points = sessions.map((s, idx) => {
    const x =
      sessions.length === 1
        ? left + spanX / 2
        : left + (idx / (sessions.length - 1)) * spanX;
    const clampedScore = Math.max(0, Math.min(100, s.totalScore ?? 0));
    const y = bottom - (clampedScore / 100) * spanY;
    return { x, y, score: clampedScore, label: `S${idx + 1}` };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${bottom} L ${points[0].x.toFixed(1)} ${bottom} Z`
      : '';

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Score progress across ${sessions.length} completed sessions`}
      >
        <defs>
          <linearGradient id="scoreLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D2BBFF" />
            <stop offset="100%" stopColor="#4CD7F6" />
          </linearGradient>
          <linearGradient id="scoreAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4CD7F6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <g stroke="#334155" strokeOpacity="0.5" strokeDasharray="4 4">
          {[0, 25, 50, 75, 100].map((val) => {
            const y = bottom - (val / 100) * spanY;
            return <line key={val} x1={left} y1={y} x2={right} y2={y} />;
          })}
        </g>

        <g fill="#94A3B8" fontFamily="Inter, sans-serif" fontSize="11">
          {[0, 50, 100].map((val) => {
            const y = bottom - (val / 100) * spanY + 4;
            return (
              <text key={val} x="6" y={y}>
                {val}%
              </text>
            );
          })}
        </g>

        {areaPath && <path d={areaPath} fill="url(#scoreAreaGrad)" />}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="url(#scoreLineGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        <g fill="#0B1020" stroke="#4CD7F6" strokeWidth="2.5">
          {points.map((p, idx) => {
            const isLast = idx === points.length - 1;
            return (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={isLast ? 5.5 : 4.5}
                fill={isLast ? '#4CD7F6' : '#0B1020'}
              />
            );
          })}
        </g>

        <g fill="#94A3B8" fontFamily="Inter, sans-serif" fontSize="11" textAnchor="middle">
          {points.map((p, idx) => (
            <text key={idx} x={p.x} y={bottom + 24}>
              {p.label}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/api/interviews');
      setInterviews(data.interviews || []);
    } catch (err) {
      setError(err.message || 'Failed to load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const stats = useMemo(() => {
    const completed = interviews.filter(
      (iv) => iv.status === 'completed' && typeof iv.totalScore === 'number'
    );
    const totalCount = interviews.length;
    const completedCount = completed.length;

    const avgScore =
      completedCount > 0
        ? Math.round(completed.reduce((sum, iv) => sum + iv.totalScore, 0) / completedCount)
        : null;

    let bestInterview = null;
    for (const iv of completed) {
      if (!bestInterview || iv.totalScore > bestInterview.totalScore) {
        bestInterview = iv;
      }
    }

    const chartSessions = [...completed]
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(-8);

    const delta =
      chartSessions.length >= 2
        ? chartSessions[chartSessions.length - 1].totalScore - chartSessions[0].totalScore
        : null;

    const skillMap = new Map();
    for (const iv of completed) {
      for (const q of iv.questions || []) {
        if (!q.skill || typeof q.score !== 'number') continue;
        const key = q.skill.trim().toLowerCase();
        const existing = skillMap.get(key) || {
          name: q.skill.trim(),
          sum: 0,
          count: 0,
        };
        existing.sum += q.score;
        existing.count += 1;
        skillMap.set(key, existing);
      }
    }

    const weakSkills = Array.from(skillMap.values())
      .map((s) => ({
        name: s.name,
        avg: Math.round(s.sum / s.count),
        count: s.count,
      }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 5);

    return {
      totalCount,
      completedCount,
      avgScore,
      bestInterview,
      chartSessions,
      delta,
      weakSkills,
    };
  }, [interviews]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-navy-ground text-on-surface overflow-x-hidden">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-navy-ground/85 backdrop-blur-md border-b border-outline-variant/40 px-gutter-md py-3 flex items-center justify-between gap-gutter-sm">
        <BrandLogo to="/dashboard" size="sm" />
        <button
          type="button"
          aria-label="Toggle sidebar navigation"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface hover:bg-surface-container-high"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {sidebarOpen ? 'close' : 'menu'}
          </span>
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'flex' : 'hidden'
        } lg:flex lg:w-64 lg:shrink-0 lg:min-h-screen flex-col justify-between bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant/40 p-gutter-lg`}
      >
        <div className="flex flex-col gap-gutter-xl">
          <div className="hidden lg:block px-2">
            <BrandLogo to="/dashboard" />
          </div>

          <nav aria-label="Dashboard navigation" className="flex flex-col gap-gutter-xs">
            <Link
              to="/dashboard"
              onClick={() => setSidebarOpen(false)}
              aria-current="page"
              className="flex items-center gap-gutter-md px-3 py-2.5 rounded-md bg-surface-container-high border border-outline-variant/50 text-on-surface font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                dashboard
              </span>
              <span>Dashboard</span>
            </Link>
            <Link
              to="/setup"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-gutter-md px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container/60 hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_circle
              </span>
              <span>New Interview</span>
            </Link>
            <a
              href="#score-progress"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-gutter-md px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container/60 hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                trending_up
              </span>
              <span>Score Progress</span>
            </a>
            <a
              href="#weak-skills"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-gutter-md px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container/60 hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                psychology
              </span>
              <span>Weak Skills</span>
            </a>
            <a
              href="#recent-interviews"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-gutter-md px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container/60 hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                history
              </span>
              <span>History</span>
            </a>
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <div className="w-9 h-9 rounded-full bg-primary-container/30 border border-primary/40 flex items-center justify-center text-primary font-label text-label-md shrink-0">
              <span>{getInitials(user?.name)}</span>
            </div>
            <div className="min-w-0">
              <p className="font-title text-title-md text-on-surface truncate">{user?.name}</p>
              <p className="font-label text-label-sm text-outline truncate">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-gutter-xs px-3 py-2 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-gutter-md sm:px-page-margin py-gutter-lg md:p-gutter-xl pb-24 lg:pb-gutter-xl max-w-6xl mx-auto w-full flex flex-col gap-gutter-xl">
        {/* Greeting + CTA */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md md:gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {getGreeting()}, {firstName}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Track your interview readiness, drill weak skills, and review saved feedback.
            </p>
          </div>

          <Link
            to="/setup"
            className="w-full md:w-auto min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              play_arrow
            </span>
            <span>New Interview</span>
          </Link>
        </header>

        {loading && (
          <div className="p-gutter-xl rounded-xl bg-surface-container/60 border border-outline-variant/50 flex items-center justify-center gap-gutter-sm text-on-surface-variant">
            <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
            <span className="font-label text-label-md">Loading your interviews…</span>
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="p-gutter-lg rounded-xl bg-error/10 border border-error/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md"
          >
            <div className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-error shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-md text-error">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadInterviews}
              className="px-4 py-2 rounded-md bg-surface-container border border-outline-variant/60 text-on-surface font-label text-label-md hover:border-secondary"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && interviews.length === 0 && (
          <div className="flex flex-col gap-gutter-xl">
            <section
              aria-label="New user summary"
              className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch"
            >
              <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container/40 border border-outline-variant/40">
                <span className="font-label text-label-md text-on-surface-variant">
                  Interviews taken
                </span>
                <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-outline tabular-nums">
                  0
                </span>
              </article>
              <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container/40 border border-outline-variant/40">
                <span className="font-label text-label-md text-on-surface-variant">
                  Average score
                </span>
                <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-outline tabular-nums">
                  —
                </span>
              </article>
              <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container/40 border border-outline-variant/40">
                <span className="font-label text-label-md text-on-surface-variant">
                  Best score
                </span>
                <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-outline tabular-nums">
                  —
                </span>
              </article>
            </section>

            <section className="p-gutter-lg md:p-12 rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 text-center flex flex-col items-center gap-gutter-lg">
              <div className="w-14 h-14 rounded-lg bg-primary-container/25 border border-primary/40 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  rocket_launch
                </span>
              </div>
              <div className="max-w-md flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-on-surface text-balance">
                  Your interview workspace is ready
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Upload a PDF resume or paste a job description to run your first mock interview
                  and unlock your score trend and skill insights.
                </p>
              </div>
              <Link
                to="/setup"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  play_arrow
                </span>
                <span>Start your first interview</span>
              </Link>
            </section>
          </div>
        )}

        {!loading && !error && interviews.length > 0 && (
          <div className="flex flex-col gap-gutter-xl">
            {/* 3 KPI Metric Cards */}
            <section
              aria-label="Interview performance summary"
              className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch"
            >
              <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Interviews taken
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                    forum
                  </span>
                </div>
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                    {stats.totalCount}
                  </span>
                  <span className="font-label text-label-sm text-outline tabular-nums">
                    {stats.completedCount} scored
                  </span>
                </div>
              </article>

              <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Average score
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
                    insights
                  </span>
                </div>
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                    {stats.avgScore !== null ? `${stats.avgScore}%` : '—'}
                  </span>
                  <span className="font-label text-label-sm text-outline">
                    Across completed rounds
                  </span>
                </div>
              </article>

              <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Best score
                  </span>
                  <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                    workspace_premium
                  </span>
                </div>
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
                    {stats.bestInterview ? `${stats.bestInterview.totalScore}%` : '—'}
                  </span>
                  <span className="font-label text-label-sm text-outline truncate">
                    {stats.bestInterview
                      ? `${stats.bestInterview.type} • ${stats.bestInterview.difficulty}`
                      : 'No scored session yet'}
                  </span>
                </div>
              </article>
            </section>

            {/* Score Progress + Weak Skills */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <article
                id="score-progress"
                className="lg:col-span-8 h-full flex flex-col justify-between gap-gutter-lg p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl"
              >
                <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div>
                    <h2 className="font-title text-title-lg text-on-surface">Score progress</h2>
                    <p className="font-body text-body-sm text-outline">
                      {stats.chartSessions.length > 0
                        ? `Last ${stats.chartSessions.length} completed session${
                            stats.chartSessions.length === 1 ? '' : 's'
                          }`
                        : 'No completed sessions yet'}
                    </p>
                  </div>
                  {stats.delta !== null && (
                    <span
                      role="status"
                      className={`shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full border font-label text-label-sm tabular-nums ${
                        stats.delta >= 0
                          ? 'bg-success/15 border-success/40 text-success'
                          : 'bg-warning/15 border-warning/40 text-warning'
                      }`}
                    >
                      {stats.delta >= 0 ? `+${stats.delta}` : stats.delta} pts trend
                    </span>
                  )}
                </header>

                <ScoreTrendChart sessions={stats.chartSessions} />
              </article>

              <article
                id="weak-skills"
                className="lg:col-span-4 h-full flex flex-col justify-between gap-gutter-lg p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl"
              >
                <div className="flex flex-col gap-gutter-md">
                  <header>
                    <h2 className="font-title text-title-lg text-on-surface">
                      Weak skills to drill
                    </h2>
                    <p className="font-body text-body-sm text-outline">
                      Lowest-scoring skills from completed rounds
                    </p>
                  </header>

                  {stats.weakSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-gutter-sm">
                      {stats.weakSkills.map((sk) => (
                        <span
                          key={sk.name}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-label-sm ${
                            sk.avg < 75
                              ? 'bg-warning/15 border-warning/40 text-warning'
                              : 'bg-surface-container-high border-outline-variant/60 text-on-surface-variant'
                          }`}
                        >
                          <span>{sk.name}</span>
                          <span className="font-mono text-[11px] opacity-90 tabular-nums">
                            {sk.avg}%
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Finish and score an interview to identify skills that need practice.
                    </p>
                  )}
                </div>

                <div className="p-gutter-md rounded-md bg-surface-dim/70 border border-outline-variant/40 flex flex-col gap-gutter-sm">
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {stats.weakSkills.length > 0 ? (
                      <>
                        Focus next on{' '}
                        <strong className="text-on-surface font-semibold">
                          {stats.weakSkills[0].name}
                        </strong>{' '}
                        to boost your overall readiness.
                      </>
                    ) : (
                      'Start a tailored mock session from your resume or job description.'
                    )}
                  </p>
                  <Link
                    to="/setup"
                    className="self-start font-label text-label-md text-secondary hover:underline"
                  >
                    Practice a new session →
                  </Link>
                </div>
              </article>
            </section>

            {/* Recent Interviews List */}
            <section id="recent-interviews" className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-lg text-on-surface">Interview history</h2>
                <span className="font-label text-label-sm text-outline tabular-nums">
                  {interviews.length} total
                </span>
              </div>

              <div className="rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 divide-y divide-outline-variant/40 overflow-hidden">
                {interviews.map((iv) => {
                  const dateLabel = new Date(iv.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  const actionTo =
                    iv.status === 'active' ? `/interview/${iv.id}` : `/results/${iv.id}`;
                  const actionLabel =
                    iv.status === 'completed'
                      ? 'Review'
                      : iv.status === 'evaluation_failed'
                      ? 'Retry Evaluation'
                      : 'Resume';

                  return (
                    <div
                      key={iv.id}
                      className="p-gutter-md sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:bg-surface-container-high/50 transition-colors duration-state-change"
                    >
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <p className="font-title text-title-md text-on-surface truncate">
                          {iv.type} • {iv.difficulty}
                        </p>
                        <p className="font-body text-body-sm text-outline tabular-nums">
                          {dateLabel} • {iv.answeredCount}/{iv.questionCount} questions answered
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-gutter-md shrink-0">
                        {iv.status === 'completed' ? (
                          <span
                            className={`shrink-0 inline-flex items-center px-3 py-1 rounded-full border font-label text-label-sm tabular-nums ${getScoreBadgeClass(
                              iv.totalScore ?? 0
                            )}`}
                          >
                            {iv.totalScore ?? 0}% Score
                          </span>
                        ) : iv.status === 'evaluation_failed' ? (
                          <span className="shrink-0 inline-flex items-center px-3 py-1 rounded-full bg-error/15 border border-error/40 text-error font-label text-label-sm">
                            Evaluation Failed
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center px-3 py-1 rounded-full bg-secondary/15 border border-secondary/40 text-secondary font-label text-label-sm">
                            In Progress
                          </span>
                        )}

                        <Link
                          to={actionTo}
                          className="font-label text-label-md text-secondary hover:underline"
                        >
                          {actionLabel} →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-navy-ground/95 backdrop-blur-xl border-t border-outline-variant/50 px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          <Link
            to="/dashboard"
            aria-current="page"
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-md text-secondary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              dashboard
            </span>
            <span className="font-label text-label-sm">Home</span>
          </Link>
          <Link
            to="/setup"
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-md text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_circle
            </span>
            <span className="font-label text-label-sm">New</span>
          </Link>
          <a
            href="#recent-interviews"
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-md text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              history
            </span>
            <span className="font-label text-label-sm">History</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-md text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              logout
            </span>
            <span className="font-label text-label-sm">Log out</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
