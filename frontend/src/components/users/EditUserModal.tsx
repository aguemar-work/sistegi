import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { useForm } from 'react-hook-form';
import { User, Credencial, Empresa, Correo } from '@/types';
import { userService } from '@/services/userService';
import { empresaService } from '@/services/empresaService';
import { correoService } from '@/services/correoService';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Pencil, Save, X, Plus } from 'lucide-react';

interface EditUserModalProps {
    user: User | null;
    isOpen: boolean;
    onClose: () => void;
    onUserUpdated: () => void;
}

export function EditUserModal({ user, isOpen, onClose, onUserUpdated }: EditUserModalProps) {
    const [empresas, setEmpresas] = useState<Empresa[]>([]);
    const [correosComunes, setCorreosComunes] = useState<Correo[]>([]);
    const [selectedCorreoComun, setSelectedCorreoComun] = useState<string>('');
    const [editingCred, setEditingCred] = useState<number | null>(null);
    
    // Formulario de Datos Maestros
    const { register, handleSubmit, reset, setValue } = useForm();

    useEffect(() => {
        if (isOpen) {
            loadData();
            if (user) {
                setValue('dni', user.dni);
                setValue('nombres', user.nombres);
                setValue('apellidos', user.apellidos);
                setValue('telefono', user.telefono);
                setValue('cargo', user.cargo);
                setValue('area', user.area);
                setValue('empresaId', user.empresaId);
            }
        }
    }, [isOpen, user]);

    const loadData = async () => {
        try {
            const [emp, com] = await Promise.all([
                empresaService.getAll(),
                correoService.getCommonEmails()
            ]);
            setEmpresas(emp);
            setCorreosComunes(com);
        } catch (error) {
            console.error(error);
        }
    };

    const onSubmitMaestros = async (data: any) => {
        if (!user) return;
        try {
            await userService.update(user.id, data);
            toast.success('Datos maestros actualizados');
            onUserUpdated();
        } catch (error) {
            toast.error('Error al actualizar datos');
        }
    };

    const handleUpdateCred = async (credId: number, type: string, data: any) => {
        try {
            // Mapear tipo de credencial a 'correo' o 'ad' para el backend
            const backendType = type === 'ACTIVE_DIRECTORY' ? 'ad' : 'correo';
            await userService.updateCredential(credId, backendType as 'correo' | 'ad', data);
            toast.success('Credencial actualizada');
            setEditingCred(null);
            onUserUpdated();
        } catch (error) {
            toast.error('Error al actualizar credencial');
        }
    };

    const handleVincularCorreo = async () => {
        if (!user || !selectedCorreoComun) return;
        try {
            await userService.vincularCorreo(user.id, Number(selectedCorreoComun));
            toast.success('Correo vinculado correctamente');
            setSelectedCorreoComun('');
            onUserUpdated();
        } catch (error) {
            toast.error('Error al vincular correo');
        }
    };

    if (!user) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Editar Usuario" maxWidth="max-w-4xl">
            <Tabs defaultValue="maestros" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="maestros">Datos Maestros</TabsTrigger>
                    <TabsTrigger value="credenciales">Credenciales</TabsTrigger>
                </TabsList>

                <TabsContent value="maestros">
                    <form onSubmit={handleSubmit(onSubmitMaestros)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>DNI (No editable)</Label>
                                <Input {...register('dni')} disabled className="bg-gray-100" />
                            </div>
                            <div>
                                <Label>Empresa</Label>
                                <Select {...register('empresaId')} disabled className="bg-gray-100">
                                    {empresas.map(e => (
                                        <option key={e.id} value={e.id}>{e.razonSocial}</option>
                                    ))}
                                </Select>
                            </div>
                            <div>
                                <Label>Nombres</Label>
                                <Input {...register('nombres')} />
                            </div>
                            <div>
                                <Label>Apellidos</Label>
                                <Input {...register('apellidos')} />
                            </div>
                            <div>
                                <Label>Teléfono</Label>
                                <Input {...register('telefono')} />
                            </div>
                            <div>
                                <Label>Cargo</Label>
                                <Input {...register('cargo')} />
                            </div>
                            <div>
                                <Label>Área</Label>
                                <Input {...register('area')} />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button type="submit">Guardar Cambios</Button>
                        </div>
                    </form>
                </TabsContent>

                <TabsContent value="credenciales">
                    <div className="space-y-6">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-medium mb-4">Credenciales Asignadas</h4>
                            <div className="space-y-3">
                                {user.credenciales?.map((cred) => (
                                    <CredentialRow 
                                        key={cred.id} 
                                        cred={cred} 
                                        isEditing={editingCred === cred.id}
                                        onEdit={() => setEditingCred(cred.id)}
                                        onCancel={() => setEditingCred(null)}
                                        onSave={(data) => handleUpdateCred(cred.id, cred.tipo, data)}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h4 className="font-medium mb-4 text-blue-900">Vincular Correo Común</h4>
                            <div className="flex gap-2">
                                <Select 
                                    value={selectedCorreoComun} 
                                    onChange={(e) => setSelectedCorreoComun(e.target.value)}
                                    className="flex-1"
                                >
                                    <option value="">Seleccione un correo...</option>
                                    {correosComunes
                                        .filter(c => !user.credenciales?.some((cred: any) => cred.tipo === 'CORREO_COMUN' && cred.cuenta === c.direccion))
                                        .map(c => (
                                        <option key={c.id} value={c.id}>{c.direccion} - {c.empresa?.razonSocial}</option>
                                    ))}
                                </Select>
                                <Button onClick={handleVincularCorreo} disabled={!selectedCorreoComun}>
                                    <Plus className="w-4 h-4 mr-2" /> Vincular
                                </Button>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </Modal>
    );
}

function CredentialRow({ cred, isEditing, onEdit, onCancel, onSave }: any) {
    const { register, handleSubmit } = useForm({
        defaultValues: {
            usuario: cred.cuenta, // Alias para AD
            direccion: cred.cuenta, // Alias para Correo
            password: cred.password
        }
    });

    const isCommon = cred.origen === 'COMUN';

    if (isEditing) {
        return (
            <form onSubmit={handleSubmit(onSave)} className="flex items-center gap-2 p-2 bg-white border rounded shadow-sm">
                <div className="w-24 font-bold text-xs">{cred.tipo}</div>
                <Input {...register(cred.tipo === 'ACTIVE_DIRECTORY' ? 'usuario' : 'direccion')} className="h-8 text-sm" placeholder="Usuario/Correo" />
                <Input {...register('password')} className="h-8 text-sm" placeholder="Contraseña" />
                <Button size="icon" variant="ghost" type="submit" className="h-8 w-8 text-green-600"><Save size={16} /></Button>
                <Button size="icon" variant="ghost" onClick={onCancel} className="h-8 w-8 text-red-600"><X size={16} /></Button>
            </form>
        );
    }

    return (
        <div className="flex items-center justify-between p-3 bg-white border rounded hover:bg-gray-50 transition-colors">
            <div>
                <span className="text-xs font-bold text-gray-500 uppercase mr-2">{cred.tipo.replace(/_/g, ' ')}</span>
                <span className="font-mono text-sm text-blue-700">{cred.cuenta}</span>
                {isCommon && <span className="ml-2 text-xs text-gray-400">({cred.detalle})</span>}
            </div>
            <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-gray-400">••••••••</span>
                {!isCommon ? (
                    <Button size="icon" variant="ghost" onClick={onEdit} className="h-8 w-8 text-gray-400 hover:text-blue-600">
                        <Pencil size={14} />
                    </Button>
                ) : (
                    <span className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-500">Solo Lectura</span>
                )}
            </div>
        </div>
    );
}
