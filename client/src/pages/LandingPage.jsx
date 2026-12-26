import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function LandingPage() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-navy-ground text-on-surface">
      {/* Subtle ambient gradient glow behind hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[420px] bg-gradient-to-tr from-violet-accent/20 via-cyan-accent/10 to-transparent blur-3xl opacity-60"
      />

      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-navy-ground/80 backdrop-blur-md border-b border-outline-variant/40">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <BrandLogo to="/" />

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xl">
            <a
              href="#features"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              How it works
            </a>
            <a
              href="#preview"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
            >
              Live preview
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-gutter-md">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={logout}
                  className="px-gutter-md py-2 rounded-md font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                >
                  Log out
                </button>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change ease-state-change"
                >
                  <span>Go to dashboard</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-gutter-md py-2 rounded-md font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change ease-state-change"
                >
                  <span>Start free interview</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-outline-variant/40 bg-surface-container-low/95 backdrop-blur-xl px-page-margin py-gutter-lg">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-md">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-1"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-1"
              >
                How it works
              </a>
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg"
                  >
                    <span>Go to dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="text-left font-label text-label-lg text-on-surface-variant hover:text-on-surface py-1"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-1"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg"
                  >
                    <span>Start free interview</span>
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative max-w-7xl mx-auto px-page-margin pt-section-sm md:pt-section-lg pb-section-sm md:pb-section-lg">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-gutter-lg">
            <span
              role="status"
              className="inline-flex items-center gap-gutter-sm px-3.5 py-1.5 rounded-full bg-surface-container/80 border border-outline-variant/60 text-secondary font-label"
            >
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span className="font-label text-label-sm">
                AI Mock Interview Coach for Students &amp; Job Seekers
              </span>
            </span>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Practice interviews. Get hired.
            </h1>

            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-prose">
              Rehearse realistic technical and behavioral interviews tailored to your resume or job
              description, answer by voice or typing, and get scored feedback on every response.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-gutter-md w-full sm:w-auto pt-gutter-xs">
              <Link
                to={user ? '/setup' : '/signup'}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  play_arrow
                </span>
                <span>Start free interview</span>
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md bg-surface-container/70 backdrop-blur-md border border-outline-variant/60 text-on-surface font-label text-label-lg hover:bg-surface-container-high hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-state-change ease-state-change"
              >
                <span>See how it works</span>
              </a>
            </div>
          </div>

          {/* Interview Screen Preview */}
          <div id="preview" className="mt-section-sm md:mt-14 max-w-5xl mx-auto">
            <div className="rounded-xl bg-surface-container-low/85 backdrop-blur-xl border border-outline-variant/60 shadow-2xl overflow-hidden">
              <div className="px-gutter-lg py-gutter-md bg-surface-container/80 border-b border-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <div className="flex items-center gap-gutter-xs" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                    <span className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                  </div>
                  <span className="font-title text-title-md text-on-surface">
                    Software Engineer • Mixed Round
                  </span>
                </div>

                <div className="flex items-center gap-gutter-md">
                  <span
                    role="status"
                    className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant/60 text-secondary font-label"
                  >
                    <span className="w-2 h-2 rounded-full bg-secondary" />
                    <span className="font-label text-label-sm">AI Coach Listening</span>
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    14:22
                  </span>
                </div>
              </div>

              <div className="p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-md">
                    <div className="p-gutter-lg rounded-lg bg-surface-container/70 border border-outline-variant/50 flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-label text-label-sm text-primary">
                          AI Interviewer • Question 3 of 5
                        </span>
                        <span className="font-mono text-mono-sm text-outline tabular-nums">Q3</span>
                      </div>
                      <p className="font-title text-title-lg text-on-surface text-pretty">
                        “Tell me about a time you diagnosed a slow query or bottleneck under a tight
                        release deadline. What trade-offs did you make?”
                      </p>
                    </div>

                    <div className="p-gutter-lg rounded-lg bg-surface-dim/70 border border-outline-variant/40 flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-label text-label-sm text-secondary">
                          Your response (editable transcript)
                        </span>
                        <div className="flex items-end gap-1 h-4" aria-hidden="true">
                          <span className="w-1 h-2 rounded-full bg-primary" />
                          <span className="w-1 h-4 rounded-full bg-secondary" />
                          <span className="w-1 h-3 rounded-full bg-primary" />
                          <span className="w-1 h-4 rounded-full bg-secondary" />
                          <span className="w-1 h-2 rounded-full bg-primary" />
                        </div>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant text-pretty">
                        “During my summer internship, our checkout endpoint spiked to 1.8s p95
                        latency two days before launch. I profiled the ORM queries, found an N+1
                        lookup on user permissions, and added a batched Redis cache...”
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant/40">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-surface-container-high border border-outline-variant/60 text-on-surface">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          mic
                        </span>
                      </span>
                      <span className="font-label text-label-md text-on-surface-variant">
                        Voice or typing mode
                      </span>
                    </div>
                    <Link
                      to={user ? '/setup' : '/signup'}
                      className="font-label text-label-md text-secondary hover:underline"
                    >
                      Try this prompt live →
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 p-gutter-lg rounded-lg bg-surface-container/60 border border-outline-variant/50 flex flex-col justify-between gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <h2 className="font-title text-title-md text-on-surface">Scoring Rubric</h2>
                      <span
                        role="status"
                        className="shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-success/15 border border-success/40 text-success font-label"
                      >
                        <span className="font-label text-label-sm">92 / 100</span>
                      </span>
                    </div>

                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-md text-on-surface-variant">
                            Relevance
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                            28/30
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-dim overflow-hidden">
                          <div className="h-full w-11/12 rounded-full bg-gradient-to-r from-primary to-secondary" />
                        </div>
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-md text-on-surface-variant">
                            Accuracy
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                            27/30
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-dim overflow-hidden">
                          <div className="h-full w-10/12 rounded-full bg-gradient-to-r from-primary to-secondary" />
                        </div>
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-label text-label-md text-on-surface-variant">
                            Clarity &amp; Depth
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                            37/40
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-dim overflow-hidden">
                          <div className="h-full w-11/12 rounded-full bg-gradient-to-r from-primary to-secondary" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-gutter-md rounded-md bg-surface-container-high/70 border border-outline-variant/50 flex items-start gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5"
                      aria-hidden="true"
                    >
                      tips_and_updates
                    </span>
                    <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                      <strong className="text-on-surface font-semibold">Coach tip:</strong> State
                      the exact latency drop (e.g., 1.8s down to 210ms) to anchor your Result.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Feature Cards Section */}
        <section
          id="features"
          className="max-w-7xl mx-auto px-page-margin py-section-sm md:py-section-lg border-t border-outline-variant/30"
        >
          <div className="max-w-2xl mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance mb-gutter-sm">
              Built to sharpen how you think and speak
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
              Every mock session mirrors the pacing and pressure of a real interview, without the
              guesswork.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
              <header className="flex items-center gap-gutter-md">
                <div className="w-11 h-11 rounded-md bg-primary-container/25 border border-primary/40 flex items-center justify-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    description
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">
                    Tailored from your resume
                  </h3>
                  <p className="font-body text-body-sm text-outline">PDF or job description</p>
                </div>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Upload a PDF resume or paste any job posting. PrepPilot generates targeted HR,
                technical, or mixed questions mapped to real skills.
              </p>
            </article>

            <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
              <header className="flex items-center gap-gutter-md">
                <div className="w-11 h-11 rounded-md bg-primary-container/25 border border-primary/40 flex items-center justify-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    analytics
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">
                    Instant rubric scoring
                  </h3>
                  <p className="font-body text-body-sm text-outline">
                    Relevance, accuracy, clarity, depth
                  </p>
                </div>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Get structured feedback, strengths, improvement areas, and sample answers for every
                question so each practice round makes you sharper.
              </p>
            </article>

            <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-xl">
              <header className="flex items-center gap-gutter-md">
                <div className="w-11 h-11 rounded-md bg-primary-container/25 border border-primary/40 flex items-center justify-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    mic
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface">
                    Voice or typing freedom
                  </h3>
                  <p className="font-body text-body-sm text-outline">
                    Editable live transcripts
                  </p>
                </div>
              </header>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Listen to questions read aloud, answer via microphone with live transcription you can
                edit, or switch to typing anytime.
              </p>
            </article>
          </div>
        </section>

        {/* 3-Step "How it works" Section */}
        <section
          id="how-it-works"
          className="max-w-7xl mx-auto px-page-margin py-section-sm md:py-section-lg border-t border-outline-variant/30"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div className="max-w-xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance mb-gutter-sm">
                How it works
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
                Go from blank page to confident answers in three focused steps.
              </p>
            </div>
            <Link
              to={user ? '/setup' : '/signup'}
              className="font-label text-label-lg text-secondary hover:underline shrink-0"
            >
              Start your first session →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/50 backdrop-blur-xl border border-outline-variant/50">
              <div className="flex items-center gap-gutter-md">
                <span
                  role="status"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary text-surface-dim font-label shrink-0 tabular-nums"
                >
                  <span className="font-label text-label-sm">1</span>
                </span>
                <h3 className="font-title text-title-lg text-on-surface">Upload or paste context</h3>
              </div>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Upload a PDF resume or paste a job description, then pick HR, Technical, or Mixed
                mode, difficulty, and 5 or 8 questions.
              </p>
            </article>

            <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/50 backdrop-blur-xl border border-outline-variant/50">
              <div className="flex items-center gap-gutter-md">
                <span
                  role="status"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary text-surface-dim font-label shrink-0 tabular-nums"
                >
                  <span className="font-label text-label-sm">2</span>
                </span>
                <h3 className="font-title text-title-lg text-on-surface">Run the mock interview</h3>
              </div>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Speak naturally or type your response while PrepPilot tracks time, saves each
                answer, and keeps the session moving.
              </p>
            </article>

            <article className="h-full flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-surface-container/50 backdrop-blur-xl border border-outline-variant/50">
              <div className="flex items-center gap-gutter-md">
                <span
                  role="status"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary text-surface-dim font-label shrink-0 tabular-nums"
                >
                  <span className="font-label text-label-sm">3</span>
                </span>
                <h3 className="font-title text-title-lg text-on-surface">Review &amp; drill weak spots</h3>
              </div>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Inspect your rubric breakdown, compare stronger sample answers, and track your
                weakest skills on your dashboard.
              </p>
            </article>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant/40 bg-surface-dim/80">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <BrandLogo to="/" size="sm" />
            <p className="font-body text-body-sm text-outline">
              AI mock interview coach for students and job seekers.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-gutter-lg">
            <a
              href="#features"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              How it works
            </a>
            {user ? (
              <Link
                to="/dashboard"
                className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>

          <p className="font-label text-label-sm text-outline">
            © 2026 PrepPilot. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
