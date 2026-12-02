/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Database, AlertTriangle } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroAndCarousel } from './components/HeroAndCarousel';
import { ServicesSection } from './components/ServicesSection';
import { BookingSystem } from './components/BookingSystem';
import { InfoAndLocation } from './components/InfoAndLocation';
import { AdminDashboard } from './components/AdminDashboard';
import { DEFAULT_SETTINGS, subscribeSettings } from './lib/bookingService';
import { isFirebaseConfigured, testFirestoreConnection } from './lib/firebase';
import type { BarbershopSettings, ServiceName } from './types';

function MainApp() {
  const [activeView, setActiveView] = useState<'home' | 'admin'>('home');
  const [settings, setSettings] = useState<BarbershopSettings>(DEFAULT_SETTINGS);
  const [selectedServices, setSelectedServices] = useState<ServiceName[]>([]);
  const [wantsFirstCutPromo, setWantsFirstCutPromo] = useState(false);
  const [firebaseOfflineWarning, setFirebaseOfflineWarning] = useState<string>('');

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    testFirestoreConnection().then((res) => {
      if (!res.ok && res.message) {
        setFirebaseOfflineWarning(res.message);
      }
    });

    const unsub = subscribeSettings((newSettings) => {
      setSettings(newSettings);
    });
    return () => unsub();
  }, []);

  const scrollToBooking = () => {
    setActiveView('home');
    window.setTimeout(() => {
      document.getElementById('agendamento')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleToggleService = (service: ServiceName) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service]
    );
  };

  const handleClaimPromo = () => {
    setWantsFirstCutPromo(true);
    setSelectedServices(['CORTE']);
    scrollToBooking();
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen bg-[#050507] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-2xl bg-[#0B0E16] border border-[#00A3FF]/40 p-8 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#00A3FF]/15 border border-[#00A3FF]/40 flex items-center justify-center">
            <Database className="w-6 h-6 text-[#00A3FF]" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Conectar Projeto ao Firebase
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Para habilitar o agendamento em tempo real sem reservas duplicadas, conecte este
            aplicativo a um projeto Firebase com Cloud Firestore e Authentication habilitados.
          </p>
          <ol className="list-decimal list-inside text-xs sm:text-sm text-slate-400 space-y-1.5">
            <li>Crie um projeto no Console do Firebase.</li>
            <li>Ative o Cloud Firestore e o provedor Google no Firebase Authentication.</li>
            <li>Adicione as credenciais Web em firebase-applet-config.json e publique firestore.rules.</li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 flex flex-col">
      <Header
        activeView={activeView}
        onSwitchView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBookClick={scrollToBooking}
      />

      {firebaseOfflineWarning && (
        <div className="bg-amber-500/15 border-b border-amber-400/40 px-4 py-2.5 text-xs text-amber-200 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{firebaseOfflineWarning}</span>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'home' ? (
          <>
            <HeroAndCarousel
              onBookNow={scrollToBooking}
              onClaimPromo={handleClaimPromo}
              promoPrice={settings.promotionSettings.promoPrice}
              regularPrice={settings.promotionSettings.regularPrice}
            />
            <ServicesSection
              settings={settings}
              selectedServices={selectedServices}
              onToggleService={handleToggleService}
              wantsFirstCutPromo={wantsFirstCutPromo}
              onProceedToBooking={scrollToBooking}
            />
            <BookingSystem
              settings={settings}
              selectedServices={selectedServices}
              onToggleService={handleToggleService}
              wantsFirstCutPromo={wantsFirstCutPromo}
              onSetWantsFirstCutPromo={setWantsFirstCutPromo}
              onResetSelection={() => {
                setSelectedServices([]);
                setWantsFirstCutPromo(false);
              }}
            />
            <InfoAndLocation
              onOpenAdmin={() => {
                setActiveView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        ) : (
          <AdminDashboard
            settings={settings}
            onBackHome={() => {
              setActiveView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
