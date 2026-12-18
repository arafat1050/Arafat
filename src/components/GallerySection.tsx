import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import type {
  GalleryCategory,
  GalleryItem,
  VideoCategory,
  VideoItem,
} from '../types/portfolio';
import { parseVideoSource } from '../utils/mediaLinks';
import { resolveAssetUrl } from '../utils/assetUrl';
import { RevealSection } from './RevealSection';

interface GallerySectionProps {
  items: GalleryItem[];
  videos: VideoItem[];
  accentColor: string;
  animationsEnabled: boolean;
}

const PHOTO_CATEGORIES: Array<'All' | GalleryCategory> = [
  'All',
  'Photography',
  'Graphics',
  'Design',
  'Thumbnails',
  'Writing & Poetry',
];

const VIDEO_CATEGORIES: Array<'All' | VideoCategory> = [
  'All',
  'Video Edit',
  'Lyric Video',
  'Reel & Short',
  'Motion Graphics',
  'Other',
];

export function GallerySection({
  items,
  videos,
  accentColor,
  animationsEnabled,
}: GallerySectionProps) {
  const [galleryMode, setGalleryMode] = useState<'photos' | 'videos'>('photos');
  const [photoFilter, setPhotoFilter] = useState<'All' | GalleryCategory>('All');
  const [videoFilter, setVideoFilter] = useState<'All' | VideoCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredPhotos =
    photoFilter === 'All'
      ? items
      : items.filter((item) => item.category === photoFilter);

  const filteredVideos =
    videoFilter === 'All'
      ? videos
      : videos.filter((vid) => vid.category === videoFilter);

  useEffect(() => {
    if (lightboxIndex === null && !activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setActiveVideo(null);
      }
      if (lightboxIndex !== null && filteredPhotos.length > 0) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % filteredPhotos.length
          );
        }
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, activeVideo, filteredPhotos.length]);

  const activePhoto =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  const parsedActiveVideo = activeVideo
    ? parseVideoSource(activeVideo.videoUrl)
    : null;

  return (
    <section id="gallery" className="relative py-20 lg:py-28 z-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <RevealSection animationsEnabled={animationsEnabled}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p
                className="text-xs font-mono-tabular tracking-[0.2em] mb-3"
                style={{ color: accentColor }}
              >
                Creative Gallery
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Photo &amp; Video Showcase
              </h2>
            </div>

            {/* Primary switcher: Photo Gallery vs Video Gallery */}
            <div
              role="tablist"
              aria-label="Gallery media type"
              className="inline-flex items-center gap-1.5 p-1.5 rounded-xl glass-panel self-start lg:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={galleryMode === 'photos'}
                onClick={() => setGalleryMode('photos')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  galleryMode === 'photos'
                    ? 'text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
                style={galleryMode === 'photos' ? { backgroundColor: accentColor } : undefined}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Photo Gallery ({items.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={galleryMode === 'videos'}
                onClick={() => setGalleryMode('videos')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  galleryMode === 'videos'
                    ? 'text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
                style={galleryMode === 'videos' ? { backgroundColor: accentColor } : undefined}
              >
                <Film className="w-4 h-4" />
                <span>Video Gallery ({videos.length})</span>
              </button>
            </div>
          </div>

          {/* PHOTO GALLERY TAB */}
          {galleryMode === 'photos' && (
            <>
              <div
                role="tablist"
                aria-label="Filter photos by category"
                className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl glass-panel w-fit mb-8"
              >
                {PHOTO_CATEGORIES.map((cat) => {
                  const active = photoFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setPhotoFilter(cat);
                        setLightboxIndex(null);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                        active
                          ? 'text-white shadow-sm'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                      }`}
                      style={active ? { backgroundColor: accentColor } : undefined}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {filteredPhotos.length === 0 ? (
                <div className="glass-panel rounded-2xl p-12 text-center text-sm text-zinc-400">
                  No photos found in this category yet.
                </div>
              ) : (
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                  {filteredPhotos.map((item, idx) => (
                    <figure
                      key={item.id}
                      onClick={() => setLightboxIndex(idx)}
                      className="break-inside-avoid group relative glass-panel rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-white/25"
                    >
                      <div className="relative bg-[#0B0B0F] overflow-hidden">
                        {!failedImages[item.id] && item.imageUrl ? (
                          <img
                            src={resolveAssetUrl(item.imageUrl)}
                            alt={item.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="aspect-[4/3] w-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#141418] to-[#08080A] text-center">
                            <span className="font-display text-lg font-semibold text-white">
                              {item.title}
                            </span>
                            <span className="text-xs text-zinc-400 mt-1">{item.category}</span>
                          </div>
                        )}

                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300"
                        />
                        <div className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 className="w-4 h-4" />
                        </div>

                        <figcaption className="p-5 sm:absolute sm:inset-x-0 sm:bottom-0 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                          <p
                            className="text-[11px] font-mono-tabular mb-1"
                            style={{ color: accentColor }}
                          >
                            {item.category}
                          </p>
                          <h3 className="font-display text-base font-semibold text-white">
                            {item.title}
                          </h3>
                          {item.caption && (
                            <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                              {item.caption}
                            </p>
                          )}
                        </figcaption>
                      </div>
                    </figure>
                  ))}
                </div>
              )}
            </>
          )}

          {/* VIDEO GALLERY TAB */}
          {galleryMode === 'videos' && (
            <>
              <div
                role="tablist"
                aria-label="Filter videos by category"
                className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl glass-panel w-fit mb-8"
              >
                {VIDEO_CATEGORIES.map((cat) => {
                  const active = videoFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setVideoFilter(cat)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                        active
                          ? 'text-white shadow-sm'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                      }`}
                      style={active ? { backgroundColor: accentColor } : undefined}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {filteredVideos.length === 0 ? (
                <div className="glass-panel rounded-2xl p-12 text-center space-y-2">
                  <Film className="w-8 h-8 mx-auto text-zinc-500" />
                  <p className="font-display text-base font-semibold text-white">
                    No hosted videos published yet
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
                    Hosted video links added from the Admin Dashboard Video Gallery will appear here with inline playback.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredVideos.map((vid) => {
                    const parsed = parseVideoSource(vid.videoUrl);
                    const thumb = resolveAssetUrl(vid.thumbnailUrl || parsed.autoThumb || '');
                    return (
                      <article
                        key={vid.id}
                        onClick={() => setActiveVideo(vid)}
                        className="group glass-panel rounded-2xl overflow-hidden cursor-pointer flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-white/25"
                      >
                        <div className="relative aspect-video bg-[#0B0B0F] overflow-hidden">
                          {thumb && !failedImages[vid.id] ? (
                            <img
                              src={thumb}
                              alt={`${vid.title} video thumbnail`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [vid.id]: true }))
                              }
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#161014] via-[#0B0B0E] to-[#050505] p-6">
                              <Film className="w-9 h-9 text-zinc-500 mb-2" />
                              <span className="text-xs text-zinc-400">{vid.category}</span>
                            </div>
                          )}

                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span
                              className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-transform duration-200 group-hover:scale-110"
                              style={{
                                backgroundColor: accentColor,
                                boxShadow: `0 0 28px -4px ${accentColor}`,
                              }}
                            >
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </span>
                          </div>
                        </div>

                        <div className="p-5 space-y-1.5 flex-1">
                          <p
                            className="text-[11px] font-mono-tabular"
                            style={{ color: accentColor }}
                          >
                            {vid.category}
                          </p>
                          <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                            {vid.title}
                          </h3>
                          {vid.caption && (
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 line-clamp-2">
                              {vid.caption}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </RevealSection>
      </div>

      {/* Photo Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[90] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {filteredPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length);
                }}
                aria-label="Previous gallery item"
                className="absolute left-4 sm:left-6 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length);
                }}
                aria-label="Next gallery item"
                className="absolute right-4 sm:right-6 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={resolveAssetUrl(activePhoto.imageUrl)}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain shadow-2xl border border-white/10"
            />
            <div className="text-center max-w-xl">
              <p className="text-xs font-mono-tabular" style={{ color: accentColor }}>
                {activePhoto.category} · {lightboxIndex + 1} / {filteredPhotos.length}
              </p>
              <h3 className="font-display text-xl font-bold text-white mt-1">
                {activePhoto.title}
              </h3>
              {activePhoto.caption && (
                <p className="text-sm text-zinc-300 mt-1">{activePhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && parsedActiveVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          className="fixed inset-0 z-[90] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveVideo(null)}
        >
          <button
            type="button"
            onClick={() => setActiveVideo(null)}
            aria-label="Close video player"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="max-w-4xl w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl">
              {parsedActiveVideo.kind === 'iframe' && (
                <iframe
                  src={parsedActiveVideo.embedUrl}
                  title={activeVideo.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              )}
              {parsedActiveVideo.kind === 'video' && (
                <video
                  src={parsedActiveVideo.embedUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full"
                />
              )}
              {parsedActiveVideo.kind === 'external' && (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8 text-center">
                  <Film className="w-10 h-10 text-zinc-400" />
                  <p className="text-sm text-zinc-300 max-w-md">
                    This hosted video opens on its external platform.
                  </p>
                  <a
                    href={parsedActiveVideo.embedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Watch Hosted Video</span>
                  </a>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono-tabular" style={{ color: accentColor }}>
                  {activeVideo.category}
                </p>
                <h3 className="font-display text-xl font-bold text-white mt-0.5">
                  {activeVideo.title}
                </h3>
                {activeVideo.caption && (
                  <p className="text-sm text-zinc-300 mt-1">{activeVideo.caption}</p>
                )}
              </div>
              <a
                href={activeVideo.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Source Link</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
