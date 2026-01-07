import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Copy, CheckCircle, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface CredentialsSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: any; // Empleado + Credenciales
    onMarcarEntregado: (id: number) => void;
}

export function CredentialsSuccessModal({ isOpen, onClose, data, onMarcarEntregado }: CredentialsSuccessModalProps) {
    if (!data) return null;

    const generateWhatsAppText = () => {
        // Encontrar credenciales en data o data.credencialesGeneradas
        // El backend devuelve { ...empleado, credencialesGeneradas: [...] } si viene de create
        // O si viene de activar directo, hay que ver qué devuelve.
        // Asumimos estructura del UsersPage modificado.
        
        const credenciales = data.credencialesGeneradas || [];
        const usuarioAD = credenciales.find((c: any) => c.tipo === 'ACTIVE_DIRECTORY');

        const lines = [
            `👋 Hola *${data.nombres?.split(' ')[0]}*, bienvenido a *${data.empresa?.razonSocial || 'la empresa'}*!`,
            '',
            'Aquí tienes tus credenciales de acceso:',
            '',
            '🖥️ *Usuario de Red / PC:*',
            `Usuario: ${usuarioAD?.cuenta || 'Pendiente'}`,
            `Contraseña: ${data.dni}`, // Según requerimiento
            '',
        ];

        const correos = credenciales.filter((c: any) => c.tipo === 'CORREO_CORPORATIVO');
        if (correos.length > 0) {
            lines.push('📧 *Correo Corporativo:*');
            correos.forEach((c: any) => {
                lines.push(`- ${c.cuenta}`);
                lines.push(`  Clave: ${c.password}`);
            });
            lines.push('');
        }
        
        const gmail = credenciales.filter((c: any) => c.tipo === 'GMAIL_PERSONAL');
        if (gmail.length > 0) {
            lines.push('📧 *Gmail Personal:*');
            gmail.forEach((c: any) => {
                lines.push(`- ${c.cuenta}`);
                lines.push(`  Clave: ${c.password}`);
            });
            lines.push('');
        }

        const comunes = credenciales.filter((c: any) => c.tipo === 'CORREO_COMUN');
        if (comunes.length > 0) {
             lines.push('📬 *Correos Comunes Asignados:*');
             comunes.forEach((c: any) => {
                 lines.push(`- ${c.cuenta} ${c.descripcion ? `(${c.descripcion})` : ''}`);
             });
             lines.push('');
        }

        const otros = credenciales.filter((c: any) => !['ACTIVE_DIRECTORY', 'CORREO_CORPORATIVO', 'GMAIL_PERSONAL', 'CORREO_COMUN'].includes(c.tipo));
        if (otros.length > 0) {
            lines.push('📱 *Otros Accesos:*');
            otros.forEach((c: any) => {
                lines.push(`- ${c.tipo}: ${c.cuenta || 'Activado'}`);
            });
            lines.push('');
        }

        lines.push('Si tienes dudas, contáctanos. ¡Éxito en tu gestión! 🚀');
        return lines.join('\n');
    };

    const handleCopy = () => {
        const text = generateWhatsAppText();
        navigator.clipboard.writeText(text);
        toast.success('Texto copiado al portapapeles');
        onMarcarEntregado(data.id);
    };

    const handleWhatsApp = () => {
        const text = generateWhatsAppText();
        const phone = data.telefono?.replace(/\D/g, '');
        if (phone) {
            // Intentar abrir WhatsApp (si no tiene código de país, podría fallar, pero es lo mejor que tenemos)
            // Agregamos 51 por defecto si parece ser Perú y no lo tiene, o dejamos raw.
            // Asumiremos que si tiene 9 dígitos empieza con 9 es Perú.
            let fullPhone = phone;
            if (phone.length === 9 && phone.startsWith('9')) {
                fullPhone = `51${phone}`;
            }
            window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`, '_blank');
            onMarcarEntregado(data.id);
        } else {
            toast.error('El usuario no tiene teléfono registrado');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Credenciales Generadas 🚀">
            <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 p-4 rounded-md">
                    <h3 className="text-green-800 font-semibold flex items-center gap-2">
                        <CheckCircle size={20} />
                        Proceso Completado
                    </h3>
                    <p className="text-green-700 text-sm mt-1">
                        El usuario ha sido registrado y las credenciales han sido generadas.
                    </p>
                </div>

                <div className="bg-gray-100 p-4 rounded-md font-mono text-xs whitespace-pre-wrap max-h-60 overflow-y-auto border border-gray-300">
                    {generateWhatsAppText()}
                </div>

                <div className="flex justify-end gap-3">
                    <Button variant="secondary" onClick={onClose}>
                        Cerrar
                    </Button>
                    <Button onClick={handleWhatsApp} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white">
                        <MessageCircle size={16} />
                        Enviar WhatsApp
                    </Button>
                    <Button onClick={handleCopy} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                        <Copy size={16} />
                        Copiar y Marcar
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
