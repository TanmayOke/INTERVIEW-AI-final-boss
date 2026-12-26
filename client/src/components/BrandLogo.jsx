import { Link } from 'react-router-dom';

export default function BrandLogo({ to = '/', size = 'md' }) {
  const boxSize = size === 'sm' ? 'w-7 h-7 rounded-sm' : 'w-9 h-9 rounded-md';
  const iconSize = size === 'sm' ? 'text-[16px]' : 'text-[20px]';
  const textSize = size === 'sm' ? 'text-title-md' : 'text-title-lg';

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-md shrink-0"
    >
      <span
        className={`${boxSize} bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-surface-dim shadow-md`}
      >
        <span className={`material-symbols-outlined ${iconSize}`} aria-hidden="true">
          flight_takeoff
        </span>
      </span>
      <span className={`font-headline ${textSize} text-on-surface`}>PrepPilot</span>
    </Link>
  );
}
