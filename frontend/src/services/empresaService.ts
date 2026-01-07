import apiClient from './api/client';
import { CreateCompanyDTO, Empresa } from '@/types';

export const empresaService = {
    getAll: async (): Promise<Empresa[]> => {
        const response = await apiClient.get<Empresa[]>('/empresas');
        return response.data;
    },
    
    // Alias para compatibilidad con UserFormModal
    list: async (): Promise<Empresa[]> => {
        const response = await apiClient.get<Empresa[]>('/empresas');
        return response.data;
    },
    
    create: async (data: CreateCompanyDTO): Promise<Empresa> => {
        const response = await apiClient.post<Empresa>('/empresas', data);
        return response.data;
    },

    update: async (id: number, data: Partial<CreateCompanyDTO>): Promise<Empresa> => {
        const response = await apiClient.put<Empresa>(`/empresas/${id}`, data);
        return response.data;
    },

    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/empresas/${id}`);
    },

    sugerenciaEmail: async (empresaId: number, nombres: string, apellidos: string) => {
        const response = await apiClient.get<{ sugerencia: string; isModified: boolean; original: string }>(`/empresas/${empresaId}/sugerencia-email`, {
            params: { nombres, apellidos }
        });
        return response.data;
    },

    listCommonEmails: async (empresaId: number) => {
        const response = await apiClient.get<{ id: number; direccion: string; descripcion: string }[]>(`/empresas/${empresaId}/correos-comunes`);
        return response.data;
    },

    validarDominio: async (empresaId: number) => {
        const response = await apiClient.get<{ dominio: string; valido: boolean; mx?: any[] }>(`/empresas/${empresaId}/validar-dominio`);
        return response.data;
    }
};
