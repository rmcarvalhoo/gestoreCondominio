'use client'

import { useActionState, useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  CATEGORIAS,
  CERTIFICACOES,
  CREDENCIAIS,
  EMPTY_COLABORADOR,
  ESCALAS,
  PERMISSOES_AREA,
  PERMISSOES_SISTEMA,
  STATUS,
  TIPOS_VEICULO,
  VINCULOS,
  formatCnpj,
  formatCpf,
  formatTelefone,
  type Colaborador,
  type ColaboradorInput,
  type Credencial,
  type Vinculo,
} from '@/lib/colaboradores'
import type { SaveState } from '@/app/actions/colaboradores'

const input =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-[#c9a84c] focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 transition'

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-lg font-bold text-[#0d1f3c]">{title}</h2>
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-6 gap-4">{children}</div>
    </fieldset>
  )
}

function Field({
  label,
  name,
  error,
  span = 3,
  required,
  hint,
  children,
}: {
  label: string
  name: string
  error?: string
  span?: 2 | 3 | 4 | 6
  required?: boolean
  hint?: string
  children: ReactNode
}) {
  const col = { 2: 'sm:col-span-2', 3: 'sm:col-span-3', 4: 'sm:col-span-4', 6: 'sm:col-span-6' }[span]
  return (
    <div className={`space-y-1 ${col}`}>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

function CheckGroup({
  name,
  options,
  checked,
  onChange,
}: {
  name: string
  options: readonly { value: string; label: string }[]
  checked: readonly string[]
  onChange?: (value: string, on: boolean) => void
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {options.map((o) => (
        <label key={o.value} className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name={name}
            value={o.value}
            defaultChecked={checked.includes(o.value)}
            onChange={(e) => onChange?.(o.value, e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#c9a84c]"
          />
          {o.label}
        </label>
      ))}
    </div>
  )
}

const maskInput =
  (fn: (v: string) => string) => (e: React.FormEvent<HTMLInputElement>) => {
    e.currentTarget.value = fn(e.currentTarget.value)
  }

const toLocalDateTime = (v: string) => (v ? v.slice(0, 16) : '')

interface Props {
  action: (prev: SaveState, formData: FormData) => Promise<SaveState>
  cancelHref: string
  initial?: Colaborador
}

export function ColaboradorForm({ action, cancelHref, initial }: Props) {
  const [state, formAction, pending] = useActionState(action, {})
  const d: ColaboradorInput = state.values ?? initial ?? EMPTY_COLABORADOR
  const err = state.fieldErrors ?? {}

  const [vinculo, setVinculo] = useState<Vinculo>(d.vinculo)
  const [categoria, setCategoria] = useState(d.categoria)
  const [credenciais, setCredenciais] = useState<Credencial[]>(d.credenciais)

  const cargos = CATEGORIAS.find((c) => c.slug === categoria)?.cargos ?? []
  const certMap = new Map(d.certificacoes.map((c) => [c.codigo, c.validade]))

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.error && (
        <div role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {/* A. Identificação */}
      <Section title="Dados pessoais e identificação">
        <Field label="Foto" name="foto" span={6} error={err.foto} hint="JPEG, PNG ou WebP, até 2 MB. Usada para identificação na portaria.">
          <div className="flex items-center gap-4">
            {initial?.fotoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={initial.fotoUrl} alt="Foto atual" className="h-16 w-16 rounded-full object-cover border border-slate-200" />
            )}
            <input id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" />
          </div>
        </Field>
        <Field label="Nome completo" name="nome" span={4} required error={err.nome}>
          <input id="nome" name="nome" defaultValue={d.nome} autoComplete="off" className={input} />
        </Field>
        <Field label="Nome social" name="nomeSocial" span={2}>
          <input id="nomeSocial" name="nomeSocial" defaultValue={d.nomeSocial} className={input} />
        </Field>
        <Field label="CPF" name="cpf" span={2} required error={err.cpf}>
          <input
            id="cpf"
            name="cpf"
            inputMode="numeric"
            defaultValue={formatCpf(d.cpf)}
            onInput={maskInput(formatCpf)}
            placeholder="000.000.000-00"
            className={input}
          />
        </Field>
        <Field label="RG / documento com foto" name="rg" span={2} required error={err.rg}>
          <input id="rg" name="rg" defaultValue={d.rg} className={input} />
        </Field>
        <Field label="Órgão emissor" name="rgOrgaoEmissor" span={2} required error={err.rgOrgaoEmissor}>
          <input id="rgOrgaoEmissor" name="rgOrgaoEmissor" defaultValue={d.rgOrgaoEmissor} placeholder="SSP/SP" className={input} />
        </Field>
        <Field label="Data de nascimento" name="dataNascimento" span={2} required error={err.dataNascimento}>
          <input id="dataNascimento" name="dataNascimento" type="date" defaultValue={d.dataNascimento} className={input} />
        </Field>
        <Field label="Telefone / WhatsApp" name="telefone" span={2} required error={err.telefone}>
          <input
            id="telefone"
            name="telefone"
            type="tel"
            inputMode="tel"
            defaultValue={formatTelefone(d.telefone)}
            onInput={maskInput(formatTelefone)}
            className={input}
          />
        </Field>
        <Field label="E-mail" name="email" span={2} error={err.email}>
          <input id="email" name="email" type="email" defaultValue={d.email} className={input} />
        </Field>

        <p className="sm:col-span-6 text-sm font-semibold text-slate-700 mt-2">Contato de emergência (opcional)</p>
        <Field label="Nome" name="emergenciaNome" span={3} error={err.emergenciaNome}>
          <input id="emergenciaNome" name="emergenciaNome" defaultValue={d.contatoEmergencia.nome} className={input} />
        </Field>
        <Field label="Parentesco" name="emergenciaParentesco" span={3}>
          <input id="emergenciaParentesco" name="emergenciaParentesco" defaultValue={d.contatoEmergencia.parentesco} className={input} />
        </Field>
        <Field label="Telefone" name="emergenciaTelefone" span={3} error={err.emergenciaTelefone}>
          <input
            id="emergenciaTelefone"
            name="emergenciaTelefone"
            type="tel"
            defaultValue={formatTelefone(d.contatoEmergencia.telefone)}
            onInput={maskInput(formatTelefone)}
            className={input}
          />
        </Field>
      </Section>

      {/* B. Vínculo e trabalho */}
      <Section title="Vínculo e dados de trabalho">
        <Field label="Matrícula / registro interno" name="matricula" span={2}>
          <input id="matricula" name="matricula" defaultValue={d.matricula} className={input} />
        </Field>
        <Field label="Tipo de vínculo" name="vinculo" span={2} required>
          <select
            id="vinculo"
            name="vinculo"
            value={vinculo}
            onChange={(e) => setVinculo(e.target.value as Vinculo)}
            className={input}
          >
            {VINCULOS.map((v) => (
              <option key={v.value} value={v.value}>{v.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Status" name="status" span={2} required>
          <select id="status" name="status" defaultValue={d.status} className={input}>
            {STATUS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </Field>

        {vinculo === 'terceirizado' && (
          <>
            <p className="sm:col-span-6 text-sm font-semibold text-slate-700">Empresa terceirizada</p>
            <Field label="Razão social / nome" name="empresaRazaoSocial" span={4} required error={err.empresaRazaoSocial}>
              <input id="empresaRazaoSocial" name="empresaRazaoSocial" defaultValue={d.empresaTerceirizada.razaoSocial} className={input} />
            </Field>
            <Field label="CNPJ" name="empresaCnpj" span={2} required error={err.empresaCnpj}>
              <input
                id="empresaCnpj"
                name="empresaCnpj"
                inputMode="numeric"
                defaultValue={formatCnpj(d.empresaTerceirizada.cnpj)}
                onInput={maskInput(formatCnpj)}
                className={input}
              />
            </Field>
            <Field label="Supervisor / preposto" name="supervisorNome" span={3} required error={err.supervisorNome}>
              <input id="supervisorNome" name="supervisorNome" defaultValue={d.empresaTerceirizada.supervisorNome} className={input} />
            </Field>
            <Field label="Telefone do supervisor" name="supervisorTelefone" span={3} required error={err.supervisorTelefone}>
              <input
                id="supervisorTelefone"
                name="supervisorTelefone"
                type="tel"
                defaultValue={formatTelefone(d.empresaTerceirizada.supervisorTelefone)}
                onInput={maskInput(formatTelefone)}
                className={input}
              />
            </Field>
          </>
        )}

        <Field label="Categoria / área" name="categoria" span={3} required error={err.categoria}>
          <select
            id="categoria"
            name="categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className={input}
          >
            <option value="">Selecione…</option>
            {CATEGORIAS.map((c) => (
              <option key={c.slug} value={c.slug}>{c.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Cargo / função" name="cargo" span={3} required error={err.cargo}>
          <select
            key={categoria}
            id="cargo"
            name="cargo"
            defaultValue={(cargos as readonly string[]).includes(d.cargo) ? d.cargo : ''}
            disabled={!categoria}
            className={input}
          >
            <option value="">Selecione…</option>
            {cargos.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field label={vinculo === 'temporario' ? 'Data de início' : 'Data de admissão / início'} name="dataAdmissao" span={3} required error={err.dataAdmissao}>
          <input id="dataAdmissao" name="dataAdmissao" type="date" defaultValue={d.dataAdmissao} className={input} />
        </Field>
        <Field label="Data de desligamento" name="dataDesligamento" span={3} error={err.dataDesligamento}>
          <input id="dataDesligamento" name="dataDesligamento" type="date" defaultValue={d.dataDesligamento} className={input} />
        </Field>

        <Field label="Escala de trabalho" name="escala" span={2} required error={err.escala}>
          <select id="escala" name="escala" defaultValue={d.escala} className={input}>
            <option value="">Selecione…</option>
            {ESCALAS.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </Field>
        <Field label="Entrada" name="horarioEntrada" span={2} required error={err.horarioEntrada}>
          <input id="horarioEntrada" name="horarioEntrada" type="time" defaultValue={d.horarioEntrada} className={input} />
        </Field>
        <Field label="Saída" name="horarioSaida" span={2} required error={err.horarioSaida}>
          <input id="horarioSaida" name="horarioSaida" type="time" defaultValue={d.horarioSaida} className={input} />
        </Field>
        <Field label="Intervalo: início" name="intervaloInicio" span={2} error={err.intervaloInicio}>
          <input id="intervaloInicio" name="intervaloInicio" type="time" defaultValue={d.intervaloInicio} className={input} />
        </Field>
        <Field label="Intervalo: fim" name="intervaloFim" span={2}>
          <input id="intervaloFim" name="intervaloFim" type="time" defaultValue={d.intervaloFim} className={input} />
        </Field>
        <Field label="Local / posto de trabalho" name="posto" span={2} hint="Ex.: Torre A, Portaria 2">
          <input id="posto" name="posto" defaultValue={d.posto} className={input} />
        </Field>
      </Section>

      {/* C. Acesso e segurança */}
      <Section
        title="Controle de acesso e segurança"
        hint="Biometria, face e PIN ficam apenas no equipamento de acesso. Aqui registramos somente quais credenciais o colaborador possui."
      >
        <div className="sm:col-span-6 space-y-2">
          <p className="text-sm font-medium text-slate-700">Credenciais de acesso</p>
          <CheckGroup
            name="credenciais"
            options={CREDENCIAIS}
            checked={d.credenciais}
            onChange={(v, on) =>
              setCredenciais((cur) => (on ? [...cur, v as Credencial] : cur.filter((c) => c !== v)))
            }
          />
        </div>
        {credenciais.includes('rfid') && (
          <Field label="Código da tag RFID" name="tagRfid" span={3} required error={err.tagRfid}>
            <input id="tagRfid" name="tagRfid" defaultValue={d.tagRfid} className={input} />
          </Field>
        )}
        <div className="sm:col-span-6 space-y-2">
          <p className="text-sm font-medium text-slate-700">Permissões de área</p>
          <CheckGroup name="permissoesArea" options={PERMISSOES_AREA} checked={d.permissoesArea} />
        </div>
        <div className="sm:col-span-6 space-y-2">
          <p className="text-sm font-medium text-slate-700">Permissões no sistema / app</p>
          <CheckGroup name="permissoesSistema" options={PERMISSOES_SISTEMA} checked={d.permissoesSistema} />
        </div>

        <Field
          label="Validade do acesso: início"
          name="acessoInicio"
          span={3}
          required={vinculo === 'temporario'}
          hint="O acesso é bloqueado automaticamente fora deste período."
        >
          <input id="acessoInicio" name="acessoInicio" type="datetime-local" defaultValue={toLocalDateTime(d.acessoInicio)} className={input} />
        </Field>
        <Field label="Validade do acesso: fim" name="acessoFim" span={3} required={vinculo === 'temporario'} error={err.acessoFim}>
          <input id="acessoFim" name="acessoFim" type="datetime-local" defaultValue={toLocalDateTime(d.acessoFim)} className={input} />
        </Field>

        <p className="sm:col-span-6 text-sm font-semibold text-slate-700 mt-2">Veículo (se usar estacionamento interno)</p>
        <Field label="Tipo" name="veiculoTipo" span={2}>
          <select id="veiculoTipo" name="veiculoTipo" defaultValue={d.veiculo.tipo} className={input}>
            <option value="">—</option>
            {TIPOS_VEICULO.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Placa" name="veiculoPlaca" span={2} error={err.veiculoPlaca}>
          <input id="veiculoPlaca" name="veiculoPlaca" defaultValue={d.veiculo.placa} maxLength={8} className={`${input} uppercase`} />
        </Field>
        <Field label="Cor" name="veiculoCor" span={2}>
          <input id="veiculoCor" name="veiculoCor" defaultValue={d.veiculo.cor} className={input} />
        </Field>
        <Field label="Marca" name="veiculoMarca" span={3}>
          <input id="veiculoMarca" name="veiculoMarca" defaultValue={d.veiculo.marca} className={input} />
        </Field>
        <Field label="Modelo" name="veiculoModelo" span={3}>
          <input id="veiculoModelo" name="veiculoModelo" defaultValue={d.veiculo.modelo} className={input} />
        </Field>
      </Section>

      {/* D. Documentação */}
      <Section title="Documentação e conformidade" hint="Registramos apenas datas e validades. Não anexe laudos médicos.">
        <Field label="ASO: validade" name="asoValidade" span={3}>
          <input id="asoValidade" name="asoValidade" type="date" defaultValue={d.asoValidade} className={input} />
        </Field>
        <div className="sm:col-span-6 space-y-3">
          <p className="text-sm font-medium text-slate-700">Certificados e NRs</p>
          {CERTIFICACOES.map((c) => (
            <div key={c.value} className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 min-w-56">
                <input
                  type="checkbox"
                  name={`cert_${c.value}`}
                  defaultChecked={certMap.has(c.value)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#c9a84c]"
                />
                {c.label}
              </label>
              <input
                type="date"
                name={`cert_${c.value}_validade`}
                aria-label={`Validade ${c.label}`}
                defaultValue={certMap.get(c.value) ?? ''}
                className={`${input} max-w-44`}
              />
            </div>
          ))}
        </div>
        <Field label="Termo de EPIs e uniforme: data de recebimento" name="epiTermoData" span={3}>
          <input id="epiTermoData" name="epiTermoData" type="date" defaultValue={d.epiTermoData} className={input} />
        </Field>
        <Field
          label="Termo de ciência / confidencialidade (LGPD): data do aceite"
          name="lgpdTermoData"
          span={3}
          required
          error={err.lgpdTermoData}
        >
          <input id="lgpdTermoData" name="lgpdTermoData" type="date" defaultValue={d.lgpdTermoData} className={input} />
        </Field>
      </Section>

      <div className="flex items-center justify-end gap-3">
        <Link href={cancelHref} className="text-sm text-slate-600 hover:underline">
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-[#0d1f3c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a3560] disabled:opacity-60 transition"
        >
          {pending ? 'Salvando…' : 'Salvar colaborador'}
        </button>
      </div>
    </form>
  )
}
