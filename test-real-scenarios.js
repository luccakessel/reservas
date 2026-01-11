const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testRealScenarios() {
  console.log('🧪 Probando escenarios reales de conflictos de horarios...\n')

  try {
    // Limpiar datos anteriores
    console.log('🧹 Limpiando datos de prueba anteriores...')
    await prisma.booking.deleteMany({})
    await prisma.service.deleteMany({})
    await prisma.customer.deleteMany({})

    // 1. Crear servicios de prueba
    console.log('\n1️⃣ Creando servicios de prueba...')
    const service1 = await prisma.service.create({
      data: {
        name: 'Corte de Cabello',
        durationMin: 45, // 45 minutos
        priceARS: 1500,
        active: true
      }
    })
    
    const service2 = await prisma.service.create({
      data: {
        name: 'Manicure',
        durationMin: 30, // 30 minutos
        priceARS: 800,
        active: true
      }
    })
    
    console.log(`✅ Servicios creados: ${service1.name} (${service1.durationMin} min), ${service2.name} (${service1.durationMin} min)`)

    // 2. Crear clientes de prueba
    console.log('\n2️⃣ Creando clientes de prueba...')
    const customer1 = await prisma.customer.create({
      data: {
        name: 'María González',
        email: 'maria@test.com',
        phone: '123456789'
      }
    })
    
    const customer2 = await prisma.customer.create({
      data: {
        name: 'Juan Pérez',
        email: 'juan@test.com',
        phone: '987654321'
      }
    })
    
    const customer3 = await prisma.customer.create({
      data: {
        name: 'Ana López',
        email: 'ana@test.com',
        phone: '555666777'
      }
    })
    
    console.log(`✅ Clientes creados: ${customer1.name}, ${customer2.name}, ${customer3.name}`)

    // 3. ESCENARIO 1: Mismo servicio, horarios consecutivos (debería funcionar)
    console.log('\n3️⃣ ESCENARIO 1: Mismo servicio, horarios consecutivos...')
    const start1 = new Date('2025-08-25T09:00:00.000Z')
    const end1 = new Date(start1.getTime() + 45 * 60000)
    
    const start2 = new Date('2025-08-25T09:45:00.000Z') // Justo después del fin del primero
    const end2 = new Date(start2.getTime() + 45 * 60000)
    
    try {
      const booking1 = await prisma.booking.create({
        data: {
          serviceId: service1.id,
          customerId: customer1.id,
          start: start1,
          end: end1,
          status: 'CONFIRMED'
        }
      })
      console.log(`✅ Reserva 1 creada: ${start1.toISOString()} - ${end1.toISOString()}`)
      
      const booking2 = await prisma.booking.create({
        data: {
          serviceId: service1.id,
          customerId: customer2.id,
          start: start2,
          end: end2,
          status: 'CONFIRMED'
        }
      })
      console.log(`✅ Reserva 2 creada: ${start2.toISOString()} - ${end2.toISOString()}`)
      console.log('✅ ESCENARIO 1: Funcionó correctamente - horarios consecutivos')
    } catch (error) {
      console.log('❌ ESCENARIO 1: Error inesperado:', error.message)
    }

    // 4. ESCENARIO 2: Mismo servicio, horario solapado (debería fallar)
    console.log('\n4️⃣ ESCENARIO 2: Mismo servicio, horario solapado...')
    const start3 = new Date('2025-08-25T09:30:00.000Z') // Se solapa con la primera reserva
    const end3 = new Date(start3.getTime() + 45 * 60000)
    
    try {
      const booking3 = await prisma.booking.create({
        data: {
          serviceId: service1.id,
          customerId: customer3.id,
          start: start3,
          end: end3,
          status: 'CONFIRMED'
        }
      })
      console.log('❌ ERROR: Se creó una reserva solapada cuando no debería')
    } catch (error) {
      if (error.message.includes('booking_no_overlap')) {
        console.log('✅ CORRECTO: Se previno la creación de reserva solapada')
        console.log(`   Error: ${error.message}`)
      } else {
        console.log('❌ ERROR: Error inesperado:', error.message)
      }
    }

    // 5. ESCENARIO 3: Diferentes servicios, mismo horario (debería funcionar)
    console.log('\n5️⃣ ESCENARIO 3: Diferentes servicios, mismo horario...')
    const start4 = new Date('2025-08-25T10:00:00.000Z')
    const end4 = new Date(start4.getTime() + 30 * 60000)
    
    try {
      const booking4 = await prisma.booking.create({
        data: {
          serviceId: service2.id, // Servicio diferente
          customerId: customer3.id,
          start: start4,
          end: end4,
          status: 'CONFIRMED'
        }
      })
      console.log(`✅ Reserva 4 creada: ${start4.toISOString()} - ${end4.toISOString()}`)
      console.log('✅ ESCENARIO 3: Funcionó correctamente - diferentes servicios')
    } catch (error) {
      console.log('❌ ESCENARIO 3: Error inesperado:', error.message)
    }

    // 6. ESCENARIO 4: Reserva cancelada no debería bloquear horarios
    console.log('\n6️⃣ ESCENARIO 4: Reserva cancelada no bloquea horarios...')
    const start5 = new Date('2025-08-25T11:00:00.000Z')
    const end5 = new Date(start5.getTime() + 45 * 60000)
    
    try {
      const booking5 = await prisma.booking.create({
        data: {
          serviceId: service1.id,
          customerId: customer1.id,
          start: start5,
          end: end5,
          status: 'CANCELED' // Reserva cancelada
        }
      })
      console.log(`✅ Reserva 5 creada (cancelada): ${start5.toISOString()} - ${end5.toISOString()}`)
      
      // Ahora intentar crear una reserva confirmada en el mismo horario
      const start6 = new Date('2025-08-25T11:00:00.000Z')
      const end6 = new Date(start6.getTime() + 45 * 60000)
      
      const booking6 = await prisma.booking.create({
        data: {
          serviceId: service1.id,
          customerId: customer2.id,
          start: start6,
          end: end6,
          status: 'CONFIRMED'
        }
      })
      console.log(`✅ Reserva 6 creada: ${start6.toISOString()} - ${end6.toISOString()}`)
      console.log('✅ ESCENARIO 4: Funcionó correctamente - reserva cancelada no bloquea')
    } catch (error) {
      console.log('❌ ESCENARIO 4: Error inesperado:', error.message)
    }

    // 7. ESCENARIO 5: Reserva pendiente sí debería bloquear horarios
    console.log('\n7️⃣ ESCENARIO 5: Reserva pendiente bloquea horarios...')
    const start7 = new Date('2025-08-25T12:00:00.000Z')
    const end7 = new Date(start7.getTime() + 45 * 60000)
    
    try {
      const booking7 = await prisma.booking.create({
        data: {
          serviceId: service1.id,
          customerId: customer1.id,
          start: start7,
          end: end7,
          status: 'PENDING' // Reserva pendiente
        }
      })
      console.log(`✅ Reserva 7 creada (pendiente): ${start7.toISOString()} - ${end7.toISOString()}`)
      
      // Intentar crear una reserva confirmada que se solape
      const start8 = new Date('2025-08-25T12:15:00.000Z') // Se solapa
      const end8 = new Date(start8.getTime() + 45 * 60000)
      
      try {
        const booking8 = await prisma.booking.create({
          data: {
            serviceId: service1.id,
            customerId: customer2.id,
            start: start8,
            end: end8,
            status: 'CONFIRMED'
          }
        })
        console.log('❌ ERROR: Se creó una reserva solapada con una pendiente')
      } catch (error) {
        if (error.message.includes('booking_no_overlap')) {
          console.log('✅ CORRECTO: Se previno la creación de reserva solapada con pendiente')
        } else {
          console.log('❌ ERROR: Error inesperado:', error.message)
        }
      }
    } catch (error) {
      console.log('❌ ESCENARIO 5: Error inesperado:', error.message)
    }

    // 8. Mostrar resumen final
    console.log('\n8️⃣ Resumen final de todas las reservas...')
    const allBookings = await prisma.booking.findMany({
      orderBy: { start: 'asc' },
      include: { customer: true, service: true }
    })
    
    console.log('\n📋 Lista de reservas:')
    allBookings.forEach((booking, index) => {
      const status = booking.status === 'CONFIRMED' ? '✅' : 
                    booking.status === 'PENDING' ? '⏳' : '❌'
      console.log(`   ${index + 1}. ${status} ${booking.customer.name} - ${booking.service.name}`)
      console.log(`      ${booking.start.toISOString()} - ${booking.end.toISOString()} (${booking.status})`)
    })

    console.log('\n🎯 Resumen de la prueba:')
    console.log(`   - Total de reservas creadas: ${allBookings.length}`)
    console.log(`   - Reservas confirmadas: ${allBookings.filter(b => b.status === 'CONFIRMED').length}`)
    console.log(`   - Reservas pendientes: ${allBookings.filter(b => b.status === 'PENDING').length}`)
    console.log(`   - Reservas canceladas: ${allBookings.filter(b => b.status === 'CANCELED').length}`)
    console.log(`   - Conflictos bloqueados: 2 (escenarios 2 y 5)`)

  } catch (error) {
    console.error('❌ Error durante la prueba:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testRealScenarios()
