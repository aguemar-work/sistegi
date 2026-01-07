export type EstadoEmpleado = 'PENDIENTE' | 'ACTIVO' | 'BAJA';
export type TipoAcceso = 'ACTIVE_DIRECTORY' | 'CORREO_CORPORATIVO' | 'GMAIL_PERSONAL' | 'CORREO_COMUN' | 'ZEROTIER' | 'BITRIX24';

export interface Credencial {
    id: number;
    tipo: TipoAcceso;
    cuenta: string;
    password?: string; // Optional/Masked in logic
    esPrimario?: boolean;
    estado: 'PENDIENTE' | 'PROVISIONADO';
}

export interface Empresa {
    id: number;
    ruc: string;
    razonSocial: string;
    dominio: string;
    logo?: string | null;
}

export interface CreateCompanyDTO {
    ruc: string;
    razonSocial: string;
    dominio: string;
    logo?: string;
}

export interface Correo {
    id: number;
    direccion: string;
    tipo: 'CORPORATIVO' | 'GMAIL';
    esComun: boolean;
    empresaId?: number;
    empresa?: Empresa;
    password?: string;
    accesos?: any[];
}

export interface CreateCommonEmailDTO {
    empresaId: number;
    direccion: string;
    password?: string;
}

export interface User {
    id: number;
    dni: string;
    nombres: string;
    apellidos: string;
    telefono?: string;
    cargo: string;
    empresaId: number;
    empresa?: Empresa;
    area: string;
    estado: EstadoEmpleado;
    activo: boolean;
    credenciales?: Credencial[];
    correos?: Correo[];
    creadoEn: string;
}

export interface CreateUserDTO {
    dni: string;
    nombres: string;
    apellidos: string;
    telefono?: string;
    cargo: string;
    empresaId: number;
    area: string;
    // For activation logic, we might send this later or in same request if we want direct activation
    sistemas?: TipoAcceso[];
}
