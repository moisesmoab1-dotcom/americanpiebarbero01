import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Erro inesperado na aplicação.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyMsg = 'Ocorreu um erro ao carregar esta seção. Tente recarregar a página.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyMsg =
          'Permissão insuficiente no banco de dados. Se você é o administrador, faça login com sua conta autorizada.';
      }
      return (
        <div className="min-h-screen bg-[#050507] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#0D1119] border border-[#00A3FF]/30 p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-wide text-white">
              Algo saiu do esperado
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{friendlyMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#00A3FF] text-slate-950 font-semibold text-sm hover:bg-[#38BDF8] transition-colors cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
