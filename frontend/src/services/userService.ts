import apiClient from './api/client';
import { User, CreateUserDTO } from '@/types';

export const userService = {
    getAll: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>('/usuarios');
        return response.data;
    },

    verificarDNI: async (dni: string) => {
        const response = await apiClient.get('/usuarios/verificar-dni', {
            params: { dni }
        });
        return response.data;
    },

    reactivar: async (id: number, data: Partial<CreateUserDTO>) => {
        const response = await apiClient.post(`/usuarios/${id}/reactivar`, data);
        return response.data;
    },

    create: async (data: CreateUserDTO): Promise<User> => {
        // Now using POST /api/usuarios
        const response = await apiClient.post<User>('/usuarios', data);
        return response.data;
    },

    createFull: async (data: any): Promise<any> => {
        const response = await apiClient.post('/usuarios/full', data);
        return response.data;
    },

    update: async (id: number, data: Partial<CreateUserDTO>): Promise<User> => {
        const response = await apiClient.put<User>(`/usuarios/${id}`, data);
        return response.data;
    },

    updateCredential: async (id: number, type: 'correo' | 'ad', data: any) => {
        const response = await apiClient.put(`/usuarios/credenciales/${id}?type=${type}`, data);
        return response.data;
    },

    vincularCorreo: async (id: number, correoId: number) => {
        const response = await apiClient.post(`/usuarios/${id}/vincular-correo`, { correoId });
        return response.data;
    },

    activar: async (id: number, sistemas: string[], correosCorporativos?: any[], correosGmail?: any[], correosComunes?: string[]) => {
        const response = await apiClient.post(`/usuarios/${id}/activar`, {
            sistemas,
            correosCorporativos,
            correosGmail,
            correosComunes // Array de IDs como strings o numbers
        });
        return response.data;
    },

    delete: async (id: number, motivoBaja?: string): Promise<void> => {
        // Soft Delete: DELETE con body (motivo)
        await apiClient.delete(`/usuarios/${id}`, {
            data: { motivoBaja: motivoBaja || 'No especificado' }
        });
    },

    marcarEntregado: async (id: number): Promise<void> => {
        await apiClient.post(`/usuarios/${id}/entregado`);
    }
};
