import { prisma } from '@/lib/db'
import ReservarClient from './reservar-client'

export default async function Page() {
  const services = await prisma.service.findMany({ where: { active: true }, orderBy: { name: 'asc' } })
  return <ReservarClient services={services} />
}
