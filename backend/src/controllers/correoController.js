const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.crearCorreoComun = async (req, res) => {
  try {
    const { empresaId, direccion, password } = req.body;
    if (!empresaId || !direccion) {
      return res.status(400).json({ error: 'empresaId y direccion son obligatorios' });
    }
    const correo = await prisma.correo.create({
      data: {
        direccion,
        password: password || '',
        tipo: 'CORPORATIVO',
        esComun: true,
        empresaId: Number(empresaId),
        empleadoId: null
      }
    });
    res.status(201).json(correo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear correo común' });
  }
};

exports.updateCorreoComun = async (req, res) => {
    try {
        const { id } = req.params;
        const { direccion, password, empresaId } = req.body;
        const correo = await prisma.correo.update({
            where: { id: Number(id) },
            data: { 
                direccion, 
                password,
                empresaId: empresaId ? Number(empresaId) : undefined
            }
        });
        res.json(correo);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar correo común' });
    }
};

exports.listarCorreosComunes = async (req, res) => {
    try {
        const correos = await prisma.correo.findMany({
            where: { esComun: true },
            include: { 
                empresa: true, 
                accesos: { 
                    include: { empleado: true } 
                } 
            }
        });
        res.json(correos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al listar correos comunes' });
    }
};

exports.listarAccesos = async (req, res) => {
  try {
    const { id } = req.params;
    const accesos = await prisma.accesoCorreo.findMany({
      where: { correoId: Number(id) },
      include: { empleado: true }
    });
    res.json(accesos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al listar accesos' });
  }
};

exports.asignarAccesos = async (req, res) => {
  try {
    const { id } = req.params;
    const { empleadoIds } = req.body;
    if (!Array.isArray(empleadoIds)) {
      return res.status(400).json({ error: 'empleadoIds debe ser un arreglo' });
    }
    // Limpiar existentes y recrear asignaciones
    await prisma.accesoCorreo.deleteMany({ where: { correoId: Number(id) } });
    const data = empleadoIds.map((eid) => ({ correoId: Number(id), empleadoId: Number(eid) }));
    if (data.length > 0) {
      await prisma.accesoCorreo.createMany({ data });
    }
    const accesos = await prisma.accesoCorreo.findMany({
      where: { correoId: Number(id) },
      include: { empleado: true }
    });
    res.json(accesos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al asignar accesos' });
  }
};
