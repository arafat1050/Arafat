import { ArrowRight } from 'lucide-react';
import type { ServiceItem } from '../types/portfolio';
import { DynamicLucideIcon } from './IconResolver';
import { RevealSection } from './RevealSection';

interface ServicesSectionProps {
  services: ServiceItem[];
  accentColor: string;
  animationsEnabled: boolean;
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({
  services,
  accentColor,
  animationsEnabled,
  onSelectService,
}: ServicesSectionProps) {
  return (
    <section id="services" className="relative py-20 lg:py-28 z-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <RevealSection animationsEnabled={animationsEnabled}>
          <div className="mb-12 max-w-2xl">
            <p
              className="text-xs font-mono-tabular tracking-[0.2em] mb-3"
              style={{ color: accentColor }}
            >
              Services
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Creative &amp; Digital Capabilities
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, idx) => (
              <div
                key={service.id}
                className="group glass-panel rounded-2xl p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-1 hover:border-white/20"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/10 transition-transform duration-200 group-hover:scale-110"
                      style={{ color: accentColor }}
                    >
                      <DynamicLucideIcon name={service.iconName} className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono-tabular text-zinc-500">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                    {service.title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white group-hover:translate-x-0.5 transition-transform cursor-pointer"
                  >
                    <span>{service.ctaLabel || 'Contact'}</span>
                    <ArrowRight className="w-4 h-4" style={{ color: accentColor }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
