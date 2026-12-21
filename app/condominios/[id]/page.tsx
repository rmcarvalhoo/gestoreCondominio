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

const MODULOS = [
  { slug: 'area-condominio',        label: 'Área do Condomínio',      icon: withBase('/icons/icon-0-area-condominio.jpeg') },
  { slug: 'livro-ocorrencia',       label: 'Livro de Ocorrência',     icon: withBase('/icons/icon-1-livro-ocorrencia.jpeg') },
  { slug: 'encomendas',             label: 'Encomendas',              icon: withBase('/icons/icon-2-encomendas.jpeg') },
  { slug: 'vaga-garagem',           label: 'Vaga de Garagem',         icon: withBase('/icons/icon-3-vaga-garagem.jpeg') },
  { slug: 'implantacao',            label: 'Implantação',             icon: withBase('/icons/icon-4-implantacao.jpeg') },
  { slug: 'fornecedores',           label: 'Fornecedores',            icon: withBase('/icons/icon-5-fornecedores.jpeg') },
  { slug: 'ocorrencia-operacional', label: 'Ocorrência Operacional',  icon: withBase('/icons/icon-6-ocorrencia-operacional.jpeg') },
  { slug: 'cadastro-moradores',     label: 'Cadastro de Moradores',   icon: withBase('/icons/icon-7-cadastro-moradores.jpeg') },
  { slug: 'cadastro-colaborador',   label: 'Cadastro de Colaborador', icon: withBase('/icons/icon-8-cadastro-colaborador.jpeg') },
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

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
        {/* Back link */}
        <Link
          href="/condominios"
          className="inline-flex items-center gap-1 text-sm text-[#c9a84c] hover:text-[#a8882e] hover:underline mb-6"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Voltar aos condomínios
        </Link>

        {/* Condominio header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#0d1f3c]">{condominio.nomeFantasia}</h1>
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
              className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-lg transition-shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a84c]"
            >
              <div className="relative aspect-[408/212]">
                <Image
                  src={modulo.icon}
                  alt={modulo.label}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                <span className="absolute top-2 left-3 text-xs font-bold text-white/70">
                  {index}
                </span>
              </div>
              {/* Label bar */}
              <div className="absolute bottom-0 left-0 right-0 bg-[#0d1f3c]/75 px-4 py-2">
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
