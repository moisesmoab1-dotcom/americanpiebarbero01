import React from 'react';
import { AlertTriangle, ExternalLink, MapPin } from 'lucide-react';
import { INSTAGRAM_URL, MAPS_URL, WHATSAPP_DIRECT_URL } from '../lib/bookingService';
import { Icon3DInstagram, Icon3DLocation, Icon3DWhatsApp } from './Icons3D';

export const InfoAndLocation: React.FC<{ onOpenAdmin: () => void }> = ({ onOpenAdmin }) => {
  return (
    <>
      {/* ATTENDANCE RULES NOTICE SECTION */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-[#07090E] border-b border-white/10">
        <div className="max-w-5xl mx-auto rounded-2xl bg-gradient-to-br from-[#0B1426] via-[#090E19] to-[#141008] border border-amber-400/45 p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                Organização & Pontualidade
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-amber-300 tracking-wide">
                ⚠️ ATENÇÃO ÀS REGRAS DE ATENDIMENTO!
              </h2>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-200 mb-6">
            Trabalhamos com duas modalidades de atendimento:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
            <div className="rounded-xl bg-[#050811] border border-[#00A3FF]/35 p-5">
              <h3 className="font-display text-xl font-bold text-[#38BDF8] mb-2">
                ATENDIMENTO AGENDADO:
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Você escolhe seu horário e tem prioridade conforme o agendamento.
              </p>
            </div>

            <div className="rounded-xl bg-[#050811] border border-white/15 p-5">
              <h3 className="font-display text-xl font-bold text-white mb-2">
                ATENDIMENTO PRESENCIAL:
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Por ordem de chegada, respeitando os horários dos clientes agendados.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-400/40 p-5 space-y-2.5">
            <h3 className="font-display text-xl font-bold text-amber-300">
              TOLERÂNCIA DE ATRASO:
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              Para garantir a organização e o respeito a todos os clientes, temos uma tolerância de
              5 minutos de atraso para horários agendados.
            </p>
            <p className="text-sm text-slate-200 leading-relaxed">
              Após esse período, o barbeiro poderá dar prioridade ao primeiro cliente presencial que
              estiver aguardando atendimento, sem agendamento.
            </p>
            <p className="text-sm font-semibold text-white pt-1">
              Respeite seu horário e valorize o tempo de todos! 🤝
            </p>
          </div>
        </div>
      </section>

      {/* LOCATION SECTION */}
      <section id="localizacao" className="py-12 sm:py-16 px-4 sm:px-6 bg-[#050507] border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-[#050811] border border-[#00A3FF]/35 flex items-center justify-center shrink-0">
                    <Icon3DLocation className="w-12 h-12" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
                      Localização Oficial
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                      📍 ONDE ESTAMOS
                    </h2>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
                  Venha viver a experiência completa da American Pie Barber. Clique no botão abaixo
                  para abrir nossa localização exata no Google Maps com rota em tempo real.
                </p>

                <div className="space-y-2 text-sm text-slate-300 border-t border-white/10 pt-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Funcionamento</span>
                    <span className="font-semibold text-white">Segunda a Sábado · 08h às 19h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Domingos</span>
                    <span className="font-semibold text-slate-400">Fechado</span>
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#00A3FF] hover:bg-[#38BDF8] text-slate-950 font-display text-xl font-extrabold tracking-wider uppercase neon-glow-btn transition-all flex items-center justify-center gap-2.5"
                >
                  <MapPin className="w-5 h-5" />
                  <span>COMO CHEGAR</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Embedded Map Card with direct clickable fallback */}
            <div className="rounded-2xl bg-[#0B0E16] border border-[#00A3FF]/25 overflow-hidden flex flex-col min-h-[300px]">
              <iframe
                title="Mapa American Pie Barber"
                src="https://maps.google.com/maps?q=American%20Pie%20Barber&t=&z=15&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full flex-1 min-h-[260px] border-0 grayscale contrast-125 opacity-90"
              />
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#090D16] border-t border-white/10 px-4 py-3 text-xs font-semibold text-[#38BDF8] hover:text-white flex items-center justify-between transition-colors"
              >
                <span>Abrir rota exata no aplicativo Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#040406] py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          <span className="h-[2px] w-24 american-hairline rounded-full mb-6" aria-hidden="true" />
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-wider">
            AMERICAN PIE BARBER 🇺🇸
          </h2>
          <p className="mt-2 text-sm sm:text-base font-semibold text-[#38BDF8]">
            💈 SEU ESTILO MERECE RESPEITO. SEU VISUAL MERECE AMERICAN PIE!
          </p>
          <p className="mt-2 text-sm text-slate-300 italic">
            &ldquo;Comece do nada, mas não pare por nada!&rdquo; 🔥
          </p>

          {/* 3D Clickable Social & Location Icons */}
          <div className="mt-7 flex items-center justify-center gap-5">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram American Pie Barber"
              className="w-14 h-14 rounded-2xl bg-[#0B0E16] border border-white/10 hover:border-[#00A3FF] flex items-center justify-center transition-transform hover:-translate-y-1"
            >
              <Icon3DInstagram className="w-9 h-9" />
            </a>

            <a
              href={WHATSAPP_DIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp American Pie Barber"
              className="w-14 h-14 rounded-2xl bg-[#0B0E16] border border-white/10 hover:border-emerald-400 flex items-center justify-center transition-transform hover:-translate-y-1"
            >
              <Icon3DWhatsApp className="w-9 h-9" />
            </a>

            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Localização American Pie Barber"
              className="w-14 h-14 rounded-2xl bg-[#0B0E16] border border-white/10 hover:border-[#00A3FF] flex items-center justify-center transition-transform hover:-translate-y-1"
            >
              <Icon3DLocation className="w-9 h-9" />
            </a>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} American Pie Barber. Todos os direitos reservados.</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-slate-400 hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Acesso Administrativo
            </button>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON (Compact, bottom-right) */}
      <a
        href={WHATSAPP_DIRECT_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="fixed bottom-4 right-4 z-40 w-13 h-13 rounded-full bg-emerald-500 hover:bg-emerald-400 shadow-[0_8px_24px_rgba(16,185,129,0.45)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
      >
        <Icon3DWhatsApp className="w-8 h-8" />
      </a>
    </>
  );
};
