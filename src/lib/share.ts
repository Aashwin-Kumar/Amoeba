export interface ShareLinksInput {
  title: string;
  url: string;
  viaHandle?: string;
}

export interface ShareLinks {
  bluesky: string;
  facebook: string;
  linkedin: string;
  threads: string;
  x: string;
  hackerNews: string;
  email: string;
}

/**
 * Builds static, zero-tracker social share URLs for an article.
 */
export function buildShareLinks(input: ShareLinksInput): ShareLinks {
  const encodedUrl = encodeURIComponent(input.url);
  const encodedTitle = encodeURIComponent(input.title);
  const encodedCombined = encodeURIComponent(`${input.title} ${input.url}`);
  const cleanVia = input.viaHandle?.replace(/^@+/, "").trim();
  const viaParam = cleanVia ? `&via=${encodeURIComponent(cleanVia)}` : "";

  return {
    bluesky: `https://bsky.app/intent/compose?text=${encodedCombined}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    threads: `https://www.threads.net/intent/post?text=${encodedCombined}`,
    x: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}${viaParam}`,
    hackerNews: `https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${input.title}\n${input.url}`)}`,
  };
}
