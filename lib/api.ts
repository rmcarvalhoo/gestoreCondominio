const API_URL = (process.env.API_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

function toCurl(url: string, init: RequestInit): string {
  const parts = ['curl']
  const method = init.method ?? 'GET'
  if (method !== 'GET') parts.push(`-X ${method}`)
  parts.push(`'${url}'`)

  const headers = new Headers(init.headers)
  headers.forEach((value, key) => parts.push(`-H '${key}: ${value}'`))

  if (typeof init.body === 'string') {
    // nunca loga a senha
    const body = init.body.replace(/("password"\s*:\s*")[^"]*(")/, '$1***$2')
    parts.push(`-d '${body}'`)
  }
  return parts.join(' \\\n  ')
}

/** fetch para a API externa; em desenvolvimento imprime o curl equivalente no terminal. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const url = `${API_URL}${path}`
  const log = process.env.NODE_ENV !== 'production'
  const start = performance.now()

  if (log) console.log(`[api] ${toCurl(url, init)}`)
  try {
    const res = await fetch(url, init)
    if (log) console.log(`[api] <- ${res.status} ${init.method ?? 'GET'} ${path} (${Math.round(performance.now() - start)}ms)`)
    return res
  } catch (err) {
    if (log) console.log(`[api] <- ERRO ${init.method ?? 'GET'} ${path}: ${String(err)}`)
    throw err
  }
}
