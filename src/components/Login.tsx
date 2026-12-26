import { useState } from 'react'
import { supabase } from '../supabase'

const campo = 'mt-1 w-full rounded-xl border border-slate-300 bg-white p-3'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  async function entrar() {
    setErro('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) setErro('Não foi possível entrar. Confira e-mail, senha e internet.')
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <h1 className="text-2xl font-bold">Andre Plotter</h1>
      <label className="block font-semibold">E-mail
        <input type="email" autoComplete="username" className={campo}
          value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="block font-semibold">Senha
        <input type="password" autoComplete="current-password" className={campo}
          value={senha} onChange={(e) => setSenha(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && entrar()} />
      </label>
      <p role="alert" className="text-red-700">{erro}</p>
      <button type="button" onClick={entrar} className="w-full rounded-xl bg-blue-700 p-4 font-semibold text-white">
        Entrar
      </button>
    </main>
  )
}