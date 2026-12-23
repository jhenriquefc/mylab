import { useId } from "react";

export default function BrandNucleusIcon() {
  const id = useId();
  return (
    <svg className="brand-nucleus" viewBox="0 0 64 64" focusable="false" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-rim`} x1="8" y1="4" x2="53" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#cedde6" /><stop offset="0.42" stopColor="#415965" /><stop offset="1" stopColor="#78919f" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="12" y1="6" x2="48" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#213540" /><stop offset="1" stopColor="#09121e" />
        </linearGradient>
        <linearGradient id={`${id}-orbit`} x1="12" y1="16" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#97f2ce" /><stop offset="0.55" stopColor="#38d6ce" /><stop offset="1" stopColor="#35b9e9" />
        </linearGradient>
        <radialGradient id={`${id}-core`} cx="0.32" cy="0.25" r="0.8">
          <stop stopColor="#f1eaff" /><stop offset="0.45" stopColor="#bea0f2" /><stop offset="1" stopColor="#7251ad" />
        </radialGradient>
      </defs>
      <path d="M18 3H46L61 18V46L46 61H18L3 46V18Z" fill={`url(#${id}-rim)`} />
      <path d="M18.8 5H45.2L59 18.8V45.2L45.2 59H18.8L5 45.2V18.8Z" fill={`url(#${id}-body)`} />
      <path d="M20 8H44L56 20" fill="none" stroke="#e1f1f5" strokeOpacity="0.22" strokeWidth="1" />
      <g className="brand-nucleus-orbits" fill="none" stroke={`url(#${id}-orbit)`} strokeWidth="3.4">
        <ellipse cx="32" cy="32" rx="21" ry="9" />
        <ellipse cx="32" cy="32" rx="21" ry="9" transform="rotate(60 32 32)" />
        <ellipse cx="32" cy="32" rx="21" ry="9" transform="rotate(120 32 32)" />
      </g>
      <circle cx="32" cy="32" r="6.3" fill="#0a1723" />
      <circle cx="32" cy="32" r="4.8" fill={`url(#${id}-core)`} />
    </svg>
  );
}
