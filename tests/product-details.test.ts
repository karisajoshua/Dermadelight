import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../src/catalog.ts';
import { productDetails } from '../src/product-details.ts';

test('all catalogue products have their own product detail copy',()=>{
  assert.equal(Object.keys(productDetails).length, products.length);
  for(const {id} of products){assert(productDetails[id]?.[0].length>24,id);assert(productDetails[id]?.[1],id);}
});
