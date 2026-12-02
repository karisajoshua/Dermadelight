import type { Collection } from './catalog';
export type StorePage = 'Home' | 'About' | 'Checkout' | 'All' | Collection;
const paths: Record<StorePage,string>={Home:'/',About:'/about',Checkout:'/checkout',All:'/shop',Adults:'/collections/adults',Kids:'/collections/kids','Beard Care':'/collections/beard-care'};
export const FEATURED_IDS=['gentle-facial-cleanser','vitamin-c-serum','kids-lotion','beard-oil'] as const;
export const pathFromPage=(page:StorePage)=>paths[page];
export function pageFromPath(path:string):StorePage {
  const normalized=path.replace(/\/+$/,'')||'/';
  return (Object.entries(paths).find(([,value])=>value===normalized)?.[0] as StorePage|undefined)??'Home';
}
export const displayPage=(page:StorePage)=>({Home:'Home',About:'About Us',Checkout:'Checkout',All:'Shop All',Adults:'Adults Skincare',Kids:'Kids Skincare','Beard Care':'Beard Care'})[page];
