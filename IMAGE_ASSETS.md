# Derma Delight image upload guide

Bucket: **dermadelight-assets** (public images; writes restricted to the project dashboard).

Verified WebP assets are bundled under `public/images/` and served from the storefront even when Supabase is configured. The remaining slots still use the configured bucket or local fallback.

## Upload rules

Open the dedicated project → Storage → dermadelight-assets. Upload **inside** the folders below; do not create an extra `images/` or `public/` folder.

Use lowercase names exactly as listed. PNG is shown because the existing product assets are PNG files. The site checks `.webp`, `.png`, `.jpg`, then `.jpeg` with the same filename stem. Keep only one version of each image to avoid accidentally showing an older WebP. Do not merely rename a PNG file to `.webp`; keep its actual format. For a bucket-backed asset, no deployment is needed to replace an image at an existing path. Changes to bundled images require a Git deployment.

Each file must be under 10 MB. Transparent or plain studio backgrounds suit product cards. All images are publicly accessible, so use this bucket for brand imagery only.

## Website sections

| Section | Upload folder | Exact PNG filename | Suggested dimensions/crop |
| --- | --- | --- | --- |
| Header logo | `branding/` | `logo.png` | Transparent logo; preserve proportions |
| Homepage hero | `home/` | `hero-family.png` | 1920×900, subjects toward right, clear space left |
| Adults collection | `home/` | `category-adults.png` | 900×520, model left, clear space right |
| Kids collection | `home/` | `category-kids.png` | 900×520, model left, clear space right |
| Beard Care collection | `home/` | `category-beard.png` | 900×520, model left, clear space right |
| Our Story | `home/` | `story-products.png` | 1200×700, product arrangement |

## Product cards, product details and shopping bag

One product image is shared by all three views. Square images of 1200×1200 or larger work well.

| Product | Upload folder | Exact PNG filename |
| --- | --- | --- |
| Gentle Facial Cleanser | `products/adults/facial-care/` | `gentle-facial-cleanser.png` |
| Hydrating Facial Toner | `products/adults/facial-care/` | `hydrating-facial-toner.png` |
| Vitamin C Serum | `products/adults/facial-care/` | `vitamin-c-serum.png` |
| Hyaluronic Acid Serum | `products/adults/facial-care/` | `hyaluronic-acid-serum.png` |
| Niacinamide Serum | `products/adults/facial-care/` | `niacinamide-serum.png` |
| Retinol Night Serum | `products/adults/facial-care/` | `retinol-night-serum.png` |
| Daily Facial Moisturiser | `products/adults/facial-care/` | `daily-facial-moisturiser.png` |
| Nourishing Night Cream | `products/adults/facial-care/` | `nourishing-night-cream.png` |
| Facial Exfoliating Scrub | `products/adults/facial-care/` | `facial-exfoliating-scrub.png` |
| Sunscreen SPF 50 | `products/adults/facial-care/` | `sunscreen-spf50.png` |
| Purifying Clay Mask | `products/adults/facial-care/` | `purifying-clay-mask.png` |
| Hydrating Eye Cream | `products/adults/facial-care/` | `hydrating-eye-cream.png` |
| Micellar Cleansing Water | `products/adults/facial-care/` | `micellar-cleansing-water.png` |
| Nourishing Facial Oil | `products/adults/facial-care/` | `nourishing-facial-oil.png` |
| Moisturising Lip Balm | `products/adults/facial-care/` | `moisturising-lip-balm.png` |
| Kids Body Lotion | `products/kids/` | `kids-lotion.png` |
| Kids Hair Shampoo | `products/kids/` | `kids-shampoo.png` |
| Kids Body Cream | `products/kids/` | `kids-cream.png` |
| Nourishing Beard Oil | `products/beard-care/` | `beard-oil.png` |
| Beard Wash | `products/beard-care/` | `beard-wash.png` |
| Beard Balm | `products/beard-care/` | `beard-balm.png` |
| Beard Moisturiser | `products/beard-care/` | `beard-moisturiser.png` |

## Required folders

- `branding/`
- `home/`
- `products/adults/facial-care/`
- `products/adults/body-care/`
- `products/kids/`
- `products/beard-care/`

`products/adults/body-care/` is reserved: this repository currently has no adult body-care products or image slots. No extra products have been invented. Create each folder using **New folder** in the Storage dashboard; prefixes are virtual and empty folders may be represented by dashboard placeholders.

## Public URL format

`https://<project-ref>.supabase.co/storage/v1/object/public/dermadelight-assets/<folder>/<filename>`

For paths not bundled in the repository, the storefront constructs these URLs from its configured project URL. Keep the existing filename stems even if the final product display names change. After replacing an image, allow for CDN caching and refresh the page. Missing assets retain the existing brand colours and product placeholders.

## Content still requiring approval

The repository catalogue remains provisional. Confirm prices, sizes, descriptions and final product labels (including Kids Body Cream versus the generated hair-cream label, and Beard Moisturiser versus conditioner spray) before commercial launch. This integration preserves the existing catalogue and disabled checkout.
