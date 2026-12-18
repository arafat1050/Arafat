import { useEffect, useRef, useState } from 'react';

interface BackgroundEffectsProps {
  animationsEnabled: boolean;
  accentColor: string;
  backgroundAppearance: 'obsidian' | 'charcoal-glow' | 'minimal-black';
}

export function BackgroundEffects({
  animationsEnabled,
  accentColor,
  backgroundAppearance,
}: BackgroundEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [introDone, setIntroDone] = useState(false);

  // Brief entrance veil
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !animationsEnabled) {
      setIntroDone(true);
      return;
    }
    const timer = window.setTimeout(() => setIntroDone(true), 480);
    return () => window.clearTimeout(timer);
  }, [animationsEnabled]);

  // Custom scroll progress indicator
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(ratio);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Desktop mouse-following subtle red ambient light
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isTouch || !animationsEnabled) return;

    const handleMove = (e: MouseEvent) => {
      if (!glowRef.current) return;
      glowRef.current.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [animationsEnabled]);

  // Lightweight ambient floating particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !animationsEnabled || backgroundAppearance === 'minimal-black') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 16 : 36;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25 - 0.1,
      alpha: Math.random() * 0.45 + 0.12,
      red: Math.random() > 0.62,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.red
          ? `rgba(239, 35, 60, ${p.alpha})`
          : `rgba(255, 255, 255, ${p.alpha * 0.55})`;
        ctx.fill();
      }
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [animationsEnabled, backgroundAppearance]);

  return (
    <>
      {/* Top scroll progress indicator */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left pointer-events-none transition-transform duration-75"
        style={{
          transform: `scaleX(${scrollProgress})`,
          background: `linear-gradient(90deg, ${accentColor}, #FF5A1F)`,
        }}
      />

      {/* Quick smooth entrance screen */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[70] bg-[#050505] flex items-center justify-center pointer-events-none transition-opacity duration-500 ${
          introDone ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex flex-col items-center gap-3">
          <span className="font-signature text-2xl sm:text-3xl font-extrabold tracking-[0.1em] text-white">
            ARAFAT<span style={{ color: accentColor }}>.</span>
          </span>
          <div className="w-24 h-[2px] bg-white/10 overflow-hidden rounded-full">
            <div
              className="h-full w-full origin-left animate-pulse"
              style={{ backgroundColor: accentColor }}
            />
          </div>
        </div>
      </div>

      {/* Atmospheric ambient red light gradients */}
      {backgroundAppearance !== 'minimal-black' && (
        <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div
            className={`absolute -top-40 -right-32 w-[540px] h-[540px] rounded-full blur-[140px] opacity-20 ${
              animationsEnabled ? 'animate-gradient-drift' : ''
            }`}
            style={{ background: `radial-gradient(circle, ${accentColor}, transparent 70%)` }}
          />
          <div
            className="absolute top-[45%] -left-48 w-[460px] h-[460px] rounded-full blur-[140px] opacity-12"
            style={{ background: 'radial-gradient(circle, #FF5A1F, transparent 70%)' }}
          />
        </div>
      )}

      {/* Desktop cursor-following subtle red rim light */}
      {animationsEnabled && backgroundAppearance !== 'minimal-black' && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="hidden lg:block fixed top-0 left-0 w-[480px] h-[480px] rounded-full pointer-events-none z-0 opacity-[0.07] blur-[90px] transition-transform duration-300 ease-out"
          style={{
            background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)`,
            transform: 'translate3d(-999px, -999px, 0)',
          }}
        />
      )}

      {/* Floating particles */}
      {animationsEnabled && backgroundAppearance !== 'minimal-black' && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 opacity-75"
        />
      )}
    </>
  );
}
