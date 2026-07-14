import type { Metadata } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'LinguaFlow', description: 'Aprenda idiomas com flashcards e gramática interativa', icons: {
    icon: '/favicon.svg',
  } }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>
}
