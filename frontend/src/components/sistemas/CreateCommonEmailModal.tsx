import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CreateCommonEmailDTO, Empresa } from '@/types';
import { toast } from 'sonner';
import { correoService } from '@/services/correoService';
import { empresaService } from '@/services/empresaService';

const schema = z.object({
    empresaId: z.string().min(1, 'Seleccione una empresa'),
    usuario: z.string().min(2, 'Usuario requerido'),
    password: z.string().min(6, 'Mínimo 6 caracteres')
});

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreateCommonEmailModal({ isOpen, onClose, onSuccess }: Props) {
    const [empresas, setEmpresas] = useState<Empresa[]>([]);
    
    const { register, handleSubmit, formState: { errors }, watch, reset } = useForm({
        resolver: zodResolver(schema)
    });

    const empresaId = watch('empresaId');
    const selectedEmpresa = empresas.find(e => e.id.toString() === empresaId);

    useEffect(() => {
        if (isOpen) {
            empresaService.getAll().then(setEmpresas);
        }
    }, [isOpen]);

    const onSubmit = async (data: any) => {
        try {
            const fullEmail = `${data.usuario}@${selectedEmpresa?.dominio}`;
            await correoService.createCommonEmail({
                empresaId: parseInt(data.empresaId),
                direccion: fullEmail,
                password: data.password
            });
            toast.success('Correo común creado correctamente');
            reset();
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Error al crear correo');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Registrar Correo Común">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                    <select
                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        {...register('empresaId')}
                    >
                        <option value="">Seleccione una empresa</option>
                        {empresas.map(e => (
                            <option key={e.id} value={e.id}>{e.razonSocial}</option>
                        ))}
                    </select>
                    {errors.empresaId && <p className="text-xs text-red-500 mt-1">{errors.empresaId.message as string}</p>}
                </div>

                <div className="flex gap-2 items-end">
                    <div className="flex-1">
                        <Input
                            label="Usuario"
                            {...register('usuario')}
                            error={errors.usuario?.message as string}
                        />
                    </div>
                    <div className="pb-2 text-gray-500 font-medium">
                        @{selectedEmpresa?.dominio || 'dominio.com'}
                    </div>
                </div>

                <Input
                    label="Contraseña Inicial"
                    type="password"
                    {...register('password')}
                    error={errors.password?.message as string}
                />

                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
                    <Button type="submit">Guardar Correo</Button>
                </div>
            </form>
        </Modal>
    );
}
