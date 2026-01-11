export default function Page() {
  return (
    <section className="grid md:grid-cols-2 gap-6 items-center">
      <div className="space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold leading-tight">Portal de reservas online</h1>
        <p className="text-slate-600">Elegí un servicio, seleccioná fecha y horario, y confirmá tu turno en segundos.</p>
        <div className="flex gap-3">
          <a className="btn-primary" href="/reservar">Reservar turno</a>
          <a className="btn" href="/admin">Panel</a>
        </div>
      </div>
      <div className="hidden md:block">
        <div className="card">
          <div className="card-body">
            <div className="badge mb-3">Demo</div>
            <p className="text-slate-600">Horarios Lun–Vie 09:00–18:00. Servicios de ejemplo precargados.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
