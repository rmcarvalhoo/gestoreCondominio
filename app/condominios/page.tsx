export const instant = false

import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getToken } from '@/lib/session'
import { logoutAction } from '@/app/actions/auth'
import type { CondominiosResponse, Condominio } from '@/lib/types'

async function fetchCondominios(token: string): Promise<CondominiosResponse> {
  const res = await fetch('http://localhost:3000/api/me/condominios', {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    // Always fetch fresh data on each request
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
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-indigo-600">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H3.75A.75.75 0 013 21V9.75z"
                />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 21V12h6v9" />
              </svg>
            </div>
            <span className="font-bold text-slate-800 text-lg">Gestore Condomínio</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600 hidden sm:block">
              Olá, <span className="font-medium">{user.name}</span>
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-sm text-slate-500 hover:text-red-600 hover:underline transition"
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
          <h1 className="text-2xl font-bold text-slate-800">Seus Condomínios</h1>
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
      <div className="relative h-44 bg-indigo-50">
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
        <h2 className="font-bold text-slate-800 text-base leading-tight mb-1">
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
            className="block w-full text-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 transition"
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
      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <svg
          className="w-8 h-8 text-slate-400"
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
      <h2 className="text-lg font-semibold text-slate-700">Nenhum condomínio</h2>
      <p className="text-sm text-slate-500 mt-1 max-w-xs">
        Sua conta ainda não possui condomínios vinculados. Entre em contato com o administrador.
      </p>
    </div>
  )
}
