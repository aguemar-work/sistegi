import { Dialog } from '@headlessui/react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { User, Credencial } from '@/types'
import { useState } from 'react'
import { Eye, EyeOff, Copy, Check } from 'lucide-react'

interface ViewUserModalProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
}

export function ViewUserModal({ user, isOpen, onClose }: ViewUserModalProps) {
    const [showPassword, setShowPassword] = useState<Record<number, boolean>>({});
    const [copied, setCopied] = useState<Record<number, boolean>>({});

    const togglePassword = (id: number) => {
        setShowPassword(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const copyToClipboard = async (text: string, id: number) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(prev => ({ ...prev, [id]: true }));
            setTimeout(() => setCopied(prev => ({ ...prev, [id]: false })), 2000);
        } catch (err) {
            console.error('Failed to copy', err);
        }
    };

    if (!user) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Detalle de Empleado: ${user.nombres}`} maxWidth="max-w-3xl">
            <div className="space-y-6">
                {/* Datos Maestros */}
                <div className="bg-gray-50 p-4 rounded-lg grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-500">DNI</p>
                        <p className="font-medium text-gray-900">{user.dni}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Cargo</p>
                        <p className="font-medium text-gray-900">{user.cargo}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Empresa</p>
                        <p className="font-medium text-gray-900">{user.empresa?.razonSocial || '-'}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Area</p>
                        <p className="font-medium text-gray-900">{user.area}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Fecha Registro</p>
                        <p className="font-medium text-gray-900">
                            {new Date(user.creadoEn).toLocaleDateString()}
                        </p>
                    </div>
                    <div>
                        <p className="text-gray-500">Estado</p>
                        <span className={`inline-flex px-2 py-1 text-xs rounded-full font-semibold ${user.estado === 'ACTIVO' ? 'bg-green-100 text-green-800' :
                                user.estado === 'BAJA' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            {user.estado}
                        </span>
                    </div>
                </div>

                {/* Credenciales */}
                <div>
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Credenciales de Acceso</h4>
                    {(!user.credenciales || user.credenciales.length === 0) ? (
                        <p className="text-gray-500 italic">No hay credenciales generadas.</p>
                    ) : (
                        <div className="space-y-3">
                            {user.credenciales.map((cred) => (
                                <div key={cred.id} className="border rounded-md p-3 flex items-center justify-between bg-white shadow-sm">
                                    <div className="flex-1">
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                                            {cred.tipo.replace(/_/g, ' ')}
                                        </p>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-mono bg-gray-100 px-2 py-0.5 rounded text-blue-700">
                                                {cred.cuenta}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        {/* Password Field */}
                                        <div className="flex items-center bg-gray-100 rounded px-2 py-1">
                                            <span className="font-mono text-sm mr-2 w-24 text-center">
                                                {showPassword[cred.id] ? cred.password : '••••••••'}
                                            </span>
                                            <button onClick={() => togglePassword(cred.id)} className="text-gray-500 hover:text-gray-700">
                                                {showPassword[cred.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        </div>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            title="Copiar credencial"
                                            onClick={() => copyToClipboard(`Generador de Claves\nUsuario: ${cred.cuenta}\nPassword: ${cred.password}\nSistema: ${cred.tipo}`, cred.id)}
                                        >
                                            {copied[cred.id] ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Template de Bienvenida */}
                {user.credenciales && user.credenciales.length > 0 && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="text-sm font-bold text-blue-900">Mensaje de Bienvenida (WhatsApp)</h4>
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 text-blue-600 hover:text-blue-800"
                                onClick={() => {
                                    const generateMessage = () => {
                                        const lines = [];
                                        lines.push(`Hola ${user.nombres}, bienvenido al equipo. Aquí tienes tus credenciales de acceso:`);
                                        lines.push('');
                                        
                                        // Datos Personales
                                        lines.push('**Datos Personales**');
                                        lines.push(`DNI: ${user.dni}`);
                                        lines.push(`Celular: ${user.telefono || 'No registrado'}`);
                                        lines.push('');
                                        
                                        // Acceso a Red (AD)
                                        const adCred = user.credenciales?.find(c => c.tipo === 'ACTIVE_DIRECTORY');
                                        if (adCred) {
                                            lines.push('**Acceso a Red (AD)**');
                                            lines.push(`Usuario: ${adCred.cuenta}`);
                                            lines.push(`Clave: ${adCred.password}`);
                                            lines.push('');
                                        }
                                        
                                        // Correos y Accesos
                                        // Filtrar duplicados por cuenta si existen
                                        const seenEmails = new Set();
                                        const emailCreds = user.credenciales?.filter(c => {
                                            if (c.tipo === 'CORREO_CORPORATIVO' || c.tipo === 'GMAIL_PERSONAL') {
                                                if (seenEmails.has(c.cuenta)) return false;
                                                seenEmails.add(c.cuenta);
                                                return true;
                                            }
                                            return false;
                                        }) || [];
                                        
                                        if (emailCreds.length > 0) {
                                            lines.push('**Correos y Accesos**');
                                            emailCreds.forEach((cred, index) => {
                                                const tipoLabel = cred.tipo === 'CORREO_CORPORATIVO' ? 'Corporativo' : 'Gmail';
                                                const principalTag = cred.esPrimario ? ' (Principal)' : '';
                                                lines.push(`${index + 1}. ${tipoLabel}: ${cred.cuenta} | Clave: ${cred.password}${principalTag}`);
                                            });
                                            lines.push('');
                                        }
                                        
                                        // CRM
                                        const bitrixCred = user.credenciales?.find(c => c.tipo === 'BITRIX24');
                                        if (bitrixCred) {
                                            lines.push('**CRM**');
                                            lines.push(`Bitrix24: ${bitrixCred.cuenta} | Clave: ${bitrixCred.password}`);
                                            lines.push('');
                                        }
                                        
                                        lines.push('Por favor, cambia tus claves al ingresar.');
                                        lines.push('Soporte TI');
                                        
                                        return lines.join('\n');
                                    };

                                    const msg = generateMessage();
                                    navigator.clipboard.writeText(msg);
                                    alert('Mensaje copiado al portapapeles');
                                }}
                            >
                                <Copy className="w-3 h-3 mr-1" /> Copiar Todo
                            </Button>
                        </div>
                        <pre className="text-xs text-blue-800 whitespace-pre-wrap font-mono bg-white p-3 rounded border border-blue-200">
                            {(() => {
                                const adCred = user.credenciales?.find(c => c.tipo === 'ACTIVE_DIRECTORY');
                                const emailCreds = user.credenciales?.filter(c => c.tipo === 'CORREO_CORPORATIVO' || c.tipo === 'GMAIL_PERSONAL') || [];
                                // Deduplicate for display
                                const uniqueEmails = Array.from(new Map(emailCreds.map(item => [item.cuenta, item])).values());
                                const bitrixCred = user.credenciales?.find(c => c.tipo === 'BITRIX24');

                                return `Hola ${user.nombres}, bienvenido al equipo. Aquí tienes tus credenciales de acceso:

**Datos Personales**
DNI: ${user.dni}
Celular: ${user.telefono || 'No registrado'}

${adCred ? `**Acceso a Red (AD)**
Usuario: ${adCred.cuenta}
Clave: ${adCred.password}
` : ''}
${uniqueEmails.length > 0 ? `**Correos y Accesos**
${uniqueEmails.map((cred, i) => `${i + 1}. ${cred.tipo === 'CORREO_CORPORATIVO' ? 'Corporativo' : 'Gmail'}: ${cred.cuenta} | Clave: ${cred.password}${cred.esPrimario ? ' (Principal)' : ''}`).join('\n')}
` : ''}
${bitrixCred ? `**CRM**
Bitrix24: ${bitrixCred.cuenta} | Clave: ${bitrixCred.password}
` : ''}
Por favor, cambia tus claves al ingresar.
Soporte TI`;
                            })()}
                        </pre>
                    </div>
                )}

                <div className="flex justify-end pt-4">
                    <Button onClick={onClose}>Cerrar</Button>
                </div>
            </div>
        </Modal>
    )
}
