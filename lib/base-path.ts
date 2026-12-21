export const BASE_PATH = '/gc'

/** Prefixa caminhos de arquivos estáticos usados em next/image (que não aplica o basePath sozinho). */
export function withBase(path: string): string {
  return `${BASE_PATH}${path}`
}
