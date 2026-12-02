import React, { useEffect, useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Scissors, Sparkles, Star } from 'lucide-react';
import { CAROUSEL_IMAGES, LOGO_URL } from '../lib/bookingService';
import { Icon3DPromoBadge } from './Icons3D';

interface HeroAndCarouselProps {
  onBookNow: () => void;
  onClaimPromo: () => void;
  promoPrice: number;
  regularPrice: number;
}

export const HeroAndCarousel: React.FC<HeroAndCarouselProps> = ({
  onBookNow,
  onClaimPromo,
  promoPrice,
  regularPrice,
}) => {
  const [logoError, setLogoError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + CAROUSEL_IMAGES.length) % CAROUSEL_IMAGES.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
  };

  return (
    <>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 px-4 sm:px-6 border-b border-white/10">
        {/* Atmospheric Neon Blue Radial Spotlight */}
        <div
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[440px] rounded-full bg-[#00A3FF]/15 blur-[130px]"
          aria-hidden="true"
        />
        <div className="max-w-5xl mx-auto relative z-10 flex flex-col items-center text-center">
          {/* Subtle American Stars Accent */}
          <div className="flex items-center gap-3 text-[#38BDF8]/80 mb-5" aria-hidden="true">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="h-[2px] w-14 american-hairline rounded-full" />
            <Star className="w-4 h-4 fill-current text-white" />
            <span className="h-[2px] w-14 american-hairline rounded-full" />
            <Star className="w-3.5 h-3.5 fill-current text-red-500" />
          </div>

          {/* Mandatory Official Logo PNG Centered at Top */}
          <div className="relative mb-7 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full bg-[#00A3FF]/20 blur-2xl scale-90"
              aria-hidden="true"
            />
            {!logoError ? (
              <img
                src={LOGO_URL}
                alt="American Pie Barber Shop Emblema Oficial"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="relative w-56 h-56 sm:w-72 sm:h-72 object-contain drop-shadow-[0_14px_34px_rgba(0,163,255,0.35)]"
              />
            ) : (
              <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-[#0C1220] border border-[#00A3FF]/40 flex flex-col items-center justify-center p-6">
                <Scissors className="w-12 h-12 text-[#00A3FF] mb-3" />
                <span className="font-display text-2xl font-extrabold tracking-wider text-white">
                  AMERICAN PIE BARBER
                </span>
              </div>
            )}
          </div>

          {/* Main Headline */}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.06] text-balance">
            💈 SEU ESTILO MERECE RESPEITO.{' '}
            <span className="text-[#00A3FF] drop-shadow-[0_0_24px_rgba(0,163,255,0.45)]">
              SEU VISUAL MERECE AMERICAN PIE!
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            &ldquo;Muito mais que um corte, uma experiência de estilo, atitude e personalidade.
            Aqui você sai na régua! 🔥✂️&rdquo;
          </p>

          {/* Subtle unboxed info row */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-400">
            <span>Segunda a Sábado</span>
            <span aria-hidden="true">·</span>
            <span>08h às 19h</span>
            <span aria-hidden="true">·</span>
            <span>Reserva Online Instantânea</span>
          </div>

          {/* Primary Hero CTA */}
          <div className="mt-8">
            <button
              type="button"
              onClick={onBookNow}
              className="min-h-[52px] px-8 py-4 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#00A3FF] to-[#38BDF8] text-slate-950 font-display text-xl sm:text-2xl font-extrabold tracking-wider uppercase neon-glow-btn transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98] inline-flex items-center gap-3 cursor-pointer"
            >
              <CalendarCheck className="w-6 h-6" />
              <span>AGENDAR MEU HORÁRIO</span>
            </button>
          </div>
        </div>
      </section>

      {/* AUTOMATIC HAIRCUT CAROUSEL SECTION */}
      <section id="cortes" className="py-12 sm:py-16 px-4 sm:px-6 bg-[#080A0F] border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#00A3FF] mb-1">
                Galeria de Resultados
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Cortes na Régua & Acabamento Vintage
              </h2>
            </div>
            <p className="text-sm text-slate-400">
              Troca automática a cada 3 segundos · Deslize ou use as setas
            </p>
          </div>

          {/* Carousel Frame: uses object-contain so haircuts are NEVER cropped */}
          <div
            className="relative rounded-2xl bg-[#050507] border border-[#00A3FF]/25 overflow-hidden neon-border-blue"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="relative h-[380px] sm:h-[480px] lg:h-[520px] w-full overflow-hidden">
              {CAROUSEL_IMAGES.map((item, index) => {
                const isActive = index === activeSlide;
                return (
                  <div
                    key={item.url}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-all duration-700 ease-out flex items-center justify-center ${
                      isActive
                        ? 'opacity-100 scale-100 z-10'
                        : 'opacity-0 scale-[0.98] z-0 pointer-events-none'
                    }`}
                  >
                    {/* Blurred ambient backdrop using the same photo */}
                    {!failedImages[index] && (
                      <img
                        src={item.url}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 scale-110"
                      />
                    )}

                    {/* Full uncropped haircut photograph */}
                    {!failedImages[index] ? (
                      <img
                        src={item.url}
                        alt={`${item.title} — American Pie Barber`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [index]: true }))
                        }
                        className="relative z-10 max-h-full max-w-full w-auto h-full object-contain rounded-xl p-2 sm:p-4"
                      />
                    ) : (
                      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1220] to-[#050507] p-8 text-center">
                        <Scissors className="w-14 h-14 text-[#00A3FF] mb-3" />
                        <p className="font-display text-2xl font-bold text-white">{item.title}</p>
                        <p className="text-sm text-slate-400 mt-1">{item.subtitle}</p>
                      </div>
                    )}

                    {/* Bottom Contrast Scrim & Caption */}
                    <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-5 pt-12 flex items-end justify-between gap-4">
                      <div>
                        <p className="font-display text-xl sm:text-2xl font-bold text-white tracking-wide">
                          {item.title}
                        </p>
                        <p className="text-xs sm:text-sm text-[#7DD3FC]">{item.subtitle}</p>
                      </div>
                      <span className="font-mono-num text-xs text-slate-300 shrink-0">
                        {String(index + 1).padStart(2, '0')} / {String(CAROUSEL_IMAGES.length).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Manual Navigation Arrows */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Corte anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/70 border border-white/20 text-white hover:border-[#00A3FF] hover:text-[#38BDF8] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Próximo corte"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/70 border border-white/20 text-white hover:border-[#00A3FF] hover:text-[#38BDF8] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Position Indicators */}
            <div className="bg-[#050507] border-t border-white/10 px-4 py-3 flex items-center justify-center gap-2.5">
              {CAROUSEL_IMAGES.map((item, index) => {
                const active = index === activeSlide;
                return (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Ver foto ${index + 1}`}
                    className={`min-h-[24px] px-1 flex items-center cursor-pointer`}
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-300 ${
                        active ? 'w-8 bg-[#00A3FF]' : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PROMOTION SECTION */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-[#050507] border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="relative rounded-2xl bg-gradient-to-br from-[#0A101D] via-[#070B14] to-[#050507] border border-[#00A3FF]/40 p-6 sm:p-10 overflow-hidden neon-border-blue">
            <div
              className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[#00A3FF]/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <div className="w-20 h-20 rounded-2xl bg-[#050811] border border-[#00A3FF]/30 flex items-center justify-center shrink-0">
                  <Icon3DPromoBadge className="w-14 h-14" />
                </div>
                <div>
                  <p className="text-sm font-bold tracking-wider uppercase text-[#38BDF8] mb-1">
                    🔥 PROMOÇÃO ESPECIAL!
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight text-balance">
                    SEU PRIMEIRO CORTE POR APENAS{' '}
                    <span className="text-[#00A3FF]">
                      R$ {promoPrice.toFixed(2).replace('.', ',')}!
                    </span>
                  </h2>
                  <p className="mt-2 text-base sm:text-lg text-slate-300">
                    De{' '}
                    <span className="line-through text-slate-500 font-mono-num">
                      R$ {regularPrice.toFixed(2).replace('.', ',')}
                    </span>{' '}
                    por{' '}
                    <span className="font-bold text-white font-mono-num">
                      R$ {promoPrice.toFixed(2).replace('.', ',')}
                    </span>
                    .
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-xl">
                    Válida somente para o 1º corte do cliente (1x por número de telefone). Não
                    acumulável com combos ou outras promoções.
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={onClaimPromo}
                  className="w-full lg:w-auto min-h-[52px] px-7 py-3.5 rounded-xl bg-[#00A3FF] text-slate-950 font-display text-xl font-extrabold tracking-wider uppercase hover:bg-[#38BDF8] transition-all neon-glow-btn active:scale-[0.98] inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>QUERO APROVEITAR!</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
