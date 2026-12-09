import type { Metadata } from "next";

export const SITE_URL = "https://www.netcad.company";
export const SITE_NAME = "NETCAD";
export const SITE_TAGLINE = "Learn Today. Engineer Tomorrow.";
export const SITE_YOUTUBE = "https://www.youtube.com/@netcadit";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/netcad-logo.jpg`;

export function canonicalUrl(path: string = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? SITE_URL : `${SITE_URL}${clean}`;
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  image = DEFAULT_OG_IMAGE,
  type = "website",
  noindex = false,
}: {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const url = canonicalUrl(path);
  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type,
      locale: "en_US",
      images: [
        {
          url: image,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function stripMarkdownAndHtml(text: string, maxLen = 160): string {
  if (!text) return "";
  const cleaned = text
    .replace(/!\[.*?\]\(.*?\)/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_`~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.substring(0, maxLen - 3).trimEnd() + "...";
}

export function extractKeywords(title: string): string[] {
  const stopWords = new Set([
    "the", "and", "for", "with", "from", "into", "your", "part",
    "complete", "guide", "introduction", "free", "now", "are",
  ]);
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));
}

export function scoreTopicMatch(sourceTitle: string, targetTitle: string): number {
  const a = extractKeywords(sourceTitle);
  const b = new Set(extractKeywords(targetTitle));
  let score = 0;
  for (const word of a) {
    if (b.has(word)) score += 2;
  }
  const sLow = sourceTitle.toLowerCase();
  const tLow = targetTitle.toLowerCase();
  const pairs: [string, string][] = [
    ["vlan", "vlan"],
    ["vtp", "vtp"],
    ["stp", "spanning tree"],
    ["spanning tree", "stp"],
    ["roas", "router-on-a-stick"],
    ["router-on-a-stick", "roas"],
    ["ivr", "inter-vlan"],
    ["inter-vlan", "ivr"],
    ["etherchannel", "etherchannel"],
    ["routing", "routing"],
    ["static", "static"],
    ["telemetry", "telemetry"],
    ["f1", "formula 1"],
    ["cisco", "cisco"],
    ["switch", "switch"],
    ["firewall", "firewall"],
  ];
  for (const [k1, k2] of pairs) {
    if (sLow.includes(k1) && tLow.includes(k2)) score += 4;
  }
  return score;
}
