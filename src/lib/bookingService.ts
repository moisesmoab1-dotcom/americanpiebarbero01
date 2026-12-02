import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AppointmentRecord,
  AppointmentStatus,
  BarbershopSettings,
  BlockedSlotRecord,
  BookingSummary,
  OccupiedSlotRecord,
  ServiceItem,
  ServiceName,
} from '../types';

export const WHATSAPP_BOOKING_BASE_URL = 'https://wa.link/4sw7jf';
export const WHATSAPP_DIRECT_URL = 'https://wa.link/udni6r';
export const INSTAGRAM_URL =
  'https://www.instagram.com/americanpiebarberofc?fqnt=MW54Z3ZtOWIyZmFjOA==';
export const MAPS_URL = 'https://maps.app.goo.gl/zvVQAvFeC6zpeFoa9';
export const LOGO_URL =
  'https://i.postimg.cc/rwXQ4QyJ/Emblema-Vintage-American-Pie-Barber-Shop.png';

export const CAROUSEL_IMAGES = [
  {
    url: 'https://i.postimg.cc/TPh0MSth/Whats-App-Image-2026-12-02-at-10-56-46.jpg',
    title: 'Acabamento Navalhado & Degradê Limpo',
    subtitle: 'Precisão milimétrica na régua',
  },
  {
    url: 'https://i.postimg.cc/cJ6hyjFr/Whats-App-Image-2026-12-02-at-10-56-46-(1).jpg',
    title: 'Estilo Americano Clássico',
    subtitle: 'Textura, volume e alinhamento perfeito',
  },
  {
    url: 'https://i.postimg.cc/rpzjXbfm/Whats-App-Image-2026-12-02-at-10-56-46-(2).jpg',
    title: 'Mid Fade de Alta Definição',
    subtitle: 'Transição suave e contorno marcado',
  },
  {
    url: 'https://i.postimg.cc/k5Ds3ZTX/Whats-App-Image-2026-12-02-at-10-56-46-(3).jpg',
    title: 'Visual Signature American Pie',
    subtitle: 'Atitude, personalidade e respeito ao seu estilo',
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'CORTE',
    name: 'CORTE',
    price: 25,
    description: 'Corte social ou moderno com acabamento preciso na tesoura e máquina.',
    durationMin: 30,
    eligibleForFirstCutPromo: true,
  },
  {
    id: 'BARBA',
    name: 'BARBA',
    price: 25,
    description: 'Alinhamento completo com navalha, hidratação e definição dos contornos.',
    durationMin: 30,
    eligibleForFirstCutPromo: false,
  },
  {
    id: 'CORTE + BARBA',
    name: 'CORTE + BARBA',
    price: 45,
    description: 'Combo completo cabelo e barba com valor promocional especial.',
    durationMin: 30,
    eligibleForFirstCutPromo: false,
  },
  {
    id: 'PIGMENTAÇÃO',
    name: 'PIGMENTAÇÃO',
    price: 15,
    description: 'Realce natural de contornos e preenchimento estratégico na régua.',
    durationMin: 30,
    eligibleForFirstCutPromo: false,
  },
  {
    id: 'BOTOX',
    name: 'BOTOX',
    price: 40,
    pricePrefix: 'A PARTIR DE',
    description: 'Alinhamento térmico e redução de frizz com brilho intenso.',
    durationMin: 30,
    eligibleForFirstCutPromo: false,
  },
  {
    id: 'CORTE DEGRADÊ',
    name: 'CORTE DEGRADÊ',
    price: 25,
    description: 'Fade limpo (low, mid ou high) com transição suave e navalhado.',
    durationMin: 30,
    eligibleForFirstCutPromo: true,
  },
];

export const DEFAULT_SETTINGS: BarbershopSettings = {
  businessHours: {
    start: '08:00',
    end: '19:00',
  },
  lunchBreak: {
    enabled: false,
    start: '',
    end: '',
  },
  workingDays: [1, 2, 3, 4, 5, 6], // Segunda a Sábado
  servicePrices: {
    CORTE: 25,
    BARBA: 25,
    'CORTE + BARBA': 45,
    PIGMENTAÇÃO: 15,
    BOTOX: 40,
    'CORTE DEGRADÊ': 25,
  },
  promotionSettings: {
    enabled: true,
    promoPrice: 20,
    regularPrice: 25,
    title: 'SEU PRIMEIRO CORTE POR APENAS R$ 20,00!',
  },
};

export function formatCurrencyBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  });
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '').slice(0, 13);
}

export function formatPhoneMask(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export async function hashPhone(phone: string): Promise<string> {
  const digits = normalizePhoneDigits(phone);
  const encoder = new TextEncoder();
  const data = encoder.encode(`american-pie-barber:${digits}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function buildSlotId(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function getTodayDateStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isTimeInLunchBreak(
  time: string,
  lunchBreak: BarbershopSettings['lunchBreak']
): boolean {
  if (!lunchBreak.enabled || !lunchBreak.start || !lunchBreak.end) return false;
  if (!/^\d{2}:\d{2}$/.test(lunchBreak.start) || !/^\d{2}:\d{2}$/.test(lunchBreak.end)) {
    return false;
  }
  const slotStart = timeToMinutes(time);
  const breakStart = timeToMinutes(lunchBreak.start);
  const breakEnd = timeToMinutes(lunchBreak.end);
  return slotStart >= breakStart && slotStart < breakEnd;
}

export function generateDayTimeSlots(settings: BarbershopSettings): string[] {
  const startMin = timeToMinutes(settings.businessHours.start || '08:00');
  const endMin = timeToMinutes(settings.businessHours.end || '19:00');
  const slots: string[] = [];
  // Each slot is 30 min; last slot must finish by closing time (start + 30 <= end)
  for (let m = startMin; m + 30 <= endMin; m += 30) {
    slots.push(minutesToTime(m));
  }
  return slots;
}

export function isPastTimeToday(dateStr: string, timeStr: string): boolean {
  const today = getTodayDateStr();
  if (dateStr < today) return true;
  if (dateStr > today) return false;
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  return timeToMinutes(timeStr) <= currentMins;
}

export function calculateServicesTotal(
  selectedServices: ServiceName[],
  settings: BarbershopSettings,
  promoEligibleAndActive: boolean
): { total: number; promoApplied: boolean; discountAmount: number } {
  let total = 0;
  let promoApplied = false;
  let discountAmount = 0;

  const canApplyPromo =
    promoEligibleAndActive &&
    settings.promotionSettings.enabled &&
    selectedServices.length === 1 &&
    (selectedServices[0] === 'CORTE' || selectedServices[0] === 'CORTE DEGRADÊ');

  for (const service of selectedServices) {
    const basePrice = settings.servicePrices[service] ?? 25;
    if (canApplyPromo && !promoApplied) {
      const promoPrice = settings.promotionSettings.promoPrice ?? 20;
      total += promoPrice;
      discountAmount = Math.max(0, basePrice - promoPrice);
      promoApplied = true;
    } else {
      total += basePrice;
    }
  }

  return { total, promoApplied, discountAmount };
}

export function buildWhatsAppConfirmation(params: {
  customerName: string;
  services: ServiceName[];
  appointmentDate: string;
  appointmentTime: string;
  totalPrice: number;
}): { message: string; url: string } {
  const serviceLabel = params.services.join(' + ');
  const dateLabel = formatDateBR(params.appointmentDate);
  const priceLabel = formatCurrencyBRL(params.totalPrice);

  const message = `Olá! Tudo bem? Sou ${params.customerName}.

Acabei de realizar um agendamento na American Pie Barber!

✂️ Serviço: ${serviceLabel}
📅 Data: ${dateLabel}
⏰ Horário: ${params.appointmentTime}
💰 Valor: ${priceLabel}

Gostaria de confirmar meu atendimento.`;

  const url = `${WHATSAPP_BOOKING_BASE_URL}?text=${encodeURIComponent(message)}`;
  return { message, url };
}

export function subscribeSettings(
  onData: (settings: BarbershopSettings) => void
): Unsubscribe {
  const ref = doc(db, 'settings', 'barbershop');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const raw = snap.data() as Partial<BarbershopSettings>;
        onData({
          ...DEFAULT_SETTINGS,
          ...raw,
          businessHours: { ...DEFAULT_SETTINGS.businessHours, ...(raw.businessHours || {}) },
          lunchBreak: { ...DEFAULT_SETTINGS.lunchBreak, ...(raw.lunchBreak || {}) },
          servicePrices: { ...DEFAULT_SETTINGS.servicePrices, ...(raw.servicePrices || {}) },
          promotionSettings: {
            ...DEFAULT_SETTINGS.promotionSettings,
            ...(raw.promotionSettings || {}),
          },
        });
      } else {
        onData(DEFAULT_SETTINGS);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/barbershop');
    }
  );
}

export function subscribeDateAvailability(
  dateStr: string,
  onOccupied: (slots: Record<string, OccupiedSlotRecord>) => void,
  onBlocked: (slots: Record<string, BlockedSlotRecord>) => void
): () => void {
  const occupiedQ = query(
    collection(db, 'occupiedSlots'),
    where('date', '==', dateStr)
  );
  const blockedQ = query(
    collection(db, 'blockedSlots'),
    where('date', '==', dateStr)
  );

  const unsubOccupied = onSnapshot(
    occupiedQ,
    (snap) => {
      const map: Record<string, OccupiedSlotRecord> = {};
      snap.forEach((docSnap) => {
        const data = docSnap.data() as OccupiedSlotRecord;
        map[data.time] = data;
      });
      onOccupied(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'occupiedSlots');
    }
  );

  const unsubBlocked = onSnapshot(
    blockedQ,
    (snap) => {
      const map: Record<string, BlockedSlotRecord> = {};
      snap.forEach((docSnap) => {
        const data = docSnap.data() as Omit<BlockedSlotRecord, 'slotId'>;
        map[data.time] = { ...data, slotId: docSnap.id };
      });
      onBlocked(map);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'blockedSlots');
    }
  );

  return () => {
    unsubOccupied();
    unsubBlocked();
  };
}

export async function checkPhonePromoEligibility(phone: string): Promise<{
  eligible: boolean;
  reason?: string;
}> {
  const digits = normalizePhoneDigits(phone);
  if (digits.length < 10) {
    return { eligible: false, reason: 'Informe um telefone válido com DDD.' };
  }
  const phoneHash = await hashPhone(digits);
  const path = `customerPromoUsage/${phoneHash}`;
  try {
    const snap = await getDoc(doc(db, 'customerPromoUsage', phoneHash));
    if (snap.exists()) {
      const data = snap.data() as { status?: string };
      return {
        eligible: false,
        reason:
          data.status === 'completed'
            ? 'Este número já utilizou a promoção de primeiro corte.'
            : 'Já existe um agendamento ativo usando a promoção para este número.',
      };
    }
    return { eligible: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

let lastBookingAttemptMs = 0;

export async function createAtomicAppointment(params: {
  customerName: string;
  customerPhone: string;
  services: ServiceName[];
  appointmentDate: string;
  appointmentTime: string;
  settings: BarbershopSettings;
  wantsFirstCutPromo: boolean;
  honeypotValue?: string;
}): Promise<BookingSummary> {
  if (params.honeypotValue && params.honeypotValue.trim().length > 0) {
    throw new Error('SPAM_DETECTED');
  }

  const nowMs = Date.now();
  if (nowMs - lastBookingAttemptMs < 4000) {
    throw new Error('COOLDOWN_ACTIVE');
  }

  const cleanName = params.customerName.trim().slice(0, 80);
  const cleanPhone = formatPhoneMask(params.customerPhone).slice(0, 20);
  const digits = normalizePhoneDigits(params.customerPhone);

  if (cleanName.length < 2) {
    throw new Error('INVALID_NAME');
  }
  if (digits.length < 10) {
    throw new Error('INVALID_PHONE');
  }
  if (params.services.length === 0) {
    throw new Error('NO_SERVICE');
  }
  if (isPastTimeToday(params.appointmentDate, params.appointmentTime)) {
    throw new Error('PAST_SLOT');
  }
  if (isTimeInLunchBreak(params.appointmentTime, params.settings.lunchBreak)) {
    throw new Error('LUNCH_BREAK');
  }

  const slotId = buildSlotId(params.appointmentDate, params.appointmentTime);
  const phoneHash = await hashPhone(digits);
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const appointmentId = `APB-${params.appointmentDate.replace(/-/g, '')}-${params.appointmentTime.replace(':', '')}-${randomSuffix}`;

  const appointmentRef = doc(db, 'appointments', appointmentId);
  const occupiedRef = doc(db, 'occupiedSlots', slotId);
  const blockedRef = doc(db, 'blockedSlots', slotId);
  const promoRef = doc(db, 'customerPromoUsage', phoneHash);

  let finalTotal = 0;
  let finalPromoApplied = false;

  try {
    await runTransaction(db, async (tx) => {
      const [occupiedSnap, blockedSnap, promoSnap] = await Promise.all([
        tx.get(occupiedRef),
        tx.get(blockedRef),
        tx.get(promoRef),
      ]);

      if (blockedSnap.exists()) {
        throw new Error('HORARIO_BLOQUEADO');
      }
      if (occupiedSnap.exists()) {
        throw new Error('HORARIO_OCUPADO');
      }

      const promoEligible = !promoSnap.exists() && params.wantsFirstCutPromo;
      const calc = calculateServicesTotal(params.services, params.settings, promoEligible);
      finalTotal = calc.total;
      finalPromoApplied = calc.promoApplied;

      if (params.wantsFirstCutPromo && promoSnap.exists()) {
        // Still allow booking at regular price if they want, or calculate regular price cleanly
        const regularCalc = calculateServicesTotal(params.services, params.settings, false);
        finalTotal = regularCalc.total;
        finalPromoApplied = false;
      }

      tx.set(appointmentRef, {
        appointmentId,
        slotId,
        customerName: cleanName,
        customerPhone: cleanPhone,
        phoneHash,
        services: params.services,
        promoApplied: finalPromoApplied,
        totalPrice: finalTotal,
        appointmentDate: params.appointmentDate,
        appointmentTime: params.appointmentTime,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      tx.set(occupiedRef, {
        date: params.appointmentDate,
        time: params.appointmentTime,
        appointmentId,
        createdAt: serverTimestamp(),
      });

      if (finalPromoApplied) {
        tx.set(promoRef, {
          status: 'reserved',
          appointmentId,
          updatedAt: serverTimestamp(),
        });
      }
    });
    lastBookingAttemptMs = Date.now();
  } catch (error) {
    if (
      error instanceof Error &&
      [
        'HORARIO_OCUPADO',
        'HORARIO_BLOQUEADO',
        'PAST_SLOT',
        'LUNCH_BREAK',
        'SPAM_DETECTED',
        'COOLDOWN_ACTIVE',
      ].includes(error.message)
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `appointments/${appointmentId}`);
  }

  const { message, url } = buildWhatsAppConfirmation({
    customerName: cleanName,
    services: params.services,
    appointmentDate: params.appointmentDate,
    appointmentTime: params.appointmentTime,
    totalPrice: finalTotal,
  });

  return {
    appointmentId,
    customerName: cleanName,
    customerPhone: cleanPhone,
    services: params.services,
    promoApplied: finalPromoApplied,
    totalPrice: finalTotal,
    appointmentDate: params.appointmentDate,
    appointmentTime: params.appointmentTime,
    whatsappUrl: url,
    whatsappMessage: message,
  };
}

// Admin operations
export function subscribeAllAppointments(
  onData: (items: AppointmentRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list: AppointmentRecord[] = [];
      snap.forEach((d) => {
        list.push(d.data() as AppointmentRecord);
      });
      list.sort((a, b) => {
        const cmpDate = b.appointmentDate.localeCompare(a.appointmentDate);
        if (cmpDate !== 0) return cmpDate;
        return a.appointmentTime.localeCompare(b.appointmentTime);
      });
      onData(list);
    },
    (error) => {
      if (onError && error instanceof Error) {
        onError(error);
      }
      handleFirestoreError(error, OperationType.LIST, 'appointments');
    }
  );
}

export function subscribeAllBlockedSlots(
  onData: (items: BlockedSlotRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'blockedSlots'), orderBy('date', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: BlockedSlotRecord[] = [];
      snap.forEach((d) => {
        const data = d.data() as Omit<BlockedSlotRecord, 'slotId'>;
        items.push({ ...data, slotId: d.id });
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'blockedSlots');
    }
  );
}

export async function adminUpdateAppointmentStatus(
  appointment: AppointmentRecord,
  newStatus: AppointmentStatus
): Promise<void> {
  const batch = writeBatch(db);
  const appointmentRef = doc(db, 'appointments', appointment.appointmentId);
  const occupiedRef = doc(db, 'occupiedSlots', appointment.slotId);
  const promoRef = doc(db, 'customerPromoUsage', appointment.phoneHash);

  batch.update(appointmentRef, {
    status: newStatus,
    updatedAt: serverTimestamp(),
  });

  if (newStatus === 'cancelled') {
    batch.delete(occupiedRef);
    if (appointment.promoApplied) {
      batch.delete(promoRef);
    }
  } else if (newStatus === 'completed' && appointment.promoApplied) {
    batch.set(
      promoRef,
      {
        status: 'completed',
        appointmentId: appointment.appointmentId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointment.appointmentId}`);
  }
}

export async function adminBlockSlot(
  date: string,
  time: string,
  reason: string
): Promise<void> {
  const slotId = buildSlotId(date, time);
  try {
    await setDoc(doc(db, 'blockedSlots', slotId), {
      date,
      time,
      reason: reason.trim().slice(0, 120) || 'Bloqueado pelo administrador',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `blockedSlots/${slotId}`);
  }
}

export async function adminUnblockSlot(slotId: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'blockedSlots', slotId));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blockedSlots/${slotId}`);
  }
}

export async function adminSaveSettings(settings: BarbershopSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'barbershop'), {
      businessHours: settings.businessHours,
      lunchBreak: settings.lunchBreak,
      workingDays: settings.workingDays,
      servicePrices: settings.servicePrices,
      promotionSettings: settings.promotionSettings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/barbershop');
  }
}
