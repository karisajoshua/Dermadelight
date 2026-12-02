import test from 'node:test';
import assert from 'node:assert/strict';
import { assetUrl, imageCandidates } from '../src/asset-url.ts';

test('assets use only the configured project and dedicated public bucket', () => {
  assert.equal(assetUrl('/images/products/kids/kids-lotion.webp', 'https://example.supabase.co/'),
    'https://example.supabase.co/storage/v1/object/public/dermadelight-assets/products/kids/kids-lotion.webp');
  assert.equal(assetUrl('home/hero-family.webp'), '/images/home/hero-family.webp');
  assert.equal(assetUrl('home/file name.webp', 'https://example.supabase.co'),
    'https://example.supabase.co/storage/v1/object/public/dermadelight-assets/home/file%20name.webp');
});

test('traversal paths and insecure remote project URLs are rejected', () => {
  assert.throws(() => assetUrl('../branding/logo.webp'));
  assert.throws(() => assetUrl('branding/logo.webp', 'http://example.supabase.co'));
});

test('manual PNG and JPEG uploads work with the same filename stem', () => {
  assert.deepEqual(imageCandidates('branding/secondary-logo.webp', 'https://example.supabase.co').map(value => value.split('/').pop()),
    ['secondary-logo.webp', 'secondary-logo.png', 'secondary-logo.jpg', 'secondary-logo.jpeg']);
});


test('bundled storefront WebP images use direct website paths with or without Supabase', () => {
  assert.deepEqual(imageCandidates('/images/products/adults/facial-care/vitamin-c-serum.webp', 'https://example.supabase.co'),
    ['/images/products/adults/facial-care/vitamin-c-serum.webp']);
  assert.deepEqual(imageCandidates('home/hero-family.webp'), ['/images/home/hero-family.webp']);
  assert.deepEqual(imageCandidates('products/beard-care/beard-oil.webp', 'https://example.supabase.co'),
    ['/images/products/beard-care/beard-oil.webp']);
});


test('packaging-aligned labels match the individual kids images and use local URLs', async () => {
  const { packagingProducts } = await import('../src/catalog.ts');
  const kids = packagingProducts.get('kids-cream');
  assert.equal(kids?.name, 'Kids Nourishing Hair Cream');
  assert.equal(kids?.size, '250 g');
  assert.deepEqual(imageCandidates(kids?.image ?? '', 'https://example.supabase.co'),
    ['/images/products/kids/kids-nourishing-hair-cream.webp']);
});


test('approved header logo loads directly from the site when Supabase is configured', () => {
  assert.deepEqual(imageCandidates('branding/logo.webp', 'https://example.supabase.co'), ['/images/branding/logo.webp']);
});
