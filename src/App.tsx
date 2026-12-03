import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { ArrowRight, FlaskConical, Leaf, MapPinned, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, Truck, UserRound, X } from 'lucide-react';
import { formatPrice, products as seedProducts, type Product } from './catalog';
import { AssetImage, AssetBackground, homeAssets } from './assets';
import { supabase } from './supabase';
import { useCatalog } from './useCatalog';
import Account from './Account';
import About from './About';
import CheckoutPreview from './CheckoutPreview';
import { productDetails } from './product-details';
import { pageFromPath, pathFromPage, displayPage, FEATURED_IDS, type StorePage } from './routes';
import { Checkout, Orders, StoreAdmin, StoreDialog, useStoreAccess } from './Commerce';

type Cart = Record<string, number>;
const heroSlides = [
  { label: 'Family care', path: homeAssets.hero },
  { label: 'Adults skincare', path: 'home/hero-adults.webp' },
  { label: 'Kids skincare', path: 'home/hero-kids.webp' },
  { label: 'Beard care', path: homeAssets.beard },
];
const CART_KEY = 'dermadelight-cart-v1';
function initialCart(): Cart {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || '{}') as Record<string, unknown>;
    return Object.fromEntries(Object.entries(value).filter(([id,qty]) => /^[a-z0-9-]+$/.test(id) && typeof qty === 'number' && Number.isInteger(qty) && qty > 0 && qty <= 99)) as Cart;
  } catch { return {}; }
}
function ProductArt({ product }: { product: Product }) {
  return <div className={`product-art ${product.collection === 'Kids' ? 'kids-art' : product.collection === 'Beard Care' ? 'beard-art' : ''}`}>
    <AssetImage path={product.image || `products/${product.id}.webp`} alt={product.name} fallback={<div className="bottle-placeholder" aria-hidden="true"><span className="pump"/><div className="bottle-label"><strong>Derma<br/>Delight</strong><small>{product.name}</small></div></div>} />
  </div>;
}
function StoreHero({ browse }: { browse: () => void }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => setReduceMotion(preference.matches);
    preference.addEventListener('change', changed);
    return () => preference.removeEventListener('change', changed);
  }, []);
  useEffect(() => {
    if (paused || hover || focus || reduceMotion) return;
    const timer = window.setTimeout(() => setSlide(i => (i+1)%heroSlides.length), 5600);
    return () => window.clearTimeout(timer);
  }, [paused, hover, focus, reduceMotion, slide]);
  return <section className="hero reference-hero split-hero" aria-label="Explore Derma Delight"
    onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true);}}
    onPointerLeave={()=>setHover(false)}
    onFocus={()=>setFocus(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false);}}>
    <div className="hero-copy">
      <div className="eyebrow">DERMA DELIGHT · SKIN &amp; BEARD CARE</div>
      <h1>Everyday Care.<br/>Extraordinary<br/><em>Delight.</em></h1>
      <p>Premium skincare for healthy, confident and radiant skin for the whole family.</p>
      <button className="btn primary" onClick={browse}>Shop the Collection <ArrowRight size={17}/></button>
    </div>
    <div className="hero-media">
      <div className="hero-stage" aria-hidden="true">
        {heroSlides.map((item,i)=><AssetBackground key={item.path} path={item.path}
          className={`hero-photo hero-photo--${i} ${i===slide?'is-active':''}`}/>)}
      </div>
      {!reduceMotion && <button className="hero-keyboard-pause" type="button" onClick={()=>setPaused(p=>!p)}>
        {paused ? 'Play slideshow' : 'Pause slideshow'}
      </button>}
    </div>
  </section>;
}

export default function App() {
  const [catalogueVersion, setCatalogueVersion] = useState(0);
  const products = useCatalog(catalogueVersion);
  const access = useStoreAccess();
  const [commerceView, setCommerceView] = useState<'checkout'|'orders'|'admin'|null>(null);
  const [recentOrder, setRecentOrder] = useState<string>();
  const [accountOpen, setAccountOpen] = useState(false);
  const [cart, setCart] = useState<Cart>(initialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [page, setPage] = useState<StorePage>(()=>pageFromPath(window.location.pathname));
  const isHome = page==='Home';
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [notice, setNotice] = useState('');
  useEffect(() => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* Bag remains usable when browser storage is unavailable. */ } }, [cart]);
  useEffect(() => {
    if (!selected && !cartOpen && !accountOpen && !commerceView) return;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = document.querySelector<HTMLElement>('[role=dialog]');
    const focusables = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, textarea, summary, a[href]') || []);
    focusables()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setSelected(null); setCartOpen(false); setAccountOpen(false); if (commerceView !== 'checkout') setCommerceView(null); }
      if (event.key !== 'Tab') return;
      const items = focusables();
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', onKey); previous?.focus(); };
  }, [selected, cartOpen, accountOpen, commerceView]);
  useEffect(()=>{
    const changed=()=>{setPage(pageFromPath(window.location.pathname));setSearch('');setSearchOpen(false);setMobileOpen(false);};
    window.addEventListener('popstate',changed);return()=>window.removeEventListener('popstate',changed);
  },[]);
  useEffect(()=>{document.title=isHome?'Derma Delight | Skincare & Beard Care in Kenya':`${displayPage(page)} | Derma Delight Kenya`;},[isHome,page]);
  const visible = useMemo(() => {
    if(isHome) return FEATURED_IDS.flatMap(id=>products.filter(p=>p.id===id)).slice(0,4);
    return products.filter(p => (page==='All'||p.collection===page) && (p.name+' '+p.collection).toLowerCase().includes(search.trim().toLowerCase()));
  },[products,page,isHome,search]);
  const cartItems = products.filter(p => cart[p.id]);
  const cartCount = cartItems.reduce((sum, product) => sum + cart[product.id], 0);
  const subtotal = cartItems.every(p => p.priceKes !== undefined) ? cartItems.reduce((sum,p) => sum + (p.priceKes || 0) * cart[p.id],0) : null;
  const canCheckout = access.open && subtotal !== null && subtotal > 0 && cartItems.length <= 20 && cartItems.every(p => (p.priceKes ?? 0) > 0 && cart[p.id] <= Math.min(20, p.stockQuantity ?? 0));
  const add = (p: Product) => { setCart(prev => ({...prev,[p.id]:Math.min(20,(prev[p.id] || 0)+1)})); setNotice(`${p.name} added to your bag`); window.setTimeout(() => setNotice(''),2600); };
  const adjust = (id: string, change: number) => setCart(prev => { const next = {...prev}; next[id] = Math.max(0,Math.min(20,(next[id] || 0)+change)); if (!next[id]) delete next[id]; return next; });
  const shop = (next: StorePage, keepSearch=false) => {
    const path=pathFromPage(next);
    if (location.pathname!==path || location.hash) history.pushState(null,'',path);
    setPage(next);setMobileOpen(false);setSelected(null);
    if(!keepSearch){setSearch('');setSearchOpen(false);}
    requestAnimationFrame(()=>{document.getElementById('top')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});});
  };
  const openPage=(event:MouseEvent<HTMLAnchorElement>,next:StorePage)=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();shop(next);
  };
  return <div>
    <div className="announcement"><Truck size={14}/> Derma Delight Kenya <span className="announcement-separator">|</span> Thoughtful care for the whole family <span className="announcement-separator">|</span> Science for Radiant Skin</div>
    <header className="header"><a href="/" onClick={event=>openPage(event,'Home')} className="brand" aria-label="Derma Delight home"><AssetImage path="branding/logo.webp" alt="Derma Delight" className="brand-logo" fallback={<><span className="brand-mark">DD<span className="brand-leaf">✦</span></span><span>DERMA DELIGHT<small>SCIENCE FOR RADIANT SKIN</small></span></>} /></a>
      <nav id="main-nav" className={mobileOpen ? 'nav open' : 'nav'} aria-label="Main navigation" onKeyDown={event=>{if(event.key==='Escape'){setMobileOpen(false);document.getElementById('main-menu-toggle')?.focus();}}}>{(['Home','All','Adults','Kids','Beard Care'] as StorePage[]).map(item=><a key={item} href={pathFromPage(item)} aria-current={page===item?'page':undefined} onClick={event=>openPage(event,item)}>{item==='All'?'Shop':item}</a>)}<a href="/about" aria-current={page==='About'?'page':undefined} onClick={event=>openPage(event,'About')}>About Us</a><a href="/blog">Journal</a><a href="/contact">Contact Us</a></nav>
      <div className="header-actions"><button aria-label="Search products" onClick={() => { setSearchOpen(true); shop('All',true); }}><Search size={21}/></button><button aria-label={supabase ? "Customer account" : "Customer account coming soon"} title={supabase ? "Your account" : "Accounts coming soon"} disabled={!supabase} onClick={() => setAccountOpen(true)}><UserRound size={21}/></button><button className="bag-button" aria-label={`Shopping bag, ${cartCount} items`} onClick={() => setCartOpen(true)}><ShoppingBag size={21}/>{cartCount>0 && <span className="count">{cartCount}</span>}</button><button id="main-menu-toggle" type="button" className="mobile-toggle" aria-controls="main-nav" aria-expanded={mobileOpen} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} onClick={() => setMobileOpen(v=>!v)}>{mobileOpen ? <X/> : <Menu/>}</button></div>
    </header>
    {searchOpen && <div className="searchbar"><label htmlFor="product-search">Find your delight</label><input id="product-search" autoFocus placeholder="Search facial care, kids, beard care..." value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={()=>{setSearch('');setSearchOpen(false)}} aria-label="Close search"><X size={18}/></button></div>}
    <main id="top" tabIndex={-1}>
      {page==='About' && <About browse={event=>openPage(event,'All')} />}
      {page==='Checkout' && <CheckoutPreview cart={cart} items={cartItems} subtotal={subtotal} editBag={()=>setCartOpen(true)} browse={event=>openPage(event,'All')} />}
      {isHome && <><StoreHero browse={()=>shop('All')}/>
      <section className="collections reference-collections" id="collections" aria-label="Shop by collection">
        <div className="collection-grid">{([
          ['Adults','adults',homeAssets.adults,'Adults Skincare'],
          ['Kids','kids',homeAssets.kids,'Kids Skincare'],
          ['Beard Care','beard',homeAssets.beard,'Beard Care'],
        ] as const).map(([group,style,image,title])=><article key={group} className={`collection-card ${style}`}>
          <div className="collection-copy"><h3>{title}</h3>
            <a className="collection-link" href={pathFromPage(group)} onClick={event=>openPage(event,group)}>Shop collection <ArrowRight size={14}/></a>
          </div>
          <AssetBackground className="collection-photo" path={image}/>
        </article>)}</div>
      </section>
      <section className="values reference-values"><div><Leaf/><div><h3>Thoughtful Quality</h3><p>Carefully considered everyday essentials</p></div></div><div><ShieldCheck/><div><h3>For the Family</h3><p>Dedicated care for adults and kids</p></div></div><div><FlaskConical/><div><h3>Science-Inspired</h3><p>Developed with licensed manufacturers</p></div></div><div><MapPinned/><div><h3>Proudly Kenyan</h3><p>Rooted in Ruiru, Kenya</p></div></div></section>
      <section className="story reference-story" id="story"><AssetBackground className="story-art" path={homeAssets.story} label="Derma Delight skincare collection"><span className="story-image-caption">DERMA DELIGHT · EVERYDAY CARE</span></AssetBackground><div className="story-content"><span className="eyebrow">GET TO KNOW US</span><h2>Our <em>Story</em></h2><p>Derma Delight brings together thoughtful skincare and everyday care. Our range is designed around the routines of adults, kids and the modern bearded man.</p><p>We work with licensed manufacturers to develop our products for the Kenyan market.</p><a href="/about" onClick={event=>openPage(event,'About')} className="btn primary">Learn More <ArrowRight size={16}/></a></div></section>
      </>}
      {page!=='About' && page!=='Checkout' && <section className="section products-section" id="shop"><div className="section-intro"><span className="eyebrow">DERMA DELIGHT COLLECTIONS</span>
        {isHome?<h2>Featured <em>Products</em></h2>:<h1>{displayPage(page)}</h1>}
      </div>{!isHome && <nav className="filters" aria-label="Collections">{(['All','Adults','Kids','Beard Care'] as const).map(item=><a key={item} className={page===item?'active':''} aria-current={page===item?'page':undefined} href={pathFromPage(item)} onClick={event=>openPage(event,item)}>{displayPage(item)}</a>)}</nav>}<div className="product-grid">{visible.map(p=><article className="product-card" key={p.id}><button className="product-image-button" onClick={()=>setSelected(p)} aria-label={`View ${p.name}`}><ProductArt product={p}/></button><div className="product-details"><span className="product-category">{p.collection} Collection</span><button className="product-title" onClick={()=>setSelected(p)}>{p.name}</button><span className="product-size">{p.size}</span><div className="product-bottom"><span className="price">{formatPrice(p.priceKes)}</span><button className="add-button" onClick={()=>add(p)} aria-label={`Add ${p.name} to bag`}><Plus size={20}/></button></div></div></article>)}</div>{visible.length===0 && <p className="empty">No products match your search.</p>}{isHome && <div className="featured-all"><a href="/shop" className="btn primary" onClick={event=>openPage(event,'All')}>Shop all products <ArrowRight size={17}/></a></div>}</section>}
      {isHome && <>
      <section className="closing"><span className="eyebrow">DERMA DELIGHT</span><h2>Every day deserves<br/><em>a little delight.</em></h2><button className="btn light" onClick={()=>shop('All')}>Discover Our Products <ArrowRight size={17}/></button></section>
      </>}
    </main>
    <footer id="contact"><div className="footer-grid"><div><div className="footer-brand">Derma <em>Delight</em></div><p>Science for Radiant Skin.<br/>Thoughtful everyday care for your family.</p></div><div><h4>Explore</h4><button onClick={()=>shop('All')}>Shop All</button><button onClick={()=>shop('Adults')}>Adults</button><button onClick={()=>shop('Kids')}>Kids</button><button onClick={()=>shop('Beard Care')}>Beard Care</button></div><div><h4>Company</h4><a href="/about" onClick={event=>openPage(event,'About')}>Our Story</a><a href="/blog">Journal</a><a href="/contact">Contact Us</a><a href="mailto:info@dermadelight.co.ke">Email Us</a></div><div><h4>Contact</h4><a href="tel:+254720815270">+254 720 815 270</a><a href="mailto:info@dermadelight.co.ke">info@dermadelight.co.ke</a><span>Ruiru, Kenya</span></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Derma Delight. All rights reserved.</span><span>{access.open ? 'Kenya orders · Pickup or delivery quote' : 'Pre-launch preview · Payments unavailable'}</span></div></footer>
    {accountOpen && <Account close={() => setAccountOpen(false)} orders={() => {setAccountOpen(false);setRecentOrder(undefined);setCommerceView('orders');}}
      admin={access.admin ? () => {setAccountOpen(false);setCommerceView('admin');} : undefined}/>}
    {commerceView==='checkout' && access.user && canCheckout && subtotal!==null && <Checkout cart={cart} products={cartItems} subtotal={subtotal}
      close={()=>setCommerceView(null)} placed={id=>{setCart({});setRecentOrder(id);setCommerceView('orders');setCatalogueVersion(n=>n+1);}}/>}
    {commerceView==='orders' && access.user && <StoreDialog title="My orders" close={()=>setCommerceView(null)}><Orders user={access.user} recent={recentOrder}/></StoreDialog>}
    {commerceView==='admin' && access.user && access.admin && <StoreAdmin user={access.user} close={()=>setCommerceView(null)} saved={()=>setCatalogueVersion(n=>n+1)}/>}
    {notice && <div className="toast" role="status">{notice}</div>}
    {selected && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}>
      <section className="product-modal product-detail-modal" role="dialog" aria-modal="true" aria-label={selected.name}>
        <button className="close" onClick={()=>setSelected(null)} aria-label="Close"><X/></button>
        <ProductArt product={selected}/>
        <div className="product-information">
          <span className="eyebrow">{selected.collection} COLLECTION</span>
          <h2>{selected.name}</h2>
          <p className="product-facts">{selected.size}{productDetails[selected.id] && <> · {productDetails[selected.id][1]}</>}</p>
          <p>{seedProducts.find(p=>p.id===selected.id)?.description===selected.description ? productDetails[selected.id]?.[0] ?? selected.description : selected.description}</p>
          <strong className="product-detail-price">{formatPrice(selected.priceKes)}</strong>
          <button className="btn primary" onClick={()=>{add(selected);setSelected(null);setCartOpen(true)}}>Add to Bag <ShoppingBag size={17}/></button>
          <div className="product-accordions">
            <details><summary>Ingredients</summary><p>The full ingredient list is not yet verified for this listing. Check the label on the pack or <a href="mailto:info@dermadelight.co.ke">ask Derma Delight</a> before use if you need to check an ingredient or allergen.</p></details>
            <details><summary>How to use</summary><p>Follow the directions on the pack for where, how and how often to use this product. {selected.collection==='Kids'?'Check the manufacturer’s age guidance before using it on a child.':''}</p></details>
            <details><summary>Warnings &amp; storage</summary><p>Check the package for any product-specific warnings, storage guidance and expiry details.</p></details>
          </div>
        </div>
      </section>
    </div>}
    {cartOpen && <div className="overlay cart-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag"><div className="drawer-head"><h2>Your Bag <span>({cartCount})</span></h2><button onClick={()=>setCartOpen(false)} aria-label="Close bag"><X/></button></div>{cartItems.length===0 ? <div className="cart-empty"><ShoppingBag size={44}/><p>Your bag is waiting for a little delight.</p><button className="btn primary" onClick={()=>{setCartOpen(false);shop('All')}}>Browse Products</button></div> : <><div className="cart-lines">{cartItems.map(p=><div className="cart-line" key={p.id}><ProductArt product={p}/><div><strong>{p.name}</strong><small>{p.size} · {formatPrice(p.priceKes)}</small><div className="quantity"><button aria-label={`Remove one ${p.name}`} onClick={()=>adjust(p.id,-1)}><Minus size={14}/></button><span>{cart[p.id]}</span><button aria-label={`Add one ${p.name}`} onClick={()=>adjust(p.id,1)}><Plus size={14}/></button></div></div></div>)}</div><div className="cart-summary"><p>Subtotal <strong>{subtotal === null ? 'Pending product prices' : formatPrice(subtotal)}</strong></p><p className="cart-warning">{!access.open ? 'Try checkout. No order or payment will be submitted.' : canCheckout ? 'Confirm pickup or request a delivery quote. No payment is taken online.' : 'Check price and stock for the items in your bag.'}</p>{!access.open?<a className="btn primary" href="/checkout" onClick={event=>{if(event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)setCartOpen(false);openPage(event,'Checkout');}}>Continue to checkout</a>:<button className="btn primary" disabled={!canCheckout} onClick={()=>{setCartOpen(false);if(access.user)setCommerceView('checkout');else setAccountOpen(true);}}>{access.user?'Continue to checkout':'Sign in to order'}</button>}</div></>}</aside></div>}
  </div>;
}
