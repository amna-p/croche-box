export function CrochetIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Ball of yarn */}
      <circle cx="7" cy="16" r="4.5" />
      <path d="M3.9 12.6c1.4 1 2.3 2.5 2.6 4.2" />
      <path d="M10.2 12.6c-1.4 1-2.3 2.5-2.6 4.2" />
      <path d="M2.9 15.5c1.4-.6 3-.6 4.4.1" />
      {/* Hook and the strand feeding into the ball */}
      <path d="M10.5 13 17.5 6" />
      <path d="M17.5 6c1.3-1.3 3.2-1.4 4-.4.8 1 .5 2.5-.8 3.1" />
      <path d="M11.2 11.8c1.1-.1 2-.6 2.7-1.4" />
    </svg>
  );
}

export function YarnIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="12" r="7" />
      <path d="M8 5.4c1.5 2 2.4 4.4 2.4 6.6S9.5 16.6 8 18.6" />
      <path d="M14 5.4c-1.5 2-2.4 4.4-2.4 6.6s.9 4.6 2.4 6.6" />
      <path d="M18 9.5c2.2 1 3.2 3.4 2.6 5.5-.6 2.1-2.6 3.5-4.7 3.5" />
    </svg>
  );
}
