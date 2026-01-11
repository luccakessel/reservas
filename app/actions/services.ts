'use server'

import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ServiceSchema = z.object({
  name: z.string().min(2),
  durationMin: z.coerce.number().int().min(5).max(600),
  priceARS: z.coerce.number().int().min(0),
  active: z.coerce.boolean().optional().default(true),
})

export async function createService(formData: FormData) {
  const parsed = ServiceSchema.safeParse({
    name: formData.get('name'),
    durationMin: formData.get('durationMin'),
    priceARS: formData.get('priceARS'),
    active: formData.get('active') === 'on',
  })
  if (!parsed.success) {
    throw new Error(parsed.error.errors[0].message)
  }

  await prisma.service.create({ data: parsed.data })
  revalidatePath('/panel-vidrio-azul/services')
}

export async function updateService(id: string, formData: FormData) {
  const parsed = ServiceSchema.partial({ active: true }).safeParse({
    name: formData.get('name'),
    durationMin: formData.get('durationMin'),
    priceARS: formData.get('priceARS'),
    active: formData.get('active') === 'on',
  })
  if (!parsed.success) {
    throw new Error(parsed.error.errors[0].message)
  }

  await prisma.service.update({ where: { id }, data: parsed.data })
  revalidatePath('/panel-vidrio-azul/services')
}

export async function setActive(id: string, active: boolean) {
  await prisma.service.update({ where: { id }, data: { active } })
  revalidatePath('/panel-vidrio-azul/services')
}

export async function deleteService(id: string) {
  const count = await prisma.booking.count({ where: { serviceId: id } })
  if (count > 0) return { ok:false, error:'No se puede borrar: tiene reservas asociadas.' }
  await prisma.service.delete({ where: { id } })
  revalidatePath('/panel-vidrio-azul/services')
  return { ok:true }
}
