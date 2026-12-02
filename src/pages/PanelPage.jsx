import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  listarEventosComResumo,
  buscarEventoPorSlug,
  listarConvidadosPorEvento,
  adicionarConvidadoAvulso,
  registrarCheckinConvidado,
  desfazerCheckinConvidado,
  marcarDuplicadoIgnorado,
  removerConvidado,
  restaurarDadosDemonstracao,
  formatarDataHoraEvento,
  formatarHorarioCheckin,
} from '../lib/storage';
import {
  normalizeForComparison,
  compareGuestNames,
} from '../utils/validators';
import { ObzaIcon, ObzaWordmark, ObzaBrand } from '../components/ObzaBrand';
import PanelAuthGate from '../components/panel/PanelAuthGate';
import EventsOverview from '../components/panel/EventsOverview';
import WalkInGuestModal from '../components/panel/WalkInGuestModal';

const AUTH_SESSION_KEY = 'obza_panel_auth_global';

export { ObzaIcon, ObzaWordmark, ObzaBrand };

function SearchIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  );
}

function PrinterIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" />
    </svg>
  );
}

function LockIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function ArrowLeftIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function PlusIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function CheckIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function CircleIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" />
    </svg>
  );
}

function MoreVerticalIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  );
}

function TrashIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function AlertIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function getOriginLabel(guest) {
  if (guest.confirmado_por === 'Portaria (Avulso)') {
    return 'Portaria (Avulso)';
  }
  const normName = normalizeForComparison(guest.nome_completo);
  const normConfirmedBy = normalizeForComparison(guest.confirmado_por);
  if (!guest.confirmado_por || normName === normConfirmedBy) {
    return 'Confirmação própria';
  }
  return `Confirmado por ${guest.confirmado_por}`;
}

export default function PanelPage() {
  const { slug } = useParams();

  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [eventosResumo, setEventosResumo] = useState([]);
  const [eventoAtual, setEventoAtual] = useState(null);
  const [convidados, setConvidados] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'waiting' | 'adults' | 'children' | 'duplicates'
  const [openMenuGuestId, setOpenMenuGuestId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState('');
  const [showDuplicateWarningModal, setShowDuplicateWarningModal] = useState(false);
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [alreadyUsedAlertGuest, setAlreadyUsedAlertGuest] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-main', '#08090A');
    root.style.setProperty('--text-primary', '#F7F8F8');
    document.title = eventoAtual
      ? `${eventoAtual.titulo} | Painel da Portaria`
      : 'Obza | Painel Geral da Portaria';
  }, [eventoAtual]);

  // Carrega lista geral de eventos ou os convidados filtrados por evento_id
  useEffect(() => {
    if (!isUnlocked) return;

    setOpenMenuGuestId(null);
    setPendingDeleteId(null);
    setConfirmResetDemo(false);
    setAlreadyUsedAlertGuest(null);

    if (!slug) {
      setEventoAtual(null);
      setConvidados([]);
      setEventosResumo(listarEventosComResumo());
      return;
    }

    setIsLoading(true);
    const found = buscarEventoPorSlug(slug);
    setEventoAtual(found);
    setSearchQuery('');
    setActiveFilter('all');

    if (found) {
      setConvidados(listarConvidadosPorEvento(found.id));
    } else {
      setConvidados([]);
    }
    setIsLoading(false);
  }, [slug, isUnlocked]);

  // Fecha menu discreto (⋮) ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!openMenuGuestId) return undefined;

    const handleGlobalClick = (e) => {
      if (!e.target.closest('[data-guest-menu-root="true"]')) {
        setOpenMenuGuestId(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuGuestId(null);
      }
    };

    document.addEventListener('mousedown', handleGlobalClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleGlobalClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuGuestId]);

  const showTemporaryFeedback = (message) => {
    setFeedbackNotice(message);
    setTimeout(() => {
      setFeedbackNotice((current) => (current === message ? '' : current));
    }, 3500);
  };

  const handleUnlock = () => {
    try {
      sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
    } catch {
      // Ignorar em ambientes com sessionStorage restrito
    }
    setIsUnlocked(true);
  };

  const handleLockPanel = () => {
    try {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignorar
    }
    setIsUnlocked(false);
  };

  const handleCheckInClick = (guest) => {
    if (!eventoAtual) return;
    setOpenMenuGuestId(null);
    setPendingDeleteId(null);

    const resultado = registrarCheckinConvidado(eventoAtual.id, guest.id);
    setConvidados(resultado.convidadosDoEvento);

    if (resultado.jaUtilizado && resultado.convidado) {
      setAlreadyUsedAlertGuest(resultado.convidado);
    }
  };

  const handleUndoCheckIn = (guestId) => {
    if (!eventoAtual) return;
    const updated = desfazerCheckinConvidado(eventoAtual.id, guestId);
    setConvidados(updated);
    setAlreadyUsedAlertGuest(null);
    setOpenMenuGuestId(null);
    showTemporaryFeedback('Check-in desfeito. Convidado voltou para Aguardando.');
  };

  const handleConfirmRemoveGuest = (guestId) => {
    if (!eventoAtual) return;
    const updated = removerConvidado(eventoAtual.id, guestId);
    setConvidados(updated);
    setPendingDeleteId(null);
    setOpenMenuGuestId(null);
  };

  const handleDismissDuplicate = (guest) => {
    if (!eventoAtual) return;
    const updated = marcarDuplicadoIgnorado(eventoAtual.id, guest.id);
    setConvidados(updated);
  };

  const handleAddWalkInGuest = (payload) => {
    if (!eventoAtual) return;
    const { convidado, convidadosDoEvento } = adicionarConvidadoAvulso(
      eventoAtual.id,
      payload
    );
    setConvidados(convidadosDoEvento);
    setShowWalkInModal(false);
    showTemporaryFeedback(
      convidado.checkin_em
        ? `${convidado.nome_completo} cadastrado e liberado na portaria (Código ${convidado.codigo_acesso}).`
        : `${convidado.nome_completo} adicionado à lista (Código ${convidado.codigo_acesso}).`
    );
  };

  const handleResetDemo = () => {
    if (!eventoAtual) return;
    const seeded = restaurarDadosDemonstracao(eventoAtual.id);
    setConvidados(seeded);
    setConfirmResetDemo(false);
    setPendingDeleteId(null);
    setOpenMenuGuestId(null);
    showTemporaryFeedback('Dados demonstrativos deste evento restaurados com sucesso.');
  };

  // Análise de duplicidade em 2 níveis ('exact' e 'probable'), respeitando duplicado_ignorado
  const duplicateAnalysisById = useMemo(() => {
    const analysisMap = new Map();

    convidados.forEach((g) => {
      analysisMap.set(g.id, {
        level: null,
        partnerIds: [],
      });
    });

    for (let i = 0; i < convidados.length; i += 1) {
      for (let j = i + 1; j < convidados.length; j += 1) {
        const guestA = convidados[i];
        const guestB = convidados[j];

        if (guestA.duplicado_ignorado || guestB.duplicado_ignorado) {
          continue;
        }

        const matchLevel = compareGuestNames(
          guestA.nome_completo,
          guestB.nome_completo
        );
        if (!matchLevel) continue;

        const entryA = analysisMap.get(guestA.id);
        const entryB = analysisMap.get(guestB.id);

        entryA.partnerIds.push(guestB.id);
        entryB.partnerIds.push(guestA.id);

        if (entryA.level !== 'exact') {
          entryA.level = matchLevel;
        }
        if (entryB.level !== 'exact') {
          entryB.level = matchLevel;
        }
      }
    }

    return analysisMap;
  }, [convidados]);

  // Lista enriquecida e ordenada de A a Z
  const sortedGuests = useMemo(() => {
    return [...convidados]
      .map((guest) => {
        const dupInfo = duplicateAnalysisById.get(guest.id) || {
          level: null,
          partnerIds: [],
        };
        const isChild = guest.faixa_etaria === 'crianca';
        const checkedIn = Boolean(guest.checkin_em);
        const originLabel = getOriginLabel(guest);

        let duplicateBadgeLabel = null;
        if (dupInfo.level === 'exact') {
          duplicateBadgeLabel = 'Nome repetido';
        } else if (dupInfo.level === 'probable') {
          duplicateBadgeLabel = 'Nome similar';
        }

        return {
          ...guest,
          isChild,
          checkedIn,
          ageBadge: isChild ? 'Criança' : 'Adulto',
          originLabel,
          checkinTimeLabel: formatarHorarioCheckin(guest.checkin_em),
          isDuplicate: Boolean(dupInfo.level),
          duplicateLevel: dupInfo.level,
          duplicateBadgeLabel,
          duplicatePartnerIds: dupInfo.partnerIds,
        };
      })
      .sort((a, b) => a.nome_completo.localeCompare(b.nome_completo, 'pt-BR'));
  }, [convidados, duplicateAnalysisById]);

  // Indicadores dos 4 cards do topo + contadores de filtro
  const stats = useMemo(() => {
    const total = sortedGuests.length;
    const children = sortedGuests.filter((g) => g.isChild).length;
    const adults = total - children;
    const checkedIn = sortedGuests.filter((g) => g.checkedIn).length;
    const waiting = total - checkedIn;
    const duplicateEntries = sortedGuests.filter((g) => g.isDuplicate);
    const uniqueDuplicateNames = Array.from(
      new Set(duplicateEntries.map((g) => g.nome_completo))
    );
    const checkInPercentage =
      total > 0 ? Math.round((checkedIn / total) * 100) : 0;

    return {
      total,
      adults,
      children,
      checkedIn,
      waiting,
      checkInPercentage,
      duplicateRecordsCount: duplicateEntries.length,
      uniqueDuplicateNames,
    };
  }, [sortedGuests]);

  const handlePrintRequest = () => {
    if (stats.duplicateRecordsCount > 0) {
      setShowDuplicateWarningModal(true);
    } else {
      window.print();
    }
  };

  const handleReviewDuplicatesFromModal = () => {
    setShowDuplicateWarningModal(false);
    setActiveFilter('duplicates');
    setTimeout(() => {
      const headingEl = document.getElementById('guest-list-heading');
      if (headingEl) {
        headingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handlePrintAnywayFromModal = () => {
    setShowDuplicateWarningModal(false);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Busca instantânea (nome, quem confirmou ou código de acesso) + filtro ativo
  const filteredGuests = useMemo(() => {
    const normalizedQuery = normalizeForComparison(searchQuery);

    return sortedGuests.filter((guest) => {
      if (activeFilter === 'waiting' && guest.checkedIn) return false;
      if (activeFilter === 'adults' && guest.isChild) return false;
      if (activeFilter === 'children' && !guest.isChild) return false;
      if (activeFilter === 'duplicates' && !guest.isDuplicate) return false;

      if (!normalizedQuery) return true;

      const matchName = normalizeForComparison(guest.nome_completo).includes(
        normalizedQuery
      );
      const matchConfirmedBy = normalizeForComparison(
        guest.confirmado_por
      ).includes(normalizedQuery);
      const matchOrigin = normalizeForComparison(guest.originLabel).includes(
        normalizedQuery
      );
      const matchCode = normalizeForComparison(guest.codigo_acesso).includes(
        normalizedQuery
      );

      return matchName || matchConfirmedBy || matchOrigin || matchCode;
    });
  }, [sortedGuests, activeFilter, searchQuery]);

  // 1. Trava de senha unificada do Painel Geral
  if (!isUnlocked) {
    return <PanelAuthGate onUnlock={handleUnlock} />;
  }

  // 2. Tela A: Tela Inicial do Painel Geral (Lista de Eventos)
  if (!slug) {
    return (
      <EventsOverview
        eventos={eventosResumo}
        onLockPanel={handleLockPanel}
      />
    );
  }

  // 3. Fallback caso o slug da URL não exista
  if (!eventoAtual) {
    return (
      <main className="min-h-screen bg-[#08090A] text-[#F7F8F8] flex items-center justify-center px-6 py-16 font-sans font-normal">
        <div className="max-w-md w-full bg-[#111214] border border-[#1F2125] rounded-xl p-7 sm:p-8">
          <h1 className="text-xl sm:text-2xl font-medium text-[#F7F8F8] tracking-[-0.03em] leading-tight mb-3">
            Evento não encontrado
          </h1>
          <p className="text-[13.5px] text-[#8A8F98] font-normal leading-relaxed mb-6">
            Não encontramos um evento cadastrado para o identificador informado.
          </p>
          <Link
            to="/painel"
            className="inline-flex items-center justify-center gap-2 w-full h-9 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] hover:border-[#434854] text-[#F7F8F8] font-medium text-[13.5px] rounded-lg transition-colors duration-100"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Voltar aos Eventos</span>
          </Link>
        </div>
      </main>
    );
  }

  const filterButtons = [
    { id: 'all', label: 'Todos', count: stats.total },
    { id: 'waiting', label: 'Aguardando', count: stats.waiting },
    { id: 'adults', label: 'Adultos', count: stats.adults },
    { id: 'children', label: 'Crianças', count: stats.children },
    { id: 'duplicates', label: 'Repetidos', count: stats.duplicateRecordsCount },
  ];

  const dataEventoFormatada = formatarDataHoraEvento(eventoAtual.data_evento);

  // 4. Tela B: Tela do Evento (Portaria) filtrada exclusivamente por evento_id
  return (
    <div
      data-ui="true"
      className="panel-print-root min-h-screen bg-[#08090A] text-[#F7F8F8] font-sans font-normal selection:bg-[#2E3138] selection:text-[#F7F8F8]"
    >
      {/* =====================================================================
          INTERFACE OPERACIONAL EM TELA (Oculta na impressão A4 via .no-print)
         ===================================================================== */}
      <div className="no-print">
        {/* Cabeçalho Operacional com ← Voltar aos Eventos e + Convidado Avulso */}
        <header className="bg-[#111214] border-b border-[#1F2125]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-5 sm:py-6">
            {/* Ajuste 1: Botão ← Voltar aos Eventos no topo esquerdo */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <Link
                to="/painel"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 -ml-1 bg-[#16181C] hover:bg-[#1C1E23] border border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8] text-[12.5px] font-medium rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#434854]"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Voltar aos Eventos</span>
              </Link>

              <ObzaBrand
                iconClassName="w-4 h-4 text-[#FFFFFF]"
                wordmarkClassName="h-3.5 w-auto text-[#FFFFFF]"
                className="inline-flex items-center gap-2 text-[#FFFFFF]"
              />
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-[#F7F8F8] leading-tight tracking-[-0.03em]">
                  {eventoAtual.titulo}
                </h1>

                <p className="mt-1 text-[13px] text-[#8A8F98] font-normal">
                  {dataEventoFormatada}
                  {eventoAtual.config_visual?.local
                    ? ` • ${eventoAtual.config_visual.local}`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-end shrink-0">
                {/* Ajuste 3: Botão + Convidado Avulso ao lado de Imprimir Lista da Portaria */}
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(true)}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-medium text-[13px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Convidado Avulso</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintRequest}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 h-9 px-3.5 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] hover:border-[#434854] text-[#F7F8F8] font-medium text-[13px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#434854]"
                >
                  <PrinterIcon className="w-4 h-4 text-[#8A8F98]" />
                  <span>Imprimir Lista da Portaria</span>
                </button>

                <button
                  type="button"
                  onClick={handleLockPanel}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3 bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] hover:bg-[#16181C] text-[#8A8F98] hover:text-[#F7F8F8] font-normal text-[13px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#434854]"
                >
                  <LockIcon className="w-4 h-4 text-[#8A8F98]" />
                  <span>Sair / Bloquear</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-5 sm:px-8 py-6 space-y-5">
          {/* 1. Placar em Tempo Real (4 cards preservados intactos) */}
          <section aria-label="Placar de convidados em tempo real">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-xl p-4 flex flex-col justify-between transition-colors duration-100">
                <span className="text-[12.5px] font-normal text-[#8A8F98]">
                  Total Confirmados
                </span>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl sm:text-3xl font-medium text-[#F7F8F8] tabular-nums leading-none tracking-[-0.03em]">
                    {stats.total}
                  </span>
                  <span className="text-[12px] text-[#8A8F98]">na lista</span>
                </div>
              </div>

              <div className="bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-xl p-4 flex flex-col justify-between transition-colors duration-100">
                <span className="text-[12.5px] font-normal text-[#8A8F98]">
                  Adultos
                </span>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl sm:text-3xl font-medium text-[#F7F8F8] tabular-nums leading-none tracking-[-0.03em]">
                    {stats.adults}
                  </span>
                  <span className="text-[11.5px] px-1.5 py-0.5 bg-[#16181C] text-[#8A8F98] border border-[#1F2125] rounded">
                    Integral
                  </span>
                </div>
              </div>

              <div className="bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-xl p-4 flex flex-col justify-between transition-colors duration-100">
                <span className="text-[12.5px] font-normal text-[#8A8F98]">
                  Crianças (até 10 anos)
                </span>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl sm:text-3xl font-medium text-[#F7F8F8] tabular-nums leading-none tracking-[-0.03em]">
                    {stats.children}
                  </span>
                  <span className="text-[11.5px] px-1.5 py-0.5 bg-[#16181C] text-[#8A8F98] border border-[#1F2125] rounded">
                    Infantil
                  </span>
                </div>
              </div>

              <div className="bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-xl p-4 flex flex-col justify-between transition-colors duration-100 relative overflow-hidden">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-normal text-[#8A8F98]">
                      Check-ins realizados
                    </span>
                    <span className="text-[12px] font-medium text-emerald-400 tabular-nums">
                      {stats.checkInPercentage}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between">
                    <span className="text-2xl sm:text-3xl font-medium text-emerald-400 tabular-nums leading-none tracking-[-0.03em]">
                      {stats.checkedIn}
                    </span>
                    <span className="text-[12px] text-[#8A8F98] tabular-nums">
                      faltam {stats.waiting}
                    </span>
                  </div>
                </div>

                <div className="mt-3 w-full h-1 bg-[#1F2125] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-100"
                    style={{ width: `${stats.checkInPercentage}%` }}
                    role="progressbar"
                    aria-valuenow={stats.checkedIn}
                    aria-valuemin="0"
                    aria-valuemax={stats.total}
                    aria-label={`Progresso de check-ins: ${stats.checkInPercentage}%`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Aviso sutil de nomes repetidos para revisão (Âmbar suave) */}
          {stats.duplicateRecordsCount > 0 && (
            <section
              aria-label="Revisão de nomes repetidos na lista"
              role="status"
              className="bg-[#111214] border border-amber-500/25 hover:border-amber-500/35 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-100"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full bg-amber-400/80 shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[13.5px] font-medium text-[#F7F8F8]">
                    Encontramos {stats.uniqueDuplicateNames.length}{' '}
                    {stats.uniqueDuplicateNames.length === 1
                      ? 'nome repetido'
                      : 'nomes repetidos'}{' '}
                    para revisão
                  </h2>
                </div>
                <p className="text-[13px] text-[#8A8F98] font-normal leading-relaxed pl-4">
                  Em revisão:{' '}
                  <span className="font-medium text-amber-400">
                    {stats.uniqueDuplicateNames.join(', ')}
                  </span>
                  . Compare quem confirmou cada registro, remova a sobra ou marque como não repetido.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setActiveFilter((prev) =>
                    prev === 'duplicates' ? 'all' : 'duplicates'
                  )
                }
                className="shrink-0 h-8 px-3 bg-amber-500/10 border border-amber-500/25 text-amber-400 hover:bg-amber-500/20 font-medium text-[13px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber-400"
              >
                {activeFilter === 'duplicates'
                  ? 'Mostrar Todos os Convidados'
                  : `Revisar Repetidos (${stats.duplicateRecordsCount})`}
              </button>
            </section>
          )}

          {/* 3. Barra de Busca Instantânea e Filtros Rápidos (+ Pílula Aguardando) */}
          <section
            aria-label="Busca e filtros da lista"
            className="bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-xl p-3 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between transition-colors duration-100"
          >
            <div className="relative flex-1">
              <label htmlFor="guest-search" className="sr-only">
                Buscar por nome, responsável pela confirmação ou código de acesso
              </label>
              <SearchIcon className="w-4 h-4 text-[#8A8F98] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="guest-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar convidado, quem confirmou ou código (ex: SF7K2M)..."
                className="w-full h-8 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 pl-9 pr-16 text-[13.5px] font-normal focus:bg-[#111214] focus:outline-none focus:border-[#434854] transition-colors duration-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-[#16181C] border border-[#23262C] hover:border-[#2E3138] rounded text-[12px] text-[#8A8F98] hover:text-[#F7F8F8] transition-colors duration-100"
                >
                  Limpar
                </button>
              )}
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filtros por categoria"
            >
              {filterButtons.map((btn) => {
                const isActive = activeFilter === btn.id;
                const isDuplicateBtn = btn.id === 'duplicates';
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setActiveFilter(btn.id)}
                    className={`h-8 px-3 text-[13px] font-medium tabular-nums rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 ${
                      isDuplicateBtn && btn.count > 0
                        ? isActive
                          ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 focus-visible:outline-amber-400'
                          : 'bg-amber-500/10 border border-amber-500/25 text-amber-400 hover:bg-amber-500/15 focus-visible:outline-amber-400'
                        : isActive
                        ? 'bg-[#22242A] border border-[#343841] text-[#F7F8F8] focus-visible:outline-[#434854]'
                        : 'bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] hover:bg-[#16181C] text-[#8A8F98] hover:text-[#F7F8F8] focus-visible:outline-[#434854]'
                    }`}
                  >
                    {btn.label}{' '}
                    <span className="opacity-75 ml-0.5">({btn.count})</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Aviso de feedback operacional */}
          {feedbackNotice && (
            <div
              role="status"
              className="bg-[#111214] border border-emerald-500/30 rounded-lg text-[#F7F8F8] px-4 py-2.5 text-[13px] font-normal"
            >
              {feedbackNotice}
            </div>
          )}

          {/* 4. Lista Alfabética da Portaria (A a Z) */}
          <section aria-labelledby="guest-list-heading" className="space-y-2.5">
            <div className="flex items-baseline justify-between px-1">
              <h2
                id="guest-list-heading"
                className="text-[14px] font-medium text-[#F7F8F8] tracking-[-0.01em]"
              >
                Lista Alfabética da Portaria (A a Z)
              </h2>
              <span className="text-[12.5px] text-[#8A8F98] font-normal tabular-nums">
                Exibindo {filteredGuests.length} de {stats.total}
              </span>
            </div>

            {isLoading ? (
              <div className="bg-[#111214] border border-[#1F2125] rounded-xl p-8 text-center text-[13.5px] text-[#8A8F98]">
                Carregando lista da portaria...
              </div>
            ) : filteredGuests.length === 0 ? (
              <div className="bg-[#111214] border border-[#1F2125] rounded-xl p-8 text-center space-y-3">
                <p className="text-[14px] text-[#F7F8F8] font-medium">
                  Nenhum convidado encontrado com os filtros atuais.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {(searchQuery || activeFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveFilter('all');
                      }}
                      className="h-8 px-3.5 bg-[#16181C] border border-[#1F2125] hover:border-[#2E3138] text-[#F7F8F8] text-[13px] font-medium rounded-lg transition-colors duration-100"
                    >
                      Limpar busca e filtros
                    </button>
                  )}
                  {stats.total === 0 && (
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="h-8 px-3.5 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] text-[#F7F8F8] text-[13px] font-medium rounded-lg transition-colors duration-100"
                    >
                      Carregar dados de exemplo
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#111214] border border-[#1F2125] rounded-xl divide-y divide-[#1F2125]">
                <ul
                  aria-label="Convidados confirmados"
                  className="divide-y divide-[#1F2125]"
                >
                  {filteredGuests.map((guest, idx) => {
                    const isConfirmingDelete = pendingDeleteId === guest.id;
                    const isMenuOpen = openMenuGuestId === guest.id;
                    const isFirst = idx === 0;
                    const isLast = idx === filteredGuests.length - 1;

                    return (
                      <li
                        key={guest.id}
                        className={`px-4 py-2.5 transition-colors duration-100 ${
                          isFirst ? 'rounded-t-xl' : ''
                        } ${isLast ? 'rounded-b-xl' : ''} ${
                          guest.isDuplicate
                            ? 'bg-amber-500/[0.02] hover:bg-amber-500/[0.05]'
                            : guest.checkedIn
                            ? 'bg-emerald-500/[0.02] hover:bg-[#16181C]'
                            : 'bg-[#111214] hover:bg-[#16181C]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
                          {/* Informações do convidado */}
                          <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span
                                className={`text-[14px] font-medium truncate transition-colors duration-100 ${
                                  guest.checkedIn
                                    ? 'line-through text-[#8A8F98]'
                                    : 'text-[#F7F8F8]'
                                }`}
                              >
                                {guest.nome_completo}
                              </span>

                              {/* Badge de Faixa Etária */}
                              <span className="inline-flex items-center px-2 py-0.5 text-[12px] font-normal rounded bg-[#16181C] text-[#8A8F98] border border-[#1F2125]">
                                {guest.ageBadge}
                              </span>

                              {/* Código de Acesso discreto */}
                              {guest.codigo_acesso && (
                                <span
                                  title="Código de acesso na portaria"
                                  className="inline-flex items-center px-1.5 py-0.5 text-[11.5px] font-mono rounded bg-[#08090A] text-[#8A8F98] border border-[#1F2125] tracking-wider"
                                >
                                  {guest.codigo_acesso}
                                </span>
                              )}

                              {/* Badge de Check-in Concluído */}
                              {guest.checkedIn && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[12px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded">
                                  <CheckIcon className="w-3.5 h-3.5" />
                                  Presente
                                  {guest.checkinTimeLabel && (
                                    <span className="opacity-80 tabular-nums">
                                      • {guest.checkinTimeLabel}
                                    </span>
                                  )}
                                </span>
                              )}

                              {/* Badge sutil de Nome Repetido */}
                              {guest.isDuplicate && guest.duplicateBadgeLabel && (
                                <span className="inline-flex items-center px-2 py-0.5 text-[12px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/25 rounded">
                                  {guest.duplicateBadgeLabel}
                                </span>
                              )}
                            </div>

                            <span className="hidden sm:inline text-[#2E3138] text-xs select-none">
                              •
                            </span>

                            <p className="text-[13px] text-[#8A8F98] font-normal truncate">
                              {guest.originLabel}
                            </p>
                          </div>

                          {/* Ajuste 2: Apenas Check-in em destaque + Remover protegido em ícone discreto (⋮) */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-2 sm:pt-0 border-t border-[#1F2125] sm:border-0 w-full sm:w-auto justify-end shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCheckInClick(guest)}
                              aria-pressed={guest.checkedIn}
                              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 h-8 px-3 text-[13px] font-medium rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 ${
                                guest.checkedIn
                                  ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 focus-visible:outline-emerald-400'
                                  : 'bg-[#22242A] border border-[#343841] hover:border-[#434854] text-[#F7F8F8] hover:bg-[#2A2D35] focus-visible:outline-[#434854]'
                              }`}
                            >
                              {guest.checkedIn ? (
                                <>
                                  <CheckIcon className="w-4 h-4 text-emerald-400" />
                                  <span>Check-in Feito</span>
                                </>
                              ) : (
                                <>
                                  <CircleIcon className="w-4 h-4 text-[#8A8F98]" />
                                  <span>Check-in</span>
                                </>
                              )}
                            </button>

                            {guest.isDuplicate && (
                              <button
                                type="button"
                                onClick={() => handleDismissDuplicate(guest)}
                                className="inline-flex items-center justify-center h-8 px-2.5 text-[13px] font-normal bg-amber-500/10 border border-amber-500/25 text-amber-400 hover:bg-amber-500/20 rounded-lg transition-colors duration-100 shrink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-amber-400"
                                aria-label={`Dispensar aviso de nome repetido para ${guest.nome_completo}`}
                              >
                                Não é repetido
                              </button>
                            )}

                            {isConfirmingDelete ? (
                              <div
                                className="flex items-center gap-1 bg-[#16181C] border border-red-500/35 rounded-lg p-0.5 shrink-0"
                                role="group"
                                aria-label={`Confirmar remoção de ${guest.nome_completo}`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleConfirmRemoveGuest(guest.id)
                                  }
                                  className="h-7 px-2.5 text-[12px] font-medium bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-md transition-colors duration-100"
                                >
                                  Remover
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(null)}
                                  className="h-7 px-2 text-[12px] font-normal bg-transparent text-[#8A8F98] hover:text-[#F7F8F8] rounded-md transition-colors duration-100"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <div
                                className="relative"
                                data-guest-menu-root="true"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenMenuGuestId((prev) =>
                                      prev === guest.id ? null : guest.id
                                    )
                                  }
                                  aria-label={`Mais ações para ${guest.nome_completo}`}
                                  aria-expanded={isMenuOpen}
                                  aria-haspopup="menu"
                                  className="inline-flex items-center justify-center w-8 h-8 text-[#8A8F98] hover:text-[#F7F8F8] hover:bg-[#16181C] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#434854]"
                                >
                                  <MoreVerticalIcon className="w-4 h-4" />
                                </button>

                                {isMenuOpen && (
                                  <div
                                    role="menu"
                                    className="absolute right-0 mt-1 w-44 bg-[#16181C] border border-[#2E3138] rounded-lg shadow-xl py-1 z-30"
                                  >
                                    {guest.checkedIn && (
                                      <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() =>
                                          handleUndoCheckIn(guest.id)
                                        }
                                        className="w-full px-3 py-1.5 text-left text-[12.5px] text-[#8A8F98] hover:text-[#F7F8F8] hover:bg-[#22242A] transition-colors duration-100"
                                      >
                                        Desfazer check-in
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setOpenMenuGuestId(null);
                                        setPendingDeleteId(guest.id);
                                      }}
                                      className="w-full px-3 py-1.5 text-left text-[12.5px] text-red-400 hover:bg-red-500/15 flex items-center gap-2 transition-colors duration-100"
                                    >
                                      <TrashIcon className="w-3.5 h-3.5" />
                                      <span>Remover da lista</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </main>

        {/* Rodapé Operacional */}
        <footer className="mt-12 bg-[#111214] border-t border-[#1F2125] py-6">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {!confirmResetDemo ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetDemo(true)}
                  className="h-8 px-3 text-[13px] font-normal text-[#8A8F98] hover:text-[#F7F8F8] bg-[#16181C] border border-[#1F2125] hover:border-[#2E3138] rounded-lg transition-colors duration-100"
                >
                  Restaurar dados de exemplo
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 bg-[#16181C] border border-[#1F2125] rounded-lg p-1.5">
                  <span className="text-[12.5px] text-[#F7F8F8] px-2">
                    Restaurar os convidados fictícios deste evento?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="h-7 px-2.5 text-[12px] font-medium bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] text-[#F7F8F8] rounded-md transition-colors duration-100"
                  >
                    Sim, restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetDemo(false)}
                    className="h-7 px-2.5 text-[12px] font-normal bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8] rounded-md transition-colors duration-100"
                  >
                    Cancelar
                  </button>
                </div>
              )}

              <Link
                to={`/c/${eventoAtual.slug}`}
                className="text-[13px] font-normal text-[#8A8F98] hover:text-[#F7F8F8] transition-colors duration-100"
              >
                Abrir link do convite (/c/{eventoAtual.slug})
              </Link>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5 text-[12.5px] text-[#8A8F98]">
              <a
                href="https://obza.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#8A8F98] hover:text-[#FFFFFF] transition-colors duration-100"
              >
                <span>Feito por</span>
                <ObzaWordmark className="h-2.5 w-auto text-[#F7F8F8] inline-block" />
              </a>
            </div>
          </div>
        </footer>

        {/* Modal de Alerta Visual Claro: Convite Já Utilizado (Ajuste 2) */}
        {alreadyUsedAlertGuest && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 print:hidden"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="already-used-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAlreadyUsedAlertGuest(null);
            }}
          >
            <div className="bg-[#111214] border border-amber-500/40 rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4 text-left">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <AlertIcon className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h3
                    id="already-used-title"
                    className="text-base font-medium text-[#F7F8F8] tracking-[-0.02em]"
                  >
                    Convite já utilizado na portaria
                  </h3>
                  <p className="text-[12px] text-amber-400 font-medium">
                    Atenção: entrada já registrada anteriormente
                  </p>
                </div>
              </div>

              <div className="bg-[#08090A] border border-[#1F2125] rounded-lg p-3.5 space-y-1.5 text-[13px]">
                <p className="text-[#F7F8F8] font-medium">
                  {alreadyUsedAlertGuest.nome_completo}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#8A8F98]">
                  <span>
                    Código:{' '}
                    <strong className="font-mono text-[#F7F8F8]">
                      {alreadyUsedAlertGuest.codigo_acesso}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>
                    Check-in às{' '}
                    <strong className="text-emerald-400 tabular-nums">
                      {formatarHorarioCheckin(alreadyUsedAlertGuest.checkin_em)}
                    </strong>
                  </span>
                </div>
              </div>

              <p className="text-[13px] text-[#8A8F98] leading-relaxed">
                Confirme com o convidado antes de liberar uma nova entrada. Se o check-in anterior tiver sido marcado por engano, você pode desfazê-lo abaixo.
              </p>

              <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setAlreadyUsedAlertGuest(null)}
                  className="flex-1 h-9 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] text-[#F7F8F8] font-medium text-[13px] rounded-lg transition-colors duration-100"
                >
                  Entendi (manter check-in)
                </button>
                <button
                  type="button"
                  onClick={() => handleUndoCheckIn(alreadyUsedAlertGuest.id)}
                  className="h-9 px-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-normal text-[13px] rounded-lg transition-colors duration-100"
                >
                  Desfazer check-in
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Convidado Avulso (Ajuste 3) */}
        <WalkInGuestModal
          isOpen={showWalkInModal}
          onClose={() => setShowWalkInModal(false)}
          onConfirm={handleAddWalkInGuest}
        />

        {/* Modal de revisão suave antes de imprimir com nomes repetidos */}
        {showDuplicateWarningModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 print:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="duplicate-modal-title"
          >
            <div className="bg-[#111214] border border-amber-500/25 rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4 text-left">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shrink-0"
                  aria-hidden="true"
                />
                <h3
                  id="duplicate-modal-title"
                  className="text-lg font-medium text-[#F7F8F8] tracking-[-0.02em]"
                >
                  Nomes repetidos para revisão
                </h3>
              </div>

              <p className="text-[13.5px] text-[#8A8F98] font-normal leading-relaxed">
                Ainda existem{' '}
                <span className="font-medium text-amber-400">
                  {stats.duplicateRecordsCount} registros
                </span>{' '}
                com nome repetido ({stats.uniqueDuplicateNames.join(', ')}). Deseja revisar antes de imprimir a folha da portaria?
              </p>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  autoFocus
                  onClick={handleReviewDuplicatesFromModal}
                  className="flex-1 h-9 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] hover:border-[#434854] text-[#F7F8F8] font-medium text-[13.5px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#434854]"
                >
                  Revisar nomes repetidos
                </button>
                <button
                  type="button"
                  onClick={handlePrintAnywayFromModal}
                  className="h-9 px-4 bg-[#16181C] border border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8] font-normal text-[13.5px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#434854]"
                >
                  Imprimir mesmo assim
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          FOLHA A4 DE IMPRESSÃO DA PORTARIA (Exibida exclusivamente no @media print)
         ===================================================================== */}
      <div className="only-print hidden bg-white text-[#111111] font-sans">
        <div className="pb-5 mb-6 border-b-2 border-[#111111]">
          <div className="flex items-baseline justify-between">
            <div className="flex items-center gap-2">
              <ObzaBrand
                iconClassName="w-4 h-4 text-[#111111]"
                wordmarkClassName="h-3.5 w-auto text-[#111111]"
                className="inline-flex items-center gap-2 text-[#111111]"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                • Lista de Portaria
              </span>
            </div>
            <span className="text-xs font-medium text-[#333333]">
              Ordem Alfabética (A a Z)
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#111111] mt-2 tracking-tight">
            {eventoAtual.titulo}
          </h1>

          <p className="text-xs font-medium text-[#333333] mt-1">
            {dataEventoFormatada}
          </p>

          <div className="mt-4 flex items-center gap-8 text-xs font-bold text-[#111111] tabular-nums">
            <span>Total Confirmados: {stats.total}</span>
            <span>Adultos (Integral): {stats.adults}</span>
            <span>Crianças (Infantil): {stats.children}</span>
          </div>
        </div>

        <table className="w-full border-collapse text-left text-sm text-[#111111]">
          <thead>
            <tr className="border-b border-[#111111] text-xs font-bold">
              <th className="py-2 pr-3 w-16">Entrada</th>
              <th className="py-2 pr-4">Nome do Convidado</th>
              <th className="py-2 pr-4 w-24">Código</th>
              <th className="py-2 pr-4 w-24">Categoria</th>
              <th className="py-2">Origem da Confirmação</th>
            </tr>
          </thead>
          <tbody>
            {sortedGuests.map((guest) => (
              <tr
                key={guest.id}
                className="print-row border-b border-[#CCCCCC]"
              >
                <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                  {guest.checkedIn ? '[ ✓ ]' : '[    ]'}
                </td>
                <td className="py-2.5 pr-4 font-semibold text-[#111111]">
                  {guest.nome_completo}
                </td>
                <td className="py-2.5 pr-4 font-mono text-xs text-[#222222]">
                  {guest.codigo_acesso}
                </td>
                <td className="py-2.5 pr-4 text-xs text-[#222222]">
                  {guest.ageBadge}
                </td>
                <td className="py-2.5 text-xs text-[#333333]">
                  {guest.originLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
