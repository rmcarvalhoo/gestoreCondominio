'use server'

import { redirect } from 'next/navigation'
import { getToken } from '@/lib/session'
import { apiFetch } from '@/lib/api'
import {
  CATEGORIAS,
  CERTIFICACOES,
  CREDENCIAIS,
  ESCALAS,
  PERMISSOES_AREA,
  PERMISSOES_SISTEMA,
  STATUS,
  VINCULOS,
  onlyDigits,
  validateColaborador,
  type ColaboradorInput,
  type FieldErrors,
} from '@/lib/colaboradores'

export interface SaveState {
  error?: string
  fieldErrors?: FieldErrors
  /** Valores enviados, para o formulário não perder o que o usuário digitou. */
  values?: ColaboradorInput
}

const MAX_FOTO = 2 * 1024 * 1024
const FOTO_TIPOS = ['image/jpeg', 'image/png', 'image/webp']

const str = (fd: FormData, k: string) => {
  const v = fd.get(k)
  return typeof v === 'string' ? v.trim() : ''
}

/** Mantém só valores que existem na lista fixa (ignora qualquer outro enviado). */
function pick<T extends string>(fd: FormData, k: string, allowed: readonly { value: T }[]): T[] {
  const set = new Set<string>(allowed.map((a) => a.value))
  return fd.getAll(k).filter((v): v is T => typeof v === 'string' && set.has(v))
}

function oneOf<T extends string>(v: string, allowed: readonly { value: T }[], fallback: T): T {
  return (allowed.find((a) => a.value === v)?.value ?? fallback) as T
}

function parse(fd: FormData): ColaboradorInput {
  const escala = str(fd, 'escala')
  return {
    matricula: str(fd, 'matricula'),
    nome: str(fd, 'nome'),
    nomeSocial: str(fd, 'nomeSocial'),
    cpf: onlyDigits(str(fd, 'cpf')),
    rg: str(fd, 'rg'),
    rgOrgaoEmissor: str(fd, 'rgOrgaoEmissor'),
    dataNascimento: str(fd, 'dataNascimento'),
    telefone: onlyDigits(str(fd, 'telefone')),
    email: str(fd, 'email').toLowerCase(),
    contatoEmergencia: {
      nome: str(fd, 'emergenciaNome'),
      parentesco: str(fd, 'emergenciaParentesco'),
      telefone: onlyDigits(str(fd, 'emergenciaTelefone')),
    },
    vinculo: oneOf(str(fd, 'vinculo'), VINCULOS, 'clt'),
    empresaTerceirizada: {
      razaoSocial: str(fd, 'empresaRazaoSocial'),
      cnpj: onlyDigits(str(fd, 'empresaCnpj')),
      supervisorNome: str(fd, 'supervisorNome'),
      supervisorTelefone: onlyDigits(str(fd, 'supervisorTelefone')),
    },
    categoria: CATEGORIAS.find((c) => c.slug === str(fd, 'categoria'))?.slug ?? '',
    cargo: str(fd, 'cargo'),
    status: oneOf(str(fd, 'status'), STATUS, 'ativo'),
    dataAdmissao: str(fd, 'dataAdmissao'),
    dataDesligamento: str(fd, 'dataDesligamento'),
    escala: (ESCALAS as readonly string[]).includes(escala) ? escala : '',
    horarioEntrada: str(fd, 'horarioEntrada'),
    horarioSaida: str(fd, 'horarioSaida'),
    intervaloInicio: str(fd, 'intervaloInicio'),
    intervaloFim: str(fd, 'intervaloFim'),
    posto: str(fd, 'posto'),
    credenciais: pick(fd, 'credenciais', CREDENCIAIS),
    tagRfid: str(fd, 'tagRfid'),
    permissoesArea: pick(fd, 'permissoesArea', PERMISSOES_AREA),
    permissoesSistema: pick(fd, 'permissoesSistema', PERMISSOES_SISTEMA),
    acessoInicio: str(fd, 'acessoInicio'),
    acessoFim: str(fd, 'acessoFim'),
    veiculo: {
      tipo: str(fd, 'veiculoTipo'),
      placa: str(fd, 'veiculoPlaca').toUpperCase().replace(/[^A-Z0-9]/g, ''),
      marca: str(fd, 'veiculoMarca'),
      modelo: str(fd, 'veiculoModelo'),
      cor: str(fd, 'veiculoCor'),
    },
    asoValidade: str(fd, 'asoValidade'),
    certificacoes: CERTIFICACOES.flatMap((c) =>
      fd.get(`cert_${c.value}`) === 'on' ? [{ codigo: c.value, validade: str(fd, `cert_${c.value}_validade`) }] : [],
    ),
    epiTermoData: str(fd, 'epiTermoData'),
    lgpdTermoData: str(fd, 'lgpdTermoData'),
  }
}

/** Bind: saveColaboradorAction.bind(null, condominioId, colabId | null) */
export async function saveColaboradorAction(
  condominioId: string,
  colabId: string | null,
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const token = await getToken()
  if (!token) redirect('/')

  const values = parse(formData)

  // Regras de campos dependentes: não envia dados de um vínculo que não se aplica.
  if (values.vinculo !== 'terceirizado') {
    values.empresaTerceirizada = { razaoSocial: '', cnpj: '', supervisorNome: '', supervisorTelefone: '' }
  }
  if (!values.credenciais.includes('rfid')) values.tagRfid = ''

  const fieldErrors = validateColaborador(values)

  const foto = formData.get('foto')
  const temFoto = foto instanceof File && foto.size > 0
  if (temFoto) {
    if (!FOTO_TIPOS.includes(foto.type)) fieldErrors.foto = 'Use JPEG, PNG ou WebP.'
    else if (foto.size > MAX_FOTO) fieldErrors.foto = 'A foto deve ter no máximo 2 MB.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: 'Corrija os campos destacados.', fieldErrors, values }
  }

  const body = new FormData()
  body.set('dados', JSON.stringify(values))
  if (temFoto) body.set('foto', foto)

  const base = `/api/me/condominios/${encodeURIComponent(condominioId)}/colaboradores`
  const path = colabId ? `${base}/${encodeURIComponent(colabId)}` : base

  let status: number
  let apiError: string | undefined
  try {
    const res = await apiFetch(path, {
      method: colabId ? 'PUT' : 'POST',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      body,
      redirect: 'manual', // um redirect (ex.: para /login) não pode ser tratado como sucesso
    })
    status = res.status
    if (!res.ok) {
      apiError = ((await res.json().catch(() => null)) as { error?: string } | null)?.error
    }
  } catch {
    return { error: 'Não foi possível conectar ao servidor. Tente novamente.', values }
  }

  if (status === 401) redirect('/')
  if (status === 409) {
    return { error: 'Já existe um colaborador com este CPF.', fieldErrors: { cpf: 'CPF já cadastrado.' }, values }
  }
  if (status === 404) {
    return { error: 'A API de colaboradores não foi encontrada (404). O endpoint ainda não existe no backend.', values }
  }
  if (status < 200 || status >= 300) {
    return { error: apiError ?? `Não foi possível salvar (erro ${status}).`, values }
  }

  redirect(`/condominios/${condominioId}/modulo/cadastro-colaborador`)
}
