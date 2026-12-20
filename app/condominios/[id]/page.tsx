export const instant = false

import { redirect, notFound } from 'next/navigation'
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
    cache: 'no-store',
  })

  if (!res.ok) throw new Error(`Erro ${res.status}`)
  return res.json() as Promise<CondominiosResponse>
}

const MODULOS = [
  { slug: 'area-condominio',       label: 'Área do Condomínio',      icon: '/icons/icon-0-area-condominio.jpeg' },
  { slug: 'livro-ocorrencia',      label: 'Livro de Ocorrência',     icon: '/icons/icon-1-livro-ocorrencia.jpeg' },
  { slug: 'encomendas',            label: 'Encomendas',              icon: '/icons/icon-2-encomendas.jpeg' },
  { slug: 'vaga-garagem',          label: 'Vaga de Garagem',         icon: '/icons/icon-3-vaga-garagem.jpeg' },
  { slug: 'implantacao',           label: 'Implantação',             icon: '/icons/icon-4-implantacao.jpeg' },
  { slug: 'fornecedores',          label: 'Fornecedores',            icon: '/icons/icon-5-fornecedores.jpeg' },
  { slug: 'ocorrencia-operacional',label: 'Ocorrência Operacional',  icon: '/icons/icon-6-ocorrencia-operacional.jpeg' },
  { slug: 'cadastro-moradores',    label: 'Cadastro de Moradores',   icon: '/icons/icon-7-cadastro-moradores.jpeg' },
  { slug: 'cadastro-colaborador',  label: 'Cadastro de Colaborador', icon: '/icons/icon-8-cadastro-colaborador.jpeg' },
]

export default async function CondominioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const token = await getToken()
  if (!token) redirect('/')

  let data: CondominiosResponse
  try {
    data = await fetchCondominios(token)
  } catch {
    redirect('/')
  }

  const condominio: Condominio | undefined = data.condominios.find((c) => c.id === id)
  if (!condominio) notFound()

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
              <span className="font-medium">{data.user.name}</span>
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

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Back link */}
        <Link
          href="/condominios"
          className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 hover:underline mb-6"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Voltar aos condomínios
        </Link>

        {/* Condominio header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">{condominio.nomeFantasia}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {condominio.logradouro}, {condominio.numero}
            {condominio.complemento ? ` — ${condominio.complemento}` : ''} · {condominio.cidade} / {condominio.estado}
          </p>
        </div>

        {/* Module grid */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {MODULOS.map((modulo, index) => (
            <Link
              key={modulo.slug}
              href={`/condominios/${id}/modulo/${modulo.slug}`}
              className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="relative aspect-[408/212]">
                <Image
                  src={modulo.icon}
                  alt={modulo.label}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                {/* Subtle overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                {/* Index badge */}
                <span className="absolute top-2 left-3 text-xs font-bold text-white/70">
                  {index}
                </span>
              </div>
              {/* Label bar */}
              <div className="absolute bottom-0 left-0 right-0 bg-black/30 px-4 py-2">
                <span className="text-sm font-semibold text-white drop-shadow">
                  {modulo.label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
