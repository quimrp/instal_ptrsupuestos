import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Presupuestos Next',
  description: 'Sistema de gestión de presupuestos',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  )
}
