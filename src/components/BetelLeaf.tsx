import React from 'react';

interface BetelLeafProps {
  className?: string;
  flip?: boolean;
  uid?: string;
}

export const BetelLeaf: React.FC<BetelLeafProps> = ({
  className = 'h-7 w-7',
  flip = false,
  uid = 'leaf',
}) => {
  const bodyGradId = `betel-body-${uid}`;
  const glossGradId = `betel-gloss-${uid}`;
  const veinGradId = `betel-vein-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
      style={flip ? {transform: 'scaleX(-1)'} : undefined}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="18" y1="14" x2="96" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="32%" stopColor="#10B981" />
          <stop offset="72%" stopColor="#047857" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        <linearGradient id={glossGradId} x1="28" y1="16" x2="72" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#A7F3D0" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={veinGradId} x1="20" y1="24" x2="90" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#6EE7B7" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* Stem / Petiole */}
      <path
        d="M25 27 C17 19, 13 13, 10 8"
        stroke="#34D399"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Cordate (heart-shaped) betel leaf blade tapering to pointed tip */}
      <path
        d="M25 27 C16 42, 16 66, 36 86 C56 105, 84 106, 105 108 C99 88, 97 58, 79 38 C61 18, 39 17, 25 27 Z"
        fill={`url(#${bodyGradId})`}
        stroke="#A7F3D0"
        strokeOpacity="0.45"
        strokeWidth="1.6"
      />

      {/* Glossy specular highlight */}
      <path
        d="M29 31 C38 23, 56 24, 72 39 C82 49, 86 64, 88 76 C73 66, 60 54, 46 43 C38 37, 32 34, 29 31 Z"
        fill={`url(#${glossGradId})`}
      />

      {/* Central midrib vein */}
      <path
        d="M25 27 C46 49, 72 76, 102 105"
        stroke={`url(#${veinGradId})`}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Curved lateral veins characteristic of betel leaves */}
      <path
        d="M35 37 C32 53, 38 69, 54 83"
        stroke={`url(#${veinGradId})`}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M47 49 C47 64, 54 78, 70 90"
        stroke={`url(#${veinGradId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M36 37 C52 33, 68 38, 81 53"
        stroke={`url(#${veinGradId})`}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M48 49 C63 47, 76 53, 88 68"
        stroke={`url(#${veinGradId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};
