import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('catalogue, profiles and bucket policies enforce public reads and restricted writes', async () => {
  const db = new PGlite();
  try {
    // Local PostgreSQL fixtures for Supabase-owned auth/storage objects; no remote account is used.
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
    assert.equal((await db.query<{count:number}>('select count(*)::int as count from public.products')).rows[0].count, 22);
    const bucket = (await db.query<{public:boolean; file_size_limit:number}>('select * from storage.buckets')).rows[0];
    assert.equal(bucket.public, true);
    assert.equal(Number(bucket.file_size_limit), 10485760);
    await db.exec(`update public.products set is_active = false where id='beard-oil';
      insert into auth.users values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
      insert into public.profiles(id,full_name) values ('00000000-0000-4000-8000-000000000001','First'), ('00000000-0000-4000-8000-000000000002','Second');
      insert into storage.objects(bucket_id,name) values ('dermadelight-assets','fixture-only');
      set role anon;`);
    assert.equal((await db.query<{count:number}>('select count(*)::int as count from public.products')).rows[0].count,21);
    await assert.rejects(db.exec("update public.products set price_kes = 1"), /permission denied/);
    await assert.rejects(db.exec('select * from public.profiles'), /permission denied/);
    for (const role of ['anon','authenticated']) {
      await db.exec(`reset role; set role ${role};`);
      await assert.rejects(db.exec("insert into storage.objects(bucket_id,name) values ('dermadelight-assets','test')"), /row-level security/);
      assert.equal((await db.query("delete from storage.objects where bucket_id='dermadelight-assets' returning id")).rows.length,0);
      assert.equal((await db.query("update storage.objects set name='changed' where bucket_id='dermadelight-assets' returning id")).rows.length,0);
    }
    await db.exec("select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false)");
    assert.equal((await db.query('select * from public.profiles')).rows.length,1);
    assert.equal((await db.query("update public.profiles set full_name='Updated' where id='00000000-0000-4000-8000-000000000001' returning id")).rows.length,1);
    assert.equal((await db.query("update public.profiles set full_name='Stolen' where id='00000000-0000-4000-8000-000000000002' returning id")).rows.length,0);
    await assert.rejects(db.exec("update public.profiles set id='00000000-0000-4000-8000-000000000002'"), /permission denied/);
    await db.exec('reset role;');
    assert.equal((await db.query<{name:string}>("select name from storage.objects")).rows[0].name,'fixture-only');
  } finally { await db.close(); }
});
