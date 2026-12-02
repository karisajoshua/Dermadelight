import { useEffect, useState, type ReactNode } from 'react';
import { imageCandidates } from './asset-url';

const projectUrl = import.meta.env.VITE_SUPABASE_URL || '';
export const homeAssets = {
  hero: 'home/hero-family.webp', adults: 'home/category-adults.webp',
  kids: 'home/category-kids.webp', beard: 'home/category-beard.webp', story: 'home/story-products.webp',
};

export function AssetImage({ path, alt, className, fallback }: {
  path: string; alt: string; className?: string; fallback?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [path]);
  const sources = imageCandidates(path, projectUrl);
  if (index >= sources.length) return <>{fallback}</>;
  return <img src={sources[index]} alt={alt} className={className} loading="lazy" onError={() => setIndex(value => value + 1)} />;
}

export function AssetBackground({ path, className, children, label }: {
  path: string; className: string; children?: ReactNode; label?: string;
}) {
  const [source, setSource] = useState<string>();
  useEffect(() => {
    let cancelled = false;
    const candidates = imageCandidates(path, projectUrl);
    let index = 0;
    const probe = new Image();
    const next = () => { if (!cancelled && index < candidates.length) probe.src = candidates[index++]; };
    probe.onload = () => { if (!cancelled) setSource(probe.src); };
    probe.onerror = next;
    setSource(undefined);
    next();
    return () => { cancelled = true; probe.onload = null; probe.onerror = null; };
  }, [path]);
  return <div className={className} style={{ backgroundImage: source ? `url("${source}")` : 'none' }}
    role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>{children}</div>;
}
