'use client'
import Calendar from '@/components/Calendar'
import SlotPicker from '@/components/SlotPicker'
import BookingForm from '@/components/BookingForm'
import { useState } from 'react'

export default function ReservarClient({ services }: { services: { id: string; name: string; durationMin: number }[] }) {
  const [serviceId, setServiceId] = useState(services[0]?.id || '')
  const [dateISO, setDateISO] = useState('')
  const [startISO, setStartISO] = useState('')
  const [toast, setToast] = useState('')

  return (
    <>
      {toast && <div className="toast">{toast}</div>}
      <div className="grid md:grid-cols-[1.2fr_.8fr] gap-6">
        <section className="card">
          <div className="card-body space-y-4">
            <h1 className="text-2xl font-bold">Reservar turno</h1>
            <label className="label">Servicio</label>
            <select className="input" value={serviceId} onChange={e=>{ setServiceId(e.target.value); setStartISO('') }}>
              {services.map(s => <option key={s.id} value={s.id}>{s.name} — {s.durationMin} min</option>)}
            </select>

            <Calendar onPickDate={(d)=>{ setDateISO(d); setStartISO('') }} />

            {dateISO && (
              <div>
                <h3 className="font-semibold mb-2">Horarios disponibles</h3>
                <SlotPicker serviceId={serviceId} dateISO={dateISO} onPick={setStartISO} />
              </div>
            )}
          </div>
        </section>

        <aside className="card sticky top-20 self-start">
          <div className="card-body space-y-3">
            <h2 className="card-title">Confirmar</h2>
            <p className="text-sm text-slate-600">Completá tus datos para confirmar la reserva.</p>
            <BookingForm
              serviceId={serviceId}
              startISO={startISO}
              onDone={(ok)=> setToast(ok ? '¡Reserva confirmada!' : 'No se pudo crear la reserva')}
            />
          </div>
        </aside>
      </div>
    </>
  )
}
