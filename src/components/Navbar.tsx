import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { VisibleSections } from '../types/portfolio';

interface NavbarProps {
  logoText: string;
  accentColor: string;
  visibleSections: VisibleSections;
}

export function Navbar({ logoText, accentColor, visibleSections }: NavbarProps) {
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home', show: true },
    { id: 'about', label: 'About', show: visibleSections.about },
    { id: 'skills', label: 'Skills', show: visibleSections.skills },
    { id: 'projects', label: 'Projects', show: visibleSections.projects },
    { id: 'services', label: 'Services', show: visibleSections.services },
    { id: 'gallery', label: 'Gallery', show: visibleSections.gallery },
    { id: 'contact', label: 'Contact', show: visibleSections.contact },
  ].filter((item) => item.show);

  useEffect(() => {
    const sections = navLinks
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [navLinks.length]);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 glass-nav h-16">
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('home');
          }}
          className="font-signature text-xl sm:text-2xl font-extrabold tracking-[0.08em] text-slate-900 dark:text-white whitespace-nowrap shrink-0 group transition-transform duration-200 hover:scale-[1.02]"
        >
          {logoText.replace(/\.$/, '')}
          <span
            className="inline-block transition-transform duration-200 group-hover:scale-125"
            style={{ color: accentColor }}
          >
            .
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.id);
                }}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                  style={{ backgroundColor: accentColor }}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + Mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('contact');
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-lg text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: accentColor,
              boxShadow: `0 0 24px -4px ${accentColor}`,
            }}
          >
            Let&apos;s Talk
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-300/60 dark:border-white/10 text-slate-800 dark:text-zinc-200 hover:bg-white/5 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden glass-panel border-t border-white/10 px-6 py-5 space-y-2">
          {navLinks.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.id);
                }}
                className={`flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-600 dark:text-zinc-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    className="w-6 h-[2px] rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                )}
              </a>
            );
          })}
          <div className="pt-2">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contact');
              }}
              className="flex items-center justify-center w-full py-3 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: accentColor }}
            >
              Let&apos;s Talk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
