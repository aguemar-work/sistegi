import React, { createContext, useContext, useState } from 'react';

interface TabsContextType {
    value: string;
    onValueChange: (value: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

export function Tabs({ defaultValue, value, onValueChange, children, className = '' }: any) {
    const [localValue, setLocalValue] = useState(defaultValue);
    const currentValue = value !== undefined ? value : localValue;
    const changeValue = onValueChange || setLocalValue;

    return (
        <TabsContext.Provider value={{ value: currentValue, onValueChange: changeValue }}>
            <div className={className}>{children}</div>
        </TabsContext.Provider>
    );
}

export function TabsList({ children, className = '' }: any) {
    return <div className={`inline-flex h-10 items-center justify-center rounded-md bg-gray-100 p-1 text-gray-500 ${className}`}>{children}</div>;
}

export function TabsTrigger({ value, children, className = '' }: any) {
    const context = useContext(TabsContext);
    if (!context) throw new Error("TabsTrigger must be used within Tabs");
    
    const isSelected = context.value === value;
    
    return (
        <button
            type="button"
            onClick={() => context.onValueChange(value)}
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 
            ${isSelected ? 'bg-white text-gray-950 shadow-sm' : 'hover:bg-gray-200/50 hover:text-gray-900'} ${className}`}
        >
            {children}
        </button>
    );
}

export function TabsContent({ value, children, className = '' }: any) {
    const context = useContext(TabsContext);
    if (!context) throw new Error("TabsContent must be used within Tabs");
    
    if (context.value !== value) return null;
    
    return <div className={`mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 ${className}`}>{children}</div>;
}