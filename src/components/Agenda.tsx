import { useState } from 'react'
import type { Servico, Tipo } from '../types'

const CORES: Record<Tipo, string> = {
  Moto: 'border-l-red-700', Carro: 'border-l-blue-700', 'Móvel': 'border-l-yellow-600',
  'Eletrônico': 'border-l-emerald-700', Outro: 'border-l-slate-500',
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

type Props = { servicos: Servico[]; modo: 'hoje' | 'mes'; onAbrir: (id: string) => void }

export default function Agenda({ servicos, modo, onAbrir }: Props) {
  const hoje = iso(new Date())
  const [mes, setMes] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [escolhido, setEscolhido] = useState(hoje)

  const dia = modo === 'hoje' ? hoje : escolhido
  const ano = mes.getFullYear()
  const m = mes.getMonth()
  const lista = servicos.filter((s) => s.data === dia).sort((a, b) => a.hora.localeCompare(b.hora))
  const mudarMes = (n: number) => setMes(new Date(ano, m + n, 1))

  return (
    <section>
      {modo === 'mes' && (
        <>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Mês anterior" onClick={() => mudarMes(-1)} className="px-4 text-2xl">‹</button>
            <h2 className="text-xl font-bold">{mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
            <button type="button" aria-label="Próximo mês" onClick={() => mudarMes(1)} className="px-4 text-2xl">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {[...'DSTQQSS'].map((l, i) => <span key={i} className="text-slate-500">{l}</span>)}
            {Array.from({ length: mes.getDay() }, (_, i) => <span key={`v${i}`} />)}
            {Array.from({ length: new Date(ano, m + 1, 0).getDate() }, (_, i) => {
              const d = iso(new Date(ano, m, i + 1))
              return (
                <button key={d} type="button" onClick={() => setEscolhido(d)}
                  className={`rounded-lg py-2 ${d === escolhido ? 'bg-blue-700 text-white' : 'bg-white'}`}>
                  {i + 1}
                  <span className={`mx-auto block h-1.5 w-1.5 rounded-full ${servicos.some((s) => s.data === d && !s.feito) ? 'bg-red-600' : ''}`} />
                </button>
              )
            })}
          </div>
        </>
      )}

      <h2 className="my-3 text-xl font-bold">
        {new Date(`${dia}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
      </h2>
      {lista.length === 0 && <p>Nada marcado neste dia.</p>}
      <ul className="space-y-2">
        {lista.map((s) => (
          <li key={s.id} onClick={() => onAbrir(s.id)}
            className={`flex cursor-pointer gap-4 rounded-xl border-l-8 bg-white p-4 shadow ${CORES[s.tipo]} ${s.feito ? 'opacity-60' : ''}`}>
            <strong className="min-w-14 text-lg">{s.hora || 'Prazo'}</strong>
            <div>
              <p className={`font-semibold ${s.feito ? 'line-through' : ''}`}>{s.cliente}</p>
              {s.feito && <p className="font-semibold text-emerald-700">✓ Concluído</p>}
              <p className="text-slate-600">{s.tipo}{s.descricao && `: ${s.descricao}`}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}