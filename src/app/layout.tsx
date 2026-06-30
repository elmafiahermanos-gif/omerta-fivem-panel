import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Painel FiveM',
  description: 'Painel privado para gerenciamento de membros FiveM RP'
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
