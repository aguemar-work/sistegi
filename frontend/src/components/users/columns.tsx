import { ColumnDef } from "@tanstack/react-table"
import { User, Credencial } from "@/types"
import { Badge } from "@/components/ui/Badge"
import { ArrowUpDown } from "lucide-react"
import { Button } from "@/components/ui/Button"

export const columns: ColumnDef<User>[] = [
    {
        accessorKey: "dni",
        header: "DNI",
        cell: ({ row }) => <span className="font-medium font-mono text-gray-900">{row.getValue("dni")}</span>
    },
    {
        accessorKey: "nombres",
        id: "nombreCompleto",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="-ml-4"
                >
                    Empleado
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => {
            return (
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">{row.original.nombres} {row.original.apellidos}</span>
                    <span className="text-xs text-gray-500">{row.original.empresa} - {row.original.area}</span>
                </div>
            )
        },
    },
    {
        accessorKey: "cargo",
        header: "Cargo",
    },
    {
        accessorKey: "credenciales",
        header: "Cuentas",
        cell: ({ row }) => {
            const creds = row.original.credenciales || [];
            return (
                <div className="flex flex-wrap gap-1 max-w-[200px]">
                    {creds.map((c: Credencial) => (
                        <Badge key={c.id} variant="secondary" className="text-[10px]">
                            {c.tipo.replace('GMAIL_', '').replace('CORREO_', '')}
                        </Badge>
                    ))}
                </div>
            )
        }
    },
    {
        accessorKey: "estado",
        header: "Estado",
        cell: ({ row }) => {
            const estado = row.original.estado as string;
            const variant = estado === 'ACTIVO' ? 'success' : estado === 'BAJA' ? 'destructive' : 'warning';
            return (
                <Badge variant={variant}>
                    {estado}
                </Badge>
            )
        }
    },
    {
        id: "acciones",
        cell: ({ row }) => {
            const user = row.original
            // Placeholder actions
            return (
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" title="Ver credenciales">
                        <span className="sr-only">Ver</span>
                        {/* Eye Icon would go here, currently generic */}
                        👁️
                    </Button>
                    <Button variant="ghost" size="icon" title="Editar">
                        <span className="sr-only">Editar</span>
                        ✏️
                    </Button>
                    <Button variant="ghost" size="icon" title="Dar de baja">
                        <span className="sr-only">Baja</span>
                        🗑️
                    </Button>
                </div>
            )
        }
    }
]
