export type VideoSource =
  | { kind: 'youtube'; id: string }
  | { kind: 'vimeo'; id: string }
  | { kind: 'file'; url: string };

export function parseVideo(url: string): VideoSource {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return { kind: 'youtube', id: yt[1] };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { kind: 'vimeo', id: vm[1] };
  return { kind: 'file', url };
}

export function embedUrl(src: VideoSource): string {
  if (src.kind === 'youtube') return `https://www.youtube.com/embed/${src.id}?autoplay=1&rel=0&modestbranding=1`;
  if (src.kind === 'vimeo') return `https://player.vimeo.com/video/${src.id}?autoplay=1&title=0&byline=0`;
  return src.url;
}

export function videoThumb(url: string | null, thumb: string | null): string | null {
  if (thumb) return thumb;
  if (!url) return null;
  const src = parseVideo(url);
  if (src.kind === 'youtube') return `https://img.youtube.com/vi/${src.id}/maxresdefault.jpg`;
  return null;
}

export function siteThumb(url: string | null, thumb: string | null): string | null {
  if (thumb) return thumb;
  if (!url) return null;
  return `https://image.thum.io/get/width/1200/crop/800/${url}`;
}

export function prettyUrl(url: string | null): string {
  if (!url) return '';
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}
