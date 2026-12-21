'use client'

import { useActionState } from 'react'
import { loginAction, type LoginState } from '@/app/actions/auth'
import Image from 'next/image'
import Link from 'next/link'
import { withBase } from '@/lib/base-path'

const initialState: LoginState = {}

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState)

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d1f3c] to-[#1a3560] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-4">
            <Image
              src={withBase('/logo.jpeg')}
              alt="Gestorê Condomínio"
              width={220}
              height={80}
              className="object-contain rounded-lg"
              priority
            />
          </div>
          <p className="text-sm text-slate-500 mt-1">Faça login para continuar</p>
        </div>

        <form action={formAction} className="space-y-5">
          {/* Error banner */}
          {state.error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {state.error}
            </div>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="seu@email.com"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#c9a84c] focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 transition"
            />
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#c9a84c] focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 transition"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-[#c9a84c] px-4 py-2.5 text-sm font-semibold text-[#0d1f3c] hover:bg-[#dfc06a] focus:outline-none focus:ring-2 focus:ring-[#c9a84c] focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {isPending ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        {/* Forgot password */}
        <p className="mt-5 text-center text-sm text-slate-500">
          <Link
            href="/esqueci-senha"
            className="text-[#c9a84c] hover:text-[#a8882e] hover:underline font-medium"
          >
            Esqueci minha senha
          </Link>
        </p>
      </div>
    </main>
  )
}
