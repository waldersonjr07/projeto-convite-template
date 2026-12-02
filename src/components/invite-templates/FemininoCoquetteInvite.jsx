import React, { useState, useEffect, useRef, useMemo } from 'react';
import { confirmarPresencaRsvp } from '../../lib/storage';
import { validateGuestName } from '../../utils/validators';
import {
  triggerCoquetteShimmer,
  prefersReducedMotion,
} from '../../utils/confetti';
import {
  CoquetteRibbonBow,
  CoquetteSectionDivider,
} from './CoquetteRibbonBow';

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
    return match[1];
  }
  return 'Sofia';
}

function parseEventDateParts(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return {
      weekday: 'Sábado',
      day: '19',
      month: 'Dezembro',
      year: '2026',
      time: '20h00',
      fullDate: 'Sábado, 19 de Dezembro de 2026',
      shortLine: '19 de Dezembro de 2026 · 20h00',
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

export default function FemininoCoquetteInvite({ evento }) {
  // Estado da animação de abertura do envelope: 'closed' -> 'opening' -> 'opened'
  const [envelopeStage, setEnvelopeStage] = useState('closed');

  // Contagem regressiva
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

  const localNome = evento?.config_visual?.local || 'Espaço Obza';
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

  // Trava rolagem do fundo enquanto o envelope inicial está fechado
  useEffect(() => {
    if (envelopeStage === 'closed') {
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
  }, [envelopeStage]);

  const handleOpenEnvelope = () => {
    if (envelopeStage !== 'closed') return;

    document.body.style.overflow = '';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });

    if (prefersReducedMotion()) {
      setEnvelopeStage('opened');
      return;
    }

    setEnvelopeStage('opening');
    window.setTimeout(() => {
      setEnvelopeStage('opened');
    }, 950);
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
      triggerCoquetteShimmer();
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

  const isOpening = envelopeStage === 'opening';

  return (
    <div className="min-h-screen bg-[#FDFBF9] md:bg-[#F5ECEF] md:py-12 md:px-6 text-[#3D3235] font-editorial selection:bg-[#F7E6EA] selection:text-[#3D3235]">
      {/* =====================================================================
          1. ABERTURA INTERATIVA — ENVELOPE COM LAÇO COQUETTE
         ===================================================================== */}
      {envelopeStage !== 'opened' && (
        <div
          role="button"
          tabIndex={0}
          aria-label={`Abrir convite de 15 anos de ${honoreeName}`}
          onClick={handleOpenEnvelope}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenEnvelope();
            }
          }}
          className={`fixed inset-0 z-50 bg-[#FDFBF9] md:bg-[#F5ECEF] flex flex-col items-center justify-center px-6 cursor-pointer select-none transition-opacity duration-700 ${
            isOpening ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {/* Moldura sutil de papelaria na tela cheia */}
          <div
            className="pointer-events-none fixed inset-4 sm:inset-7 border border-[#E8B4C2]/45"
            aria-hidden="true"
          />

          <div className="envelope-perspective w-full max-w-[330px] sm:max-w-[370px] md:max-w-[420px] flex flex-col items-center">
            {/* Corpo do Envelope */}
            <div className="relative w-full aspect-[4/2.85]">
              {/* Cartão interno deslizando para fora ao abrir */}
              <div
                className={`absolute inset-x-4 top-3 bottom-3 bg-[#FDFBF9] border border-[#E8B4C2]/65 flex flex-col items-center justify-center text-center px-4 transition-transform duration-700 ease-out ${
                  isOpening ? '-translate-y-12' : 'translate-y-0'
                }`}
              >
                <span className="font-script text-4xl text-[#3D3235] leading-none">
                  {honoreeName}
                </span>
                <span className="mt-1 text-xs italic tracking-[0.2em] uppercase text-[#7A6A6E]">
                  15 Anos
                </span>
              </div>

              {/* Base frontal do envelope */}
              <div className="absolute inset-0 bg-[#FBF4F5] border border-[#E8B4C2] shadow-[0_18px_45px_-28px_rgba(61,50,53,0.22)] overflow-hidden">
                {/* Dobras diagonais inferiores em linha ultrafina */}
                <svg
                  viewBox="0 0 400 285"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 285 L190 148 Q200 140 210 148 L400 285"
                    fill="#F7E6EA"
                    fillOpacity="0.42"
                    stroke="#E8B4C2"
                    strokeWidth="1"
                  />
                  <line
                    x1="0"
                    y1="0"
                    x2="168"
                    y2="132"
                    stroke="#E8B4C2"
                    strokeWidth="0.9"
                    strokeOpacity="0.65"
                  />
                  <line
                    x1="400"
                    y1="0"
                    x2="232"
                    y2="132"
                    stroke="#E8B4C2"
                    strokeWidth="0.9"
                    strokeOpacity="0.65"
                  />
                </svg>
              </div>

              {/* Aba superior triangular que abre para cima */}
              <div
                className={`envelope-flap absolute inset-x-0 top-0 h-[58%] z-10 ${
                  isOpening ? 'is-open' : ''
                }`}
              >
                <svg
                  viewBox="0 0 400 165"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_6px_12px_rgba(61,50,53,0.05)]"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0 L400 0 L206 156 Q200 161 194 156 Z"
                    fill="#FDFBF9"
                    stroke="#E8B4C2"
                    strokeWidth="1.1"
                  />
                </svg>
              </div>

              {/* Laço de fita rosa claro selando o envelope */}
              <div
                className={`absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-500 ease-out ${
                  isOpening
                    ? 'opacity-0 scale-75 -translate-y-8'
                    : 'opacity-100 scale-100'
                }`}
              >
                <div className="bg-[#FDFBF9]/90 rounded-full p-1.5">
                  <CoquetteRibbonBow
                    className="w-20 h-14 text-[#D495A6]"
                    strokeWidth={1.3}
                  />
                </div>
              </div>
            </div>

            {/* Legenda discreta em itálico */}
            <p
              className={`mt-9 text-[17px] italic font-light tracking-[0.04em] text-[#7A6A6E] transition-opacity duration-500 ${
                isOpening ? 'opacity-0' : 'opacity-100'
              }`}
            >
              Você foi convidado · Toque para abrir
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          CONTEÚDO PRINCIPAL DO CONVITE (PAPELARIA FINA COQUETTE)
         ===================================================================== */}
      <div
        className={`relative max-w-[540px] md:max-w-[560px] mx-auto px-6 sm:px-10 md:px-12 py-12 sm:py-16 md:py-14 md:bg-[#FDFBF9] md:border md:border-[#E8B4C2]/40 md:rounded-2xl md:shadow-[0_20px_60px_-15px_rgba(61,50,53,0.08)] transition-all duration-1000 ease-out ${
          envelopeStage === 'opened'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-6'
        }`}
      >
        {/* -------------------------------------------------------------------
            SEÇÃO 1: HERO
           ------------------------------------------------------------------- */}
        <header className="text-center pt-4 pb-6 sm:pt-8 sm:pb-8 flex flex-col items-center">
          <div className="coquette-bow-float mb-6">
            <CoquetteRibbonBow
              className="w-24 h-16 text-[#D495A6]"
              strokeWidth={1.2}
            />
          </div>

          <p className="text-[18px] sm:text-[19px] italic font-light text-[#7A6A6E] tracking-[0.02em]">
            Você está convidado para os 15 anos de
          </p>

          <h1 className="font-script text-7xl md:text-8xl font-normal text-[#3D3235] leading-tight mt-2">
            {honoreeName}
          </h1>

          <p className="font-editorial tracking-[0.25em] uppercase text-sm text-[#D495A6] mt-4 mb-7">
            15 Anos
          </p>

          {/* Data formatada com elegância entre fios ultrafinos */}
          <div className="w-full max-w-[320px] border-y border-[#E8B4C2]/70 py-3.5 px-3">
            <p className="text-[15px] uppercase tracking-[0.22em] text-[#7A6A6E] font-normal">
              {dateParts.weekday}
            </p>
            <p className="mt-1 text-[21px] sm:text-[23px] font-normal text-[#3D3235] tracking-[0.03em]">
              {dateParts.day} de {dateParts.month} de {dateParts.year}
            </p>
            <p className="mt-0.5 text-[16px] italic text-[#7A6A6E]">
              às {dateParts.time}
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToRsvp}
            className="mt-9 inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#F7E6EA] hover:bg-[#F2D7DF] border border-[#E8B4C2] text-[#3D3235] text-[16px] tracking-[0.08em] uppercase font-normal transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#D495A6]"
          >
            Confirmar Presença
          </button>
        </header>

        <CoquetteSectionDivider />

        {/* -------------------------------------------------------------------
            SEÇÃO 2: CONTAGEM REGRESSIVA (LINHAS FINAS, SEM CAIXAS PESADAS)
           ------------------------------------------------------------------- */}
        <RevealSection
          id="contagem"
          ariaLabelledBy="countdown-title"
          className="text-center py-2"
        >
          <p className="text-[15px] italic text-[#7A6A6E] tracking-[0.04em]">
            Falta pouco para celebrarmos
          </p>
          <h2
            id="countdown-title"
            className="font-script text-[42px] sm:text-[48px] text-[#3D3235] leading-tight mt-1 mb-7"
          >
            Contagem Regressiva
          </h2>

          {countdown.finished ? (
            <p className="text-[20px] italic text-[#D495A6] py-4">
              O grande dia chegou. Esperamos você no salão.
            </p>
          ) : (
            <div
              className="flex items-center justify-center max-w-[380px] mx-auto"
              aria-live="off"
            >
              {[
                { label: 'Dias', value: String(countdown.days).padStart(2, '0') },
                { label: 'Horas', value: String(countdown.hours).padStart(2, '0') },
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
                      className="w-px h-10 bg-[#E8B4C2]/75 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex-1 px-2 sm:px-3">
                    <span className="block text-[34px] sm:text-[40px] font-light text-[#3D3235] tabular-nums leading-none">
                      {item.value}
                    </span>
                    <span className="block mt-2 text-[13px] italic text-[#7A6A6E] tracking-[0.06em]">
                      {item.label}
                    </span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          )}
        </RevealSection>

        <CoquetteSectionDivider />

        {/* -------------------------------------------------------------------
            SEÇÃO 3: DETALHES DA FESTA
           ------------------------------------------------------------------- */}
        <RevealSection
          id="detalhes"
          ariaLabelledBy="details-title"
          className="text-center py-2"
        >
          <p className="text-[15px] italic text-[#7A6A6E] tracking-[0.04em]">
            Informações da recepção
          </p>
          <h2
            id="details-title"
            className="font-script text-[42px] sm:text-[48px] text-[#3D3235] leading-tight mt-1 mb-8"
          >
            Detalhes da Festa
          </h2>

          <div className="bg-[#F7E6EA]/35 border border-[#E8B4C2]/75 rounded-2xl px-6 py-8 sm:px-9 sm:py-10 space-y-7">
            {/* Data e Horário */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-7 border-b border-[#E8B4C2]/50">
              <div>
                <p className="text-[13px] uppercase tracking-[0.2em] text-[#D495A6] font-medium">
                  Data
                </p>
                <p className="mt-1.5 text-[19px] text-[#3D3235] leading-snug">
                  {dateParts.fullDate}
                </p>
              </div>
              <div>
                <p className="text-[13px] uppercase tracking-[0.2em] text-[#D495A6] font-medium">
                  Horário
                </p>
                <p className="mt-1.5 text-[19px] text-[#3D3235] leading-snug">
                  Recepção às {dateParts.time}
                </p>
              </div>
            </div>

            {/* Local + Ver no Mapa */}
            <div className="pb-7 border-b border-[#E8B4C2]/50">
              <p className="text-[13px] uppercase tracking-[0.2em] text-[#D495A6] font-medium">
                Local
              </p>
              <p className="mt-1.5 text-[22px] font-medium text-[#3D3235]">
                {localNome}
              </p>
              <p className="mt-1 text-[16px] text-[#7A6A6E] leading-relaxed max-w-[340px] mx-auto">
                {localEndereco}
              </p>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center px-5 py-2 rounded-full bg-[#FDFBF9] hover:bg-[#F7E6EA] border border-[#E8B4C2] text-[#3D3235] text-[14px] italic tracking-[0.04em] transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#D495A6]"
              >
                Ver no Mapa
              </a>
            </div>

            {/* Dress Code */}
            <div>
              <p className="text-[13px] uppercase tracking-[0.2em] text-[#D495A6] font-medium">
                Dress Code
              </p>
              <p className="mt-1.5 text-[21px] text-[#3D3235]">{dressCode}</p>
              <p className="mt-1 text-[15px] italic text-[#7A6A6E]">
                Sugerimos traje {dressCode.toLowerCase()} para compor a elegância da noite.
              </p>
            </div>
          </div>
        </RevealSection>

        <CoquetteSectionDivider />

        {/* -------------------------------------------------------------------
            SEÇÃO 4: CONFIRMAÇÃO DE PRESENÇA (RSVP) & CARTÃO DE ACESSO DIGITAL
           ------------------------------------------------------------------- */}
        <RevealSection
          id="confirmacao"
          ariaLabelledBy="rsvp-title"
          className="py-2 scroll-mt-8"
        >
          <div className="text-center mb-8">
            <p className="text-[15px] italic text-[#7A6A6E] tracking-[0.04em]">
              Será uma alegria contar com você
            </p>
            <h2
              id="rsvp-title"
              className="font-script text-[44px] sm:text-[50px] text-[#3D3235] leading-tight mt-1"
            >
              {confirmacao ? 'Presença Confirmada' : 'Confirme sua Presença'}
            </h2>
          </div>

          {confirmacao ? (
            /* Cartão de Acesso Digital pós-confirmação */
            <div
              role="status"
              aria-live="polite"
              className="bg-[#FDFBF9] border border-[#E8B4C2] rounded-2xl p-2 shadow-[0_18px_45px_-30px_rgba(61,50,53,0.2)]"
            >
              <div className="border border-[#E8B4C2]/60 rounded-xl px-6 py-8 sm:px-8 text-center space-y-6">
                <div className="flex flex-col items-center">
                  <CoquetteRibbonBow
                    className="w-14 h-10 text-[#D495A6] mb-2"
                    strokeWidth={1.3}
                  />
                  <p className="text-[14px] uppercase tracking-[0.2em] text-[#D495A6]">
                    Cartão de Acesso Digital
                  </p>
                  <p className="mt-1 text-[19px] text-[#3D3235]">
                    {confirmacao.titular.nome_completo}
                  </p>
                </div>

                {/* Código de Acesso em destaque */}
                <div className="bg-[#F7E6EA]/55 border border-[#E8B4C2]/80 rounded-xl py-5 px-4 space-y-2">
                  <p className="text-[13px] italic text-[#7A6A6E]">
                    Seu código individual na portaria
                  </p>
                  <p className="text-[38px] sm:text-[42px] font-semibold tracking-[0.26em] text-[#3D3235] tabular-nums pl-[0.26em] leading-none">
                    {confirmacao.codigo_acesso}
                  </p>
                  <p className="pt-1 text-[15px] text-[#7A6A6E]">
                    Apresente este código na recepção do evento
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyCode(confirmacao.codigo_acesso)}
                  className="inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-[#F7E6EA] hover:bg-[#F2D7DF] border border-[#D495A6]/70 text-[#3D3235] text-[15px] tracking-[0.08em] uppercase transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#D495A6]"
                >
                  {copiedCode ? 'Código Copiado' : 'Copiar Código'}
                </button>

                {/* Lista de acompanhantes registrados (se houver) */}
                {confirmacao.registros.length > 1 && (
                  <div className="pt-4 border-t border-[#E8B4C2]/55 text-left space-y-2.5">
                    <p className="text-[14px] italic text-[#7A6A6E] text-center">
                      Convidados confirmados neste convite ({confirmacao.registros.length})
                    </p>
                    <ul className="divide-y divide-[#E8B4C2]/40">
                      {confirmacao.registros.map((reg) => (
                        <li
                          key={reg.id}
                          className="py-2 flex items-baseline justify-between gap-3 text-[16px]"
                        >
                          <div className="min-w-0">
                            <span className="text-[#3D3235] block truncate">
                              {reg.nome_completo}
                            </span>
                            <span className="text-[13.5px] italic text-[#7A6A6E]">
                              {reg.faixa_etaria === 'crianca'
                                ? 'Criança até 10 anos'
                                : 'Adulto'}
                            </span>
                          </div>
                          <span className="text-[15px] font-medium tracking-[0.16em] text-[#7A6A6E] tabular-nums shrink-0">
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
                    className="text-[15px] italic text-[#7A6A6E] hover:text-[#3D3235] underline underline-offset-4 decoration-[#E8B4C2] transition-colors"
                  >
                    Confirmar outro convite
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Formulário RSVP Coquette integrado ao storage.ts */
            <form
              onSubmit={handleSubmitRsvp}
              noValidate
              className="bg-[#FDFBF9] border border-[#E8B4C2]/80 rounded-2xl px-6 py-7 sm:px-8 sm:py-9 space-y-6 shadow-[0_18px_45px_-34px_rgba(61,50,53,0.18)]"
            >
              {/* Nome Completo */}
              <div>
                <label
                  htmlFor="coquette-nome"
                  className="block text-[15px] text-[#3D3235] mb-1.5"
                >
                  Nome completo
                </label>
                <input
                  id="coquette-nome"
                  type="text"
                  autoComplete="name"
                  value={nomeCompleto}
                  onChange={(e) => {
                    setNomeCompleto(e.target.value);
                    if (errors.nomeCompleto) {
                      setErrors((prev) => ({ ...prev, nomeCompleto: null }));
                    }
                  }}
                  placeholder="Ex: Mariana Alves Ribeiro"
                  className="w-full h-11 bg-[#FDFBF9] border-b border-[#E8B4C2] focus:border-[#D495A6] text-[#3D3235] placeholder:text-[#7A6A6E]/55 placeholder:italic px-1 text-[17px] focus:outline-none transition-colors"
                />
                {errors.nomeCompleto && (
                  <p
                    role="alert"
                    className="mt-1.5 text-[14.5px] italic text-[#B85C75]"
                  >
                    {errors.nomeCompleto}
                  </p>
                )}
              </div>

              {/* Telefone */}
              <div>
                <label
                  htmlFor="coquette-telefone"
                  className="block text-[15px] text-[#3D3235] mb-1.5"
                >
                  Telefone / WhatsApp
                </label>
                <input
                  id="coquette-telefone"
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
                  className="w-full h-11 bg-[#FDFBF9] border-b border-[#E8B4C2] focus:border-[#D495A6] text-[#3D3235] placeholder:text-[#7A6A6E]/55 placeholder:italic px-1 text-[17px] focus:outline-none transition-colors"
                />
                {errors.telefone && (
                  <p
                    role="alert"
                    className="mt-1.5 text-[14.5px] italic text-[#B85C75]"
                  >
                    {errors.telefone}
                  </p>
                )}
              </div>

              {/* Faixa Etária */}
              <fieldset>
                <legend className="block text-[15px] text-[#3D3235] mb-2">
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
                        className={`py-2.5 px-3 rounded-full text-[15.5px] border transition-colors duration-200 ${
                          active
                            ? 'bg-[#F7E6EA] border-[#D495A6] text-[#3D3235] font-medium'
                            : 'bg-[#FDFBF9] border-[#E8B4C2]/70 text-[#7A6A6E] hover:border-[#D495A6]'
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
                <legend className="block text-[15px] text-[#3D3235] mb-1">
                  Acompanhantes
                </legend>
                <p className="text-[14px] italic text-[#7A6A6E] mb-3">
                  Informe apenas quem não recebeu este convite separadamente.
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
                        className={`h-10 rounded-full text-[16px] tabular-nums border transition-colors duration-200 ${
                          active
                            ? 'bg-[#F7E6EA] border-[#D495A6] text-[#3D3235] font-medium'
                            : 'bg-[#FDFBF9] border-[#E8B4C2]/70 text-[#7A6A6E] hover:border-[#D495A6]'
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
                  {acompanhantes.slice(0, qtdAcompanhantes).map((acomp, idx) => (
                    <div
                      key={idx}
                      className="bg-[#F7E6EA]/35 border border-[#E8B4C2]/70 rounded-xl p-4 space-y-3"
                    >
                      <div>
                        <label
                          htmlFor={`coquette-acomp-${idx}`}
                          className="block text-[14.5px] italic text-[#7A6A6E] mb-1"
                        >
                          Nome completo do acompanhante {idx + 1}
                        </label>
                        <input
                          id={`coquette-acomp-${idx}`}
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
                          className="w-full h-10 bg-transparent border-b border-[#E8B4C2] focus:border-[#D495A6] text-[#3D3235] placeholder:text-[#7A6A6E]/55 placeholder:italic px-1 text-[16.5px] focus:outline-none"
                        />
                        {errors[`acomp_${idx}`] && (
                          <p
                            role="alert"
                            className="mt-1 text-[14px] italic text-[#B85C75]"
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
                              className={`py-1.5 px-3 rounded-full text-[14.5px] border transition-colors duration-200 ${
                                active
                                  ? 'bg-[#FDFBF9] border-[#D495A6] text-[#3D3235] font-medium'
                                  : 'bg-transparent border-[#E8B4C2]/70 text-[#7A6A6E]'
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
                <p role="alert" className="text-[15px] italic text-[#B85C75]">
                  {errors.form}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-full bg-[#D495A6] hover:bg-[#C68396] text-[#FDFBF9] text-[16px] tracking-[0.1em] uppercase font-normal transition-colors duration-200 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#D495A6]"
                >
                  Confirmar Presença ({1 + qtdAcompanhantes}{' '}
                  {1 + qtdAcompanhantes === 1 ? 'pessoa' : 'pessoas'})
                </button>
              </div>
            </form>
          )}
        </RevealSection>

        {/* Rodapé delicado de papelaria */}
        <footer className="mt-14 pt-8 border-t border-[#E8B4C2]/55 text-center space-y-1.5">
          <p className="font-script text-[32px] text-[#3D3235] leading-none">
            {honoreeName} · 15 Anos
          </p>
          <p className="text-[14px] italic text-[#7A6A6E]">
            {dateParts.shortLine} · {localNome}
          </p>
        </footer>
      </div>
    </div>
  );
}
