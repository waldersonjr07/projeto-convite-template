export type TemplateEvento = 'feminino' | 'masculino' | 'casamento';
export type StatusEvento = 'ativo' | 'encerrado' | 'rascunho';
export type FaixaEtaria = 'adulto' | 'crianca';
export type StatusRsvp = 'confirmado' | 'cancelado';

export interface ConfigVisualEvento {
  local?: string;
  endereco?: string;
  traje?: string;
  prazo_rsvp?: string;
  [key: string]: unknown;
}

export interface Evento {
  id: string;
  titulo: string;
  slug: string;
  tipo: string;
  template: TemplateEvento;
  data_evento: string;
  status: StatusEvento;
  config_visual: ConfigVisualEvento;
  criado_em: string;
}

export interface Convidado {
  id: string;
  evento_id: string;
  nome_completo: string;
  telefone: string;
  faixa_etaria: FaixaEtaria;
  confirmado_por: string;
  qtd_acompanhantes: number;
  status_rsvp: StatusRsvp;
  codigo_acesso: string;
  checkin_em: string | null;
  duplicado_ignorado: boolean;
  criado_em: string;
}

export interface EventoComResumo extends Evento {
  total_confirmados: number;
  total_adultos: number;
  total_criancas: number;
  total_checkins: number;
}

export interface NovoConvidadoRsvpInput {
  nome_completo: string;
  telefone?: string;
  faixa_etaria: FaixaEtaria;
  acompanhantes?: Array<{
    nome_completo: string;
    faixa_etaria: FaixaEtaria;
  }>;
}

export interface NovoConvidadoAvulsoInput {
  nome_completo: string;
  telefone?: string;
  faixa_etaria: FaixaEtaria;
  liberar_entrada_agora?: boolean;
}

export interface ResultadoConfirmacaoRsvp {
  titular: Convidado;
  registros: Convidado[];
  codigo_acesso: string;
}

const STORAGE_KEY_EVENTOS = 'obza_db_v4_eventos';
const STORAGE_KEY_CONVIDADOS = 'obza_db_v4_convidados';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function gerarCodigoAcesso(codigosExistentes: Set<string> = new Set()): string {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    let code = '';
    for (let i = 0; i < 6; i += 1) {
      const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
      code += CODE_ALPHABET[idx];
    }
    if (!codigosExistentes.has(code)) {
      return code;
    }
  }
  return Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X');
}

function buildSeedEventos(): Evento[] {
  return [
    {
      id: 'evt_sofia_15_anos',
      titulo: '15 Anos de Sofia Vasconcelos',
      slug: 'sofia-15-anos',
      tipo: '15_anos',
      template: 'feminino',
      data_evento: '2026-12-19T20:00:00-04:00',
      status: 'ativo',
      config_visual: {
        local: 'Espaço Obza',
        endereco: 'Av. das Palmeiras, 1280, Jardim Europa, Cáceres, MT',
        traje: 'Esporte Fino',
      },
      criado_em: '2026-11-01T10:00:00-04:00',
    },
    {
      id: 'evt_ricardo_45_anos',
      titulo: '45 Anos de Ricardo Nogueira',
      slug: 'ricardo-45-anos',
      tipo: 'aniversario',
      template: 'masculino',
      data_evento: '2027-01-16T19:30:00-04:00',
      status: 'ativo',
      config_visual: {
        local: 'Espaço Obza · Salão Nobre',
        endereco: 'Av. das Palmeiras, 1280, Jardim Europa, Cáceres, MT',
        traje: 'Esporte Fino',
      },
      criado_em: '2026-11-05T14:30:00-04:00',
    },
    {
      id: 'evt_clara_e_henrique',
      titulo: 'Casamento de Clara & Henrique',
      slug: 'clara-e-henrique',
      tipo: 'casamento',
      template: 'casamento',
      data_evento: '2027-02-06T18:00:00-04:00',
      status: 'ativo',
      config_visual: {
        local: 'Espaço Obza · Jardim & Salão',
        endereco: 'Av. das Palmeiras, 1280, Jardim Europa, Cáceres, MT',
        traje: 'Passeio Completo',
      },
      criado_em: '2026-11-10T09:15:00-04:00',
    },
  ];
}

function buildSeedConvidados(): Convidado[] {
  return [
    // =========================================================================
    // EVENTO 1: sofia-15-anos (8 convidados, adultos + crianças, check-ins + duplicados)
    // =========================================================================
    {
      id: 'conv_sofia_1',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Beatriz Cavalcante Souza',
      telefone: '(65) 99912-4401',
      faixa_etaria: 'adulto',
      confirmado_por: 'Beatriz Cavalcante Souza',
      qtd_acompanhantes: 1,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF7K2M',
      checkin_em: '2026-12-19T20:06:00-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-18T14:20:00-04:00',
    },
    {
      id: 'conv_sofia_2',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Lucas Cavalcante Souza',
      telefone: '(65) 99912-4401',
      faixa_etaria: 'crianca',
      confirmado_por: 'Beatriz Cavalcante Souza',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF8P4R',
      checkin_em: '2026-12-19T20:06:30-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-18T14:20:00-04:00',
    },
    {
      id: 'conv_sofia_3',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Mariana Ferreira',
      telefone: '(65) 99844-1029',
      faixa_etaria: 'adulto',
      confirmado_por: 'Mariana Ferreira',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF3N9T',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-20T10:15:00-04:00',
    },
    {
      id: 'conv_sofia_4',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Mariana Ferreira',
      telefone: '(65) 99844-8871',
      faixa_etaria: 'adulto',
      confirmado_por: 'André Luiz Ferreira',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF5V6W',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-21T16:30:00-04:00',
    },
    {
      id: 'conv_sofia_5',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Carlos Eduardo Lima',
      telefone: '(65) 99610-3320',
      faixa_etaria: 'adulto',
      confirmado_por: 'Carlos Eduardo Lima',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF2D8H',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-22T11:00:00-04:00',
    },
    {
      id: 'conv_sofia_6',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Rodrigo Mendes',
      telefone: '(65) 99610-3320',
      faixa_etaria: 'adulto',
      confirmado_por: 'Rodrigo Mendes',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF9Q3X',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-23T09:40:00-04:00',
    },
    {
      id: 'conv_sofia_7',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Juliana Prado Albuquerque',
      telefone: '(65) 99201-7780',
      faixa_etaria: 'adulto',
      confirmado_por: 'Juliana Prado Albuquerque',
      qtd_acompanhantes: 1,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF4B6Y',
      checkin_em: '2026-12-19T20:19:00-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-24T17:10:00-04:00',
    },
    {
      id: 'conv_sofia_8',
      evento_id: 'evt_sofia_15_anos',
      nome_completo: 'Manuela Prado Albuquerque',
      telefone: '(65) 99201-7780',
      faixa_etaria: 'crianca',
      confirmado_por: 'Juliana Prado Albuquerque',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'SF6G2Z',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-24T17:10:00-04:00',
    },

    // =========================================================================
    // EVENTO 2: ricardo-45-anos (7 convidados, adultos + crianças, check-ins + similares)
    // =========================================================================
    {
      id: 'conv_ricardo_1',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Fernando Henrique Barros',
      telefone: '(65) 99981-2214',
      faixa_etaria: 'adulto',
      confirmado_por: 'Fernando Henrique Barros',
      qtd_acompanhantes: 2,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC4M7K',
      checkin_em: '2027-01-16T19:42:00-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-12T13:05:00-04:00',
    },
    {
      id: 'conv_ricardo_2',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Patrícia Oliveira Barros',
      telefone: '(65) 99981-2214',
      faixa_etaria: 'adulto',
      confirmado_por: 'Fernando Henrique Barros',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC8T3P',
      checkin_em: '2027-01-16T19:42:20-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-12T13:05:00-04:00',
    },
    {
      id: 'conv_ricardo_3',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Miguel Oliveira Barros',
      telefone: '(65) 99981-2214',
      faixa_etaria: 'crianca',
      confirmado_por: 'Fernando Henrique Barros',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC2W9L',
      checkin_em: '2027-01-16T19:42:35-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-12T13:05:00-04:00',
    },
    {
      id: 'conv_ricardo_4',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Roberto Almeida Neto',
      telefone: '(65) 99740-5591',
      faixa_etaria: 'adulto',
      confirmado_por: 'Roberto Almeida Neto',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC5H6V',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-15T18:20:00-04:00',
    },
    {
      id: 'conv_ricardo_5',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Paulo Henrique Almeida',
      telefone: '(65) 99740-5500',
      faixa_etaria: 'adulto',
      confirmado_por: 'Sônia Almeida',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC9D4N',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-16T11:50:00-04:00',
    },
    {
      id: 'conv_ricardo_6',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Camila Duarte Teixeira',
      telefone: '(65) 99234-6120',
      faixa_etaria: 'adulto',
      confirmado_por: 'Camila Duarte Teixeira',
      qtd_acompanhantes: 1,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC7J2B',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-19T15:00:00-04:00',
    },
    {
      id: 'conv_ricardo_7',
      evento_id: 'evt_ricardo_45_anos',
      nome_completo: 'Enzo Duarte Teixeira',
      telefone: '(65) 99234-6120',
      faixa_etaria: 'crianca',
      confirmado_por: 'Camila Duarte Teixeira',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'RC3X8Q',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-19T15:00:00-04:00',
    },

    // =========================================================================
    // EVENTO 3: clara-e-henrique (7 convidados, adultos + crianças, check-ins + duplicado)
    // =========================================================================
    {
      id: 'conv_clara_1',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Eduardo Monteiro Silva',
      telefone: '(65) 99950-8102',
      faixa_etaria: 'adulto',
      confirmado_por: 'Eduardo Monteiro Silva',
      qtd_acompanhantes: 2,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH6K9M',
      checkin_em: '2027-02-06T18:10:00-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-14T10:00:00-04:00',
    },
    {
      id: 'conv_clara_2',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Renata Monteiro Silva',
      telefone: '(65) 99950-8102',
      faixa_etaria: 'adulto',
      confirmado_por: 'Eduardo Monteiro Silva',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH4P2R',
      checkin_em: '2027-02-06T18:10:15-04:00',
      duplicado_ignorado: false,
      criado_em: '2026-11-14T10:00:00-04:00',
    },
    {
      id: 'conv_clara_3',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Helena Monteiro Silva',
      telefone: '(65) 99950-8102',
      faixa_etaria: 'crianca',
      confirmado_por: 'Eduardo Monteiro Silva',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH8V5T',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-14T10:00:00-04:00',
    },
    {
      id: 'conv_clara_4',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Gabriela Santana Costa',
      telefone: '(65) 99812-3044',
      faixa_etaria: 'adulto',
      confirmado_por: 'Gabriela Santana Costa',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH2N7W',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-17T16:45:00-04:00',
    },
    {
      id: 'conv_clara_5',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Fernanda Santana Costa',
      telefone: '(65) 99812-9910',
      faixa_etaria: 'adulto',
      confirmado_por: 'Thiago Costa',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH9F3D',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-18T19:15:00-04:00',
    },
    {
      id: 'conv_clara_6',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Rafael Vasconcelos Moura',
      telefone: '(65) 99120-4811',
      faixa_etaria: 'adulto',
      confirmado_por: 'Rafael Vasconcelos Moura',
      qtd_acompanhantes: 1,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH5G8B',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-22T12:30:00-04:00',
    },
    {
      id: 'conv_clara_7',
      evento_id: 'evt_clara_e_henrique',
      nome_completo: 'Laura Vasconcelos Moura',
      telefone: '(65) 99120-4811',
      faixa_etaria: 'crianca',
      confirmado_por: 'Rafael Vasconcelos Moura',
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: 'CH7L4Z',
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: '2026-11-22T12:30:00-04:00',
    },
  ];
}

function migrateEventosIfNeeded(eventos: Evento[]): {
  eventos: Evento[];
  changed: boolean;
} {
  let changed = false;
  const migrated = eventos.map((evt) => {
    if (evt.slug === 'ricardo-50-anos') {
      changed = true;
      return {
        ...evt,
        slug: 'ricardo-45-anos',
        titulo: '45 Anos de Ricardo Nogueira',
      };
    }
    return evt;
  });
  return { eventos: migrated, changed };
}

function readEventosRaw(): Evento[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EVENTOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const { eventos, changed } = migrateEventosIfNeeded(parsed);
        if (changed) {
          localStorage.setItem(STORAGE_KEY_EVENTOS, JSON.stringify(eventos));
        }
        return eventos;
      }
    }
  } catch (err) {
    console.error('Erro ao ler eventos do localStorage:', err);
  }

  const seeded = buildSeedEventos();
  try {
    localStorage.setItem(STORAGE_KEY_EVENTOS, JSON.stringify(seeded));
  } catch {
    // Ignorar falha de gravação em ambiente restrito
  }
  return seeded;
}

function readConvidadosRaw(): Convidado[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONVIDADOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Erro ao ler convidados do localStorage:', err);
  }

  const seeded = buildSeedConvidados();
  try {
    localStorage.setItem(STORAGE_KEY_CONVIDADOS, JSON.stringify(seeded));
  } catch {
    // Ignorar falha de gravação em ambiente restrito
  }
  return seeded;
}

function writeConvidadosRaw(convidados: Convidado[]): void {
  localStorage.setItem(STORAGE_KEY_CONVIDADOS, JSON.stringify(convidados));
}

function writeEventosRaw(eventos: Evento[]): void {
  localStorage.setItem(STORAGE_KEY_EVENTOS, JSON.stringify(eventos));
}

/**
 * Garante que o seed inicial de eventos e convidados esteja populado.
 */
export function ensureSeedData(): void {
  readEventosRaw();
  readConvidadosRaw();
}

/**
 * Lista todos os eventos cadastrados ordenados pela data do evento.
 */
export function listarEventos(): Evento[] {
  ensureSeedData();
  return [...readEventosRaw()].sort(
    (a, b) => new Date(a.data_evento).getTime() - new Date(b.data_evento).getTime()
  );
}

/**
 * Lista todos os eventos com indicadores agregados (total de confirmados e check-ins).
 */
export function listarEventosComResumo(): EventoComResumo[] {
  const eventos = listarEventos();
  const todosConvidados = readConvidadosRaw();

  return eventos.map((evento) => {
    const lista = todosConvidados.filter(
      (c) => c.evento_id === evento.id && c.status_rsvp === 'confirmado'
    );
    const total_confirmados = lista.length;
    const total_criancas = lista.filter((c) => c.faixa_etaria === 'crianca').length;
    const total_adultos = total_confirmados - total_criancas;
    const total_checkins = lista.filter((c) => Boolean(c.checkin_em)).length;

    return {
      ...evento,
      total_confirmados,
      total_adultos,
      total_criancas,
      total_checkins,
    };
  });
}

/**
 * Busca um evento pelo slug.
 */
export function buscarEventoPorSlug(slug: string): Evento | null {
  if (!slug) return null;
  const eventos = listarEventos();
  return eventos.find((e) => e.slug === slug) || null;
}

/**
 * Busca um evento pelo id.
 */
export function buscarEventoPorId(eventoId: string): Evento | null {
  if (!eventoId) return null;
  const eventos = listarEventos();
  return eventos.find((e) => e.id === eventoId) || null;
}

/**
 * Lista todos os convidados confirmados filtrados exclusivamente por evento_id.
 */
export function listarConvidadosPorEvento(eventoId: string): Convidado[] {
  if (!eventoId) return [];
  ensureSeedData();
  return readConvidadosRaw().filter(
    (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
  );
}

/**
 * Registra uma confirmação de presença vinda da rota pública /c/[slug].
 * Salva o titular e seus acompanhantes vinculados ao evento_id e gera codigo_acesso (6 chars).
 */
export function confirmarPresencaRsvp(
  eventoId: string,
  input: NovoConvidadoRsvpInput
): ResultadoConfirmacaoRsvp {
  if (!eventoId || !input?.nome_completo?.trim()) {
    throw new Error('Dados inválidos para confirmação de presença.');
  }

  const todosConvidados = readConvidadosRaw();
  const codigosExistentes = new Set(todosConvidados.map((c) => c.codigo_acesso));
  const nowIso = new Date().toISOString();
  const acompanhantes = Array.isArray(input.acompanhantes) ? input.acompanhantes : [];
  const telefoneLimpo = (input.telefone || '').trim();
  const nomeTitular = input.nome_completo.trim();

  const codigoTitular = gerarCodigoAcesso(codigosExistentes);
  codigosExistentes.add(codigoTitular);

  const titular: Convidado = {
    id: generateId('conv'),
    evento_id: eventoId,
    nome_completo: nomeTitular,
    telefone: telefoneLimpo,
    faixa_etaria: input.faixa_etaria === 'crianca' ? 'crianca' : 'adulto',
    confirmado_por: nomeTitular,
    qtd_acompanhantes: acompanhantes.length,
    status_rsvp: 'confirmado',
    codigo_acesso: codigoTitular,
    checkin_em: null,
    duplicado_ignorado: false,
    criado_em: nowIso,
  };

  const registrosAcompanhantes: Convidado[] = acompanhantes.map((acomp) => {
    const codigo = gerarCodigoAcesso(codigosExistentes);
    codigosExistentes.add(codigo);

    return {
      id: generateId('conv'),
      evento_id: eventoId,
      nome_completo: acomp.nome_completo.trim(),
      telefone: telefoneLimpo,
      faixa_etaria: acomp.faixa_etaria === 'crianca' ? 'crianca' : 'adulto',
      confirmado_por: nomeTitular,
      qtd_acompanhantes: 0,
      status_rsvp: 'confirmado',
      codigo_acesso: codigo,
      checkin_em: null,
      duplicado_ignorado: false,
      criado_em: nowIso,
    };
  });

  const novosRegistros = [titular, ...registrosAcompanhantes];
  writeConvidadosRaw([...todosConvidados, ...novosRegistros]);

  return {
    titular,
    registros: novosRegistros,
    codigo_acesso: titular.codigo_acesso,
  };
}

/**
 * Cadastra um convidado avulso diretamente na portaria (com opção de já liberar entrada).
 */
export function adicionarConvidadoAvulso(
  eventoId: string,
  input: NovoConvidadoAvulsoInput
): { convidado: Convidado; convidadosDoEvento: Convidado[] } {
  if (!eventoId || !input?.nome_completo?.trim()) {
    throw new Error('Informe o nome completo do convidado avulso.');
  }

  const todosConvidados = readConvidadosRaw();
  const codigosExistentes = new Set(todosConvidados.map((c) => c.codigo_acesso));
  const nowIso = new Date().toISOString();

  const novo: Convidado = {
    id: generateId('conv'),
    evento_id: eventoId,
    nome_completo: input.nome_completo.trim(),
    telefone: (input.telefone || '').trim(),
    faixa_etaria: input.faixa_etaria === 'crianca' ? 'crianca' : 'adulto',
    confirmado_por: 'Portaria (Avulso)',
    qtd_acompanhantes: 0,
    status_rsvp: 'confirmado',
    codigo_acesso: gerarCodigoAcesso(codigosExistentes),
    checkin_em: input.liberar_entrada_agora === false ? null : nowIso,
    duplicado_ignorado: false,
    criado_em: nowIso,
  };

  const atualizados = [...todosConvidados, novo];
  writeConvidadosRaw(atualizados);

  return {
    convidado: novo,
    convidadosDoEvento: atualizados.filter(
      (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
    ),
  };
}

/**
 * Registra o check-in de um convidado gravando checkin_em.
 * Se já houver check-in realizado, retorna `jaUtilizado: true` sem sobrescrever.
 */
export function registrarCheckinConvidado(
  eventoId: string,
  convidadoId: string
): {
  jaUtilizado: boolean;
  convidado: Convidado | null;
  convidadosDoEvento: Convidado[];
} {
  const todosConvidados = readConvidadosRaw();
  const alvo = todosConvidados.find(
    (c) => c.id === convidadoId && c.evento_id === eventoId
  );

  if (!alvo) {
    return {
      jaUtilizado: false,
      convidado: null,
      convidadosDoEvento: todosConvidados.filter(
        (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
      ),
    };
  }

  if (alvo.checkin_em) {
    return {
      jaUtilizado: true,
      convidado: alvo,
      convidadosDoEvento: todosConvidados.filter(
        (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
      ),
    };
  }

  const nowIso = new Date().toISOString();
  let atualizadoAlvo: Convidado = { ...alvo, checkin_em: nowIso };
  const atualizados = todosConvidados.map((c) => {
    if (c.id === convidadoId && c.evento_id === eventoId) {
      atualizadoAlvo = { ...c, checkin_em: nowIso };
      return atualizadoAlvo;
    }
    return c;
  });

  writeConvidadosRaw(atualizados);

  return {
    jaUtilizado: false,
    convidado: atualizadoAlvo,
    convidadosDoEvento: atualizados.filter(
      (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
    ),
  };
}

/**
 * Desfaz o check-in de um convidado (ação explícita de confirmação).
 */
export function desfazerCheckinConvidado(
  eventoId: string,
  convidadoId: string
): Convidado[] {
  const todosConvidados = readConvidadosRaw();
  const atualizados = todosConvidados.map((c) =>
    c.id === convidadoId && c.evento_id === eventoId
      ? { ...c, checkin_em: null }
      : c
  );
  writeConvidadosRaw(atualizados);
  return atualizados.filter(
    (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
  );
}

/**
 * Marca um convidado com duplicado_ignorado = true para dispensar alertas de duplicidade.
 */
export function marcarDuplicadoIgnorado(
  eventoId: string,
  convidadoId: string
): Convidado[] {
  const todosConvidados = readConvidadosRaw();
  const atualizados = todosConvidados.map((c) =>
    c.id === convidadoId && c.evento_id === eventoId
      ? { ...c, duplicado_ignorado: true }
      : c
  );
  writeConvidadosRaw(atualizados);
  return atualizados.filter(
    (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
  );
}

/**
 * Remove um convidado da lista de um evento.
 */
export function removerConvidado(eventoId: string, convidadoId: string): Convidado[] {
  const todosConvidados = readConvidadosRaw();
  const atualizados = todosConvidados.filter(
    (c) => !(c.id === convidadoId && c.evento_id === eventoId)
  );
  writeConvidadosRaw(atualizados);
  return atualizados.filter(
    (c) => c.evento_id === eventoId && c.status_rsvp === 'confirmado'
  );
}

/**
 * Restaura os convidados de demonstração apenas para o evento informado
 * (ou todos os eventos se eventoId não for passado).
 */
export function restaurarDadosDemonstracao(eventoId?: string): Convidado[] {
  const seedEventos = buildSeedEventos();
  const seedConvidados = buildSeedConvidados();

  if (!eventoId) {
    writeEventosRaw(seedEventos);
    writeConvidadosRaw(seedConvidados);
    return seedConvidados;
  }

  const todosAtuais = readConvidadosRaw();
  const outrosEventos = todosAtuais.filter((c) => c.evento_id !== eventoId);
  const seedDoEvento = seedConvidados.filter((c) => c.evento_id === eventoId);

  writeConvidadosRaw([...outrosEventos, ...seedDoEvento]);
  return seedDoEvento;
}

/**
 * Formata a data do evento de forma legível em pt-BR (ex: "19 de Dezembro de 2026 • 20h00").
 */
export function formatarDataHoraEvento(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(date);
  const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date);
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  const capMonth = month.charAt(0).toUpperCase() + month.slice(1);

  return `${capWeekday}, ${day} de ${capMonth} de ${year} • ${hour}h${minute}`;
}

/**
 * Formata data curta para listagem de eventos (ex: "19 Dez 2026 • 20h00").
 */
export function formatarDataCurtaEvento(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const day = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(date);
  const month = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
    .format(date)
    .replace('.', '');
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  const capMonth = month.charAt(0).toUpperCase() + month.slice(1);
  return `${day} ${capMonth} ${year} • ${hour}h${minute}`;
}

/**
 * Formata horário de check-in (ex: "20:06").
 */
export function formatarHorarioCheckin(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
