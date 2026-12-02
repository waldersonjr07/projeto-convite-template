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

function extractHonoreeFirstName(evento) {
  const titulo = evento?.titulo || '';
  const match = titulo.match(/de\s+([A-Za-zÀ-ÖØ-öø-ÿ]+)/i);
  if (match && match[1]) {
    return match[1].toUpperCase();
  }
  return 'RICARDO';
}

function parseEventDateParts(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return {
      weekday: 'Sábado',
      day: '16',
      month: 'Janeiro',
      year: '2027',
      time: '19h30',
      fullDate: 'Sábado, 16 de Janeiro de 2027',
      shortLine: '16 de Janeiro de 2027 · 19h30',
    };
  }

  const rawWeekday = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
  }).format(date);
  const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(date);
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
 * Selo de cera dourado em SVG com monograma "R · 45" em relevo e brilho metálico sutil.
 */
function GoldenWaxSeal({ className = 'w-28 h-28' }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="waxGoldOuter" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#E6C987" />
            <stop offset="48%" stopColor="#C5A059" />
            <stop offset="85%" stopColor="#9A7837" />
            <stop offset="100%" stopColor="#775A24" />
          </radialGradient>
          <radialGradient id="waxGoldInner" cx="65%" cy="70%" r="65%">
            <stop offset="0%" stopColor="#DFC07A" />
            <stop offset="55%" stopColor="#B89249" />
            <stop offset="100%" stopColor="#86672C" />
          </radialGradient>
        </defs>

        {/* Borda orgânica de cera selada */}
        <path
          d="M60 6 C71 5, 81 9, 90 15 C99 21, 107 30, 111 41 C115 52, 115 64, 111 75 C107 87, 100 97, 90 104 C80 111, 68 115, 56 114 C44 113, 32 109, 23 101 C14 93, 8 82, 6 69 C4 57, 7 44, 13 33 C19 22, 29 14, 40 9 C47 6, 53 6, 60 6 Z"
          fill="url(#waxGoldOuter)"
          stroke="#E8CE91"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Anel interno em relevo */}
        <circle
          cx="60"
          cy="60"
          r="42"
          fill="url(#waxGoldInner)"
          stroke="#6A4F1E"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <circle
          cx="60"
          cy="60"
          r="38"
          fill="none"
          stroke="#F0DA9F"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
      </svg>

      <span className="absolute inset-0 flex items-center justify-center font-cinzel text-[17px] font-semibold tracking-[0.16em] text-[#231B0B] drop-shadow-[0_1px_0_rgba(242,226,178,0.6)] pl-[0.16em]">
        R · 45
      </span>
    </div>
  );
}

/**
 * Divisória clássica em ouro envelhecido com losango central discreto.
 */
function GoldSectionDivider() {
  return (
    <div
      className="flex items-center justify-center gap-3.5 my-10 sm:my-12"
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[110px] bg-gradient-to-r from-transparent to-[#C5A059]/55" />
      <span className="w-1.5 h-1.5 rotate-45 border border-[#C5A059]/75 shrink-0" />
      <span className="h-px flex-1 max-w-[110px] bg-gradient-to-l from-transparent to-[#C5A059]/55" />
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

export default function MasculinoLoungeInvite({ evento }) {
  // Estado das portas duplas: 'closed' -> 'opening' -> 'opened'
  const [doorStage, setDoorStage] = useState('closed');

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

  const honoreeName = useMemo(() => extractHonoreeFirstName(evento), [evento]);
  const dateParts = useMemo(
    () => parseEventDateParts(evento?.data_evento),
    [evento?.data_evento]
  );

  const localNome = evento?.config_visual?.local || 'Espaço Obza · Salão Nobre';
  const localEndereco =
    evento?.config_visual?.endereco ||
    'Av. das Palmeiras, 1280, Jardim Europa, Cáceres, MT';
  const dressCode = evento?.config_visual?.traje || 'Esporte Fino';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${localNome}, ${localEndereco}`
  )}`;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(calculateRemainingTime(evento?.data_evento));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [evento?.data_evento]);

  // Trava rolagem do fundo enquanto as portas iniciais estão fechadas
  useEffect(() => {
    if (doorStage === 'closed') {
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
  }, [doorStage]);

  const handleOpenDoors = () => {
    if (doorStage !== 'closed') return;

    document.body.style.overflow = '';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });

    if (prefersReducedMotion()) {
      setDoorStage('opened');
      return;
    }

    setDoorStage('opening');
    window.setTimeout(() => {
      setDoorStage('opened');
    }, 850);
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

  const isOpening = doorStage === 'opening';

  return (
    <div className="min-h-screen bg-[#141F16] md:bg-[#0E1610] md:py-12 md:px-6 text-[#F2EFE9] font-editorial selection:bg-[#3A5A40] selection:text-[#F2EFE9]">
      {/* =====================================================================
          1. ABERTURA — PORTAS DUPLAS COM SELO DE CERA DOURADO ("R · 45")
         ===================================================================== */}
      {doorStage !== 'opened' && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Toque no selo para abrir o convite de 45 anos de Ricardo"
          onClick={handleOpenDoors}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenDoors();
            }
          }}
          className="fixed inset-0 z-50 flex cursor-pointer select-none overflow-hidden"
        >
          {/* Porta Esquerda */}
          <div
            className={`w-1/2 h-full bg-[#141F16] border-r border-[#C5A059]/45 relative transition-transform duration-700 ease-in-out ${
              isOpening ? '-translate-x-full' : 'translate-x-0'
            }`}
          >
            <div
              className="absolute inset-y-6 left-6 right-2.5 border-y border-l border-[#C5A059]/25 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Porta Direita */}
          <div
            className={`w-1/2 h-full bg-[#141F16] border-l border-[#C5A059]/45 relative transition-transform duration-700 ease-in-out ${
              isOpening ? 'translate-x-full' : 'translate-x-0'
            }`}
          >
            <div
              className="absolute inset-y-6 right-6 left-2.5 border-y border-r border-[#C5A059]/25 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Selo de Cera Central + Legenda */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center px-6 transition-all duration-300 ease-out ${
              isOpening
                ? 'opacity-0 scale-75 pointer-events-none'
                : 'opacity-100 scale-100'
            }`}
          >
            <div className="transition-transform duration-300 hover:scale-[1.03]">
              <GoldenWaxSeal className="w-28 h-28 sm:w-32 sm:h-32" />
            </div>

            <p className="mt-7 text-[17px] italic font-light tracking-[0.06em] text-[#A3B18A]">
              Toque no selo para abrir
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          CONTEÚDO PRINCIPAL DO CONVITE (LOUNGE OLD MONEY)
         ===================================================================== */}
      <div
        className={`relative max-w-[560px] mx-auto bg-[#141F16] md:border md:border-[#C5A059]/40 md:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75)] p-3 sm:p-4 transition-all duration-1000 ease-out ${
          doorStage === 'opened'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4'
        }`}
      >
        {/* Moldura Clássica Dupla em Ouro Envelhecido */}
        <div className="relative border border-[#C5A059]/40 px-5 sm:px-9 md:px-10 py-10 sm:py-14">
          {/* Cantos discretos estilo editorial de luxo */}
          <span
            className="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#C5A059]/65"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-[#C5A059]/65"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-[#C5A059]/65"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#C5A059]/65"
            aria-hidden="true"
          />

          {/* -----------------------------------------------------------------
              SEÇÃO 1: HERO
             ----------------------------------------------------------------- */}
          <header className="text-center pt-2 pb-4 flex flex-col items-center">
            {/* Monograma R · 45 */}
            <div className="inline-flex items-center justify-center px-4 py-1.5 border border-[#C5A059]/50 mb-7">
              <span className="font-cinzel text-[13px] tracking-[0.28em] text-[#C5A059] pl-[0.28em]">
                R · 45
              </span>
            </div>

            <p className="text-[13px] sm:text-[14px] uppercase tracking-[0.22em] text-[#A3B18A] font-normal max-w-[340px] leading-relaxed">
              Você está convidado para o aniversário de
            </p>

            <h1 className="font-cinzel text-5xl sm:text-6xl font-medium tracking-[0.14em] text-[#F2EFE9] leading-tight mt-4 pl-[0.14em]">
              {honoreeName}
            </h1>

            <p className="font-cinzel text-[18px] sm:text-[20px] tracking-[0.3em] text-[#C5A059] mt-2.5 mb-8 pl-[0.3em]">
              45 ANOS
            </p>

            {/* Bloco limpo com data e horário */}
            <div className="w-full max-w-[330px] border-y border-[#C5A059]/40 py-4 px-3">
              <p className="text-[14px] uppercase tracking-[0.22em] text-[#A3B18A]">
                {dateParts.weekday}
              </p>
              <p className="mt-1 text-[21px] sm:text-[23px] text-[#F2EFE9] tracking-[0.03em]">
                {dateParts.day} de {dateParts.month} de {dateParts.year}
              </p>
              <p className="mt-0.5 text-[16px] italic text-[#C5A059]">
                Recepção às {dateParts.time}
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToRsvp}
              className="mt-9 inline-flex items-center justify-center px-8 py-3 bg-[#3A5A40] hover:bg-[#466B4D] border border-[#C5A059]/55 text-[#F2EFE9] text-[14.5px] tracking-[0.18em] uppercase font-normal transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
            >
              Confirmar Presença
            </button>
          </header>

          <GoldSectionDivider />

          {/* -----------------------------------------------------------------
              SEÇÃO 2: CONTAGEM REGRESSIVA
             ----------------------------------------------------------------- */}
          <RevealSection
            id="contagem"
            ariaLabelledBy="lounge-countdown-title"
            className="text-center py-2"
          >
            <p className="text-[14px] italic text-[#A3B18A] tracking-[0.05em]">
              Uma noite para celebrar
            </p>
            <h2
              id="lounge-countdown-title"
              className="font-cinzel text-[22px] sm:text-[25px] tracking-[0.16em] uppercase text-[#F2EFE9] mt-1.5 mb-8"
            >
              Contagem Regressiva
            </h2>

            {countdown.finished ? (
              <p className="text-[19px] italic text-[#C5A059] py-3">
                A noite chegou. Esperamos você no salão.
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
                        className="w-px h-10 bg-[#C5A059]/40 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex-1 px-2 sm:px-3">
                      <span className="block text-[34px] sm:text-[40px] font-light text-[#F2EFE9] tabular-nums leading-none">
                        {item.value}
                      </span>
                      <span className="block mt-2 text-[13px] italic text-[#A3B18A] tracking-[0.06em]">
                        {item.label}
                      </span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
            )}
          </RevealSection>

          <GoldSectionDivider />

          {/* -----------------------------------------------------------------
              SEÇÃO 3: DETALHES DO EVENTO
             ----------------------------------------------------------------- */}
          <RevealSection
            id="detalhes"
            ariaLabelledBy="lounge-details-title"
            className="text-center py-2"
          >
            <p className="text-[14px] italic text-[#A3B18A] tracking-[0.05em]">
              Informações da recepção
            </p>
            <h2
              id="lounge-details-title"
              className="font-cinzel text-[22px] sm:text-[25px] tracking-[0.16em] uppercase text-[#F2EFE9] mt-1.5 mb-8"
            >
              Detalhes do Evento
            </h2>

            <div className="bg-[#1C2B1F] border border-[#C5A059]/35 px-6 py-8 sm:px-8 sm:py-9 space-y-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-7 border-b border-[#C5A059]/25">
                <div>
                  <p className="font-cinzel text-[11.5px] tracking-[0.22em] uppercase text-[#C5A059]">
                    Data
                  </p>
                  <p className="mt-1.5 text-[18.5px] text-[#F2EFE9] leading-snug">
                    {dateParts.fullDate}
                  </p>
                </div>
                <div>
                  <p className="font-cinzel text-[11.5px] tracking-[0.22em] uppercase text-[#C5A059]">
                    Horário
                  </p>
                  <p className="mt-1.5 text-[18.5px] text-[#F2EFE9] leading-snug">
                    Recepção às {dateParts.time}
                  </p>
                </div>
              </div>

              <div className="pb-7 border-b border-[#C5A059]/25">
                <p className="font-cinzel text-[11.5px] tracking-[0.22em] uppercase text-[#C5A059]">
                  Local
                </p>
                <p className="mt-1.5 text-[21px] font-medium text-[#F2EFE9]">
                  {localNome}
                </p>
                <p className="mt-1 text-[16px] text-[#A3B18A] leading-relaxed max-w-[340px] mx-auto">
                  {localEndereco}
                </p>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center justify-center px-5 py-2 bg-[#141F16] hover:bg-[#3A5A40] border border-[#C5A059]/50 text-[#F2EFE9] text-[14px] italic tracking-[0.05em] transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                >
                  Ver no Mapa
                </a>
              </div>

              <div>
                <p className="font-cinzel text-[11.5px] tracking-[0.22em] uppercase text-[#C5A059]">
                  Dress Code
                </p>
                <p className="mt-1.5 text-[20px] text-[#F2EFE9]">{dressCode}</p>
                <p className="mt-1 text-[15px] italic text-[#A3B18A]">
                  Sugerimos traje {dressCode.toLowerCase()} para a ocasião.
                </p>
              </div>
            </div>
          </RevealSection>

          <GoldSectionDivider />

          {/* -----------------------------------------------------------------
              SEÇÃO 4: CONFIRMAÇÃO DE PRESENÇA (RSVP) & CARTÃO DIGITAL
             ----------------------------------------------------------------- */}
          <RevealSection
            id="confirmacao"
            ariaLabelledBy="lounge-rsvp-title"
            className="py-2 scroll-mt-8"
          >
            <div className="text-center mb-8">
              <p className="text-[14px] italic text-[#A3B18A] tracking-[0.05em]">
                Lista exclusiva na portaria
              </p>
              <h2
                id="lounge-rsvp-title"
                className="font-cinzel text-[22px] sm:text-[25px] tracking-[0.16em] uppercase text-[#F2EFE9] mt-1.5"
              >
                {confirmacao ? 'Presença Confirmada' : 'Confirme sua Presença'}
              </h2>
            </div>

            {confirmacao ? (
              /* Cartão de Acesso Digital Dark / Ouro */
              <div
                role="status"
                aria-live="polite"
                className="bg-[#1C2B1F] border border-[#C5A059]/60 p-2.5"
              >
                <div className="border border-[#C5A059]/35 px-5 py-8 sm:px-8 text-center space-y-6">
                  <div className="space-y-1.5">
                    <span className="font-cinzel text-[11.5px] tracking-[0.26em] uppercase text-[#C5A059]">
                      Cartão de Acesso Digital · R · 45
                    </span>
                    <p className="text-[20px] text-[#F2EFE9]">
                      {confirmacao.titular.nome_completo}
                    </p>
                  </div>

                  <div className="bg-[#141F16] border border-[#C5A059]/45 py-5 px-4 space-y-2">
                    <p className="text-[13.5px] italic text-[#A3B18A]">
                      Código individual de entrada
                    </p>
                    <p className="font-cinzel text-[34px] sm:text-[38px] font-semibold tracking-[0.26em] text-[#C5A059] tabular-nums pl-[0.26em] leading-none">
                      {confirmacao.codigo_acesso}
                    </p>
                    <p className="pt-1 text-[15px] text-[#A3B18A]">
                      Apresente este código na recepção do evento
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyCode(confirmacao.codigo_acesso)}
                    className="inline-flex items-center justify-center px-7 py-2.5 bg-[#3A5A40] hover:bg-[#466B4D] border border-[#C5A059]/55 text-[#F2EFE9] text-[14px] tracking-[0.16em] uppercase transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                  >
                    {copiedCode ? 'Código Copiado' : 'Copiar Código'}
                  </button>

                  {confirmacao.registros.length > 1 && (
                    <div className="pt-4 border-t border-[#C5A059]/30 text-left space-y-2.5">
                      <p className="text-[14px] italic text-[#A3B18A] text-center">
                        Convidados confirmados neste convite (
                        {confirmacao.registros.length})
                      </p>
                      <ul className="divide-y divide-[#C5A059]/20">
                        {confirmacao.registros.map((reg) => (
                          <li
                            key={reg.id}
                            className="py-2 flex items-baseline justify-between gap-3 text-[16px]"
                          >
                            <div className="min-w-0">
                              <span className="text-[#F2EFE9] block truncate">
                                {reg.nome_completo}
                              </span>
                              <span className="text-[13.5px] italic text-[#A3B18A]">
                                {reg.faixa_etaria === 'crianca'
                                  ? 'Criança até 10 anos'
                                  : 'Adulto'}
                              </span>
                            </div>
                            <span className="font-cinzel text-[14px] tracking-[0.16em] text-[#C5A059] tabular-nums shrink-0">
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
                      className="text-[15px] italic text-[#A3B18A] hover:text-[#F2EFE9] underline underline-offset-4 decoration-[#C5A059]/50 transition-colors"
                    >
                      Confirmar outro convite
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Formulário RSVP Old Money integrado ao storage.ts */
              <form
                onSubmit={handleSubmitRsvp}
                noValidate
                className="bg-[#1C2B1F] border border-[#C5A059]/35 px-5 py-7 sm:px-8 sm:py-9 space-y-6"
              >
                {/* Nome Completo */}
                <div>
                  <label
                    htmlFor="lounge-nome"
                    className="block text-[15px] text-[#F2EFE9] mb-1.5"
                  >
                    Nome completo
                  </label>
                  <input
                    id="lounge-nome"
                    type="text"
                    autoComplete="name"
                    value={nomeCompleto}
                    onChange={(e) => {
                      setNomeCompleto(e.target.value);
                      if (errors.nomeCompleto) {
                        setErrors((prev) => ({ ...prev, nomeCompleto: null }));
                      }
                    }}
                    placeholder="Ex: Henrique Vasconcelos"
                    className="w-full h-11 bg-transparent border-b border-[#C5A059]/45 focus:border-[#C5A059] text-[#F2EFE9] placeholder:text-[#A3B18A]/55 placeholder:italic px-1 text-[17px] focus:outline-none transition-colors"
                  />
                  {errors.nomeCompleto && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[14.5px] italic text-[#E2B46A]"
                    >
                      {errors.nomeCompleto}
                    </p>
                  )}
                </div>

                {/* Telefone */}
                <div>
                  <label
                    htmlFor="lounge-telefone"
                    className="block text-[15px] text-[#F2EFE9] mb-1.5"
                  >
                    Telefone / WhatsApp
                  </label>
                  <input
                    id="lounge-telefone"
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
                    className="w-full h-11 bg-transparent border-b border-[#C5A059]/45 focus:border-[#C5A059] text-[#F2EFE9] placeholder:text-[#A3B18A]/55 placeholder:italic px-1 text-[17px] focus:outline-none transition-colors"
                  />
                  {errors.telefone && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[14.5px] italic text-[#E2B46A]"
                    >
                      {errors.telefone}
                    </p>
                  )}
                </div>

                {/* Faixa Etária */}
                <fieldset>
                  <legend className="block text-[15px] text-[#F2EFE9] mb-2">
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
                              ? 'bg-[#3A5A40] border-[#C5A059] text-[#F2EFE9] font-medium'
                              : 'bg-[#141F16] border-[#C5A059]/35 text-[#A3B18A] hover:border-[#C5A059]/70'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Acompanhantes */}
                <fieldset>
                  <legend className="block text-[15px] text-[#F2EFE9] mb-1">
                    Acompanhantes
                  </legend>
                  <p className="text-[14px] italic text-[#A3B18A] mb-3">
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
                              ? 'bg-[#3A5A40] border-[#C5A059] text-[#F2EFE9] font-medium'
                              : 'bg-[#141F16] border-[#C5A059]/35 text-[#A3B18A] hover:border-[#C5A059]/70'
                          }`}
                        >
                          {count}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Campos dinâmicos para acompanhantes */}
                {qtdAcompanhantes > 0 && (
                  <div className="space-y-4 pt-1">
                    {acompanhantes
                      .slice(0, qtdAcompanhantes)
                      .map((acomp, idx) => (
                        <div
                          key={idx}
                          className="bg-[#141F16] border border-[#C5A059]/35 p-4 space-y-3"
                        >
                          <div>
                            <label
                              htmlFor={`lounge-acomp-${idx}`}
                              className="block text-[14.5px] italic text-[#A3B18A] mb-1"
                            >
                              Nome completo do acompanhante {idx + 1}
                            </label>
                            <input
                              id={`lounge-acomp-${idx}`}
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
                              className="w-full h-10 bg-transparent border-b border-[#C5A059]/40 focus:border-[#C5A059] text-[#F2EFE9] placeholder:text-[#A3B18A]/50 placeholder:italic px-1 text-[16.5px] focus:outline-none"
                            />
                            {errors[`acomp_${idx}`] && (
                              <p
                                role="alert"
                                className="mt-1 text-[14px] italic text-[#E2B46A]"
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
                                      ? 'bg-[#3A5A40] border-[#C5A059] text-[#F2EFE9] font-medium'
                                      : 'bg-transparent border-[#C5A059]/35 text-[#A3B18A]'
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
                  <p role="alert" className="text-[15px] italic text-[#E2B46A]">
                    {errors.form}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 bg-[#3A5A40] hover:bg-[#466B4D] border border-[#C5A059]/60 text-[#F2EFE9] text-[15px] tracking-[0.16em] uppercase font-normal transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                  >
                    Confirmar Presença ({1 + qtdAcompanhantes}{' '}
                    {1 + qtdAcompanhantes === 1 ? 'pessoa' : 'pessoas'})
                  </button>
                </div>
              </form>
            )}
          </RevealSection>

          {/* Rodapé Editorial */}
          <footer className="mt-14 pt-7 border-t border-[#C5A059]/30 text-center space-y-1.5">
            <p className="font-cinzel text-[14px] tracking-[0.26em] text-[#C5A059]">
              {honoreeName} · 45 ANOS
            </p>
            <p className="text-[14px] italic text-[#A3B18A]">
              {dateParts.shortLine} · {localNome}
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
