import { useState } from 'react';
import type { SiteContent } from '../types/portfolio';
import { resolveAssetUrl } from '../utils/assetUrl';
import { RevealSection } from './RevealSection';

interface AboutSectionProps {
  content: SiteContent;
  accentColor: string;
  animationsEnabled: boolean;
}

export function AboutSection({
  content,
  accentColor,
  animationsEnabled,
}: AboutSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="about" className="relative py-20 lg:py-28 z-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <RevealSection animationsEnabled={animationsEnabled}>
          <div className="mb-12 max-w-2xl">
            <p
              className="text-xs font-mono-tabular tracking-[0.2em] mb-3"
              style={{ color: accentColor }}
            >
              About Me
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {content.aboutHeading || 'Behind The Creativity'}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left column: Full 16:9 personal image + Personal Introduction */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden glass-panel p-1.5">
                <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#050505]">
                  {!imgError && content.aboutImageUrl ? (
                    <img
                      src={resolveAssetUrl(content.aboutImageUrl)}
                      alt="Arafat Hossain — Creative showcase 16:9 portrait"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-contain transition-transform duration-500 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#0D0D11] p-6 text-center">
                      <span className="font-display text-2xl font-bold text-white">
                        {content.fullName}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-4">
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Personal Introduction
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {content.aboutIntro}
                </p>
              </div>
            </div>

            {/* Right column: Creative Philosophy & Journey Timeline */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-3">
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Creative Philosophy
                </h3>
                <p className="font-editorial italic text-xl sm:text-2xl text-slate-800 dark:text-zinc-100 leading-relaxed">
                  &ldquo;{content.creativePhilosophy}&rdquo;
                </p>
              </div>

              {/* Journey Timeline */}
              {content.journeyTimeline.length > 0 && (
                <div className="glass-panel rounded-2xl p-6 sm:p-8">
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white mb-6">
                    Creative Journey
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {content.journeyTimeline.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="p-4 rounded-xl bg-black/5 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06] hover:border-white/15 transition-colors"
                      >
                        <div className="flex items-center justify-between text-xs font-mono-tabular mb-2">
                          <span style={{ color: accentColor }}>
                            0{idx + 1}. {item.phase}
                          </span>
                        </div>
                        <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1.5">
                          {item.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
