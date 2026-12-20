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

const MODULOS: Record<string, { index: number; label: string; icon: string }> = {
  'area-condominio':        { index: 0, label: 'Área do Condomínio',      icon: '/icons/icon-0-area-condominio.jpeg' },
  'livro-ocorrencia':       { index: 1, label: 'Livro de Ocorrência',     icon: '/icons/icon-1-livro-ocorrencia.jpeg' },
  'encomendas':             { index: 2, label: 'Encomendas',              icon: '/icons/icon-2-encomendas.jpeg' },
  'vaga-garagem':           { index: 3, label: 'Vaga de Garagem',         icon: '/icons/icon-3-vaga-garagem.jpeg' },
  'implantacao':            { index: 4, label: 'Implantação',             icon: '/icons/icon-4-implantacao.jpeg' },
  'fornecedores':           { index: 5, label: 'Fornecedores',            icon: '/icons/icon-5-fornecedores.jpeg' },
  'ocorrencia-operacional': { index: 6, label: 'Ocorrência Operacional',  icon: '/icons/icon-6-ocorrencia-operacional.jpeg' },
  'cadastro-moradores':     { index: 7, label: 'Cadastro de Moradores',   icon: '/icons/icon-7-cadastro-moradores.jpeg' },
  'cadastro-colaborador':   { index: 8, label: 'Cadastro de Colaborador', icon: '/icons/icon-8-cadastro-colaborador.jpeg' },
}

export default async function ModuloPage({
  params,
}: {
  params: Promise<{ id: string; modulo: string }>
}) {
  const { id, modulo: moduloSlug } = await params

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

  const modulo = MODULOS[moduloSlug]
  if (!modulo) notFound()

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

      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Back link */}
        <Link
          href={`/condominios/${id}`}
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
          Voltar ao condomínio
        </Link>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Condominio hero image */}
          <div className="relative h-48 sm:h-64 bg-indigo-50">
            <Image
              src={`https://picsum.photos/seed/${condominio.id}/1200/600`}
              alt={`Foto de ${condominio.nomeFantasia}`}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 768px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
            <div className="absolute bottom-0 left-0 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/70 mb-1">
                Condomínio
              </p>
              <h2 className="text-2xl font-bold text-white leading-tight">
                {condominio.nomeFantasia}
              </h2>
            </div>
          </div>

          {/* Module section */}
          <div className="p-6 sm:p-8">
            {/* Module icon */}
            <div className="relative w-full max-w-xs mx-auto rounded-xl overflow-hidden shadow mb-6 aspect-[408/212]">
              <Image
                src={modulo.icon}
                alt={modulo.label}
                fill
                className="object-cover"
                sizes="(max-width: 384px) 100vw, 384px"
              />
            </div>

            {/* Module title */}
            <div className="text-center">
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">
                {modulo.index} — Módulo
              </p>
              <h1 className="text-2xl font-bold text-slate-800">{modulo.label}</h1>
              <p className="text-sm text-slate-500 mt-2">
                {condominio.nomeFantasia}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
