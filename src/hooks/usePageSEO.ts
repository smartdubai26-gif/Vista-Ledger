import { useEffect } from 'react';

export interface PageSEOConfig {
  title: string;
  description: string;
  path: string;
  type?: 'article' | 'website';
  image?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Lightweight client-side SEO helper that keeps document.title,
 * meta description, canonical URL, Open Graph, and Twitter tags
 * synchronized when navigating between Vista routes.
 */
export function usePageSEO({
  title,
  description,
  path,
  type = 'website',
  image,
}: PageSEOConfig) {
  useEffect(() => {
    document.title = title;

    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://vista-media.example';
    const canonicalUrl = `${origin}${path}`;
    const absoluteImage = image
      ? image.startsWith('http')
        ? image
        : `${origin}${image}`
      : undefined;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    if (absoluteImage) {
      upsertMeta('property', 'og:image', absoluteImage);
      upsertMeta('name', 'twitter:image', absoluteImage);
    }

    upsertCanonical(canonicalUrl);
  }, [title, description, path, type, image]);
}

/**
 * Injects one or more JSON-LD structured data scripts into document.head
 * while the component is mounted, cleaning them up on unmount.
 */
export function useJsonLd(id: string, data: Record<string, unknown>) {
  useEffect(() => {
    const serialized = JSON.stringify(data);
    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      document.head.appendChild(script);
    }
    script.textContent = serialized;

    return () => {
      const existing = document.getElementById(id);
      if (existing) {
        existing.remove();
      }
    };
  }, [id, data]);
}
