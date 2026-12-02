import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

export default function Account({ close, orders, admin }: { close: () => void; orders: () => void; admin?: () => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMessage('');
    try {
      const { error } = mode === 'signup'
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword({ email, password });
      setPassword('');
      setMessage(error ? error.message : mode === 'signup' ? 'Check your email to confirm your account before signing in.' : 'You are signed in.');
    } catch { setMessage('Unable to connect. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
    <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
      <button className="close" aria-label="Close account" onClick={close}><X /></button>
      <h2 id="account-title">Your Account</h2>
      {user ? <><p>Signed in as {user.email}</p><div className="store-actions"><button type="button" onClick={orders}>My orders</button>{admin && <button type="button" onClick={admin}>Manage store</button>}</div><button className="btn primary" disabled={busy} onClick={async () => {
        if (!supabase) return;
        setBusy(true);
        try { const { error } = await supabase.auth.signOut(); if (error) setMessage(error.message); }
        catch { setMessage('Unable to sign out. Please try again.'); }
        finally { setBusy(false); }
      }}>Sign Out</button></> : <form onSubmit={submit}>
        <h3>{mode === 'signin' ? 'Welcome back' : 'Create an account'}</h3>
        <label htmlFor="account-email">Email</label>
        <input id="account-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
        <label htmlFor="account-password">Password</label>
        <input id="account-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={mode === 'signup' ? 12 : undefined} required value={password} onChange={event => setPassword(event.target.value)} />
        {mode === 'signup' && <small>Use at least 12 characters. Confirm your email to activate your account.</small>}
        <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}</button>
        <button type="button" className="account-switch" disabled={busy} onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage(''); }}>{mode === 'signin' ? 'Create an account' : 'Already registered? Sign in'}</button>
      </form>}
      {message && <p role="status">{message}</p>}
    </section>
  </div>;
}
