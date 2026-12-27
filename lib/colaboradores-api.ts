import { apiFetch } from '@/lib/api'
import { withBase } from '@/lib/base-path'
import type { Colaborador } from '@/lib/colaboradores'

/**
 * A foto exige Bearer token, que o navegador não envia em <img>.
 * Aponta para o route handler local (app/api/colaboradores/...), que repassa o token do cookie.
 */
function withLocalFoto(c: Colaborador, condominioId: string): Colaborador {
  if (!c.fotoUrl) return c
  const v = c.fotoUrl.split('?v=')[1] ?? ''
  const url = `/api/colaboradores/${encodeURIComponent(condominioId)}/${encodeURIComponent(c.id)}/foto`
  return { ...c, fotoUrl: withBase(v ? `${url}?v=${encodeURIComponent(v)}` : url) }
}

// Contrato assumido (ver docs/colaboradores-api.md):
//   GET  /api/me/condominios/{id}/colaboradores
//   GET  /api/me/condominios/{id}/colaboradores/{colabId}

function authHeaders(token: string): HeadersInit {
  return { Accept: 'application/json', Authorization: `Bearer ${token}` }
}

export async function listColaboradores(token: string, condominioId: string): Promise<Colaborador[]> {
  const res = await apiFetch(`/api/me/condominios/${encodeURIComponent(condominioId)}/colaboradores`, {
    headers: authHeaders(token),
    cache: 'no-store',
    redirect: 'manual',
  })
  if (!res.ok) throw new Error(`Erro ${res.status} ao listar colaboradores`)
  const body = (await res.json()) as { colaboradores: Colaborador[] } | Colaborador[]
  return (Array.isArray(body) ? body : body.colaboradores).map((c) => withLocalFoto(c, condominioId))
}

export async function getColaborador(
  token: string,
  condominioId: string,
  colabId: string,
): Promise<Colaborador | null> {
  const res = await apiFetch(
    `/api/me/condominios/${encodeURIComponent(condominioId)}/colaboradores/${encodeURIComponent(colabId)}`,
    { headers: authHeaders(token), cache: 'no-store', redirect: 'manual' },
  )
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Erro ${res.status} ao carregar colaborador`)
  return withLocalFoto((await res.json()) as Colaborador, condominioId)
}
