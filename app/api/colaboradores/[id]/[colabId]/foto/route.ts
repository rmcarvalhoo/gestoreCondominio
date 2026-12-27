import { getToken } from '@/lib/session'
import { apiFetch } from '@/lib/api'

// Repassa a foto do colaborador usando o token do cookie httpOnly.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; colabId: string }> },
) {
  const token = await getToken()
  if (!token) return new Response('Não autorizado', { status: 401 })

  const { id, colabId } = await params
  const res = await apiFetch(
    `/api/me/condominios/${encodeURIComponent(id)}/colaboradores/${encodeURIComponent(colabId)}/foto`,
    { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', redirect: 'manual' },
  )
  if (!res.ok) return new Response('Foto não encontrada', { status: res.status === 404 ? 404 : 502 })

  return new Response(res.body, {
    headers: {
      'Content-Type': res.headers.get('content-type') ?? 'application/octet-stream',
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
