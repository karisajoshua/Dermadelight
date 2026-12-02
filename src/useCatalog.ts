import { useEffect, useState } from 'react';
import { products as fallback, type Product } from './catalog';
import { supabase } from './supabase';

type ProductRow = { id: string; name: string; collection: Product['collection']; size: string; description: string; image_path: string; price_kes: number | null; stock_quantity: number };
export function useCatalog(version = 0) {
  const [products, setProducts] = useState<Product[]>(fallback);
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    void supabase.from('products').select('id,name,collection,size,description,image_path,price_kes,stock_quantity')
      .eq('is_active', true).order('sort_order').then(({ data, error }) => {
        if (cancelled || error || !data) return;
        setProducts((data as ProductRow[]).map(row => {
          return {
            id: row.id, name: row.name, collection: row.collection,
            size: row.size, description: row.description,
            image: row.image_path, priceKes: row.price_kes ?? undefined, stockQuantity: row.stock_quantity,
          };
        }));
      });
    return () => { cancelled = true; };
  }, [version]);
  return products;
}
