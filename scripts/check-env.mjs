import { loadEnv } from 'vite';
const fileEnv = loadEnv(process.env.VITE_MODE || 'production', process.cwd(), 'VITE_');
const env = { ...fileEnv, ...process.env };
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key, VITE_REQUIRE_SUPABASE: required } = env;
if ((url && !key) || (key && !url) || (required === 'true' && (!url || !key))) {
  throw new Error('Set both VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel.');
}
if (key && !key.startsWith('sb_publishable_')) {
  throw new Error('Use a Supabase publishable key. Private or legacy keys must not enter the browser bundle.');
}
if (url && new URL(url).protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
console.log(url ? 'Supabase public configuration validated.' : 'Supabase is unconfigured; building the pre-launch preview.');
