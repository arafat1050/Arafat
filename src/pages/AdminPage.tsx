import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  Film,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Palette,
  Plus,
  Save,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import {
  ABOUT_PORTRAIT_URL,
  DEFAULT_SITE_CONTENT,
  HERO_PORTRAIT_URL,
} from '../data/defaultData';
import {
  auth,
  firebaseProjectConfig,
  googleProvider,
  isFirebaseConfigured,
} from '../firebase/config';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  fetchAdminPortfolioData,
  initializeFirestoreWithDefaults,
  markMessageRead,
  removeContactMessage,
  removeGalleryItem,
  removeProject,
  removeService,
  removeSkill,
  removeVideoItem,
  saveGalleryItem,
  saveProject,
  saveService,
  saveSiteContent,
  saveSkill,
  saveVideoItem,
  uploadPortfolioAsset,
  verifyAdminAccess,
} from '../firebase/firestoreService';
import type {
  ContactMessage,
  GalleryCategory,
  GalleryItem,
  ProjectItem,
  ProjectStatus,
  ServiceItem,
  SiteContent,
  SkillCategory,
  SkillItem,
  VideoCategory,
  VideoItem,
} from '../types/portfolio';
import { resolveAssetUrl } from '../utils/assetUrl';
import { isPostimagesPageNotDirect, parseVideoSource } from '../utils/mediaLinks';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'services'
  | 'gallery'
  | 'videos'
  | 'contact'
  | 'settings'
  | 'theme'
  | 'guide';

interface AdminPageProps {
  onNavigateHome: () => void;
  onPreviewDraft: () => void;
}

export function AdminPage({ onNavigateHome, onPreviewDraft }: AdminPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draft, setDraft] = useState<SiteContent>({
    ...DEFAULT_SITE_CONTENT,
    status: 'draft',
  });
  const [hasPublishedDoc, setHasPublishedDoc] = useState(false);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Sub-editor states
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const [projectTagsInput, setProjectTagsInput] = useState('');

  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [isNewSkill, setIsNewSkill] = useState(false);

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);

  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [isNewGallery, setIsNewGallery] = useState(false);

  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [isNewVideo, setIsNewVideo] = useState(false);

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4200);
  };

  useEffect(() => {
    document.documentElement.classList.add('dark');
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const authorized = await verifyAdminAccess(currentUser);
        setIsAdmin(authorized);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const loadAdminData = async () => {
    setLoadingData(true);
    try {
      const data = await fetchAdminPortfolioData();
      setDraft(data.draftContent);
      setHasPublishedDoc(data.hasPublishedDoc);
      setProjects(data.projects);
      setSkills(data.skills);
      setServices(data.services);
      setGallery(data.gallery);
      setVideos(data.videos);
      setMessages(data.messages);
    } catch (err) {
      notify(
        'err',
        err instanceof Error ? err.message : 'Failed to load dashboard data from Firestore.'
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed. Check popup permissions.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const handleSeedDefaults = async () => {
    setBusyAction(true);
    try {
      await initializeFirestoreWithDefaults();
      await loadAdminData();
      notify('ok', 'Firestore initialized with your complete portfolio defaults.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Could not initialize Firestore.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveDraft = async () => {
    setBusyAction(true);
    try {
      await saveSiteContent(draft, 'draft');
      notify('ok', 'Draft saved privately to Firestore.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePublish = async () => {
    setBusyAction(true);
    try {
      await saveSiteContent(draft, 'draft');
      await saveSiteContent(draft, 'published');
      setHasPublishedDoc(true);
      notify('ok', 'Changes published live to your public portfolio!');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to publish changes.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleImageUpload = async (
    file: File,
    folder: string,
    onSuccess: (url: string) => void
  ) => {
    setBusyAction(true);
    try {
      const url = await uploadPortfolioAsset(file, folder);
      onSuccess(url);
      notify('ok', 'Image uploaded to Firebase Storage.');
    } catch (err) {
      notify(
        'err',
        `Storage upload unavailable (${err instanceof Error ? err.message : 'check Storage rules'}). You can paste any HTTPS image URL or choose a studio asset.`
      );
    } finally {
      setBusyAction(false);
    }
  };

  // --- Setup missing screen ---
  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F7] flex items-center justify-center p-6">
        <div className="glass-panel max-w-2xl w-full rounded-2xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#EF233C]">
            <Database className="w-6 h-6" />
            <h1 className="font-display text-2xl font-bold text-white">
              Firebase Setup Required
            </h1>
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Your Admin Dashboard requires a valid <code className="text-white">firebase-applet-config.json</code> with Firestore and Firebase Authentication enabled. No fake local authentication is used.
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-zinc-400">
            <li>Create a Firebase project and enable Firestore Database + Google Sign-In.</li>
            <li>Deploy <code className="text-zinc-200">firestore.rules</code> to secure admin writes.</li>
            <li>Populate <code className="text-zinc-200">firebase-applet-config.json</code> with your Firebase web config.</li>
          </ol>
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  // --- Auth loading ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <span className="text-sm text-zinc-400">Verifying admin session...</span>
      </div>
    );
  }

  // --- Login gate ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F7] flex items-center justify-center p-6">
        <div className="glass-panel max-w-md w-full rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-mono-tabular text-[#EF233C] tracking-widest">
              ADMIN PORTAL
            </span>
            <h1 className="font-display text-2xl font-bold text-white">
              Arafat Hossain CMS
            </h1>
            <p className="text-sm text-zinc-400">
              Sign in with your authorized Google account to manage portfolio content, projects, gallery, and messages.
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 px-5 rounded-xl bg-[#EF233C] hover:bg-[#d91e36] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Continue with Google
          </button>

          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full py-2.5 text-xs text-zinc-400 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  // --- Unauthorized gate ---
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#050505] text-[#F5F5F7] flex items-center justify-center p-6">
        <div className="glass-panel max-w-lg w-full rounded-2xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#EF233C]">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-display text-xl font-bold text-white">
              Unauthorized Account
            </h1>
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Signed in as <span className="text-white font-medium">{user.email}</span>, which is not listed as a verified administrator for this portfolio.
          </p>
          <p className="text-xs text-zinc-400">
            Authorized owner account: <code className="text-zinc-200">{BOOTSTRAPPED_ADMIN_EMAIL}</code> (or UID added to the <code className="text-zinc-200">admins</code> collection in Firestore).
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 rounded-xl bg-[#EF233C] text-white text-xs font-semibold cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-medium cursor-pointer"
            >
              Back to Portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadMessages = messages.filter((m) => !m.read).length;

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile & Bio', icon: <UserIcon className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'services', label: 'Services', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'gallery', label: 'Photo Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'videos', label: 'Video Gallery', icon: <Film className="w-4 h-4" /> },
    { id: 'contact', label: `Contact & Inbox (${unreadMessages})`, icon: <Inbox className="w-4 h-4" /> },
    { id: 'settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'theme', label: 'Theme Settings', icon: <Palette className="w-4 h-4" /> },
    { id: 'guide', label: 'Firebase Guide', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F7] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 glass-nav h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Live Site</span>
          </button>
          <span className="font-display font-bold text-base sm:text-lg text-white truncate">
            ARAFAT<span className="text-[#EF233C]">.</span> Admin
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={busyAction}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save Draft</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await saveSiteContent(draft, 'draft');
              onPreviewDraft();
            }}
            disabled={busyAction}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={busyAction}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EF233C] hover:bg-[#d91e36] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border text-xs sm:text-sm shadow-2xl ${
            toast.type === 'ok'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/90 border-red-500/40 text-red-200'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          <div className="glass-panel rounded-2xl p-3 space-y-1">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EF233C] text-white'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="glass-panel rounded-2xl p-4 text-xs text-zinc-400 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Admin Session</span>
            </div>
            <p className="truncate">{user.email}</p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {!hasPublishedDoc && !loadingData && (
            <div className="glass-panel rounded-2xl p-6 border border-[#EF233C]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Firestore is Ready — Initialize Your Portfolio Data
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                  Your live site currently displays bundled defaults. Click to save your initial profile, 5 projects, 16 skills, 6 services, and 6 gallery items into Firestore so you can customize everything.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedDefaults}
                disabled={busyAction}
                className="px-5 py-2.5 rounded-xl bg-[#EF233C] hover:bg-[#d91e36] text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                Initialize Firestore Defaults
              </button>
            </div>
          )}

          {/* A. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-panel rounded-2xl p-5">
                  <p className="text-xs text-zinc-400">Projects</p>
                  <p className="font-display text-3xl font-bold text-white mt-1 font-mono-tabular">
                    {projects.length}
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <p className="text-xs text-zinc-400">Photo &amp; Video Gallery</p>
                  <p className="font-display text-3xl font-bold text-white mt-1 font-mono-tabular">
                    {gallery.length} <span className="text-sm text-zinc-400 font-normal">photos</span> · {videos.length} <span className="text-sm text-zinc-400 font-normal">videos</span>
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <p className="text-xs text-zinc-400">Skills &amp; Services</p>
                  <p className="font-display text-3xl font-bold text-white mt-1 font-mono-tabular">
                    {skills.length + services.length}
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <p className="text-xs text-zinc-400">Inbox Messages</p>
                  <p className="font-display text-3xl font-bold text-white mt-1 font-mono-tabular">
                    {messages.length}
                    {unreadMessages > 0 && (
                      <span className="text-xs text-[#EF233C] ml-2">
                        ({unreadMessages} unread)
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Quick Editing Shortcuts
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    Edit Profile &amp; Portraits
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    Manage Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('gallery')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    Photo Gallery (Postimages)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('videos')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    Video Gallery (Hosted Links)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('skills')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    Edit Skills
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contact')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    View Visitor Messages
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('theme')}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/25 text-left text-sm font-medium cursor-pointer"
                  >
                    Customize Theme
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* B. PROFILE MANAGEMENT */}
          {activeTab === 'profile' && (
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">
                Profile Management
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Full Name</span>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Professional Title</span>
                  <input
                    type="text"
                    value={draft.professionalTitle}
                    onChange={(e) => setDraft({ ...draft, professionalTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Main Tagline</span>
                  <input
                    type="text"
                    value={draft.mainTagline}
                    onChange={(e) => setDraft({ ...draft, mainTagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Secondary Tagline</span>
                  <input
                    type="text"
                    value={draft.secondaryTagline}
                    onChange={(e) => setDraft({ ...draft, secondaryTagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className="text-zinc-400">About Introduction</span>
                <textarea
                  rows={4}
                  value={draft.aboutIntro}
                  onChange={(e) => setDraft({ ...draft, aboutIntro: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                />
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="text-zinc-400">Creative Philosophy</span>
                <textarea
                  rows={3}
                  value={draft.creativePhilosophy}
                  onChange={(e) => setDraft({ ...draft, creativePhilosophy: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <label className="block text-xs text-zinc-400">Hero Portrait URL</label>
                  <input
                    type="text"
                    value={draft.heroImageUrl}
                    onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
                  />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleImageUpload(f, 'portraits', (u) => setDraft({ ...draft, heroImageUrl: u }));
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, heroImageUrl: HERO_PORTRAIT_URL })}
                      className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs text-zinc-400">About Portrait URL</label>
                  <input
                    type="text"
                    value={draft.aboutImageUrl}
                    onChange={(e) => setDraft({ ...draft, aboutImageUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
                  />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleImageUpload(f, 'portraits', (u) => setDraft({ ...draft, aboutImageUrl: u }));
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, aboutImageUrl: ABOUT_PORTRAIT_URL })}
                      className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* C. PROJECTS MANAGEMENT */}
          {activeTab === 'projects' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">
                  Projects Management
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewProject(true);
                    setProjectTagsInput('HTML, CSS, JavaScript');
                    setEditingProject({
                      id: `project-${Date.now()}`,
                      title: '',
                      description: '',
                      imageUrl: '',
                      tags: [],
                      liveUrl: '',
                      githubUrl: '',
                      status: 'Concept',
                      visible: true,
                      order: projects.length + 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>

              {editingProject && (
                <div className="glass-panel rounded-2xl p-6 space-y-4 border border-[#EF233C]/40">
                  <h3 className="font-display text-base font-bold text-white">
                    {isNewProject ? 'New Project' : `Edit: ${editingProject.title}`}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Project name"
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, title: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-[#111116] border border-white/10 text-sm text-white"
                    >
                      <option value="Concept">Concept</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Live">Live</option>
                      <option value="Experiment">Experiment</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Short description"
                    value={editingProject.description}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Tags (comma separated)"
                      value={projectTagsInput}
                      onChange={(e) => setProjectTagsInput(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Thumbnail image URL"
                        value={editingProject.imageUrl}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, imageUrl: e.target.value })
                        }
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                      />
                      <label className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs cursor-pointer">
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f)
                              void handleImageUpload(f, 'projects', (u) =>
                                setEditingProject({ ...editingProject, imageUrl: u })
                              );
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="url"
                      placeholder="Live Website URL (optional)"
                      value={editingProject.liveUrl || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, liveUrl: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <input
                      type="url"
                      placeholder="GitHub URL (optional)"
                      value={editingProject.githubUrl || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, githubUrl: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProject.visible}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, visible: e.target.checked })
                      }
                    />
                    <span>Visible on public portfolio</span>
                  </label>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={async () => {
                        if (!editingProject.title.trim()) {
                          notify('err', 'Project title is required.');
                          return;
                        }
                        setBusyAction(true);
                        try {
                          const tags = projectTagsInput
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean);
                          await saveProject({ ...editingProject, tags }, isNewProject);
                          setEditingProject(null);
                          await loadAdminData();
                          notify('ok', 'Project saved to Firestore.');
                        } catch (err) {
                          notify('err', err instanceof Error ? err.message : 'Save failed.');
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                    >
                      Save Project
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <div key={p.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span className="text-[#EF233C]">{p.status}</span>
                        <span>{p.visible ? 'Visible' : 'Hidden'}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white mt-1">{p.title}</h3>
                      <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{p.description}</p>
                    </div>
                    <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewProject(false);
                          setProjectTagsInput(p.tags.join(', '));
                          setEditingProject(p);
                        }}
                        className="text-xs font-medium text-white hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: `Delete project "${p.title}"?`,
                            onConfirm: async () => {
                              await removeProject(p.id);
                              await loadAdminData();
                              notify('ok', 'Project deleted.');
                            },
                          })
                        }
                        className="text-xs text-red-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* D. SKILLS MANAGEMENT */}
          {activeTab === 'skills' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Skills Management</h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewSkill(true);
                    setEditingSkill({
                      id: `skill-${Date.now()}`,
                      name: '',
                      category: 'CREATIVE',
                      focusLabel: 'Core Craft',
                      iconName: 'Sparkles',
                      order: skills.length + 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Skill</span>
                </button>
              </div>

              {editingSkill && (
                <div className="glass-panel rounded-2xl p-6 space-y-4 border border-[#EF233C]/40">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Skill name"
                      value={editingSkill.name}
                      onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <select
                      value={editingSkill.category}
                      onChange={(e) =>
                        setEditingSkill({
                          ...editingSkill,
                          category: e.target.value as SkillCategory,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-[#111116] border border-white/10 text-sm text-white"
                    >
                      <option value="CREATIVE">CREATIVE</option>
                      <option value="TECHNOLOGY">TECHNOLOGY</option>
                      <option value="MULTIMEDIA">MULTIMEDIA</option>
                      <option value="WRITING">WRITING</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Focus label (e.g. Visual Systems)"
                      value={editingSkill.focusLabel}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, focusLabel: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingSkill.name.trim()) return;
                        setBusyAction(true);
                        try {
                          await saveSkill(editingSkill, isNewSkill);
                          setEditingSkill(null);
                          await loadAdminData();
                          notify('ok', 'Skill saved.');
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                    >
                      Save Skill
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSkill(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {skills.map((s) => (
                  <div key={s.id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-mono-tabular text-[#EF233C]">{s.category}</p>
                      <p className="font-display font-semibold text-white text-sm">{s.name}</p>
                      <p className="text-xs text-zinc-400">{s.focusLabel}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewSkill(false);
                          setEditingSkill(s);
                        }}
                        className="text-xs text-zinc-300 hover:text-white cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: `Delete skill "${s.name}"?`,
                            onConfirm: async () => {
                              await removeSkill(s.id);
                              await loadAdminData();
                              notify('ok', 'Skill deleted.');
                            },
                          })
                        }
                        className="text-xs text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* E. SERVICES MANAGEMENT */}
          {activeTab === 'services' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">Services Management</h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewService(true);
                    setEditingService({
                      id: `service-${Date.now()}`,
                      title: '',
                      description: '',
                      iconName: 'Layers',
                      ctaLabel: 'Contact',
                      order: services.length + 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Service</span>
                </button>
              </div>

              {editingService && (
                <div className="glass-panel rounded-2xl p-6 space-y-4 border border-[#EF233C]/40">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Service title"
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({ ...editingService, title: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="Button label"
                      value={editingService.ctaLabel}
                      onChange={(e) =>
                        setEditingService({ ...editingService, ctaLabel: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Service description"
                    value={editingService.description}
                    onChange={(e) =>
                      setEditingService({ ...editingService, description: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingService.title.trim()) return;
                        setBusyAction(true);
                        try {
                          await saveService(editingService, isNewService);
                          setEditingService(null);
                          await loadAdminData();
                          notify('ok', 'Service saved.');
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                    >
                      Save Service
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingService(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map((sv) => (
                  <div key={sv.id} className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-white">{sv.title}</h3>
                      <p className="text-xs text-zinc-400 mt-1">{sv.description}</p>
                    </div>
                    <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewService(false);
                          setEditingService(sv);
                        }}
                        className="text-xs text-white hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: `Delete service "${sv.title}"?`,
                            onConfirm: async () => {
                              await removeService(sv.id);
                              await loadAdminData();
                              notify('ok', 'Service deleted.');
                            },
                          })
                        }
                        className="text-xs text-red-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F. PHOTO GALLERY MANAGEMENT (HOSTED DIRECT LINKS ONLY) */}
          {activeTab === 'gallery' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    Photo Gallery Management
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Direct file uploads are disabled here. Host photos on Postimages and paste the Direct Link.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://postimages.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium text-white"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Postimages</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewGallery(true);
                      setEditingGallery({
                        id: `gallery-${Date.now()}`,
                        title: '',
                        caption: '',
                        category: 'Photography',
                        imageUrl: '',
                        visible: true,
                        order: gallery.length + 1,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Photo Link</span>
                  </button>
                </div>
              </div>

              {editingGallery && (
                <div className="glass-panel rounded-2xl p-6 space-y-4 border border-[#EF233C]/40">
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-zinc-300 leading-relaxed">
                    Upload your photo on{' '}
                    <a
                      href="https://postimages.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#EF233C] underline font-medium"
                    >
                      postimages.org
                    </a>
                    , copy the <strong>Direct link</strong> (must look like{' '}
                    <code className="text-white">https://i.postimg.cc/.../photo.jpg</code>), and paste it below.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Photo title"
                      value={editingGallery.title}
                      onChange={(e) =>
                        setEditingGallery({ ...editingGallery, title: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <select
                      value={editingGallery.category}
                      onChange={(e) =>
                        setEditingGallery({
                          ...editingGallery,
                          category: e.target.value as GalleryCategory,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-[#111116] border border-white/10 text-sm text-white"
                    >
                      <option value="Photography">Photography</option>
                      <option value="Graphics">Graphics</option>
                      <option value="Design">Design</option>
                      <option value="Thumbnails">Thumbnails</option>
                      <option value="Writing & Poetry">Writing &amp; Poetry</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Caption"
                    value={editingGallery.caption}
                    onChange={(e) =>
                      setEditingGallery({ ...editingGallery, caption: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="Postimages Direct Link (e.g. https://i.postimg.cc/.../image.jpg)"
                      value={editingGallery.imageUrl}
                      onChange={(e) =>
                        setEditingGallery({ ...editingGallery, imageUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    {isPostimagesPageNotDirect(editingGallery.imageUrl) && (
                      <p className="text-xs text-amber-300">
                        This looks like a Postimages webpage link. Please copy the <strong>Direct link</strong> starting with <code className="text-white">https://i.postimg.cc/</code> so the photo loads directly.
                      </p>
                    )}
                    {editingGallery.imageUrl.trim() && (
                      <div className="w-44 aspect-[4/3] rounded-xl overflow-hidden bg-black border border-white/10">
                        <img
                          src={resolveAssetUrl(editingGallery.imageUrl)}
                          alt="Hosted photo preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingGallery.visible}
                      onChange={(e) =>
                        setEditingGallery({ ...editingGallery, visible: e.target.checked })
                      }
                    />
                    <span>Visible on public Photo Gallery</span>
                  </label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingGallery.title.trim()) {
                          notify('err', 'Photo title is required.');
                          return;
                        }
                        if (!editingGallery.imageUrl.trim()) {
                          notify('err', 'Please paste a hosted direct image link.');
                          return;
                        }
                        setBusyAction(true);
                        try {
                          await saveGalleryItem(editingGallery, isNewGallery);
                          setEditingGallery(null);
                          await loadAdminData();
                          notify('ok', 'Photo gallery item saved.');
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                    >
                      Save Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingGallery(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gallery.map((g) => (
                  <div key={g.id} className="glass-panel rounded-2xl overflow-hidden flex flex-col">
                    <div className="aspect-[4/3] bg-[#0B0B0F]">
                      {g.imageUrl && (
                        <img
                          src={resolveAssetUrl(g.imageUrl)}
                          alt={g.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                          <span className="text-[#EF233C]">{g.category}</span>
                          <span className="text-zinc-500">{g.visible ? 'Visible' : 'Hidden'}</span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-white mt-0.5">{g.title}</h3>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNewGallery(false);
                            setEditingGallery(g);
                          }}
                          className="text-xs text-white hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              label: `Delete photo "${g.title}"?`,
                              onConfirm: async () => {
                                await removeGalleryItem(g.id);
                                await loadAdminData();
                                notify('ok', 'Photo deleted.');
                              },
                            })
                          }
                          className="text-xs text-red-400 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* F2. VIDEO GALLERY MANAGEMENT (HOSTED VIDEO LINKS ONLY) */}
          {activeTab === 'videos' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    Video Gallery Management
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Add videos using hosted links (YouTube, Vimeo, Google Drive, or direct MP4 URL).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewVideo(true);
                    setEditingVideo({
                      id: `video-${Date.now()}`,
                      title: '',
                      caption: '',
                      category: 'Video Edit',
                      videoUrl: '',
                      thumbnailUrl: '',
                      visible: true,
                      order: videos.length + 1,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Video Link</span>
                </button>
              </div>

              {editingVideo && (
                <div className="glass-panel rounded-2xl p-6 space-y-4 border border-[#EF233C]/40">
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-zinc-300 leading-relaxed">
                    Paste your hosted video link (YouTube, Vimeo, Google Drive share link, or direct <code className="text-white">.mp4</code> URL). Optionally paste a Postimages direct thumbnail link (leave blank for automatic YouTube thumbnail).
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Video title"
                      value={editingVideo.title}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, title: e.target.value })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    <select
                      value={editingVideo.category}
                      onChange={(e) =>
                        setEditingVideo({
                          ...editingVideo,
                          category: e.target.value as VideoCategory,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-[#111116] border border-white/10 text-sm text-white"
                    >
                      <option value="Video Edit">Video Edit</option>
                      <option value="Lyric Video">Lyric Video</option>
                      <option value="Reel & Short">Reel &amp; Short</option>
                      <option value="Motion Graphics">Motion Graphics</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    placeholder="Short caption or description"
                    value={editingVideo.caption}
                    onChange={(e) =>
                      setEditingVideo({ ...editingVideo, caption: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />

                  <input
                    type="url"
                    placeholder="Hosted Video Link (YouTube, Vimeo, Drive, or .mp4 URL)"
                    value={editingVideo.videoUrl}
                    onChange={(e) =>
                      setEditingVideo({ ...editingVideo, videoUrl: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />

                  <div className="space-y-2">
                    <input
                      type="url"
                      placeholder="Optional Thumbnail Direct Link (e.g. https://i.postimg.cc/.../thumb.jpg)"
                      value={editingVideo.thumbnailUrl}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, thumbnailUrl: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                    {isPostimagesPageNotDirect(editingVideo.thumbnailUrl) && (
                      <p className="text-xs text-amber-300">
                        Please use the Postimages <strong>Direct link</strong> starting with <code className="text-white">https://i.postimg.cc/</code> for the thumbnail.
                      </p>
                    )}
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingVideo.visible}
                      onChange={(e) =>
                        setEditingVideo({ ...editingVideo, visible: e.target.checked })
                      }
                    />
                    <span>Visible on public Video Gallery</span>
                  </label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!editingVideo.title.trim()) {
                          notify('err', 'Video title is required.');
                          return;
                        }
                        if (!editingVideo.videoUrl.trim()) {
                          notify('err', 'Please paste a hosted video URL.');
                          return;
                        }
                        setBusyAction(true);
                        try {
                          await saveVideoItem(editingVideo, isNewVideo);
                          setEditingVideo(null);
                          await loadAdminData();
                          notify('ok', 'Video saved to Video Gallery.');
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
                    >
                      Save Video
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingVideo(null)}
                      className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {videos.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
                  No hosted videos added yet. Click <strong>Add Video Link</strong> above to publish your first video.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {videos.map((v) => {
                    const parsed = parseVideoSource(v.videoUrl);
                    const thumb = resolveAssetUrl(v.thumbnailUrl || parsed.autoThumb || '');
                    return (
                      <div key={v.id} className="glass-panel rounded-2xl overflow-hidden flex flex-col">
                        <div className="aspect-video bg-[#0B0B0F] flex items-center justify-center">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={v.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Film className="w-8 h-8 text-zinc-500" />
                          )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                              <span className="text-[#EF233C]">{v.category}</span>
                              <span className="text-zinc-500">{v.visible ? 'Visible' : 'Hidden'}</span>
                            </div>
                            <h3 className="font-display text-sm font-bold text-white mt-0.5">{v.title}</h3>
                            <p className="text-xs text-zinc-400 truncate mt-1">{v.videoUrl}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setIsNewVideo(false);
                                setEditingVideo(v);
                              }}
                              className="text-xs text-white hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  label: `Delete video "${v.title}"?`,
                                  onConfirm: async () => {
                                    await removeVideoItem(v.id);
                                    await loadAdminData();
                                    notify('ok', 'Video deleted.');
                                  },
                                })
                              }
                              className="text-xs text-red-400 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* G. CONTACT & INBOX */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-white">
                  Contact Information &amp; Social Links
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">Phone Numbers (comma separated)</span>
                    <input
                      type="text"
                      value={draft.phones.join(', ')}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          phones: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">Email</span>
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">Facebook URL</span>
                    <input
                      type="url"
                      value={draft.facebookUrl}
                      onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">Instagram URL</span>
                    <input
                      type="url"
                      value={draft.instagramUrl}
                      onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">Telegram URL</span>
                    <input
                      type="url"
                      value={draft.telegramUrl}
                      onChange={(e) => setDraft({ ...draft, telegramUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">WhatsApp URL</span>
                    <input
                      type="url"
                      value={draft.whatsappUrl}
                      onChange={(e) => setDraft({ ...draft, whatsappUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                  <label className="space-y-1.5 text-xs">
                    <span className="text-zinc-400">GitHub URL</span>
                    <input
                      type="url"
                      value={draft.githubUrl}
                      onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-5 pt-2 text-xs text-zinc-300">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.enableContactForm}
                      onChange={(e) =>
                        setDraft({ ...draft, enableContactForm: e.target.checked })
                      }
                    />
                    <span>Enable Contact Form</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.enablePhoneContact}
                      onChange={(e) =>
                        setDraft({ ...draft, enablePhoneContact: e.target.checked })
                      }
                    />
                    <span>Enable Phone Numbers</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.enableEmailContact}
                      onChange={(e) =>
                        setDraft({ ...draft, enableEmailContact: e.target.checked })
                      }
                    />
                    <span>Enable Email Block</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.enableSocialLinks}
                      onChange={(e) =>
                        setDraft({ ...draft, enableSocialLinks: e.target.checked })
                      }
                    />
                    <span>Enable Social Links</span>
                  </label>
                </div>
              </div>

              {/* Inbox */}
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-white">
                  Visitor Messages Inbox ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="text-sm text-zinc-400">No visitor messages yet.</p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-semibold text-white">
                            {m.subject}
                            {!m.read && (
                              <span className="ml-2 text-xs text-[#EF233C]">(Unread)</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={async () => {
                                await markMessageRead(m.id, !m.read);
                                await loadAdminData();
                              }}
                              className="inline-flex items-center gap-1 text-zinc-300 hover:text-white cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{m.read ? 'Mark Unread' : 'Mark Read'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  label: `Delete message from ${m.name}?`,
                                  onConfirm: async () => {
                                    await removeContactMessage(m.id);
                                    await loadAdminData();
                                    notify('ok', 'Message deleted.');
                                  },
                                })
                              }
                              className="text-red-400 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400">
                          From: {m.name} ({m.email})
                        </p>
                        <p className="text-sm text-zinc-200 whitespace-pre-wrap">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* H. WEBSITE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Website Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Website Title</span>
                  <input
                    type="text"
                    value={draft.websiteTitle}
                    onChange={(e) => setDraft({ ...draft, websiteTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Navbar Logo Text</span>
                  <input
                    type="text"
                    value={draft.logoText}
                    onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Hero Kicker</span>
                  <input
                    type="text"
                    value={draft.heroKicker}
                    onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs">
                  <span className="text-zinc-400">Footer Copyright</span>
                  <input
                    type="text"
                    value={draft.footerCopyright}
                    onChange={(e) => setDraft({ ...draft, footerCopyright: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs sm:col-span-2">
                  <span className="text-zinc-400">SEO Page Title</span>
                  <input
                    type="text"
                    value={draft.seoTitle}
                    onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
                <label className="space-y-1.5 text-xs sm:col-span-2">
                  <span className="text-zinc-400">SEO Meta Description</span>
                  <textarea
                    rows={2}
                    value={draft.seoDescription}
                    onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
                  />
                </label>
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-zinc-300">Visible Sections</p>
                <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
                  {(
                    Object.keys(draft.visibleSections) as Array<
                      keyof SiteContent['visibleSections']
                    >
                  ).map((key) => (
                    <label key={key} className="inline-flex items-center gap-2 capitalize cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.visibleSections[key]}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            visibleSections: {
                              ...draft.visibleSections,
                              [key]: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>{key}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* I. THEME SETTINGS */}
          {activeTab === 'theme' && (
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-white">Theme Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-xs text-zinc-400">Primary Neon Accent Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={draft.themeSettings.accentColor}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            accentColor: e.target.value,
                          },
                        })
                      }
                      className="w-12 h-10 rounded-lg bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={draft.themeSettings.accentColor}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            accentColor: e.target.value,
                          },
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm font-mono-tabular text-white"
                    />
                  </div>
                </div>

                <label className="space-y-2 text-xs">
                  <span className="text-zinc-400">Background Appearance</span>
                  <select
                    value={draft.themeSettings.backgroundAppearance}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        themeSettings: {
                          ...draft.themeSettings,
                          backgroundAppearance: e.target.value as
                            | 'obsidian'
                            | 'charcoal-glow'
                            | 'minimal-black',
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#111116] border border-white/10 text-sm text-white"
                  >
                    <option value="obsidian">Obsidian Black (#050505) + Particles</option>
                    <option value="charcoal-glow">Charcoal Deep Glow</option>
                    <option value="minimal-black">Minimal Black (No Particles)</option>
                  </select>
                </label>

                <label className="space-y-2 text-xs">
                  <span className="text-zinc-400">Appearance Mode</span>
                  <select
                    value={draft.themeSettings.appearance}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        themeSettings: {
                          ...draft.themeSettings,
                          appearance: e.target.value as 'dark' | 'light',
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#111116] border border-white/10 text-sm text-white"
                  >
                    <option value="dark">Dark Glassmorphism (Default)</option>
                    <option value="light">Clean Daylight Mode</option>
                  </select>
                </label>

                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.themeSettings.animationsEnabled}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          themeSettings: {
                            ...draft.themeSettings,
                            animationsEnabled: e.target.checked,
                          },
                        })
                      }
                    />
                    <span>Enable Motion, Particles &amp; Hover Animations</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* FIREBASE SETUP GUIDE */}
          {activeTab === 'guide' && (
            <div className="glass-panel rounded-2xl p-6 space-y-4 text-sm text-zinc-300 leading-relaxed">
              <h2 className="font-display text-xl font-bold text-white">
                Firebase Architecture &amp; Security Guide
              </h2>
              <p>
                Connected Project: <code className="text-white">{firebaseProjectConfig.projectId}</code> · Database ID:{' '}
                <code className="text-white">{firebaseProjectConfig.firestoreDatabaseId}</code>
              </p>
              <ul className="list-disc list-inside space-y-2 text-zinc-400">
                <li>
                  <strong className="text-white">Authentication:</strong> Protected by Firebase Auth (Google Sign-In) with email verification checked in Firestore rules.
                </li>
                <li>
                  <strong className="text-white">Database Permissions:</strong> Public visitors can only read <code className="text-zinc-200">site_content/published</code> and visible projects/gallery items. Drafts and contact inbox messages are locked to verified admins.
                </li>
                <li>
                  <strong className="text-white">Image Storage:</strong> To enable direct file uploads in the Admin Panel, activate Firebase Storage in the Firebase Console and set Storage rules allowing authenticated admin writes.
                </li>
              </ul>
            </div>
          )}
        </main>
      </div>

      {/* Confirm before delete modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="glass-panel max-w-sm w-full rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">Confirm Deletion</h3>
            <p className="text-sm text-zinc-300">{confirmDelete.label}</p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDelete.onConfirm;
                  setConfirmDelete(null);
                  await fn();
                }}
                className="px-4 py-2 rounded-xl bg-[#EF233C] text-xs font-semibold text-white cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
