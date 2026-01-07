// src/services/api/usuarioApi.js
import apiClient from './client';

export const usuarioApi = {
    // Solo hace llamadas HTTP, NO contiene lógica de negocio
    registrar: async (datosUsuario) => {
        const response = await apiClient.post('/usuarios/registro', datosUsuario);
        return response.data;
    },

    obtenerPorId: async (id) => {
        const response = await apiClient.get(`/usuarios/${id}`);
        return response.data;
    },

    // Más endpoints...
};