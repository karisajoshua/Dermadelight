import type { MouseEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { AssetImage, homeAssets } from './assets';

export default function About({browse}: {browse:(event:MouseEvent<HTMLAnchorElement>)=>void}) {
  return <article className="about-brand">
    <header className="about-brand-hero">
      <div className="about-brand-copy">
        <span className="eyebrow">OUR STORY · RUIRU, KENYA</span>
        <h1>Care for the whole family.</h1>
        <p>Derma Delight is a Kenyan skincare and grooming brand with a simple idea: the products you reach for every day should fit the way you and your family actually get ready.</p>
      </div>
      <div className="about-brand-photo"><AssetImage path={homeAssets.story} alt="Derma Delight skincare, kids’ care and beard-care collection" /></div>
    </header>
    <div className="about-brand-story">
      <section>
        <span className="eyebrow">WHERE IT BEGAN</span>
        <h2>One idea, three everyday routines.</h2>
        <p>The starting point for Derma Delight was to put adult skincare, children’s hair and body care, and beard grooming under one Kenyan brand. Each collection has its own purpose, but the idea behind them is the same: make it easier to choose what belongs in your everyday routine.</p>
      </section>
      <section>
        <span className="eyebrow">HOW WE WORK</span>
        <h2>Developed for the Kenyan market.</h2>
        <p>From Ruiru, Derma Delight works with licensed manufacturing partners to develop products for the Kenyan market. We want customers to know what they are choosing, from what each product is for to its size and how it fits into a routine.</p>
      </section>
    </div>
    <section className="about-brand-next">
      <h2>Find your everyday essentials.</h2>
      <a className="btn primary" href="/shop" onClick={browse}>Explore the collection <ArrowRight size={17}/></a>
    </section>
  </article>;
}
