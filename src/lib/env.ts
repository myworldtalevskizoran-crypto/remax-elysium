import { z } from 'zod';
export function hasDatabase() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
export function publicDatabaseEnv() {
  return z.object({url:z.url(),key:z.string().min(10)}).parse({
    url:process.env.NEXT_PUBLIC_SUPABASE_URL,key:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}
export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://remax-elysium.com').replace(/\/$/,'');
}
export function indexingEnabled() {
  return process.env.VERCEL_ENV!=='preview' && process.env.ALLOW_INDEXING==='true' && hasDatabase() && siteUrl().startsWith('https://');
}
