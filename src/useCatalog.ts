import { useEffect, useState } from 'react';
import { products as fallback, packagingProducts, type Product } from './catalog';
import { supabase } from './supabase';

type ProductRow = { id: string; name: string; collection: Product['collection']; size: string; description: string; image_path: string; price_kes: number | null };
export function useCatalog() {
  const [products, setProducts] = useState<Product[]>(fallback);
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    void supabase.from('products').select('id,name,collection,size,description,image_path,price_kes')
      .eq('is_active', true).order('sort_order').then(({ data, error }) => {
        if (cancelled || error || !data) return;
        setProducts((data as ProductRow[]).map(row => {
          const packaged = packagingProducts.get(row.id);
          return {
            id: row.id, name: packaged?.name ?? row.name, collection: row.collection,
            size: packaged?.size ?? row.size, description: packaged?.description ?? row.description,
            image: packaged?.image ?? row.image_path, priceKes: row.price_kes ?? undefined,
          };
        }));
      });
    return () => { cancelled = true; };
  }, []);
  return products;
}
