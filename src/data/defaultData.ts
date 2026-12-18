import type {
  GalleryItem,
  ProjectItem,
  ServiceItem,
  SkillItem,
  SiteContent,
} from '../types/portfolio';

export const HERO_PORTRAIT_URL =
  '/assets/aistudio/file_00000000319882119b782e9d1309a449_d214ca67.png';
export const ABOUT_PORTRAIT_URL =
  '/assets/aistudio/file_0000000076f88208bbbcdeaac31d7f17_076eea20.png';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  status: 'published',
  fullName: 'Arafat Hossain',
  professionalTitle: 'Digital Creator | Web Enthusiast | Video Editor | Writer | Poet',
  mainTagline: 'Dream Big. Create More. Inspire Others.',
  secondaryTagline: 'Creating Digital Experiences Through Creativity.',
  aboutHeading: 'Behind The Creativity',
  aboutIntro:
    'I am Arafat Hossain, a digital creator, web enthusiast, video editor, writer, and poet. I love exploring creative ideas, experimenting with digital technology, creating visual experiences, and expressing thoughts through words.',
  creativePhilosophy:
    'My journey is driven by curiosity, creativity, and the desire to learn something new every day.',
  heroImageUrl: HERO_PORTRAIT_URL,
  aboutImageUrl: ABOUT_PORTRAIT_URL,
  journeyTimeline: [
    {
      id: 'journey-1',
      phase: 'Foundation',
      title: 'Words, Poetry & Creative Thinking',
      description:
        'Started expressing perspectives through Bengali poetry, reflective prose, and rhythmic storytelling.',
    },
    {
      id: 'journey-2',
      phase: 'Visual Craft',
      title: 'Video Editing & Visual Direction',
      description:
        'Explored visual pacing, color mood, lyric edits, and high-contrast thumbnail composition.',
    },
    {
      id: 'journey-3',
      phase: 'Digital Web',
      title: 'Web Design & Interactive Experiments',
      description:
        'Building responsive interfaces, e-commerce concepts, and personal creative spaces on the modern web.',
    },
    {
      id: 'journey-4',
      phase: '2026 Focus',
      title: 'Unified Digital Identity',
      description:
        'Bringing storytelling, motion editing, and frontend craft together under one cohesive creative brand.',
    },
  ],
  phones: ['+8801410556747', '+8801350292697'],
  email: 'mohammadarafathossain420@gmail.com',
  facebookUrl: 'https://www.facebook.com/share/1HDzUnDSS5/',
  instagramUrl: 'https://www.instagram.com/itzme.arafat.126?fqnt=MW55Zzl5eHBuZjZtbw==',
  telegramUrl: 'https://t.me/arafathossain236',
  whatsappUrl: 'https://wa.me/8801410556747',
  githubUrl: 'https://github.com/arafat1050',
  enableContactForm: true,
  enablePhoneContact: true,
  enableEmailContact: true,
  enableSocialLinks: true,
  websiteTitle: 'Arafat Hossain | Official Personal Portfolio',
  logoText: 'ARAFAT.',
  heroKicker: 'PORTFOLIO · 2026',
  seoTitle: 'Arafat Hossain | Official Personal Portfolio',
  seoDescription:
    'Official personal portfolio of Arafat Hossain — Digital Creator, Web Enthusiast, Video Editor, Writer, and Poet.',
  footerCopyright: '© 2026 Arafat Hossain. All Rights Reserved.',
  visibleSections: {
    about: true,
    skills: true,
    projects: true,
    services: true,
    gallery: true,
    contact: true,
    social: true,
  },
  themeSettings: {
    accentColor: '#EF233C',
    backgroundAppearance: 'obsidian',
    animationsEnabled: true,
    appearance: 'dark',
  },
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'project-tech-chaya',
    title: 'Tech Chaya',
    description:
      'Technology & Gadget Store concept exploring dark-mode product presentation, sleek hardware curation, and clean storefront navigation.',
    imageUrl: '/src/assets/images/project_tech_chaya_1797587224960.jpg',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'E-Commerce UI'],
    liveUrl: '',
    githubUrl: 'https://github.com/arafat1050',
    status: 'Concept',
    visible: true,
    order: 1,
  },
  {
    id: 'project-bikolpo',
    title: 'Bikolpo',
    description:
      'E-commerce Website Concept focused on minimal luxury product framing, structured category filtering, and modern responsive grids.',
    imageUrl: '/src/assets/images/project_bikolpo_1797587226664.jpg',
    tags: ['Web Design', 'Responsive UI', 'Storefront Concept'],
    liveUrl: '',
    githubUrl: 'https://github.com/arafat1050',
    status: 'Concept',
    visible: true,
    order: 2,
  },
  {
    id: 'project-explore',
    title: 'Explore',
    description:
      'E-commerce Platform Concept crafted around curated lifestyle essentials, high-contrast editorial visuals, and intuitive discovery.',
    imageUrl: '/src/assets/images/project_explore_1797587225795.jpg',
    tags: ['UI Architecture', 'CSS Grid', 'Visual Direction'],
    liveUrl: '',
    githubUrl: 'https://github.com/arafat1050',
    status: 'Concept',
    visible: true,
    order: 3,
  },
  {
    id: 'project-arafat-lyrics',
    title: 'Arafat Lyrics Official',
    description:
      'Creative Music & Video Content showcase pairing atmospheric lyric typography, synchronized audio pacing, and moody visual color grading.',
    imageUrl: '/src/assets/images/project_arafat_lyrics_1797587227162.jpg',
    tags: ['Video Editing', 'Typography', 'Visual Storytelling'],
    liveUrl: '',
    githubUrl: '',
    status: 'In Progress',
    visible: true,
    order: 4,
  },
  {
    id: 'project-personal-web',
    title: 'Personal Web Projects',
    description:
      'Ongoing collection of interactive frontend experiments, layout studies, CSS motion prototypes, and creative web utilities.',
    imageUrl: '',
    tags: ['HTML', 'CSS', 'JavaScript', 'Motion Experiments'],
    liveUrl: '',
    githubUrl: 'https://github.com/arafat1050',
    status: 'Experiment',
    visible: true,
    order: 5,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  // CREATIVE
  {
    id: 'skill-creative-1',
    name: 'Digital Content Creation',
    category: 'CREATIVE',
    focusLabel: 'Core Discipline',
    iconName: 'Sparkles',
    order: 1,
  },
  {
    id: 'skill-creative-2',
    name: 'Creative Thinking',
    category: 'CREATIVE',
    focusLabel: 'Ideation & Concept',
    iconName: 'Lightbulb',
    order: 2,
  },
  {
    id: 'skill-creative-3',
    name: 'Storytelling',
    category: 'CREATIVE',
    focusLabel: 'Narrative Craft',
    iconName: 'BookOpen',
    order: 3,
  },
  {
    id: 'skill-creative-4',
    name: 'Content Development',
    category: 'CREATIVE',
    focusLabel: 'Editorial Planning',
    iconName: 'Layers',
    order: 4,
  },
  // TECHNOLOGY
  {
    id: 'skill-tech-1',
    name: 'HTML',
    category: 'TECHNOLOGY',
    focusLabel: 'Semantic Markup',
    iconName: 'Code2',
    order: 5,
  },
  {
    id: 'skill-tech-2',
    name: 'CSS',
    category: 'TECHNOLOGY',
    focusLabel: 'Modern Layouts & Motion',
    iconName: 'Palette',
    order: 6,
  },
  {
    id: 'skill-tech-3',
    name: 'JavaScript',
    category: 'TECHNOLOGY',
    focusLabel: 'Interactive Logic',
    iconName: 'Terminal',
    order: 7,
  },
  {
    id: 'skill-tech-4',
    name: 'Web Design',
    category: 'TECHNOLOGY',
    focusLabel: 'Visual Systems',
    iconName: 'Layout',
    order: 8,
  },
  {
    id: 'skill-tech-5',
    name: 'Responsive UI Design',
    category: 'TECHNOLOGY',
    focusLabel: 'Adaptive Interfaces',
    iconName: 'Smartphone',
    order: 9,
  },
  // MULTIMEDIA
  {
    id: 'skill-media-1',
    name: 'Video Editing',
    category: 'MULTIMEDIA',
    focusLabel: 'Rhythm & Color',
    iconName: 'Film',
    order: 10,
  },
  {
    id: 'skill-media-2',
    name: 'Thumbnail Design',
    category: 'MULTIMEDIA',
    focusLabel: 'High-Contrast Framing',
    iconName: 'Image',
    order: 11,
  },
  {
    id: 'skill-media-3',
    name: 'Visual Content Creation',
    category: 'MULTIMEDIA',
    focusLabel: 'Digital Aesthetics',
    iconName: 'Camera',
    order: 12,
  },
  // WRITING
  {
    id: 'skill-writing-1',
    name: 'Creative Writing',
    category: 'WRITING',
    focusLabel: 'Expressive Prose',
    iconName: 'Feather',
    order: 13,
  },
  {
    id: 'skill-writing-2',
    name: 'Poetry',
    category: 'WRITING',
    focusLabel: 'Verse & Metaphor',
    iconName: 'PenTool',
    order: 14,
  },
  {
    id: 'skill-writing-3',
    name: 'Bengali Writing',
    category: 'WRITING',
    focusLabel: 'Mother-Tongue Expression',
    iconName: 'FileText',
    order: 15,
  },
  {
    id: 'skill-writing-4',
    name: 'Storytelling',
    category: 'WRITING',
    focusLabel: 'Emotional Resonance',
    iconName: 'ScrollText',
    order: 16,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'service-1',
    title: 'Digital Content Creation',
    description:
      'Cohesive visual and written digital content tailored to express authentic ideas with clarity and distinct dark-editorial mood.',
    iconName: 'Layers',
    ctaLabel: 'Discuss Content',
    order: 1,
  },
  {
    id: 'service-2',
    title: 'Video Editing',
    description:
      'Clean cuts, atmospheric color balance, kinetic lyric timing, and rhythmic storytelling designed to hold viewer attention.',
    iconName: 'Film',
    ctaLabel: 'Book an Edit',
    order: 2,
  },
  {
    id: 'service-3',
    title: 'Thumbnail & Visual Design',
    description:
      'High-contrast portrait composites, focal lighting, and expressive typography built to make digital stories stand out immediately.',
    iconName: 'Image',
    ctaLabel: 'Request Design',
    order: 3,
  },
  {
    id: 'service-4',
    title: 'Basic Website Development',
    description:
      'Responsive, clean HTML, CSS, and JavaScript web experiences crafted for personal brands, concepts, and digital showcases.',
    iconName: 'Code2',
    ctaLabel: 'Start a Site',
    order: 4,
  },
  {
    id: 'service-5',
    title: 'Creative Writing',
    description:
      'Reflective prose, Bengali poetry, captions, and narrative scripts written with warmth, cadence, and literary intention.',
    iconName: 'Feather',
    ctaLabel: 'Collaborate',
    order: 5,
  },
  {
    id: 'service-6',
    title: 'Digital Branding',
    description:
      'Consistent visual language, bio positioning, and aesthetic direction for emerging creators and independent digital projects.',
    iconName: 'Compass',
    ctaLabel: 'Shape Brand',
    order: 6,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gallery-1',
    title: 'Midnight Rain Reflections',
    caption: 'Atmospheric night street study capturing crimson light trails and wet pavement contrast.',
    category: 'Photography',
    imageUrl: '/src/assets/images/gallery_night_photography_1797587227881.jpg',
    visible: true,
    order: 1,
  },
  {
    id: 'gallery-2',
    title: 'Poetry & Brass Ink Study',
    caption: 'Handwritten verse and quiet evening light — celebrating the tactile craft of creative writing.',
    category: 'Writing & Poetry',
    imageUrl: '/src/assets/images/gallery_poetry_desk_1797587225879.jpg',
    visible: true,
    order: 2,
  },
  {
    id: 'gallery-3',
    title: 'Tech Chaya Product Frame',
    caption: 'Dark obsidian studio lighting study for modern hardware and gadget photography.',
    category: 'Graphics',
    imageUrl: '/src/assets/images/project_tech_chaya_1797587224960.jpg',
    visible: true,
    order: 3,
  },
  {
    id: 'gallery-4',
    title: 'Bikolpo Glass UI Concept',
    caption: 'Translucent glassmorphism storefront frame with warm crimson highlights.',
    category: 'Design',
    imageUrl: '/src/assets/images/project_bikolpo_1797587226664.jpg',
    visible: true,
    order: 4,
  },
  {
    id: 'gallery-5',
    title: 'Lyric Suite Timeline Mood',
    caption: 'Cinematic dark editing environment crafted for music video storytelling and thumbnails.',
    category: 'Thumbnails',
    imageUrl: '/src/assets/images/project_arafat_lyrics_1797587227162.jpg',
    visible: true,
    order: 5,
  },
  {
    id: 'gallery-6',
    title: 'Explore Basalt Editorial',
    caption: 'Tactile flat-lay composition pairing leather, stone, and warm directional shadow.',
    category: 'Photography',
    imageUrl: '/src/assets/images/project_explore_1797587225795.jpg',
    visible: true,
    order: 6,
  },
];
