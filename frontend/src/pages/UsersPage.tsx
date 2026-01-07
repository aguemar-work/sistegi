import { useState, useEffect, useMemo } from 'react';
import { Toaster, toast } from 'sonner';
import { Plus, Eye, Trash2, ArrowUpDown, Pencil, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { UserFormModal } from '@/components/users/UserFormModal';
import { ViewUserModal } from '@/components/users/ViewUserModal';
import { EditUserModal } from '@/components/users/EditUserModal';
import { DeleteUserModal } from '@/components/users/DeleteUserModal';
import { userService } from '@/services/userService';
import { User, Credencial } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';
import { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/Badge';

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    // Continue Registration State
    const [pendingUser, setPendingUser] = useState<User | null>(null);

    // View Modal State
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isViewOpen, setIsViewOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);

    // Delete Modal State
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<{ id: number, name: string } | null>(null);

    const fetchUsers = async () => {
        try {
            const data = await userService.getAll();
            setUsers(data);
        } catch (error) {
            toast.error('Error al cargar usuarios');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (data: any, mode: 'SAVE' | 'ACTIVATE' | 'ATOMIC') => {
        try {
            if (mode === 'ATOMIC') {
                // Flujo Atómico (Nuevo Usuario Completo)
                const fullUser = await userService.createFull(data);
                toast.success('Empleado y credenciales creados exitosamente (Transacción Atómica).');
                await fetchUsers();
                return fullUser;
            }

            // Flujo Legacy / Continuar Registro (Usuario ya existe en BD)

            // Si es modo SAVE (Paso 1 legacy - ya no se usa para nuevos, pero por si acaso)
            if (mode === 'SAVE') {
                // ... (Código legacy omitido o mantenido si se requiere compatibilidad)
                // Para este caso, asumiremos que el modal nuevo ya no llama SAVE para nuevos users.
                // Pero si lo llamara:
                const newUser = await userService.create(data);
                toast.success('Paso 1: Empleado registrado.');
                await fetchUsers();
                return newUser;
            }

            // Modo ACTIVATE (Continuar Registro de usuario PENDIENTE)
            if (mode === 'ACTIVATE') {
                const sistemasSeleccionados: string[] = [];
                if ((data.correosCorporativos && data.correosCorporativos.length > 0) || data.tieneCorreoCorporativo) {
                    sistemasSeleccionados.push('CORREO_CORPORATIVO');
                }
                if ((data.correosGmail && data.correosGmail.length > 0) || data.tieneGmail) {
                    sistemasSeleccionados.push('GMAIL_PERSONAL');
                }
                if (data.tieneBitrix24) sistemasSeleccionados.push('BITRIX24');
                if (data.tieneZerotier) sistemasSeleccionados.push('ZEROTIER');

                // Necesitamos el ID. Si es "Continuar", viene en pendingUser.id o data.id
                // data viene del form, que podría no tener el ID si no lo inyectamos.
                // En UserFormModal, initialUser se setea.
                const userId = data.id || (pendingUser ? pendingUser.id : null);

                if (!userId) throw new Error("ID de usuario no encontrado para activación");

                const credenciales = await userService.activar(
                    userId,
                    sistemasSeleccionados,
                    data.correosCorporativos,
                    data.correosGmail,
                    data.correosComunes
                );
                toast.success('Credenciales generadas exitosamente.');
                await fetchUsers();
                return { ...data, credencialesGeneradas: credenciales };
            }
        } catch (error: any) {
            console.error(error);
            const errorMsg = error.response?.data?.error || 'Error desconocido';
            toast.error(`Error: ${errorMsg}`);
            throw error; // Re-lanzar para que el modal sepa que falló
        }
    };

    const handleViewUser = (user: User) => {
        setSelectedUser(user);
        setIsViewOpen(true);
    };

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setIsEditOpen(true);
    };

    const handleDeleteUser = (user: User) => {
        setUserToDelete({ id: user.id, name: `${user.nombres} ${user.apellidos}` });
        setIsDeleteOpen(true);
    };

    const handleConfirmDelete = async (motivo: string) => {
        if (!userToDelete) return;

        try {
            await userService.delete(userToDelete.id, motivo);
            const mensaje = `Empleado dado de baja. Cuentas de ${userToDelete.name} deshabilitadas. Por favor, proceda a bloquear el acceso en el Panel de Google/AD.`;
            toast.success(mensaje, { duration: 6000 });
            setIsDeleteOpen(false);
            setUserToDelete(null);
            fetchUsers();
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.error || 'Error al dar de baja');
        }
    };

    const handleContinueRegistration = (user: User) => {
        setPendingUser(user);
        setIsCreateOpen(true);
    };

    const columns = useMemo<ColumnDef<User>[]>(() => [
        {
            accessorKey: "creadoEn",
            header: "Fecha",
            cell: ({ row }) => {
                const date = new Date(row.original.creadoEn);
                return (
                    <div className="text-xs text-gray-500">
                        {date.toLocaleDateString()}
                    </div>
                )
            }
        },
        {
            accessorKey: "estado",
            header: "Estado",
            cell: ({ row }) => {
                const estado = row.original.estado;
                const variant = estado === 'ACTIVO' ? 'success' : estado === 'BAJA' ? 'destructive' : 'warning';
                return <Badge variant={variant}>{estado}</Badge>
            }
        },
        {
            accessorKey: "nombres",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                        className="-ml-4"
                    >
                        Nombre Completo
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                )
            },
            cell: ({ row }) => {
                return (
                    <div className="font-medium text-sm text-gray-900">
                        {row.original.nombres} {row.original.apellidos}
                    </div>
                )
            }
        },
        {
            accessorKey: "cargo",
            header: "Cargo",
            cell: ({ row }) => (
                <div className="text-sm text-gray-500">{row.original.cargo || '-'}</div>
            )
        },
        {
            accessorKey: "credenciales",
            header: "Cuentas",
            cell: ({ row }) => {
                const creds = row.original.credenciales || [];
                return (
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {creds.map((c: Credencial) => (
                            <Badge key={c.id} variant="secondary" className="text-[10px] px-1 py-0 border-gray-200">
                                {c.tipo === 'ACTIVE_DIRECTORY' ? 'AD' :
                                    c.tipo === 'CORREO_CORPORATIVO' ? 'CORP' :
                                        c.tipo === 'GMAIL_PERSONAL' ? 'GMAIL' : c.tipo}
                            </Badge>
                        ))}
                    </div>
                )
            }
        },
        {
            id: "acciones",
            cell: ({ row }) => {
                const user = row.original;
                return (
                    <div className="flex items-center gap-1">
                        {user.estado === 'PENDIENTE' && (
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-amber-500 hover:text-amber-700" 
                                onClick={() => handleContinueRegistration(user)} 
                                title="Continuar Registro"
                            >
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-blue-600" onClick={() => handleViewUser(user)} title="Ver Detalles">
                            <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-green-600" onClick={() => handleEditUser(user)} title="Editar">
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-red-600"
                            onClick={() => handleDeleteUser(user)}
                            title="Dar de Baja"
                            disabled={user.estado === 'BAJA'}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                )
            }
        }
    ], []);

    return (
        <DashboardLayout>
            <Toaster position="top-right" richColors />

            <div className="flex flex-col space-y-8">
                <div className="flex items-center justify-between space-y-2">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Usuarios</h2>
                        <p className="text-gray-500">Gestión de empleados y control de accesos.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button onClick={() => setIsCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" /> Nuevo Empleado
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-[400px] w-full rounded-xl" />
                    </div>
                ) : (
                    <DataTable columns={columns} data={users} searchPlaceholder="Buscar empleado..." />
                )}

                <UserFormModal
                    isOpen={isCreateOpen}
                    onClose={() => {
                        setIsCreateOpen(false);
                        setPendingUser(null);
                    }}
                    onSubmit={handleCreateUser}
                    initialUser={pendingUser}
                />

                <ViewUserModal
                    isOpen={isViewOpen}
                    onClose={() => setIsViewOpen(false)}
                    user={selectedUser}
                />

                <EditUserModal
                    user={selectedUser}
                    isOpen={isEditOpen}
                    onClose={() => setIsEditOpen(false)}
                    onUserUpdated={fetchUsers}
                />

                <DeleteUserModal
                    isOpen={isDeleteOpen}
                    onClose={() => {
                        setIsDeleteOpen(false);
                        setUserToDelete(null);
                    }}
                    onConfirm={handleConfirmDelete}
                    userName={userToDelete?.name || ''}
                />
            </div>
        </DashboardLayout>
    );
}
