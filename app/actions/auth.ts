'use server'

import { redirect } from 'next/navigation'
import { setToken, clearToken } from '@/lib/session'
import type { TokenResponse } from '@/lib/types'
import { apiFetch } from '@/lib/api'

export interface LoginState {
  error?: string
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Informe o e-mail e a senha.' }
  }

  // 1. Authenticate and get token
  let tokenData: TokenResponse
  try {
    const res = await apiFetch('/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    if (!res.ok) {
      return { error: 'E-mail ou senha inválidos.' }
    }

    tokenData = (await res.json()) as TokenResponse
  } catch {
    return { error: 'Não foi possível conectar ao servidor. Tente novamente.' }
  }

  // 2. Fetch condominiums to confirm the token works
  try {
    const meRes = await apiFetch('/api/me/condominios', {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${tokenData.token}`,
      },
    })

    if (!meRes.ok) {
      return { error: 'Erro ao carregar condomínios. Tente novamente.' }
    }
  } catch {
    return { error: 'Não foi possível conectar ao servidor. Tente novamente.' }
  }

  // 3. Persist token in an httpOnly cookie and navigate
  await setToken(tokenData.token)
  redirect('/condominios')
}

export async function logoutAction(): Promise<void> {
  await clearToken()
  redirect('/')
}
