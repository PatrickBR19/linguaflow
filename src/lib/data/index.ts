import type { Card, Lang } from '../types'
import { espanholWords, espanholPhrases } from './espanhol'
import { inglêsWords, inglêsPhrases } from './ingles'
import { francêsWords, francêsPhrases } from './frances'
import { italienoWords, italianoPhrases } from './italiano'
import { mandarimWords, mandarimPhrases } from './mandarim'

const WORDS: Record<Lang, Card[]> = {
  espanhol: espanholWords,
  inglês:   inglêsWords,
  francês:  francêsWords,
  italiano: italienoWords,
  mandarim: mandarimWords,
}

const PHRASES: Record<Lang, Card[]> = {
  espanhol: espanholPhrases,
  inglês:   inglêsPhrases,
  francês:  francêsPhrases,
  italiano: italianoPhrases,
  mandarim: mandarimPhrases,
}

export function getCards(lang: Lang, mode: 'words' | 'phrases'): Card[] {
  return mode === 'phrases' ? PHRASES[lang] ?? [] : WORDS[lang] ?? []
}

export function getTotalWords(lang: Lang): number {
  return (WORDS[lang]?.length ?? 0) + (PHRASES[lang]?.length ?? 0)
}
