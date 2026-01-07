const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log("Testing getEmpleados query...");
        const empleados = await prisma.empleado.findMany({
            where: { activo: true },
            include: {
                empresa: true,
                credenciales: true,
                correos: true,
                accesosCorreo: {
                    include: {
                        correo: {
                            include: { empresa: true }
                        }
                    }
                }
            },
            orderBy: { creadoEn: 'desc' }
        });
        console.log("Query successful!");
        console.log(`Found ${empleados.length} records.`);
    } catch (error) {
        console.error("Query failed:", error);
    } finally {
        await prisma.$disconnect();
    }
}

main();