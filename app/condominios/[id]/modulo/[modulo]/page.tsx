export const instant = false

import { redirect, notFound } from 'next/navigation'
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

  if (!res.ok) throw new Error(`Erro ${res.status}`)
  return res.json() as Promise<CondominiosResponse>
}

const MODULOS: Record<string, { index: number; label: string; icon: string }> = {
  'area-condominio':        { index: 0, label: 'Área do Condomínio',      icon: withBase('/icons/icon-0-area-condominio.jpeg') },
  'livro-ocorrencia':       { index: 1, label: 'Livro de Ocorrência',     icon: withBase('/icons/icon-1-livro-ocorrencia.jpeg') },
  'encomendas':             { index: 2, label: 'Encomendas',              icon: withBase('/icons/icon-2-encomendas.jpeg') },
  'vaga-garagem':           { index: 3, label: 'Vaga de Garagem',         icon: withBase('/icons/icon-3-vaga-garagem.jpeg') },
  'implantacao':            { index: 4, label: 'Implantação',             icon: withBase('/icons/icon-4-implantacao.jpeg') },
  'fornecedores':           { index: 5, label: 'Fornecedores',            icon: withBase('/icons/icon-5-fornecedores.jpeg') },
  'ocorrencia-operacional': { index: 6, label: 'Ocorrência Operacional',  icon: withBase('/icons/icon-6-ocorrencia-operacional.jpeg') },
  'cadastro-moradores':     { index: 7, label: 'Cadastro de Moradores',   icon: withBase('/icons/icon-7-cadastro-moradores.jpeg') },
  'cadastro-colaborador':   { index: 8, label: 'Cadastro de Colaborador', icon: withBase('/icons/icon-8-cadastro-colaborador.jpeg') },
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
    <div className="min-h-screen bg-[#f8f7f4]">
      {/* Top bar */}
      <header className="bg-[#0d1f3c] shadow-sm">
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
              <span className="font-medium text-white">{data.user.name}</span>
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

      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Back link */}
        <Link
          href={`/condominios/${id}`}
          className="inline-flex items-center gap-1 text-sm text-[#c9a84c] hover:text-[#a8882e] hover:underline mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Voltar ao condomínio
        </Link>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Condominio hero image */}
          <div className="relative h-48 sm:h-64 bg-[#0d1f3c]/10">
            <Image
              src={`https://picsum.photos/seed/${condominio.id}/1200/600`}
              alt={`Foto de ${condominio.nomeFantasia}`}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 768px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1f3c]/70 to-transparent" />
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
              <p className="text-xs text-[#c9a84c] uppercase tracking-widest mb-1 font-semibold">
                {modulo.index} — Módulo
              </p>
              <h1 className="text-2xl font-bold text-[#0d1f3c]">{modulo.label}</h1>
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
