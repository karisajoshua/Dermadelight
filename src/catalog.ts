export type Collection = 'Adults' | 'Kids' | 'Beard Care';
export type Product = { id: string; name: string; collection: Collection; size: string; description: string; image?: string; priceKes?: number; stockQuantity?: number; };
// Provisional catalogue: names/sizes and descriptions must be approved before launch.
// Asset paths resolve automatically when matching WebP files are uploaded.
export const products: Product[] = [
  {"id":"gentle-facial-cleanser","name":"Gentle Facial Cleanser","collection":"Adults","size":"150 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/gentle-facial-cleanser.webp"},
  {"id":"hydrating-facial-toner","name":"Hydrating Facial Toner","collection":"Adults","size":"150 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/hydrating-facial-toner.webp"},
  {"id":"vitamin-c-serum","name":"Vitamin C Serum","collection":"Adults","size":"30 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/vitamin-c-serum.webp"},
  {"id":"hyaluronic-acid-serum","name":"Hyaluronic Acid Serum","collection":"Adults","size":"30 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/hyaluronic-acid-serum.webp"},
  {"id":"niacinamide-serum","name":"Niacinamide Serum","collection":"Adults","size":"30 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/niacinamide-serum.webp"},
  {"id":"retinol-night-serum","name":"Retinol Night Serum","collection":"Adults","size":"30 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/retinol-night-serum.webp"},
  {"id":"daily-facial-moisturiser","name":"Daily Facial Moisturiser","collection":"Adults","size":"50 g","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/daily-facial-moisturiser.webp"},
  {"id":"nourishing-night-cream","name":"Nourishing Night Cream","collection":"Adults","size":"50 g","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/nourishing-night-cream.webp"},
  {"id":"facial-exfoliating-scrub","name":"Exfoliating Face Scrub","collection":"Adults","size":"100 ml","description":"A facial scrub for an exfoliation routine.","image":"/images/products/adults/facial-care/facial-exfoliating-scrub.webp"},
  {"id":"sunscreen-spf50","name":"Sunscreen Face Cream SPF 50+","collection":"Adults","size":"50 ml","description":"A facial sunscreen. Follow the directions on the packaging.","image":"/images/products/adults/facial-care/sunscreen-spf50.webp"},
  {"id":"purifying-clay-mask","name":"Purifying Clay Mask","collection":"Adults","size":"100 g","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/purifying-clay-mask.webp"},
  {"id":"hydrating-eye-cream","name":"Hydrating Eye Cream","collection":"Adults","size":"15 g","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/hydrating-eye-cream.webp"},
  {"id":"micellar-cleansing-water","name":"Micellar Cleansing Water","collection":"Adults","size":"250 ml","description":"Micellar cleansing water for a facial cleansing routine.","image":"/images/products/adults/facial-care/micellar-cleansing-water.webp"},
  {"id":"nourishing-facial-oil","name":"Nourishing Facial Oil","collection":"Adults","size":"30 ml","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/nourishing-facial-oil.webp"},
  {"id":"moisturising-lip-balm","name":"Moisturising Lip Balm","collection":"Adults","size":"10 g","description":"Facial care concept. Final formulation and claims pending approval.","image":"/images/products/adults/facial-care/moisturising-lip-balm.webp"},
  {"id":"kids-lotion","name":"Kids Moisturising Body Lotion","collection":"Kids","size":"200 ml","description":"A body lotion for kids’ daily care.","image":"/images/products/kids/kids-moisturising-body-lotion.webp"},
  {"id":"kids-shampoo","name":"Kids Gentle Hair & Body Wash","collection":"Kids","size":"300 ml","description":"A wash for kids’ hair and body.","image":"/images/products/kids/kids-gentle-hair-body-wash.webp"},
  {"id":"kids-cream","name":"Kids Nourishing Hair Cream","collection":"Kids","size":"250 g","description":"A hair cream for kids’ haircare routines.","image":"/images/products/kids/kids-nourishing-hair-cream.webp"},
  {"id":"beard-oil","name":"Beard Oil","collection":"Beard Care","size":"50 ml","description":"A beard oil for everyday grooming.","image":"/images/products/beard-care/beard-oil.webp"},
  {"id":"beard-wash","name":"Beard Wash","collection":"Beard Care","size":"250 ml","description":"A cleanser for beard care routines.","image":"/images/products/beard-care/beard-wash.webp"},
  {"id":"beard-balm","name":"Beard Balm","collection":"Beard Care","size":"100 g","description":"A balm for styling and grooming facial hair.","image":"/images/products/beard-care/beard-balm.webp"},
  {"id":"beard-moisturiser","name":"Beard Conditioner Spray","collection":"Beard Care","size":"150 ml","description":"A spray conditioner for beard care routines.","image":"/images/products/beard-care/beard-conditioner-spray.webp"},
];
export const formatPrice = (value?: number) => value === undefined ? 'Price coming soon' : new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',maximumFractionDigits:0}).format(value);

// Stable IDs preserve bag contents and database prices while the approved packaging drives public labels.
export const packagingProducts = new Map(products.filter(product => ["facial-exfoliating-scrub","sunscreen-spf50","micellar-cleansing-water","kids-lotion","kids-shampoo","kids-cream","beard-oil","beard-wash","beard-balm","beard-moisturiser"].includes(product.id)).map(product => [product.id, product]));
