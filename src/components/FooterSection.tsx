import { ArrowUp, Lock } from 'lucide-react';
import type { SiteContent } from '../types/portfolio';
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  TelegramIcon,
  WhatsAppIcon,
} from './IconResolver';

interface FooterSectionProps {
  content: SiteContent;
  accentColor: string;
  onNavigateAdmin: () => void;
}

export function FooterSection({
  content,
  accentColor,
  onNavigateAdmin,
}: FooterSectionProps) {
  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const socials = [
    { label: 'Facebook', url: content.facebookUrl, icon: <FacebookIcon className="w-4 h-4" /> },
    { label: 'Instagram', url: content.instagramUrl, icon: <InstagramIcon className="w-4 h-4" /> },
    { label: 'Telegram', url: content.telegramUrl, icon: <TelegramIcon className="w-4 h-4" /> },
    { label: 'WhatsApp', url: content.whatsappUrl, icon: <WhatsAppIcon className="w-4 h-4" /> },
    { label: 'GitHub', url: content.githubUrl, icon: <GitHubIcon className="w-4 h-4" /> },
  ].filter((s) => Boolean(s.url));

  return (
    <footer className="relative z-10 border-t border-slate-200/70 dark:border-white/[0.08] bg-black/20 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <p className="font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              {content.fullName.toUpperCase()}
            </p>
            <p className="font-editorial italic text-lg text-zinc-400">
              &ldquo;Dream Big. Create More.&rdquo;
            </p>
          </div>

          <nav aria-label="Footer quick links" className="flex flex-wrap items-center gap-6 text-sm text-zinc-400">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('home');
              }}
              className="hover:text-white transition-colors"
            >
              Home
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('about');
              }}
              className="hover:text-white transition-colors"
            >
              About
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('projects');
              }}
              className="hover:text-white transition-colors"
            >
              Projects
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollTo('contact');
              }}
              className="hover:text-white transition-colors"
            >
              Contact
            </a>
            <a
              href={`${import.meta.env.BASE_URL}admin`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateAdmin();
              }}
              className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin</span>
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/25 transition-all duration-200 hover:-translate-y-0.5"
              >
                {s.icon}
              </a>
            ))}
            <button
              type="button"
              onClick={scrollTop}
              aria-label="Back to top"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>{content.footerCopyright || '© 2026 Arafat Hossain. All Rights Reserved.'}</p>
          <p>{content.secondaryTagline}</p>
        </div>
      </div>
    </footer>
  );
}
