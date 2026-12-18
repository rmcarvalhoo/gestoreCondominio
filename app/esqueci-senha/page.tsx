import Link from 'next/link'

export default function EsqueciSenhaPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
          <svg
            className="w-8 h-8 text-indigo-600"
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
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Recuperar senha</h1>
        <p className="text-sm text-slate-500 mb-6">
          Esta funcionalidade estará disponível em breve. Entre em contato com o administrador do sistema.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          Voltar ao login
        </Link>
      </div>
    </main>
  )
}
