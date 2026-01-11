// Conversión robusta sin date-fns-tz

export const BUSINESS_TZ = process.env.BUSINESS_TZ || 'America/Argentina/Buenos_Aires'

// Convierte una fecha interpretada en BUSINESS_TZ a UTC
export function toUTC(dateInTZ: Date | string) {
  const d = new Date(dateInTZ)
  // “d” es local. Queremos el instante que representa esa pared-hora en BUSINESS_TZ.
  // Truco: qué hora sería esa pared-hora si estuviera en UTC vs en TZ, y compensa el delta.
  const tzAsLocal = new Date(
    new Intl.DateTimeFormat('en-US', {
      timeZone: BUSINESS_TZ,
      hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).format(d)
  )
  // “d” (local) y “tzAsLocal” (misma pared-hora pero vista en TZ) difieren por el offset entre local y TZ
  const offset = d.getTime() - tzAsLocal.getTime()
  return new Date(d.getTime() - offset) // -> UTC
}

// Convierte un instante UTC a la hora “de pared” en BUSINESS_TZ (como Date)
export function fromUTC(dateUTC: Date | string) {
  const u = new Date(dateUTC)
  // Construye un Date que, al imprimirse en local, refleje la pared-hora en BUSINESS_TZ.
  // (Para mostrar/serializar usamos toISOString o toLocaleString con timeZone)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_TZ,
    hour12: false, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).format(u).replace(',', '')
  // parts = "YYYY-MM-DD HH:MM:SS" en TZ de negocio; construimos un Date de eso asumiéndolo en local
  return new Date(parts.replace(' ', 'T'))
}
