export const ASSET_BUCKET = 'dermadelight-assets';

export function assetUrl(path: string, projectUrl = ''): string {
  const key = path.replace(/^\/images\//, '').replace(/^\/+/, '');
  if (!key || key.split('/').some(segment => segment === '..' || segment === '.')) {
    throw new Error('Invalid asset path');
  }
  if (!projectUrl) return `/images/${key}`;
  const base = new URL(projectUrl);
  if (base.protocol !== 'https:' && base.hostname !== 'localhost' && base.hostname !== '127.0.0.1') {
    throw new Error('Supabase URL must use HTTPS');
  }
  return `${base.origin}/storage/v1/object/public/${ASSET_BUCKET}/${key.split('/').map(encodeURIComponent).join('/')}`;
}

// Bundled assets are served from this build even when Supabase is configured.
const bundledWebp = new Set([
  'branding/logo.webp',
  'products/adults/facial-care/facial-exfoliating-scrub.webp',
  'products/adults/facial-care/micellar-cleansing-water.webp',
  'products/adults/facial-care/sunscreen-spf50.webp',
  'products/kids/kids-moisturising-body-lotion.webp',
  'products/kids/kids-gentle-hair-body-wash.webp',
  'products/kids/kids-nourishing-hair-cream.webp',
  'products/beard-care/beard-conditioner-spray.webp',
  'home/hero-adults.webp',
  'home/hero-kids.webp',
  'home/category-adults.webp',
  'home/category-beard.webp',
  'home/category-kids.webp',
  'home/hero-family.webp',
  'home/story-products.webp',
  'products/adults/facial-care/daily-facial-moisturiser.webp',
  'products/adults/facial-care/gentle-facial-cleanser.webp',
  'products/adults/facial-care/hyaluronic-acid-serum.webp',
  'products/adults/facial-care/hydrating-eye-cream.webp',
  'products/adults/facial-care/hydrating-facial-toner.webp',
  'products/adults/facial-care/moisturising-lip-balm.webp',
  'products/adults/facial-care/niacinamide-serum.webp',
  'products/adults/facial-care/nourishing-facial-oil.webp',
  'products/adults/facial-care/nourishing-night-cream.webp',
  'products/adults/facial-care/purifying-clay-mask.webp',
  'products/adults/facial-care/retinol-night-serum.webp',
  'products/adults/facial-care/vitamin-c-serum.webp',
  'products/beard-care/beard-balm.webp',
  'products/beard-care/beard-oil.webp',
  'products/beard-care/beard-wash.webp',
]);

export function imageCandidates(path: string, projectUrl = ''): string[] {
  const key = path.replace(/^\/images\//, '').replace(/^\/+/, '');
  if (bundledWebp.has(key)) return [assetUrl(key)];
  return [path, ...['png', 'jpg', 'jpeg'].map(extension => path.replace(/\.webp$/, `.${extension}`))]
    .filter((value, index, all) => all.indexOf(value) === index)
    .map(value => assetUrl(value, projectUrl));
}
