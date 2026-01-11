import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Portal de reservas',
  description: 'Reservá turnos en línea',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
      </head>
      <body>
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
          <nav className="container-page h-14 flex items-center justify-between">
            <a href="/" className="font-semibold tracking-tight">🗓️ Reservas</a>
            <div className="flex items-center gap-2">
              <a href="/reservar" className="btn-ghost">Reservar</a>
             
            </div>
          </nav>
        </header>
        <main className="container-page py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 mt-10">
          <div className="container-page py-6 text-sm text-slate-500">
            © {new Date().getFullYear()} Reservas · Buenos Aires
          </div>
        </footer>
      </body>
    </html>
  )
}
