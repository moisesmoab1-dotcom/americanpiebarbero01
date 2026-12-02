import React from 'react';
import type { ServiceName } from '../types';

interface IconProps {
  className?: string;
}

export const Icon3DCorte: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="bladeGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="50%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id="neonRing" x1="12" y1="36" x2="52" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
      <radialGradient id="pedestalBlue" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#00A3FF" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#00A3FF" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="32" cy="34" r="26" fill="url(#pedestalBlue)" />
    <path d="M18 12L44 42L40 46L14 16C13 14.5 16 10.5 18 12Z" fill="url(#bladeGrad)" stroke="#CBD5E1" strokeWidth="1" />
    <path d="M46 12L20 42L24 46L50 16C51 14.5 48 10.5 46 12Z" fill="url(#bladeGrad)" stroke="#E2E8F0" strokeWidth="1" />
    <circle cx="19" cy="48" r="8" stroke="url(#neonRing)" strokeWidth="4.5" fill="#0B1120" />
    <circle cx="45" cy="48" r="8" stroke="url(#neonRing)" strokeWidth="4.5" fill="#0B1120" />
    <circle cx="32" cy="30" r="3" fill="#00A3FF" stroke="#E0F2FE" strokeWidth="1.2" />
  </svg>
);

export const Icon3DBarba: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="razorHandle" x1="10" y1="36" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="50%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="razorSteel" x1="14" y1="10" x2="54" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="52" rx="22" ry="5" fill="#00A3FF" fillOpacity="0.18" />
    <path d="M16 24L49 11L53 20L21 32C17 33 14 27 16 24Z" fill="url(#razorSteel)" stroke="#F8FAFC" strokeWidth="1" />
    <path d="M15 30L46 44C49 45.5 51 49.5 48 52C45.5 54 41 52.5 38 50L13 35C11 33.5 12.5 29 15 30Z" fill="url(#razorHandle)" stroke="#7DD3FC" strokeWidth="1.2" />
    <circle cx="17" cy="32" r="2.6" fill="#E0F2FE" />
  </svg>
);

export const Icon3DCombo: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="crownGrad" x1="10" y1="14" x2="54" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7DD3FC" />
        <stop offset="45%" stopColor="#00A3FF" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
      <linearGradient id="chromeTrim" x1="12" y1="42" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="25" fill="#00A3FF" fillOpacity="0.14" />
    <path
      d="M12 40L10 21L22 30L32 14L42 30L54 21L52 40H12Z"
      fill="url(#crownGrad)"
      stroke="#BAE6FD"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <rect x="12" y="42" width="40" height="7" rx="3.5" fill="url(#chromeTrim)" />
    <circle cx="32" cy="13" r="3" fill="#F8FAFC" />
    <circle cx="10" cy="20" r="2.5" fill="#38BDF8" />
    <circle cx="54" cy="20" r="2.5" fill="#38BDF8" />
  </svg>
);

export const Icon3DPigmentacao: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="dropGrad" x1="20" y1="12" x2="46" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="60%" stopColor="#1D4ED8" />
        <stop offset="100%" stopColor="#090D16" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="54" rx="18" ry="4" fill="#00A3FF" fillOpacity="0.22" />
    <path
      d="M32 10C32 10 48 28 48 39C48 47.8 40.8 54 32 54C23.2 54 16 47.8 16 39C16 28 32 10 32 10Z"
      fill="url(#dropGrad)"
      stroke="#7DD3FC"
      strokeWidth="1.5"
    />
    <path
      d="M25 36C24.5 41 27 45 31 46.5"
      stroke="#E0F2FE"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const Icon3DBotox: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="bottleGrad" x1="18" y1="18" x2="46" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0EA5E9" />
        <stop offset="50%" stopColor="#1E40AF" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="capGrad" x1="24" y1="8" x2="40" y2="18" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#64748B" />
      </linearGradient>
    </defs>
    <rect x="24" y="10" width="16" height="8" rx="2" fill="url(#capGrad)" />
    <rect x="27" y="18" width="10" height="4" fill="#94A3B8" />
    <rect x="18" y="22" width="28" height="32" rx="6" fill="url(#bottleGrad)" stroke="#7DD3FC" strokeWidth="1.4" />
    <rect x="23" y="30" width="18" height="14" rx="2" fill="#050811" fillOpacity="0.65" stroke="#38BDF8" strokeWidth="0.9" />
    <path d="M27 37H37M32 32V42" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const Icon3DDegrade: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="clipperBody" x1="18" y1="16" x2="46" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="55%" stopColor="#1D4ED8" />
        <stop offset="100%" stopColor="#090E1A" />
      </linearGradient>
      <linearGradient id="clipperHead" x1="20" y1="8" x2="44" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>
    <path d="M21 10H43V18H21V10Z" fill="url(#clipperHead)" stroke="#E2E8F0" strokeWidth="1" />
    <path d="M24 10V14M28 10V14M32 10V14M36 10V14M40 10V14" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="20" y="18" width="24" height="36" rx="8" fill="url(#clipperBody)" stroke="#7DD3FC" strokeWidth="1.4" />
    <rect x="28" y="26" width="8" height="14" rx="4" fill="#090D16" stroke="#38BDF8" strokeWidth="1.2" />
    <circle cx="32" cy="31" r="2" fill="#00A3FF" />
  </svg>
);

export const Icon3DLocation: React.FC<IconProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="pinGrad" x1="16" y1="8" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="55%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="56" rx="16" ry="4" fill="#00A3FF" fillOpacity="0.28" />
    <path
      d="M32 8C21.5 8 13 16.5 13 27C13 40.5 32 55 32 55C32 55 51 40.5 51 27C51 16.5 42.5 8 32 8Z"
      fill="url(#pinGrad)"
      stroke="#BAE6FD"
      strokeWidth="1.5"
    />
    <circle cx="32" cy="26" r="8" fill="#050811" stroke="#7DD3FC" strokeWidth="2" />
    <circle cx="32" cy="26" r="3" fill="#38BDF8" />
  </svg>
);

export const Icon3DInstagram: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="ig3d" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="55%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E293B" />
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="36" height="36" rx="10" fill="url(#ig3d)" stroke="#7DD3FC" strokeWidth="1.5" />
    <circle cx="24" cy="24" r="8" stroke="#F8FAFC" strokeWidth="2.5" />
    <circle cx="34" cy="14" r="2" fill="#F8FAFC" />
  </svg>
);

export const Icon3DWhatsApp: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="wa3d" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="60%" stopColor="#059669" />
        <stop offset="100%" stopColor="#064E3B" />
      </linearGradient>
    </defs>
    <path
      d="M24 6C14.1 6 6 13.8 6 23.5C6 27.1 7.1 30.5 9 33.3L7 41L15 39C17.7 40.3 20.8 41 24 41C33.9 41 42 33.2 42 23.5C42 13.8 33.9 6 24 6Z"
      fill="url(#wa3d)"
      stroke="#A7F3D0"
      strokeWidth="1.5"
    />
    <path
      d="M18.5 16.5C18.1 15.8 17.5 15.8 17 16C16.2 16.3 15 17.4 15 19.3C15 21.6 16.8 24.4 19.4 27C22 29.6 25 31.3 27.7 31.3C29.6 31.3 30.7 30.1 31 29.3C31.2 28.8 31.2 28.2 30.5 27.8L28.2 26.7C27.7 26.4 27.2 26.5 26.8 27L25.8 28.1C25.5 28.4 25 28.5 24.6 28.3C23.1 27.6 20.7 25.3 19.9 23.7C19.7 23.3 19.8 22.8 20.1 22.5L21.1 21.4C21.5 21 21.6 20.5 21.3 20L20.1 17.7L18.5 16.5Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const Icon3DPromoBadge: React.FC<IconProps> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="shieldNeon" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="50%" stopColor="#00A3FF" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <path
      d="M32 6L52 14V30C52 43 43.2 52.8 32 58C20.8 52.8 12 43 12 30V14L32 6Z"
      fill="url(#shieldNeon)"
      stroke="#E0F2FE"
      strokeWidth="1.5"
    />
    <path
      d="M32 17L35.4 24.6L43.6 25.5L37.4 31.1L39.2 39.2L32 34.9L24.8 39.2L26.6 31.1L20.4 25.5L28.6 24.6L32 17Z"
      fill="#F8FAFC"
    />
  </svg>
);

export function getServiceIcon3D(service: ServiceName, className?: string) {
  switch (service) {
    case 'CORTE':
      return <Icon3DCorte className={className} />;
    case 'BARBA':
      return <Icon3DBarba className={className} />;
    case 'CORTE + BARBA':
      return <Icon3DCombo className={className} />;
    case 'PIGMENTAÇÃO':
      return <Icon3DPigmentacao className={className} />;
    case 'BOTOX':
      return <Icon3DBotox className={className} />;
    case 'CORTE DEGRADÊ':
      return <Icon3DDegrade className={className} />;
  }
}
