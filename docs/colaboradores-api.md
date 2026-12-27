# Contrato da API de colaboradores (assumido)

Todas as rotas exigem `Authorization: Bearer <token>`.

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/me/condominios/{id}/colaboradores` | n/a | `{ "colaboradores": Colaborador[] }` (ou array direto) |
| GET | `/api/me/condominios/{id}/colaboradores/{colabId}` | n/a | `Colaborador`; 404 se não existir |
| POST | `/api/me/condominios/{id}/colaboradores` | multipart | 201 + `Colaborador`; 409 se o CPF já existir no condomínio |
| PUT | `/api/me/condominios/{id}/colaboradores/{colabId}` | multipart | 200 + `Colaborador` |

**Multipart:** campo `dados` (JSON string no formato `ColaboradorInput`) e campo opcional `foto` (JPEG, PNG ou WebP, até 2 MB). Em PUT, sem `foto` mantém a foto atual.

O tipo `Colaborador` está em `lib/colaboradores.ts`. `cpf` e `cnpj` trafegam só com dígitos. O servidor deve revalidar tudo (o front não é fonte de verdade) e checar se o usuário tem acesso ao condomínio.

## Requisitos de LGPD para o backend
- Não armazenar template biométrico nem PIN. Apenas o tipo da credencial (`credenciais`) e o código da tag RFID.
- ASO: apenas validade. Sem laudo.
- Bloquear a credencial automaticamente quando `acessoFim` passar (o front só exibe o alerta).
- Registrar log de acesso/alteração de dados pessoais e prever exclusão/anonimização após o desligamento, conforme a política de retenção.
