import nodemailer from 'nodemailer'
import ics from 'ics'
import { fromUTC, BUSINESS_TZ } from '@/lib/tz'

const EMAIL_ENABLED = process.env.EMAIL_ENABLED === 'true'

function transporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  })
}

export async function sendBookingEmails(booking: any) {
  if (!EMAIL_ENABLED) return
  const t = transporter()

  const start = fromUTC(booking.start) as Date
  const end = fromUTC(booking.end) as Date

  const { value: icsText } = ics.createEvent({
    title: `Reserva: ${booking.service.name}`,
    start: [start.getFullYear(), start.getMonth()+1, start.getDate(), start.getHours(), start.getMinutes()],
    end: [end.getFullYear(), end.getMonth()+1, end.getDate(), end.getHours(), end.getMinutes()],
    description: `Reserva confirmada para ${booking.customer.name} (${booking.customer.email}).`,
    location: 'Tu negocio',
    status: 'CONFIRMED',
    busyStatus: 'BUSY'
  })

  const attachments = icsText ? [{ filename: 'reserva.ics', content: icsText }] : []
  const from = process.env.EMAIL_FROM || 'no-reply@example.com'

  await Promise.all([
    t.sendMail({
      from,
      to: booking.customer.email,
      subject: 'Reserva confirmada',
      text: `Tu reserva está confirmada. Fecha: ${start.toLocaleString('es-AR', { timeZone: BUSINESS_TZ })}`,
      attachments
    }),
    t.sendMail({
      from,
      to: from,
      subject: 'Nueva reserva',
      text: `Nueva reserva de ${booking.customer.name} - ${start.toISOString()}`,
      attachments
    })
  ])
}
