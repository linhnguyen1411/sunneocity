import { SiteSettings } from '../types';
import { Button } from './ui/button';
import { motion } from 'motion/react';

interface HeroProps {
  settings: SiteSettings | null;
  titleOverride?: string;
  subtitleOverride?: string;
  imageUrlOverride?: string;
  primaryCtaHref?: string;
  primaryCtaLabel?: string;
  size?: 'full' | 'compact';
  showPrimaryButton?: boolean;
  showConsultButton?: boolean;
}

export default function Hero({
  settings,
  titleOverride,
  subtitleOverride,
  imageUrlOverride,
  primaryCtaHref = '#overview',
  primaryCtaLabel = 'Xem dự án',
  size = 'full',
  showPrimaryButton,
  showConsultButton,
}: HeroProps) {
  const bg =
    imageUrlOverride?.trim() ||
    settings?.heroImageUrl?.trim() ||
    'https://picsum.photos/seed/danang/1920/1080';
  const canShowPrimary = showPrimaryButton ?? (settings?.showHeroPrimaryButton !== false);
  const canShowConsult = showConsultButton ?? (settings?.showHeroConsultButton !== false);
  const rawZalo = settings?.zaloUrl?.trim() ?? '';
  let consultHref = '#contact';
  let consultExternal = false;
  if (rawZalo) {
    if (rawZalo.startsWith('#')) {
      consultHref = rawZalo;
    } else if (/^(https?:|tel:|mailto:)/i.test(rawZalo)) {
      consultHref = rawZalo;
      consultExternal = /^https?:/i.test(rawZalo);
    } else if (rawZalo.startsWith('//')) {
      consultHref = `https:${rawZalo}`;
      consultExternal = true;
    } else {
      consultHref = `https://${rawZalo}`;
      consultExternal = true;
    }
  }
  const isCompact = size === 'compact';
  return (
    <section className={`relative flex items-center justify-center overflow-hidden ${isCompact ? 'min-h-[52vh] py-16' : 'h-screen'}`}>
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={bg}
          alt="Da Nang Skyline"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-800/25 via-sky-900/15 to-blue-950/20 backdrop-blur-[1px]" />
      </div>

      <div className={`relative z-10 mx-auto px-6 text-center text-white ${isCompact ? 'max-w-4xl' : 'max-w-5xl'}`}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className={`${isCompact ? 'text-3xl md:text-5xl' : 'text-5xl md:text-7xl'} font-bold mb-6 tracking-tight leading-tight`}>
            {titleOverride?.trim() ||
              settings?.heroTitle ||
              'Kiệt Tác Nghỉ Dưỡng Nam Đà Nẵng'}
          </h1>
          <p className={`${isCompact ? 'text-lg md:text-xl mb-8' : 'text-xl md:text-2xl mb-10'} text-white/90 max-w-3xl mx-auto font-light leading-relaxed`}>
            {subtitleOverride?.trim() ||
              settings?.heroSubtitle ||
              'Khám phá không gian sống đẳng cấp thượng lưu tại các dự án trọng điểm của Sun Property.'}
          </p>
          {canShowPrimary || canShowConsult ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {canShowPrimary ? (
                <Button
                  size="lg"
                  asChild
                  className={`bg-sky-500 hover:bg-sky-600 text-white shadow-lg shadow-sky-900/20 ${isCompact ? 'text-base px-6 h-12' : 'text-lg px-8 h-14'} border-0`}
                >
                  <a href={primaryCtaHref}>{primaryCtaLabel}</a>
                </Button>
              ) : null}
              {canShowConsult ? (
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className={`bg-white/25 backdrop-blur-md border-white/50 hover:bg-white/40 ${isCompact ? 'text-base px-6 h-12' : 'text-lg px-8 h-14'} text-white`}
                >
                  <a
                    href={consultHref}
                    {...(consultExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    Tư vấn ngay
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
        </motion.div>
      </div>

      {/* Decorative Elements */}
      {!isCompact ? (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white rounded-full" />
          </div>
        </div>
      ) : null}
    </section>
  );
}
