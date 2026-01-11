import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  await prisma.service.createMany({
    data: [
      { name: 'Consulta inicial', durationMin: 30, priceARS: 0, active: true },
      { name: 'Seguimiento', durationMin: 45, priceARS: 0, active: true }
    ]
  })

  await prisma.businessHour.createMany({
    data: [
      { weekday: 1, openMin: 9*60, closeMin: 18*60 },
      { weekday: 2, openMin: 9*60, closeMin: 18*60 },
      { weekday: 3, openMin: 9*60, closeMin: 18*60 },
      { weekday: 4, openMin: 9*60, closeMin: 18*60 },
      { weekday: 5, openMin: 9*60, closeMin: 18*60 }
    ]
  })
}

main().finally(async () => { await prisma.$disconnect() })
