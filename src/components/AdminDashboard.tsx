import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  DollarSign,
  Lock,
  LogOut,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import {
  adminBlockSlot,
  adminSaveSettings,
  adminUnblockSlot,
  adminUpdateAppointmentStatus,
  DEFAULT_SERVICES,
  formatCurrencyBRL,
  formatDateBR,
  generateDayTimeSlots,
  getTodayDateStr,
  subscribeAllAppointments,
  subscribeAllBlockedSlots,
} from '../lib/bookingService';
import {
  auth,
  firebaseProjectInfo,
  googleProvider,
  testFirestoreConnection,
} from '../lib/firebase';
import type {
  AppointmentRecord,
  AppointmentStatus,
  BarbershopSettings,
  BlockedSlotRecord,
  ServiceName,
} from '../types';

interface AdminDashboardProps {
  settings: BarbershopSettings;
  onBackHome: () => void;
}

type PeriodFilter = 'day' | 'week' | 'month' | 'upcoming' | 'all';
type AdminTab = 'appointments' | 'blocks' | 'settings' | 'clients' | 'firebase';

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  completed: 'Atendido',
  cancelled: 'Cancelado',
};

const WEEKDAY_NAMES = [
  { id: 0, label: 'Domingo' },
  { id: 1, label: 'Segunda' },
  { id: 2, label: 'Terça' },
  { id: 3, label: 'Quarta' },
  { id: 4, label: 'Quinta' },
  { id: 5, label: 'Sexta' },
  { id: 6, label: 'Sábado' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ settings, onBackHome }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlotRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('appointments');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('day');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  // Block slot form state
  const [blockDate, setBlockDate] = useState(getTodayDateStr());
  const [blockTime, setBlockTime] = useState('12:00');
  const [blockReason, setBlockReason] = useState('Horário bloqueado pelo barbeiro');
  const [blockMessage, setBlockMessage] = useState('');

  // Settings form state
  const [draftSettings, setDraftSettings] = useState<BarbershopSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Firebase status
  const [connStatus, setConnStatus] = useState<'idle' | 'ok' | 'error'>('idle');

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      setPermissionDenied(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setAppointments([]);
      setBlockedSlots([]);
      return;
    }

    setLoadingData(true);
    const unsubApps = subscribeAllAppointments(
      (items) => {
        setAppointments(items);
        setLoadingData(false);
        setPermissionDenied(false);
      },
      (err) => {
        setLoadingData(false);
        if (err.message.includes('permission') || err.message.includes('insufficient')) {
          setPermissionDenied(true);
        }
      }
    );

    const unsubBlocks = subscribeAllBlockedSlots((items) => {
      setBlockedSlots(items);
    });

    return () => {
      unsubApps();
      unsubBlocks();
    };
  }, [authReady, user]);

  const handleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `Falha ao autenticar: ${err.message}`
          : 'Não foi possível concluir o login.'
      );
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const todayStr = getTodayDateStr();

  const filteredAppointments = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const toIso = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const weekStartStr = toIso(startOfWeek);
    const weekEndStr = toIso(endOfWeek);
    const monthPrefix = todayStr.slice(0, 7);

    return appointments.filter((app) => {
      if (periodFilter === 'day' && app.appointmentDate !== todayStr) return false;
      if (
        periodFilter === 'week' &&
        (app.appointmentDate < weekStartStr || app.appointmentDate > weekEndStr)
      ) {
        return false;
      }
      if (periodFilter === 'month' && !app.appointmentDate.startsWith(monthPrefix)) return false;
      if (
        periodFilter === 'upcoming' &&
        (app.appointmentDate < todayStr || app.status === 'cancelled' || app.status === 'completed')
      ) {
        return false;
      }

      if (statusFilter !== 'all' && app.status !== statusFilter) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchName = app.customerName.toLowerCase().includes(q);
        const matchPhone = app.customerPhone.toLowerCase().includes(q);
        const matchId = app.appointmentId.toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchId) return false;
      }

      return true;
    });
  }, [appointments, periodFilter, statusFilter, searchTerm, todayStr]);

  const metrics = useMemo(() => {
    const active = filteredAppointments.filter((a) => a.status !== 'cancelled');
    const completed = filteredAppointments.filter((a) => a.status === 'completed');
    const pendingOrConfirmed = filteredAppointments.filter(
      (a) => a.status === 'pending' || a.status === 'confirmed'
    );
    const estimatedRevenue = active.reduce((sum, item) => sum + (item.totalPrice || 0), 0);

    return {
      totalCount: active.length,
      pendingCount: pendingOrConfirmed.length,
      completedCount: completed.length,
      estimatedRevenue,
    };
  }, [filteredAppointments]);

  const clientHistory = useMemo(() => {
    const map = new Map<
      string,
      {
        phone: string;
        name: string;
        visits: number;
        completed: number;
        totalSpent: number;
        lastDate: string;
      }
    >();
    for (const app of appointments) {
      const key = app.phoneHash || app.customerPhone;
      const prev = map.get(key);
      const isCompleted = app.status === 'completed';
      const isActive = app.status !== 'cancelled';
      if (!prev) {
        map.set(key, {
          phone: app.customerPhone,
          name: app.customerName,
          visits: isActive ? 1 : 0,
          completed: isCompleted ? 1 : 0,
          totalSpent: isActive ? app.totalPrice : 0,
          lastDate: app.appointmentDate,
        });
      } else {
        prev.visits += isActive ? 1 : 0;
        prev.completed += isCompleted ? 1 : 0;
        prev.totalSpent += isActive ? app.totalPrice : 0;
        if (app.appointmentDate > prev.lastDate) {
          prev.lastDate = app.appointmentDate;
          prev.name = app.customerName;
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.visits - a.visits);
  }, [appointments]);

  const handleStatusChange = async (app: AppointmentRecord, newStatus: AppointmentStatus) => {
    setActionBusyId(app.appointmentId);
    try {
      await adminUpdateAppointmentStatus(app, newStatus);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleBlockSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBlockMessage('');
    await adminBlockSlot(blockDate, blockTime, blockReason);
    setBlockMessage(`Horário ${formatDateBR(blockDate)} às ${blockTime} bloqueado com sucesso.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg('');
    try {
      await adminSaveSettings(draftSettings);
      setSettingsSavedMsg('Configurações salvas e aplicadas em tempo real!');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCheckConnection = async () => {
    const res = await testFirestoreConnection();
    setConnStatus(res.ok ? 'ok' : 'error');
  };

  const availableSlotOptions = useMemo(() => generateDayTimeSlots(draftSettings), [draftSettings]);

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="text-sm text-slate-400">Verificando sessão administrativa...</div>
      </div>
    );
  }

  // LOGIN GATE
  if (!user) {
    return (
      <section className="py-16 px-4 sm:px-6 min-h-[75vh] flex items-center justify-center">
        <div className="max-w-md w-full rounded-2xl bg-[#0B0E16] border border-[#00A3FF]/35 p-7 sm:p-9 text-center neon-border-blue">
          <div className="w-14 h-14 rounded-2xl bg-[#050811] border border-[#00A3FF]/40 flex items-center justify-center mx-auto mb-5">
            <Lock className="w-7 h-7 text-[#00A3FF]" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white tracking-wide">
            Painel Administrativo
          </h1>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Área restrita ao administrador da American Pie Barber. Clientes não precisam fazer
            login para agendar.
          </p>

          {authError && (
            <div className="mt-4 rounded-xl bg-red-500/15 border border-red-400/40 p-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#00A3FF] hover:bg-[#38BDF8] text-slate-950 font-bold text-sm transition-colors cursor-pointer neon-glow-btn"
          >
            Entrar com Conta Google (Admin)
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="mt-4 text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
          >
            Voltar para o site de agendamentos
          </button>
        </div>
      </section>
    );
  }

  // ACCESS DENIED GATE FOR NON-ADMIN USERS
  if (permissionDenied) {
    return (
      <section className="py-16 px-4 sm:px-6 min-h-[75vh] flex items-center justify-center">
        <div className="max-w-md w-full rounded-2xl bg-[#0B0E16] border border-red-400/40 p-7 text-center">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-white">Acesso Restrito</h2>
          <p className="mt-2 text-sm text-slate-300">
            A conta <span className="font-semibold text-white">{user.email}</span> não possui
            permissão de administrador nesta barbearia.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold cursor-pointer"
            >
              Trocar Conta Google
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#00A3FF] text-slate-950 text-sm font-bold cursor-pointer"
            >
              Voltar ao Bio Site
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 sm:py-12 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#38BDF8] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Gestão American Pie Barber</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Painel do Barbeiro
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Conectado como {user.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-white/5 border border-white/15 hover:border-red-400/50 text-slate-200 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair do Admin</span>
        </button>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-2 py-5 border-b border-white/10">
        {[
          { id: 'appointments', label: 'Agendamentos', icon: Calendar },
          { id: 'blocks', label: 'Bloqueios & Almoço', icon: Clock },
          { id: 'settings', label: 'Horários & Preços', icon: Settings },
          { id: 'clients', label: 'Histórico de Clientes', icon: Users },
          { id: 'firebase', label: 'Firebase & Publicação', icon: Database },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#00A3FF] text-slate-950 font-bold'
                  : 'bg-[#0B0E16] border border-white/10 text-slate-300 hover:border-[#00A3FF]/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div className="pt-6 space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5">
              <span className="text-xs text-slate-400">Agendamentos Ativos</span>
              <p className="font-mono-num text-3xl font-bold text-white mt-1">
                {metrics.totalCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5">
              <span className="text-xs text-slate-400">Aguardando / Confirmados</span>
              <p className="font-mono-num text-3xl font-bold text-[#38BDF8] mt-1">
                {metrics.pendingCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5">
              <span className="text-xs text-slate-400">Clientes Atendidos</span>
              <p className="font-mono-num text-3xl font-bold text-emerald-400 mt-1">
                {metrics.completedCount}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0B0E16] border border-[#00A3FF]/35 p-5">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Faturamento Estimado</span>
              </span>
              <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#38BDF8] mt-1">
                {formatCurrencyBRL(metrics.estimatedRevenue)}
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'day', label: 'Hoje' },
                { id: 'upcoming', label: 'Próximos' },
                { id: 'week', label: 'Semana' },
                { id: 'month', label: 'Mês' },
                { id: 'all', label: 'Todos' },
              ].map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setPeriodFilter(pf.id as PeriodFilter)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    periodFilter === pf.id
                      ? 'bg-[#00A3FF] text-slate-950 font-bold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as AppointmentStatus | 'all')}
                className="min-h-[40px] px-3 rounded-lg bg-[#05070C] border border-white/15 text-xs text-white focus:outline-none focus:border-[#00A3FF]"
              >
                <option value="all">Todos os status</option>
                <option value="pending">Pendente</option>
                <option value="confirmed">Confirmado</option>
                <option value="completed">Atendido</option>
                <option value="cancelled">Cancelado</option>
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar nome, telefone ou código..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="min-h-[40px] pl-9 pr-3 rounded-lg bg-[#05070C] border border-white/15 text-xs text-white placeholder:text-slate-500 w-full sm:w-64 focus:outline-none focus:border-[#00A3FF]"
                />
              </div>
            </div>
          </div>

          {/* Appointments List */}
          {loadingData ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Carregando agendamentos em tempo real...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-2xl bg-[#0B0E16] border border-white/10 py-14 px-6 text-center">
              <p className="font-display text-2xl font-bold text-white">
                Nenhum agendamento encontrado neste filtro
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Novos agendamentos realizados pelos clientes aparecerão aqui instantaneamente.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredAppointments.map((app) => {
                const busy = actionBusyId === app.appointmentId;
                return (
                  <div
                    key={app.appointmentId}
                    className="rounded-2xl bg-[#0B0E16] border border-white/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono-num font-bold text-[#38BDF8]">
                          {formatDateBR(app.appointmentDate)} · {app.appointmentTime}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{app.appointmentId}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-bold ${
                            app.status === 'completed'
                              ? 'text-emerald-400'
                              : app.status === 'confirmed'
                              ? 'text-[#38BDF8]'
                              : app.status === 'cancelled'
                              ? 'text-red-400'
                              : 'text-amber-300'
                          }`}
                        >
                          {STATUS_LABELS[app.status]}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white">
                        {app.customerName}{' '}
                        <span className="font-mono-num text-sm font-normal text-slate-300">
                          · {app.customerPhone}
                        </span>
                      </h3>

                      <p className="text-sm text-slate-300">
                        {app.services.join(' + ')} —{' '}
                        <span className="font-mono-num font-bold text-white">
                          {formatCurrencyBRL(app.totalPrice)}
                        </span>
                        {app.promoApplied && (
                          <span className="text-xs text-emerald-400 ml-2">
                            (Promo 1º Corte)
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {app.status !== 'confirmed' && app.status !== 'completed' && app.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusChange(app, 'confirmed')}
                          className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#00A3FF]/15 border border-[#00A3FF]/50 text-[#38BDF8] hover:bg-[#00A3FF] hover:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirmar</span>
                        </button>
                      )}

                      {app.status !== 'completed' && app.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusChange(app, 'completed')}
                          className="min-h-[40px] px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Marcar Atendido</span>
                        </button>
                      )}

                      {app.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleStatusChange(app, 'cancelled')}
                          className="min-h-[40px] px-3.5 py-2 rounded-lg bg-red-500/15 border border-red-400/40 text-red-300 hover:bg-red-500 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancelar & Liberar</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANUAL BLOCKS & LUNCH BREAK */}
      {activeTab === 'blocks' && (
        <div className="pt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lunch Break Configuration */}
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Intervalo de Almoço / Pausa
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Configure início e fim do intervalo (ex: 30 min). Os horários correspondentes serão
                bloqueados automaticamente para os clientes.
              </p>
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draftSettings.lunchBreak.enabled}
                onChange={(e) =>
                  setDraftSettings((prev) => ({
                    ...prev,
                    lunchBreak: { ...prev.lunchBreak, enabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 accent-[#00A3FF]"
              />
              <span className="text-sm font-semibold text-white">
                Ativar bloqueio automático de almoço/pausa
              </span>
            </label>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Início do intervalo</label>
                <input
                  type="time"
                  value={draftSettings.lunchBreak.start}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      lunchBreak: { ...prev.lunchBreak, start: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Fim do intervalo</label>
                <input
                  type="time"
                  value={draftSettings.lunchBreak.end}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      lunchBreak: { ...prev.lunchBreak, end: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                />
              </div>
            </div>

            {settingsSavedMsg && (
              <p className="text-xs text-emerald-400 font-medium">{settingsSavedMsg}</p>
            )}

            <button
              type="submit"
              disabled={savingSettings}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#00A3FF] text-slate-950 font-bold text-sm hover:bg-[#38BDF8] transition-colors cursor-pointer"
            >
              {savingSettings ? 'Salvando...' : 'Salvar Intervalo'}
            </button>
          </form>

          {/* Manual Slot Blocking */}
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Bloquear Horário Manualmente
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Impeça agendamentos em um dia e horário específico.
              </p>
            </div>

            <form onSubmit={handleBlockSlot} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={blockDate}
                    onChange={(e) => setBlockDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Horário</label>
                  <select
                    value={blockTime}
                    onChange={(e) => setBlockTime(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                  >
                    {availableSlotOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Motivo</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white text-sm"
                />
              </div>

              {blockMessage && <p className="text-xs text-emerald-400">{blockMessage}</p>}

              <button
                type="submit"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Bloquear Horário</span>
              </button>
            </form>

            <div className="pt-4 border-t border-white/10 space-y-2 max-h-64 overflow-y-auto">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Horários Bloqueados ({blockedSlots.length})
              </p>
              {blockedSlots.length === 0 ? (
                <p className="text-xs text-slate-500">Nenhum bloqueio manual ativo.</p>
              ) : (
                blockedSlots.map((b) => (
                  <div
                    key={b.slotId}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#05070C] border border-white/10 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-mono-num font-bold text-amber-300">
                        {formatDateBR(b.date)} · {b.time}
                      </span>
                      <span className="text-slate-400 ml-2">{b.reason}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminUnblockSlot(b.slotId)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Liberar</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WORKING HOURS & PRICES */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="pt-6 space-y-6 max-w-4xl">
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">
              Dias e Horários de Funcionamento
            </h2>

            <div className="flex flex-wrap gap-2">
              {WEEKDAY_NAMES.map((day) => {
                const active = draftSettings.workingDays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        workingDays: active
                          ? prev.workingDays.filter((d) => d !== day.id)
                          : [...prev.workingDays, day.id].sort(),
                      }))
                    }
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      active
                        ? 'bg-[#00A3FF] border-[#00A3FF] text-slate-950'
                        : 'bg-[#05070C] border-white/15 text-slate-400'
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Abertura</label>
                <input
                  type="time"
                  value={draftSettings.businessHours.start}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      businessHours: { ...prev.businessHours, start: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Encerramento</label>
                <input
                  type="time"
                  value={draftSettings.businessHours.end}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      businessHours: { ...prev.businessHours, end: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Preços dos Serviços</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEFAULT_SERVICES.map((srv) => (
                <div key={srv.id}>
                  <label className="block text-xs text-slate-400 mb-1">{srv.name} (R$)</label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    step="1"
                    value={draftSettings.servicePrices[srv.id] ?? srv.price}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setDraftSettings((prev) => ({
                        ...prev,
                        servicePrices: {
                          ...prev.servicePrices,
                          [srv.id as ServiceName]: val,
                        },
                      }));
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">
              Promoção Primeiro Corte
            </h2>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draftSettings.promotionSettings.enabled}
                onChange={(e) =>
                  setDraftSettings((prev) => ({
                    ...prev,
                    promotionSettings: { ...prev.promotionSettings, enabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 accent-[#00A3FF]"
              />
              <span className="text-sm font-semibold text-white">
                Promoção ativa no site
              </span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Valor Promocional (R$)</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={draftSettings.promotionSettings.promoPrice}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      promotionSettings: {
                        ...prev.promotionSettings,
                        promoPrice: Number(e.target.value) || 20,
                      },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Valor Original (R$)</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={draftSettings.promotionSettings.regularPrice}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      promotionSettings: {
                        ...prev.promotionSettings,
                        regularPrice: Number(e.target.value) || 25,
                      },
                    }))
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#05070C] border border-white/15 text-white font-mono-num text-sm"
                />
              </div>
            </div>
          </div>

          {settingsSavedMsg && (
            <p className="text-sm text-emerald-400 font-semibold">{settingsSavedMsg}</p>
          )}

          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[48px] px-7 py-3 rounded-xl bg-[#00A3FF] text-slate-950 font-bold text-sm hover:bg-[#38BDF8] transition-colors cursor-pointer neon-glow-btn"
          >
            {savingSettings ? 'Salvando Configurações...' : 'Salvar Todas as Configurações'}
          </button>
        </form>
      )}

      {/* TAB 4: CLIENT HISTORY */}
      {activeTab === 'clients' && (
        <div className="pt-6 space-y-4">
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 overflow-hidden">
            <div className="p-5 border-b border-white/10">
              <h2 className="font-display text-2xl font-bold text-white">
                Histórico de Clientes ({clientHistory.length})
              </h2>
              <p className="text-xs text-slate-400">
                Consolidado automaticamente pelo número de telefone do cliente.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#05070C] text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-3 px-5">Cliente</th>
                    <th className="py-3 px-5">WhatsApp</th>
                    <th className="py-3 px-5">Reservas Ativas</th>
                    <th className="py-3 px-5">Atendidos</th>
                    <th className="py-3 px-5">Último Agendamento</th>
                    <th className="py-3 px-5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {clientHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Nenhum cliente registrado ainda.
                      </td>
                    </tr>
                  ) : (
                    clientHistory.map((c) => (
                      <tr key={c.phone} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-5 font-semibold text-white">{c.name}</td>
                        <td className="py-3.5 px-5 font-mono-num text-slate-300">{c.phone}</td>
                        <td className="py-3.5 px-5 font-mono-num text-slate-200">{c.visits}</td>
                        <td className="py-3.5 px-5 font-mono-num text-emerald-400">
                          {c.completed}
                        </td>
                        <td className="py-3.5 px-5 font-mono-num text-slate-300">
                          {formatDateBR(c.lastDate)}
                        </td>
                        <td className="py-3.5 px-5 font-mono-num font-bold text-[#38BDF8] text-right">
                          {formatCurrencyBRL(c.totalSpent)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FIREBASE & PUBLISH GUIDE */}
      {activeTab === 'firebase' && (
        <div className="pt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">
              Status da Conexão Firebase
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-slate-400">Projeto Firebase</span>
                <span className="font-mono-num text-white">{firebaseProjectInfo.projectId}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-slate-400">Banco Firestore</span>
                <span className="font-mono-num text-[#38BDF8]">
                  {firebaseProjectInfo.databaseId}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span className="text-slate-400">Domínio Auth</span>
                <span className="font-mono-num text-white">{firebaseProjectInfo.authDomain}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckConnection}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#00A3FF] text-slate-950 font-bold text-sm cursor-pointer"
            >
              Testar Conexão em Tempo Real
            </button>

            {connStatus === 'ok' && (
              <p className="text-xs font-semibold text-emerald-400">
                Conexão ativa e validada com o Cloud Firestore.
              </p>
            )}
            {connStatus === 'error' && (
              <p className="text-xs font-semibold text-red-400">
                Firestore offline no momento. Verifique sua conexão de rede.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-[#0B0E16] border border-white/10 p-6 space-y-3">
            <h2 className="font-display text-2xl font-bold text-white">
              Publicação e Link Público
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Seu sistema está integrado ao Cloud Firestore com regras de segurança ativas e
              autenticação administrativa via Google.
            </p>
            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <li>
                No Google AI Studio, clique em <strong>Share / Deploy</strong> para publicar a
                aplicação e gerar o link público definitivo da barbearia.
              </li>
              <li>
                Copie o link público gerado e adicione diretamente na Bio do Instagram{' '}
                <strong>@americanpiebarberofc</strong>.
              </li>
              <li>
                Para publicar em domínio próprio ou Firebase Hosting, execute{' '}
                <code className="font-mono-num text-[#38BDF8]">npm run build</code> e publique a
                pasta <code className="font-mono-num text-[#38BDF8]">dist/</code>.
              </li>
            </ol>
          </div>
        </div>
      )}
    </section>
  );
};
