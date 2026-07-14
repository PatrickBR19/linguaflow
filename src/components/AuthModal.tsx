'use client'
import { useState } from 'react'
import { createClient } from '../lib/supabase'

interface Props {
  onSuccess: (userId: string) => void
}

type Mode = 'login' | 'signup' | 'forgot'

export default function AuthModal({ onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const supabase = createClient()

  const handleSubmit = async () => {
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } },
        })
        if (error) throw error
        if (data.user && !data.session) {
          setSuccess('Verifique seu e-mail para confirmar a conta!')
        } else if (data.user) {
          onSuccess(data.user.id)
        }
      } else if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        if (data.user) onSuccess(data.user.id)
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
        setSuccess('E-mail de recuperação enviado!')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro desconhecido'
      if (msg.includes('Invalid login')) setError('E-mail ou senha incorretos.')
      else if (msg.includes('already registered')) setError('Este e-mail já está cadastrado.')
      else if (msg.includes('Password should')) setError('A senha deve ter pelo menos 6 caracteres.')
      else setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px', borderRadius: 10, fontSize: 14,
    border: '1px solid #e5e7eb', background: '#f9fafb', color: '#111',
    outline: 'none', marginBottom: 10, boxSizing: 'border-box' as const,
  }

  const btnStyle = {
    width: '100%', padding: 13, background: '#1D9E75', color: '#fff',
    border: 'none', borderRadius: 11, fontSize: 15, fontWeight: 600,
    cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
    marginTop: 4,
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#f8f9fa',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src="/favicon.svg" width={64} height={64} alt="LinguaFlow" style={{ marginBottom: 8 }} />
          <div style={{ fontSize: 24, fontWeight: 700, color: '#111' }}>LinguaFlow</div>
          <div style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>Aprenda idiomas com inteligência</div>
        </div>

        {/* Card */}
        <div style={{
          background: '#fff', borderRadius: 16, border: '1px solid #e5e7eb',
          padding: '28px 28px 24px',
        }}>
          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, textAlign: 'center' }}>
            {mode === 'login' ? 'Entrar na sua conta' : mode === 'signup' ? 'Criar conta grátis' : 'Recuperar senha'}
          </div>

          {mode === 'signup' && (
            <input
              type="text" placeholder="Seu nome" value={name}
              onChange={e => setName(e.target.value)} style={inputStyle}
            />
          )}

          <input
            type="email" placeholder="Seu e-mail" value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            style={inputStyle}
          />

          {mode !== 'forgot' && (
            <input
              type="password" placeholder="Senha (mín. 6 caracteres)" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={inputStyle}
            />
          )}

          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8,
              padding: '9px 12px', fontSize: 13, color: '#991b1b', marginBottom: 10,
            }}>
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div style={{
              background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8,
              padding: '9px 12px', fontSize: 13, color: '#14532d', marginBottom: 10,
            }}>
              ✅ {success}
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading} style={btnStyle}>
            {loading ? '...' : mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Criar conta' : 'Enviar e-mail'}
          </button>

          {/* Links */}
          <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            {mode === 'login' && (
              <>
                <button onClick={() => { setMode('forgot'); setError(''); setSuccess('') }}
                  style={{ background: 'none', border: 'none', fontSize: 13, color: '#6b7280', cursor: 'pointer' }}>
                  Esqueci minha senha
                </button>
                <div style={{ fontSize: 13, color: '#6b7280' }}>
                  Não tem conta?{' '}
                  <button onClick={() => { setMode('signup'); setError(''); setSuccess('') }}
                    style={{ background: 'none', border: 'none', fontSize: 13, color: '#1D9E75', fontWeight: 600, cursor: 'pointer' }}>
                    Criar grátis
                  </button>
                </div>
              </>
            )}
            {mode === 'signup' && (
              <div style={{ fontSize: 13, color: '#6b7280' }}>
                Já tem conta?{' '}
                <button onClick={() => { setMode('login'); setError(''); setSuccess('') }}
                  style={{ background: 'none', border: 'none', fontSize: 13, color: '#1D9E75', fontWeight: 600, cursor: 'pointer' }}>
                  Entrar
                </button>
              </div>
            )}
            {mode === 'forgot' && (
              <button onClick={() => { setMode('login'); setError(''); setSuccess('') }}
                style={{ background: 'none', border: 'none', fontSize: 13, color: '#6b7280', cursor: 'pointer' }}>
                ← Voltar ao login
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
