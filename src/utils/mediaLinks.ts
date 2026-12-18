export interface ParsedVideoSource {
  kind: 'iframe' | 'video' | 'external';
  embedUrl: string;
  autoThumb?: string;
}

export function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const url = rawUrl.trim();
  if (!url) {
    return { kind: 'external', embedUrl: '' };
  }

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    return {
      kind: 'iframe',
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      autoThumb: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Google Drive preview link
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  // Direct HTML5 video file
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
    return {
      kind: 'video',
      embedUrl: url,
    };
  }

  return {
    kind: 'external',
    embedUrl: url,
  };
}

export function isPostimagesPageNotDirect(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  return (
    (trimmed.includes('postimg.cc/') || trimmed.includes('postimages.org/')) &&
    !trimmed.includes('i.postimg.cc/')
  );
}
