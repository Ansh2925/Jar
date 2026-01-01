import React from 'react';

const StaticJarSVG: React.FC = () => {
  return (
    <svg
      viewBox="0 0 400 500"
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="A gratitude jar with floating notes inside"
    >
      {/* Background gradient */}
      <defs>
        <linearGradient id="jarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="50%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </linearGradient>
        <linearGradient id="lidGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <radialGradient id="glowGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
          <stop offset="70%" stopColor="#3b82f6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.1" />
        </radialGradient>
      </defs>

      {/* Glow effect */}
      <ellipse
        cx="200"
        cy="350"
        rx="180"
        ry="200"
        fill="url(#glowGradient)"
        className="animate-pulse"
      />

      {/* Jar body */}
      <path
        d="M 80 150 
           Q 80 140 90 140
           L 310 140
           Q 320 140 320 150
           L 320 400
           Q 320 440 280 440
           L 120 440
           Q 80 440 80 400
           Z"
        fill="url(#jarGradient)"
        stroke="#60a5fa"
        strokeWidth="2"
        opacity="0.9"
      />

      {/* Jar neck */}
      <rect
        x="140"
        y="100"
        width="120"
        height="50"
        rx="8"
        fill="url(#jarGradient)"
        stroke="#60a5fa"
        strokeWidth="2"
        opacity="0.9"
      />

      {/* Jar lid */}
      <ellipse
        cx="200"
        cy="110"
        rx="75"
        ry="15"
        fill="url(#lidGradient)"
        stroke="#d97706"
        strokeWidth="2"
      />

      {/* Lid handle */}
      <ellipse
        cx="200"
        cy="105"
        rx="8"
        ry="4"
        fill="#f59e0b"
        stroke="#d97706"
        strokeWidth="1"
      />

      {/* Floating notes inside jar */}
      {/* Note 1 - Yellow */}
      <rect
        x="120"
        y="180"
        width="30"
        height="25"
        rx="3"
        fill="#fef3c7"
        stroke="#f59e0b"
        strokeWidth="1"
        opacity="0.9"
        transform="rotate(15 135 192.5)"
      />
      <text x="135" y="198" textAnchor="middle" fontSize="8" fill="#92400e" opacity="0.7">
        ♡
      </text>

      {/* Note 2 - Pink */}
      <circle
        cx="280"
        cy="220"
        r="15"
        fill="#fce7f3"
        stroke="#ec4899"
        strokeWidth="1"
        opacity="0.9"
      />
      <text x="280" y="226" textAnchor="middle" fontSize="8" fill="#be185d" opacity="0.7">
        ★
      </text>

      {/* Note 3 - Green */}
      <rect
        x="150"
        y="260"
        width="28"
        height="22"
        rx="3"
        fill="#dcfce7"
        stroke="#22c55e"
        strokeWidth="1"
        opacity="0.9"
        transform="rotate(-20 164 271)"
      />
      <text x="164" y="276" textAnchor="middle" fontSize="8" fill="#166534" opacity="0.7">
        ✓
      </text>

      {/* Note 4 - Purple */}
      <rect
        x="240"
        y="300"
        width="25"
        height="30"
        rx="3"
        fill="#ede9fe"
        stroke="#8b5cf6"
        strokeWidth="1"
        opacity="0.9"
        transform="rotate(30 252.5 315)"
      />
      <text x="252" y="320" textAnchor="middle" fontSize="8" fill="#6b46c1" opacity="0.7">
        ✨
      </text>

      {/* Note 5 - Blue */}
      <ellipse
        cx="130"
        cy="340"
        rx="18"
        ry="12"
        fill="#dbeafe"
        stroke="#3b82f6"
        strokeWidth="1"
        opacity="0.9"
        transform="rotate(-10 130 340)"
      />
      <text x="130" y="346" textAnchor="middle" fontSize="8" fill="#1d4ed8" opacity="0.7">
        ☀
      </text>

      {/* Note 6 - Orange */}
      <rect
        x="260"
        y="360"
        width="32"
        height="20"
        rx="3"
        fill="#fed7aa"
        stroke="#f97316"
        strokeWidth="1"
        opacity="0.9"
        transform="rotate(45 276 370)"
      />
      <text x="276" y="374" textAnchor="middle" fontSize="8" fill="#c2410c" opacity="0.7">
        ♪
      </text>

      {/* Subtle shimmer effect */}
      <rect
        x="80"
        y="150"
        width="240"
        height="290"
        rx="40"
        fill="none"
        stroke="url(#shimmerGradient)"
        strokeWidth="1"
        opacity="0.3"
      />

      {/* Shimmer gradient definition */}
      <defs>
        <linearGradient id="shimmerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      {/* Accessibility helper text (screen reader only) */}
      <text x="-9999" y="-9999" className="sr-only">
        A beautiful gratitude jar containing colorful notes representing moments of appreciation and joy
      </text>
    </svg>
  );
};

export default StaticJarSVG;
