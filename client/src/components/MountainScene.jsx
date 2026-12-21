import { useId } from 'react';

// Original vector illustration used when no licensed photograph has been uploaded yet.
// It is decorative artwork, not a photo of the business, its vehicles or a real place.
export default function MountainScene({ variant = 'valley', className = '' }) {
  const id = useId().replace(/:/g, '');
  const showTemple = variant === 'temple';
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe6cf" />
          <stop offset="1" stopColor="#f8f3e6" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#sky${id})`} />
      <circle cx={variant === 'road' ? 620 : 560} cy="130" r="46" fill="#d1b074" opacity=".85" />
      <path d="M0 330 130 210l70 70 90-110 110 130 90-90 120 120 80-70 110 100v110H0z" fill="#b9c9bd" />
      <path d="M0 360 90 270l80 60 110-120 120 140 80-70 130 110 80-60 110 90v80H0z" fill="#7da08a" />
      <path d="M0 400 120 320l90 50 100-80 140 110 110-70 120 80 120-60v150H0z" fill="#386d52" />
      {showTemple && (
        <g fill="#183d2e">
          <rect x="360" y="318" width="52" height="44" />
          <path d="M352 318h68l-34-40z" />
          <rect x="383" y="262" width="6" height="18" />
          <circle cx="386" cy="258" r="4" fill="#b8924a" />
        </g>
      )}
      <path d="M0 440 160 385l120 30 140-40 140 35 120-30 120 25v155H0z" fill="#1f4d3a" />
      <path d={variant === 'road' ? 'M300 500C340 460 420 440 400 410S520 380 640 372' : 'M330 500C380 470 440 455 430 430S540 410 600 402'} fill="none" stroke="#f8f3e6" strokeWidth="14" strokeLinecap="round" opacity=".9" />
      <path d={variant === 'road' ? 'M300 500C340 460 420 440 400 410S520 380 640 372' : 'M330 500C380 470 440 455 430 430S540 410 600 402'} fill="none" stroke="#b8924a" strokeWidth="2" strokeDasharray="10 14" opacity=".8" />
      <g fill="#112c21" opacity=".9">
        {[60, 95, 140, 690, 735, 765].map((x, i) => (
          <path key={x} d={`M${x} ${470 - (i % 3) * 8}l14 -40 14 40z M${x} ${450 - (i % 3) * 8}l14 -36 14 36z`} />
        ))}
      </g>
    </svg>
  );
}
