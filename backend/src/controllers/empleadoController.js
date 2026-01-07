const { PrismaClient } = require('@prisma/client');
const { generatePassword, generateCorporateUser, normalizeString } = require('../utils/generators');
const prisma = new PrismaClient();

// --- HELPERS ---
const createLog = async (accion, descripcion, empleadoId, adminId = null) => {
    await prisma.logSistemas.create({
        data: {
            accion,
            descripcion,
            empleadoId,
            adminId
        }
    });
};

// --- CONTROLLERS ---

// 0. Verificar DNI (Interceptor - Devuelve info si existe)
exports.verificarDNI = async (req, res) => {
    try {
        const { dni } = req.query;
        if (!dni) {
            return res.status(400).json({ error: 'DNI requerido' });
        }

        const empleado = await prisma.empleado.findUnique({
            where: { dni },
            include: {
                empresa: true,
                accesosCorreo: {
                    include: {
                        correo: {
                            include: { empresa: true }
                        }
                    }
                }
            }
        });

        if (!empleado) {
            return res.json({ existe: false });
        }

        if (empleado.activo) {
            return res.json({
                existe: true,
                activo: true,
                error: 'El DNI ya está registrado y activo'
            });
        }

        // Empleado inactivo - Información para reactivación
        const correosComunesAnteriores = empleado.accesosCorreo.map(acceso => ({
            id: acceso.correo.id,
            direccion: acceso.correo.direccion,
            descripcion: acceso.correo.descripcion,
            empresa: acceso.correo.empresa.razonSocial
        }));

        return res.json({
            existe: true,
            activo: false,
            puedeReactivar: true,
            empleado: {
                id: empleado.id,
                nombres: empleado.nombres,
                apellidos: empleado.apellidos,
                telefono: empleado.telefono,
                cargo: empleado.cargo,
                area: empleado.area,
                empresaId: empleado.empresaId,
                empresa: empleado.empresa.razonSocial,
                sede: empleado.sede,
                fechaBaja: empleado.fechaBaja,
                motivoBaja: empleado.motivoBaja
            },
            correosComunesAnteriores
        });
    } catch (error) {
        console.error('[verificarDNI] Error:', error);
        res.status(500).json({ error: 'Error al verificar DNI' });
    }
};

// 1.5. Reactivar empleado inactivo
exports.reactivarEmpleado = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombres, apellidos, telefono, cargo, area, empresaId, sede, fechaIngreso } = req.body;

        const empleado = await prisma.empleado.findUnique({
            where: { id: parseInt(id) },
            include: { empresa: true }
        });

        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }

        if (empleado.activo) {
            return res.status(400).json({ error: 'El empleado ya está activo' });
        }

        // Validar username disponible - Verificar si el username original está ocupado
        const usernameBase = generateCorporateUser(empleado.nombres, empleado.apellidos, 1);
        const usernameDisponible = await prisma.credencial.findFirst({
            where: {
                OR: [
                    { cuenta: usernameBase },
                    { cuenta: { startsWith: `${usernameBase}@` } }
                ],
                empleadoId: { not: parseInt(id) } // Excluir el mismo empleado
            }
        });

        let mensajeUsername = '';
        if (usernameDisponible) {
            mensajeUsername = `Nota: El username original "${usernameBase}" está ocupado. Se generará uno nuevo con sufijo.`;
        }

        // Reactivar empleado
        const reactivated = await prisma.empleado.update({
            where: { id: parseInt(id) },
            data: {
                nombres: nombres || empleado.nombres,
                apellidos: apellidos || empleado.apellidos,
                telefono: telefono !== undefined ? telefono : empleado.telefono,
                cargo: cargo || empleado.cargo,
                area: area || empleado.area,
                sede: sede !== undefined ? sede : empleado.sede,
                fechaIngreso: fechaIngreso ? new Date(fechaIngreso) : empleado.fechaIngreso,
                empresaId: empresaId ? Number(empresaId) : empleado.empresaId,
                estado: 'PENDIENTE',
                activo: true,
                fechaBaja: null,
                motivoBaja: null
            },
            include: {
                accesosCorreo: {
                    include: {
                        correo: {
                            include: { empresa: true }
                        }
                    }
                }
            }
        });

        const correosComunesAnteriores = reactivated.accesosCorreo.map(acceso => ({
            id: acceso.correo.id,
            direccion: acceso.correo.direccion,
            descripcion: acceso.correo.descripcion,
            empresa: acceso.correo.empresa.razonSocial
        }));

        await createLog('REACTIVACIÓN', `Reactivación manual. ${mensajeUsername}`, reactivated.id);

        res.json({
            empleado: reactivated,
            correosComunesAnteriores,
            mensajeUsername: mensajeUsername || null
        });
    } catch (error) {
        console.error('[reactivarEmpleado] Error:', error);
        res.status(500).json({ error: 'Error al reactivar empleado' });
    }
};

// 1. Registro inicial (Solo datos maestros)
exports.createEmpleado = async (req, res) => {
    try {
        const { dni, nombres, apellidos, telefono, cargo, empresaId, area, sede, fechaIngreso } = req.body;

        // Validar unicidad DNI
        const existing = await prisma.empleado.findUnique({ where: { dni } });
        if (existing) {
            // Si está activo, no permitir duplicado
            if (existing.activo) {
                return res.status(409).json({ error: 'El DNI ya está registrado y activo.' });
            }
            // Si está inactivo, el frontend debe usar el endpoint de reactivación
            return res.status(409).json({ 
                error: 'El DNI corresponde a un empleado inactivo. Use el proceso de reactivación.',
                requiereReactivacion: true,
                empleadoId: existing.id
            });
        }

        // Validar empresa
        const empresa = await prisma.empresa.findUnique({ where: { id: Number(empresaId) } });
        if (!empresa) {
            return res.status(404).json({ error: 'Empresa no encontrada' });
        }

        const empleado = await prisma.empleado.create({
            data: {
                dni, nombres, apellidos, telefono, cargo, area, sede,
                fechaIngreso: fechaIngreso ? new Date(fechaIngreso) : undefined,
                empresaId: Number(empresaId),
                estado: 'PENDIENTE',
                activo: true
            }
        });

        await createLog('CREACIÓN', 'Registro inicial de empleado', empleado.id);

        res.status(201).json(empleado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar empleado' });
  }
};

exports.updateEmpleado = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombres, apellidos, telefono, cargo, area, empresaId } = req.body;
        
        const empleado = await prisma.empleado.update({
            where: { id: Number(id) },
            data: {
                nombres, apellidos, telefono, cargo, area,
                empresaId: empresaId ? Number(empresaId) : undefined
            }
        });
        
        await createLog('ACTUALIZACIÓN', 'Actualización de datos maestros', empleado.id);
        res.json(empleado);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar empleado' });
    }
};

exports.updateCredencial = async (req, res) => {
    try {
        const { id } = req.params; // ID de la credencial
        const { type } = req.query; // 'correo', 'ad'
        const { password, usuario, direccion } = req.body;

        if (type === 'ad') {
            // Actualizar credencial de tipo ACTIVE_DIRECTORY
            const updated = await prisma.credencial.update({
                where: { id: Number(id) },
                data: { 
                    password,
                    cuenta: usuario,
                    tipo: 'ACTIVE_DIRECTORY' // Asegurar tipo correcto
                }
            });
            return res.json(updated);
        }
        
        if (type === 'correo') {
             // Actualizar correo
             const updated = await prisma.correo.update({
                where: { id: Number(id) },
                data: { password, direccion }
             });
             return res.json(updated);
        }

        res.status(400).json({ error: 'Tipo de credencial no soportado' });
    } catch (error) {
        console.error('[updateCredencial] Error:', error);
        // Manejar errores específicos de Prisma
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Credencial no encontrada' });
        }
        res.status(500).json({ error: 'Error al actualizar credencial' });
    }
};

exports.vincularCorreoComun = async (req, res) => {
    try {
        const { id } = req.params; // Empleado ID
        const { correoId } = req.body;
        
        // Verificar si ya existe
        const existing = await prisma.accesoCorreo.findFirst({
            where: {
                empleadoId: Number(id),
                correoId: Number(correoId)
            }
        });

        if (existing) {
             return res.status(400).json({ error: 'El usuario ya tiene acceso a este correo' });
        }
        
        const acceso = await prisma.accesoCorreo.create({
            data: {
                empleadoId: Number(id),
                correoId: Number(correoId)
            }
        });
        res.json(acceso);
    } catch (error) {
         console.error(error);
         res.status(500).json({ error: 'Error al vincular correo común' });
    }
};

// 2. Activar y Generar Credenciales
exports.createAndActivateEmpleado = async (req, res) => {
    const { 
        // Datos Maestro
        dni, nombres, apellidos, telefono, cargo, empresaId, area, sede, fechaIngreso,
        // Datos Credenciales
        emails = [], 
        correosComunes = [], 
        tieneBitrix24,
        tieneZerotier 
    } = req.body;

    try {
        // Transacción Atómica
        const result = await prisma.$transaction(async (tx) => {
            // 1. Validar y Crear Empleado
            const existing = await tx.empleado.findUnique({ where: { dni } });
            if (existing) {
                if (existing.activo) throw new Error('El DNI ya está registrado y activo.');
                throw new Error('El DNI corresponde a un usuario inactivo. Use la opción de Reactivación.');
            }

            const empresa = await tx.empresa.findUnique({ where: { id: Number(empresaId) } });
            if (!empresa) throw new Error('Empresa no encontrada');

            const empleado = await tx.empleado.create({
                data: {
                    dni, nombres, apellidos, telefono, cargo, area, sede,
                    fechaIngreso: fechaIngreso ? new Date(fechaIngreso) : undefined,
                    empresaId: Number(empresaId),
                    estado: 'ACTIVO', // Nace Activo
                    estadoEntrega: 'PENDIENTE',
                    activo: true
                },
                include: { empresa: true }
            });

            // 2. Generar Credenciales (Lógica idéntica a activarEmpleado pero con tx)
            const credencialesData = [];
            const commonEmailsResponse = [];

            // Lógica de Colisiones para Usuario Base (Sufijos)
            let baseUser = '';
            let attempt = 1;
            while (true) {
                baseUser = generateCorporateUser(empleado.nombres, empleado.apellidos, attempt);
                
                // Verificar colisión
                const collision = await tx.credencial.findFirst({
                    where: {
                        OR: [
                            { cuenta: baseUser },
                            { cuenta: { startsWith: `${baseUser}@` } }
                        ]
                    }
                });
                
                if (!collision) break; 
                attempt++;
                if (attempt > 50) throw new Error('No se pudo generar un usuario único después de 50 intentos');
            }

            const dominio = empleado.empresa?.dominio;

            // A. Active Directory
            const passwordAD = empleado.dni; 
            credencialesData.push({
                tipo: 'ACTIVE_DIRECTORY',
                cuenta: baseUser,
                password: passwordAD,
                esPrimario: false,
                empleadoId: empleado.id
            });

            // B. Correos Individuales (Regla de Pila)
            let primaryEmailCred = null;
            if (emails && emails.length > 0) {
                for (let i = 0; i < emails.length; i++) {
                    const emailObj = emails[i];
                    const isPrimary = (i === 0);
                    const pwd = emailObj.password || generatePassword();

                    if (emailObj.type === 'CORREO_CORPORATIVO') {
                        // Crear Correo Entity
                        // Nota: Asumimos dominio validado en frontend o confiamos en input
                        const emailParts = emailObj.address.split('@');
                        let targetEmpresaId = empleado.empresaId;
                        
                        if (emailParts.length === 2) {
                             const emailDomain = emailParts[1];
                             const empresaDueña = await tx.empresa.findFirst({ where: { dominio: emailDomain } });
                             if (empresaDueña) targetEmpresaId = empresaDueña.id;
                        }

                        const nuevoCorreo = await tx.correo.create({
                            data: {
                                direccion: emailObj.address,
                                password: pwd,
                                tipo: 'CORPORATIVO',
                                esComun: false,
                                empresaId: targetEmpresaId,
                                empleadoId: empleado.id
                            }
                        });

                        const cred = {
                            tipo: 'CORREO_CORPORATIVO',
                            cuenta: emailObj.address,
                            password: pwd,
                            esPrimario: isPrimary,
                            empleadoId: empleado.id,
                            correoId: nuevoCorreo.id
                        };
                        credencialesData.push(cred);
                        if (isPrimary) primaryEmailCred = cred;

                    } else if (emailObj.type === 'GMAIL_PERSONAL') {
                        const nuevoCorreo = await tx.correo.create({
                            data: {
                                direccion: emailObj.address,
                                password: pwd,
                                tipo: 'GMAIL',
                                esComun: false,
                                empresaId: empleado.empresaId,
                                empleadoId: empleado.id
                            }
                        });

                        const cred = {
                            tipo: 'GMAIL_PERSONAL',
                            cuenta: emailObj.address,
                            password: pwd,
                            esPrimario: isPrimary,
                            empleadoId: empleado.id,
                            correoId: nuevoCorreo.id
                        };
                        credencialesData.push(cred);
                        if (isPrimary) primaryEmailCred = cred;
                    }
                }
            }

            // C. Bitrix24
            if (tieneBitrix24 && primaryEmailCred) {
                credencialesData.push({
                    tipo: 'BITRIX24',
                    cuenta: primaryEmailCred.cuenta,
                    password: primaryEmailCred.password,
                    esPrimario: false,
                    empleadoId: empleado.id
                });
            }

            // D. ZeroTier
            if (tieneZerotier) {
                 credencialesData.push({
                    tipo: 'ZEROTIER',
                    cuenta: baseUser,
                    password: 'N/A',
                    esPrimario: false,
                    empleadoId: empleado.id
                });
            }

            // Guardar Credenciales
            for (const cred of credencialesData) {
                await tx.credencial.create({
                    data: {
                        tipo: cred.tipo,
                        cuenta: cred.cuenta,
                        password: cred.password,
                        esPrimario: cred.esPrimario || false,
                        empleadoId: cred.empleadoId,
                        correoId: cred.correoId
                    }
                });
            }

            // E. Correos Comunes
            if (correosComunes.length > 0) {
                for (const commonId of correosComunes) {
                    const cId = Number(commonId);
                    await tx.accesoCorreo.create({
                        data: { empleadoId: empleado.id, correoId: cId }
                    });
                    
                    const correoComun = await tx.correo.findUnique({ where: { id: cId } });
                    if (correoComun) {
                        commonEmailsResponse.push({
                            tipo: 'CORREO_COMUN',
                            cuenta: correoComun.direccion,
                            descripcion: correoComun.descripcion,
                            password: 'Compartida'
                        });
                    }
                }
            }
            
            // Log
            await tx.logSistemas.create({
                data: {
                    accion: 'CREACIÓN_FULL',
                    descripcion: 'Registro y activación atómica de empleado',
                    empleadoId: empleado.id
                }
            });

            return {
                ...empleado,
                credencialesGeneradas: [
                    ...credencialesData,
                    ...commonEmailsResponse
                ]
            };
        });

        res.status(201).json(result);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error en transacción atómica: ' + error.message });
    }
};

exports.activarEmpleado = async (req, res) => {
    const { id } = req.params;
    const { 
        emails = [], // Array de { type, address, password (opcional) }
        correosComunes = [], 
        tieneBitrix24,
        tieneZerotier // Si se mantiene
    } = req.body;

    try {
        const empleado = await prisma.empleado.findUnique({
            where: { id: parseInt(id) },
            include: { empresa: true }
        });
        if (!empleado) return res.status(404).json({ error: 'Empleado no encontrado' });

        const credencialesData = [];
        
        // Lógica de Colisiones para Usuario Base (Sufijos)
        let baseUser = '';
        let attempt = 1;
        while (true) {
            baseUser = generateCorporateUser(empleado.nombres, empleado.apellidos, attempt);
            
            // Verificar colisión en credenciales existentes
            const collision = await prisma.credencial.findFirst({
                where: {
                    OR: [
                        { cuenta: baseUser }, // Conflicto con usuario AD existente
                        { cuenta: { startsWith: `${baseUser}@` } } // Conflicto con correo existente
                    ]
                }
            });
            
            if (!collision) break; // Usuario disponible
            attempt++;
            if (attempt > 50) throw new Error('No se pudo generar un usuario único después de 50 intentos');
        }

        const dominio = empleado.empresa?.dominio;

        // A. Active Directory (Siempre va)
        const passwordAD = empleado.dni; // Requerimiento: Password por defecto = DNI
        credencialesData.push({
            tipo: 'ACTIVE_DIRECTORY',
            cuenta: baseUser,
            password: passwordAD,
            esPrimario: false,
            empleadoId: empleado.id
        });

        // B. Cuentas Individuales (Correos) - Regla de Pila
        let primaryEmailCred = null;

        if (emails && emails.length > 0) {
            for (let i = 0; i < emails.length; i++) {
                const emailObj = emails[i];
                const isPrimary = (i === 0); // Regla: El primero es primario
                
                const pwd = emailObj.password || generatePassword(); // Usar password enviado o generar

                // Validar dominio si es corporativo
                if (emailObj.type === 'CORREO_CORPORATIVO') {
                    const emailParts = emailObj.address.split('@');
                    if (emailParts.length === 2) {
                        const emailDomain = emailParts[1];
                        // Buscar empresa dueña del dominio (opcional validación estricta)
                        const empresaDueña = await prisma.empresa.findFirst({
                            where: { dominio: emailDomain }
                        });
                        
                        // Crear Entidad Correo
                        const nuevoCorreo = await prisma.correo.create({
                            data: {
                                direccion: emailObj.address,
                                password: pwd,
                                tipo: 'CORPORATIVO',
                                esComun: false,
                                empresaId: empresaDueña ? empresaDueña.id : empleado.empresaId,
                                empleadoId: empleado.id
                            }
                        });

                        // Crear Credencial linkeada
                        const cred = {
                            tipo: 'CORREO_CORPORATIVO',
                            cuenta: emailObj.address,
                            password: pwd,
                            esPrimario: isPrimary,
                            empleadoId: empleado.id,
                            correoId: nuevoCorreo.id
                        };
                        credencialesData.push(cred);
                        if (isPrimary) primaryEmailCred = cred;
                    }
                } else if (emailObj.type === 'GMAIL_PERSONAL') {
                     // Crear Entidad Correo
                     const nuevoCorreo = await prisma.correo.create({
                        data: {
                            direccion: emailObj.address,
                            password: pwd,
                            tipo: 'GMAIL',
                            esComun: false,
                            empresaId: empleado.empresaId,
                            empleadoId: empleado.id
                        }
                    });

                    const cred = {
                        tipo: 'GMAIL_PERSONAL',
                        cuenta: emailObj.address,
                        password: pwd,
                        esPrimario: isPrimary,
                        empleadoId: empleado.id,
                        correoId: nuevoCorreo.id
                    };
                    credencialesData.push(cred);
                    if (isPrimary) primaryEmailCred = cred;
                }
            }
        }

        // C. Bitrix24 (Trigger)
        if (tieneBitrix24 && primaryEmailCred) {
            // Copia el email[0] y su password
            credencialesData.push({
                tipo: 'BITRIX24',
                cuenta: primaryEmailCred.cuenta,
                password: primaryEmailCred.password, // Misma password del correo
                esPrimario: false,
                empleadoId: empleado.id
            });
        }

        // D. ZeroTier (Si aplica)
        if (tieneZerotier) {
             credencialesData.push({
                tipo: 'ZEROTIER',
                cuenta: baseUser, // Opcional: usar baseUser como ID referencia
                password: 'N/A', // ZeroTier es por autorización de nodo, pero guardamos registro
                esPrimario: false,
                empleadoId: empleado.id
            });
        }

        // Guardar Credenciales en DB
        for (const cred of credencialesData) {
            await prisma.credencial.create({
                data: {
                    tipo: cred.tipo,
                    cuenta: cred.cuenta,
                    password: cred.password,
                    esPrimario: cred.esPrimario || false,
                    empleadoId: cred.empleadoId,
                    correoId: cred.correoId // Será undefined para AD/Bitrix
                }
            });
        }

        // E. Correos Comunes (N:M)
        const commonEmailsResponse = [];
        if (correosComunes.length > 0) {
            for (const commonId of correosComunes) {
                // Verificar existencia y vincular
                // Puede venir como string ID
                const cId = Number(commonId);
                
                // Evitar duplicados
                const existing = await prisma.accesoCorreo.findFirst({
                    where: { empleadoId: empleado.id, correoId: cId }
                });

                if (!existing) {
                    await prisma.accesoCorreo.create({
                        data: { empleadoId: empleado.id, correoId: cId }
                    });
                }

                // Obtener info para respuesta
                const correoComun = await prisma.correo.findUnique({ where: { id: cId } });
                if (correoComun) {
                    commonEmailsResponse.push({
                        tipo: 'CORREO_COMUN',
                        cuenta: correoComun.direccion,
                        descripcion: correoComun.descripcion,
                        password: 'Compartida' 
                    });
                }
            }
        }

        // Actualizar estado Empleado
        const empleadoActualizado = await prisma.empleado.update({
            where: { id: empleado.id },
            data: { estado: 'ACTIVO', estadoEntrega: 'PENDIENTE' }
        });

        await createLog('ACTIVACIÓN', 'Generación de credenciales y activación', empleado.id);

        // Respuesta Unificada para el Modal
        // Combinamos credenciales guardadas + correos comunes
        const responseCreds = [
            ...credencialesData,
            ...commonEmailsResponse
        ];

        res.json({
            ...empleadoActualizado,
            credencialesGeneradas: responseCreds
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al activar empleado: ' + error.message });
    }
};

exports.getEmpleados = async (req, res) => {
    try {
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

        const empleadosMapeados = empleados.map(emp => {
            // SEGURIDAD: Validamos que existan arreglos antes de hacer .map
            const credsBase = emp.credenciales || [];
            const correosBase = emp.correos || [];
            const accesosBase = emp.accesosCorreo || [];

            const existingAccounts = new Set(credsBase.map(c => c.cuenta));

            const credsUnificadas = [
                ...credsBase,
                ...correosBase
                    .filter(c => c && !existingAccounts.has(c.direccion))
                    .map(c => ({
                        id: c.id,
                        tipo: c.tipo,
                        cuenta: c.direccion,
                        password: c.password,
                        origen: 'PROPIO'
                    })),
                ...accesosBase.map(a => ({
                    id: a.correo?.id,
                    accesoId: a.id,
                    tipo: 'CORREO_COMUN',
                    cuenta: a.correo?.direccion,
                    password: a.correo?.password,
                    origen: 'COMUN',
                    detalle: a.correo?.empresa?.razonSocial
                }))
            ];

            return {
                ...emp,
                credenciales: credsUnificadas
            };
        });

        res.json(empleadosMapeados);
    } catch (error) {
        console.error("ERROR EN GET_EMPLEADOS:", error); // Esto saldrá en tu terminal
        res.status(500).json({ error: 'Error al listar empleados' });
    }
};

exports.marcarEntregado = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.empleado.update({
            where: { id: Number(id) },
            data: { estadoEntrega: 'ENTREGADO' }
        });
        await createLog('ENTREGA', 'Credenciales entregadas al usuario', Number(id));
        res.json({ message: 'Estado actualizado a ENTREGADO' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar estado' });
    }
};

// 4. Soft Delete (Baja)
exports.bajaEmpleado = async (req, res) => {
    const { id } = req.params;
    const { motivoBaja } = req.body; // Opcional: "Renuncia", "Término de contrato", etc.
    
    try {
        const empleado = await prisma.empleado.findUnique({
            where: { id: parseInt(id) },
            include: { empresa: true }
        });

        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }

        await prisma.empleado.update({
            where: { id: parseInt(id) },
            data: {
                activo: false,
                estado: 'BAJA',
                fechaBaja: new Date(),
                motivoBaja: motivoBaja || null
            }
        });

        const mensaje = `Empleado dado de baja. Cuentas de ${empleado.nombres} ${empleado.apellidos} deshabilitadas. Por favor, proceda a bloquear el acceso en el Panel de Google/AD.`;

        await createLog('BAJA', `Baja de empleado${motivoBaja ? ` - ${motivoBaja}` : ''}`, parseInt(id));
        res.json({ 
            message: 'Empleado dado de baja correctamente',
            instrucciones: mensaje
        });
    } catch (error) {
        console.error('[bajaEmpleado] Error:', error);
        res.status(500).json({ error: 'Error al dar de baja' });
    }
};
