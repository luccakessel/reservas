import { addMinutes, startOfDay } from 'date-fns'
import { prisma } from '@/lib/db'
import { toUTC, fromUTC } from '@/lib/tz'

export async function getAvailability(serviceId: string, dateISO: string) {
  const dayStartTZ = new Date(`${dateISO}T00:00:00`)
  const dayEndTZ = new Date(`${dateISO}T23:59:59`)

  const dayStartUTC = toUTC(dayStartTZ)
  const dayEndUTC = toUTC(dayEndTZ)

  const service = await prisma.service.findUnique({ where: { id: serviceId } })
  if (!service || !service.active) return []

  const weekday = fromUTC(dayStartUTC).getDay()
  const bh = await prisma.businessHour.findFirst({ where: { weekday } })
  if (!bh) return []

  const openTZ = addMinutes(startOfDay(dayStartTZ), bh.openMin)
  const closeTZ = addMinutes(startOfDay(dayStartTZ), bh.closeMin)
  const openUTC = toUTC(openTZ)
  const closeUTC = toUTC(closeTZ)

  const [bookings, offs] = await Promise.all([
    prisma.booking.findMany({
      where: {
        serviceId,
        status: { in: ['PENDING','CONFIRMED'] },
        start: { lt: closeUTC },
        end:   { gt: openUTC }
      },
      select: { start: true, end: true }
    }),
    prisma.timeOff.findMany({
      where: { start: { lt: closeUTC }, end: { gt: openUTC } },
      select: { start: true, end: true }
    })
  ])

  const step = service.durationMin
  const slots: { start: Date; end: Date; available: boolean }[] = []

  for (let t = openUTC.getTime(); t + step*60000 <= closeUTC.getTime(); t += step*60000) {
    const s = new Date(t)
    const e = new Date(t + step*60000)
    const overlaps = (arr: {start: Date; end: Date}[]) => arr.some(r => s < r.end && e > r.start)
    const taken = overlaps(bookings) || overlaps(offs)
    slots.push({ start: s, end: e, available: !taken })
  }

  return slots.map(({ start, end, available }) => ({
    start: fromUTC(start).toISOString(),
    end: fromUTC(end).toISOString(),
    available
  }))
}
