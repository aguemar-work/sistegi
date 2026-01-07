-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('PENDIENTE', 'ENTREGADO');

-- AlterTable
ALTER TABLE "Correo" ADD COLUMN     "descripcion" TEXT;

-- AlterTable
ALTER TABLE "Empleado" ADD COLUMN     "estadoEntrega" "EstadoEntrega" NOT NULL DEFAULT 'PENDIENTE',
ADD COLUMN     "fechaIngreso" TIMESTAMP(3),
ADD COLUMN     "sede" TEXT;
