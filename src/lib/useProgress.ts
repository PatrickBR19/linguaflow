'use client'
import { useState, useEffect, useCallback } from 'react'
import type { Lang, LangProgress, CardSRS } from './types'
import { createClient } from './supabase'

const LOCAL_KEY = 'linguaflow_v2'

function empty(): LangProgress {
  return { learned: 0, reviewed: 0, cards: {}, grammar: {} }
}

function loadLocal(): Record<string, LangProgress> {
  if (typeof window === 'undefined') return {}
  try {
    const r = localStorage.getItem(LOCAL_KEY)
    return r ? JSON.parse(r) : {}
  } catch { return {} }
}

function saveLocal(data: Record<string, LangProgress>) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)) } catch {}
}

// Global singleton — prevents multi-instance desync
let _data: Record<string, LangProgress> = {}
let _userId: string | null = null
let _listeners: Array<() => void> = []
let _initialized = false
let _syncTimeout: ReturnType<typeof setTimeout> | null = null

function notify() { _listeners.forEach(fn => fn()) }

async function syncToServer(data: Record<string, LangProgress>, userId: string) {
  if (!userId) return
  const supabase = createClient()
  await supabase.from('progress').upsert({
    user_id: userId,
    data: data,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' })
}

function scheduleSyncToServer() {
  if (_syncTimeout) clearTimeout(_syncTimeout)
  _syncTimeout = setTimeout(() => {
    if (_userId) syncToServer(_data, _userId)
  }, 1500) // debounce: sync 1.5s after last update
}

export function useProgress() {
  const [, rerender] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const fn = () => rerender(n => n + 1)
    _listeners.push(fn)

    if (!_initialized) {
      _initialized = true
      _data = loadLocal()

      // Try to load from server if logged in
      const supabase = createClient()
      supabase.auth.getUser().then(async ({ data: { user } }) => {
        if (user) {
          _userId = user.id
          const { data: row } = await supabase
            .from('progress')
            .select('data')
            .eq('user_id', user.id)
            .single()
          if (row?.data) {
            _data = row.data
            saveLocal(_data)
            notify()
          }
        }
        setReady(true)
      })
    } else {
      setReady(true)
    }

    return () => { _listeners = _listeners.filter(l => l !== fn) }
  }, [])

  const getLang = useCallback((lang: Lang): LangProgress =>
    _data[lang] ?? empty(), [])

  const updateCard = useCallback((lang: Lang, word: string, score: 0 | 1 | 2 | 3) => {
    const lp: LangProgress = _data[lang] ?? empty()
    const existing: CardSRS = lp.cards[word] ?? {
      ease: 2.5, interval: 0, reps: 0, nextReview: 0, difficult: false
    }
    let { ease, interval } = existing

    if      (score === 0) { interval = 1 / 1440 }
    else if (score === 1) { interval = Math.max(1, interval * 1.2); ease = Math.max(1.3, ease - 0.15) }
    else if (score === 2) { interval = interval < 1 ? 1 : Math.round(interval * ease) }
    else                  { interval = Math.round(Math.max(4, interval * ease * 1.3)); ease += 0.15 }

    const reps = existing.reps + 1
    const difficult = score <= 1
    const newCard: CardSRS = {
      ease, interval, reps,
      nextReview: Date.now() + interval * 86400000,
      difficult,
    }

    const wasUnseen = existing.reps === 0
    const learnedDelta = score >= 2 && wasUnseen ? 1 : 0

    _data = {
      ..._data,
      [lang]: {
        ...lp,
        cards: { ...lp.cards, [word]: newCard },
        learned: (lp.learned ?? 0) + learnedDelta,
        reviewed: (lp.reviewed ?? 0) + 1,
      },
    }
    saveLocal(_data)
    scheduleSyncToServer()
    notify()
  }, [])

  const updateGrammar = useCallback((lang: Lang, idx: number, score: number) => {
    const lp = _data[lang] ?? empty()
    _data = { ..._data, [lang]: { ...lp, grammar: { ...lp.grammar, [idx]: score } } }
    saveLocal(_data)
    scheduleSyncToServer()
    notify()
  }, [])

  const getDifficult = useCallback((lang: Lang): string[] =>
    Object.entries(_data[lang]?.cards ?? {})
      .filter(([, c]) => c.difficult)
      .map(([w]) => w)
  , [])

  // Called after login to reload server data
  const reloadFromServer = useCallback(async (userId: string) => {
    _userId = userId
    const supabase = createClient()
    const { data: row } = await supabase
      .from('progress')
      .select('data')
      .eq('user_id', userId)
      .single()
    if (row?.data) {
      _data = row.data
      saveLocal(_data)
      notify()
    }
  }, [])

  // Called after logout
  const clearProgress = useCallback(() => {
    _userId = null
    _data = {}
    _initialized = false
    saveLocal({})
    notify()
  }, [])

  return { getLang, updateCard, updateGrammar, getDifficult, reloadFromServer, clearProgress, ready }
}
