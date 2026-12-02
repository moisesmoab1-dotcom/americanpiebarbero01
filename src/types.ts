import type { Timestamp } from 'firebase/firestore';

export type ServiceName =
  | 'CORTE'
  | 'BARBA'
  | 'CORTE + BARBA'
  | 'PIGMENTAÇÃO'
  | 'BOTOX'
  | 'CORTE DEGRADÊ';

export interface ServiceItem {
  id: ServiceName;
  name: ServiceName;
  price: number;
  pricePrefix?: string;
  description: string;
  durationMin: number;
  eligibleForFirstCutPromo?: boolean;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface AppointmentRecord {
  appointmentId: string;
  slotId: string;
  customerName: string;
  customerPhone: string;
  phoneHash: string;
  services: ServiceName[];
  promoApplied: boolean;
  totalPrice: number;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // HH:MM
  status: AppointmentStatus;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface OccupiedSlotRecord {
  date: string;
  time: string;
  appointmentId: string;
  createdAt?: Timestamp | Date | null;
}

export interface BlockedSlotRecord {
  slotId: string;
  date: string;
  time: string;
  reason: string;
  createdAt?: Timestamp | Date | null;
}

export interface BarbershopSettings {
  businessHours: {
    start: string;
    end: string;
  };
  lunchBreak: {
    enabled: boolean;
    start: string;
    end: string;
  };
  workingDays: number[]; // 0=Dom, 1=Seg .. 6=Sáb
  servicePrices: Record<ServiceName, number>;
  promotionSettings: {
    enabled: boolean;
    promoPrice: number;
    regularPrice: number;
    title: string;
  };
  updatedAt?: Timestamp | Date | null;
}

export interface BookingSummary {
  appointmentId: string;
  customerName: string;
  customerPhone: string;
  services: ServiceName[];
  promoApplied: boolean;
  totalPrice: number;
  appointmentDate: string;
  appointmentTime: string;
  whatsappUrl: string;
  whatsappMessage: string;
}
