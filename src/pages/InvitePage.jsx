import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { buscarEventoPorSlug, listarEventos } from '../lib/storage';
import InviteTemplateDispatcher from '../components/invite-templates/InviteTemplateDispatcher';

export default function InvitePage() {
  const { slug } = useParams();

  const evento = useMemo(() => buscarEventoPorSlug(slug || ''), [slug]);
  const eventosDisponiveis = useMemo(() => listarEventos(), []);

  useEffect(() => {
    const root = document.documentElement;
    const isCoquette = evento?.template === 'feminino';
    const isLounge = evento?.template === 'masculino';
    const isCasamento = evento?.template === 'casamento';

    const bgColor = isCoquette
      ? '#FDFBF9'
      : isLounge
      ? '#141F16'
      : isCasamento
      ? '#FAF8F5'
      : '#08090A';
    const textColor = isCoquette
      ? '#3D3235'
      : isLounge
      ? '#F2EFE9'
      : isCasamento
      ? '#2C2926'
      : '#F7F8F8';

    root.style.setProperty('--bg-main', bgColor);
    root.style.setProperty('--text-primary', textColor);
    document.body.style.backgroundColor = bgColor;
    document.body.style.color = textColor;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', bgColor);
    }

    document.title = evento
      ? `${evento.titulo} | Confirmação de Presença`
      : 'Convite não encontrado | Obza';

    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, [evento]);

  if (!evento) {
    return (
      <main className="min-h-screen bg-[#08090A] text-[#F7F8F8] flex items-center justify-center px-5 py-12 font-sans">
        <div className="max-w-md w-full bg-[#111214] border border-[#1F2125] rounded-xl p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="text-xl font-medium text-[#F7F8F8] tracking-[-0.03em]">
              Convite não encontrado
            </h1>
            <p className="mt-2 text-[13.5px] text-[#8A8F98] leading-relaxed">
              Não encontramos um evento ativo para o endereço informado.
            </p>
          </div>

          {eventosDisponiveis.length > 0 && (
            <div className="space-y-2">
              <p className="text-[12px] font-medium text-[#8A8F98]">
                Eventos de teste disponíveis:
              </p>
              <ul className="space-y-1.5">
                {eventosDisponiveis.map((evt) => (
                  <li key={evt.id}>
                    <Link
                      to={`/c/${evt.slug}`}
                      className="flex items-center justify-between px-3 py-2 bg-[#08090A] border border-[#1F2125] hover:border-[#2E3138] rounded-lg text-[13px] text-[#F7F8F8] transition-colors duration-100"
                    >
                      <span>{evt.titulo}</span>
                      <span className="text-[12px] text-[#8A8F98] font-mono">
                        /c/{evt.slug}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            to="/painel"
            className="inline-flex items-center justify-center w-full h-9 px-4 bg-[#22242A] hover:bg-[#2A2D35] border border-[#343841] text-[#F7F8F8] font-medium text-[13px] rounded-lg transition-colors duration-100"
          >
            Ir para o Painel Geral
          </Link>
        </div>
      </main>
    );
  }

  return <InviteTemplateDispatcher evento={evento} />;
}
