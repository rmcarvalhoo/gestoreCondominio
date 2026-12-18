import { cookies } from 'next/headers'

const TOKEN_COOKIE = 'gc_token'

export async function getToken(): Promise<string | undefined> {
  const store = await cookies()
  return store.get(TOKEN_COOKIE)?.value
}

export async function setToken(token: string): Promise<void> {
  const store = await cookies()
  store.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // 8 h in seconds
    maxAge: 60 * 60 * 8,
  })
}

export async function clearToken(): Promise<void> {
  const store = await cookies()
  store.delete(TOKEN_COOKIE)
}
