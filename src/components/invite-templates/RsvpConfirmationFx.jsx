import React from 'react';
import { prefersReducedMotion } from '../../utils/confetti';

/**
 * Ícone de checkmark desenhando o traço suavemente (stroke-dashoffset)
 * dentro de um círculo fino na cor de acento do tema.
 */
export function AnimatedCheckmark({
  className = 'w-12 h-12',
  colorClass = 'text-[#D495A6]',
}) {
  return (
    <svg
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${colorClass}`}
      aria-hidden="true"
    >
      <circle
        cx="28"
        cy="28"
        r="25"
        stroke="currentColor"
        strokeWidth="1.4"
        className="rsvp-check-circle"
      />
      <path
        d="M17.5 28.5 L24.5 35.5 L38.5 21"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="rsvp-check-path"
      />
    </svg>
  );
}

const PARTICLE_SEEDS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: ((i * 29) % 88) + 6,
  top: ((i * 17) % 55) + 18,
  delay: ((i * 11) % 9) * 0.08,
  dur: 2.0 + ((i * 5) % 4) * 0.2,
  drift: (i % 2 === 0 ? 1 : -1) * (10 + ((i * 7) % 18)),
  alt: i % 2 === 0,
  size: 5 + (i % 4) * 2,
}));

/**
 * Partículas sutis em CSS puro (~2.5s, pointer-events-none) combinando com cada tema:
 * - 'sofia': brilhos e pétalas suaves em rosé e pérola
 * - 'ricardo': partículas finas em ouro envelhecido (#C5A059) subindo estilo champagne/lounge
 * - 'casamento': pétalas marfim/brancas e pontinhos champagne caindo suavemente
 */
export function RsvpCelebrationParticles({ active, variant = 'sofia' }) {
  if (!active || prefersReducedMotion()) return null;

  const isFall = variant === 'casamento';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-hidden="true"
    >
      {PARTICLE_SEEDS.map((p) => {
        let style = {
          left: `${p.left}%`,
          top: isFall ? `${(p.top % 25) - 6}%` : `${p.top + 25}%`,
          '--delay': `${p.delay}s`,
          '--dur': `${p.dur}s`,
          '--drift-x': `${p.drift}px`,
        };

        if (variant === 'sofia') {
          style = {
            ...style,
            width: `${p.alt ? p.size : p.size + 3}px`,
            height: `${p.alt ? p.size : p.size + 5}px`,
            borderRadius: p.alt
              ? '9999px'
              : '65% 35% 60% 40% / 55% 45% 55% 45%',
            background: p.alt
              ? 'radial-gradient(circle, #FDFBF9 0%, #E8B4C2 100%)'
              : 'linear-gradient(135deg, #F7E6EA 0%, #D495A6 100%)',
            boxShadow: '0 0 6px rgba(212, 149, 166, 0.35)',
          };
        } else if (variant === 'ricardo') {
          const dot = Math.max(3, p.size - 2);
          style = {
            ...style,
            width: `${dot}px`,
            height: `${dot}px`,
            borderRadius: '9999px',
            background: p.alt
              ? 'radial-gradient(circle, #F0DA9F 0%, #C5A059 100%)'
              : '#C5A059',
            boxShadow: '0 0 8px rgba(197, 160, 89, 0.55)',
          };
        } else {
          style = {
            ...style,
            width: `${p.alt ? p.size + 3 : 5}px`,
            height: `${p.alt ? p.size + 5 : 5}px`,
            borderRadius: p.alt
              ? '65% 35% 60% 40% / 55% 45% 55% 45%'
              : '9999px',
            background: p.alt
              ? 'linear-gradient(145deg, #FFFFFF 0%, #FAF8F5 65%, #EFECE6 100%)'
              : '#B89F7D',
            boxShadow: p.alt
              ? '0 2px 5px rgba(184, 159, 125, 0.22)'
              : '0 0 6px rgba(184, 159, 125, 0.45)',
            border: p.alt ? '0.5px solid rgba(184, 159, 125, 0.25)' : 'none',
          };
        }

        return (
          <span
            key={p.id}
            className={`absolute ${
              isFall ? 'rsvp-particle-fall' : 'rsvp-particle-rise'
            }`}
            style={style}
          />
        );
      })}
    </div>
  );
}
