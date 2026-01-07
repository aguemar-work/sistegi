import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userSchema, userSchemaStep1, UserFormValues } from './userSchema';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ChevronDown, ChevronUp, Plus, Trash2, ArrowRight, UserCheck, KeyRound, Star, RefreshCw } from 'lucide-react';
import { empresaService } from '@/services/empresaService';
import { userService } from '@/services/userService';
import { CredentialsSuccessModal } from './CredentialsSuccessModal';
import { ReactivationModal } from './ReactivationModal';
import { toast } from 'sonner';

interface UserFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: any, mode: 'SAVE' | 'ACTIVATE' | 'ATOMIC') => Promise<any>;
}

export function UserFormModal({ isOpen, onClose, onSubmit, initialUser }: UserFormModalProps & { initialUser?: any }) {
    const [step, setStep] = useState<1 | 2>(1);
    const [createdUser, setCreatedUser] = useState<any>(null);
    const [step1Data, setStep1Data] = useState<any>(null); // Datos del Paso 1
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showReactivationModal, setShowReactivationModal] = useState(false);
    const [empleadoInactivo, setEmpleadoInactivo] = useState<any>(null);
    const [correosComunesAnteriores, setCorreosComunesAnteriores] = useState<any[]>([]);
    
    // Validación Temprana
    const [disableNextButton, setDisableNextButton] = useState(false);
    const [disableNextReason, setDisableNextReason] = useState('');

    const [empresas, setEmpresas] = useState<{ id: number; razonSocial: string; dominio: string }[]>([]);
    const [commonEmails, setCommonEmails] = useState<{ id: number; direccion: string; descripcion: string }[]>([]);
    const [sugerenciaCorp, setSugerenciaCorp] = useState<string>('');
    const [sugerenciaInfo, setSugerenciaInfo] = useState<{ isModified: boolean, original: string } | null>(null);
    
    const {
        register,
        handleSubmit,
        reset,
        watch,
        control,
        setValue,
        trigger,
        formState: { errors, isSubmitting },
    } = useForm<UserFormValues>({
        resolver: zodResolver(step === 1 ? userSchemaStep1 : userSchema), // Ajuste dinámico (aunque hook form no lo recomienda cambiar al vuelo, lo manejamos con validación manual en submit)
        defaultValues: {
            tieneBitrix24: true,
            tieneZerotier: false,
            emails: [], // Inicialmente vacío, se llena al pasar al paso 2
            correosComunes: []
        },
        mode: 'onChange',
    });

    const { fields, append, remove, move } = useFieldArray({
        control,
        name: "emails"
    });

    useEffect(() => {
        if (isOpen) {
            reset();
            setShowSuccessModal(false);
            setShowReactivationModal(false);
            setEmpleadoInactivo(null);
            setCorreosComunesAnteriores([]);
            empresaService.list().then(setEmpresas).catch(console.error);

            if (initialUser) {
                // Modo "Continuar Registro"
                setCreatedUser(initialUser);
                setStep(2);
                setStep1Data(initialUser); // Para tener datos base
                // Autocompletar form con datos de usuario existente si es necesario
                setValue('nombres', initialUser.nombres);
                setValue('apellidos', initialUser.apellidos);
                setValue('dni', initialUser.dni);
                setValue('empresaId', initialUser.empresaId);
            } else {
                setStep(1);
                setCreatedUser(null);
                setStep1Data(null);
            }
        }
    }, [isOpen, reset, initialUser]);

    // Interceptor de DNI - Verificar cuando se ingresa un DNI
    useEffect(() => {
        const verificarDNI = async () => {
            const dniValue = watch('dni');
            if (dniValue && dniValue.length >= 8) {
                try {
                    const resultado = await userService.verificarDNI(dniValue);
                    if (resultado.existe) {
                        if (resultado.activo) {
                             setDisableNextButton(true);
                             setDisableNextReason('El DNI ya está registrado y activo.');
                        } else if (resultado.puedeReactivar) {
                             // Mostrar modal de reactivación pero bloquear "Siguiente"
                            setEmpleadoInactivo(resultado.empleado);
                            setCorreosComunesAnteriores(resultado.correosComunesAnteriores || []);
                            setShowReactivationModal(true);
                            setDisableNextButton(true);
                            setDisableNextReason('El usuario existe (Inactivo). Use la opción de Reactivación.');
                        }
                    } else {
                        setDisableNextButton(false);
                        setDisableNextReason('');
                    }
                } catch (error) {
                    // Error silencioso
                    console.error('Error al verificar DNI:', error);
                    setDisableNextButton(false);
                }
            } else {
                setDisableNextButton(false);
                setDisableNextReason('');
            }
        };

        const timer = setTimeout(verificarDNI, 1000); // Debounce de 1 segundo
        return () => clearTimeout(timer);
    }, [watch('dni')]);

    const nombres = watch('nombres');
    const apellidos = watch('apellidos');
    const empresaId = watch('empresaId');
    const dni = watch('dni');

    // Lógica A: Sugerencia Dinámica por Dominio
    useEffect(() => {
        const fetchSugerencia = async () => {
            if (empresaId && nombres && apellidos) {
                try {
                    const id = parseInt(empresaId.toString());
                    if (isNaN(id)) return;
                    
                    const { sugerencia, isModified, original } = await empresaService.sugerenciaEmail(id, nombres, apellidos);
                    setSugerenciaCorp(sugerencia);
                    setSugerenciaInfo({ isModified, original });
                } catch (e) {
                    setSugerenciaCorp('');
                }
            } else {
                setSugerenciaCorp('');
            }
        };
        const timer = setTimeout(fetchSugerencia, 500);
        return () => clearTimeout(timer);
    }, [empresaId, nombres, apellidos]);

    useEffect(() => {
        if (empresaId) {
             empresaService.listCommonEmails(Number(empresaId)).then(setCommonEmails).catch(console.error);
        } else {
            setCommonEmails([]);
        }
    }, [empresaId]);

    // Actualizar resolver cuando cambia el step
    useEffect(() => {
        if (step === 2) {
            // Cambiar a schema completo cuando pasamos al paso 2
            // Nota: react-hook-form no permite cambiar resolver dinámicamente
            // Por eso validamos manualmente en handleStep2Submit
        }
    }, [step]);

    // Inicializar Emails al entrar al Paso 2
    useEffect(() => {
        if (step === 2 && fields.length === 0 && sugerenciaCorp) {
            append({
                type: 'CORREO_CORPORATIVO',
                address: sugerenciaCorp,
                password: '' // Se generará en backend si está vacío
            });
        }
    }, [step, sugerenciaCorp]); // Removed fields.length dep to avoid loop, check inside

    const handleConfirmReactivation = async () => {
        if (!empleadoInactivo) return;

        try {
            // Autocompletar datos del formulario
            setValue('nombres', empleadoInactivo.nombres);
            setValue('apellidos', empleadoInactivo.apellidos);
            if (empleadoInactivo.telefono) {
                setValue('telefono', empleadoInactivo.telefono);
            }
            setValue('cargo', empleadoInactivo.cargo);
            setValue('area', empleadoInactivo.area);
            setValue('empresaId', empleadoInactivo.empresaId);

            // Reactivar empleado
            const resultado = await userService.reactivar(empleadoInactivo.id, {
                nombres: empleadoInactivo.nombres,
                apellidos: empleadoInactivo.apellidos,
                telefono: empleadoInactivo.telefono,
                cargo: empleadoInactivo.cargo,
                area: empleadoInactivo.area,
                empresaId: empleadoInactivo.empresaId
            });

            if (resultado.mensajeUsername) {
                toast.info(resultado.mensajeUsername);
            }

            // Pre-seleccionar correos comunes anteriores si existen
            if (correosComunesAnteriores.length > 0) {
                const idsComunes = correosComunesAnteriores.map(c => c.id.toString());
                setValue('correosComunes', idsComunes);
                toast.info(`${correosComunesAnteriores.length} correos comunes anteriores detectados. Revíselos en el paso 2.`);
            }

            setCreatedUser(resultado.empleado);
            setShowReactivationModal(false);
            setStep(2);
            toast.success('Empleado reactivado correctamente');
        } catch (error: any) {
            console.error('Error al reactivar:', error);
            toast.error(error.response?.data?.error || 'Error al reactivar empleado');
        }
    };

    const handleStep1Submit = handleSubmit(
        async (data) => {
            try {
                // Guardar datos en estado temporal y avanzar
                setStep1Data(data);
                setStep(2);
                
                // Inicializar datos sugeridos para el paso 2
                // (Ya se maneja en useEffect con sugerenciaCorp)
            } catch (error) {
                console.error('Error en paso 1:', error);
            }
        },
        (errors) => {
            // Mostrar errores de validación
            console.log('Errores de validación paso 1:', errors);
            toast.error('Por favor complete todos los campos requeridos');
        }
    );

    const handleStep2Submit = async () => {
        // Validar manualmente el paso 2 ya que el resolver usa schemaStep1
        const dataStep2 = watch();
        // Combinar datos para validación completa (solo para checkear esquema)
        const combinedDataForValidation = { ...step1Data, ...dataStep2 };
        
        const result = userSchema.safeParse(combinedDataForValidation);
        
        if (!result.success) {
            // Mostrar errores de validación
            const firstError = result.error.errors[0];
            toast.error(firstError.message || 'Por favor complete todos los campos requeridos');
            return;
        }

        try {
            // Activar y Generar Credenciales (Atomic o Activate)
            // Combinar todo y enviar
            const fullData = { ...step1Data, ...dataStep2 }; 

            let mode: 'ATOMIC' | 'ACTIVATE' = 'ATOMIC';
            
            if (initialUser) {
                 mode = 'ACTIVATE';
                 fullData.id = initialUser.id; // Asegurar que el ID va para la activación
            }
            
            const response = await onSubmit(fullData, mode);
            if (response) {
                setCreatedUser(response); 
                setShowSuccessModal(true);
            }
        } catch (error) {
            console.error('Error en paso 2:', error);
            // toast.error('Error al guardar usuario'); // Ya lo maneja el padre si quiere
        }
    };

    const handleSuccessClose = () => {
        setShowSuccessModal(false);
        onClose(); 
    };

    const handleMarcarEntregado = async (id: number) => {
        try {
            await userService.marcarEntregado(id);
        } catch (e) {
            console.error(e);
            toast.error('Error al marcar como entregado');
        }
    };

    if (showSuccessModal) {
        return (
            <CredentialsSuccessModal 
                isOpen={showSuccessModal} 
                onClose={handleSuccessClose} 
                data={createdUser}
                onMarcarEntregado={handleMarcarEntregado}
            />
        );
    }

    if (showReactivationModal && empleadoInactivo) {
        return (
            <ReactivationModal
                isOpen={showReactivationModal}
                onClose={() => setShowReactivationModal(false)}
                onConfirm={handleConfirmReactivation}
                empleado={empleadoInactivo}
                correosComunesAnteriores={correosComunesAnteriores}
            />
        );
    }

    const watchedEmails = watch('emails');
    const primaryEmail = watchedEmails && watchedEmails.length > 0 ? watchedEmails[0].address : 'Pendiente';
    const hasBitrix = watch('tieneBitrix24');

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={step === 1 ? "Paso 1: Datos del Empleado" : "Paso 2: Asignación de Credenciales"} maxWidth={step === 2 ? 'max-w-4xl' : 'max-w-2xl'}>
            {/* Stepper Visual */}
            <div className="flex items-center justify-center mb-6">
                <div className={`flex items-center gap-2 ${step === 1 ? 'text-blue-600 font-bold' : 'text-gray-400'}`}>
                    <div className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center">1</div>
                    <span>Datos</span>
                </div>
                <div className="w-12 h-0.5 bg-gray-300 mx-2"></div>
                <div className={`flex items-center gap-2 ${step === 2 ? 'text-blue-600 font-bold' : 'text-gray-400'}`}>
                    <div className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center">2</div>
                    <span>Credenciales</span>
                </div>
            </div>

            <form className="space-y-4">
                {step === 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input label="DNI" {...register('dni')} error={errors.dni?.message} />
                        <Input label="Nombres" {...register('nombres')} error={errors.nombres?.message} />
                        <Input label="Apellidos" {...register('apellidos')} error={errors.apellidos?.message} />
                        <Input label="Teléfono (WhatsApp)" {...register('telefono')} error={errors.telefono?.message} placeholder="+51999888777" />
                        
                        <div className="md:col-span-2">
                             <label className="block text-sm font-medium mb-1">Empresa</label>
                             <select 
                                 {...register('empresaId', { valueAsNumber: true })}
                                 className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                             >
                                 <option value="">Seleccione empresa...</option>
                                 {empresas.map(e => (
                                     <option key={e.id} value={e.id}>{e.razonSocial}</option>
                                 ))}
                             </select>
                             {errors.empresaId && <span className="text-red-500 text-xs">{errors.empresaId.message}</span>}
                        </div>

                        <Input label="Cargo" {...register('cargo')} error={errors.cargo?.message} />
                        <Input label="Área" {...register('area')} error={errors.area?.message} />
                    </div>
                )}

                {step === 2 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-6">
                            {/* Columna Izquierda: Credenciales Principales */}
                            
                            {/* Info Usuario Base */}
                            <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                                <h4 className="font-semibold text-blue-800 text-sm mb-2 flex items-center gap-2">
                                    <UserCheck size={16}/> Usuario Base (AD)
                                </h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500 block">Usuario sugerido:</span>
                                        <span className="font-mono font-bold">{nombres?.charAt(0).toLowerCase()}{apellidos?.split(' ')[0].toLowerCase()}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 block">Contraseña inicial:</span>
                                        <span className="font-mono font-bold">{dni}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Gestión de Correos (Stack) */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between border-b pb-1">
                                    <h4 className="font-semibold text-gray-700">Cuentas Individuales</h4>
                                    <Button 
                                        type="button" 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => append({ type: 'CORREO_CORPORATIVO', address: '', password: '' })}
                                        className="text-blue-600 h-6"
                                    >
                                        <Plus size={14} className="mr-1" /> Agregar
                                    </Button>
                                </div>
                                
                                <div className="space-y-2">
                                    {fields.map((field, index) => (
                                        <div key={field.id} className={`p-3 rounded-md border ${index === 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200'} relative group transition-all`}>
                                            <div className="flex gap-2 items-start">
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex gap-2">
                                                        <select 
                                                            {...register(`emails.${index}.type`)}
                                                            className="text-xs p-1 border rounded bg-white w-28"
                                                        >
                                                            <option value="CORREO_CORPORATIVO">Corporativo</option>
                                                            <option value="GMAIL_PERSONAL">Gmail</option>
                                                        </select>
                                                        <Input 
                                                            {...register(`emails.${index}.address`)} 
                                                            placeholder="usuario@dominio.com" 
                                                            className="h-8 text-sm"
                                                        />
                                                    </div>
                                                    {/* Password opcional */}
                                                    {/* <Input {...register(`emails.${index}.password`)} placeholder="Contraseña (opcional)" className="h-8 text-sm" /> */}
                                                </div>
                                                <Button 
                                                    type="button" 
                                                    variant="ghost" 
                                                    onClick={() => remove(index)}
                                                    className="text-gray-400 hover:text-red-500 p-1 h-8 w-8"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                            {index === 0 && (
                                                <div className="absolute -top-2 -right-2 bg-yellow-100 text-yellow-800 text-[10px] px-2 py-0.5 rounded-full border border-yellow-300 flex items-center shadow-sm">
                                                    <Star size={10} className="mr-1 fill-current" /> PRINCIPAL
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {fields.length === 0 && (
                                        <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-md text-gray-400 text-sm">
                                            No hay correos asignados. Debe agregar al menos uno.
                                        </div>
                                    )}
                                    {errors.emails && <p className="text-red-500 text-xs">{errors.emails.message}</p>}
                                    {errors.emails?.root && <p className="text-red-500 text-xs">{errors.emails.root.message}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Columna Derecha: Otros Accesos */}
                            
                            {/* Bitrix24 Trigger */}
                            <div className={`p-4 rounded-md border transition-colors ${hasBitrix ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                                <label className="flex items-center gap-2 font-medium cursor-pointer mb-2">
                                    <Checkbox 
                                        checked={watch('tieneBitrix24')} 
                                        onCheckedChange={(c) => setValue('tieneBitrix24', c as boolean)}
                                    />
                                    Acceso a Bitrix24 (CRM)
                                </label>
                                {hasBitrix && (
                                    <div className="pl-6 text-sm space-y-2 animate-in fade-in slide-in-from-top-2">
                                        <div className="flex items-center gap-2 text-blue-700 bg-blue-100 p-2 rounded text-xs">
                                            <RefreshCw size={14} className="animate-spin-slow" />
                                            <span>Sincronizado con cuenta Principal:</span>
                                        </div>
                                        <div className="font-mono text-gray-700 bg-white border p-2 rounded">
                                            {primaryEmail || <span className="text-red-400 italic">Defina un correo principal</span>}
                                        </div>
                                    </div>
                                )}
                            </div>

                             {/* Correos Comunes */}
                             <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium">
                                    Correos Comunes / De Área
                                </label>
                                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto border p-2 rounded bg-gray-50">
                                    {commonEmails.map(email => (
                                        <label key={email.id} className="flex items-start gap-2 text-sm cursor-pointer hover:bg-gray-100 p-1 rounded transition-colors">
                                            <input 
                                                type="checkbox" 
                                                value={email.id.toString()}
                                                {...register('correosComunes')}
                                                className="mt-1"
                                            />
                                            <div>
                                                <span className="font-medium block text-gray-800">{email.direccion}</span>
                                                {email.descripcion && <span className="text-xs text-gray-500">{email.descripcion}</span>}
                                            </div>
                                        </label>
                                    ))}
                                    {commonEmails.length === 0 && <span className="text-xs text-gray-400 italic">No hay correos comunes registrados.</span>}
                                </div>
                            </div>

                            {/* Otros */}
                            <div className="p-4 rounded-md border bg-gray-50 border-gray-200">
                                <label className="flex items-center gap-2 text-sm">
                                    <Checkbox 
                                        checked={watch('tieneZerotier')} 
                                        onCheckedChange={(c) => setValue('tieneZerotier', c as boolean)}
                                    />
                                    Zerotier VPN
                                </label>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                    <Button variant="secondary" onClick={onClose} type="button">
                        Cancelar
                    </Button>
                    
                    {step === 1 ? (
                        <div className="flex flex-col items-end">
                            <Button 
                                type="button" 
                                onClick={handleStep1Submit} 
                                disabled={isSubmitting || disableNextButton}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                                Siguiente <ArrowRight size={16} className="ml-2" />
                            </Button>
                            {disableNextButton && disableNextReason && (
                                <span className="text-xs text-red-500 mt-1">{disableNextReason}</span>
                            )}
                        </div>
                    ) : (
                        <Button 
                            type="button" 
                            onClick={handleStep2Submit} 
                            disabled={isSubmitting}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            <KeyRound size={16} className="mr-2" /> Generar Credenciales
                        </Button>
                    )}
                </div>
            </form>
        </Modal>
    );
}