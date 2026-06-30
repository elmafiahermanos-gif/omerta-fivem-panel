'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.push('/dashboard')
    })
  }, [router])

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setIsSuccess(false)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)
    if (error) {
      setMessage('Não consegui entrar. Confira e-mail e senha.')
      return
    }

    router.push('/dashboard')
  }

  async function handleRegister() {
    if (!email || !password) {
      setMessage('Digite e-mail e senha primeiro.')
      setIsSuccess(false)
      return
    }

    setLoading(true)
    setMessage('')
    setIsSuccess(false)

    const { error } = await supabase.auth.signUp({ email, password })

    setLoading(false)
    if (error) {
      setMessage(error.message)
      return
    }

    setIsSuccess(true)
    setMessage('Usuário criado. Se o Supabase pedir confirmação, confira seu e-mail. Depois clique em Entrar.')
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand">
          <div className="brand-mark">M</div>
          <div>
            <div className="brand-title">A MÁFIA</div>
            <div className="brand-subtitle">PAINEL FIVEM RP</div>
          </div>
        </div>

        <h1>Acesso privado</h1>
        <p>Entre para gerenciar membros, veículos, documentos, caixa, estoque e histórico da organização no RP.</p>

        <form className="form-grid" onSubmit={handleLogin}>
          <div className="field">
            <label>E-mail</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required />
          </div>
          <div className="field">
            <label>Senha</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="mínimo 6 caracteres" required />
          </div>

          <div className="login-actions">
            <button className="btn btn-red btn-full" type="submit" disabled={loading}>{loading ? 'Aguarde...' : 'Entrar'}</button>
            <button className="btn btn-dark btn-full" type="button" disabled={loading} onClick={handleRegister}>Criar primeiro usuário</button>
          </div>
        </form>

        {message && <div className={`alert ${isSuccess ? 'success' : ''}`}>{message}</div>}
      </section>
    </main>
  )
}
