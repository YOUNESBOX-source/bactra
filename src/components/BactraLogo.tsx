interface BactraLogoProps {
  className?: string;
}

/**
 * Custom geometric dark-field bacterial capsule mark for Bactra.
 */
export function BactraLogo({ className = 'h-8 w-8' }: BactraLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="5"
        y="17"
        width="54"
        height="30"
        rx="15"
        stroke="#22D3EE"
        strokeWidth="3.2"
      />
      <rect
        x="12"
        y="23"
        width="40"
        height="18"
        rx="9"
        fill="#111927"
        stroke="#A78BFA"
        strokeWidth="2"
      />
      <circle cx="23" cy="32" r="4" fill="#22D3EE" />
      <circle cx="35" cy="29.5" r="2.5" fill="#FB7185" />
      <circle cx="42" cy="34.5" r="2.5" fill="#A78BFA" />
    </svg>
  );
}
