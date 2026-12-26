import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import BrandLogo from '../components/BrandLogo';

const MAX_PDF_BYTES = 2 * 1024 * 1024;
const TYPES = [
  { value: 'HR', label: 'HR', desc: 'Behavioral & STAR stories' },
  { value: 'Technical', label: 'Technical', desc: 'Architecture & trade-offs' },
  { value: 'Mixed', label: 'Mixed', desc: 'Balanced full loop' },
];
const DIFFICULTIES = ['Entry / Intern', 'Mid-Level', 'Senior'];
const QUESTION_COUNTS = [
  { value: 5, label: '5 questions', hint: '~20 min standard' },
  { value: 8, label: '8 questions', hint: '~32 min full loop' },
];

export default function SetupPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [resumeFile, setResumeFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [jobText, setJobText] = useState('');
  const [type, setType] = useState('Mixed');
  const [difficulty, setDifficulty] = useState('Entry / Intern');
  const [questionCount, setQuestionCount] = useState(5);

  const [micStatus, setMicStatus] = useState('untested'); // untested | testing | ready | unavailable
  const [micLevel, setMicLevel] = useState(0);
  const [micNotice, setMicNotice] = useState('');
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);

  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const stopMicCheck = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopMicCheck();
    };
  }, []);

  function handleSelectedFile(file) {
    setFileError('');
    setSubmitError('');
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setFileError('Only PDF files are accepted.');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setFileError('PDF must be 2 MB or smaller.');
      return;
    }
    setResumeFile(file);
  }

  async function handleTestMic() {
    stopMicCheck();
    setMicNotice('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unavailable');
      setMicNotice('Microphone access is not supported in this browser. You can type your answers.');
      return;
    }

    setMicStatus('testing');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const updateMeter = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) {
            sum += data[i];
          }
          const avg = sum / data.length;
          setMicLevel(Math.min(12, Math.max(1, Math.round((avg / 80) * 12))));
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      } else {
        setMicLevel(6);
      }
      setMicStatus('ready');
    } catch {
      setMicStatus('unavailable');
      setMicLevel(0);
      setMicNotice('Microphone permission was denied or unavailable. You can still type every answer.');
    }
  }

  function handleContinueFromStep1() {
    setSubmitError('');
    if (!resumeFile && !jobText.trim()) {
      setFileError('Upload a PDF resume or paste a job description to continue.');
      return;
    }
    setFileError('');
    setStep(1);
  }

  async function handleBeginInterview() {
    setSubmitError('');
    if (!resumeFile && !jobText.trim()) {
      setStep(0);
      setFileError('Upload a PDF resume or paste a job description before starting.');
      return;
    }

    stopMicCheck();
    setSubmitting(true);

    try {
      let body;
      if (resumeFile) {
        const formData = new FormData();
        formData.append('resume', resumeFile);
        formData.append('jobText', jobText.trim());
        formData.append('type', type);
        formData.append('difficulty', difficulty);
        formData.append('questionCount', String(questionCount));
        body = formData;
      } else {
        body = JSON.stringify({
          jobText: jobText.trim(),
          type,
          difficulty,
          questionCount,
        });
      }

      const data = await apiFetch('/api/interviews', {
        method: 'POST',
        body,
      });

      navigate(`/interview/${data.interview.id}`);
    } catch (err) {
      setSubmitError(err.message || 'Unable to generate questions right now.');
    } finally {
      setSubmitting(false);
    }
  }

  const contextSummary =
    resumeFile && jobText.trim()
      ? 'Resume PDF + Job description'
      : resumeFile
      ? `Resume PDF (${resumeFile.name})`
      : jobText.trim()
      ? 'Job description'
      : 'Not added yet';

  const lengthSummary =
    QUESTION_COUNTS.find((c) => c.value === questionCount)?.label +
    ' (' +
    QUESTION_COUNTS.find((c) => c.value === questionCount)?.hint +
    ')';

  return (
    <div className="min-h-screen flex flex-col bg-navy-ground text-on-surface overflow-x-hidden">
      <header className="sticky top-0 z-40 bg-navy-ground/85 backdrop-blur-md border-b border-outline-variant/40">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin py-gutter-md flex items-center justify-between gap-gutter-md">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-md px-2 py-1"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to dashboard</span>
          </Link>

          <BrandLogo to="/dashboard" size="sm" />
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-gutter-md sm:px-page-margin py-gutter-lg md:py-section-sm flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              Set up your mock interview
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Tailor the AI interviewer to your target role and test your microphone before you
              start.
            </p>
          </div>

          <nav aria-label="Setup steps" className="grid grid-cols-3 gap-gutter-xs sm:gap-gutter-sm">
            {[
              { idx: 0, label: 'Context' },
              { idx: 1, label: 'Format' },
              { idx: 2, label: 'Audio' },
            ].map((item) => {
              const active = step === item.idx;
              return (
                <button
                  key={item.idx}
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => {
                    if (item.idx > 0 && !resumeFile && !jobText.trim()) {
                      setFileError('Upload a PDF resume or paste a job description first.');
                      return;
                    }
                    setStep(item.idx);
                  }}
                  className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-gutter-sm p-2.5 sm:p-gutter-md rounded-md border text-center sm:text-left transition-colors duration-state-change ${
                    active
                      ? 'bg-surface-container-high border-secondary'
                      : 'bg-surface-container/50 border-outline-variant/50 hover:bg-surface-container'
                  }`}
                >
                  <span
                    className={`shrink-0 inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full font-label tabular-nums ${
                      active
                        ? 'bg-gradient-to-br from-primary to-secondary text-surface-dim'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    <span className="font-label text-label-sm">{item.idx + 1}</span>
                  </span>
                  <span
                    className={`font-label text-label-sm sm:text-label-md truncate max-w-full ${
                      active ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {submitError && (
          <div
            role="alert"
            className="p-gutter-md rounded-md bg-error/10 border border-error/40 flex items-start gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-sm text-error">{submitError}</p>
          </div>
        )}

        {/* STEP 1 */}
        {step === 0 && (
          <section className="flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-2xl">
            <header className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-on-surface">
                1. Add your resume or job description
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                PrepPilot uses your background and the role’s requirements to craft realistic
                questions.
              </p>
            </header>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleSelectedFile(e.dataTransfer.files?.[0]);
              }}
              className={`p-gutter-xl rounded-lg border-2 border-dashed bg-surface-dim/60 transition-colors duration-state-change text-center flex flex-col items-center gap-gutter-md ${
                dragActive ? 'border-secondary bg-surface-container-high/40' : 'border-outline-variant/70 hover:border-secondary/60'
              }`}
            >
              <div className="w-12 h-12 rounded-lg bg-primary-container/25 border border-primary/40 flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  upload_file
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-title-md text-on-surface">
                  Drag and drop your resume (PDF only)
                </p>
                <p className="font-body text-body-sm text-outline">
                  Max 2 MB • Personal contact details are stripped before AI generation
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                <label className="cursor-pointer inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-surface-container-high border border-outline-variant/60 text-on-surface font-label text-label-md hover:border-secondary/60 transition-colors duration-state-change">
                  <span>Browse PDF</span>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="sr-only"
                    onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                  />
                </label>
                {resumeFile && (
                  <button
                    type="button"
                    onClick={() => setResumeFile(null)}
                    className="px-gutter-md py-2.5 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface-variant font-label text-label-md hover:text-error"
                  >
                    Remove file
                  </button>
                )}
              </div>
              {resumeFile && (
                <p className="font-label text-label-sm text-secondary break-all">
                  Attached: {resumeFile.name} ({Math.max(1, Math.round(resumeFile.size / 1024))} KB)
                </p>
              )}
              {fileError && (
                <p role="alert" className="font-body text-body-sm text-error">
                  {fileError}
                </p>
              )}
            </div>

            <div className="flex items-center gap-gutter-md">
              <div className="h-px flex-1 bg-outline-variant/40" />
              <span className="font-label text-label-sm text-outline">
                AND / OR PASTE JOB DESCRIPTION
              </span>
              <div className="h-px flex-1 bg-outline-variant/40" />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label htmlFor="jd-input" className="font-label text-label-md text-on-surface">
                  Target job description
                </label>
                <span className="font-mono text-mono-sm text-outline tabular-nums">
                  {jobText.length}/4000
                </span>
              </div>
              <textarea
                id="jd-input"
                rows={4}
                maxLength={4000}
                value={jobText}
                onChange={(e) => {
                  setJobText(e.target.value);
                  setFileError('');
                }}
                placeholder="Paste the job title, responsibilities, or required skills here..."
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-dim/90 border border-outline-variant/70 text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div className="flex items-center justify-end pt-gutter-sm border-t border-outline-variant/40">
              <button
                type="button"
                onClick={handleContinueFromStep1}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change"
              >
                <span>Continue to format</span>
              </button>
            </div>
          </section>
        )}

        {/* STEP 2 */}
        {step === 1 && (
          <section className="flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-2xl">
            <header className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-on-surface">
                2. Configure your interview
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Choose the interview style, difficulty calibration, and session length.
              </p>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">Interview type</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md" role="radiogroup" aria-label="Interview type">
                {TYPES.map((item) => {
                  const selected = type === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setType(item.value)}
                      className={`p-gutter-md rounded-lg border text-left flex flex-col gap-gutter-xs transition-colors duration-state-change ${
                        selected
                          ? 'bg-surface-container-high border-secondary'
                          : 'bg-surface-dim/70 border-outline-variant/60 hover:border-secondary/60'
                      }`}
                    >
                      <span className="font-title text-title-md text-on-surface">{item.label}</span>
                      <span
                        className={`font-body text-body-sm ${
                          selected ? 'text-secondary' : 'text-outline'
                        }`}
                      >
                        {item.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">Difficulty level</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md" role="radiogroup" aria-label="Difficulty level">
                {DIFFICULTIES.map((level) => {
                  const selected = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDifficulty(level)}
                      className={`p-gutter-md rounded-lg border text-left transition-colors duration-state-change ${
                        selected
                          ? 'bg-surface-container-high border-secondary'
                          : 'bg-surface-dim/70 border-outline-variant/60 hover:border-secondary/60'
                      }`}
                    >
                      <span className="font-title text-title-md text-on-surface">{level}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">Number of questions</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md" role="radiogroup" aria-label="Number of questions">
                {QUESTION_COUNTS.map((opt) => {
                  const selected = questionCount === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setQuestionCount(opt.value)}
                      className={`p-gutter-md rounded-lg border text-left transition-colors duration-state-change ${
                        selected
                          ? 'bg-surface-container-high border-secondary'
                          : 'bg-surface-dim/70 border-outline-variant/60 hover:border-secondary/60'
                      }`}
                    >
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {opt.label}
                      </span>
                      <span
                        className={`block font-body text-body-sm tabular-nums ${
                          selected ? 'text-secondary' : 'text-outline'
                        }`}
                      >
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant/40">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="px-gutter-lg py-3 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface font-label text-label-lg hover:bg-surface-container-high transition-colors duration-state-change"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change"
              >
                Continue to audio check
              </button>
            </div>
          </section>
        )}

        {/* STEP 3 */}
        {step === 2 && (
          <section className="flex flex-col gap-gutter-lg p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-2xl">
            <header className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-on-surface">
                3. Microphone test &amp; summary
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Optional: check your microphone before starting. You can also type every answer.
              </p>
            </header>

            <div className="p-gutter-lg rounded-lg bg-surface-dim/70 border border-outline-variant/50 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-secondary" aria-hidden="true">
                    mic
                  </span>
                  <span className="font-title text-title-md text-on-surface">Microphone check</span>
                </div>

                {micStatus === 'ready' && (
                  <span
                    role="status"
                    className="shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-success/15 border border-success/40 text-success font-label text-label-sm"
                  >
                    Mic ready
                  </span>
                )}
                {micStatus === 'unavailable' && (
                  <span
                    role="status"
                    className="shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-warning/15 border border-warning/40 text-warning font-label text-label-sm"
                  >
                    Typing fallback
                  </span>
                )}
                {(micStatus === 'untested' || micStatus === 'testing') && (
                  <span
                    role="status"
                    className="shrink-0 inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant/60 text-on-surface-variant font-label text-label-sm"
                  >
                    {micStatus === 'testing' ? 'Requesting access…' : 'Not tested yet'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="button"
                  onClick={handleTestMic}
                  className="px-gutter-lg py-2.5 rounded-md bg-surface-container-high border border-outline-variant/60 text-on-surface font-label text-label-md hover:border-secondary/60 transition-colors duration-state-change shrink-0"
                >
                  {micStatus === 'ready' ? 'Re-test Microphone' : 'Test Microphone'}
                </button>
                {micStatus === 'ready' && (
                  <button
                    type="button"
                    onClick={() => {
                      stopMicCheck();
                      setMicLevel(0);
                    }}
                    className="px-gutter-md py-2.5 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface-variant font-label text-label-md hover:text-on-surface"
                  >
                    Stop mic check
                  </button>
                )}
              </div>

              {micNotice && (
                <p className="font-body text-body-sm text-warning">{micNotice}</p>
              )}

              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-outline shrink-0">Input level</span>
                <div className="flex-1 grid grid-cols-12 gap-1.5 h-2.5" aria-hidden="true">
                  {Array.from({ length: 12 }).map((_, i) => {
                    const active = i < micLevel;
                    const color = active
                      ? i < 5
                        ? 'bg-success'
                        : 'bg-secondary'
                      : 'bg-surface-container-highest';
                    return <span key={i} className={`rounded-full ${color}`} />;
                  })}
                </div>
              </div>
            </div>

            <div className="p-gutter-lg rounded-lg bg-surface-container/50 border border-outline-variant/50 flex flex-col gap-gutter-md">
              <h3 className="font-title text-title-md text-on-surface">Session summary</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <dt className="font-label text-label-sm text-outline">Context</dt>
                  <dd className="font-body text-body-md text-on-surface break-words">
                    {contextSummary}
                  </dd>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <dt className="font-label text-label-sm text-outline">Interview type</dt>
                  <dd className="font-body text-body-md text-on-surface">{type}</dd>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <dt className="font-label text-label-sm text-outline">Difficulty</dt>
                  <dd className="font-body text-body-md text-on-surface">{difficulty}</dd>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <dt className="font-label text-label-sm text-outline">Length</dt>
                  <dd className="font-body text-body-md text-on-surface tabular-nums">
                    {lengthSummary}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant/40">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStep(1)}
                className="px-gutter-lg py-3 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface font-label text-label-lg hover:bg-surface-container-high disabled:opacity-60 transition-colors duration-state-change"
              >
                Back
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleBeginInterview}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-surface-dim border-t-transparent animate-spin" />
                    <span>Generating questions…</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      play_arrow
                    </span>
                    <span>Begin Interview</span>
                  </>
                )}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
