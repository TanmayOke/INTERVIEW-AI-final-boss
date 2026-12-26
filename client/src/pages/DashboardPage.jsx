import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppNavbar from '../components/AppNavbar';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-navy-ground text-on-surface">
      <AppNavbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-gutter-xl">
        <div className="p-gutter-lg md:p-gutter-xl rounded-xl bg-surface-container/60 backdrop-blur-xl border border-outline-variant/50 flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-md text-on-surface">
            Welcome, {user?.name}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Your dashboard stats, score chart, and interview history will be built in upcoming phases.
          </p>
          <div>
            <Link
              to="/setup"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-primary to-secondary text-surface-dim font-label text-label-lg"
            >
              <span>Start mock interview</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
