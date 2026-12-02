import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { formatPrice, type Product } from './catalog';

type Step = 'details'|'review'|'payment';
type Delivery = 'pickup'|'delivery';
const initialDetails = { name:'', email:'', phone:'', address:'' };
const steps: ReadonlyArray<readonly [Step,string]> = [['details','Contact & delivery'],['review','Review order'],['payment','Payment']];

export default function CheckoutPreview({cart,items,subtotal,editBag,browse}: {
  cart:Record<string,number>;items:Product[];subtotal:number|null;editBag:()=>void;browse:(event:MouseEvent<HTMLAnchorElement>)=>void;
}) {
  const [step,setStep]=useState<Step>('details');
  const [method,setMethod]=useState<Delivery>('pickup');
  const [details,setDetails]=useState(initialDetails);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{heading.current?.focus();heading.current?.scrollIntoView({ block:'start' });},[step]);
  const patch = (field:keyof typeof initialDetails, value:string) => setDetails(d=>({...d,[field]:value}));
  const validCart=items.length>0&&subtotal!==null&&subtotal>0&&items.every(p=>Number.isInteger(cart[p.id])&&cart[p.id]>0&&(p.priceKes??0)>0);
  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validCart) setStep('review');
  }
  return <section className="checkout-preview" aria-labelledby="checkout-heading">
    <header>
      <span className="eyebrow">DERMA DELIGHT KENYA</span>
      <h1 ref={heading} tabIndex={-1} id="checkout-heading">Checkout</h1>
      <p className="checkout-preview-badge">Preview only. Use sample details. Nothing is saved or sent, and no payment is taken.</p>
    </header>
    {!items.length ? <div className="checkout-panel"><h2>Your bag is empty</h2><a className="btn primary" href="/shop" onClick={browse}>Browse products <ArrowRight size={17}/></a></div> :
      <>
        <ol className="checkout-steps" aria-label="Checkout progress">{steps.map(([key,label])=><li key={key} aria-current={key===step?'step':undefined}>{label}</li>)}</ol>
        <div className="checkout-grid">
          <div className="checkout-panel">
            {step==='details' && <>
              <h2>Contact &amp; delivery</h2>
              <button type="button" className="checkout-plain" onClick={()=>setDetails({name:'Sample Shopper',email:'shopper@example.com',phone:'+254700000000',address:'Sample address, Ruiru, Kiambu'})}>Use sample details</button>
              <form onSubmit={review} className="store-form" autoComplete="off">
                <label>Full name<input required minLength={2} maxLength={120} value={details.name} onChange={e=>patch('name',e.target.value)}/></label>
                <label>Email address<input required type="email" maxLength={150} placeholder="shopper@example.com" value={details.email} onChange={e=>patch('email',e.target.value)}/></label>
                <label>Phone number<input required type="tel" minLength={9} maxLength={20} placeholder="+254700000000" value={details.phone} onChange={e=>patch('phone',e.target.value)}/></label>
                <fieldset className="checkout-fulfilment"><legend>How would you like to receive your order?</legend>
                  <label><input type="radio" name="preview-method" checked={method==='pickup'} onChange={()=>setMethod('pickup')}/> Pickup in Ruiru</label>
                  <label><input type="radio" name="preview-method" checked={method==='delivery'} onChange={()=>setMethod('delivery')}/> Delivery within Kenya</label>
                </fieldset>
                {method==='delivery' && <label>Town, area and delivery address<textarea required minLength={4} maxLength={300} value={details.address} onChange={e=>patch('address',e.target.value)}/></label>}
                <button disabled={!validCart} className="btn primary">Review order <ArrowRight size={17}/></button>
              </form>
            </>}
            {step==='review' && <>
              <h2>Review your order</h2>
              <dl className="checkout-review"><dt>Contact</dt><dd>{details.name}<br/>{details.email}<br/>{details.phone}</dd>
                <dt>Fulfilment</dt><dd>{method==='pickup'?'Pickup in Ruiru':'Delivery within Kenya'}{method==='delivery'&&<><br/>{details.address}</>}</dd></dl>
              {method==='delivery' && <p>Delivery fees are not included. The store will confirm them when ordering opens.</p>}
              <div className="store-actions"><button type="button" onClick={()=>setStep('details')}>Edit details</button>
                <button type="button" className="btn primary" disabled={!validCart} onClick={()=>setStep('payment')}>Continue to payment <ArrowRight size={17}/></button></div>
            </>}
            {step==='payment' && <>
              <h2><LockKeyhole size={20} aria-hidden="true"/> Payment</h2>
              <p>Payment isn’t connected yet. This is the end of the preview. No order was placed, and no money was taken.</p>
              <div className="store-actions"><button type="button" onClick={()=>setStep('review')}>Back to review</button>
                <button type="button" className="btn primary" disabled>Pay now</button></div>
            </>}
          </div>
          <aside className="checkout-panel checkout-summary" aria-label="Bag summary">
            <h2>Bag summary</h2>
            <ul>{items.map(p=><li key={p.id}><span><strong>{p.name}</strong><small>{cart[p.id]} × {formatPrice(p.priceKes)} · {p.size}</small></span>
              <strong>{p.priceKes===undefined?'Pending':formatPrice(p.priceKes*cart[p.id])}</strong></li>)}</ul>
            <p className="checkout-subtotal"><span>Products subtotal</span><strong>{subtotal===null?'Pending':formatPrice(subtotal)}</strong></p>
            <p>{method==='pickup'?'Pickup in Ruiru':'Delivery fee to be confirmed'}</p>
            {!validCart && <p role="alert">A price is missing or the bag changed. Review your bag before continuing.</p>}
            <button type="button" className="checkout-plain" onClick={()=>{setStep('details');editBag();}}>Edit bag</button>
          </aside>
        </div>
      </>
    }
  </section>;
}
