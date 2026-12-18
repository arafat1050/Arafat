import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Mail } from 'lucide-react';
import type { SiteContent } from '../types/portfolio';
import { resolveAssetUrl } from '../utils/assetUrl';

interface HeroSectionProps {
  content: SiteContent;
  accentColor: string;
  animationsEnabled: boolean;
}

const TYPED_ROLES = [
  'Digital Creator',
  'Web Enthusiast',
  'Video Editor',
  'Writer & Poet',
  'Digital Explorer',
];

export function HeroSection({ content, accentColor, animationsEnabled }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState(TYPED_ROLES[0]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [portraitOffset, setPortraitOffset] = useState({ x: 0, y: 0 });
  const [imgError, setImgError] = useState(false);

  // Smooth role typing animation
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !animationsEnabled) {
      setTypedText(TYPED_ROLES[0]);
      return;
    }

    const currentRole = TYPED_ROLES[roleIndex];
    const speed = isDeleting ? 42 : 78;

    const timer = window.setTimeout(() => {
      if (!isDeleting && typedText === currentRole) {
        window.setTimeout(() => setIsDeleting(true), 1400);
        return;
      }
      if (isDeleting && typedText === '') {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % TYPED_ROLES.length);
        return;
      }
      const nextLength = typedText.length + (isDeleting ? -1 : 1);
      setTypedText(currentRole.slice(0, nextLength));
    }, speed);

    return () => window.clearTimeout(timer);
  }, [typedText, isDeleting, roleIndex, animationsEnabled]);

  // Subtle portrait parallax on desktop pointer
  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!animationsEnabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPortraitOffset({ x: nx * 14, y: ny * 10 });
  };

  const nameParts = content.fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'ARAFAT';
  const lastName = nameParts.slice(1).join(' ') || 'HOSSAIN';

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={() => setPortraitOffset({ x: 0, y: 0 })}
      className="relative min-h-[calc(100vh-4rem)] flex items-center py-12 lg:py-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left column: Typographic presence */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-mono-tabular tracking-[0.2em] text-zinc-400">
              <span>{content.heroKicker || 'PORTFOLIO · 2026'}</span>
              <span aria-hidden="true" className="text-zinc-600">
                /
              </span>
              <span style={{ color: accentColor }} className="font-medium">
                {typedText}
                <span className="inline-block w-[2px] h-3.5 ml-0.5 align-middle animate-pulse bg-current" />
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-lg sm:text-xl text-slate-600 dark:text-zinc-300 font-medium">
                Hello, I&apos;m
              </p>
              <h1
                className="font-signature font-extrabold tracking-[0.05em] leading-[1.02] text-slate-950 dark:text-white max-w-2xl"
                style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.1rem)', textWrap: 'balance' }}
              >
                <span className="block">
                  {firstName.toUpperCase().split('').map((ch, idx) => (
                    <span
                      key={`fn-${idx}`}
                      className={animationsEnabled ? 'animate-char-reveal' : ''}
                      style={
                        animationsEnabled
                          ? { animationDelay: `${idx * 35}ms` }
                          : undefined
                      }
                    >
                      {ch}
                    </span>
                  ))}
                </span>
                <span
                  className="block bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(105deg, ${accentColor} 0%, #FF5A1F 55%, #FFFFFF 120%)`,
                  }}
                >
                  {lastName.toUpperCase().split('').map((ch, idx) => (
                    <span
                      key={`ln-${idx}`}
                      className={animationsEnabled ? 'animate-char-reveal' : ''}
                      style={
                        animationsEnabled
                          ? { animationDelay: `${(firstName.length + idx) * 35}ms` }
                          : undefined
                      }
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
              </h1>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-xl leading-relaxed">
              {content.professionalTitle}
            </p>

            <p className="font-editorial italic text-xl sm:text-2xl text-slate-800 dark:text-zinc-100 max-w-xl">
              &ldquo;{content.mainTagline}&rdquo;
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group relative inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-white overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                style={{
                  backgroundColor: accentColor,
                  boxShadow: `0 12px 32px -8px ${accentColor}`,
                }}
              >
                <span className="relative z-10">Explore My Work</span>
                <ArrowRight className="w-4 h-4 relative z-10 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-900 dark:text-white glass-panel hover:border-white/25 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <Mail className="w-4 h-4" style={{ color: accentColor }} />
                <span>Contact Me</span>
              </button>
            </div>
          </div>

          {/* Right column: Full 16:9 personal image with crimson neon rim */}
          <div className="lg:col-span-7 flex items-center justify-center">
            <div
              className={`relative w-full aspect-video transition-transform duration-300 ease-out ${
                animationsEnabled ? 'animate-float-slow' : ''
              }`}
              style={{
                transform: `translate3d(${portraitOffset.x}px, ${portraitOffset.y}px, 0)`,
              }}
            >
              {/* Crimson neon ambient aura behind frame */}
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-3xl opacity-45 blur-2xl pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 55% 40%, ${accentColor}66, transparent 70%)`,
                }}
              />

              {/* Animated neon border wrapper */}
              <div className="neon-border-wrap w-full h-full rounded-2xl p-[1.5px]">
                <div className="relative w-full h-full rounded-[14.5px] overflow-hidden bg-[#050505]">
                  {!imgError && content.heroImageUrl ? (
                    <img
                      src={resolveAssetUrl(content.heroImageUrl)}
                      alt="Arafat Hossain — Digital Creator and Web Enthusiast 16:9 showcase"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#141418] to-[#08080A] p-8 text-center">
                      <span className="font-display text-3xl font-bold text-white">
                        {content.fullName}
                      </span>
                      <span className="text-xs text-zinc-400 mt-2">
                        {content.secondaryTagline}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="mt-10 lg:mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => scrollTo('about')}
            aria-label="Scroll to About section"
            className="inline-flex flex-col items-center gap-1.5 text-xs tracking-widest text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <span>Scroll</span>
            <ArrowDown className="w-4 h-4 animate-bounce" style={{ color: accentColor }} />
          </button>
        </div>
      </div>
    </section>
  );
}
