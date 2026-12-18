import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { AboutSection } from '../components/AboutSection';
import { BackgroundEffects } from '../components/BackgroundEffects';
import { ContactSection } from '../components/ContactSection';
import { FooterSection } from '../components/FooterSection';
import { GallerySection } from '../components/GallerySection';
import { HeroSection } from '../components/HeroSection';
import { Navbar } from '../components/Navbar';
import { ProjectsSection } from '../components/ProjectsSection';
import { ServicesSection } from '../components/ServicesSection';
import { SkillsSection } from '../components/SkillsSection';
import {
  DEFAULT_GALLERY,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SKILLS,
} from '../data/defaultData';
import { fetchPublishedPortfolio } from '../firebase/firestoreService';
import type {
  GalleryItem,
  ProjectItem,
  ServiceItem,
  SiteContent,
  SkillItem,
  VideoItem,
} from '../types/portfolio';

interface PortfolioPageProps {
  previewDraft?: boolean;
  onNavigateAdmin: () => void;
  onExitPreview?: () => void;
}

export function PortfolioPage({
  previewDraft = false,
  onNavigateAdmin,
  onExitPreview,
}: PortfolioPageProps) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [projects, setProjects] = useState<ProjectItem[]>(
    DEFAULT_PROJECTS.filter((p) => p.visible)
  );
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(
    DEFAULT_GALLERY.filter((g) => g.visible)
  );
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [prefilledSubject, setPrefilledSubject] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublishedPortfolio(previewDraft)
      .then((bundle) => {
        if (!active) return;
        setContent(bundle.siteContent);
        setProjects(bundle.projects);
        setSkills(bundle.skills);
        setServices(bundle.services);
        setGallery(bundle.gallery);
        setVideos(bundle.videos);
      })
      .catch((err) => {
        console.warn('Portfolio fetch fallback active:', err);
      });
    return () => {
      active = false;
    };
  }, [previewDraft]);

  // Sync document title, SEO meta, accent CSS variable, and light/dark theme class
  useEffect(() => {
    document.title = content.seoTitle || content.websiteTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && content.seoDescription) {
      metaDesc.setAttribute('content', content.seoDescription);
    }

    const root = document.documentElement;
    root.style.setProperty('--accent-primary', content.themeSettings.accentColor || '#EF233C');
    if (content.themeSettings.appearance === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [content]);

  const accentColor = content.themeSettings?.accentColor || '#EF233C';
  const animationsEnabled = content.themeSettings?.animationsEnabled ?? true;
  const backgroundAppearance = content.themeSettings?.backgroundAppearance || 'obsidian';
  const isLight = content.themeSettings?.appearance === 'light';

  const handleSelectService = (serviceTitle: string) => {
    setPrefilledSubject(`Inquiry: ${serviceTitle}`);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const bgClass = isLight
    ? 'bg-[#F8F8FA] text-slate-900'
    : backgroundAppearance === 'charcoal-glow'
      ? 'bg-[#09090C] text-[#F5F5F7]'
      : 'bg-[#050505] text-[#F5F5F7]';

  return (
    <div className={`min-h-screen relative transition-colors duration-300 ${bgClass}`}>
      <BackgroundEffects
        animationsEnabled={animationsEnabled}
        accentColor={accentColor}
        backgroundAppearance={backgroundAppearance}
      />

      {previewDraft && (
        <div className="relative z-[55] bg-[#EF233C] text-white px-4 py-2 text-xs font-medium flex items-center justify-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Draft Preview Mode — Changes shown here are not published yet.
          </span>
          {onExitPreview && (
            <button
              type="button"
              onClick={onExitPreview}
              className="underline font-semibold cursor-pointer"
            >
              Return to Admin
            </button>
          )}
        </div>
      )}

      <Navbar
        logoText={content.logoText || 'ARAFAT.'}
        accentColor={accentColor}
        visibleSections={content.visibleSections}
      />

      <main>
        <HeroSection
          content={content}
          accentColor={accentColor}
          animationsEnabled={animationsEnabled}
        />

        {content.visibleSections.about && (
          <AboutSection
            content={content}
            accentColor={accentColor}
            animationsEnabled={animationsEnabled}
          />
        )}

        {content.visibleSections.skills && (
          <SkillsSection
            skills={skills}
            accentColor={accentColor}
            animationsEnabled={animationsEnabled}
          />
        )}

        {content.visibleSections.projects && (
          <ProjectsSection
            projects={projects}
            accentColor={accentColor}
            animationsEnabled={animationsEnabled}
          />
        )}

        {content.visibleSections.services && (
          <ServicesSection
            services={services}
            accentColor={accentColor}
            animationsEnabled={animationsEnabled}
            onSelectService={handleSelectService}
          />
        )}

        {content.visibleSections.gallery && (
          <GallerySection
            items={gallery}
            videos={videos}
            accentColor={accentColor}
            animationsEnabled={animationsEnabled}
          />
        )}

        {content.visibleSections.contact && (
          <ContactSection
            content={content}
            accentColor={accentColor}
            animationsEnabled={animationsEnabled}
            prefilledSubject={prefilledSubject}
          />
        )}
      </main>

      <FooterSection
        content={content}
        accentColor={accentColor}
        onNavigateAdmin={onNavigateAdmin}
      />
    </div>
  );
}
