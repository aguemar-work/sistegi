import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/Button";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-4 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Algo salió mal</h1>
          <p className="text-gray-600 mb-6 max-w-md">
            Se ha producido un error inesperado en la aplicación.
            <br />
            <span className="text-xs text-gray-400 font-mono mt-2 block">
              {this.state.error?.message}
            </span>
          </p>
          <div className="flex gap-4">
            <Button onClick={() => window.location.reload()}>Recargar Página</Button>
            <Button variant="outline" onClick={() => window.location.href = '/'}>
              Volver al Inicio
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
