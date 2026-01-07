import { z } from 'zod';

// Schema para el paso 1 (solo datos maestros)
export const userSchemaStep1 = z.object({
    dni: z.string().min(8, "DNI debe tener al menos 8 caracteres").max(10, "DNI inválido"),
    nombres: z.string().min(2, "Nombre requerido"),
    apellidos: z.string().min(2, "Apellido requerido"),
    telefono: z.string().regex(/^\+[0-9]{9,15}$/, "Debe incluir código de país (ej: +51...)").optional().or(z.literal('')),
    cargo: z.string().min(2, "Cargo requerido"),
    empresaId: z.number().min(1, "Empresa requerida"),
    area: z.string().min(2, "Área requerida"),
    
    // Campos del paso 2 (opcionales en paso 1)
    emails: z.array(z.object({
        type: z.enum(['CORREO_CORPORATIVO', 'GMAIL_PERSONAL']),
        address: z.string().email("Correo inválido"),
        password: z.string().optional()
    })).optional(),
    correosComunes: z.array(z.string()).optional(),
    tieneBitrix24: z.boolean().default(true),
    tieneZerotier: z.boolean().default(false),
});

// Schema completo para el paso 2
export const userSchema = z.object({
    dni: z.string().min(8, "DNI debe tener al menos 8 caracteres").max(10, "DNI inválido"),
    nombres: z.string().min(2, "Nombre requerido"),
    apellidos: z.string().min(2, "Apellido requerido"),
    telefono: z.string().regex(/^\+[0-9]{9,15}$/, "Debe incluir código de país (ej: +51...)").optional().or(z.literal('')),
    cargo: z.string().min(2, "Cargo requerido"),
    empresaId: z.number().min(1, "Empresa requerida"),
    area: z.string().min(2, "Área requerida"),
    
    // Step 2 - Requerido
    emails: z.array(z.object({
        type: z.enum(['CORREO_CORPORATIVO', 'GMAIL_PERSONAL']),
        address: z.string().email("Correo inválido"),
        password: z.string().optional()
    })).min(1, "Debe asignar al menos un correo (Regla de Pila)"),
    
    correosComunes: z.array(z.string()).optional(),
    tieneBitrix24: z.boolean().default(true),
    tieneZerotier: z.boolean().default(false),
});

export type UserFormValues = z.infer<typeof userSchema>;
