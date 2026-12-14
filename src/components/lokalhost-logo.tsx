import React from "react";

export function LokalhostLogo({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Chimney & outer frame */}
      <path
        d="M13 10V54H35V51H16V27L32 14L50 28V54H53V26L32 10L16 23V10H13Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Window */}
      <rect
        x="28"
        y="27"
        width="8"
        height="8"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M32 27V35M28 31H36" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
