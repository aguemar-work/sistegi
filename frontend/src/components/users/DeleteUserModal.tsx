import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { AlertTriangle } from 'lucide-react';

interface DeleteUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (motivo: string) => Promise<void>;
    userName: string;
}

export function DeleteUserModal({ isOpen, onClose, onConfirm, userName }: DeleteUserModalProps) {
    const [motivoBase, setMotivoBase] = useState('Renuncia');
    const [observaciones, setObservaciones] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleConfirm = async () => {
        setIsSubmitting(true);
        try {
            // Combinar motivo base con observaciones si existen
            const motivoCompleto = observaciones
                ? `${motivoBase} - ${observaciones}`
                : motivoBase;

            await onConfirm(motivoCompleto);
            // Resetear formulario
            setMotivoBase('Renuncia');
            setObservaciones('');
            onClose();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            setMotivoBase('Renuncia');
            setObservaciones('');
            onClose();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Dar de Baja a Empleado" maxWidth="max-w-md">
            <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-amber-50 text-amber-900 rounded-lg border border-amber-200">
                    <AlertTriangle className="h-6 w-6 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <p className="text-sm font-semibold mb-1">
                            ¿Dar de baja a <span className="font-bold">{userName}</span>?
                        </p>
                        <p className="text-xs text-amber-800">
                            Esta acción marcará al empleado como INACTIVO y deshabilitará sus accesos.
                            Los datos se conservarán para auditoría.
                        </p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Motivo de Baja <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={motivoBase}
                        onChange={(e) => setMotivoBase(e.target.value)}
                        className="w-full rounded-md border border-gray-300 p-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:ring-opacity-20 transition-colors"
                        disabled={isSubmitting}
                    >
                        <option value="Renuncia">Renuncia Voluntaria</option>
                        <option value="Despido">Despido</option>
                        <option value="Término de Contrato">Término de Contrato</option>
                        <option value="Jubilación">Jubilación</option>
                        <option value="Otro">Otro</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Observaciones <span className="text-gray-400 text-xs">(Opcional)</span>
                    </label>
                    <textarea
                        value={observaciones}
                        onChange={(e) => setObservaciones(e.target.value)}
                        placeholder="Detalles adicionales sobre la baja..."
                        rows={3}
                        maxLength={200}
                        className="w-full rounded-md border border-gray-300 p-2.5 text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500 focus:ring-opacity-20 transition-colors resize-none"
                        disabled={isSubmitting}
                    />
                    <p className="text-xs text-gray-500 mt-1 text-right">
                        {observaciones.length}/200 caracteres
                    </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs text-blue-800">
                        <strong>Recordatorio:</strong> Después de confirmar, debes bloquear manualmente
                        las cuentas en Google Workspace / Active Directory.
                    </p>
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t">
                    <Button
                        variant="ghost"
                        onClick={handleClose}
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleConfirm}
                        disabled={isSubmitting}
                        className="bg-amber-600 hover:bg-amber-700 text-white min-w-[140px]"
                    >
                        {isSubmitting ? 'Procesando...' : 'Confirmar Baja'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
