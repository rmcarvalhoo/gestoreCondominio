export const instant = false

import Link from 'next/link'
import { AppHeader } from '@/components/app-header'
import { loadCondominioContext } from '@/lib/condominio-context'
import { listColaboradores } from '@/lib/colaboradores-api'
import {
  CATEGORIAS,
  STATUS,
  VINCULOS,
  alertasDe,
  categoriaLabel,
  labelOf,
  maskCpf,
  onlyDigits,
  type Colaborador,
} from '@/lib/colaboradores'

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

const statusStyle: Record<string, string> = {
  ativo: 'bg-emerald-50 text-emerald-700',
  afastado: 'bg-amber-50 text-amber-700',
  desligado: 'bg-slate-100 text-slate-600',
}

const field =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-[#c9a84c] focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30'

export default async function ColaboradoresPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { id } = await params
  const sp = await searchParams
  const q = one(sp.q).trim()
  const categoria = one(sp.categoria)
  const status = one(sp.status)

  const { token, user, condominio } = await loadCondominioContext(id)

  let todos: Colaborador[] = []
  let loadError = false
  try {
    todos = await listColaboradores(token, id)
  } catch {
    loadError = true
  }

  const qDigits = onlyDigits(q)
  const colaboradores = todos
    .filter((c) => !categoria || c.categoria === categoria)
    .filter((c) => !status || c.status === status)
    .filter(
      (c) =>
        !q ||
        norm(`${c.nome} ${c.nomeSocial} ${c.matricula} ${c.cargo}`).includes(norm(q)) ||
        (qDigits.length >= 3 && c.cpf.includes(qDigits)),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  const base = `/condominios/${id}/modulo/cadastro-colaborador`

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AppHeader userName={user.name} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href={`/condominios/${id}`}
          className="inline-flex items-center gap-1 text-sm text-[#c9a84c] hover:text-[#a8882e] hover:underline mb-6"
        >
          ← Voltar ao condomínio
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs text-[#c9a84c] uppercase tracking-widest font-semibold">8 — Módulo</p>
            <h1 className="text-2xl font-bold text-[#0d1f3c]">Cadastro de Colaborador</h1>
            <p className="text-sm text-slate-500 mt-1">{condominio.nomeFantasia}</p>
          </div>
          <Link
            href={`${base}/novo`}
            className="rounded-lg bg-[#0d1f3c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1a3560] transition"
          >
            Novo colaborador
          </Link>
        </div>

        {/* Filtros (GET, sem JavaScript) */}
        <form method="get" className="flex flex-wrap gap-3 mb-6">
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nome, matrícula, cargo ou CPF"
            aria-label="Buscar"
            className={`${field} flex-1 min-w-60`}
          />
          <select name="categoria" defaultValue={categoria} aria-label="Categoria" className={field}>
            <option value="">Todas as categorias</option>
            {CATEGORIAS.map((c) => (
              <option key={c.slug} value={c.slug}>{c.label}</option>
            ))}
          </select>
          <select name="status" defaultValue={status} aria-label="Status" className={field}>
            <option value="">Todos os status</option>
            {STATUS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <button type="submit" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Filtrar
          </button>
          {(q || categoria || status) && (
            <Link href={base} className="self-center text-sm text-slate-500 hover:underline">
              Limpar
            </Link>
          )}
        </form>

        {loadError ? (
          <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            Não foi possível carregar os colaboradores. Tente novamente em instantes.
          </div>
        ) : colaboradores.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            {todos.length === 0 ? 'Nenhum colaborador cadastrado.' : 'Nenhum colaborador encontrado com esses filtros.'}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Colaborador</th>
                  <th className="px-4 py-3">Categoria / cargo</th>
                  <th className="px-4 py-3">Vínculo</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Alertas</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {colaboradores.map((c) => {
                  const alertas = alertasDe(c)
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {c.fotoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.fotoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                          ) : (
                            <span className="h-10 w-10 rounded-full bg-[#0d1f3c]/10 text-[#0d1f3c] grid place-items-center text-sm font-bold">
                              {c.nome.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div>
                            <p className="font-medium text-slate-800">{c.nomeSocial || c.nome}</p>
                            <p className="text-xs text-slate-500">
                              {c.matricula ? `Mat. ${c.matricula} · ` : ''}
                              {maskCpf(c.cpf)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-slate-800">{c.cargo}</p>
                        <p className="text-xs text-slate-500">{categoriaLabel(c.categoria)}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {labelOf(VINCULOS, c.vinculo)}
                        {c.vinculo === 'terceirizado' && c.empresaTerceirizada.razaoSocial && (
                          <p className="text-xs text-slate-500">{c.empresaTerceirizada.razaoSocial}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle[c.status] ?? ''}`}>
                          {labelOf(STATUS, c.status).split(' (')[0]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {alertas.map((a) => (
                            <span
                              key={a.tipo}
                              className={`rounded px-2 py-0.5 text-xs font-medium ${
                                a.tipo.endsWith('vencido') || a.tipo.endsWith('expirado')
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {a.texto}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`${base}/${c.id}`} className="text-[#a8882e] font-medium hover:underline">
                          Editar
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
