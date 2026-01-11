import cron from "node-cron";
import { prisma } from "../lib/db";
import { sendReminder } from "../lib/mailer";
import { subHours } from "date-fns";

// Todos los días a las 9 AM
cron.schedule("0 9 * * *", async () => {
  const now = new Date();
  const tomorrow = subHours(now, -24); // reservas en próximas 24h

  const bookings = await prisma.booking.findMany({
    where: {
      start: {
        gte: now,
        lte: tomorrow,
      },
      status: 'CONFIRMED',
    },
    include: { customer: true },
  });

  for (const booking of bookings) {
    if (booking.customer?.email) {
      await sendReminder(
        booking.customer.email,
        "Recordatorio de tu turno",
        `Hola ${booking.customer.name}, te recordamos tu turno el ${new Date(booking.start).toLocaleDateString('es-AR')} a las ${new Date(booking.start).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}.`
      );
    }
  }
});
