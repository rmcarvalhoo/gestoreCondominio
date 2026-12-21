export const instant = false

import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getToken } from '@/lib/session'
import { logoutAction } from '@/app/actions/auth'
import type { CondominiosResponse, Condominio } from '@/lib/types'
import { withBase } from '@/lib/base-path'
import { apiFetch } from '@/lib/api'

async function fetchCondominios(token: string): Promise<CondominiosResponse> {
  const res = await apiFetch('/api/me/condominios', {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error(`Erro ${res.status} ao carregar condomínios`)
  }

  return res.json() as Promise<CondominiosResponse>
}

export default async function CondominiosPage() {
  const token = await getToken()
  if (!token) {
    redirect('/')
  }

  let data: CondominiosResponse
  try {
    data = await fetchCondominios(token)
  } catch {
    redirect('/')
  }

  const { user, condominios } = data

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      {/* Top bar */}
      <header className="bg-[#0d1f3c] border-b border-[#0d1f3c] shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src={withBase('/logo.jpeg')}
              alt="Gestorê Condomínio"
              width={130}
              height={46}
              className="object-contain rounded"
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-white/70 hidden sm:block">
              Olá, <span className="font-medium text-white">{user.name}</span>
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-sm text-white/60 hover:text-[#c9a84c] hover:underline transition"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#0d1f3c]">Seus Condomínios</h1>
          <p className="text-sm text-slate-500 mt-1">
            {condominios.length === 0
              ? 'Nenhum condomínio vinculado à sua conta.'
              : `${condominios.length} condomínio${condominios.length > 1 ? 's' : ''} encontrado${condominios.length > 1 ? 's' : ''}`}
          </p>
        </div>

        {condominios.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {condominios.map((cond) => (
              <CondominioCard key={cond.id} condominio={cond} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function CondominioCard({ condominio }: { condominio: Condominio }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="relative h-44 bg-[#0d1f3c]/10">
        <Image
          src={`https://picsum.photos/seed/${condominio.id}/600/400`}
          alt={`Foto de ${condominio.nomeFantasia}`}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {/* Active badge */}
        <span
          className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-semibold ${
            condominio.ativo
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}
        >
          {condominio.ativo ? 'Ativo' : 'Inativo'}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1">
        <h2 className="font-bold text-[#0d1f3c] text-base leading-tight mb-1">
          {condominio.nomeFantasia}
        </h2>
        <p className="text-xs text-slate-500 mb-1">
          {condominio.logradouro}, {condominio.numero}
          {condominio.complemento ? ` — ${condominio.complemento}` : ''}
        </p>
        <p className="text-xs text-slate-500 mb-4">
          {condominio.cidade} / {condominio.estado}
        </p>

        <div className="mt-auto">
          <Link
            href={`/condominios/${condominio.id}`}
            className="block w-full text-center rounded-lg bg-[#c9a84c] px-4 py-2 text-sm font-semibold text-[#0d1f3c] hover:bg-[#dfc06a] focus:outline-none focus:ring-2 focus:ring-[#c9a84c] focus:ring-offset-2 transition"
          >
            Acessar
          </Link>
        </div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-[#0d1f3c]/10 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-[#c9a84c]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z"
          />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-[#0d1f3c]">Nenhum condomínio</h2>
      <p className="text-sm text-slate-500 mt-1 max-w-xs">
        Sua conta ainda não possui condomínios vinculados. Entre em contato com o administrador.
      </p>
    </div>
  )
}
