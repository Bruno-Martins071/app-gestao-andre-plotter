import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Agenda from './components/Agenda'
import Despesas from './components/Despesas'
import Entregas from './components/Entregas'
import Resumo from './components/Resumo'
import Detalhes from './components/detalhes'
import Login from './components/Login'
import NovoServico from './components/NovoServico'
import { supabase } from './supabase'
import type { Servico } from './types'
import type { Despesa } from './util'

export default function App() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined)
  const [servicos, setServicos] = useState<Servico[]>([])
  const [erro, setErro] = useState('')
  const [tela, setTela] = useState<'hoje' | 'mes' | 'entregas' | 'resumo' | 'despesas' | 'novo'>('hoje')
  const [despesas, setDespesas] = useState<Despesa[]>([])
  const [aberto, setAberto] = useState<string | null>(null)
  const [editando, setEditando] = useState(false)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const usuario = sessao?.user.id

  useEffect(() => {
    if (!usuario) return
    supabase.from('servicos').select('*').order('data').order('hora')
      .then(({ data, error }) => {
        if (error) return setErro('Não foi possível carregar os serviços.')
        setErro('')
        setServicos(data.map((s) => ({ ...s, hora: s.hora?.slice(0, 5) ?? '' })))
      })
  }, [usuario])

  useEffect(() => {
    if (!usuario) return
    supabase.from('despesas').select('*').then(({ data, error }) => {
      if (error) return setErro('Não foi possível carregar as despesas.')
      setDespesas(data)
    })
  }, [usuario])

  async function salvarDespesa(d: Despesa) {
    const { error } = await supabase.from('despesas').insert(d)
    if (error) return false
    setDespesas((atual) => [...atual, d])
    return true
  }

  async function apagarDespesa(id: string) {
    const { error } = await supabase.from('despesas').delete().eq('id', id)
    if (error) return false
    setDespesas((atual) => atual.filter((d) => d.id !== id))
    return true
  }

  async function salvar(s: Servico) {
    const { error } = await supabase.from('servicos').insert({ ...s, hora: s.hora || null })
    if (error) {
      console.error(error)
      return false
    }
    setServicos((atual) => [...atual, s])
    return true
  }

  async function atualizar(id: string, mudanca: Partial<Servico>) {
    // O banco não aceita hora vazia: precisa ser null.
    const dados = mudanca.hora === '' ? { ...mudanca, hora: null } : mudanca
    const { error } = await supabase.from('servicos').update(dados).eq('id', id)
    if (error) {
      setErro('Não foi possível salvar a alteração. Confira a internet.')
      return false
    }
    setErro('')
    setServicos((atual) => atual.map((s) => (s.id === id ? { ...s, ...mudanca } : s)))
    return true
  }

  async function apagar(id: string) {
    const { error } = await supabase.from('servicos').delete().eq('id', id)
    if (error) return false
    setServicos((atual) => atual.filter((s) => s.id !== id))
    return true
  }

  const servico = servicos.find((s) => s.id === aberto)

  if (sessao === undefined) return null // ainda lendo a sessão salva
  if (!sessao) return <Login />

  return (
    <div className="min-h-screen bg-slate-100 pb-52">
      <header className="flex items-center gap-3 border-b-4 border-yellow-400 bg-black p-4 text-white">
        <img src="/logo.jpg" alt="" className="h-16 w-16 rounded-full" />
        <h1 className="flex-1 text-2xl font-bold italic">Andre Plotter</h1>
        <button type="button" onClick={() => supabase.auth.signOut()} className="underline">Sair</button>
      </header>

      <main className="mx-auto max-w-md p-4">
        <p role="alert" className="text-red-700">{erro}</p>
        {servico && editando ? (
          <>
            <button type="button" onClick={() => setEditando(false)} className="mb-3 underline">‹ Cancelar</button>
            <NovoServico key={servico.id} servicos={servicos} inicial={servico}
              onSalvar={async (s) => {
                const ok = await atualizar(s.id, s)
                if (ok) setEditando(false)
                return ok
              }} />
          </>
        ) : servico ? (
          <Detalhes onEditar={() => setEditando(true)} key={servico.id} servico={servico} onVoltar={() => setAberto(null)}
            onAtualizar={(m) => atualizar(servico.id, m)} onApagar={() => apagar(servico.id)} />
        ) : tela === 'novo'
          ? <NovoServico servicos={servicos} onSalvar={salvar} />
          : tela === 'entregas' ? <Entregas servicos={servicos} onAbrir={setAberto} />
          : tela === 'resumo' ? <Resumo servicos={servicos} despesas={despesas} />
          : tela === 'despesas' ? <Despesas despesas={despesas} onSalvar={salvarDespesa} onApagar={apagarDespesa} />
          : <Agenda key={tela} servicos={servicos} modo={tela} onAbrir={setAberto} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 flex flex-wrap gap-1 border-t bg-white p-2 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
        {([['hoje', 'Hoje'], ['mes', 'Mês'], ['entregas', 'Entregas'], ['resumo', 'Resumo'], ['despesas', 'Despesas'], ['novo', '+ Novo']] as const).map(([id, nome]) => (
          <button key={id} type="button" onClick={() => { setAberto(null); setEditando(false); setTela(id) }}
            className={`rounded-xl py-3 text-sm font-semibold ${id === 'novo' ? 'order-first basis-full' : 'flex-1'} ${tela === id ? 'bg-blue-700 text-white' : 'border border-slate-300'}`}>
            {nome}
          </button>
        ))}
      </nav>
    </div>
  )
}