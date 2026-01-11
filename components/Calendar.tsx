'use client'
import { addDays, format, isSameDay, isSameMonth, startOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import { useMemo, useState } from 'react'

export default function Calendar({ onPickDate }: { onPickDate: (isoDate: string) => void }) {
  const [base, setBase] = useState(new Date())
  const [selected, setSelected] = useState<Date | null>(null)

  const first = startOfMonth(base)
  const offset = (first.getDay() + 7) % 7 // 0(dom)…6(sáb); ya está así en Date
  const days = useMemo(
    () => Array.from({ length: 42 }, (_, i) => addDays(first, i - offset)),
    [base, offset, first]
  )

  function pick(d: Date) {
    setSelected(d)
    const iso = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0,10)
    onPickDate(iso)
  }

  const monthLabel = format(base, 'MMMM yyyy', { locale: es })

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <button className="btn" onClick={() => setBase(addDays(base, -30))}>◀</button>
        <h3 className="text-xl font-semibold capitalize">{monthLabel}</h3>
        <button className="btn" onClick={() => setBase(addDays(base, 30))}>▶</button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-1">
        {['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].map(d => <div key={d} className="py-1">{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const out = !isSameMonth(d, base)
          const today = isSameDay(d, new Date())
          const sel = selected && isSameDay(d, selected)
          return (
            <button
              key={i}
              onClick={() => pick(d)}
              className={[
                'aspect-square rounded-xl border flex items-center justify-center transition',
                out ? 'text-slate-300 border-slate-100' : 'text-slate-700 border-slate-200 hover:bg-slate-50',
                today ? 'ring-2 ring-blue-500' : '',
                sel ? 'bg-blue-600 text-white hover:bg-blue-600 border-transparent' : ''
              ].join(' ')}
              aria-label={format(d, 'PPPP', { locale: es })}
            >
              <span className="text-sm">{d.getDate()}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
