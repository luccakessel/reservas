'use client'
import { useEffect, useState } from 'react'

export default function BookingForm({
  serviceId, startISO, onDone
}: { serviceId: string; startISO: string; onDone: (ok: boolean) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  useEffect(()=>{ setError(''); setOk(false) }, [serviceId, startISO])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!startISO) return setError('Elegí un horario')
    if (!name || !email) return setError('Completá nombre y email')

    setLoading(true); setError('')
    const res = await fetch('/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId, customer: { name, email, phone }, startISO })
    })
    setLoading(false)
    if (res.ok) { setOk(true); onDone(true); }
    else { setError((await res.json())?.error || 'Error desconocido'); onDone(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="text-sm text-slate-600">
        {startISO ? <>Horario seleccionado: <span className="badge">{new Date(startISO).toLocaleString('es-AR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</span></> : 'Elegí un horario de la lista'}
      </div>

      <div>
        <label className="label">Nombre</label>
        <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Nombre y apellido" />
      </div>
      <div>
        <label className="label">Email</label>
        <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="email@ejemplo.com" />
      </div>
      <div>
        <label className="label">Teléfono (opcional)</label>
        <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+54 11 ..." />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}
      {ok && <div className="text-sm text-green-600">¡Reserva confirmada!</div>}

      <button disabled={loading || !startISO} className="btn-primary w-full">
        {loading ? 'Enviando…' : 'Confirmar reserva'}
      </button>
    </form>
  )
}
