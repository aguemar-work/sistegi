import apiClient from './api/client';
import { Correo, CreateCommonEmailDTO } from '@/types';

export const correoService = {
    // Listar correos comunes
    getCommonEmails: async (): Promise<Correo[]> => {
        const response = await apiClient.get<Correo[]>('/correos/comun');
        return response.data;
    },

    // Crear correo común
    createCommonEmail: async (data: CreateCommonEmailDTO): Promise<Correo> => {
        const response = await apiClient.post<Correo>('/correos/comun', data);
        return response.data;
    },

    // Actualizar correo común
    updateCommonEmail: async (id: number, data: Partial<CreateCommonEmailDTO>): Promise<Correo> => {
        const response = await apiClient.put<Correo>(`/correos/${id}`, data);
        return response.data;
    },

    // Obtener accesos de un correo
    getAccesos: async (id: number) => {
        const response = await apiClient.get(`/correos/${id}/accesos`);
        return response.data;
    }
};
