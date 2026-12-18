export type SkillCategory = 'CREATIVE' | 'TECHNOLOGY' | 'MULTIMEDIA' | 'WRITING';

export type ProjectStatus = 'Concept' | 'In Progress' | 'Live' | 'Experiment';

export type GalleryCategory =
  | 'Photography'
  | 'Graphics'
  | 'Design'
  | 'Thumbnails'
  | 'Writing & Poetry';

export interface JourneyItem {
  id: string;
  phase: string;
  title: string;
  description: string;
}

export interface VisibleSections {
  about: boolean;
  skills: boolean;
  projects: boolean;
  services: boolean;
  gallery: boolean;
  contact: boolean;
  social: boolean;
}

export interface ThemeSettings {
  accentColor: string;
  backgroundAppearance: 'obsidian' | 'charcoal-glow' | 'minimal-black';
  animationsEnabled: boolean;
  appearance: 'dark' | 'light';
}

export interface SiteContent {
  status: 'published' | 'draft';
  fullName: string;
  professionalTitle: string;
  mainTagline: string;
  secondaryTagline: string;
  aboutHeading: string;
  aboutIntro: string;
  creativePhilosophy: string;
  heroImageUrl: string;
  aboutImageUrl: string;
  journeyTimeline: JourneyItem[];
  phones: string[];
  email: string;
  facebookUrl: string;
  instagramUrl: string;
  telegramUrl: string;
  whatsappUrl: string;
  githubUrl: string;
  enableContactForm: boolean;
  enablePhoneContact: boolean;
  enableEmailContact: boolean;
  enableSocialLinks: boolean;
  websiteTitle: string;
  logoText: string;
  heroKicker: string;
  seoTitle: string;
  seoDescription: string;
  footerCopyright: string;
  visibleSections: VisibleSections;
  themeSettings: ThemeSettings;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  status: ProjectStatus;
  visible: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  focusLabel: string;
  iconName: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  ctaLabel: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  imageUrl: string;
  visible: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type VideoCategory =
  | 'Video Edit'
  | 'Lyric Video'
  | 'Reel & Short'
  | 'Motion Graphics'
  | 'Other';

export interface VideoItem {
  id: string;
  title: string;
  caption: string;
  category: VideoCategory;
  videoUrl: string;
  thumbnailUrl: string;
  visible: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt?: unknown;
}
