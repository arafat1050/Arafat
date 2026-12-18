import { useState } from 'react';
import { ArrowUpRight, Code2, ExternalLink, Layers, X } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { resolveAssetUrl } from '../utils/assetUrl';
import { GitHubIcon } from './IconResolver';
import { RevealSection } from './RevealSection';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  accentColor: string;
  animationsEnabled: boolean;
}

export function ProjectsSection({
  projects,
  accentColor,
  animationsEnabled,
}: ProjectsSectionProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const featured = projects.slice(0, 5);

  const renderProjectThumb = (project: ProjectItem) => {
    const hasImg = Boolean(project.imageUrl) && !failedImages[project.id];
    if (hasImg) {
      return (
        <img
          src={resolveAssetUrl(project.imageUrl)}
          alt={`${project.title} preview`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedImages((prev) => ({ ...prev, [project.id]: true }))
          }
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      );
    }

    // Bespoke architectural visual for code/experiment projects without external image
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#121218] via-[#0B0B0E] to-[#1A090C] p-6 flex flex-col justify-between relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-2xl opacity-30"
          style={{ backgroundColor: accentColor }}
        />
        <div className="flex items-center justify-between text-xs font-mono-tabular text-zinc-400">
          <span>{project.status}</span>
          <Code2 className="w-4 h-4" style={{ color: accentColor }} />
        </div>
        <div className="space-y-2 my-auto">
          <div className="h-2 w-2/3 rounded bg-white/10" />
          <div className="h-2 w-1/2 rounded bg-white/5" />
          <div className="grid grid-cols-3 gap-2 pt-3">
            <div className="h-12 rounded-lg border border-white/10 bg-white/[0.03]" />
            <div className="h-12 rounded-lg border border-white/10 bg-white/[0.03]" />
            <div className="h-12 rounded-lg border border-white/10 bg-white/[0.03]" />
          </div>
        </div>
        <span className="font-display text-sm font-semibold text-white/90">
          {project.title}
        </span>
      </div>
    );
  };

  return (
    <section id="projects" className="relative py-20 lg:py-28 z-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <RevealSection animationsEnabled={animationsEnabled}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p
                className="text-xs font-mono-tabular tracking-[0.2em] mb-3"
                style={{ color: accentColor }}
              >
                My Projects
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Selected Concepts &amp; Creative Builds
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowAllModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl glass-panel text-sm font-medium text-slate-900 dark:text-white hover:border-white/25 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4" style={{ color: accentColor }} />
              <span>View All Projects ({projects.length})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((project, index) => (
              <article
                key={project.id}
                className={`group glass-panel rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-white/20 ${
                  index === 0 ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-[#0B0B0F] ${
                    index === 0 ? 'aspect-[16/9] lg:aspect-[21/10]' : 'aspect-[4/3]'
                  }`}
                >
                  {renderProjectThumb(project)}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80 pointer-events-none"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    {/* Unboxed metadata line per zero-pill discipline */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span style={{ color: accentColor }} className="font-medium">
                        {project.status}
                      </span>
                      {project.tags.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{project.tags.join(' / ')}</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
                      {project.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <span>View Project</span>
                      <ArrowUpRight className="w-4 h-4" style={{ color: accentColor }} />
                    </button>

                    <div className="flex items-center gap-3">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open live site for ${project.title}`}
                          className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live</span>
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open GitHub repository for ${project.title}`}
                          className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1 transition-colors"
                        >
                          <GitHubIcon className="w-3.5 h-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </RevealSection>
      </div>

      {/* Single project detail modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="glass-panel max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#0B0B0F]">
              {renderProjectThumb(selectedProject)}
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span style={{ color: accentColor }} className="font-semibold">
                  {selectedProject.status}
                </span>
                {selectedProject.tags.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProject.tags.join(' / ')}</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold text-white">
                {selectedProject.title}
              </h3>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {selectedProject.description}
              </p>
              <div className="pt-4 flex flex-wrap items-center gap-3">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Visit Live Project</span>
                  </a>
                )}
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-white/10 hover:bg-white/15 transition-colors"
                  >
                    <GitHubIcon className="w-4 h-4" />
                    <span>View on GitHub</span>
                  </a>
                )}
                {!selectedProject.liveUrl && !selectedProject.githubUrl && (
                  <span className="text-xs text-zinc-400">
                    Portfolio concept entry — links can be attached anytime from the Admin Dashboard.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View All Projects drawer/modal */}
      {showAllModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All Portfolio Projects"
          className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowAllModal(false)}
        >
          <div
            className="glass-panel max-w-5xl w-full max-h-[88vh] rounded-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  All Portfolio Projects
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Concepts, active builds, and creative web experiments
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllModal(false)}
                aria-label="Close all projects"
                className="w-10 h-10 rounded-lg bg-white/5 text-white flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-5">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="group rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] bg-[#0B0B0F] overflow-hidden">
                    {renderProjectThumb(p)}
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-zinc-400 mb-1">
                        <span style={{ color: accentColor }}>{p.status}</span>
                        <span className="mx-1.5">·</span>
                        <span>{p.tags.join(' / ')}</span>
                      </div>
                      <h4 className="font-display text-lg font-bold text-white">{p.title}</h4>
                      <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">{p.description}</p>
                    </div>
                    <div className="pt-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAllModal(false);
                          setSelectedProject(p);
                        }}
                        className="text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Inspect Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" style={{ color: accentColor }} />
                      </button>
                      <div className="flex items-center gap-3 text-xs text-zinc-400">
                        {p.liveUrl && (
                          <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                            Live
                          </a>
                        )}
                        {p.githubUrl && (
                          <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                            GitHub
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
