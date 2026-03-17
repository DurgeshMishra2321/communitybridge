// Prototype env loader.
// Option A (recommended): set keys in localStorage once via prompts.
// Option B: later, the server can override by serving a generated env.js.

(function () {
  const KEY = "communitybridge.env.v1";

  function safeParse(s) {
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }

  function load() {
    return safeParse(localStorage.getItem(KEY) || "") || {};
  }

  function save(env) {
    localStorage.setItem(KEY, JSON.stringify(env));
  }

  const env = load();

  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    const url = prompt("Enter SUPABASE_URL (from Supabase project settings):", env.SUPABASE_URL || "");
    const key = prompt("Enter SUPABASE_ANON_KEY (public anon key):", env.SUPABASE_ANON_KEY || "");
    if (url && key) {
      env.SUPABASE_URL = url.trim();
      env.SUPABASE_ANON_KEY = key.trim();
      save(env);
    }
  }

  window.__ENV = {
    SUPABASE_URL: env.SUPABASE_URL || "",
    SUPABASE_ANON_KEY: env.SUPABASE_ANON_KEY || "",
  };
})();

