import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_IDS, pathFromPage, pageFromPath } from '../src/routes.ts';
import { products, formatPrice } from '../src/catalog.ts';

test('collection pages link to unique routes and support deep links',()=>{
  for(const page of ['Adults','Kids','Beard Care','All','Home','About','Checkout'] as const) assert.equal(pageFromPath(pathFromPage(page)),page);
  assert.equal(pageFromPath('/collections/kids/'),'Kids');
  assert.equal(pathFromPage('About'),'/about');
  assert.equal(pathFromPage('Checkout'),'/checkout');
  assert.equal(pageFromPath('/collections/beard-care'),'Beard Care');
});
test('home features four products; the retail catalogue uses KES prices',()=>{
  assert.equal(FEATURED_IDS.length,4);
  assert.equal(new Set(FEATURED_IDS).size,4);
  for(const id of FEATURED_IDS)assert(products.some(p=>p.id===id));
  assert.equal(products.length,22);
  assert(products.every(p=>p.priceKes && p.priceKes>0));
  assert.match(formatPrice(950),/K[Ss][Hh]|KES/);
});
