import * as React from "react"
import { cn } from "@/lib/utils"

export interface CheckboxProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
    label: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
    ({ className, label, id, ...props }, ref) => {
        const generatedId = React.useId();
        const checkboxId = id || generatedId;

        return (
            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    id={checkboxId}
                    ref={ref}
                    className={cn(
                        "h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500",
                        className
                    )}
                    {...props}
                />
                <label
                    htmlFor={checkboxId}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-700"
                >
                    {label}
                </label>
            </div>
        )
    }
)
Checkbox.displayName = "Checkbox"

export { Checkbox }
