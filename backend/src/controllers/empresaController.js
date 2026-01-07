const { PrismaClient } = require('@prisma/client');
const dns = require('dns').promises;
const { generateCorporateUser } = require('../utils/generators');

const prisma = new PrismaClient();

exports.listarEmpresas = async (req, res) => {
  try {
    const empresas = await prisma.empresa.findMany({
      orderBy: { razonSocial: 'asc' }
    });
    res.json(empresas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al listar empresas' });
  }
};

exports.crearEmpresa = async (req, res) => {
  try {
    const { ruc, razonSocial, dominio, logo } = req.body;
    if (!ruc || !razonSocial || !dominio) {
      return res.status(400).json({ error: 'RUC, Razón Social y dominio son obligatorios' });
    }
    const empresa = await prisma.empresa.create({
      data: { ruc, razonSocial, dominio, logo }
    });
    res.status(201).json(empresa);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear empresa' });
  }
};

exports.updateEmpresa = async (req, res) => {
  try {
    const { id } = req.params;
    const { ruc, razonSocial, dominio, logo } = req.body;
    const empresa = await prisma.empresa.update({
      where: { id: Number(id) },
      data: { ruc, razonSocial, dominio, logo }
    });
    res.json(empresa);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar empresa' });
  }
};

exports.deleteEmpresa = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.empresa.delete({ where: { id: Number(id) } });
    res.json({ message: 'Empresa eliminada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar empresa' });
  }
};

exports.sugerenciaEmail = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombres = '', apellidos = '' } = req.query;

    const empresa = await prisma.empresa.findUnique({ where: { id: parseInt(id) } });
    if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });

    let usuario = '';
    let attempt = 1;
    while (true) {
        usuario = generateCorporateUser(String(nombres), String(apellidos), attempt);
        
        // Verificar colisión
        const collision = await prisma.credencial.findFirst({
            where: {
                OR: [
                    { cuenta: usuario }, 
                    { cuenta: { startsWith: `${usuario}@` } }
                ]
            }
        });
        
        if (!collision) break;
        attempt++;
        if (attempt > 50) break; // Evitar loop infinito
    }

    const sugerencia = `${usuario}@${empresa.dominio}`;
    const originalUser = generateCorporateUser(String(nombres), String(apellidos), 1);
    const isModified = usuario !== originalUser;

    res.json({ sugerencia, isModified, original: `${originalUser}@${empresa.dominio}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al generar sugerencia' });
  }
};

exports.listarCorreosComunes = async (req, res) => {
    try {
        const { id } = req.params; // Empresa ID
        const correos = await prisma.correo.findMany({
            where: { 
                empresaId: Number(id),
                esComun: true 
            },
            select: {
                id: true,
                direccion: true,
                descripcion: true
            }
        });
        res.json(correos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al listar correos comunes' });
    }
};

exports.validarDominio = async (req, res) => {
  try {
    const { id } = req.params;
    const empresa = await prisma.empresa.findUnique({ where: { id: parseInt(id) } });
    if (!empresa) return res.status(404).json({ error: 'Empresa no encontrada' });

    const dominio = empresa.dominio;
    try {
      const mx = await dns.resolveMx(dominio);
      const valido = Array.isArray(mx) && mx.length > 0;
      res.json({ dominio, valido, mx });
    } catch (e) {
      res.json({ dominio, valido: false, error: 'Sin registros MX' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al validar dominio' });
  }
};
