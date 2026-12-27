import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import { supabase } from '../supabase'

const campo =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3.5 text-base font-normal ' +
  'focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-700/15'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [entrando, setEntrando] = useState(false)
  const [erro, setErro] = useState('')

  async function entrar(e: SyntheticEvent) {
    e.preventDefault()
    setErro('')
    setEntrando(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) {
      setErro('Não foi possível entrar. Confira o e-mail, a senha e a internet.')
      setEntrando(false)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-black">
      <header className="px-6 pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-8 text-center text-white">
        <img src="/logo.jpg" alt="" className="mx-auto h-28 w-28 rounded-full ring-4 ring-yellow-400" />
        <h1 className="mt-4 text-3xl font-bold italic">Andre Plotter</h1>
        <p className="mt-1 text-slate-300">Sua agenda, seus serviços e suas contas</p>
      </header>

      <div className="h-1.5 bg-linear-to-r from-yellow-400 via-red-600 to-blue-700" />

      <div className="flex-1 bg-white px-6 pt-8 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <form onSubmit={entrar} className="mx-auto max-w-sm space-y-5">
          <h2 className="text-2xl font-bold text-slate-900">Entrar</h2>

          <label className="block font-semibold text-slate-800">E-mail
            <input type="email" required autoComplete="username" placeholder="voce@email.com"
              className={campo} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <div>
            <label htmlFor="senha" className="font-semibold text-slate-800">Senha</label>
            <div className="relative">
              <input id="senha" type={mostrar ? 'text' : 'password'} required autoComplete="current-password"
                className={`${campo} pr-24`} value={senha} onChange={(e) => setSenha(e.target.value)} />
              <button type="button" onClick={() => setMostrar(!mostrar)} aria-pressed={mostrar}
                className="absolute top-1.5 right-0 bottom-0 px-4 text-sm font-semibold text-blue-700">
                {mostrar ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          {erro && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{erro}</p>}

          <button type="submit" disabled={entrando}
            className="w-full rounded-xl bg-blue-700 p-4 text-lg font-semibold text-white active:scale-[0.98] disabled:opacity-60">
            {entrando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </main>
  )
}