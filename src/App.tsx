import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Agenda from './components/Agenda'
import Login from './components/Login'
import NovoServico from './components/NovoServico'
import { supabase } from './supabase'
import type { Servico } from './types'

export default function App() {
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined)
  const [servicos, setServicos] = useState<Servico[]>([])
  const [erro, setErro] = useState('')
  const [tela, setTela] = useState<'hoje' | 'mes' | 'novo'>('hoje')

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

  async function salvar(s: Servico) {
    const { error } = await supabase.from('servicos').insert({ ...s, hora: s.hora || null })
    if (error) {
      console.error(error)
      return false
    }
    setServicos((atual) => [...atual, s])
    return true
  }

  if (sessao === undefined) return null // ainda lendo a sessão salva
  if (!sessao) return <Login />

  return (
    <div className="min-h-screen bg-slate-100 pb-28">
      <header className="flex items-center gap-3 border-b-4 border-yellow-400 bg-black p-4 text-white">
        <img src="/logo.jpg" alt="" className="h-16 w-16 rounded-full" />
        <h1 className="flex-1 text-2xl font-bold italic">Andre Plotter</h1>
        <button type="button" onClick={() => supabase.auth.signOut()} className="underline">Sair</button>
      </header>

      <main className="mx-auto max-w-md p-4">
        <p role="alert" className="text-red-700">{erro}</p>
        {tela === 'novo'
          ? <NovoServico servicos={servicos} onSalvar={salvar} />
          : <Agenda servicos={servicos} modo={tela} />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 flex gap-2 border-t bg-white p-3">
        {([['hoje', 'Hoje'], ['mes', 'Mês'], ['novo', '+ Novo']] as const).map(([id, nome]) => (
          <button key={id} type="button" onClick={() => setTela(id)}
            className={`flex-1 rounded-xl p-3 font-semibold ${tela === id ? 'bg-blue-700 text-white' : 'border border-slate-300'}`}>
            {nome}
          </button>
        ))}
      </nav>
    </div>
  )
}