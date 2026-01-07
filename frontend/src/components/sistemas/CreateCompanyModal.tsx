import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CreateCompanyDTO } from '@/types';
import { toast } from 'sonner';
import { empresaService } from '@/services/empresaService';

const schema = z.object({
    ruc: z.string().length(11, 'El RUC debe tener 11 dígitos'),
    razonSocial: z.string().min(3, 'Mínimo 3 caracteres'),
    dominio: z.string().min(4, 'Dominio inválido (ej: empresa.com)'),
    logo: z.string().optional()
});

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function CreateCompanyModal({ isOpen, onClose, onSuccess }: Props) {
    const { register, handleSubmit, formState: { errors }, reset } = useForm<CreateCompanyDTO>({
        resolver: zodResolver(schema)
    });

    const onSubmit = async (data: CreateCompanyDTO) => {
        try {
            await empresaService.create(data);
            toast.success('Empresa creada correctamente');
            reset();
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Error al crear empresa');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Registrar Nueva Empresa">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                    label="RUC"
                    {...register('ruc')}
                    error={errors.ruc?.message}
                    maxLength={11}
                />
                <Input
                    label="Razón Social"
                    {...register('razonSocial')}
                    error={errors.razonSocial?.message}
                />
                <Input
                    label="Dominio (sin @)"
                    placeholder="ej: nufago.com"
                    {...register('dominio')}
                    error={errors.dominio?.message}
                />
                <Input
                    label="URL del Logo (Opcional)"
                    {...register('logo')}
                    error={errors.logo?.message}
                />
                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
                    <Button type="submit">Guardar Empresa</Button>
                </div>
            </form>
        </Modal>
    );
}
