export interface User {
  id: string
  name: string
  email: string
  role: string
  condominios: string[]
}

export interface TokenResponse {
  token: string
  expiresIn: string
  user: User
}

export interface Condominio {
  id: string
  razaoSocial: string
  nomeFantasia: string
  cnpj: string
  logradouro: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  estado: string
  cep: string
  nomeSindico: string
  emailSindico: string
  celSindico: string
  telefoneSindico: string
  nomeSubSindico: string
  emailSubSindico: string | null
  celSubSindico: string
  telefoneSubSindico: string
  modulos: string[]
  ativo: boolean
  createdAt: string
  updatedAt: string
}

export interface CondominiosResponse {
  user: Omit<User, 'condominios'>
  total: number
  condominios: Condominio[]
}
