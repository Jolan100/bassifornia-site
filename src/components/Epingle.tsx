/** Épingle de carte (road trip) de la frise du programme. */
export function Epingle({ active = false, className = "" }: { active?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="30"
      viewBox="0 0 22 30"
      className={`drop-shadow-[0_2px_2px_rgba(11,42,60,0.3)] ${className}`}
    >
      <path
        d="M11 1C5.2 1 1 5.3 1 11c0 7.5 10 18 10 18s10-10.5 10-18C21 5.3 16.8 1 11 1z"
        fill={active ? "#0B2A3C" : "#FFFFFF"}
        stroke="#0B2A3C"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="11" r="4.2" fill={active ? "#FFFFFF" : "#00B1D2"} />
    </svg>
  );
}
