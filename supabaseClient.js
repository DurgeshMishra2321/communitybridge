// Supabase client initialization (loaded in browser)
// Expects window.__ENV = { SUPABASE_URL, SUPABASE_ANON_KEY }

async function getSupabase() {
  const env = window.__ENV || {};
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL / SUPABASE_ANON_KEY. Start the app via the local server and set .env."
    );
  }

  if (!window.supabase) {
    // ESM CDN loader for supabase-js
    const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    window.supabase = mod.createClient(url, key);
  }

  return window.supabase;
}

