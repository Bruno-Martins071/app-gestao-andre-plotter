import type { Servico } from '../types'
import { br } from '../util'

export default function Entregas({ servicos, onAbrir }: { servicos: Servico[]; onAbrir: (id: string) => void }) {
  const lista = servicos.filter((s) => !s.feito)
  .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold">Para entregar</h2>
      {lista.length === 0 && <p>Nenhuma entrega pendente.</p>}
      {lista.map((s) => (
        <button key={s.id} type="button" onClick={() => onAbrir(s.id)}
          className="block w-full rounded-xl bg-white p-4 text-left shadow">
          <strong>{br(s.data)}{s.hora && ` às ${s.hora}`}</strong> · {s.cliente}
          <span className="block text-slate-600">{s.tipo}{s.descricao && `: ${s.descricao}`}</span>
        </button>
      ))}
    </section>
  )
}