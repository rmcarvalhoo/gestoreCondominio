import { notFound, redirect } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { getToken } from '@/lib/session'
import type { Condominio, CondominiosResponse } from '@/lib/types'

/** Autentica, carrega o usuário e confirma que ele tem acesso ao condomínio. */
export async function loadCondominioContext(id: string) {
  const token = await getToken()
  if (!token) redirect('/')

  let data: CondominiosResponse
  try {
    const res = await apiFetch('/api/me/condominios', {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`Erro ${res.status}`)
    data = (await res.json()) as CondominiosResponse
  } catch {
    redirect('/')
  }

  const condominio: Condominio | undefined = data.condominios.find((c) => c.id === id)
  if (!condominio) notFound()

  return { token, user: data.user, condominio }
}
