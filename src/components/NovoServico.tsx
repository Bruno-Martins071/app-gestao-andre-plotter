import { useState } from 'react'
import { DURACOES } from '../types'
import type { Servico, Tipo } from '../types'
import { linkWhatsApp, numero } from '../util'

type Props = { servicos: Servico[]; inicial?: Servico; onSalvar: (s: Servico) => Promise<boolean> }

const campo = 'mt-1 w-full rounded-xl border border-slate-300 bg-white p-3'
const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3))

export default function NovoServico({ servicos, inicial, onSalvar }: Props) {
  const [tipo, setTipo] = useState<Tipo>(inicial?.tipo ?? 'Moto')
  const [cliente, setCliente] = useState(inicial?.cliente ?? '')
  const [telefone, setTelefone] = useState(inicial?.telefone ?? '')
  const [descricao, setDescricao] = useState(inicial?.descricao ?? '')
  const [data, setData] = useState(inicial?.data ?? '')
  const [hora, setHora] = useState(inicial?.hora ?? '')
  const [valor, setValor] = useState(inicial?.valor ? String(inicial.valor).replace('.', ',') : '')
  const [aviso, setAviso] = useState('')

  async function salvar() {
    if (!cliente.trim() || !data) return setAviso('Preencha o cliente e a data.')
    if (telefone.trim() && !linkWhatsApp(telefone)) return setAviso('Telefone incompleto: informe o DDD e o número.')

    const conflito = hora && servicos.find(
      (s) => s.id !== inicial?.id && !s.feito && s.data === data && s.hora &&
        minutos(hora) < minutos(s.hora) + DURACOES[s.tipo] &&
        minutos(s.hora) < minutos(hora) + DURACOES[tipo],
    )
    if (conflito && !confirm(`Às ${conflito.hora} você já marcou com ${conflito.cliente}. Marcar mesmo assim?`)) return

    setAviso('Salvando...')
    const ok = await onSalvar({
      id: inicial?.id ?? crypto.randomUUID(),
      tipo,
      cliente: cliente.trim(),
      descricao: descricao.trim(),
      telefone: telefone.trim(),
      data,
      hora,
      valor: numero(valor),
      recebido: inicial?.recebido ?? 0,
      feito: inicial?.feito ?? false,
    })
    if (!ok) return setAviso('Não foi possível salvar. Confira a internet e tente de novo.')
    setCliente('')
    setDescricao('')
    setTelefone('')
    setHora('')
    setValor('')
    setAviso('Serviço salvo!')
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">{inicial ? 'Editar serviço' : 'Novo serviço'}</h2>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(DURACOES) as Tipo[]).map((t) => (
          <button key={t} type="button" onClick={() => setTipo(t)}
            className={`rounded-xl border px-4 py-2 ${t === tipo ? 'bg-slate-900 text-white' : 'border-slate-300 bg-white'}`}>
            {t}
          </button>
        ))}
      </div>

      <label className="block font-semibold">Para quem?
        <input className={campo} value={cliente} onChange={(e) => setCliente(e.target.value)} />
      </label>

      <label className="block font-semibold">Telefone (opcional)
        <input type="tel" className={campo} placeholder="(75) 99999-9999"
          value={telefone} onChange={(e) => setTelefone(e.target.value)} />
      </label>

      <label className="block font-semibold">Descrição (opcional)
        <textarea className={campo} rows={2} placeholder="Ex.: só o tanque e o para-lama"
          value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>

      <label className="block font-semibold">Dia
        <input type="date" className={campo} value={data} onChange={(e) => setData(e.target.value)} />
      </label>

      <label className="block font-semibold">Hora marcada (deixe vazio se for só prazo)
        <input type="time" className={campo} value={hora} onChange={(e) => setHora(e.target.value)} />
      </label>

      <label className="block font-semibold">Valor (opcional)
        <input inputMode="decimal" className={campo} value={valor} onChange={(e) => setValor(e.target.value)} />
      </label>

      <p role="status">{aviso}</p>
      <button type="button" onClick={salvar} className="w-full rounded-xl bg-blue-700 p-4 font-semibold text-white">
        {inicial ? 'Salvar alterações' : 'Salvar serviço'}
      </button>
    </section>
  )
}