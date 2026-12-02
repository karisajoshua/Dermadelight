-- KES launch prices; never overwrite prices already set by the store owner.
begin;
update public.products set size='15 ml' where id='hydrating-eye-cream' and size='15 g';
update public.products set size='15 g' where id='moisturising-lip-balm' and size='10 g';
update public.products as p set price_kes=v.price_kes
from (values
  ('gentle-facial-cleanser', 950::numeric),
  ('hydrating-facial-toner', 950::numeric),
  ('vitamin-c-serum', 1250::numeric),
  ('hyaluronic-acid-serum', 1350::numeric),
  ('niacinamide-serum', 1250::numeric),
  ('retinol-night-serum', 1550::numeric),
  ('daily-facial-moisturiser', 1150::numeric),
  ('nourishing-night-cream', 1350::numeric),
  ('facial-exfoliating-scrub', 850::numeric),
  ('sunscreen-spf50', 1490::numeric),
  ('purifying-clay-mask', 1050::numeric),
  ('hydrating-eye-cream', 990::numeric),
  ('micellar-cleansing-water', 950::numeric),
  ('nourishing-facial-oil', 1350::numeric),
  ('moisturising-lip-balm', 450::numeric),
  ('kids-lotion', 850::numeric),
  ('kids-shampoo', 950::numeric),
  ('kids-cream', 1050::numeric),
  ('beard-oil', 1350::numeric),
  ('beard-wash', 950::numeric),
  ('beard-balm', 1150::numeric),
  ('beard-moisturiser', 1050::numeric)
) as v(id,price_kes)
where p.id=v.id and p.price_kes is null;
commit;
