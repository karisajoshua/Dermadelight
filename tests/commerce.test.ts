import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('Kenya order, stock and admin lifecycle enforces ownership and no online payment', async () => {
  const db=new PGlite();
  try {
    await db.exec(`
      create role anon nologin;
      create role authenticated nologin;
      create role service_role nologin bypassrls;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
        $$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
      grant usage on schema auth to anon, authenticated;
      grant execute on function auth.uid() to anon, authenticated;
      create schema storage;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
      create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
      alter table storage.objects enable row level security;
      grant usage on schema storage to anon, authenticated;
      grant all on storage.objects to anon, authenticated;
      -- Deliberately broad future policy proves the bucket's restrictive guards still win.
      create policy test_broad_policy on storage.objects for all to anon, authenticated using (true) with check (true);
    `);
    const migrationDir = new URL('../supabase/migrations/', import.meta.url);
    for (const file of (await readdir(migrationDir)).sort()) {
      await db.exec(await readFile(new URL(file, migrationDir), 'utf8'));
    }

    const first='00000000-0000-4000-8000-000000000001';
    const second='00000000-0000-4000-8000-000000000002';
    const staff='00000000-0000-4000-8000-000000000003';
    const ref='00000000-0000-4000-8000-000000000011';
    const other='00000000-0000-4000-8000-000000000012';
    const bag=JSON.stringify([{product_id:'kids-cream',quantity:2,price_kes:1}]);
    const order=(key:string,items=bag)=>db.query<{id:string}>("select public.place_store_order($1,$2::jsonb,'Test Customer','+254700000000','delivery','Ruiru Test Lane') as id",[key,items]);
    const sign=async(id:string)=>{await db.exec('reset role; set role authenticated'); await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);};
    await db.query('insert into auth.users values ($1),($2),($3)',[first,second,staff]);
    await db.query('insert into public.store_admins values ($1)',[staff]);
    await db.exec("update public.products set price_kes=500,stock_quantity=3 where id='kids-cream'");
    await sign(first);
    await assert.rejects(order(ref),/Checkout is not open yet/);
    const change=await db.query("update public.products set price_kes=1 where id='kids-cream' returning id");
    assert.equal(change.rows.length,0);
    await db.exec('reset role; update public.store_settings set checkout_enabled=true');
    await sign(first);
    await assert.rejects(order(other,JSON.stringify([{product_id:'kids-cream',quantity:2},{product_id:'kids-cream',quantity:1}])),/Invalid item/);
    const id=(await order(ref)).rows[0].id;
    assert.equal((await order(ref)).rows[0].id,id);
    assert.equal((await db.query('select subtotal_kes::int n, status from public.orders')).rows[0].n,1000);
    assert.equal((await db.query("select product_name from public.order_items")).rows[0].product_name,'Kids Nourishing Hair Cream');
    await assert.rejects(db.query("select public.transition_store_order($1,'paid')",[id]),/not allowed/);
    await sign(second);
    assert.equal((await db.query('select id from public.orders')).rows.length,0);
    assert.equal((await db.query('select product_id from public.order_items')).rows.length,0);
    await assert.rejects(order(other),/unavailable or short/);
    await assert.rejects(db.query("select public.transition_store_order($1,'cancelled')",[id]),/Order not found/);
    await sign(staff);
    assert.equal((await db.query('select id from public.orders')).rows.length,1);
    await assert.rejects(db.query("select public.transition_store_order($1,'confirmed')",[id]),/delivery charge/);
    await db.query("select public.transition_store_order($1,'confirmed',150)",[id]);
    await sign(first);
    await db.query("select public.transition_store_order($1,'cancelled')",[id]);
    assert.equal((await db.query("select stock_quantity from public.products where id='kids-cream'")).rows[0].stock_quantity,3);
    const secondId=(await order(other)).rows[0].id;
    await sign(staff);
    await db.query("select public.transition_store_order($1,'confirmed',150)",[secondId]);
    for (const status of ['paid','processing','completed']) await db.query('select public.transition_store_order($1,$2)',[secondId,status]);
    assert.equal((await db.query('select status from public.orders where id=$1',[secondId])).rows[0].status,'completed');
    await assert.rejects(db.query("select public.transition_store_order($1,'cancelled')",[secondId]),/not allowed/);
  } finally {await db.close();}
});
