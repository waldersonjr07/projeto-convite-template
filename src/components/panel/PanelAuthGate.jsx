import React, { useState } from 'react';
import { ObzaBrand, ObzaWordmark } from '../ObzaBrand';

function EyeIcon({ isVisible, className = 'w-4 h-4' }) {
  if (isVisible) {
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
        <path d="M3 3l18 18" />
        <path d="M10.58 10.58a2 2 0 002.84 2.84" />
        <path d="M9.88 5.08A10.43 10.43 0 0112 5c6.5 0 10 7 10 7a14.66 14.66 0 01-3.38 4.47" />
        <path d="M6.61 6.61A14.22 14.22 0 002 12s3.5 7 10 7a9.78 9.78 0 005.39-1.61" />
      </svg>
    );
  }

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
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function PanelAuthGate({ expectedPassword = 'Obza123', onUnlock }) {
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (passwordInput.trim().toLowerCase() === expectedPassword.toLowerCase()) {
      setPasswordInput('');
      setShowPassword(false);
      setAuthError('');
      onUnlock();
    } else {
      setAuthError('Senha incorreta. Verifique com a administração.');
    }
  };

  return (
    <main className="min-h-screen bg-[#08090A] text-[#F7F8F8] font-sans font-normal flex flex-col justify-between px-5 py-10 sm:px-8">
      <div className="max-w-sm w-full mx-auto my-auto">
        <div className="bg-[#111214] border border-[#1F2125] hover:border-[#2E3138] rounded-xl p-6 sm:p-8 transition-colors duration-100">
          <div className="flex items-center gap-2.5 mb-4">
            <ObzaBrand
              iconClassName="w-4 h-4 text-[#FFFFFF]"
              wordmarkClassName="h-3.5 w-auto text-[#FFFFFF]"
              className="inline-flex items-center gap-2 text-[#FFFFFF]"
            />
            <span className="text-[12px] px-2 py-0.5 bg-[#16181C] text-[#8A8F98] border border-[#23262C] rounded-md font-normal ml-0.5 flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              Painel Geral
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-medium text-[#F7F8F8] tracking-[-0.03em] leading-tight mb-2">
            Painel da Portaria
          </h1>

          <p className="text-[13px] text-[#8A8F98] font-normal leading-relaxed mb-6">
            Acesso restrito à equipe de recepção e cerimonial. Digite a senha operacional para gerenciar os eventos e listas de convidados.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="panel-password"
                className="block text-[13px] font-medium text-[#F7F8F8] mb-1.5"
              >
                Senha do Painel
              </label>
              <div className="relative">
                <input
                  id="panel-password"
                  type={showPassword ? 'text' : 'password'}
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="Digite a senha operacional"
                  aria-invalid={Boolean(authError)}
                  aria-describedby={authError ? 'panel-auth-error' : undefined}
                  className="w-full h-9 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[#F7F8F8] placeholder:text-[#8A8F98]/60 pl-3 pr-10 text-[13.5px] font-normal focus:bg-[#111214] focus:outline-none focus:border-[#434854] transition-colors duration-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#8A8F98] hover:text-[#F7F8F8] rounded-md transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#434854]"
                >
                  <EyeIcon isVisible={showPassword} className="w-4 h-4" />
                </button>
              </div>
              {authError && (
                <p
                  id="panel-auth-error"
                  role="alert"
                  className="mt-1.5 text-[12.5px] font-medium text-red-400"
                >
                  {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-9 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] hover:border-[#434854] text-[#F7F8F8] font-medium text-[13.5px] rounded-lg transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#434854]"
            >
              Acessar Painel Geral
            </button>
          </form>
        </div>
      </div>

      <footer className="max-w-sm w-full mx-auto pt-8 flex items-center justify-between text-[12px] text-[#8A8F98]">
        <a
          href="https://obza.com.br"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#8A8F98] hover:text-[#FFFFFF] transition-colors duration-100"
        >
          <span>Feito por</span>
          <ObzaWordmark className="h-2.5 w-auto text-[#F7F8F8] inline-block" />
        </a>
        <span className="text-[11.5px] text-[#8A8F98]/80">Acesso Operacional</span>
      </footer>
    </main>
  );
}
