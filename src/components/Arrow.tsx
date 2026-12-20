/** The brand's link arrow: 24 px, 1.5 px stroke, pointing up and right. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
