import { useState } from 'react';
import { usuarioApi } from '../services/api/usuarioApi';

const RegistroUsuario = () => {
    const [formData, setFormData] = useState({
        dni: '',
        nombres: '',
        apellidos: '',
        telefono: '',
        cargo: '',
        empresa: '',
        area: '',
        tieneCorreoCorporativo: true,
        tieneGmail: false,
        tieneBitrix24: true,
        tieneZerotier: false,
        usuarioBitrix: ''
    });

    const [status, setStatus] = useState({ type: '', message: '' });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: 'loading', message: 'Procesando registro...' });

        try {
            const resultado = await usuarioApi.registrar(formData);
            setStatus({ type: 'success', message: '¡Empleado registrado correctamente!' });
            console.log('Respuesta:', resultado);
            // Opcional: limpiar formulario
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: error.response?.data?.error || 'Error al registrar' });
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-lg mt-10">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Alta de Nuevo Empleado</h2>

            {status.message && (
                <div className={`p-4 mb-6 rounded-lg ${status.type === 'success' ? 'bg-green-100 text-green-700' : status.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                    {status.message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Datos Personales */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Datos Personales</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">DNI</label>
                            <input
                                type="text"
                                name="dni"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                                value={formData.dni}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nombres</label>
                                <input
                                    type="text"
                                    name="nombres"
                                    required
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                    value={formData.nombres}
                                    onChange={handleChange}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Apellidos</label>
                                <input
                                    type="text"
                                    name="apellidos"
                                    required
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                    value={formData.apellidos}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                            <input
                                type="text"
                                name="telefono"
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                value={formData.telefono}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Datos Laborales */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Datos Laborales</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Cargo</label>
                            <input
                                type="text"
                                name="cargo"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                value={formData.cargo}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Empresa</label>
                            <input
                                type="text"
                                name="empresa"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                value={formData.empresa}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Área / Departamento</label>
                            <input
                                type="text"
                                name="area"
                                required
                                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                value={formData.area}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                {/* Accesos y Sistemas */}
                <div className="pt-4">
                    <h3 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">Requerimiento de Accesos</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-3 p-3 border rounded-lg bg-gray-50">
                            <input
                                type="checkbox"
                                name="tieneCorreoCorporativo"
                                id="emailCorp"
                                checked={formData.tieneCorreoCorporativo}
                                onChange={handleChange}
                                className="h-4 w-4 text-indigo-600 rounded"
                            />
                            <label htmlFor="emailCorp" className="text-sm font-medium text-gray-900">Email Corporativo</label>
                        </div>

                        <div className="flex items-center space-x-3 p-3 border rounded-lg bg-gray-50">
                            <input
                                type="checkbox"
                                name="tieneGmail"
                                id="gmail"
                                checked={formData.tieneGmail}
                                onChange={handleChange}
                                className="h-4 w-4 text-indigo-600 rounded"
                            />
                            <label htmlFor="gmail" className="text-sm font-medium text-gray-900">Gmail Personal (Trabajo)</label>
                        </div>

                        <div className="flex items-center space-x-3 p-3 border rounded-lg bg-gray-50">
                            <input
                                type="checkbox"
                                name="tieneBitrix24"
                                id="bitrix"
                                checked={formData.tieneBitrix24}
                                onChange={handleChange}
                                className="h-4 w-4 text-indigo-600 rounded"
                            />
                            <label htmlFor="bitrix" className="text-sm font-medium text-gray-900">Bitrix24</label>
                        </div>

                        <div className="flex items-center space-x-3 p-3 border rounded-lg bg-gray-50">
                            <input
                                type="checkbox"
                                name="tieneZerotier"
                                id="vpn"
                                checked={formData.tieneZerotier}
                                onChange={handleChange}
                                className="h-4 w-4 text-indigo-600 rounded"
                            />
                            <label htmlFor="vpn" className="text-sm font-medium text-gray-900">VPN (ZeroTier)</label>
                        </div>
                    </div>
                </div>

                <div className="pt-6 flex justify-end">
                    <button
                        type="submit"
                        disabled={status.type === 'loading'}
                        className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50"
                    >
                        {status.type === 'loading' ? 'Registrando...' : 'Registrar Empleado'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RegistroUsuario;