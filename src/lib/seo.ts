import { useEffect } from 'react';

const SITE_NAME = 'Fours Tower – Sun Property';
export const BASE_URL = 'https://sunneocity.info';

export const DEFAULT_DESCRIPTION =
  'Fours Tower – Tháp Bốn Mùa, kiệt tác bất động sản nghỉ dưỡng tại Nam Đà Nẵng. Căn hộ, nhà phố, đất nền cao cấp do Sun Property phát triển. Liên hệ: 0947 92 43 43.';

export const DEFAULT_KEYWORDS =
  'Fours Tower, Tháp Bốn Mùa, Sun Property, bất động sản Nam Đà Nẵng, căn hộ Đà Nẵng, nhà phố Đà Nẵng, đất nền Nam Đà Nẵng, dự án bất động sản Đà Nẵng 2025, sunneocity';

export interface SeoMeta {
  /** Plain page title — SITE_NAME suffix is appended automatically. */
  title: string;
  description: string;
  keywords?: string;
  /** Full URL to social share image (1200×630 recommended). */
  ogImage?: string;
  /** Full canonical URL (defaults to BASE_URL + current pathname). */
  canonical?: string;
}

// ---------- DOM helpers ----------

function setMetaName(name: string, content: string) {
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setMetaProperty(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

// ---------- Core apply ----------

export function applySeoMeta({ title, description, keywords, ogImage, canonical }: SeoMeta) {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const url = canonical ?? `${BASE_URL}${window.location.pathname}`;
  const desc = description || DEFAULT_DESCRIPTION;
  const kw = keywords ?? DEFAULT_KEYWORDS;

  document.title = fullTitle;

  setMetaName('description', desc);
  setMetaName('keywords', kw);

  setMetaProperty('og:title', fullTitle);
  setMetaProperty('og:description', desc);
  setMetaProperty('og:url', url);
  if (ogImage) {
    setMetaProperty('og:image', ogImage);
    setMetaName('twitter:image', ogImage);
  }

  setMetaName('twitter:title', fullTitle);
  setMetaName('twitter:description', desc);

  setCanonical(url);
}

// ---------- React hook ----------

/**
 * Apply SEO meta tags whenever any dependency in `meta` changes.
 * Runs on mount and on subsequent updates.
 */
export function useSeoMeta(meta: SeoMeta) {
  useEffect(() => {
    applySeoMeta(meta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.title, meta.description, meta.keywords, meta.ogImage, meta.canonical]);
}
