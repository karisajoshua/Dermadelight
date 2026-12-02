import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { formatPrice, type Collection, type Product } from './catalog';

export function useStoreAccess() {
  const [user, setUser] = useState<User|null>(null);
  const [admin, setAdmin] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const db = supabase;
    if (!db) return;
    let active = true;
    void db.from('store_settings').select('checkout_enabled').eq('singleton',true).maybeSingle()
      .then(({ data }) => { if (active) setOpen(data?.checkout_enabled === true); });
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    const db = supabase;
    setAdmin(false);
    if (!db || !user) return;
    let active = true;
    void db.rpc('is_store_admin').then(({data}) => { if (active) setAdmin(data === true); });
    return () => { active = false; };
  }, [user]);
  return { user, admin, open };
}

type Items = {product_name:string;quantity:number;unit_price_kes:number}[];
type Order = {id:string;status:string;customer_name:string;phone:string;fulfillment:'pickup'|'delivery';address:string|null;subtotal_kes:number;delivery_kes:number|null;created_at:string;order_items:Items|null};
type AdminProduct = {id:string;name:string;collection:Collection;size:string;description:string;image_path:string;price_kes:number|null;stock_quantity:number;is_active:boolean;sort_order:number};
const stages: Record<string,string> = {submitted:'Awaiting confirmation',confirmed:'Awaiting payment',paid:'Paid',processing:'Processing',completed:'Completed',cancelled:'Cancelled'};
const nextStage: Record<string,[string,string]> = {submitted:['confirmed','Confirm order'],confirmed:['paid','Record payment received'],paid:['processing','Start fulfilment'],processing:['completed','Complete order']};
const orderFields = 'id,status,customer_name,phone,fulfillment,address,subtotal_kes,delivery_kes,created_at,order_items(product_name,quantity,unit_price_kes)';
const productFields = 'id,name,collection,size,description,image_path,price_kes,stock_quantity,is_active,sort_order';

export function StoreDialog({title, close, children}: {title:string;close:()=>void;children:ReactNode}) {
  return <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget) close();}}>
    <section className="account-modal store-dialog" role="dialog" aria-modal="true" aria-labelledby="store-title" onKeyDown={e=>{if(e.key==='Escape') close();}}>
      <button className="close" aria-label="Close" onClick={close}><X /></button>
      <h2 id="store-title">{title}</h2>{children}
    </section>
  </div>;
}

export function Checkout({cart, products, subtotal, close, placed}: {cart:Record<string,number>;products:Product[];subtotal:number;close:()=>void;placed:(order:string)=>void}) {
  const request = useRef(crypto.randomUUID());
  const submitting = useRef(false);
  const [fulfillment,setFulfillment] = useState('pickup');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || submitting.current) return;
    submitting.current=true; setBusy(true); setMessage('');
    const f=new FormData(event.currentTarget);
    try {
      const {data,error} = await supabase.rpc('place_store_order',{
        p_request_key:request.current,
        p_items:products.map(p=>({product_id:p.id,quantity:cart[p.id]})),
        p_name:f.get('name'), p_phone:f.get('phone'), p_fulfillment:fulfillment,
        p_address:fulfillment==='delivery' ? f.get('address') : null,
      });
      if (error || typeof data!=='string') setMessage(error?.message || 'Unable to confirm the order. Retry from this form.');
      else placed(data);
    } catch { setMessage('Could not confirm the order. Retry from this form.'); }
    finally { submitting.current=false; setBusy(false); }
  }
  return <StoreDialog title="Checkout" close={()=>{if (!submitting.current) close();}}>
    <p>Kenya orders only. Pay after the store confirms your order. No money is charged here.</p>
    <form onSubmit={submit} className="store-form">
      <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={120} required /></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={24} placeholder="+254…" required /></label>
      <label>Fulfilment<select value={fulfillment} onChange={e=>setFulfillment(e.target.value)}>
        <option value="pickup">Request pickup in Ruiru</option><option value="delivery">Request a delivery quote in Kenya</option>
      </select></label>
      {fulfillment==='delivery' && <label>Town, area and delivery address<textarea name="address" autoComplete="street-address" minLength={4} maxLength={300} required /></label>}
      <p>Items: <strong>{formatPrice(subtotal)}</strong>. {fulfillment==='delivery' ? 'Delivery will be quoted before payment.' : 'Pickup details will be confirmed by the store.'}</p>
      {message && <p role="alert">{message}</p>}
      <button disabled={busy} className="btn primary">{busy?'Submitting…':'Place order request'}</button>
    </form>
  </StoreDialog>;
}

export function Orders({user, admin=false, recent}: {user:User;admin?:boolean;recent?:string}) {
  const [rows,setRows]=useState<Order[]>([]);
  const [message,setMessage]=useState('');
  const [fees,setFees]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState(false);
  const [reload,setReload]=useState(0);
  const [loading,setLoading]=useState(true);
  const [page,setPage]=useState(0);
  useEffect(()=>{
    const db=supabase; if(!db)return;
    let active=true;
    setRows([]); setLoading(true);
    let q=db.from('orders').select(orderFields).order('created_at',{ascending:false}).range(page*25,page*25+24);
    if(!admin)q=q.eq('customer_id',user.id);
    void q.then(({data,error})=>{
      if(!active)return;
      setRows((data??[]) as Order[]); setLoading(false);
      if(error)setMessage(error.message);
    });
    return()=>{active=false;};
  },[user.id,admin,reload,page]);
  async function transition(order:Order,status:string) {
    if (!supabase || busy) return;
    const fee = fees[order.id] ?? '';
    if(status==='confirmed' && order.fulfillment==='delivery' && !/^\d{1,6}(\.\d{1,2})?$/.test(fee)) {
      setMessage('Enter the quoted delivery fee in Kenyan shillings.'); return;
    }
    if(status==='paid' && !window.confirm('Record payment only after you have verified receipt. Continue?'))return;
    if(status==='cancelled' && !window.confirm('Cancel this unpaid order and release its stock?'))return;
    setBusy(true);setMessage('');
    try {
      const {error}=await supabase.rpc('transition_store_order',{p_order_id:order.id,p_status:status,
        p_delivery_kes:status==='confirmed' && order.fulfillment==='delivery'?Number(fee):null});
      if(error)setMessage(error.message); else setReload(x=>x+1);
    } catch { setMessage('Could not update the order. Try again.'); }
    finally {setBusy(false);}
  }
  return <section className="store-list">
    {recent && <p role="status">Order request received. Ref: <strong>{recent}</strong>. No payment was taken.</p>}
    {message && <p role="alert">{message}</p>}
    {loading ? <p>Loading orders…</p> : rows.length===0 ? <p>No orders on this page.</p> : rows.map(order=><article key={order.id}>
      <h3>Order {order.id.slice(0,8)}</h3>
      <p>{stages[order.status]??order.status} · {new Date(order.created_at).toLocaleDateString('en-KE')}</p>
      <ul>{order.order_items?.map(i=><li key={i.product_name}>{i.quantity} × {i.product_name} ({formatPrice(i.unit_price_kes)} each)</li>)}</ul>
      <p>Items: {formatPrice(order.subtotal_kes)} · {order.fulfillment==='pickup'?'Pickup':order.delivery_kes==null?'Delivery quote pending':`Delivery: ${formatPrice(order.delivery_kes)}`}</p>
      {order.delivery_kes!=null && <p>Total: <strong>{formatPrice(Number(order.subtotal_kes)+Number(order.delivery_kes))}</strong></p>}
      {admin && <p>{order.customer_name} · {order.phone}{order.address && ` · ${order.address}`}</p>}
      {admin && order.status==='submitted' && order.fulfillment==='delivery' && <label>Delivery fee (KES)<input type="number" min="0" max="100000" step="0.01" value={fees[order.id]??''} onChange={e=>setFees(x=>({...x,[order.id]:e.target.value}))} /></label>}
      <div className="store-actions">
        {admin && nextStage[order.status] && <button className="btn primary" type="button" disabled={busy} onClick={()=>void transition(order,nextStage[order.status][0])}>{nextStage[order.status][1]}</button>}
        {['submitted','confirmed'].includes(order.status) && <button type="button" disabled={busy} onClick={()=>void transition(order,'cancelled')}>Cancel unpaid order</button>}
      </div>
    </article>)}
    <div className="store-actions">
      {page>0 && <button type="button" onClick={()=>setPage(p=>p-1)}>Previous page</button>}
      {rows.length===25 && <button type="button" onClick={()=>setPage(p=>p+1)}>Next page</button>}
    </div>
  </section>;
}

const emptyProduct = (): AdminProduct => ({id:'',name:'',collection:'Adults',size:'',description:'',image_path:'',price_kes:null,stock_quantity:0,is_active:false,sort_order:0});
export function StoreAdmin({user,close,saved}: {user:User;close:()=>void;saved:()=>void}) {
  const [tab,setTab]=useState<'products'|'orders'>('products');
  const [rows,setRows]=useState<AdminProduct[]>([]);
  const [draft,setDraft]=useState<AdminProduct|null>(null);
  const [creating,setCreating]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    const db=supabase; if(!db)return;
    let active=true;
    void db.from('products').select(productFields).order('sort_order').range(0,199).then(({data,error})=>{
      if(!active)return;
      setRows((data??[]) as AdminProduct[]);
      if(error)setMessage(error.message);
    });
    return()=>{active=false;};
  },[reload]);
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!supabase||!draft||busy)return;
    const baseline = rows.find(row=>row.id===draft.id);
    if (!creating && !baseline) {setMessage('Reload products before editing.');return;}
    setBusy(true);setMessage('');
    try {
      const {id,...rest}=draft;
      const value={...rest,name:rest.name.trim(),size:rest.size.trim(),description:rest.description.trim(),image_path:rest.image_path.trim()};
      const {error,data}=await (creating?supabase.from('products').insert({id,...value}):supabase.from('products').update(value).eq('id',id).eq('stock_quantity',baseline!.stock_quantity)).select('id').single();
      if(error || !data)setMessage(error?.message || 'Product was not saved.');
      else {setMessage('Product saved.');setDraft(null);setReload(x=>x+1);saved();}
    } catch { setMessage('Unable to save the product.'); }
    finally { setBusy(false); }
  }
  return <StoreDialog title="Store management" close={close}>
    <div className="store-actions"><button type="button" aria-pressed={tab==='products'} onClick={()=>setTab('products')}>Products & stock</button><button type="button" aria-pressed={tab==='orders'} onClick={()=>setTab('orders')}>Orders</button></div>
    {tab==='orders'?<Orders admin user={user}/>:<>
      {message && <p role="status">{message}</p>}
      <button type="button" className="btn primary" onClick={()=>{setCreating(true);setDraft(emptyProduct());}}>New product</button>
      {draft && <form className="store-form" onSubmit={save}>
        <label>Product ID<input required disabled={!creating} pattern="[a-z0-9-]{1,120}" value={draft.id} onChange={e=>setDraft({...draft,id:e.target.value})}/></label>
        <label>Product name<input required maxLength={150} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
        <label>Collection<select value={draft.collection} onChange={e=>setDraft({...draft,collection:e.target.value as Collection})}>{['Adults','Kids','Beard Care'].map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Size<input required maxLength={80} value={draft.size} onChange={e=>setDraft({...draft,size:e.target.value})}/></label>
        <label>Description<textarea required maxLength={1500} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
        <label>Image path<input required placeholder="products/kids/example.webp" pattern="products/.+" value={draft.image_path} onChange={e=>setDraft({...draft,image_path:e.target.value})}/></label>
        <label>Price (KES)<input type="number" min="0.01" max="9999999999.99" step="0.01" value={draft.price_kes??''} onChange={e=>setDraft({...draft,price_kes:e.target.value===''?null:Number(e.target.value)})}/></label>
        <label>Available stock<input type="number" min="0" max="1000000" step="1" required value={draft.stock_quantity} onChange={e=>setDraft({...draft,stock_quantity:Number(e.target.value)})}/></label>
        <label>Sort order<input type="number" min="0" max="1000000" step="1" required value={draft.sort_order} onChange={e=>setDraft({...draft,sort_order:Number(e.target.value)})}/></label>
        <label><input type="checkbox" checked={draft.is_active} onChange={e=>setDraft({...draft,is_active:e.target.checked})}/> Visible on storefront</label>
        <div className="store-actions"><button className="btn primary" disabled={busy}>{busy?'Saving…':'Save product'}</button><button type="button" onClick={()=>setDraft(null)}>Close editor</button></div>
      </form>}
      <div className="store-list">{rows.map(row=><article key={row.id}><h3>{row.name}</h3><p>{row.collection} · {row.size} · {formatPrice(row.price_kes??undefined)} · {row.stock_quantity} in stock · {row.is_active?'Visible':'Hidden'}</p>
        <button type="button" onClick={()=>{setCreating(false);setDraft(row);}}>Edit {row.name}</button></article>)}</div>
    </>}
  </StoreDialog>;
}
