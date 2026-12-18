import { useEffect, useRef, useState } from 'react';

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  animationsEnabled?: boolean;
}

export function RevealSection({
  children,
  className = '',
  animationsEnabled = true,
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(!animationsEnabled);

  useEffect(() => {
    if (!animationsEnabled) {
      setVisible(true);
      return;
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [animationsEnabled]);

  return (
    <div
      ref={ref}
      className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
