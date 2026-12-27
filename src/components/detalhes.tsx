import { useEffect, useRef, useState } from 'react'
import type { Servico } from '../types'
import { linkWhatsApp } from '../util'

type Props = {
  servico: Servico
  onAtualizar: (mudanca: Partial<Servico>) => Promise<boolean>
  onApagar: () => Promise<boolean>
  onVoltar: () => void
  onEditar: () => void
}

const campo = 'mt-1 w-full rounded-xl border border-slate-300 bg-white p-3'
const rs = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const numero = (t: string) =>
  Number(t.replace(/[^\d,.]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')) || 0
const texto = (n: number) => (n ? String(n).replace('.', ',') : '')

export default function Detalhes({ servico: s, onAtualizar, onApagar, onVoltar, onEditar }: Props) {
  const [valor, setValor] = useState(texto(s.valor))
  const [recebido, setRecebido] = useState(texto(s.recebido))
  const [confirmando, setConfirmando] = useState(false)
  const [aviso, setAviso] = useState('')

  const falta = Math.max(numero(valor) - numero(recebido), 0)

  // Se sair da tela sem tocar em "Salvar valores", grava o que foi digitado.
  const pendente = useRef(() => {})
  useEffect(() => {
    pendente.current = () => {
      const v = numero(valor)
      const r = numero(recebido)
      if (v !== s.valor || r !== s.recebido) void onAtualizar({ valor: v, recebido: r })
    }
  })
  useEffect(() => () => pendente.current(), [])

  async function salvar(mudanca: Partial<Servico>) {
    setAviso('Salvando...')
    const ok = await onAtualizar({ valor: numero(valor), recebido: numero(recebido), ...mudanca })
    setAviso(ok ? 'Salvo!' : 'Não foi possível salvar. Tente de novo.')
  }

  async function editar() {
    // Grava os valores digitados antes de abrir a edição, para não perdê-los.
    const mudou = numero(valor) !== s.valor || numero(recebido) !== s.recebido
    if (mudou && !(await onAtualizar({ valor: numero(valor), recebido: numero(recebido) }))) {
      return setAviso('Não foi possível salvar. Tente de novo.')
    }
    onEditar()
  }

  async function apagar() {
    if (!confirmando) return setConfirmando(true)
    if (await onApagar()) onVoltar()
    else setAviso('Não foi possível apagar. Tente de novo.')
  }

  return (
    <section className="space-y-4">
      <button type="button" onClick={onVoltar} className="underline">‹ Voltar</button>
      <div>
        <h2 className="text-2xl font-bold">{s.cliente}</h2>
        <p>{s.tipo}{s.descricao && `: ${s.descricao}`}</p>
        <p className="text-slate-600">
          {s.data.split('-').reverse().join('/')} {s.hora ? `às ${s.hora}` : '(prazo)'}
        </p>
      </div>

      {linkWhatsApp(s.telefone) && (
        <a href={`${linkWhatsApp(s.telefone)}?text=${encodeURIComponent('Olá! Seu serviço está pronto para retirada.')}`} target="_blank" rel="noreferrer"
          className="block w-full rounded-xl bg-green-700 p-4 text-center font-semibold text-white">
          Chamar no WhatsApp · {s.telefone}
        </a>
      )}

      <button type="button" onClick={editar}
        className="w-full rounded-xl border border-slate-300 bg-white p-3">
        Editar ou remarcar
      </button>

      <label className="block font-semibold">Valor combinado
        <input inputMode="decimal" className={campo} value={valor} onChange={(e) => setValor(e.target.value)} />
      </label>
      <label className="block font-semibold">Já recebi
        <input inputMode="decimal" className={campo} value={recebido} onChange={(e) => setRecebido(e.target.value)} />
      </label>
      <p className="font-semibold">
        {!numero(valor) ? 'Anote o valor para ver quanto falta.' : falta ? `Falta ${rs(falta)}` : 'Tudo pago.'}
      </p>

      <button type="button" onClick={() => salvar({})}
        className="w-full rounded-xl bg-blue-700 p-4 font-semibold text-white">Salvar valores</button>

      {falta > 0 && (
        <button type="button" className="w-full rounded-xl border border-slate-300 bg-white p-3"
          onClick={() => { setRecebido(valor); salvar({ recebido: numero(valor) }) }}>
          Recebi o restante
        </button>
      )}

      <button type="button" onClick={() => salvar({ feito: !s.feito })}
        className="w-full rounded-xl border border-slate-300 bg-white p-3">
        {s.feito ? 'Concluído ✓ (toque para desfazer)' : 'Marcar como concluído'}
      </button>

      <p role="status">{aviso}</p>
      <button type="button" onClick={apagar} className="w-full p-3 text-red-700 underline">
        {confirmando ? 'Toque de novo para apagar' : 'Apagar serviço'}
      </button>
    </section>
  )
}