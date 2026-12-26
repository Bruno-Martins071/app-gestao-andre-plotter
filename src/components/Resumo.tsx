import { useState } from 'react'
import type { Servico } from '../types'
import { iso, rs } from '../util'
import type { Despesa } from '../util'

export default function Resumo({ servicos, despesas }: { servicos: Servico[]; despesas: Despesa[] }) {
  const [mes, setMes] = useState(() => iso(new Date()).slice(0, 7))
  const feitos = servicos.filter((s) => s.feito && s.data.startsWith(mes))
  const soma = (l: number[]) => l.reduce((a, b) => a + b, 0)
  const recebido = soma(feitos.map((s) => s.recebido))
  const gastos = soma(despesas.filter((d) => d.data.startsWith(mes)).map((d) => d.valor))

  const linhas = [
    ['Serviços feitos', String(feitos.length)],
    ['Valor total', rs(soma(feitos.map((s) => s.valor)))],
    ['Já recebido', rs(recebido)],
    ['Falta receber', rs(soma(feitos.map((s) => Math.max(s.valor - s.recebido, 0))))],
    ['Despesas', rs(gastos)],
    ['Recebido menos despesas', rs(recebido - gastos)],
  ]

  return (
    <section className="space-y-4">
      <label className="block font-semibold">Mês
        <input type="month" value={mes} onChange={(e) => setMes(e.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3" />
      </label>
      <dl className="space-y-3 rounded-2xl bg-black p-5 text-white">
        {linhas.map(([nome, v]) => (
          <div key={nome} className="flex justify-between gap-3">
            <dt>{nome}</dt><dd className="font-bold">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}