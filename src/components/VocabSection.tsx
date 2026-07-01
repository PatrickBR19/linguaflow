'use client'
import { useState, useCallback } from 'react'
import type { Lang, Card, StudyMode } from '../lib/types'
import { getCards } from '../lib/data'
import { useProgress } from '../lib/useProgress'

interface Props { lang: Lang }

const MODES: { id: StudyMode; emoji: string; name: string; desc: string }[] = [
  { id: 'words',     emoji: '📝', name: 'Palavras',  desc: 'As mais importantes do idioma' },
  { id: 'phrases',   emoji: '💬', name: 'Frases',    desc: '500 frases do dia a dia' },
  { id: 'difficult', emoji: '🔥', name: 'Difíceis',  desc: 'Palavras com dificuldade' },
  { id: 'review',    emoji: '🔁', name: 'Revisão',   desc: 'Reforçar o aprendizado' },
]

type Phase = 'home' | 'study' | 'summary'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function VocabSection({ lang }: Props) {
  const { updateCard, getDifficult } = useProgress()
  const [mode, setMode] = useState<StudyMode>('words')
  const [phase, setPhase] = useState<Phase>('home')
  const [queue, setQueue] = useState<Card[]>([])
  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [stats, setStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 })

  const start = useCallback(() => {
    const difficultWords = getDifficult(lang)
    let cards: Card[]

    if (mode === 'difficult') {
      const allWords = getCards(lang, 'words')
      const diffSet = new Set(difficultWords)
      cards = allWords.filter(c => diffSet.has(c.word))
      if (cards.length === 0) cards = shuffle(allWords).slice(0, 20)
      else cards = shuffle(cards).slice(0, 20)
    } else if (mode === 'phrases') {
      cards = shuffle(getCards(lang, 'phrases')).slice(0, 20)
    } else {
      // words or review — pick 20 random from full list
      cards = shuffle(getCards(lang, 'words')).slice(0, 20)
    }

    setQueue(cards)
    setIdx(0)
    setRevealed(false)
    setStats({ again: 0, hard: 0, good: 0, easy: 0 })
    setPhase('study')
  }, [lang, mode, getDifficult])

  const rate = useCallback((score: 0 | 1 | 2 | 3) => {
    const card = queue[idx]
    updateCard(lang, card.word, score)
    const keys = ['again', 'hard', 'good', 'easy'] as const
    setStats(s => ({ ...s, [keys[score]]: s[keys[score]] + 1 }))
    const newQueue = [...queue]
    if (score === 0) newQueue.push(card)
    const next = idx + 1
    if (next >= newQueue.length) { setQueue(newQueue); setPhase('summary') }
    else { setQueue(newQueue); setIdx(next); setRevealed(false) }
  }, [queue, idx, lang, updateCard])

  if (phase === 'home') return (
    <div className="fade-in">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
        {MODES.map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{
            padding: '14px 16px', borderRadius: 14, cursor: 'pointer', textAlign: 'left',
            border: mode === m.id ? '2px solid #1D9E75' : '1px solid #e5e7eb',
            background: mode === m.id ? '#f0fdf8' : '#fff', transition: 'all 0.15s',
          }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{m.emoji}</div>
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{m.name}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{m.desc}</div>
          </button>
        ))}
      </div>
      <button onClick={start} style={{
        width: '100%', padding: 14, background: '#1D9E75', color: '#fff', border: 'none',
        borderRadius: 12, fontSize: 15, fontWeight: 500, cursor: 'pointer',
      }}>▶ Iniciar estudo</button>
    </div>
  )

  if (phase === 'summary') return (
    <div className="fade-in" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '2rem 1.5rem', textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
      <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Sessão concluída!</div>
      <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 20 }}>
        {stats.again + stats.hard + stats.good + stats.easy} cartões estudados
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 24 }}>
        {[
          { l: 'De novo', v: stats.again, c: '#dc2626' },
          { l: 'Difícil', v: stats.hard, c: '#d97706' },
          { l: 'Bom', v: stats.good, c: '#2563eb' },
          { l: 'Fácil', v: stats.easy, c: '#16a34a' },
        ].map(s => (
          <div key={s.l} style={{ background: '#f9fafb', borderRadius: 10, padding: '10px 6px' }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.c }}>{s.v}</div>
            <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>
      <button onClick={() => setPhase('home')} style={{ padding: '11px 28px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
        Voltar ao início
      </button>
    </div>
  )

  const card = queue[idx]
  const pct = Math.round((idx / queue.length) * 100)

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>
          <span>Cartão {idx + 1} de {queue.length}</span>
          <span>{pct}%</span>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
      </div>

      <div className="card-wrap" style={{ marginBottom: 16, minHeight: 240, position: 'relative' }}>
        <div className={`card-inner${revealed ? ' flipped' : ''}`} style={{ minHeight: 240 }}>
          <div className="card-face card-front" onClick={!revealed ? () => setRevealed(true) : undefined}
            style={{ cursor: revealed ? 'default' : 'pointer' }}>
            <div style={{ fontSize: 11, color: '#9ca3af', background: '#f3f4f6', padding: '3px 10px', borderRadius: 20, marginBottom: 16 }}>{card.category}</div>
            <div style={{ fontSize: 34, fontWeight: 600, textAlign: 'center', marginBottom: 6, lineHeight: 1.2 }}>{card.word}</div>
            {card.phonetic && <div style={{ fontSize: 14, color: '#6b7280', fontStyle: 'italic', marginBottom: 4 }}>{card.phonetic}</div>}
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 16 }}>Clique para revelar</div>
          </div>
          <div className="card-face card-back">
            <div style={{ fontSize: 11, color: '#0F6E56', background: '#d1fae5', padding: '3px 10px', borderRadius: 20, marginBottom: 16 }}>{card.category}</div>
            <div style={{ fontSize: 30, fontWeight: 600, marginBottom: 8, textAlign: 'center', lineHeight: 1.2 }}>{card.word}</div>
            <div style={{ fontSize: 20, color: '#1D9E75', fontWeight: 500, marginBottom: 12 }}>{card.translation}</div>
            {card.phonetic && <div style={{ fontSize: 13, color: '#6b7280', fontStyle: 'italic', marginBottom: 8 }}>{card.phonetic}</div>}
            {card.example && (
              <div style={{ fontSize: 13, color: '#374151', fontStyle: 'italic', textAlign: 'center', maxWidth: 300 }}>
                "{card.example}"
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4, fontStyle: 'normal' }}>{card.example_pt}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {revealed ? (
        <div className="fade-in">
          <div style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', marginBottom: 10 }}>Como foi para você?</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
            {(['again', 'hard', 'good', 'easy'] as const).map((r, i) => (
              <button key={r} className={`rating-btn ${r}`} onClick={() => rate(i as 0 | 1 | 2 | 3)}>
                {['De novo', 'Difícil', 'Bom', 'Fácil'][i]}
                <span style={{ display: 'block', fontSize: 11, fontWeight: 400, marginTop: 3, opacity: 0.8 }}>
                  {['1 min', '10 min', '1 dia', '4 dias'][i]}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button onClick={() => setRevealed(true)} style={{
          width: '100%', padding: 13, background: '#1D9E75', color: '#fff', border: 'none',
          borderRadius: 12, fontSize: 15, fontWeight: 500, cursor: 'pointer',
        }}>Revelar tradução</button>
      )}
    </div>
  )
}
