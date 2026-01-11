# Reservas MVP

## Pasos rápidos
1. Copiá `.env.example` a `.env` y completá valores.
2. Instalá dependencias: `npm i` (o `pnpm i`).
3. Prisma: `npx prisma generate` y `npx prisma migrate dev -n init`.
   - Luego añadí el constraint anti-solape (ver más abajo) y corré `npx prisma migrate dev -n no-overlap`.
4. Semillas: `npm run seed`.
5. Dev: `npm run dev` y abrí `http://localhost:3000`.

### Constraint anti-solape (PostgreSQL)
```
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE "Booking"
  ADD CONSTRAINT booking_no_overlap
  EXCLUDE USING gist (
    "serviceId" WITH =,
    tstzrange("start", "end", '[)') WITH &&
  ) WHERE (status IN ('PENDING','CONFIRMED'));
```

## Rutas
- `/` Landing.
- `/reservar` Flujo de reserva.
- `/admin` Panel (MVP).

## Emails
Configurar SMTP y `EMAIL_ENABLED=true` en `.env` para enviar confirmaciones con .ics.
