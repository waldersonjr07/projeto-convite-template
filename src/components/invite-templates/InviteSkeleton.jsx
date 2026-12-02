import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  confirmarPresencaRsvp,
  formatarDataHoraEvento,
} from '../../lib/storage';
import { validateGuestName } from '../../utils/validators';
import { ObzaBrand } from '../ObzaBrand';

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

export default function InviteSkeleton({ evento }) {
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [telefone, setTelefone] = useState('');
  const [faixaEtaria, setFaixaEtaria] = useState('adulto');
  const [qtdAcompanhantes, setQtdAcompanhantes] = useState(0);
  const [acompanhantes, setAcompanhantes] = useState([]);
  const [errors, setErrors] = useState({});
  const [confirmacao, setConfirmacao] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    const nomeValidation = validateGuestName(nomeCompleto, 'seu nome completo');
    if (!nomeValidation.valid) {
      nextErrors.nomeCompleto = nomeValidation.error;
    }

    const phoneDigits = telefone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      nextErrors.telefone = 'Informe um telefone válido com DDD.';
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
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignorar caso clipboard não esteja disponível
    }
  };

  const handleResetForm = () => {
    setNomeCompleto('');
    setTelefone('');
    setFaixaEtaria('adulto');
    setQtdAcompanhantes(0);
    setAcompanhantes([]);
    setErrors({});
    setConfirmacao(null);
    setCopiedCode(false);
  };

  return (
    <div className="min-h-screen bg-[#08090A] text-[#F7F8F8] font-sans flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="max-w-lg w-full mx-auto space-y-5">
        {/* Cabeçalho limpo do esqueleto funcional */}
        <header className="bg-[#111214] border border-[#1F2125] rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <ObzaBrand
              iconClassName="w-4 h-4 text-[#FFFFFF]"
              wordmarkClassName="h-3.5 w-auto text-[#FFFFFF]"
              className="inline-flex items-center gap-2 text-[#FFFFFF]"
            />
            <span className="text-[12px] px-2 py-0.5 bg-[#16181C] text-[#8A8F98] border border-[#23262C] rounded-md">
              Confirmação de Presença
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-medium text-[#F7F8F8] tracking-[-0.03em] leading-tight">
              {evento.titulo}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#8A8F98]">
              {formatarDataHoraEvento(evento.data_evento)}
            </p>
            {evento.config_visual?.local && (
              <p className="mt-0.5 text-[13px] text-[#8A8F98]/80">
                {evento.config_visual.local}
              </p>
            )}
          </div>
        </header>

        {/* Tela pós-confirmação com código de acesso (6 caracteres) */}
        {confirmacao ? (
          <section
            role="status"
            aria-live="polite"
            className="bg-[#111214] border border-[#1F2125] rounded-xl p-6 space-y-5"
          >
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-md">
                Presença confirmada
              </span>
              <h2 className="text-lg sm:text-xl font-medium text-[#F7F8F8] tracking-[-0.02em] pt-1">
                Registro salvo na portaria
              </h2>
              <p className="text-[13px] text-[#8A8F98] leading-relaxed">
                Apresente seu nome ou o código de acesso abaixo na entrada do evento.
              </p>
            </div>

            <div className="bg-[#08090A] border border-[#1F2125] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[12px] uppercase tracking-wider text-[#8A8F98]">
                  Código de Acesso
                </p>
                <p className="mt-1 text-3xl font-mono font-semibold tracking-[0.22em] text-emerald-400 tabular-nums">
                  {confirmacao.codigo_acesso}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCode(confirmacao.codigo_acesso)}
                className="h-9 px-3.5 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] text-[#F7F8F8] text-[13px] font-medium rounded-lg transition-colors duration-100"
              >
                {copiedCode ? 'Código copiado' : 'Copiar código'}
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[12.5px] font-medium text-[#8A8F98]">
                Convidados registrados ({confirmacao.registros.length})
              </p>
              <ul className="divide-y divide-[#1F2125] bg-[#08090A] border border-[#1F2125] rounded-lg overflow-hidden">
                {confirmacao.registros.map((reg) => (
                  <li
                    key={reg.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13.5px]"
                  >
                    <div className="min-w-0">
                      <p className="text-[#F7F8F8] font-medium truncate">
                        {reg.nome_completo}
                      </p>
                      <p className="text-[12px] text-[#8A8F98]">
                        {reg.faixa_etaria === 'crianca' ? 'Criança' : 'Adulto'}
                      </p>
                    </div>
                    <span className="font-mono text-[12.5px] px-2 py-0.5 bg-[#16181C] border border-[#23262C] rounded text-[#F7F8F8] tracking-wider shrink-0">
                      {reg.codigo_acesso}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleResetForm}
                className="flex-1 h-9 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] text-[#F7F8F8] text-[13px] font-medium rounded-lg transition-colors duration-100"
              >
                Confirmar outro convidado
              </button>
              <Link
                to={`/painel/${evento.slug}`}
                className="inline-flex items-center justify-center h-9 px-4 bg-[#16181C] hover:bg-[#1C1E23] border border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8] text-[13px] font-normal rounded-lg transition-colors duration-100"
              >
                Testar na Portaria
              </Link>
            </div>
          </section>
        ) : (
          /* Formulário funcional de RSVP */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-[#111214] border border-[#1F2125] rounded-xl p-6 space-y-5"
          >
            <div>
              <label
                htmlFor="rsvp-nome"
                className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5"
              >
                Nome completo
              </label>
              <input
                id="rsvp-nome"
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
                className="w-full h-9 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 px-3 text-[13.5px] focus:bg-[#111214] focus:outline-none focus:border-[#434854] transition-colors duration-100"
              />
              {errors.nomeCompleto && (
                <p role="alert" className="mt-1.5 text-[12.5px] text-red-400">
                  {errors.nomeCompleto}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="rsvp-telefone"
                className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5"
              >
                Telefone / WhatsApp
              </label>
              <input
                id="rsvp-telefone"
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
                className="w-full h-9 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 px-3 text-[13.5px] focus:bg-[#111214] focus:outline-none focus:border-[#434854] transition-colors duration-100"
              />
              {errors.telefone && (
                <p role="alert" className="mt-1.5 text-[12.5px] text-red-400">
                  {errors.telefone}
                </p>
              )}
            </div>

            <fieldset>
              <legend className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5">
                Faixa etária
              </legend>
              <div className="grid grid-cols-2 gap-2">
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
                      className={`h-9 px-3 rounded-lg text-[13px] font-medium border transition-colors duration-100 ${
                        active
                          ? 'bg-[#22242A] border-[#343841] text-[#F7F8F8]'
                          : 'bg-[#08090A] border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5">
                Acompanhantes
              </legend>
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: MAX_ACOMPANHANTES + 1 }, (_, i) => i).map(
                  (count) => {
                    const active = qtdAcompanhantes === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => handleQtdAcompanhantesChange(count)}
                        className={`h-9 rounded-lg text-[13px] font-medium tabular-nums border transition-colors duration-100 ${
                          active
                            ? 'bg-[#22242A] border-[#343841] text-[#F7F8F8]'
                            : 'bg-[#08090A] border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8]'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  }
                )}
              </div>
            </fieldset>

            {qtdAcompanhantes > 0 && (
              <div className="space-y-3 pt-1">
                {acompanhantes.slice(0, qtdAcompanhantes).map((acomp, idx) => (
                  <div
                    key={idx}
                    className="bg-[#08090A] border border-[#1F2125] rounded-lg p-3.5 space-y-3"
                  >
                    <div>
                      <label
                        htmlFor={`acomp-nome-${idx}`}
                        className="block text-[12.5px] font-medium text-[#F7F8F8] mb-1"
                      >
                        Nome completo do acompanhante {idx + 1}
                      </label>
                      <input
                        id={`acomp-nome-${idx}`}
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
                        className="w-full h-9 bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 px-3 text-[13px] focus:outline-none focus:border-[#434854]"
                      />
                      {errors[`acomp_${idx}`] && (
                        <p
                          role="alert"
                          className="mt-1 text-[12px] text-red-400"
                        >
                          {errors[`acomp_${idx}`]}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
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
                            className={`h-8 px-3 rounded-md text-[12.5px] font-medium border transition-colors duration-100 ${
                              active
                                ? 'bg-[#22242A] border-[#343841] text-[#F7F8F8]'
                                : 'bg-[#111214] border-[#1F2125] text-[#8A8F98] hover:text-[#F7F8F8]'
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
              <p role="alert" className="text-[12.5px] text-red-400">
                {errors.form}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-10 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] hover:border-[#434854] text-[#F7F8F8] font-medium text-[13.5px] rounded-lg transition-colors duration-100"
            >
              Confirmar Presença ({1 + qtdAcompanhantes}{' '}
              {1 + qtdAcompanhantes === 1 ? 'pessoa' : 'pessoas'})
            </button>
          </form>
        )}
      </div>

      <footer className="max-w-lg w-full mx-auto pt-8 flex items-center justify-between text-[12px] text-[#8A8F98]">
        <span>Obza Eventos</span>
        <Link
          to="/painel"
          className="text-[#8A8F98] hover:text-[#F7F8F8] transition-colors duration-100"
        >
          Ir para o Painel Geral
        </Link>
      </footer>
    </div>
  );
}
