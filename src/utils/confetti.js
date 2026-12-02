import confetti from 'canvas-confetti';

const DEFAULT_PALETTE = ['#7A8B6E', '#C9A97E', '#F2ECE1'];

/**
 * Verifica se o dispositivo do usuário solicita redução de movimento.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Dispara um confete editorial contido na paleta do evento, respeitando prefers-reduced-motion.
 */
export function triggerEditorialConfetti(colors = DEFAULT_PALETTE) {
  if (prefersReducedMotion()) return;

  try {
    confetti({
      particleCount: 48,
      spread: 64,
      origin: { y: 0.68 },
      colors,
      scalar: 0.95,
      ticks: 180,
      gravity: 0.95,
      disableForReducedMotion: true,
    });
  } catch (err) {
    console.warn('Confetti indisponível:', err);
  }
}

/**
 * Chuva discreta e elegante de partículas/brilhos em rosa claro e pérola por ~2,4 segundos
 * ao confirmar presença no convite Coquette, respeitando prefers-reduced-motion.
 */
export function triggerCoquetteShimmer() {
  if (prefersReducedMotion()) return;

  const coquetteColors = ['#E8B4C2', '#F7E6EA', '#FDFBF9', '#D495A6'];
  const endTime = Date.now() + 2400;

  const emit = () => {
    try {
      confetti({
        particleCount: 3,
        angle: 90,
        spread: 70,
        startVelocity: 16,
        gravity: 0.45,
        drift: (Math.random() - 0.5) * 0.8,
        ticks: 210,
        scalar: 0.65,
        shapes: ['circle'],
        origin: {
          x: 0.2 + Math.random() * 0.6,
          y: 0.12 + Math.random() * 0.15,
        },
        colors: coquetteColors,
        disableForReducedMotion: true,
      });
    } catch (err) {
      console.warn('Efeito de brilho indisponível:', err);
      return;
    }

    if (Date.now() < endTime) {
      window.setTimeout(emit, 180);
    }
  };

  // Brilho suave inicial + chuva contida por 2.4s
  try {
    confetti({
      particleCount: 22,
      spread: 58,
      startVelocity: 22,
      gravity: 0.55,
      ticks: 200,
      scalar: 0.72,
      shapes: ['circle'],
      origin: { y: 0.62 },
      colors: coquetteColors,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignorar
  }

  emit();
}
