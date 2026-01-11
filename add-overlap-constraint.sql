-- Agregar extensión btree_gist si no existe
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Agregar constraint anti-solape para reservas
-- Solo aplica a reservas PENDING o CONFIRMED
ALTER TABLE "Booking"
  ADD CONSTRAINT booking_no_overlap
  EXCLUDE USING gist (
    "serviceId" WITH =,
    tsrange("start", "end", '[)') WITH &&
  ) WHERE (status IN ('PENDING','CONFIRMED'));

-- Comentario explicativo
COMMENT ON CONSTRAINT booking_no_overlap ON "Booking" IS 
'Previene que se creen reservas solapadas para el mismo servicio en horarios PENDING o CONFIRMED';
