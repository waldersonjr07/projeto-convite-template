import React, { useState, useEffect } from 'react';
import { validateGuestName } from '../../utils/validators';

function formatPhoneMask(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function WalkInGuestModal({ isOpen, onClose, onConfirm }) {
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [telefone, setTelefone] = useState('');
  const [faixaEtaria, setFaixaEtaria] = useState('adulto');
  const [liberarAgora, setLiberarAgora] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNomeCompleto('');
      setTelefone('');
      setFaixaEtaria('adulto');
      setLiberarAgora(true);
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateGuestName(nomeCompleto, 'o nome do convidado');
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    onConfirm({
      nome_completo: validation.sanitizedName,
      telefone: telefone.trim(),
      faixa_etaria: faixaEtaria,
      liberar_entrada_agora: liberarAgora,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#111214] border border-[#1F2125] rounded-xl shadow-2xl max-w-md w-full p-6 space-y-5 text-left">
        <div className="space-y-1">
          <h3
            id="walkin-modal-title"
            className="text-lg font-medium text-[#F7F8F8] tracking-[-0.02em]"
          >
            Novo Convidado Avulso
          </h3>
          <p className="text-[13px] text-[#8A8F98] leading-relaxed">
            Cadastre rapidamente um convidado na hora da recepção e libere a entrada na portaria.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="walkin-name"
              className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5"
            >
              Nome completo
            </label>
            <input
              id="walkin-name"
              type="text"
              autoFocus
              value={nomeCompleto}
              onChange={(e) => {
                setNomeCompleto(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ex: João Pedro Nogueira"
              className="w-full h-9 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 px-3 text-[13.5px] focus:bg-[#111214] focus:outline-none focus:border-[#434854] transition-colors duration-100"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-[12.5px] text-red-400">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="walkin-phone"
              className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5"
            >
              Telefone <span className="text-[#8A8F98] font-normal">(opcional)</span>
            </label>
            <input
              id="walkin-phone"
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(formatPhoneMask(e.target.value))}
              placeholder="(65) 99999-9999"
              className="w-full h-9 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 px-3 text-[13.5px] focus:bg-[#111214] focus:outline-none focus:border-[#434854] transition-colors duration-100"
            />
          </div>

          <fieldset>
            <legend className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5">
              Faixa etária
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'adulto', label: 'Adulto (Integral)' },
                { id: 'crianca', label: 'Criança (Infantil)' },
              ].map((opt) => {
                const isSelected = faixaEtaria === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFaixaEtaria(opt.id)}
                    className={`h-9 px-3 rounded-lg text-[13px] font-medium border transition-colors duration-100 ${
                      isSelected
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

          <label className="flex items-center gap-2.5 px-3 py-2.5 bg-[#08090A] border border-[#1F2125] rounded-lg cursor-pointer select-none">
            <input
              type="checkbox"
              checked={liberarAgora}
              onChange={(e) => setLiberarAgora(e.target.checked)}
              className="w-4 h-4 rounded border-[#343841] bg-[#111214] accent-emerald-500"
            />
            <span className="text-[13px] text-[#F7F8F8]">
              Já liberar entrada (registrar check-in agora)
            </span>
          </label>

          <div className="pt-1 flex flex-col-reverse sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 bg-[#16181C] border border-[#1F2125] hover:border-[#2E3138] text-[#8A8F98] hover:text-[#F7F8F8] font-normal text-[13px] rounded-lg transition-colors duration-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 h-9 px-4 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-medium text-[13px] rounded-lg transition-colors duration-100"
            >
              {liberarAgora ? 'Cadastrar e Liberar Entrada' : 'Cadastrar na Lista'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
