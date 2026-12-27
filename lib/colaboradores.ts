// Tipos, listas fixas e validações do módulo Cadastro de Colaborador.
// Não importa nada de servidor: pode ser usado em Client Components.

// ───────────────────────── Listas fixas ─────────────────────────

export const CATEGORIAS = [
  {
    slug: 'portaria',
    label: 'Portaria e Controle de Acesso',
    cargos: ['Porteiro / Controlador de Acesso', 'Recepcionista', 'Vigia / Ronda', 'Fiscal de Piso / Garagista'],
  },
  {
    slug: 'limpeza',
    label: 'Limpeza e Conservação',
    cargos: ['Auxiliar de Limpeza / Faxineiro(a)', 'Auxiliar de Serviços Gerais (ASG)', 'Copeira', 'Encarregado de Limpeza'],
  },
  {
    slug: 'manutencao',
    label: 'Manutenção e Operação',
    cargos: ['Zelador', 'Auxiliar / Oficial de Manutenção', 'Jardineiro / Paisagista', 'Piscineiro'],
  },
  {
    slug: 'administracao',
    label: 'Administração e Gestão',
    cargos: ['Gerente Predial / Administrador', 'Assistente / Auxiliar Administrativo', 'Síndico Profissional'],
  },
  {
    slug: 'lazer',
    label: 'Lazer, Saúde e Outros',
    cargos: ['Salva-vidas', 'Monitor de Recreação / Professor', 'Mensageiro / Carregador'],
  },
] as const

export const VINCULOS = [
  { value: 'clt', label: 'Próprio (CLT)' },
  { value: 'terceirizado', label: 'Terceirizado' },
  { value: 'temporario', label: 'Temporário / Folguista' },
  { value: 'autonomo', label: 'Autônomo / Prestador fixo' },
] as const

export const STATUS = [
  { value: 'ativo', label: 'Ativo' },
  { value: 'afastado', label: 'Afastado (INSS/Férias/Licença)' },
  { value: 'desligado', label: 'Desligado' },
] as const

export const ESCALAS = [
  '12x36 Diurno',
  '12x36 Noturno',
  '5x2',
  '6x1',
  'Horário comercial',
  'Outra',
] as const

export const CREDENCIAIS = [
  { value: 'rfid', label: 'Tag / Chaveiro RFID' },
  { value: 'biometria', label: 'Biometria' },
  { value: 'facial', label: 'Reconhecimento facial' },
  { value: 'pin', label: 'Senha / PIN' },
] as const

export const PERMISSOES_AREA = [
  { value: 'portaria', label: 'Portaria' },
  { value: 'administracao', label: 'Sala da administração' },
  { value: 'casa-de-maquinas', label: 'Casa de máquinas' },
  { value: 'subsolo', label: 'Subsolo' },
  { value: 'telhado', label: 'Telhado' },
  { value: 'depositos', label: 'Depósitos' },
] as const

export const PERMISSOES_SISTEMA = [
  { value: 'registrar-encomendas', label: 'Registrar encomendas' },
  { value: 'liberar-visitantes', label: 'Liberar visitantes' },
  { value: 'abrir-ocorrencias', label: 'Abrir ocorrências' },
  { value: 'ver-reservas', label: 'Visualizar reservas' },
] as const

export const CERTIFICACOES = [
  { value: 'NR-10', label: 'NR-10 (Elétrica)' },
  { value: 'NR-35', label: 'NR-35 (Trabalho em altura)' },
  { value: 'brigada', label: 'Brigada de incêndio' },
] as const

export const TIPOS_VEICULO = [
  { value: 'carro', label: 'Carro' },
  { value: 'moto', label: 'Moto' },
  { value: 'outro', label: 'Outro' },
] as const

type Values<T extends readonly { value: string }[]> = T[number]['value']

export type Vinculo = Values<typeof VINCULOS>
export type StatusColaborador = Values<typeof STATUS>
export type Credencial = Values<typeof CREDENCIAIS>
export type PermissaoArea = Values<typeof PERMISSOES_AREA>
export type PermissaoSistema = Values<typeof PERMISSOES_SISTEMA>
export type CodigoCertificacao = Values<typeof CERTIFICACOES>

// ───────────────────────── Modelo ─────────────────────────

export interface Colaborador {
  id: string
  matricula: string

  // A. Identificação
  fotoUrl: string | null
  nome: string
  nomeSocial: string
  cpf: string // somente dígitos
  rg: string
  rgOrgaoEmissor: string
  dataNascimento: string // YYYY-MM-DD
  telefone: string
  email: string
  contatoEmergencia: { nome: string; parentesco: string; telefone: string }

  // B. Vínculo e trabalho
  vinculo: Vinculo
  empresaTerceirizada: {
    razaoSocial: string
    cnpj: string // somente dígitos
    supervisorNome: string
    supervisorTelefone: string
  }
  categoria: string // slug de CATEGORIAS
  cargo: string
  status: StatusColaborador
  dataAdmissao: string
  dataDesligamento: string
  escala: string
  horarioEntrada: string // HH:MM
  horarioSaida: string
  intervaloInicio: string
  intervaloFim: string
  posto: string

  // C. Acesso e segurança
  // Guarda apenas QUAIS credenciais existem. Templates biométricos e PIN
  // ficam no equipamento de controle de acesso, nunca neste sistema.
  credenciais: Credencial[]
  tagRfid: string
  permissoesArea: PermissaoArea[]
  permissoesSistema: PermissaoSistema[]
  acessoInicio: string // YYYY-MM-DDTHH:MM, vazio = sem limite
  acessoFim: string
  veiculo: { tipo: string; placa: string; marca: string; modelo: string; cor: string }

  // D. Documentação (apenas datas, sem laudos nem arquivos)
  asoValidade: string
  certificacoes: { codigo: CodigoCertificacao; validade: string }[]
  epiTermoData: string
  lgpdTermoData: string

  createdAt?: string
  updatedAt?: string
}

/** Payload enviado à API (sem campos controlados pelo servidor). */
export type ColaboradorInput = Omit<Colaborador, 'id' | 'fotoUrl' | 'createdAt' | 'updatedAt'>

export const EMPTY_COLABORADOR: ColaboradorInput = {
  matricula: '',
  nome: '',
  nomeSocial: '',
  cpf: '',
  rg: '',
  rgOrgaoEmissor: '',
  dataNascimento: '',
  telefone: '',
  email: '',
  contatoEmergencia: { nome: '', parentesco: '', telefone: '' },
  vinculo: 'clt',
  empresaTerceirizada: { razaoSocial: '', cnpj: '', supervisorNome: '', supervisorTelefone: '' },
  categoria: '',
  cargo: '',
  status: 'ativo',
  dataAdmissao: '',
  dataDesligamento: '',
  escala: '',
  horarioEntrada: '',
  horarioSaida: '',
  intervaloInicio: '',
  intervaloFim: '',
  posto: '',
  credenciais: [],
  tagRfid: '',
  permissoesArea: [],
  permissoesSistema: [],
  acessoInicio: '',
  acessoFim: '',
  veiculo: { tipo: '', placa: '', marca: '', modelo: '', cor: '' },
  asoValidade: '',
  certificacoes: [],
  epiTermoData: '',
  lgpdTermoData: '',
}

// ───────────────────────── Helpers de formato ─────────────────────────

export const onlyDigits = (v: string) => v.replace(/\D/g, '')

export function formatCpf(v: string): string {
  const d = onlyDigits(v).slice(0, 11)
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2')
}

export function formatCnpj(v: string): string {
  const d = onlyDigits(v).slice(0, 14)
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

export function formatTelefone(v: string): string {
  const d = onlyDigits(v).slice(0, 11)
  if (d.length <= 10) return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2')
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2')
}

/** LGPD: exibe só os 2 últimos dígitos na listagem. */
export function maskCpf(v: string): string {
  const d = onlyDigits(v)
  return d.length === 11 ? `***.***.***-${d.slice(9)}` : '—'
}

export function labelOf(list: readonly { value: string; label: string }[], value: string): string {
  return list.find((i) => i.value === value)?.label ?? value
}

export function categoriaLabel(slug: string): string {
  return CATEGORIAS.find((c) => c.slug === slug)?.label ?? slug
}

// ───────────────────────── Validações ─────────────────────────

export function isValidCpf(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  for (const len of [9, 10]) {
    let sum = 0
    for (let i = 0; i < len; i++) sum += Number(d[i]) * (len + 1 - i)
    const dv = ((sum * 10) % 11) % 10
    if (dv !== Number(d[len])) return false
  }
  return true
}

export function isValidCnpj(value: string): boolean {
  const d = onlyDigits(value)
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false
  const calc = (len: number) => {
    const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const sum = weights.reduce((acc, w, i) => acc + w * Number(d[i]), 0)
    const r = sum % 11
    return r < 2 ? 0 : 11 - r
  }
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13])
}

export type FieldErrors = Partial<Record<string, string>>

/** Valida o payload. Usada no servidor (fonte de verdade) e reaproveitável no cliente. */
export function validateColaborador(c: ColaboradorInput): FieldErrors {
  const e: FieldErrors = {}
  const req = (key: string, v: string, msg: string) => {
    if (!v.trim()) e[key] = msg
  }

  req('nome', c.nome, 'Informe o nome completo.')
  if (!isValidCpf(c.cpf)) e.cpf = 'CPF inválido.'
  req('rg', c.rg, 'Informe o RG ou documento com foto.')
  req('rgOrgaoEmissor', c.rgOrgaoEmissor, 'Informe o órgão emissor.')
  req('dataNascimento', c.dataNascimento, 'Informe a data de nascimento.')
  if (c.dataNascimento && c.dataNascimento > new Date().toISOString().slice(0, 10)) {
    e.dataNascimento = 'Data de nascimento no futuro.'
  }
  if (onlyDigits(c.telefone).length < 10) e.telefone = 'Telefone inválido.'
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = 'E-mail inválido.'

  const ce = c.contatoEmergencia
  const anyEmerg = ce.nome || ce.parentesco || ce.telefone
  if (anyEmerg) {
    if (!ce.nome.trim()) e.emergenciaNome = 'Informe o nome do contato.'
    if (onlyDigits(ce.telefone).length < 10) e.emergenciaTelefone = 'Telefone inválido.'
  }

  const cat = CATEGORIAS.find((x) => x.slug === c.categoria)
  if (!cat) e.categoria = 'Selecione a categoria.'
  else if (!(cat.cargos as readonly string[]).includes(c.cargo)) e.cargo = 'Selecione o cargo.'

  if (c.vinculo === 'terceirizado') {
    const t = c.empresaTerceirizada
    req('empresaRazaoSocial', t.razaoSocial, 'Informe a razão social.')
    if (!isValidCnpj(t.cnpj)) e.empresaCnpj = 'CNPJ inválido.'
    req('supervisorNome', t.supervisorNome, 'Informe o supervisor/preposto.')
    if (onlyDigits(t.supervisorTelefone).length < 10) e.supervisorTelefone = 'Telefone inválido.'
  }

  req('dataAdmissao', c.dataAdmissao, 'Informe a data de início.')
  if (c.status === 'desligado' && !c.dataDesligamento) e.dataDesligamento = 'Informe a data de desligamento.'
  if (c.dataDesligamento && c.dataAdmissao && c.dataDesligamento < c.dataAdmissao) {
    e.dataDesligamento = 'Anterior à admissão.'
  }
  req('escala', c.escala, 'Selecione a escala.')
  req('horarioEntrada', c.horarioEntrada, 'Informe a entrada.')
  req('horarioSaida', c.horarioSaida, 'Informe a saída.')
  if (Boolean(c.intervaloInicio) !== Boolean(c.intervaloFim)) e.intervaloInicio = 'Informe início e fim do intervalo.'

  if (c.credenciais.includes('rfid') && !c.tagRfid.trim()) e.tagRfid = 'Informe o código da tag.'
  if (c.vinculo === 'temporario' && (!c.acessoInicio || !c.acessoFim)) {
    e.acessoFim = 'Temporários precisam de início e fim de acesso.'
  }
  if (c.acessoInicio && c.acessoFim && c.acessoFim <= c.acessoInicio) {
    e.acessoFim = 'O fim deve ser posterior ao início.'
  }

  const v = c.veiculo
  if (v.placa && !/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v.placa.toUpperCase().replace(/[^A-Z0-9]/g, ''))) {
    e.veiculoPlaca = 'Placa inválida.'
  }

  if (!c.lgpdTermoData) e.lgpdTermoData = 'O termo de ciência LGPD é obrigatório.'
  return e
}

// ───────────────────────── Alertas ─────────────────────────

export type Alerta = { tipo: 'aso-vencido' | 'aso-vencendo' | 'acesso-expirado' | 'acesso-expirando'; texto: string }

const DIA = 86_400_000

export function alertasDe(c: Colaborador, agora = Date.now()): Alerta[] {
  const out: Alerta[] = []
  if (c.status === 'desligado') return out

  if (c.asoValidade) {
    const dias = Math.floor((new Date(`${c.asoValidade}T23:59:59`).getTime() - agora) / DIA)
    if (dias < 0) out.push({ tipo: 'aso-vencido', texto: 'ASO vencido' })
    else if (dias <= 30) out.push({ tipo: 'aso-vencendo', texto: `ASO vence em ${dias} d` })
  }
  if (c.acessoFim) {
    const diff = new Date(c.acessoFim).getTime() - agora
    if (diff < 0) out.push({ tipo: 'acesso-expirado', texto: 'Acesso expirado' })
    else if (diff <= 3 * DIA) out.push({ tipo: 'acesso-expirando', texto: 'Acesso expira em breve' })
  }
  return out
}
