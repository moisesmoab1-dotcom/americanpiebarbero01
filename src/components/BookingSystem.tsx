import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Lock,
  MessageCircle,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';
import {
  calculateServicesTotal,
  checkPhonePromoEligibility,
  createAtomicAppointment,
  DEFAULT_SERVICES,
  formatCurrencyBRL,
  formatDateBR,
  formatPhoneMask,
  generateDayTimeSlots,
  getTodayDateStr,
  isPastTimeToday,
  isTimeInLunchBreak,
  normalizePhoneDigits,
  subscribeDateAvailability,
} from '../lib/bookingService';
import type {
  BarbershopSettings,
  BlockedSlotRecord,
  BookingSummary,
  OccupiedSlotRecord,
  ServiceName,
} from '../types';

interface BookingSystemProps {
  settings: BarbershopSettings;
  selectedServices: ServiceName[];
  onToggleService: (service: ServiceName) => void;
  wantsFirstCutPromo: boolean;
  onSetWantsFirstCutPromo: (val: boolean) => void;
  onResetSelection: () => void;
}

const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function getInitialValidDate(workingDays: number[]): string {
  const now = new Date();
  for (let offset = 0; offset < 30; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (workingDays.includes(d.getDay())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  }
  return getTodayDateStr();
}

export const BookingSystem: React.FC<BookingSystemProps> = ({
  settings,
  selectedServices,
  onToggleService,
  wantsFirstCutPromo,
  onSetWantsFirstCutPromo,
  onResetSelection,
}) => {
  const todayStr = getTodayDateStr();
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getInitialValidDate(settings.workingDays)
  );
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [selectedTime, setSelectedTime] = useState<string>('');
  const [occupiedMap, setOccupiedMap] = useState<Record<string, OccupiedSlotRecord>>({});
  const [blockedMap, setBlockedMap] = useState<Record<string, BlockedSlotRecord>>({});
  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);
  const [slotConflictAlert, setSlotConflictAlert] = useState<string>('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [promoCheck, setPromoCheck] = useState<{
    checkedPhone: string;
    eligible: boolean;
    reason?: string;
    checking: boolean;
  }>({ checkedPhone: '', eligible: false, checking: false });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<BookingSummary | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const whatsappAutoLinkRef = useRef<HTMLAnchorElement | null>(null);

  // Real-time Firestore subscription for the selected date
  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    const unsub = subscribeDateAvailability(
      selectedDate,
      (occupied) => {
        setOccupiedMap(occupied);
        setLoadingSlots(false);
      },
      (blocked) => {
        setBlockedMap(blocked);
      }
    );
    return () => unsub();
  }, [selectedDate]);

  // If the selected time becomes occupied or blocked in real time, warn and clear
  useEffect(() => {
    if (!selectedTime) return;
    if (occupiedMap[selectedTime]) {
      setSelectedTime('');
      setSlotConflictAlert(
        `O horário ${selectedTime} acabou de ser reservado por outro cliente. Escolha outro horário disponível.`
      );
    } else if (blockedMap[selectedTime]) {
      setSelectedTime('');
      setSlotConflictAlert(
        `O horário ${selectedTime} foi bloqueado pelo barbeiro. Escolha outro horário disponível.`
      );
    }
  }, [occupiedMap, blockedMap, selectedTime]);

  // Verify promo eligibility via phone hash when user enters a complete phone number
  useEffect(() => {
    const digits = normalizePhoneDigits(customerPhone);
    if (digits.length < 10) {
      setPromoCheck({ checkedPhone: '', eligible: false, checking: false });
      return;
    }
    if (digits === promoCheck.checkedPhone) return;

    let cancelled = false;
    setPromoCheck((prev) => ({ ...prev, checking: true }));
    const timer = window.setTimeout(async () => {
      try {
        const res = await checkPhonePromoEligibility(digits);
        if (!cancelled) {
          setPromoCheck({
            checkedPhone: digits,
            eligible: res.eligible,
            reason: res.reason,
            checking: false,
          });
        }
      } catch {
        if (!cancelled) {
          setPromoCheck({ checkedPhone: digits, eligible: false, checking: false });
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [customerPhone, promoCheck.checkedPhone]);

  const timeSlots = useMemo(() => generateDayTimeSlots(settings), [settings]);

  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string; dayNum: number; dayOfWeek: number } | null> = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(d).padStart(2, '0');
      cells.push({
        dateStr: `${y}-${m}-${day}`,
        dayNum: d,
        dayOfWeek: dateObj.getDay(),
      });
    }
    return cells;
  }, [calendarMonth]);

  const isSingleEligibleCut =
    selectedServices.length === 1 &&
    (selectedServices[0] === 'CORTE' || selectedServices[0] === 'CORTE DEGRADÊ');

  const phoneDigits = normalizePhoneDigits(customerPhone);
  const canApplyPromoFinal =
    wantsFirstCutPromo &&
    settings.promotionSettings.enabled &&
    isSingleEligibleCut &&
    (phoneDigits.length < 10 || promoCheck.eligible);

  const priceCalc = calculateServicesTotal(selectedServices, settings, canApplyPromoFinal);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSlotConflictAlert('');

    if (selectedServices.length === 0) {
      setSubmitError('Etapa 1: Selecione pelo menos um serviço.');
      return;
    }
    if (!selectedDate) {
      setSubmitError('Etapa 2: Selecione uma data disponível.');
      return;
    }
    if (!selectedTime) {
      setSubmitError('Etapa 3: Escolha um horário disponível.');
      return;
    }
    if (customerName.trim().length < 2) {
      setSubmitError('Etapa 4: Informe seu nome completo.');
      return;
    }
    if (normalizePhoneDigits(customerPhone).length < 10) {
      setSubmitError('Etapa 4: Informe um telefone/WhatsApp válido com DDD.');
      return;
    }

    setSubmitting(true);
    try {
      const summary = await createAtomicAppointment({
        customerName,
        customerPhone,
        services: selectedServices,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        settings,
        wantsFirstCutPromo: wantsFirstCutPromo && isSingleEligibleCut,
        honeypotValue: honeypot,
      });

      setBookingSuccess(summary);

      // Copy message to clipboard silently if permitted, then open WhatsApp link
      try {
        await navigator.clipboard?.writeText(summary.whatsappMessage);
      } catch {
        // Ignore clipboard errors in restricted iframes
      }

      // Launch WhatsApp ONLY after Firebase saved successfully
      window.setTimeout(() => {
        whatsappAutoLinkRef.current?.click();
      }, 250);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'HORARIO_OCUPADO') {
        setSelectedTime('');
        setSubmitError(
          'Este horário acabou de ser reservado por outro cliente. Por favor, escolha outro horário.'
        );
      } else if (code === 'HORARIO_BLOQUEADO') {
        setSelectedTime('');
        setSubmitError('Este horário está bloqueado pelo barbeiro. Escolha outro horário.');
      } else if (code === 'PAST_SLOT') {
        setSelectedTime('');
        setSubmitError('Este horário já passou. Selecione um horário futuro.');
      } else if (code === 'LUNCH_BREAK') {
        setSelectedTime('');
        setSubmitError('Este horário faz parte do intervalo de pausa/almoço.');
      } else if (code === 'COOLDOWN_ACTIVE') {
        setSubmitError('Aguarde alguns segundos antes de realizar um novo agendamento.');
      } else {
        setSubmitError(
          'Não foi possível concluir o agendamento. Verifique sua conexão e tente novamente.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewBooking = () => {
    setBookingSuccess(null);
    setSelectedTime('');
    setCustomerName('');
    setCustomerPhone('');
    setSubmitError('');
    setSlotConflictAlert('');
    onResetSelection();
  };

  const handleCopyWhatsAppMessage = async () => {
    if (!bookingSuccess) return;
    try {
      await navigator.clipboard.writeText(bookingSuccess.whatsappMessage);
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2500);
    } catch {
      setCopiedMsg(false);
    }
  };

  const prevMonth = () => {
    setCalendarMonth((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setCalendarMonth((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  // SUCCESS VIEW
  if (bookingSuccess) {
    return (
      <section id="agendamento" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#050507] border-b border-white/10">
        <div className="max-w-2xl mx-auto rounded-2xl bg-[#0B111E] border border-[#00A3FF] p-6 sm:p-10 text-center neon-border-blue">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9 text-emerald-400" />
          </div>

          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Reserva Confirmada no Sistema
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-white">
            Horário Garantido na American Pie Barber!
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Seu agendamento foi salvo com sucesso. Caso o WhatsApp não tenha aberto
            automaticamente, clique no botão abaixo para enviar sua confirmação.
          </p>

          <div className="mt-6 rounded-xl bg-[#05070C] border border-white/10 p-5 text-left space-y-2.5">
            <div className="flex justify-between text-xs text-slate-400 border-b border-white/10 pb-2.5">
              <span>Código do Agendamento</span>
              <span className="font-mono-num font-bold text-[#38BDF8]">
                {bookingSuccess.appointmentId}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Cliente</span>
              <span className="font-semibold text-white">{bookingSuccess.customerName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Telefone</span>
              <span className="font-mono-num text-white">{bookingSuccess.customerPhone}</span>
            </div>
            <div className="flex justify-between text-sm gap-4">
              <span className="text-slate-400">Serviço</span>
              <span className="font-semibold text-white text-right">
                {bookingSuccess.services.join(' + ')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Data e Horário</span>
              <span className="font-mono-num font-semibold text-white">
                {formatDateBR(bookingSuccess.appointmentDate)} · {bookingSuccess.appointmentTime}
              </span>
            </div>
            <div className="flex justify-between text-base pt-2 border-t border-white/10">
              <span className="font-semibold text-slate-300">Valor Total</span>
              <span className="font-mono-num font-bold text-[#38BDF8]">
                {formatCurrencyBRL(bookingSuccess.totalPrice)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              ref={whatsappAutoLinkRef}
              href={bookingSuccess.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[50px] px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm tracking-wide transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              <span>ENVIAR NO WHATSAPP</span>
            </a>

            <button
              type="button"
              onClick={handleCopyWhatsAppMessage}
              className="min-h-[50px] px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedMsg ? 'Mensagem Copiada!' : 'Copiar Mensagem'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNewBooking}
            className="mt-5 text-xs font-medium text-slate-400 hover:text-[#38BDF8] underline underline-offset-4 cursor-pointer"
          >
            Fazer outro agendamento
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="agendamento" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#050507] border-b border-white/10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#00A3FF] mb-1">
            Agendamento Online em Tempo Real
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Reserve Seu Horário Sem Cadastro
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Disponibilidade sincronizada instantaneamente. Horários ocupados são bloqueados
            automaticamente para evitar reservas duplicadas.
          </p>
        </div>

        <form onSubmit={handleConfirmBooking} className="space-y-8">
          {/* Honeypot anti-spam field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website_hp">Website</label>
            <input
              id="website_hp"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {/* ETAPA 1 — ESCOLHER O SERVIÇO */}
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                  Etapa 1 de 5
                </span>
                <h3 className="font-display text-2xl font-bold text-white">
                  Escolher o Serviço
                </h3>
              </div>
              {settings.promotionSettings.enabled && (
                <button
                  type="button"
                  onClick={() => {
                    onSetWantsFirstCutPromo(!wantsFirstCutPromo);
                    if (!wantsFirstCutPromo && selectedServices.length === 0) {
                      onToggleService('CORTE');
                    }
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer border ${
                    wantsFirstCutPromo
                      ? 'bg-[#00A3FF]/20 border-[#00A3FF] text-[#38BDF8]'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:border-[#00A3FF]/50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {wantsFirstCutPromo
                      ? 'Promo 1º Corte Ativada (R$ 20,00)'
                      : 'Aplicar Promo 1º Corte (R$ 20,00)'}
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DEFAULT_SERVICES.map((srv) => {
                const active = selectedServices.includes(srv.id);
                const price = settings.servicePrices[srv.id] ?? srv.price;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onToggleService(srv.id)}
                    className={`min-h-[54px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0D1A2F] border-[#00A3FF] text-white neon-border-blue'
                        : 'bg-[#06080D] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <span className="font-semibold text-sm flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                          active
                            ? 'bg-[#00A3FF] border-[#00A3FF] text-slate-950'
                            : 'border-slate-600'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <span>{srv.name}</span>
                    </span>
                    <span className="font-mono-num text-sm font-bold text-[#38BDF8] shrink-0">
                      {srv.pricePrefix ? 'A partir de ' : ''}
                      {formatCurrencyBRL(price)}
                    </span>
                  </button>
                );
              })}
            </div>
            {wantsFirstCutPromo && selectedServices.length > 0 && !isSingleEligibleCut && (
              <p className="mt-3 text-xs text-amber-300">
                A promoção de R$ 20,00 aplica-se exclusivamente ao primeiro CORTE ou CORTE DEGRADÊ
                individual (não acumula com outros serviços ou combos).
              </p>
            )}
          </div>

          {/* ETAPA 2 & ETAPA 3 — DATA E HORÁRIO */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* ETAPA 2 — CALENDÁRIO INTERATIVO */}
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5 sm:p-7">
              <div className="mb-5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                  Etapa 2 de 5
                </span>
                <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#00A3FF]" />
                  <span>Escolher a Data</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Atendimento de Segunda a Sábado. Domingos e datas passadas ficam bloqueados.
                </p>
              </div>

              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={prevMonth}
                  aria-label="Mês anterior"
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 hover:border-[#00A3FF] flex items-center justify-center text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-display text-xl font-bold text-white tracking-wide">
                  {MONTHS_PT[calendarMonth.month]} {calendarMonth.year}
                </span>
                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Próximo mês"
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 hover:border-[#00A3FF] flex items-center justify-center text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                {WEEKDAYS_PT.map((wd, idx) => (
                  <span
                    key={wd}
                    className={`text-xs font-semibold py-1 ${
                      !settings.workingDays.includes(idx) ? 'text-red-400/70' : 'text-slate-400'
                    }`}
                  >
                    {wd}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {calendarDays.map((cell, idx) => {
                  if (!cell) {
                    return <div key={`empty-${idx}`} className="h-11" />;
                  }
                  const isPast = cell.dateStr < todayStr;
                  const isNonWorking = !settings.workingDays.includes(cell.dayOfWeek);
                  const disabled = isPast || isNonWorking;
                  const isSelected = cell.dateStr === selectedDate;

                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setSelectedDate(cell.dateStr);
                        setSelectedTime('');
                        setSlotConflictAlert('');
                      }}
                      title={
                        isNonWorking
                          ? 'Fechado (Domingo / Dia não útil)'
                          : isPast
                          ? 'Data passada'
                          : formatDateBR(cell.dateStr)
                      }
                      className={`h-11 rounded-lg font-mono-num text-sm font-semibold transition-all flex items-center justify-center ${
                        disabled
                          ? 'bg-[#06080D] text-slate-600 line-through cursor-not-allowed opacity-50'
                          : isSelected
                          ? 'bg-[#00A3FF] text-slate-950 font-bold neon-glow-btn cursor-pointer'
                          : 'bg-[#0F1522] text-slate-200 border border-white/10 hover:border-[#00A3FF] cursor-pointer'
                      }`}
                    >
                      {cell.dayNum}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ETAPA 3 — HORÁRIOS EM TEMPO REAL */}
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                    Etapa 3 de 5
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#00A3FF]" />
                    <span>Escolher o Horário</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Data selecionada:{' '}
                    <span className="text-white font-semibold font-mono-num">
                      {formatDateBR(selectedDate)}
                    </span>{' '}
                    · Expediente {settings.businessHours.start} às {settings.businessHours.end}
                  </p>
                </div>

                {slotConflictAlert && (
                  <div className="mb-4 rounded-xl bg-amber-500/15 border border-amber-400/50 p-3 text-xs text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                    <span>{slotConflictAlert}</span>
                  </div>
                )}

                {loadingSlots ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 py-4">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-12 rounded-xl bg-white/5 animate-pulse"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {timeSlots.map((time) => {
                      const isOccupied = Boolean(occupiedMap[time]);
                      const isBlocked = Boolean(blockedMap[time]);
                      const isLunch = isTimeInLunchBreak(time, settings.lunchBreak);
                      const isPast = isPastTimeToday(selectedDate, time);
                      const unavailable = isOccupied || isBlocked || isLunch || isPast;
                      const isSelected = selectedTime === time;

                      let statusLabel = 'Livre';
                      if (isOccupied) statusLabel = 'Reservado';
                      else if (isBlocked) statusLabel = 'Bloqueado';
                      else if (isLunch) statusLabel = 'Pausa';
                      else if (isPast) statusLabel = 'Encerrado';

                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={unavailable}
                          onClick={() => {
                            setSelectedTime(time);
                            setSlotConflictAlert('');
                          }}
                          className={`min-h-[52px] px-2 py-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                            unavailable
                              ? 'bg-[#06080D] border-white/5 text-slate-600 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#00A3FF] border-[#00A3FF] text-slate-950 neon-glow-btn cursor-pointer'
                              : 'bg-[#0F1522] border-white/10 text-white hover:border-[#00A3FF] cursor-pointer'
                          }`}
                        >
                          <span className="font-mono-num text-sm font-bold flex items-center gap-1">
                            {(isOccupied || isBlocked) && <Lock className="w-3 h-3" />}
                            <span>{time}</span>
                          </span>
                          <span
                            className={`text-[10px] font-medium ${
                              isSelected
                                ? 'text-slate-950 font-bold'
                                : unavailable
                                ? 'text-slate-600'
                                : 'text-[#38BDF8]'
                            }`}
                          >
                            {statusLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-white/10 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span>Disponível: livre para reserva</span>
                <span aria-hidden="true">·</span>
                <span>Reservado / Bloqueado: indisponível em tempo real</span>
              </div>
            </div>
          </div>

          {/* ETAPA 4 — DADOS DO CLIENTE */}
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5 sm:p-7">
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                Etapa 4 de 5
              </span>
              <h3 className="font-display text-2xl font-bold text-white">Dados do Cliente</h3>
              <p className="text-xs text-slate-400 mt-1">
                Sem senha e sem criação de conta. Informe apenas seu nome e WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="customerName"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
                >
                  Nome completo
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="customerName"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Ex: João Pedro Silva"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#05070C] border border-white/15 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="customerPhone"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
                >
                  Telefone / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="customerPhone"
                    type="tel"
                    required
                    maxLength={20}
                    placeholder="(11) 99999-9999"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(formatPhoneMask(e.target.value))}
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#05070C] border border-white/15 text-white placeholder:text-slate-500 font-mono-num text-sm focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>

                {wantsFirstCutPromo && isSingleEligibleCut && phoneDigits.length >= 10 && (
                  <p
                    className={`mt-2 text-xs font-medium ${
                      promoCheck.checking
                        ? 'text-slate-400'
                        : promoCheck.eligible
                        ? 'text-emerald-400'
                        : 'text-amber-300'
                    }`}
                  >
                    {promoCheck.checking
                      ? 'Verificando elegibilidade da promoção de 1º corte...'
                      : promoCheck.eligible
                      ? 'Telefone elegível! Valor promocional de R$ 20,00 aplicado.'
                      : promoCheck.reason}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ETAPA 5 — CONFIRMAÇÃO */}
          <div className="rounded-2xl bg-[#0B1220] border border-[#00A3FF]/45 p-5 sm:p-7 neon-border-blue">
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                Etapa 5 de 5
              </span>
              <h3 className="font-display text-2xl font-bold text-white">
                Resumo & Confirmação
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pb-6 border-b border-white/10">
              <div>
                <span className="block text-xs text-slate-400">Nome do cliente</span>
                <span className="text-sm font-semibold text-white">
                  {customerName.trim() || '—'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-400">Telefone</span>
                <span className="font-mono-num text-sm font-semibold text-white">
                  {customerPhone || '—'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-400">Serviço escolhido</span>
                <span className="text-sm font-semibold text-white">
                  {selectedServices.length > 0 ? selectedServices.join(' + ') : '—'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-400">Data e Horário</span>
                <span className="font-mono-num text-sm font-semibold text-white">
                  {selectedDate ? formatDateBR(selectedDate) : '—'} · {selectedTime || '—'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-400">Valor total</span>
                <span className="font-mono-num text-xl font-bold text-[#38BDF8]">
                  {formatCurrencyBRL(priceCalc.total)}
                </span>
              </div>
            </div>

            {submitError && (
              <div className="mt-5 rounded-xl bg-red-500/15 border border-red-400/50 p-3.5 text-sm text-red-200 flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-400 max-w-md">
                Ao confirmar, o horário é bloqueado imediatamente no banco de dados e você será
                direcionado ao WhatsApp para confirmação final.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[52px] px-8 py-3.5 rounded-xl bg-[#00A3FF] hover:bg-[#38BDF8] disabled:opacity-60 text-slate-950 font-display text-xl font-extrabold tracking-wider uppercase neon-glow-btn transition-all cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'RESERVANDO HORÁRIO...' : 'CONFIRMAR AGENDAMENTO'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
