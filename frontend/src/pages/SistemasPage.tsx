import { useState, useEffect, useMemo } from 'react';
import { Toaster, toast } from 'sonner';
import { Plus, Server, Mail, Building2, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CreateCompanyModal } from '@/components/sistemas/CreateCompanyModal';
import { CreateCommonEmailModal } from '@/components/sistemas/CreateCommonEmailModal';
import { empresaService } from '@/services/empresaService';
import { correoService } from '@/services/correoService';
import { Empresa, Correo } from '@/types';
import { ColumnDef } from '@tanstack/react-table';

export default function SistemasPage() {
    const [activeTab, setActiveTab] = useState<'empresas' | 'correos'>('empresas');
    
    // Empresas State
    const [empresas, setEmpresas] = useState<Empresa[]>([]);
    const [isCreateCompanyOpen, setIsCreateCompanyOpen] = useState(false);

    // Correos State
    const [correos, setCorreos] = useState<Correo[]>([]);
    const [isCreateEmailOpen, setIsCreateEmailOpen] = useState(false);

    const fetchEmpresas = async () => {
        try {
            const data = await empresaService.getAll();
            setEmpresas(data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchCorreos = async () => {
        try {
            const data = await correoService.getCommonEmails();
            setCorreos(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (activeTab === 'empresas') fetchEmpresas();
        else fetchCorreos();
    }, [activeTab]);

    const handleDeleteEmpresa = async (id: number) => {
        if (!confirm('¿Eliminar empresa? Esto podría afectar a usuarios vinculados.')) return;
        try {
            await empresaService.delete(id);
            toast.success('Empresa eliminada');
            fetchEmpresas();
        } catch (error) {
            toast.error('Error al eliminar');
        }
    };

    const companyColumns = useMemo<ColumnDef<Empresa>[]>(() => [
        {
            accessorKey: "razonSocial",
            header: "Razón Social",
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    {row.original.logo && <img src={row.original.logo} alt="" className="w-6 h-6 object-contain" />}
                    <span className="font-medium">{row.original.razonSocial}</span>
                </div>
            )
        },
        { accessorKey: "ruc", header: "RUC" },
        { accessorKey: "dominio", header: "Dominio" },
        {
            id: "actions",
            cell: ({ row }) => (
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => toast.info('Edición próximamente')} title="Editar">
                        <Building2 className="h-4 w-4 text-gray-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteEmpresa(row.original.id)} title="Eliminar">
                        <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                </div>
            )
        }
    ], []);

    const emailColumns = useMemo<ColumnDef<Correo>[]>(() => [
        { accessorKey: "direccion", header: "Dirección de Correo" },
        { 
            accessorKey: "empresa.razonSocial", 
            header: "Empresa",
            cell: ({ row }) => row.original.empresa?.razonSocial || '-'
        },
        {
            accessorKey: "accesos",
            header: "Usuarios con Acceso",
            cell: ({ row }) => {
                const count = row.original.accesos?.length || 0;
                return (
                    <Badge variant={count > 0 ? "success" : "secondary"}>
                        {count} usuarios
                    </Badge>
                )
            }
        },
        {
            id: "actions",
            cell: ({ row }) => (
                <Button variant="ghost" size="sm" onClick={() => toast.info('Edición próximamente')}>
                    Editar
                </Button>
            )
        }
    ], []);

    return (
        <DashboardLayout>
            <Toaster position="top-right" richColors />

            <div className="flex flex-col space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Sistemas y Recursos</h2>
                        <p className="text-gray-500">Gestión de empresas y cuentas globales.</p>
                    </div>
                    <Button onClick={() => activeTab === 'empresas' ? setIsCreateCompanyOpen(true) : setIsCreateEmailOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> 
                        {activeTab === 'empresas' ? 'Nueva Empresa' : 'Nuevo Correo Común'}
                    </Button>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        <button
                            onClick={() => setActiveTab('empresas')}
                            className={`${activeTab === 'empresas'
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                        >
                            <Building2 className="mr-2 h-4 w-4" />
                            Empresas
                        </button>
                        <button
                            onClick={() => setActiveTab('correos')}
                            className={`${activeTab === 'correos'
                                ? 'border-primary-500 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                        >
                            <Mail className="mr-2 h-4 w-4" />
                            Correos Comunes
                        </button>
                    </nav>
                </div>

                <div className="bg-white rounded-lg border shadow-sm p-1">
                    {activeTab === 'empresas' ? (
                        <DataTable columns={companyColumns} data={empresas} searchPlaceholder="Buscar empresa..." />
                    ) : (
                        <DataTable columns={emailColumns} data={correos} searchPlaceholder="Buscar correo..." />
                    )}
                </div>

                <CreateCompanyModal
                    isOpen={isCreateCompanyOpen}
                    onClose={() => setIsCreateCompanyOpen(false)}
                    onSuccess={fetchEmpresas}
                />

                <CreateCommonEmailModal
                    isOpen={isCreateEmailOpen}
                    onClose={() => setIsCreateEmailOpen(false)}
                    onSuccess={fetchCorreos}
                />
            </div>
        </DashboardLayout>
    );
}
