import React from 'react';
import InviteSkeleton from './InviteSkeleton';
import FemininoCoquetteInvite from './FemininoCoquetteInvite';
import MasculinoLoungeInvite from './MasculinoLoungeInvite';
import CasamentoEditorialInvite from './CasamentoEditorialInvite';

/**
 * Registro central de templates de convite.
 * Cada template ('feminino', 'masculino', 'casamento') recebe seu componente
 * visual dedicado sem alterar rotas nem a camada de dados.
 */
const TEMPLATE_REGISTRY = {
  feminino: FemininoCoquetteInvite,
  masculino: MasculinoLoungeInvite,
  casamento: CasamentoEditorialInvite,
};

export default function InviteTemplateDispatcher({ evento }) {
  const TemplateComponent =
    TEMPLATE_REGISTRY[evento?.template] || InviteSkeleton;

  return <TemplateComponent evento={evento} />;
}
