import React from 'react';

interface DurianLogoProps {
  size?: number;
  className?: string;
}

export function DurianLogo({ size = 52, className = '' }: DurianLogoProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="LIULIAN Durian Mascot Logo"
      >
        <defs>
          <linearGradient id="durianShell" x1="8" y1="6" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A3C948" />
            <stop offset="55%" stopColor="#6D8C2B" />
            <stop offset="100%" stopColor="#3F5415" />
          </linearGradient>
          <linearGradient id="durianFlesh" x1="14" y1="16" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF9D2" />
            <stop offset="50%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Stem */}
        <path
          d="M32 2.5C32 2.5 34 8.5 32 11.5"
          stroke="#5C4028"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M33 6.5C37.5 4.5 42 5.5 43 9C39.5 10 35.5 10 33 6.5Z"
          fill="#84A938"
        />

        {/* Spiky Durian Outer Crown - Bold & Crisp */}
        <path
          d="M32 8L38.5 13.5L46 10L48 17.5L56.5 18.5L54 27L60.5 33L55 39.5L58 48L49.5 51L48.5 58.5L40 56L32 62L24 56L15.5 58.5L14.5 51L6 48L9 39.5L3.5 33L10 27L7.5 18.5L16 17.5L18 10L25.5 13.5L32 8Z"
          fill="url(#durianShell)"
          stroke="#26330E"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Creamy Golden Musang King Inner Face */}
        <ellipse
          cx="32"
          cy="36"
          rx="17.5"
          ry="15.8"
          fill="url(#durianFlesh)"
          stroke="#3B4B1C"
          strokeWidth="2"
        />

        {/* Expressive Eyes */}
        <circle cx="25" cy="34.5" r="2.7" fill="#1D2812" />
        <circle cx="39" cy="34.5" r="2.7" fill="#1D2812" />
        <circle cx="24.2" cy="33.6" r="0.95" fill="#FFFFFF" />
        <circle cx="38.2" cy="33.6" r="0.95" fill="#FFFFFF" />

        {/* Rosy Cheeks */}
        <ellipse cx="20.2" cy="38" rx="2.5" ry="1.4" fill="#F97316" fillOpacity="0.5" />
        <ellipse cx="43.8" cy="38" rx="2.5" ry="1.4" fill="#F97316" fillOpacity="0.5" />

        {/* Confident Smile */}
        <path
          d="M28 38.8C29.6 41.2 34.4 41.2 36 38.8"
          stroke="#1D2812"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Studio Headphones for Shadowing */}
        <path
          d="M13 34C13 21.8 21.5 14 32 14C42.5 14 51 21.8 51 34"
          stroke="#F59E0B"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="9.5" y="29.5" width="5.5" height="10" rx="2.75" fill="#D97706" stroke="#1D2812" strokeWidth="1.6" />
        <rect x="49" y="29.5" width="5.5" height="10" rx="2.75" fill="#D97706" stroke="#1D2812" strokeWidth="1.6" />
      </svg>
    </div>
  );
}
