import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import AppNavbar from '../components/AppNavbar';

export default function InterviewRoomPage() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch(`/api/interviews/${id}`)
      .then((data) => setInterview(data.interview))
      .catch((err) => setError(err.message || 'Failed to load interview.'));
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-navy-ground text-on-surface">
      <AppNavbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-page-margin py-gutter-xl">
        {error && (
          <div className="p-gutter-md rounded-md bg-error/10 border border-error/40 text-error">
            {error}
          </div>
        )}
        {interview && (
          <div className="p-gutter-lg rounded-xl bg-surface-container/60 border border-outline-variant/50 flex flex-col gap-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">
              {interview.type} Interview ({interview.questions.length} questions)
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Questions generated and saved. Interview room UI coming in Phase 3.
            </p>
            <Link to="/dashboard" className="font-label text-label-md text-secondary hover:underline">
              ← Back to dashboard
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
