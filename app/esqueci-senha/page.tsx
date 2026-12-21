import Link from 'next/link'
import Image from 'next/image'
import { withBase } from '@/lib/base-path'

export default function EsqueciSenhaPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d1f3c] to-[#1a3560] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="flex justify-center mb-4">
          <Image
            src={withBase('/logo.jpeg')}
            alt="Gestorê Condomínio"
            width={180}
            height={65}
            className="object-contain rounded-lg"
            priority
          />
        </div>
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#c9a84c]/15 mb-4">
          <svg
            className="w-7 h-7 text-[#c9a84c]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.5 10.5V7a4.5 4.5 0 10-9 0v3.5m-2 0h13a1 1 0 011 1v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8a1 1 0 011-1z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[#0d1f3c] mb-2">Recuperar senha</h1>
        <p className="text-sm text-slate-500 mb-6">
          Esta funcionalidade estará disponível em breve. Entre em contato com o administrador do sistema.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-[#c9a84c] px-6 py-2.5 text-sm font-semibold text-[#0d1f3c] hover:bg-[#dfc06a] transition"
        >
          Voltar ao login
        </Link>
      </div>
    </main>
  )
}
