'use client'
import useSWR from 'swr'
const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function SlotPicker({
  serviceId, dateISO, onPick
}: { serviceId: string; dateISO: string; onPick: (startISO: string) => void }) {
  const { data, isLoading } = useSWR(dateISO ? `/api/availability?serviceId=${serviceId}&date=${dateISO}` : null, fetcher)
  const avail = (data?.slots || []).filter((s: any) => s.available)

  if (isLoading) return <div className="text-sm text-slate-500">Cargando horarios…</div>
  if (!avail.length) return <div className="text-sm text-slate-500">No hay turnos disponibles</div>

  return (
    <div className="flex flex-wrap gap-2">
      {avail.map((s: any) => {
        const label = new Date(s.start).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
        return (
          <button
            key={s.start}
            onClick={() => onPick(s.start)}
            className="px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-sm"
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
