import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface HeaderProps {
  activeView: 'home' | 'admin';
  onSwitchView: (view: 'home' | 'admin') => void;
  onBookClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onSwitchView,
  onBookClick,
}) => {
  return (
    <header className="sticky top-0 z-40 h-14 bg-[#050507]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onSwitchView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl sm:text-2xl font-extrabold tracking-wider text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#38BDF8] transition-colors"
        >
          AMERICAN PIE BARBER
        </button>

        {/* Zone 2: 4-5 concise single-line text nav links */}
        {activeView === 'home' ? (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#cortes"
              className="hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Cortes
            </a>
            <a
              href="#servicos"
              className="hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Serviços
            </a>
            <a
              href="#agendamento"
              className="hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Agendamento
            </a>
            <a
              href="#localizacao"
              className="hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Localização
            </a>
            <button
              type="button"
              onClick={() => onSwitchView('admin')}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#00A3FF]" />
              <span>Admin</span>
            </button>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => onSwitchView('home')}
              className="hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Voltar ao Site
            </button>
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {activeView === 'home' ? (
            <>
              <button
                type="button"
                onClick={() => onSwitchView('admin')}
                className="md:hidden min-h-[40px] px-2.5 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Painel Administrativo"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={onBookClick}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#00A3FF] text-slate-950 text-xs sm:text-sm font-bold tracking-wide hover:bg-[#38BDF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer neon-glow-btn"
              >
                Agendar
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchView('home')}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver Bio Site
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
