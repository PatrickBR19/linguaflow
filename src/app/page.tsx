'use client'
import { useState, useEffect } from 'react'
import { LANGUAGES } from '../lib/types'
import type { Lang } from '../lib/types'
import { useProgress } from '../lib/useProgress'
import { getTotalWords } from '../lib/data'
import { createClient } from '../lib/supabase'
import VocabSection from '../components/VocabSection'
import GrammarSection from '../components/GrammarSection'
import AuthModal from '../components/AuthModal'

type Tab = 'vocab' | 'grammar'

export default function Home() {
  const [lang, setLang] = useState<Lang>('espanhol')
  const [tab, setTab] = useState<Tab>('vocab')
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const { getLang, reloadFromServer, clearProgress } = useProgress()

  const supabase = createClient()

  // Check session on mount
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'Usuário',
          email: user.email || '',
        })
        reloadFromServer(user.id)
      }
      setAuthChecked(true)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Usuário',
          email: session.user.email || '',
        })
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = (userId: string) => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'Usuário',
          email: user.email || '',
        })
        reloadFromServer(user.id)
      }
    })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    clearProgress()
    setUser(null)
  }

  // Loading auth check
  if (!authChecked) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa' }}>
      <div style={{ textAlign: 'center', color: '#6b7280' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🌐</div>
        <div style={{ fontSize: 14 }}>Carregando...</div>
      </div>
    </div>
  )

  // Not logged in → show auth screen
  if (!user) return <AuthModal onSuccess={handleLogin} />

  // Logged in → main app
  const lp = getLang(lang)
  const total = getTotalWords(lang)
  const pct = total > 0 ? Math.min(100, Math.round((lp.learned / total) * 100)) : 0
  const difficultCount = Object.values(lp.cards).filter(c => c.difficult).length

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '20px 16px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src="/favicon.svg" width={32} height={32} alt="LinguaFlow" />
            <span style={{ fontSize: 18, fontWeight: 700 }}>LinguaFlow</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <select value={lang} onChange={e => setLang(e.target.value as Lang)}
              style={{ fontSize: 13, padding: '6px 10px', borderRadius: 9, border: '1px solid #e5e7eb', background: '#fff', cursor: 'pointer' }}>
              {(Object.entries(LANGUAGES) as [Lang, { flag: string; name: string }][]).map(([k, v]) => (
                <option key={k} value={k}>{v.flag} {v.name}</option>
              ))}
            </select>

            {/* User menu */}
            <div style={{ position: 'relative' }}>
              <button
                title={`${user.name} (${user.email})`}
                onClick={handleLogout}
                style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: '#1D9E75', color: '#fff', border: 'none',
                  fontSize: 14, fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {user.name.charAt(0).toUpperCase()}
              </button>
            </div>
          </div>
        </div>

        {/* User greeting */}
        <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
          Olá, <strong style={{ color: '#111' }}>{user.name}</strong> 👋 — progresso salvo automaticamente
        </div>

        {/* Progress card */}
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', padding: '16px 18px', marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: '#6b7280' }}>Progresso — {LANGUAGES[lang].name}</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#1D9E75' }}>{lp.learned} / {total} ({pct}%)</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginTop: 14 }}>
            {[
              { label: 'Novas', val: Math.max(0, 20 - (lp.learned % 20 || 0)), color: '#2563eb' },
              { label: 'Revisão', val: lp.reviewed, color: '#d97706' },
              { label: 'Aprendidas', val: lp.learned, color: '#16a34a' },
              { label: 'Difíceis', val: difficultCount, color: '#dc2626' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 18, background: '#f3f4f6', borderRadius: 12, padding: 4 }}>
          {(['vocab', 'grammar'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '9px 0', fontSize: 14, fontWeight: tab === t ? 500 : 400,
              border: tab === t ? '1px solid #e5e7eb' : 'none',
              background: tab === t ? '#fff' : 'transparent',
              color: tab === t ? '#111' : '#6b7280',
              borderRadius: 9, cursor: 'pointer', transition: 'all 0.15s',
            }}>
              {t === 'vocab' ? '🃏 Vocabulário' : '📖 Gramática'}
            </button>
          ))}
        </div>

        {tab === 'vocab'
          ? <VocabSection lang={lang} />
          : <GrammarSection lang={lang} />
        }

        {/* Footer */}
        <div style={{ marginTop: 32, paddingTop: 16, borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: '#9ca3af' }}>
            {user.email}
          </div>
          <button onClick={handleLogout} style={{
            background: 'none', border: '1px solid #e5e7eb', borderRadius: 8,
            fontSize: 12, color: '#6b7280', cursor: 'pointer', padding: '5px 12px',
          }}>
            Sair
          </button>
        </div>
      </div>
    </div>
  )
}
