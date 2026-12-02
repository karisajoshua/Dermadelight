import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('build environment rejects missing, partial and private configuration', () => {
  const cases: [Record<string,string>,boolean][] = [
    [{VITE_REQUIRE_SUPABASE:'true'},false],
    [{VITE_SUPABASE_URL:'https://example.supabase.co'},false],
    [{VITE_SUPABASE_URL:'https://example.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_secret_test'},false],
    [{VITE_SUPABASE_URL:'http://example.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test'},false],
    [{VITE_SUPABASE_URL:'https://example.supabase.co',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test'},true],
  ];
  for (const [values, valid] of cases) {
    const env = {...process.env, VITE_SUPABASE_URL:'', VITE_SUPABASE_PUBLISHABLE_KEY:'', VITE_REQUIRE_SUPABASE:'false', ...values};
    const result = spawnSync(process.execPath, ['scripts/check-env.mjs'], {env,encoding:'utf8'});
    assert.equal(result.status === 0, valid);
  }
});
