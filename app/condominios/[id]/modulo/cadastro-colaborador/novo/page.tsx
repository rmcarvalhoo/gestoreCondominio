export const instant = false

import Link from 'next/link'
import { AppHeader } from '@/components/app-header'
import { ColaboradorForm } from '@/components/colaboradores/colaborador-form'
import { saveColaboradorAction } from '@/app/actions/colaboradores'
import { loadCondominioContext } from '@/lib/condominio-context'

export default async function NovoColaboradorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { user, condominio } = await loadCondominioContext(id)
  const back = `/condominios/${id}/modulo/cadastro-colaborador`

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <AppHeader userName={user.name} />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
        <Link href={back} className="inline-flex items-center gap-1 text-sm text-[#c9a84c] hover:text-[#a8882e] hover:underline mb-6">
          ← Voltar à lista
        </Link>
        <h1 className="text-2xl font-bold text-[#0d1f3c]">Novo colaborador</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">{condominio.nomeFantasia}</p>
        <ColaboradorForm action={saveColaboradorAction.bind(null, id, null)} cancelHref={back} />
      </main>
    </div>
  )
}
