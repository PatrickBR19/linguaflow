'use client'
import { useState, useEffect } from 'react'
import type { Lang, Exercise } from '../lib/types'
import { GRAMMAR_TOPICS, TOPIC_ICONS } from '../lib/types'
import { useProgress } from '../lib/useProgress'

interface Props { lang: Lang }
type Phase = 'list' | 'explain' | 'exercise' | 'summary'

export default function GrammarSection({ lang }: Props) {
  const { getLang, updateGrammar } = useProgress()
  const [phase, setPhase] = useState<Phase>('list')
  const [topicIdx, setTopicIdx] = useState(0)
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [exIdx, setExIdx] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
  const [fillValue, setFillValue] = useState('')
  const [isCorrect, setIsCorrect] = useState(false)

  useEffect(() => { setPhase('list') }, [lang])

  const lp = getLang(lang)
  const topics = GRAMMAR_TOPICS[lang] ?? []

  const openTopic = (idx: number) => {
    setTopicIdx(idx)
    setPhase('explain')
  }

  const startExercises = () => {
    const exs = (topics[topicIdx]?.exercises ?? []).map(e => ({ ...e, _correct: undefined }))
    setExercises(exs)
    setExIdx(0)
    setAnswered(false)
    setSelectedOpt(null)
    setFillValue('')
    setPhase('exercise')
  }

  const checkAnswer = (answer: string, chosen: string) => {
    if (answered) return
    const correct = chosen.trim().toLowerCase() === answer.trim().toLowerCase()
    setIsCorrect(correct)
    setAnswered(true)
    setExercises(prev => prev.map((e, i) => i === exIdx ? { ...e, _correct: correct } : e))
  }

  const next = () => {
    const nextIdx = exIdx + 1
    if (nextIdx >= exercises.length) {
      const score = Math.round((exercises.filter(e => e._correct).length / exercises.length) * 100)
      updateGrammar(lang, topicIdx, score)
      setPhase('summary')
    } else {
      setExIdx(nextIdx)
      setAnswered(false)
      setSelectedOpt(null)
      setFillValue('')
    }
  }

  // ── LIST ──
  if (phase === 'list') return (
    <div className="fade-in">
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>Tópicos de gramática</div>
        <div style={{ fontSize: 13, color: '#6b7280' }}>Clique em um tópico para ver a explicação e praticar.</div>
      </div>
      {topics.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#9ca3af' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🚧</div>
          <div style={{ fontSize: 14 }}>Exercícios para este idioma em breve!</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {topics.map((t, i) => {
            const score = lp.grammar[i]
            const done = (score ?? 0) >= 70
            return (
              <button key={i} onClick={() => openTopic(i)} style={{
                padding: '13px 16px', borderRadius: 12, cursor: 'pointer', textAlign: 'left',
                border: done ? '1px solid #6ee7b7' : '1px solid #e5e7eb',
                borderLeft: done ? '3px solid #1D9E75' : '1px solid #e5e7eb',
                background: '#fff', width: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    {TOPIC_ICONS[i % TOPIC_ICONS.length]}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 1 }}>{t.title}</div>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>{t.exercises.length} exercícios</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  {score !== undefined && (
                    <span style={{ fontSize: 12, fontWeight: 500, color: done ? '#16a34a' : '#d97706' }}>{score}%</span>
                  )}
                  <span style={{ fontSize: 16, color: '#9ca3af' }}>›</span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )

  // ── EXPLANATION ──
  if (phase === 'explain') {
    const topic = topics[topicIdx]
    return (
      <div className="fade-in">
        <button onClick={() => setPhase('list')} style={{ background: 'none', border: 'none', fontSize: 13, color: '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 14, padding: 0 }}>
          ← Voltar aos tópicos
        </button>

        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, padding: '1.25rem', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f0fdf8', border: '1px solid #6ee7b7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
              {TOPIC_ICONS[topicIdx % TOPIC_ICONS.length]}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{topic.title}</div>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>{topic.exercises.length} exercícios</div>
            </div>
          </div>

          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#1D9E75', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>📚 Explicação</div>
            <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.7 }}>
              {topic.explanation}
            </div>
          </div>
        </div>

        <button onClick={startExercises} style={{
          width: '100%', padding: 14, background: '#1D9E75', color: '#fff', border: 'none',
          borderRadius: 12, fontSize: 15, fontWeight: 500, cursor: 'pointer',
        }}>
          ▶ Iniciar exercícios
        </button>
      </div>
    )
  }

  // ── SUMMARY ──
  if (phase === 'summary') {
    const correct = exercises.filter(e => e._correct).length
    const score = Math.round((correct / exercises.length) * 100)
    return (
      <div className="fade-in" style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '2rem 1.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>{score >= 70 ? '🏆' : '📚'}</div>
        <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>{score >= 70 ? 'Parabéns!' : 'Continue praticando!'}</div>
        <div style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>{correct} de {exercises.length} corretas · {score}%</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={() => setPhase('explain')} style={{ padding: '10px 20px', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, fontSize: 14, cursor: 'pointer' }}>
            Tentar de novo
          </button>
          <button onClick={() => setPhase('list')} style={{ padding: '10px 20px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
            Ver tópicos
          </button>
        </div>
      </div>
    )
  }

  // ── EXERCISE ──
  const ex = exercises[exIdx]
  const pct = Math.round((exIdx / exercises.length) * 100)

  return (
    <div className="fade-in">
      <button onClick={() => setPhase('explain')} style={{ background: 'none', border: 'none', fontSize: 13, color: '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 14, padding: 0 }}>
        ← {topics[topicIdx]?.title}
      </button>

      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>
          <span>Exercício {exIdx + 1} de {exercises.length}</span>
          <span>{pct}%</span>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, padding: '1.25rem', marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 10 }}>
          {ex.type === 'mc' ? '🔘 Múltipla escolha' : '✏️ Preencha a lacuna'}
        </div>
        <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 20, lineHeight: 1.6 }}>{ex.question}</div>

        {ex.type === 'mc' && ex.options ? (
          <div style={{ display: 'grid', gap: 8 }}>
            {ex.options.map((opt, i) => {
              let cls = 'opt-btn'
              if (answered) {
                if (opt.trim().toLowerCase() === ex.answer.trim().toLowerCase()) cls += ' correct'
                else if (i === selectedOpt) cls += ' wrong'
              }
              return (
                <button key={i} className={cls} disabled={answered}
                  onClick={() => { setSelectedOpt(i); checkAnswer(ex.answer, opt) }}>
                  {opt}
                </button>
              )
            })}
          </div>
        ) : (
          <div>
            <input type="text" value={fillValue} onChange={e => setFillValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !answered) checkAnswer(ex.answer, fillValue) }}
              disabled={answered} placeholder="Digite sua resposta…"
              style={{
                width: '100%', padding: '11px 14px', borderRadius: 10, fontSize: 14,
                border: answered ? (isCorrect ? '1px solid #22c55e' : '1px solid #ef4444') : '1px solid #d1d5db',
                background: answered ? (isCorrect ? '#f0fdf4' : '#fef2f2') : '#fff',
                color: '#111', outline: 'none',
              }} />
            {!answered && (
              <button onClick={() => checkAnswer(ex.answer, fillValue)}
                style={{ marginTop: 10, padding: '9px 20px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 9, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
                Verificar
              </button>
            )}
          </div>
        )}

        {answered && (
          <div className="fade-in" style={{
            marginTop: 14, padding: '10px 14px', borderRadius: 10, fontSize: 13,
            background: isCorrect ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${isCorrect ? '#86efac' : '#fca5a5'}`,
            color: isCorrect ? '#14532d' : '#991b1b',
          }}>
            {isCorrect ? '✅ Correto! ' : `❌ Resposta correta: "${ex.answer}". `}
            {ex.explanation}
          </div>
        )}
      </div>

      {answered && (
        <button className="fade-in" onClick={next} style={{
          width: '100%', padding: 13, background: '#1D9E75', color: '#fff',
          border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 500, cursor: 'pointer',
        }}>
          {exIdx + 1 >= exercises.length ? 'Ver resultado' : 'Próximo exercício →'}
        </button>
      )}
    </div>
  )
}
