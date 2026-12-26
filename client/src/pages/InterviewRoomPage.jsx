import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function InterviewRoomPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [interimText, setInterimText] = useState('');
  const [inputMode, setInputMode] = useState('voice'); // voice | type
  const [voiceNotice, setVoiceNotice] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [saving, setSaving] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [actionError, setActionError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  const recognitionRef = useRef(null);
  const draftRef = useRef('');
  const isListeningRef = useRef(false);

  useEffect(() => {
    draftRef.current = draftAnswer;
  }, [draftAnswer]);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  // Check speech recognition availability on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setInputMode('type');
      setVoiceNotice('Speech recognition is unsupported in this browser. Switched to typing mode.');
    }
  }, []);

  // Load interview
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');

    apiFetch(`/api/interviews/${id}`)
      .then((data) => {
        if (cancelled) return;
        const iv = data.interview;
        if (iv.status === 'completed') {
          navigate(`/results/${iv.id}`, { replace: true });
          return;
        }
        setInterview(iv);
        const firstUnanswered = iv.questions.findIndex(
          (q) => !q.skipped && (!q.answer || q.answer.trim().length === 0)
        );
        const startIdx = firstUnanswered >= 0 ? firstUnanswered : Math.max(0, iv.questions.length - 1);
        setCurrentIndex(startIdx);
        setDraftAnswer(iv.questions[startIdx]?.answer || '');
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message || 'Failed to load interview.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  // Session timer
  useEffect(() => {
    if (!interview || evaluating) return undefined;
    const timerId = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [interview, evaluating]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimText('');
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancel errors
      }
    }
    setIsSpeaking(false);
  }, []);

  const speakQuestion = useCallback(
    (text) => {
      if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    []
  );

  // Stop audio & recognition on unmount
  useEffect(() => {
    return () => {
      stopRecognition();
      stopSpeech();
    };
  }, [stopRecognition, stopSpeech]);

  const startRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setInputMode('type');
      setVoiceNotice('Speech recognition is unsupported in this browser. Switched to typing mode.');
      return;
    }

    stopSpeech();
    setActionError('');

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }

        if (finalChunk.trim()) {
          const base = draftRef.current.trim();
          const next = base ? `${base} ${finalChunk.trim()}` : finalChunk.trim();
          draftRef.current = next;
          setDraftAnswer(next);
        }
        setInterimText(interimChunk.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'audio-capture') {
          stopRecognition();
          setInputMode('type');
          setVoiceNotice('Microphone access denied or unavailable. Switched to typing mode.');
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setVoiceNotice(`Voice input issue (${event.error}). You can edit or type below.`);
        }
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          try {
            recognition.start();
          } catch {
            setIsListening(false);
          }
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setInputMode('type');
      setVoiceNotice('Could not start voice input. Switched to typing mode.');
    }
  }, [stopRecognition, stopSpeech]);

  function handleToggleMic() {
    if (isListening) {
      stopRecognition();
    } else {
      startRecognition();
    }
  }

  function handleSwitchMode(mode) {
    if (mode === inputMode) return;
    if (mode === 'type') {
      stopRecognition();
      setInputMode('type');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceNotice('Speech recognition is unsupported in this browser. Switched to typing mode.');
      setInputMode('type');
      return;
    }
    setInputMode('voice');
  }

  function selectQuestion(idx) {
    if (!interview || idx < 0 || idx >= interview.questions.length) return;
    stopRecognition();
    stopSpeech();
    setCurrentIndex(idx);
    setDraftAnswer(interview.questions[idx]?.answer || '');
    setActionError('');
    setSavedNotice('');
  }

  async function saveQuestionAnswer(index, { skipped, answer }) {
    const data = await apiFetch(`/api/interviews/${id}/answers/${index}`, {
      method: 'PATCH',
      body: JSON.stringify({ skipped, answer }),
    });
    setInterview(data.interview);
    return data.interview;
  }

  async function finishAndEvaluate() {
    stopRecognition();
    stopSpeech();
    setEvaluating(true);
    setActionError('');
    try {
      const data = await apiFetch(`/api/interviews/${id}/finish`, {
        method: 'POST',
      });
      navigate(`/results/${data.interview.id}`);
    } catch (err) {
      setEvaluating(false);
      navigate(`/results/${id}`, {
        state: {
          evalError: err.message || 'Evaluation failed. Your answers are saved.',
        },
      });
    }
  }

  async function handleSubmitAnswer() {
    if (!interview) return;
    const combined = interimText
      ? `${draftAnswer.trim()} ${interimText.trim()}`.trim()
      : draftAnswer.trim();

    if (!combined) {
      setActionError('Please record or type an answer, or click Skip to move on.');
      return;
    }

    stopRecognition();
    stopSpeech();
    setSaving(true);
    setActionError('');
    setSavedNotice('');

    try {
      const updated = await saveQuestionAnswer(currentIndex, {
        skipped: false,
        answer: combined,
      });

      const isLast = currentIndex >= updated.questions.length - 1;
      if (isLast) {
        setSaving(false);
        await finishAndEvaluate();
      } else {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        setDraftAnswer(updated.questions[nextIdx]?.answer || '');
        setSavedNotice('Answer saved');
      }
    } catch (err) {
      setActionError(err.message || 'Failed to save your answer.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSkipQuestion() {
    if (!interview) return;
    stopRecognition();
    stopSpeech();
    setSaving(true);
    setActionError('');
    setSavedNotice('');

    try {
      const updated = await saveQuestionAnswer(currentIndex, {
        skipped: true,
        answer: '',
      });

      const isLast = currentIndex >= updated.questions.length - 1;
      if (isLast) {
        setSaving(false);
        await finishAndEvaluate();
      } else {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        setDraftAnswer(updated.questions[nextIdx]?.answer || '');
        setSavedNotice('Question skipped');
      }
    } catch (err) {
      setActionError(err.message || 'Failed to skip question.');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmEnd() {
    if (!interview) return;
    setShowEndConfirm(false);
    const trimmed = draftAnswer.trim();
    if (trimmed && !interview.questions[currentIndex]?.skipped) {
      try {
        await saveQuestionAnswer(currentIndex, { skipped: false, answer: trimmed });
      } catch {
        // Proceed to evaluation even if draft save fails
      }
    }
    await finishAndEvaluate();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-ground flex items-center justify-center p-gutter-lg">
        <div className="flex items-center gap-gutter-sm text-on-surface-variant font-label text-label-lg">
          <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
          <span>Loading interview room…</span>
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
            Unable to open interview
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

  const totalQuestions = interview.questions.length;
  const currentQuestion = interview.questions[currentIndex];
  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  const statusLabel = evaluating
    ? 'Evaluating — Scoring your interview'
    : isListening
    ? 'Listening — Recording your answer'
    : isSpeaking
    ? 'Speaking — Reading question aloud'
    : 'Ready — Record or type your answer';

  const statusDotClass = evaluating
    ? 'bg-primary'
    : isListening || isSpeaking
    ? 'bg-secondary'
    : 'bg-outline';

  return (
    <div className="min-h-screen flex flex-col bg-navy-ground text-on-surface overflow-x-hidden">
      {/* Distraction-Free Top Bar */}
      <header className="sticky top-0 z-40 bg-navy-ground/90 backdrop-blur-md border-b border-outline-variant/40">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin py-3 flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-md min-w-0">
              <span className="font-label text-label-md text-on-surface tabular-nums shrink-0">
                Question {currentIndex + 1} of {totalQuestions}
              </span>
              <div
                className="hidden sm:block w-36 md:w-44 h-2 rounded-full bg-surface-container-high overflow-hidden"
                role="progressbar"
                aria-valuenow={currentIndex + 1}
                aria-valuemin={1}
                aria-valuemax={totalQuestions}
                aria-label="Interview progress"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
              <div className="inline-flex items-center gap-gutter-xs px-2.5 sm:px-3 py-1.5 rounded-md bg-surface-container border border-outline-variant/50">
                <span className="material-symbols-outlined text-[16px] text-secondary" aria-hidden="true">
                  timer
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {formatTimer(elapsedSeconds)}
                </span>
              </div>

              <button
                type="button"
                disabled={evaluating || saving}
                onClick={() => setShowEndConfirm(true)}
                className="px-3 sm:px-3.5 py-1.5 rounded-md bg-surface-container/70 border border-error/50 text-error font-label text-label-sm sm:text-label-md hover:bg-error/10 disabled:opacity-50 transition-colors duration-state-change shrink-0"
              >
                <span className="sm:hidden">End</span>
                <span className="hidden sm:inline">End Interview</span>
              </button>
            </div>
          </div>

          <div
            className="sm:hidden w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden"
            role="progressbar"
            aria-valuenow={currentIndex + 1}
            aria-valuemin={1}
            aria-valuemax={totalQuestions}
            aria-label="Interview progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-gutter-md sm:px-page-margin py-gutter-lg sm:py-gutter-xl flex flex-col justify-between gap-gutter-lg">
        {/* End Interview Confirmation */}
        {showEndConfirm && (
          <div
            role="dialog"
            aria-label="End interview confirmation"
            className="p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container-high border border-error/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-xs">
              <p className="font-title text-title-md text-on-surface">
                Finish and score this interview now?
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Unanswered questions will count as 0. You can also exit to dashboard without scoring.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => setShowEndConfirm(false)}
                className="px-3.5 py-2 rounded-md bg-surface-container border border-outline-variant/60 text-on-surface font-label text-label-md"
              >
                Resume
              </button>
              <Link
                to="/dashboard"
                className="px-3.5 py-2 rounded-md bg-surface-container border border-outline-variant/60 text-on-surface-variant hover:text-on-surface font-label text-label-md"
              >
                Save &amp; Exit
              </Link>
              <button
                type="button"
                onClick={handleConfirmEnd}
                className="px-4 py-2 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-md"
              >
                Finish &amp; Score
              </button>
            </div>
          </div>
        )}

        {/* AI Orb + Question */}
        <section className="flex flex-col items-center text-center gap-gutter-md sm:gap-gutter-lg">
          <div className="flex flex-col items-center gap-gutter-md">
            <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28">
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-full bg-gradient-to-tr from-violet-accent/40 to-cyan-accent/40 blur-xl ${
                  isListening || evaluating || isSpeaking ? 'animate-pulse' : ''
                }`}
              />
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-violet-accent via-primary to-cyan-accent shadow-2xl border border-primary/40" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              <span
                role="status"
                className="shrink-0 inline-flex items-center gap-gutter-xs px-3.5 py-1 rounded-full bg-surface-container-high border border-outline-variant/60 text-secondary font-label"
              >
                <span className={`w-2 h-2 rounded-full ${statusDotClass}`} />
                <span className="font-label text-label-sm">{statusLabel}</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-surface-container border border-outline-variant/50 font-label text-label-sm text-primary">
                {currentQuestion.skill}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-gutter-md max-w-2xl">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              {currentQuestion.text}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              <button
                type="button"
                onClick={() =>
                  isSpeaking ? stopSpeech() : speakQuestion(currentQuestion.text)
                }
                className="min-h-[44px] inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-surface-container/70 border border-outline-variant/60 text-on-surface-variant hover:text-on-surface hover:border-secondary/60 font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary" aria-hidden="true">
                  {isSpeaking ? 'stop_circle' : 'volume_up'}
                </span>
                <span>{isSpeaking ? 'Stop audio' : 'Play question audio'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Evaluating Banner */}
        {evaluating && (
          <section
            role="status"
            className="p-gutter-lg rounded-xl bg-surface-container/70 backdrop-blur-xl border border-secondary/50 flex flex-col sm:flex-row items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-primary-container/25 border border-primary/40 flex items-center justify-center text-secondary shrink-0">
                <span className="w-5 h-5 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-title-md text-on-surface">
                  Evaluating your interview…
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Scoring relevance, accuracy, clarity, and depth across all answers.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Question Stepper Pills (survives refresh & lets user see saved state) */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {interview.questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = q.answer && q.answer.trim().length > 0;
            return (
              <button
                key={idx}
                type="button"
                disabled={evaluating || saving}
                onClick={() => selectQuestion(idx)}
                aria-label={`Question ${idx + 1}`}
                className={`h-8 min-w-[32px] px-2.5 rounded-full font-mono text-mono-sm border transition-colors ${
                  isCurrent
                    ? 'bg-gradient-to-r from-primary to-secondary text-surface-dim border-transparent font-semibold'
                    : q.skipped
                    ? 'bg-warning/10 border-warning/40 text-warning'
                    : isAnswered
                    ? 'bg-success/15 border-success/40 text-success'
                    : 'bg-surface-container border-outline-variant/50 text-on-surface-variant hover:border-secondary/60'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Response Card */}
        <section className="p-gutter-md sm:p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 shadow-2xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface-variant">Your answer</span>
              {savedNotice && (
                <span className="font-label text-label-sm text-success">{savedNotice}</span>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Response input mode"
              className="inline-flex items-center p-1 rounded-md bg-surface-dim border border-outline-variant/60"
            >
              <button
                role="tab"
                aria-selected={inputMode === 'voice'}
                type="button"
                onClick={() => handleSwitchMode('voice')}
                className={`inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                  inputMode === 'voice'
                    ? 'bg-surface-container-high text-on-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  mic
                </span>
                <span>Voice</span>
              </button>
              <button
                role="tab"
                aria-selected={inputMode === 'type'}
                type="button"
                onClick={() => handleSwitchMode('type')}
                className={`inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                  inputMode === 'type'
                    ? 'bg-surface-container-high text-on-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  keyboard
                </span>
                <span>Type</span>
              </button>
            </div>
          </div>

          {voiceNotice && (
            <div
              role="status"
              className="p-gutter-md rounded-md bg-warning/10 border border-warning/40 flex items-start gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-[18px] text-warning shrink-0 mt-0.5" aria-hidden="true">
                info
              </span>
              <p className="font-body text-body-sm text-warning">{voiceNotice}</p>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="p-gutter-md rounded-md bg-error/10 border border-error/40 flex items-start gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-sm text-error">{actionError}</p>
            </div>
          )}

          {inputMode === 'voice' ? (
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col sm:flex-row items-center gap-gutter-md sm:gap-gutter-lg p-gutter-md rounded-lg bg-surface-dim/70 border border-outline-variant/40">
                <button
                  type="button"
                  disabled={evaluating || saving}
                  onClick={handleToggleMic}
                  aria-label={isListening ? 'Pause microphone recording' : 'Start microphone recording'}
                  aria-pressed={isListening}
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg shrink-0 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                    isListening
                      ? 'bg-gradient-to-r from-primary to-secondary text-surface-dim shadow-violet-accent/25'
                      : 'bg-surface-container-high border border-outline-variant/60 text-on-surface hover:border-secondary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    {isListening ? 'mic' : 'mic_off'}
                  </span>
                </button>

                <div className="flex-1 w-full flex flex-col gap-gutter-xs text-center sm:text-left">
                  <span className="font-label text-label-sm text-secondary">
                    {isListening
                      ? 'Listening live • Tap mic to pause'
                      : 'Microphone paused • Tap mic to start'}
                  </span>
                  {interimText && (
                    <p className="font-body text-body-sm text-outline italic truncate">
                      {interimText}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="voice-transcript" className="font-label text-label-sm text-outline">
                  Editable live transcript
                </label>
                <textarea
                  id="voice-transcript"
                  rows={4}
                  disabled={evaluating || saving}
                  value={draftAnswer}
                  onChange={(e) => {
                    setDraftAnswer(e.target.value);
                    setActionError('');
                  }}
                  placeholder="Speak using the microphone above, or edit your transcript directly here..."
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface-dim/90 border border-outline-variant/70 text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none focus:border-secondary focus-visible:ring-2 focus-visible:ring-secondary"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="typed-answer" className="font-label text-label-sm text-outline">
                Write your response
              </label>
              <textarea
                id="typed-answer"
                rows={6}
                disabled={evaluating || saving}
                value={draftAnswer}
                onChange={(e) => {
                  setDraftAnswer(e.target.value);
                  setActionError('');
                }}
                placeholder="Structure your answer clearly (e.g., Situation, Task, Action, Result)..."
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-dim/90 border border-outline-variant/70 text-on-surface placeholder:text-outline font-body text-body-md focus:outline-none focus:border-secondary focus-visible:ring-2 focus-visible:ring-secondary"
              />
            </div>
          )}

          <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-gutter-sm sm:gap-gutter-md pt-gutter-sm border-t border-outline-variant/40">
            <button
              type="button"
              disabled={evaluating || saving}
              onClick={handleSkipQuestion}
              className="min-h-[48px] px-gutter-lg py-2.5 rounded-md bg-surface-container/70 border border-outline-variant/60 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high disabled:opacity-50 font-label text-label-lg transition-colors duration-state-change"
            >
              Skip
            </button>

            <button
              type="button"
              disabled={evaluating || saving}
              onClick={handleSubmitAnswer}
              className="min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg shadow-lg shadow-violet-accent/20 hover:opacity-95 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-state-change"
            >
              {saving ? (
                <span>Saving…</span>
              ) : currentIndex >= totalQuestions - 1 ? (
                <span>Submit &amp; Finish</span>
              ) : (
                <span>Submit</span>
              )}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
