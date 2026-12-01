import React from 'react';

/**
 * Minimalist Line-Art Vector Delivery Motorcycle
 * Features:
 * - Clean thin outlines in flat style
 * - Precision vector curves (wheels, frame, front fairing, handlebars, rear delivery box)
 * - Motion speed streaks & ground dashes
 * - Fully configurable color, stroke width, and animation class
 */
export default function DeliveryMotorcycleIcon({
  color = '#2563EB',
  size = 64,
  className = '',
  strokeWidth = 2,
  animated = false,
  ...props
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 120"
      width={size}
      height={(size * 120) / 200}
      fill="none"
      className={`${animated ? 'motion-safe:animate-pulse' : ''} ${className}`}
      {...props}
    >
      {/* Motion Speed Lines */}
      <g
        stroke={color}
        strokeWidth={Math.max(1.2, strokeWidth * 0.8)}
        strokeLinecap="round"
        opacity="0.65"
      >
        <path d="M 8 36 L 28 36" />
        <path d="M 16 44 L 30 44" />
        <path d="M 10 52 L 24 52" />
        <path d="M 6 82 L 22 82" />
        <path d="M 14 88 L 26 88" />
        <path d="M 162 40 C 172 39 182 41 190 44" opacity="0.4" />
        <path d="M 168 50 C 176 50 184 53 188 56" opacity="0.4" />
        <path d="M 66 104 L 84 104" opacity="0.4" />
        <path d="M 98 104 L 126 104" opacity="0.5" />
        <path d="M 140 104 L 156 104" opacity="0.4" />
      </g>

      {/* Motorcycle Line-Art Geometry */}
      <g
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Rear Wheel */}
        <circle cx="50" cy="85" r="16" />
        <circle cx="50" cy="85" r="5" strokeWidth={strokeWidth * 0.8} />
        <path d="M 36 82 A 18 18 0 0 1 65 73" strokeWidth={strokeWidth * 0.9} />

        {/* Front Wheel */}
        <circle cx="150" cy="85" r="16" />
        <circle cx="150" cy="85" r="5" strokeWidth={strokeWidth * 0.8} />
        <path d="M 136 76 A 18 18 0 0 1 164 77" strokeWidth={strokeWidth * 0.9} />

        {/* Chassis & Swingarm */}
        <path d="M 50 85 L 86 85 L 102 70" />
        <path d="M 86 85 L 94 90 L 118 90 L 124 76" />
        <path d="M 135 48 L 150 85" />
        <path d="M 132 55 L 145 85" strokeWidth={strokeWidth * 0.75} opacity="0.6" />

        {/* Delivery Parcel / Cargo Box */}
        <rect x="36" y="32" width="34" height="30" rx="4" ry="4" strokeWidth={strokeWidth} />
        <path d="M 36 43 L 70 43" strokeWidth={strokeWidth * 0.75} />
        <rect x="49" y="48" width="8" height="6" rx="1.5" strokeWidth={strokeWidth * 0.65} />
        <path d="M 47 32 C 47 28 59 28 59 32" strokeWidth={strokeWidth * 0.8} />
        <path d="M 42 62 L 46 72" strokeWidth={strokeWidth * 0.8} />
        <path d="M 64 62 L 72 73" strokeWidth={strokeWidth * 0.8} />

        {/* Seat / Saddle */}
        <path d="M 72 58 C 76 56 86 56 94 58 C 98 59 101 64 98 70 L 90 73" />

        {/* Fairing Cowl & Windshield */}
        <path d="M 116 72 C 122 62 128 54 135 48 L 133 38 C 141 39 148 45 147 55 L 140 68" />
        <path d="M 133 38 C 137 28 144 26 148 30 C 149 34 148 38 146 43" strokeWidth={strokeWidth * 0.8} />

        {/* Handlebars & Handgrip */}
        <path d="M 125 39 L 134 40 L 138 41" strokeWidth={strokeWidth} />
        <circle cx="123" cy="39" r="1.8" fill={color} stroke="none" />

        {/* Front Headlight */}
        <path d="M 148 50 L 153 52 C 154 54 153 56 151 57 L 146 58" strokeWidth={strokeWidth * 0.8} />
      </g>
    </svg>
  );
}

