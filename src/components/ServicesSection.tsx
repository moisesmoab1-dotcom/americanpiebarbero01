import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  calculateServicesTotal,
  DEFAULT_SERVICES,
  formatCurrencyBRL,
} from '../lib/bookingService';
import type { BarbershopSettings, ServiceName } from '../types';
import { getServiceIcon3D } from './Icons3D';

interface ServicesSectionProps {
  settings: BarbershopSettings;
  selectedServices: ServiceName[];
  onToggleService: (service: ServiceName) => void;
  wantsFirstCutPromo: boolean;
  onProceedToBooking: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  settings,
  selectedServices,
  onToggleService,
  wantsFirstCutPromo,
  onProceedToBooking,
}) => {
  const { total, promoApplied } = calculateServicesTotal(
    selectedServices,
    settings,
    wantsFirstCutPromo
  );

  return (
    <section id="servicos" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#07090E] border-b border-white/10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[#00A3FF] mb-1">
              Menu de Serviços
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Serviços & Valores
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Selecione um ou mais serviços abaixo. O valor total é calculado automaticamente antes da
            confirmação.
          </p>
        </div>

        {/* 6 Service Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEFAULT_SERVICES.map((service) => {
            const isSelected = selectedServices.includes(service.id);
            const currentPrice = settings.servicePrices[service.id] ?? service.price;

            return (
              <div
                key={service.id}
                className={`rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 border ${
                  isSelected
                    ? 'bg-[#0C1628] border-[#00A3FF] neon-border-blue'
                    : 'bg-[#0B0E16] border-white/10 hover:border-[#00A3FF]/45'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-16 h-16 rounded-2xl bg-[#05070C] border border-white/10 flex items-center justify-center shrink-0">
                      {getServiceIcon3D(service.id, 'w-12 h-12')}
                    </div>
                    <div className="text-right">
                      {service.pricePrefix && (
                        <span className="block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                          {service.pricePrefix}
                        </span>
                      )}
                      <span className="font-mono-num text-2xl font-bold text-[#38BDF8]">
                        {formatCurrencyBRL(currentPrice)}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-extrabold text-white tracking-wide">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onToggleService(service.id)}
                    className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-sm tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-[#00A3FF] text-slate-950 neon-glow-btn'
                        : 'bg-white/5 text-white border border-white/15 hover:border-[#00A3FF]/60 hover:bg-[#00A3FF]/10'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>SERVIÇO SELECIONADO</span>
                      </>
                    ) : (
                      <span>SELECIONAR SERVIÇO</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Selection Summary Strip */}
        {selectedServices.length > 0 && (
          <div className="mt-8 rounded-2xl bg-[#0C1424] border border-[#00A3FF]/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 neon-border-blue">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                Resumo da Seleção ({selectedServices.length}{' '}
                {selectedServices.length === 1 ? 'serviço' : 'serviços'})
              </p>
              <p className="mt-1 text-base font-semibold text-white">
                {selectedServices.join(' · ')}
              </p>
              {promoApplied && (
                <p className="mt-1 text-xs text-emerald-400">
                  Prévia com desconto de 1º corte aplicada (sujeita à validação do telefone na Etapa 4).
                </p>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5">
              <div className="text-left sm:text-right">
                <span className="block text-xs text-slate-400">Total estimado</span>
                <span className="font-mono-num text-2xl font-bold text-white">
                  {formatCurrencyBRL(total)}
                </span>
              </div>
              <button
                type="button"
                onClick={onProceedToBooking}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-[#00A3FF] text-slate-950 font-bold text-sm hover:bg-[#38BDF8] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 neon-glow-btn"
              >
                <span>Escolher Data e Horário</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
