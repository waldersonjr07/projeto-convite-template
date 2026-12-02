import React from 'react';

/**
 * Laço de fita fino em traço editorial line-art (estética Coquette / papelaria fina).
 * Usa traço delicado e curvas orgânicas, sem preenchimento pesado nem aspecto cartoon.
 */
export function CoquetteRibbonBow({
  className = 'w-20 h-14 text-[#D495A6]',
  strokeWidth = 1.25,
}) {
  return (
    <svg
      viewBox="0 0 120 82"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Laço esquerdo — alça externa */}
      <path
        d="M57 31C46 17 26 9 16 17C8 23 11 36 24 38C36 40 48 35 56 32"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Laço esquerdo — dobra interna sutil */}
      <path
        d="M54 31.5C43 24 29 21 22 25.5"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.78}
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Laço direito — alça externa */}
      <path
        d="M63 31C74 17 94 9 104 17C112 23 109 36 96 38C84 40 72 35 64 32"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Laço direito — dobra interna sutil */}
      <path
        d="M66 31.5C77 24 91 21 98 25.5"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.78}
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Nó central delicado */}
      <ellipse
        cx="60"
        cy="31.5"
        rx="4.2"
        ry="3.2"
        fill="#FDFBF9"
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />

      {/* Fita esquerda esvoaçante */}
      <path
        d="M57.5 34.5C53 46 43 57 32 72"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M55 34C48 44 37 53 26 64"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.72}
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Fita direita esvoaçante */}
      <path
        d="M62.5 34.5C67 46 77 57 88 72"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M65 34C72 44 83 53 94 64"
        stroke="currentColor"
        strokeWidth={strokeWidth * 0.72}
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Divisória sutil entre seções com fios ultrafinos em rosa claro e mini laço central.
 */
export function CoquetteSectionDivider({ className = '' }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 my-10 sm:my-14 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[110px] bg-gradient-to-r from-transparent to-[#E8B4C2]" />
      <CoquetteRibbonBow
        className="w-10 h-7 text-[#D495A6] shrink-0"
        strokeWidth={1.35}
      />
      <span className="h-px flex-1 max-w-[110px] bg-gradient-to-l from-transparent to-[#E8B4C2]" />
    </div>
  );
}
