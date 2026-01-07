import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { AlertCircle, UserCheck, Mail, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface ReactivationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    empleado: {
        nombres: string;
        apellidos: string;
        telefono?: string;
        cargo: string;
        area: string;
        empresa: string;
        fechaBaja?: string;
        motivoBaja?: string;
    };
    correosComunesAnteriores: Array<{
        id: number;
        direccion: string;
        descripcion?: string;
        empresa: string;
    }>;
}

export function ReactivationModal({
    isOpen,
    onClose,
    onConfirm,
    empleado,
    correosComunesAnteriores
}: ReactivationModalProps) {
    const fechaBajaFormateada = empleado.fechaBaja 
        ? format(new Date(empleado.fechaBaja), "dd/MM/yyyy")
        : null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Reactivación de Empleado" maxWidth="max-w-2xl">
            <div className="space-y-6">
                {/* Alerta */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                    <AlertCircle className="text-yellow-600 mt-0.5" size={20} />
                    <div>
                        <h3 className="font-semibold text-yellow-900">Empleado detectado en histórico</h3>
                        {fechaBajaFormateada && (
                            <p className="text-sm text-yellow-700 mt-1">
                                Cese: {fechaBajaFormateada}
                            </p>
                        )}
                        {empleado.motivoBaja && (
                            <p className="text-sm text-yellow-700">
                                Motivo: {empleado.motivoBaja}
                            </p>
                        )}
                    </div>
                </div>

                {/* Información del empleado */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                        <UserCheck size={18} />
                        Datos guardados anteriormente
                    </h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <span className="text-blue-700 font-medium">Nombre:</span>
                            <p className="text-blue-900">{empleado.nombres} {empleado.apellidos}</p>
                        </div>
                        {empleado.telefono && (
                            <div>
                                <span className="text-blue-700 font-medium">Teléfono:</span>
                                <p className="text-blue-900">{empleado.telefono}</p>
                            </div>
                        )}
                        <div>
                            <span className="text-blue-700 font-medium">Cargo:</span>
                            <p className="text-blue-900">{empleado.cargo}</p>
                        </div>
                        <div>
                            <span className="text-blue-700 font-medium">Área:</span>
                            <p className="text-blue-900">{empleado.area}</p>
                        </div>
                        <div className="col-span-2">
                            <span className="text-blue-700 font-medium">Empresa:</span>
                            <p className="text-blue-900">{empleado.empresa}</p>
                        </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-3 italic">
                        Estos datos se autocompletarán. Puede modificarlos si han cambiado.
                    </p>
                </div>

                {/* Correos comunes anteriores */}
                {correosComunesAnteriores.length > 0 && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <Mail size={18} />
                            Correos Comunes Anteriores
                        </h4>
                        <p className="text-sm text-gray-600 mb-3">
                            El empleado tenía acceso a estos correos comunes. Puede reasignarlos en el paso 2.
                        </p>
                        <div className="space-y-2">
                            {correosComunesAnteriores.map((correo) => (
                                <div key={correo.id} className="bg-white border border-gray-200 rounded p-2 text-sm">
                                    <span className="font-medium text-gray-900">{correo.direccion}</span>
                                    {correo.descripcion && (
                                        <p className="text-xs text-gray-500 mt-1">{correo.descripcion}</p>
                                    )}
                                    <p className="text-xs text-gray-400">{correo.empresa}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Nota importante */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-800">
                        <strong>Importante:</strong> Al reactivar, se generarán <strong>nuevas contraseñas</strong> por seguridad. 
                        Las contraseñas anteriores no deben ser reutilizadas.
                    </p>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="secondary" onClick={onClose} type="button">
                        Cancelar
                    </Button>
                    <Button onClick={onConfirm} className="bg-green-600 hover:bg-green-700 text-white">
                        Sí, Reactivar Empleado
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
