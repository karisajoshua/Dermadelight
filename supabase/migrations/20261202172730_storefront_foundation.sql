-- Apply only to the new, dedicated Derma Delight project. No existing project is a migration target.
begin;
create table public.products (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  collection text not null check (collection in ('Adults', 'Kids', 'Beard Care')),
  size text not null,
  description text not null,
  image_path text not null check (image_path like 'products/%' and image_path !~ '(^|/)\.\.(/|$)'),
  price_kes numeric(12,2) check (price_kes >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant all on public.products to service_role;
create policy "Read active products" on public.products for select to anon, authenticated using (is_active);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (char_length(full_name) <= 150),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
create policy "Read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Create own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Public downloads; uploads, replacements and deletes through the project dashboard only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dermadelight-assets', 'dermadelight-assets', true, 10485760,
  array['image/webp','image/png','image/jpeg']);
-- Restrictive policies keep this bucket protected even if a later broad policy is added.
create policy "Block browser asset uploads" on storage.objects as restrictive for insert to anon, authenticated
  with check (bucket_id <> 'dermadelight-assets');
create policy "Block browser asset changes" on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id <> 'dermadelight-assets') with check (bucket_id <> 'dermadelight-assets');
create policy "Block browser asset deletes" on storage.objects as restrictive for delete to anon, authenticated
  using (bucket_id <> 'dermadelight-assets');

-- Catalogue preview entries retain stable IDs, unapproved prices stay NULL.
insert into public.products (id,name,collection,size,description,image_path,sort_order) values
('gentle-facial-cleanser','Gentle Facial Cleanser','Adults','150 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/gentle-facial-cleanser.webp',0),
('hydrating-facial-toner','Hydrating Facial Toner','Adults','150 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/hydrating-facial-toner.webp',1),
('vitamin-c-serum','Vitamin C Serum','Adults','30 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/vitamin-c-serum.webp',2),
('hyaluronic-acid-serum','Hyaluronic Acid Serum','Adults','30 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/hyaluronic-acid-serum.webp',3),
('niacinamide-serum','Niacinamide Serum','Adults','30 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/niacinamide-serum.webp',4),
('retinol-night-serum','Retinol Night Serum','Adults','30 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/retinol-night-serum.webp',5),
('daily-facial-moisturiser','Daily Facial Moisturiser','Adults','50 g','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/daily-facial-moisturiser.webp',6),
('nourishing-night-cream','Nourishing Night Cream','Adults','50 g','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/nourishing-night-cream.webp',7),
('facial-exfoliating-scrub','Facial Exfoliating Scrub','Adults','100 g','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/facial-exfoliating-scrub.webp',8),
('sunscreen-spf50','Sunscreen SPF 50','Adults','50 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/sunscreen-spf50.webp',9),
('purifying-clay-mask','Purifying Clay Mask','Adults','100 g','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/purifying-clay-mask.webp',10),
('hydrating-eye-cream','Hydrating Eye Cream','Adults','15 g','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/hydrating-eye-cream.webp',11),
('micellar-cleansing-water','Micellar Cleansing Water','Adults','200 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/micellar-cleansing-water.webp',12),
('nourishing-facial-oil','Nourishing Facial Oil','Adults','30 ml','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/nourishing-facial-oil.webp',13),
('moisturising-lip-balm','Moisturising Lip Balm','Adults','10 g','Facial care concept. Final formulation and claims pending approval.','products/adults/facial-care/moisturising-lip-balm.webp',14),
('kids-lotion','Kids Body Lotion','Kids','400 ml','A little everyday care for little ones.','products/kids/kids-lotion.webp',15),
('kids-shampoo','Kids Hair Shampoo','Kids','400 ml','Made for kids’ haircare routines.','products/kids/kids-shampoo.webp',16),
('kids-cream','Kids Body Cream','Kids','250 g','A gentle-feeling everyday ritual.','products/kids/kids-cream.webp',17),
('beard-oil','Nourishing Beard Oil','Beard Care','Size to be confirmed','A grooming oil concept for softening and conditioning beard hair.','products/beard-care/beard-oil.webp',18),
('beard-wash','Beard Wash','Beard Care','Size to be confirmed','A dedicated cleanser concept for beard care routines.','products/beard-care/beard-wash.webp',19),
('beard-balm','Beard Balm','Beard Care','Size to be confirmed','A styling and conditioning balm concept for daily grooming.','products/beard-care/beard-balm.webp',20),
('beard-moisturiser','Beard Moisturiser','Beard Care','Size to be confirmed','A moisturising care concept for the beard and underlying skin.','products/beard-care/beard-moisturiser.webp',21);
commit;
