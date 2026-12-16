export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M19 34V14M19 25C8 26 4 19 4 10c9 0 15 6 15 15Zm0 1c11 0 15-7 15-16-9 0-15 6-15 16Zm0-9c-5-4-6-9 0-15 6 6 5 11 0 15Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M12 33h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
