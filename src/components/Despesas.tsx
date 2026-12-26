import { useState } from 'react'
import { br, iso, numero, rs } from '../util'
import type { Despesa } from '../util'

type Props = {
  despesas: Despesa[]
  onSalvar: (d: Despesa) => Promise<boolean>
  onApagar: (id: string) => Promise<boolean>
}

const CATEGORIAS = ['Material', 'Ferramentas', 'Clientes (café, lanche)', 'Outros']
const campo = 'mt-1 w-full rounded-xl border border-slate-300 bg-white p-3'

export default function Despesas({ despesas, onSalvar, onApagar }: Props) {
  const [categoria, setCategoria] = useState(CATEGORIAS[0])
  const [descricao, setDescricao] = useState('')
  const [valor, setValor] = useState('')
  const [data, setData] = useState(() => iso(new Date()))
  const [confirmar, setConfirmar] = useState('')
  const [aviso, setAviso] = useState('')

  async function salvar() {
    if (!numero(valor) || !data) return setAviso('Preencha o valor e a data.')
    setAviso('Salvando...')
    const ok = await onSalvar({ id: crypto.randomUUID(), categoria, descricao: descricao.trim(), valor: numero(valor), data })
    if (!ok) return setAviso('Não foi possível salvar.')
    setDescricao('')
    setValor('')
    setAviso('Despesa salva!')
  }

  async function apagar(id: string) {
    if (confirmar !== id) return setConfirmar(id)
    if (!(await onApagar(id))) setAviso('Não foi possível apagar.')
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Despesas</h2>
      <label className="block font-semibold">Categoria
        <select className={campo} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="block font-semibold">O que comprou? (opcional)
        <input className={campo} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>
      <label className="block font-semibold">Valor
        <input inputMode="decimal" className={campo} value={valor} onChange={(e) => setValor(e.target.value)} />
      </label>
      <label className="block font-semibold">Data
        <input type="date" className={campo} value={data} onChange={(e) => setData(e.target.value)} />
      </label>
      <p role="status">{aviso}</p>
      <button type="button" onClick={salvar} className="w-full rounded-xl bg-blue-700 p-4 font-semibold text-white">
        Salvar despesa
      </button>

      {[...despesas].sort((a, b) => b.data.localeCompare(a.data)).map((d) => (
        <div key={d.id} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow">
          <div className="flex-1">
            <p className="font-semibold">{d.descricao || d.categoria}</p>
            <p className="text-slate-600">{br(d.data)} · {rs(d.valor)}</p>
          </div>
          <button type="button" onClick={() => apagar(d.id)} className="text-red-700 underline">
            {confirmar === d.id ? 'Confirmar' : 'Apagar'}
          </button>
        </div>
      ))}
    </section>
  )
}