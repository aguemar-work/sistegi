import * as React from "react"
import { cn } from "@/lib/utils"

export interface SelectProps
    extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: { value: string; label: string }[];
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ className, label, error, options, id, ...props }, ref) => {
        const generatedId = React.useId();
        const selectId = id || generatedId;

        return (
            <div className="w-full space-y-1">
                {label && (
                    <label htmlFor={selectId} className="text-sm font-medium text-gray-700">
                        {label}
                    </label>
                )}
                <select
                    id={selectId}
                    className={cn(
                        "flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent data-[placeholder]:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50",
                        error && "border-error-500 focus:ring-error-500",
                        className
                    )}
                    ref={ref}
                    {...props}
                >
                    {options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                {error && <span className="text-xs text-error-500">{error}</span>}
            </div>
        )
    }
)
Select.displayName = "Select"

export { Select }
