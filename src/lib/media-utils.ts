export type ResolvedMediaKind = "video" | "embed" | "image";

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;

export function isVideoUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("data:video/") || trimmed.startsWith("blob:")) return true;
  return VIDEO_EXT_RE.test(trimmed);
}

export function getEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // YouTube
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d{6,})/i);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0&portrait=0`;
  }

  // Cloudflare Stream (iframe / watch URL)
  const cfMatch = trimmed.match(
    /(?:iframe\.videodelivery\.net|customer-[a-z0-9-]+\.cloudflarestream\.com)\/([A-Za-z0-9]{16,})/i
  );
  if (cfMatch?.[1]) {
    return trimmed.includes("/iframe") ? trimmed : `https://iframe.videodelivery.net/${cfMatch[1]}`;
  }

  // Loom
  const loomMatch = trimmed.match(/loom\.com\/(?:share|embed)\/([A-Za-z0-9]+)/i);
  if (loomMatch?.[1]) {
    return `https://www.loom.com/embed/${loomMatch[1]}`;
  }

  return null;
}

export function resolveMediaKind(
  url?: string | null,
  explicitKind?: string
): ResolvedMediaKind {
  if (explicitKind === "video" && getEmbedUrl(url)) return "embed";
  if (getEmbedUrl(url)) return "embed";
  if (explicitKind === "video" || isVideoUrl(url)) return "video";
  return "image";
}
