import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type { User } from 'firebase/auth';
import { db, isFirebaseConfigured, storage } from './config';
import { handleFirestoreError, OperationType } from './errors';
import {
  DEFAULT_GALLERY,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SKILLS,
} from '../data/defaultData';
import type {
  ContactMessage,
  GalleryItem,
  ProjectItem,
  ServiceItem,
  SiteContent,
  SkillItem,
  VideoItem,
} from '../types/portfolio';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'mohammedarafathossain360@gmail.com';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  return cleaned || `item-${Date.now()}`;
}

function clampString(value: string, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

function sanitizeSiteContentPayload(
  content: SiteContent,
  targetStatus: 'published' | 'draft'
): Record<string, unknown> {
  return {
    status: targetStatus,
    fullName: clampString(content.fullName, 100) || DEFAULT_SITE_CONTENT.fullName,
    professionalTitle:
      clampString(content.professionalTitle, 200) || DEFAULT_SITE_CONTENT.professionalTitle,
    mainTagline: clampString(content.mainTagline, 160) || DEFAULT_SITE_CONTENT.mainTagline,
    secondaryTagline:
      clampString(content.secondaryTagline, 200) || DEFAULT_SITE_CONTENT.secondaryTagline,
    aboutHeading: clampString(content.aboutHeading, 120) || DEFAULT_SITE_CONTENT.aboutHeading,
    aboutIntro: clampString(content.aboutIntro, 2000) || DEFAULT_SITE_CONTENT.aboutIntro,
    creativePhilosophy:
      clampString(content.creativePhilosophy, 1200) || DEFAULT_SITE_CONTENT.creativePhilosophy,
    heroImageUrl: clampString(content.heroImageUrl, 500) || DEFAULT_SITE_CONTENT.heroImageUrl,
    aboutImageUrl: clampString(content.aboutImageUrl, 500) || DEFAULT_SITE_CONTENT.aboutImageUrl,
    journeyTimeline: (content.journeyTimeline || []).slice(0, 10).map((j) => ({
      id: clampString(j.id, 60),
      phase: clampString(j.phase, 60),
      title: clampString(j.title, 120),
      description: clampString(j.description, 400),
    })),
    phones: (content.phones || [])
      .map((p) => clampString(p, 40))
      .filter(Boolean)
      .slice(0, 5),
    email: clampString(content.email, 150),
    facebookUrl: clampString(content.facebookUrl, 300),
    instagramUrl: clampString(content.instagramUrl, 300),
    telegramUrl: clampString(content.telegramUrl, 300),
    whatsappUrl: clampString(content.whatsappUrl, 300),
    githubUrl: clampString(content.githubUrl, 300),
    enableContactForm: Boolean(content.enableContactForm),
    enablePhoneContact: Boolean(content.enablePhoneContact),
    enableEmailContact: Boolean(content.enableEmailContact),
    enableSocialLinks: Boolean(content.enableSocialLinks),
    websiteTitle: clampString(content.websiteTitle, 140) || DEFAULT_SITE_CONTENT.websiteTitle,
    logoText: clampString(content.logoText, 40) || DEFAULT_SITE_CONTENT.logoText,
    heroKicker: clampString(content.heroKicker, 80) || DEFAULT_SITE_CONTENT.heroKicker,
    seoTitle: clampString(content.seoTitle, 140) || DEFAULT_SITE_CONTENT.seoTitle,
    seoDescription: clampString(content.seoDescription, 320) || DEFAULT_SITE_CONTENT.seoDescription,
    footerCopyright:
      clampString(content.footerCopyright, 160) || DEFAULT_SITE_CONTENT.footerCopyright,
    visibleSections: {
      about: Boolean(content.visibleSections?.about ?? true),
      skills: Boolean(content.visibleSections?.skills ?? true),
      projects: Boolean(content.visibleSections?.projects ?? true),
      services: Boolean(content.visibleSections?.services ?? true),
      gallery: Boolean(content.visibleSections?.gallery ?? true),
      contact: Boolean(content.visibleSections?.contact ?? true),
      social: Boolean(content.visibleSections?.social ?? true),
    },
    themeSettings: {
      accentColor: clampString(content.themeSettings?.accentColor || '#EF233C', 20),
      backgroundAppearance: content.themeSettings?.backgroundAppearance || 'obsidian',
      animationsEnabled: Boolean(content.themeSettings?.animationsEnabled ?? true),
      appearance: content.themeSettings?.appearance === 'light' ? 'light' : 'dark',
    },
    updatedAt: serverTimestamp(),
  };
}

export interface PublicPortfolioBundle {
  siteContent: SiteContent;
  projects: ProjectItem[];
  skills: SkillItem[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  fromDatabase: boolean;
}

export async function fetchPublishedPortfolio(previewDraft = false): Promise<PublicPortfolioBundle> {
  if (!isFirebaseConfigured) {
    return {
      siteContent: DEFAULT_SITE_CONTENT,
      projects: DEFAULT_PROJECTS.filter((p) => p.visible),
      skills: DEFAULT_SKILLS,
      services: DEFAULT_SERVICES,
      gallery: DEFAULT_GALLERY.filter((g) => g.visible),
      videos: [],
      fromDatabase: false,
    };
  }

  let siteContent = DEFAULT_SITE_CONTENT;
  let fromDatabase = false;

  const contentDocId = previewDraft ? 'draft' : 'published';
  try {
    const contentSnap = await getDoc(doc(db, 'site_content', contentDocId));
    if (contentSnap.exists()) {
      siteContent = { ...DEFAULT_SITE_CONTENT, ...(contentSnap.data() as Partial<SiteContent>) };
      fromDatabase = true;
    } else if (previewDraft) {
      const pubSnap = await getDoc(doc(db, 'site_content', 'published'));
      if (pubSnap.exists()) {
        siteContent = { ...DEFAULT_SITE_CONTENT, ...(pubSnap.data() as Partial<SiteContent>) };
        fromDatabase = true;
      }
    }
  } catch (err) {
    console.warn('Using bundled site content fallback:', err);
  }

  let projects = DEFAULT_PROJECTS.filter((p) => p.visible);
  try {
    const q = query(
      collection(db, 'projects'),
      where('visible', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      projects = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      fromDatabase = true;
    }
  } catch (err) {
    console.warn('Using bundled projects fallback:', err);
  }

  let skills = DEFAULT_SKILLS;
  try {
    const q = query(collection(db, 'skills'), limit(60));
    const snap = await getDocs(q);
    if (!snap.empty) {
      skills = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<SkillItem, 'id'>) }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      fromDatabase = true;
    }
  } catch (err) {
    console.warn('Using bundled skills fallback:', err);
  }

  let services = DEFAULT_SERVICES;
  try {
    const q = query(collection(db, 'services'), limit(30));
    const snap = await getDocs(q);
    if (!snap.empty) {
      services = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      fromDatabase = true;
    }
  } catch (err) {
    console.warn('Using bundled services fallback:', err);
  }

  let gallery = DEFAULT_GALLERY.filter((g) => g.visible);
  try {
    const q = query(
      collection(db, 'gallery'),
      where('visible', '==', true),
      limit(60)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      gallery = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      fromDatabase = true;
    }
  } catch (err) {
    console.warn('Using bundled gallery fallback:', err);
  }

  let videos: VideoItem[] = [];
  try {
    const q = query(
      collection(db, 'video_gallery'),
      where('visible', '==', true),
      limit(60)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      videos = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<VideoItem, 'id'>) }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      fromDatabase = true;
    }
  } catch (err) {
    console.warn('Video gallery query fallback:', err);
  }

  return { siteContent, projects, skills, services, gallery, videos, fromDatabase };
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase backend is not configured.');
  }
  const id = sanitizeId(`msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const path = `contact_messages/${id}`;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      name: clampString(payload.name, 120),
      email: clampString(payload.email, 160),
      subject: clampString(payload.subject, 180),
      message: clampString(payload.message, 3000),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function verifyAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified || !isFirebaseConfigured) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export interface AdminPortfolioData {
  publishedContent: SiteContent;
  draftContent: SiteContent;
  hasPublishedDoc: boolean;
  projects: ProjectItem[];
  skills: SkillItem[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  videos: VideoItem[];
  messages: ContactMessage[];
}

export async function fetchAdminPortfolioData(): Promise<AdminPortfolioData> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  let publishedContent = DEFAULT_SITE_CONTENT;
  let draftContent: SiteContent = { ...DEFAULT_SITE_CONTENT, status: 'draft' };
  let hasPublishedDoc = false;

  try {
    const pubSnap = await getDoc(doc(db, 'site_content', 'published'));
    if (pubSnap.exists()) {
      publishedContent = { ...DEFAULT_SITE_CONTENT, ...(pubSnap.data() as Partial<SiteContent>) };
      hasPublishedDoc = true;
    }
    const draftSnap = await getDoc(doc(db, 'site_content', 'draft'));
    if (draftSnap.exists()) {
      draftContent = { ...DEFAULT_SITE_CONTENT, ...(draftSnap.data() as Partial<SiteContent>), status: 'draft' };
    } else if (hasPublishedDoc) {
      draftContent = { ...publishedContent, status: 'draft' };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'site_content');
  }

  let projects: ProjectItem[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'projects'), limit(50)));
    projects = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }

  let skills: SkillItem[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'skills'), limit(60)));
    skills = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SkillItem, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'skills');
  }

  let services: ServiceItem[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'services'), limit(30)));
    services = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'services');
  }

  let gallery: GalleryItem[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'gallery'), limit(60)));
    gallery = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
  }

  let messages: ContactMessage[] = [];
  try {
    const snap = await getDocs(
      query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(50))
    );
    messages = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'contact_messages');
  }

  let videos: VideoItem[] = [];
  try {
    const snap = await getDocs(query(collection(db, 'video_gallery'), limit(60)));
    videos = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<VideoItem, 'id'>) }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'video_gallery');
  }

  return {
    publishedContent,
    draftContent,
    hasPublishedDoc,
    projects,
    skills,
    services,
    gallery,
    videos,
    messages,
  };
}

export async function initializeFirestoreWithDefaults(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(
      doc(db, 'site_content', 'published'),
      sanitizeSiteContentPayload(DEFAULT_SITE_CONTENT, 'published')
    );
    batch.set(
      doc(db, 'site_content', 'draft'),
      sanitizeSiteContentPayload(DEFAULT_SITE_CONTENT, 'draft')
    );

    DEFAULT_PROJECTS.forEach((p) => {
      batch.set(doc(db, 'projects', p.id), {
        title: p.title,
        description: p.description,
        imageUrl: p.imageUrl,
        tags: p.tags.slice(0, 10),
        liveUrl: p.liveUrl || '',
        githubUrl: p.githubUrl || '',
        status: p.status,
        visible: p.visible,
        order: p.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_SKILLS.forEach((s) => {
      batch.set(doc(db, 'skills', s.id), {
        name: s.name,
        category: s.category,
        focusLabel: s.focusLabel,
        iconName: s.iconName,
        order: s.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_SERVICES.forEach((sv) => {
      batch.set(doc(db, 'services', sv.id), {
        title: sv.title,
        description: sv.description,
        iconName: sv.iconName,
        ctaLabel: sv.ctaLabel,
        order: sv.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    DEFAULT_GALLERY.forEach((g) => {
      batch.set(doc(db, 'gallery', g.id), {
        title: g.title,
        caption: g.caption,
        category: g.category,
        imageUrl: g.imageUrl,
        visible: g.visible,
        order: g.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function saveSiteContent(
  content: SiteContent,
  mode: 'draft' | 'published'
): Promise<void> {
  const path = `site_content/${mode}`;
  try {
    await setDoc(doc(db, 'site_content', mode), sanitizeSiteContentPayload(content, mode));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProject(project: ProjectItem, isNew: boolean): Promise<string> {
  const id = sanitizeId(project.id || `project-${Date.now()}`);
  const path = `projects/${id}`;
  try {
    const payload = {
      title: clampString(project.title, 120),
      description: clampString(project.description, 1000),
      imageUrl: clampString(project.imageUrl, 600),
      tags: (project.tags || []).map((t) => clampString(t, 40)).filter(Boolean).slice(0, 10),
      liveUrl: clampString(project.liveUrl || '', 500),
      githubUrl: clampString(project.githubUrl || '', 500),
      status: project.status,
      visible: Boolean(project.visible),
      order: Number(project.order ?? 0),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'projects', id), { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'projects', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeProject(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteDoc(doc(db, 'projects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${safeId}`);
  }
}

export async function saveSkill(skill: SkillItem, isNew: boolean): Promise<string> {
  const id = sanitizeId(skill.id || `skill-${Date.now()}`);
  const path = `skills/${id}`;
  try {
    const payload = {
      name: clampString(skill.name, 100),
      category: skill.category,
      focusLabel: clampString(skill.focusLabel || 'Core Craft', 60),
      iconName: clampString(skill.iconName || 'Sparkles', 50),
      order: Number(skill.order ?? 0),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'skills', id), { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'skills', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeSkill(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteDoc(doc(db, 'skills', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `skills/${safeId}`);
  }
}

export async function saveService(service: ServiceItem, isNew: boolean): Promise<string> {
  const id = sanitizeId(service.id || `service-${Date.now()}`);
  const path = `services/${id}`;
  try {
    const payload = {
      title: clampString(service.title, 120),
      description: clampString(service.description, 600),
      iconName: clampString(service.iconName || 'Layers', 50),
      ctaLabel: clampString(service.ctaLabel || 'Get in Touch', 50),
      order: Number(service.order ?? 0),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'services', id), { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'services', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeService(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteDoc(doc(db, 'services', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${safeId}`);
  }
}

export async function saveGalleryItem(item: GalleryItem, isNew: boolean): Promise<string> {
  const id = sanitizeId(item.id || `gallery-${Date.now()}`);
  const path = `gallery/${id}`;
  try {
    const payload = {
      title: clampString(item.title, 120),
      caption: clampString(item.caption, 400),
      category: item.category,
      imageUrl: clampString(item.imageUrl, 600),
      visible: Boolean(item.visible),
      order: Number(item.order ?? 0),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'gallery', id), { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'gallery', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeGalleryItem(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteDoc(doc(db, 'gallery', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${safeId}`);
  }
}

export async function saveVideoItem(item: VideoItem, isNew: boolean): Promise<string> {
  const id = sanitizeId(item.id || `video-${Date.now()}`);
  const path = `video_gallery/${id}`;
  try {
    const payload = {
      title: clampString(item.title, 120),
      caption: clampString(item.caption, 400),
      category: item.category,
      videoUrl: clampString(item.videoUrl, 600),
      thumbnailUrl: clampString(item.thumbnailUrl || '', 600),
      visible: Boolean(item.visible),
      order: Number(item.order ?? 0),
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(doc(db, 'video_gallery', id), { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'video_gallery', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeVideoItem(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteDoc(doc(db, 'video_gallery', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `video_gallery/${safeId}`);
  }
}

export async function markMessageRead(id: string, read: boolean): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await updateDoc(doc(db, 'contact_messages', safeId), { read });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `contact_messages/${safeId}`);
  }
}

export async function removeContactMessage(id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    await deleteDoc(doc(db, 'contact_messages', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `contact_messages/${safeId}`);
  }
}

export async function uploadPortfolioAsset(file: File, folder: string): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const storageRef = ref(storage, `portfolio/${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}
