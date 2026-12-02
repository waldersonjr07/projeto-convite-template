import React from 'react';
import { Link } from 'react-router-dom';
import { ObzaBrand, ObzaWordmark } from '../ObzaBrand';
import { formatarDataCurtaEvento } from '../../lib/storage';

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

function CalendarIcon({ className = 'w-4 h-4' }) {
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
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ChevronRightIcon({ className = 'w-4 h-4' }) {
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
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

export default function EventsOverview({ eventos, onLockPanel }) {
  const totalConfirmadosGeral = eventos.reduce(
    (acc, evt) => acc + evt.total_confirmados,
    0
  );
  const totalCheckinsGeral = eventos.reduce(
    (acc, evt) => acc + evt.total_checkins,
    0
  );

  return (
    <div className="min-h-screen bg-[#08090A] text-[#F7F8F8] font-sans font-normal flex flex-col justify-between selection:bg-[#2E3138] selection:text-[#F7F8F8]">
      <div>
        <header className="bg-[#111214] border-b border-[#1F2125]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-5 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                  <ObzaBrand
                    iconClassName="w-4 h-4 text-[#FFFFFF]"
                    wordmarkClassName="h-3.5 w-auto text-[#FFFFFF]"
                    className="inline-flex items-center gap-2 text-[#FFFFFF]"
                  />
                  <span className="text-[12px] px-2 py-0.5 bg-[#16181C] text-[#8A8F98] border border-[#23262C] rounded-md font-normal flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                      aria-hidden="true"
                    />
                    Painel Geral
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-[#F7F8F8] leading-tight tracking-[-0.03em]">
                  Eventos Cadastrados
                </h1>

                <p className="mt-1 text-[13px] text-[#8A8F98] font-normal">
                  Selecione um evento para abrir a lista da portaria e controlar os check-ins.
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onLockPanel}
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
          {/* Resumo operacional discreto */}
          <section
            aria-label="Resumo geral dos eventos"
            className="grid grid-cols-3 gap-3"
          >
            <div className="bg-[#111214] border border-[#1F2125] rounded-xl p-4">
              <span className="text-[12.5px] text-[#8A8F98]">Eventos ativos</span>
              <p className="mt-2 text-2xl font-medium text-[#F7F8F8] tabular-nums leading-none tracking-[-0.03em]">
                {eventos.length}
              </p>
            </div>
            <div className="bg-[#111214] border border-[#1F2125] rounded-xl p-4">
              <span className="text-[12.5px] text-[#8A8F98]">
                Total confirmados
              </span>
              <p className="mt-2 text-2xl font-medium text-[#F7F8F8] tabular-nums leading-none tracking-[-0.03em]">
                {totalConfirmadosGeral}
              </p>
            </div>
            <div className="bg-[#111214] border border-[#1F2125] rounded-xl p-4">
              <span className="text-[12.5px] text-[#8A8F98]">
                Check-ins totais
              </span>
              <p className="mt-2 text-2xl font-medium text-emerald-400 tabular-nums leading-none tracking-[-0.03em]">
                {totalCheckinsGeral}
              </p>
            </div>
          </section>

          {/* Lista limpa de eventos cadastrados (sem expor seleção de templates) */}
          <section aria-labelledby="events-list-heading" className="space-y-2.5">
            <div className="flex items-baseline justify-between px-1">
              <h2
                id="events-list-heading"
                className="text-[14px] font-medium text-[#F7F8F8] tracking-[-0.01em]"
              >
                Agenda da Portaria
              </h2>
              <span className="text-[12.5px] text-[#8A8F98] tabular-nums">
                {eventos.length} {eventos.length === 1 ? 'evento' : 'eventos'}
              </span>
            </div>

            {eventos.length === 0 ? (
              <div className="bg-[#111214] border border-[#1F2125] rounded-xl p-8 text-center text-[13.5px] text-[#8A8F98]">
                Nenhum evento cadastrado no momento.
              </div>
            ) : (
              <ul
                aria-label="Lista de eventos"
                className="bg-[#111214] border border-[#1F2125] rounded-xl overflow-hidden divide-y divide-[#1F2125]"
              >
                {eventos.map((evento) => {
                  const pct =
                    evento.total_confirmados > 0
                      ? Math.round(
                          (evento.total_checkins / evento.total_confirmados) * 100
                        )
                      : 0;

                  return (
                    <li key={evento.id}>
                      <Link
                        to={`/painel/${evento.slug}`}
                        className="group block px-5 py-4 bg-[#111214] hover:bg-[#16181C] transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-inset focus-visible:outline-[#434854]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-[15px] font-medium text-[#F7F8F8] group-hover:text-white tracking-[-0.01em] truncate">
                                {evento.titulo}
                              </h3>
                              <span className="inline-flex items-center px-2 py-0.5 text-[11.5px] font-normal rounded bg-[#16181C] text-[#8A8F98] border border-[#1F2125]">
                                {evento.status === 'ativo' ? 'Ativo' : evento.status}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#8A8F98]">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarIcon className="w-3.5 h-3.5 text-[#8A8F98]" />
                                {formatarDataCurtaEvento(evento.data_evento)}
                              </span>
                              {evento.config_visual?.local && (
                                <>
                                  <span className="text-[#2E3138] select-none">•</span>
                                  <span>{evento.config_visual.local}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                            <div className="flex items-center gap-5 tabular-nums">
                              <div className="text-left sm:text-right">
                                <p className="text-[11.5px] text-[#8A8F98]">
                                  Confirmados
                                </p>
                                <p className="text-[15px] font-medium text-[#F7F8F8]">
                                  {evento.total_confirmados}
                                </p>
                              </div>

                              <div className="text-left sm:text-right min-w-[84px]">
                                <div className="flex items-baseline justify-between sm:justify-end gap-1.5">
                                  <span className="text-[11.5px] text-[#8A8F98]">
                                    Check-ins
                                  </span>
                                  <span className="text-[11.5px] font-medium text-emerald-400">
                                    {pct}%
                                  </span>
                                </div>
                                <p className="text-[15px] font-medium text-emerald-400">
                                  {evento.total_checkins}
                                  <span className="text-[12.5px] font-normal text-[#8A8F98]">
                                    /{evento.total_confirmados}
                                  </span>
                                </p>
                                <div className="mt-1 w-full h-1 bg-[#1F2125] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-emerald-500 rounded-full"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            <ChevronRightIcon className="w-4 h-4 text-[#8A8F98] group-hover:text-[#F7F8F8] group-hover:translate-x-0.5 transition-all duration-100" />
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      </div>

      <footer className="mt-12 bg-[#111214] border-t border-[#1F2125] py-6">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] text-[#8A8F98]">
          <span>Painel Geral Unificado • Portaria</span>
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
      </footer>
    </div>
  );
}
