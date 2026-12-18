import { useState } from 'react';
import type { SkillCategory, SkillItem } from '../types/portfolio';
import { DynamicLucideIcon } from './IconResolver';
import { RevealSection } from './RevealSection';

interface SkillsSectionProps {
  skills: SkillItem[];
  accentColor: string;
  animationsEnabled: boolean;
}

const CATEGORIES: Array<{ id: 'ALL' | SkillCategory; label: string }> = [
  { id: 'ALL', label: 'All Disciplines' },
  { id: 'CREATIVE', label: 'Creative' },
  { id: 'TECHNOLOGY', label: 'Technology' },
  { id: 'MULTIMEDIA', label: 'Multimedia' },
  { id: 'WRITING', label: 'Writing' },
];

export function SkillsSection({
  skills,
  accentColor,
  animationsEnabled,
}: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | SkillCategory>('ALL');

  const visibleSkills =
    selectedCategory === 'ALL'
      ? skills
      : skills.filter((s) => s.category === selectedCategory);

  return (
    <section id="skills" className="relative py-20 lg:py-28 z-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <RevealSection animationsEnabled={animationsEnabled}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p
                className="text-xs font-mono-tabular tracking-[0.2em] mb-3"
                style={{ color: accentColor }}
              >
                Skills &amp; Expertise
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Craft Across Code, Visuals &amp; Words
              </h2>
            </div>

            {/* Interactive category filter */}
            <div
              role="tablist"
              aria-label="Filter skills by discipline"
              className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl glass-panel"
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                      active
                        ? 'text-white shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                    style={active ? { backgroundColor: accentColor } : undefined}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleSkills.map((skill, idx) => (
              <div
                key={skill.id}
                className="group glass-panel rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:border-white/20"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center bg-white/[0.04] border border-white/10 transition-transform duration-200 group-hover:scale-110"
                      style={{ color: accentColor }}
                    >
                      <DynamicLucideIcon name={skill.iconName} className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono-tabular text-zinc-500">
                      {skill.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {skill.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {skill.focusLabel}
                    </p>
                  </div>
                </div>

                {/* Progress-style visual accent line without fabricated percentages */}
                <div className="space-y-1.5">
                  <div className="h-[3px] w-full rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 group-hover:w-full"
                      style={{
                        width: `${68 + ((idx * 7) % 24)}%`,
                        background: `linear-gradient(90deg, ${accentColor}, #FF5A1F)`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
