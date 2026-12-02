import React, { useState, useEffect, useRef, useMemo } from 'react';
import { confirmarPresencaRsvp } from '../../lib/storage';
import { validateGuestName } from '../../utils/validators';
import { prefersReducedMotion } from '../../utils/confetti';

const MAX_ACOMPANHANTES = 5;

function formatPhoneMask(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function parseCoupleNames(evento) {
  const titulo = evento?.titulo || '';
  const match = titulo.match(/de\s+([^&]+?)\s*&\s*(.+)$/i);
  if (match && match[1] && match[2]) {
    return {
      first: match[1].trim().toUpperCase(),
      second: match[2].trim().toUpperCase(),
      monogram: `${match[1].trim()[0].toUpperCase()} & ${match[2]
        .trim()[0]
        .toUpperCase()}`,
    };
  }
  return {
    first: 'CLARA',
    second: 'HENRIQUE',
    monogram: 'C & H',
  };
}

function parseEventDateParts(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return {
      weekday: 'Sábado',
      day: '06',
      month: 'Fevereiro',
      year: '2027',
      time: '18h00',
      fullDate: 'Sábado, 06 de Fevereiro de 2027',
      shortLine: '06 de Fevereiro de 2027 · 18h00',
      numericDate: '06 · 02 · 2027',
    };
  }

  const rawWeekday = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
  }).format(date);
  const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(date);
  const monthNumber = String(date.getMonth() + 1).padStart(2, '0');
  const rawMonth = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(
    date
  );
  const year = String(date.getFullYear());
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  const weekday = rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);
  const month = rawMonth.charAt(0).toUpperCase() + rawMonth.slice(1);
  const time = `${hour}h${minute}`;

  return {
    weekday,
    day,
    month,
    year,
    time,
    fullDate: `${weekday}, ${day} de ${month} de ${year}`,
    shortLine: `${day} de ${month} de ${year} · ${time}`,
    numericDate: `${day} · ${monthNumber} · ${year}`,
  };
}

function calculateRemainingTime(targetIso) {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { finished: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { finished: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { finished: false, days, hours, minutes, seconds };
}

/**
 * Ícone elegante e fino de duas alianças douradas entrelaçadas (SVG metálico champagne).
 */
function InterlockingRingsIcon({ className = 'w-24 h-16' }) {
  return (
    <svg
      viewBox="0 0 120 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="weddingRingGoldA" x1="18" y1="12" x2="72" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFC79C" />
          <stop offset="50%" stopColor="#B89F7D" />
          <stop offset="100%" stopColor="#947B59" />
        </linearGradient>
        <linearGradient id="weddingRingGoldB" x1="48" y1="12" x2="104" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6D2AE" />
          <stop offset="50%" stopColor="#B89F7D" />
          <stop offset="100%" stopColor="#8E7553" />
        </linearGradient>
      </defs>

      {/* Aliança esquerda */}
      <circle
        cx="46"
        cy="39"
        r="23"
        stroke="url(#weddingRingGoldA)"
        strokeWidth="2.1"
      />
      <circle
        cx="46"
        cy="39"
        r="20.4"
        stroke="#DFC79C"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />

      {/* Aliança direita */}
      <circle
        cx="74"
        cy="39"
        r="23"
        stroke="url(#weddingRingGoldB)"
        strokeWidth="2.1"
      />
      <circle
        cx="74"
        cy="39"
        r="20.4"
        stroke="#DFC79C"
        strokeOpacity="0.45"
        strokeWidth="0.7"
      />

      {/* Arco de entrelaçamento superior (aliança esquerda passando por cima) */}
      <path
        d="M57.5 19.2 A23 23 0 0 1 67.5 30.5"
        stroke="url(#weddingRingGoldA)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Pequeno brilho sutil no topo da aliança direita */}
      <path
        d="M74 10 L74 13.5 M72.2 11.75 L75.8 11.75"
        stroke="#C9B08A"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * Divisória limpa e editorial: filete ultrafino em champagne com pequeno losango central.
 */
function ChampagneDivider({ className = '' }) {
  return (
    <div
      className={`flex items-center justify-center gap-3.5 my-10 sm:my-12 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[115px] bg-gradient-to-r from-transparent to-[#B89F7D]/40" />
      <span className="w-1.5 h-1.5 rotate-45 border border-[#B89F7D]/65 shrink-0" />
      <span className="h-px flex-1 max-w-[115px] bg-gradient-to-l from-transparent to-[#B89F7D]/40" />
    </div>
  );
}

/**
 * Chuva leve de pétalas brancas/marfim e grãos de arroz perolados (CSS puro, pointer-events-none).
 */
const WEDDING_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const isRice = i % 3 === 0;
  const left = ((i * 37) % 94) + 3; // 3% a 97%
  const delay = ((i * 19) % 14) * 0.11; // 0s a ~1.43s
  const duration = isRice ? 2.5 + ((i * 7) % 5) * 0.25 : 3.0 + ((i * 5) % 5) * 0.28;
  const sway = (i % 2 === 0 ? 1 : -1) * (16 + ((i * 11) % 24));
  const width = isRice ? 4 : 10 + (i % 5);
  const height = isRice ? 8 : 13 + (i % 5);

  return {
    id: i,
    isRice,
    left,
    delay,
    duration,
    sway,
    width,
    height,
  };
});

function WeddingPetalsAndRiceShower({ active }) {
  if (!active || prefersReducedMotion()) return null;

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {WEDDING_PARTICLES.map((p) => (
        <span
          key={p.id}
          className="wedding-particle"
          style={{
            left: `${p.left}%`,
            width: `${p.width}px`,
            height: `${p.height}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--sway-x': `${p.sway}px`,
            borderRadius: p.isRice
              ? '9999px'
              : '65% 35% 60% 40% / 55% 45% 55% 45%',
            background: p.isRice
              ? 'linear-gradient(135deg, #FFFFFF 0%, #EFECE6 100%)'
              : 'linear-gradient(145deg, #FFFFFF 0%, #FAF8F5 60%, #EFECE6 100%)',
            boxShadow: p.isRice
              ? '0 1px 3px rgba(184, 159, 125, 0.35)'
              : '0 2px 6px rgba(184, 159, 125, 0.22)',
            border: '0.5px solid rgba(184, 159, 125, 0.25)',
          }}
        />
      ))}
    </div>
  );
}

/**
 * Wrapper leve com IntersectionObserver para entrada fade-up calma no scroll.
 */
function RevealSection({ id, className = '', children, ariaLabelledBy }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (
      prefersReducedMotion() ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={ariaLabelledBy}
      className={`coquette-reveal ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </section>
  );
}

export default function CasamentoEditorialInvite({ evento }) {
  // Estado do véu translúcido: 'closed' -> 'dissolving' -> 'opened'
  const [veilStage, setVeilStage] = useState('closed');
  const [showShower, setShowShower] = useState(false);

  const [countdown, setCountdown] = useState(() =>
    calculateRemainingTime(evento?.data_evento)
  );

  // Estado do formulário RSVP
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [telefone, setTelefone] = useState('');
  const [faixaEtaria, setFaixaEtaria] = useState('adulto');
  const [qtdAcompanhantes, setQtdAcompanhantes] = useState(0);
  const [acompanhantes, setAcompanhantes] = useState([]);
  const [errors, setErrors] = useState({});
  const [confirmacao, setConfirmacao] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const couple = useMemo(() => parseCoupleNames(evento), [evento]);
  const dateParts = useMemo(
    () => parseEventDateParts(evento?.data_evento),
    [evento?.data_evento]
  );

  const localBase =
    evento?.config_visual?.local || 'Espaço Obza · Jardim & Salão';
  const localEndereco =
    evento?.config_visual?.endereco ||
    'Av. das Palmeiras, 1280, Jardim Europa, Cáceres, MT';
  const traje = 'Social Completo';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${localBase}, ${localEndereco}`
  )}`;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(calculateRemainingTime(evento?.data_evento));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [evento?.data_evento]);

  // Trava rolagem apenas enquanto o véu ainda está fechado
  useEffect(() => {
    if (veilStage === 'closed') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      });
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [veilStage]);

  const handleOpenVeil = () => {
    if (veilStage !== 'closed') return;

    document.body.style.overflow = '';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });

    if (prefersReducedMotion()) {
      setVeilStage('opened');
      return;
    }

    setVeilStage('dissolving');
    setShowShower(true);

    window.setTimeout(() => {
      setVeilStage('opened');
    }, 1050);

    window.setTimeout(() => {
      setShowShower(false);
    }, 4400);
  };

  const handleQtdAcompanhantesChange = (nextCount) => {
    setQtdAcompanhantes(nextCount);
    setAcompanhantes((prev) => {
      const copy = [...prev];
      while (copy.length < nextCount) {
        copy.push({ nome_completo: '', faixa_etaria: 'adulto' });
      }
      return copy.slice(0, nextCount);
    });
    setErrors((prev) => {
      const next = { ...prev };
      for (let i = nextCount; i <= MAX_ACOMPANHANTES; i += 1) {
        delete next[`acomp_${i}`];
      }
      return next;
    });
  };

  const handleAcompanhanteChange = (index, field, value) => {
    setAcompanhantes((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
    if (field === 'nome_completo' && errors[`acomp_${index}`]) {
      setErrors((prev) => ({ ...prev, [`acomp_${index}`]: null }));
    }
  };

  const handleSubmitRsvp = (e) => {
    e.preventDefault();
    const nextErrors = {};

    const nomeValidation = validateGuestName(nomeCompleto, 'seu nome completo');
    if (!nomeValidation.valid) {
      nextErrors.nomeCompleto = nomeValidation.error;
    }

    const phoneDigits = telefone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      nextErrors.telefone = 'Por favor, informe um telefone válido com DDD.';
    }

    const ativos = acompanhantes.slice(0, qtdAcompanhantes);
    const acompanhantesValidados = [];
    const seen = new Set();

    if (nomeValidation.valid) {
      seen.add(nomeValidation.sanitizedName.toLowerCase());
    }

    ativos.forEach((acomp, idx) => {
      const val = validateGuestName(
        acomp.nome_completo,
        `o nome completo do acompanhante ${idx + 1}`
      );
      if (!val.valid) {
        nextErrors[`acomp_${idx}`] = val.error;
      } else if (seen.has(val.sanitizedName.toLowerCase())) {
        nextErrors[`acomp_${idx}`] =
          'Este nome já foi informado acima nesta mesma confirmação.';
      } else {
        seen.add(val.sanitizedName.toLowerCase());
        acompanhantesValidados.push({
          nome_completo: val.sanitizedName,
          faixa_etaria: acomp.faixa_etaria,
        });
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      const resultado = confirmarPresencaRsvp(evento.id, {
        nome_completo: nomeValidation.sanitizedName,
        telefone: formatPhoneMask(telefone),
        faixa_etaria: faixaEtaria,
        acompanhantes: acompanhantesValidados,
      });

      setErrors({});
      setConfirmacao(resultado);
      setCopiedCode(false);
    } catch (err) {
      setErrors({
        form: err?.message || 'Não foi possível registrar sua confirmação.',
      });
    }
  };

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      // Ignorar se clipboard não estiver disponível
    }
  };

  const handleResetRsvp = () => {
    setNomeCompleto('');
    setTelefone('');
    setFaixaEtaria('adulto');
    setQtdAcompanhantes(0);
    setAcompanhantes([]);
    setErrors({});
    setConfirmacao(null);
    setCopiedCode(false);
  };

  const scrollToRsvp = () => {
    const el = document.getElementById('confirmacao');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isDissolving = veilStage === 'dissolving';

  return (
    <div className="min-h-screen bg-[#FAF8F5] md:bg-[#EFECE6] md:py-12 md:px-6 text-[#2C2926] font-editorial selection:bg-[#EFECE6] selection:text-[#2C2926]">
      {/* Chuva delicada de pétalas marfim e arroz perolado (pointer-events-none) */}
      <WeddingPetalsAndRiceShower active={showShower} />

      {/* =====================================================================
          1. ABERTURA — VÉU TRANSLÚCIDO + ALIANÇAS DOURADAS ENTRELAÇADAS
         ===================================================================== */}
      {veilStage !== 'opened' && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Toque nas alianças para abrir o convite de casamento de Clara e Henrique"
          onClick={handleOpenVeil}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenVeil();
            }
          }}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 cursor-pointer select-none transition-all duration-1000 ease-out ${
            isDissolving
              ? 'bg-[#FAF8F5]/0 backdrop-blur-none -translate-y-6 opacity-0 pointer-events-none'
              : 'bg-[#FAF8F5]/75 backdrop-blur-md translate-y-0 opacity-100'
          }`}
        >
          {/* Moldura sutil champagne */}
          <div
            className="pointer-events-none fixed inset-4 sm:inset-7 border border-[#B89F7D]/35"
            aria-hidden="true"
          />

          <div
            className={`relative z-10 flex flex-col items-center text-center transition-all duration-500 ease-out ${
              isDissolving ? 'scale-110 opacity-0' : 'scale-100 opacity-100'
            }`}
          >
            {/* Duas alianças douradas entrelaçadas com pulsação sutil */}
            <div className="wedding-rings-pulse mb-6">
              <InterlockingRingsIcon className="w-28 h-18 sm:w-32 sm:h-20" />
            </div>

            <p className="font-cormorant text-[28px] sm:text-[34px] font-normal tracking-[0.2em] text-[#2C2926] leading-tight pl-[0.2em]">
              {couple.first}{' '}
              <span className="italic text-[#B89F7D]">&amp;</span>{' '}
              {couple.second}
            </p>

            <span
              className="w-10 h-px bg-[#B89F7D]/55 my-4"
              aria-hidden="true"
            />

            <p className="text-[16px] tracking-[0.22em] text-[#756E66]">
              {dateParts.numericDate}
            </p>

            <p className="mt-8 text-[17px] italic font-light tracking-[0.04em] text-[#756E66]">
              Toque nas alianças para abrir
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          CONTEÚDO PRINCIPAL DO CONVITE (SEMPRE VISÍVEL POR TRÁS DO VÉU)
         ===================================================================== */}
      <div className="relative max-w-[560px] mx-auto bg-[#FAF8F5] md:border md:border-[#B89F7D]/35 md:rounded-2xl md:shadow-[0_25px_70px_-20px_rgba(44,41,38,0.09)] px-6 sm:px-10 md:px-12 py-12 sm:py-16 md:py-14 overflow-hidden">
        {/* -------------------------------------------------------------------
            SEÇÃO 1: HERO (AQUARELA REAL /lirio.jpg + CLARA & HENRIQUE)
           ------------------------------------------------------------------- */}
        <header className="bg-[#FAF8F5] text-center pt-1 pb-4 flex flex-col items-center">
          <img
            src="/lirio.jpg"
            alt="Lírios em aquarela"
            className="w-64 md:w-80 mx-auto mix-blend-multiply brightness-[1.04] contrast-[1.06] select-none pointer-events-none mb-5"
          />

          <p className="text-[17px] sm:text-[18px] italic font-light text-[#756E66] tracking-[0.03em]">
            Com a bênção de seus pais
          </p>

          <h1 className="font-cormorant mt-5 mb-7 flex flex-col items-center text-[#2C2926]">
            <span className="text-[46px] sm:text-[54px] font-light tracking-[0.18em] leading-none pl-[0.18em]">
              {couple.first}
            </span>
            <span className="font-cormorant italic text-[44px] sm:text-[52px] font-light text-[#B89F7D] leading-none my-2">
              &amp;
            </span>
            <span className="text-[46px] sm:text-[54px] font-light tracking-[0.18em] leading-none pl-[0.18em]">
              {couple.second}
            </span>
          </h1>

          {/* Data formatada */}
          <div className="w-full max-w-[330px] border-y border-[#B89F7D]/45 py-4 px-3">
            <p className="text-[13.5px] uppercase tracking-[0.24em] text-[#756E66]">
              {dateParts.weekday}
            </p>
            <p className="mt-1 text-[21px] sm:text-[23px] font-normal text-[#2C2926] tracking-[0.03em]">
              {dateParts.day} de {dateParts.month} de {dateParts.year}
            </p>
            <p className="mt-0.5 text-[16px] italic text-[#756E66]">
              às {dateParts.time}
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToRsvp}
            className="mt-9 inline-flex items-center justify-center px-8 py-3 bg-[#FAF8F5] hover:bg-[#EFECE6]/75 border border-[#B89F7D] text-[#2C2926] text-[14.5px] tracking-[0.2em] uppercase font-normal transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#B89F7D]"
          >
            Confirmar Presença
          </button>
        </header>

        <ChampagneDivider />

        {/* -------------------------------------------------------------------
            SEÇÃO 2: CONTAGEM REGRESSIVA
           ------------------------------------------------------------------- */}
        <RevealSection
          id="contagem"
          ariaLabelledBy="wedding-countdown-title"
          className="text-center py-2"
        >
          <p className="text-[15px] italic text-[#756E66] tracking-[0.04em]">
            Contamos os dias para o nosso sim
          </p>
          <h2
            id="wedding-countdown-title"
            className="font-cormorant text-[32px] sm:text-[36px] font-normal tracking-[0.08em] text-[#2C2926] mt-1 mb-8"
          >
            Contagem Regressiva
          </h2>

          {countdown.finished ? (
            <p className="text-[19px] italic text-[#B89F7D] py-3">
              O grande dia chegou. Celebramos juntos o nosso amor.
            </p>
          ) : (
            <div
              className="flex items-center justify-center max-w-[390px] mx-auto"
              aria-live="off"
            >
              {[
                {
                  label: 'Dias',
                  value: String(countdown.days).padStart(2, '0'),
                },
                {
                  label: 'Horas',
                  value: String(countdown.hours).padStart(2, '0'),
                },
                {
                  label: 'Minutos',
                  value: String(countdown.minutes).padStart(2, '0'),
                },
                {
                  label: 'Segundos',
                  value: String(countdown.seconds).padStart(2, '0'),
                },
              ].map((item, idx) => (
                <React.Fragment key={item.label}>
                  {idx > 0 && (
                    <span
                      className="w-px h-10 bg-[#B89F7D]/45 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex-1 px-2 sm:px-3">
                    <span className="block text-[34px] sm:text-[40px] font-light text-[#2C2926] tabular-nums leading-none">
                      {item.value}
                    </span>
                    <span className="block mt-2 text-[13.5px] italic text-[#756E66] tracking-[0.06em]">
                      {item.label}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </RevealSection>

        <ChampagneDivider />

        {/* -------------------------------------------------------------------
            SEÇÃO 3: CERIMÔNIA & RECEPÇÃO
           ------------------------------------------------------------------- */}
        <RevealSection
          id="detalhes"
          ariaLabelledBy="wedding-details-title"
          className="text-center py-2"
        >
          <p className="text-[15px] italic text-[#756E66] tracking-[0.04em]">
            Onde celebraremos
          </p>
          <h2
            id="wedding-details-title"
            className="font-cormorant text-[32px] sm:text-[36px] font-normal tracking-[0.08em] text-[#2C2926] mt-1 mb-8"
          >
            Cerimônia &amp; Recepção
          </h2>

          <div className="border border-[#B89F7D]/40 bg-[#FAF8F5] px-6 py-8 sm:px-8 sm:py-9 space-y-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 pb-7 border-b border-[#B89F7D]/30">
              <div className="space-y-1.5">
                <p className="font-cormorant text-[13px] uppercase tracking-[0.24em] text-[#B89F7D] font-medium">
                  Cerimônia
                </p>
                <p className="text-[19px] text-[#2C2926]">
                  Às {dateParts.time}
                </p>
                <p className="text-[15.5px] text-[#756E66] leading-relaxed">
                  Jardim do Espaço Obza
                </p>
              </div>

              <div className="space-y-1.5 sm:border-l sm:border-[#B89F7D]/25 sm:pl-6">
                <p className="font-cormorant text-[13px] uppercase tracking-[0.24em] text-[#B89F7D] font-medium">
                  Recepção
                </p>
                <p className="text-[19px] text-[#2C2926]">
                  Logo após a cerimônia
                </p>
                <p className="text-[15.5px] text-[#756E66] leading-relaxed">
                  Salão Principal · Espaço Obza
                </p>
              </div>
            </div>

            <div className="pb-7 border-b border-[#B89F7D]/30">
              <p className="font-cormorant text-[13px] uppercase tracking-[0.24em] text-[#B89F7D] font-medium">
                Localização
              </p>
              <p className="mt-1.5 text-[20px] text-[#2C2926]">{localBase}</p>
              <p className="mt-1 text-[16px] text-[#756E66] leading-relaxed max-w-[350px] mx-auto">
                {localEndereco}
              </p>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center px-5 py-2 bg-[#FAF8F5] hover:bg-[#EFECE6]/75 border border-[#B89F7D]/70 text-[#2C2926] text-[14px] italic tracking-[0.05em] transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#B89F7D]"
              >
                Ver no Mapa
              </a>
            </div>

            <div>
              <p className="font-cormorant text-[13px] uppercase tracking-[0.24em] text-[#B89F7D] font-medium">
                Traje
              </p>
              <p className="mt-1.5 text-[20px] text-[#2C2926]">{traje}</p>
              <p className="mt-1 text-[15px] italic text-[#756E66]">
                Pedimos gentilmente que reservem o branco para a noiva.
              </p>
            </div>
          </div>
        </RevealSection>

        <ChampagneDivider />

        {/* -------------------------------------------------------------------
            SEÇÃO 4: CONFIRMAÇÃO DE PRESENÇA (RSVP) & CARTÃO DE ACESSO DIGITAL
           ------------------------------------------------------------------- */}
        <RevealSection
          id="confirmacao"
          ariaLabelledBy="wedding-rsvp-title"
          className="py-2 scroll-mt-8"
        >
          <div className="text-center mb-8">
            <p className="text-[15px] italic text-[#756E66] tracking-[0.04em]">
              Sua presença tornará este dia inesquecível
            </p>
            <h2
              id="wedding-rsvp-title"
              className="font-cormorant text-[32px] sm:text-[36px] font-normal tracking-[0.08em] text-[#2C2926] mt-1"
            >
              {confirmacao ? 'Presença Confirmada' : 'Confirme sua Presença'}
            </h2>
          </div>

          {confirmacao ? (
            /* Cartão de Acesso Digital Marfim & Champagne com aquarela de lírio */
            <div
              role="status"
              aria-live="polite"
              className="bg-[#FAF8F5] border border-[#B89F7D]/60 p-2.5"
            >
              <div className="border border-[#B89F7D]/35 px-5 py-8 sm:px-8 text-center space-y-6">
                <div className="flex flex-col items-center">
                  <img
                    src="/lirio.jpg"
                    alt="Lírios em aquarela"
                    className="w-32 mx-auto mix-blend-multiply opacity-85 select-none pointer-events-none mb-2"
                  />
                  <span className="font-cormorant text-[12.5px] tracking-[0.26em] uppercase text-[#B89F7D]">
                    Cartão de Acesso Digital · {couple.monogram}
                  </span>
                  <p className="mt-1.5 text-[20px] text-[#2C2926]">
                    {confirmacao.titular.nome_completo}
                  </p>
                </div>

                <div className="bg-[#EFECE6]/55 border border-[#B89F7D]/50 py-5 px-4 space-y-2">
                  <p className="text-[13.5px] italic text-[#756E66]">
                    Código individual de entrada
                  </p>
                  <p className="font-cormorant text-[38px] sm:text-[42px] font-semibold tracking-[0.26em] text-[#2C2926] tabular-nums pl-[0.26em] leading-none">
                    {confirmacao.codigo_acesso}
                  </p>
                  <p className="pt-1 text-[15px] text-[#756E66]">
                    Apresente este código na recepção do evento
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCode(confirmacao.codigo_acesso)}
                  className="inline-flex items-center justify-center px-7 py-2.5 bg-[#FAF8F5] hover:bg-[#EFECE6]/80 border border-[#B89F7D] text-[#2C2926] text-[14px] tracking-[0.18em] uppercase transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#B89F7D]"
                >
                  {copiedCode ? 'Código Copiado' : 'Copiar Código'}
                </button>

                {confirmacao.registros.length > 1 && (
                  <div className="pt-4 border-t border-[#B89F7D]/35 text-left space-y-2.5">
                    <p className="text-[14px] italic text-[#756E66] text-center">
                      Convidados confirmados neste convite (
                      {confirmacao.registros.length})
                    </p>
                    <ul className="divide-y divide-[#B89F7D]/25">
                      {confirmacao.registros.map((reg) => (
                        <li
                          key={reg.id}
                          className="py-2 flex items-baseline justify-between gap-3 text-[16px]"
                        >
                          <div className="min-w-0">
                            <span className="text-[#2C2926] block truncate">
                              {reg.nome_completo}
                            </span>
                            <span className="text-[13.5px] italic text-[#756E66]">
                              {reg.faixa_etaria === 'crianca'
                                ? 'Criança até 10 anos'
                                : 'Adulto'}
                            </span>
                          </div>
                          <span className="font-cormorant text-[16px] font-medium tracking-[0.16em] text-[#756E66] tabular-nums shrink-0">
                            {reg.codigo_acesso}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetRsvp}
                    className="text-[15px] italic text-[#756E66] hover:text-[#2C2926] underline underline-offset-4 decoration-[#B89F7D]/60 transition-colors"
                  >
                    Confirmar outro convite
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Formulário RSVP Editorial integrado ao storage.ts */
            <form
              onSubmit={handleSubmitRsvp}
              noValidate
              className="border border-[#B89F7D]/40 bg-[#FAF8F5] px-5 py-7 sm:px-8 sm:py-9 space-y-6"
            >
              <div>
                <label
                  htmlFor="wedding-nome"
                  className="block text-[15px] text-[#2C2926] mb-1.5"
                >
                  Nome completo
                </label>
                <input
                  id="wedding-nome"
                  type="text"
                  autoComplete="name"
                  value={nomeCompleto}
                  onChange={(e) => {
                    setNomeCompleto(e.target.value);
                    if (errors.nomeCompleto) {
                      setErrors((prev) => ({ ...prev, nomeCompleto: null }));
                    }
                  }}
                  placeholder="Ex: Gabriela Santana Costa"
                  className="w-full h-11 bg-transparent border-b border-[#B89F7D]/50 focus:border-[#B89F7D] text-[#2C2926] placeholder:text-[#756E66]/55 placeholder:italic px-1 text-[17px] focus:outline-none transition-colors"
                />
                {errors.nomeCompleto && (
                  <p
                    role="alert"
                    className="mt-1.5 text-[14.5px] italic text-[#9C5C54]"
                  >
                    {errors.nomeCompleto}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="wedding-telefone"
                  className="block text-[15px] text-[#2C2926] mb-1.5"
                >
                  Telefone / WhatsApp
                </label>
                <input
                  id="wedding-telefone"
                  type="tel"
                  autoComplete="tel"
                  value={telefone}
                  onChange={(e) => {
                    setTelefone(formatPhoneMask(e.target.value));
                    if (errors.telefone) {
                      setErrors((prev) => ({ ...prev, telefone: null }));
                    }
                  }}
                  placeholder="(65) 99999-9999"
                  className="w-full h-11 bg-transparent border-b border-[#B89F7D]/50 focus:border-[#B89F7D] text-[#2C2926] placeholder:text-[#756E66]/55 placeholder:italic px-1 text-[17px] focus:outline-none transition-colors"
                />
                {errors.telefone && (
                  <p
                    role="alert"
                    className="mt-1.5 text-[14.5px] italic text-[#9C5C54]"
                  >
                    {errors.telefone}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="block text-[15px] text-[#2C2926] mb-2">
                  Faixa etária
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'adulto', label: 'Adulto' },
                    { id: 'crianca', label: 'Criança (até 10 anos)' },
                  ].map((opt) => {
                    const active = faixaEtaria === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFaixaEtaria(opt.id)}
                        className={`py-2.5 px-3 text-[15.5px] border transition-colors duration-200 ${
                          active
                            ? 'bg-[#EFECE6] border-[#B89F7D] text-[#2C2926] font-medium'
                            : 'bg-[#FAF8F5] border-[#B89F7D]/40 text-[#756E66] hover:border-[#B89F7D]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="block text-[15px] text-[#2C2926] mb-1">
                  Acompanhantes
                </legend>
                <p className="text-[14px] italic text-[#756E66] mb-3">
                  Inclua apenas quem não recebeu este convite separadamente.
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {Array.from(
                    { length: MAX_ACOMPANHANTES + 1 },
                    (_, i) => i
                  ).map((count) => {
                    const active = qtdAcompanhantes === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => handleQtdAcompanhantesChange(count)}
                        className={`h-10 text-[16px] tabular-nums border transition-colors duration-200 ${
                          active
                            ? 'bg-[#EFECE6] border-[#B89F7D] text-[#2C2926] font-medium'
                            : 'bg-[#FAF8F5] border-[#B89F7D]/40 text-[#756E66] hover:border-[#B89F7D]'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {qtdAcompanhantes > 0 && (
                <div className="space-y-4 pt-1">
                  {acompanhantes.slice(0, qtdAcompanhantes).map((acomp, idx) => (
                    <div
                      key={idx}
                      className="bg-[#EFECE6]/40 border border-[#B89F7D]/40 p-4 space-y-3"
                    >
                      <div>
                        <label
                          htmlFor={`wedding-acomp-${idx}`}
                          className="block text-[14.5px] italic text-[#756E66] mb-1"
                        >
                          Nome completo do acompanhante {idx + 1}
                        </label>
                        <input
                          id={`wedding-acomp-${idx}`}
                          type="text"
                          value={acomp.nome_completo}
                          onChange={(e) =>
                            handleAcompanhanteChange(
                              idx,
                              'nome_completo',
                              e.target.value
                            )
                          }
                          placeholder="Nome e sobrenome"
                          className="w-full h-10 bg-transparent border-b border-[#B89F7D]/50 focus:border-[#B89F7D] text-[#2C2926] placeholder:text-[#756E66]/55 placeholder:italic px-1 text-[16.5px] focus:outline-none"
                        />
                        {errors[`acomp_${idx}`] && (
                          <p
                            role="alert"
                            className="mt-1 text-[14px] italic text-[#9C5C54]"
                          >
                            {errors[`acomp_${idx}`]}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        {[
                          { id: 'adulto', label: 'Adulto' },
                          { id: 'crianca', label: 'Criança' },
                        ].map((opt) => {
                          const active = acomp.faixa_etaria === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                handleAcompanhanteChange(
                                  idx,
                                  'faixa_etaria',
                                  opt.id
                                )
                              }
                              className={`py-1.5 px-3 text-[14.5px] border transition-colors duration-200 ${
                                active
                                  ? 'bg-[#FAF8F5] border-[#B89F7D] text-[#2C2926] font-medium'
                                  : 'bg-transparent border-[#B89F7D]/40 text-[#756E66]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {errors.form && (
                <p role="alert" className="text-[15px] italic text-[#9C5C54]">
                  {errors.form}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 bg-[#2C2926] hover:bg-[#3D3935] text-[#FAF8F5] text-[15px] tracking-[0.18em] uppercase font-normal transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#B89F7D]"
                >
                  Confirmar Presença ({1 + qtdAcompanhantes}{' '}
                  {1 + qtdAcompanhantes === 1 ? 'pessoa' : 'pessoas'})
                </button>
              </div>
            </form>
          )}
        </RevealSection>

        {/* Rodapé Editorial com aquarela de lírio invertida (acabamento frente e verso) */}
        <footer className="mt-14 pt-8 border-t border-[#B89F7D]/35 text-center space-y-2">
          <p className="font-cormorant text-[22px] tracking-[0.16em] text-[#2C2926]">
            {couple.first}{' '}
            <span className="italic text-[#B89F7D]">&amp;</span> {couple.second}
          </p>
          <p className="text-[14px] italic text-[#756E66]">
            {dateParts.shortLine} · {localBase}
          </p>
          <img
            src="/lirio.jpg"
            alt="Lírios em aquarela"
            className="w-40 md:w-48 mx-auto mix-blend-multiply rotate-180 opacity-85 select-none pointer-events-none pt-3"
          />
        </footer>
      </div>
    </div>
  );
}
