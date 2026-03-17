import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "1mb" }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 5173);

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing SUPABASE_URL / SUPABASE_ANON_KEY in .env");
  return createClient(url, key);
}

app.get("/env.js", (_req, res) => {
  // Override env.js when running via server.
  // Keeps public keys public, but avoids prompting.
  const url = process.env.SUPABASE_URL || "";
  const key = process.env.SUPABASE_ANON_KEY || "";
  res.type("application/javascript").send(
    `window.__ENV = { SUPABASE_URL: ${JSON.stringify(url)}, SUPABASE_ANON_KEY: ${JSON.stringify(key)} };`
  );
});

app.post("/api/chat", async (req, res) => {
  try {
    const query = String(req.body?.query || "").trim();
    const resourceId = req.body?.resourceId ? String(req.body.resourceId) : null;
    if (!query) return res.status(400).json({ error: "Missing query" });

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) return res.status(500).json({ error: "Missing GEMINI_API_KEY in .env" });

    const sb = getSupabase();
    let context = [];

    if (resourceId) {
      const { data } = await sb.from("resources_with_ratings").select("*").eq("id", resourceId).maybeSingle();
      if (data) context.push(data);
    }

    // Basic search: try pincode exact + city partial + text partial.
    const pincodeMatch = query.match(/\b\d{6}\b/);
    const pincode = pincodeMatch ? pincodeMatch[0] : null;

    // Fetch top matches (simple heuristic)
    let q = sb.from("resources_with_ratings").select("*").eq("status", "Published").limit(6);
    if (pincode) q = q.eq("pincode", pincode);
    const { data: matches } = await q;
    if (matches?.length) context = context.concat(matches);

    if (context.length < 3) {
      // Fallback: latest published
      const { data: latest } = await sb
        .from("resources_with_ratings")
        .select("*")
        .eq("status", "Published")
        .order("verified", { ascending: false })
        .order("updated_at", { ascending: false })
        .limit(6);
      if (latest?.length) context = latest;
    }

    // Deduplicate by id
    const seen = new Set();
    context = context.filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    });

    const compact = context.slice(0, 6).map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      provider: r.provider_name,
      city: r.city,
      area: r.location_area,
      pincode: r.pincode,
      address: r.address,
      timings: r.timings,
      eligibility: r.eligibility,
      documents: r.documents,
      phone: r.phone,
      whatsapp: r.whatsapp,
      email: r.email,
      verified: r.verified,
      avg_rating: r.avg_rating,
      rating_count: r.rating_count,
    }));

    const genAI = new GoogleGenerativeAI(geminiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are CommunityBridge Assistant. Your job: help a user find the best matching free/subsidized resource listings.

Rules:
- Be concise and practical.
- Ask ONE clarifying question only if needed (missing city/pincode or category).
- Prefer verified and higher-rated listings when relevant.
- Only use information from the provided listings context.
- End with a short safety note: never share OTP/bank PIN and don't pay fees.

User query:
${query}

Listings context (JSON):
${JSON.stringify(compact, null, 2)}

Respond as plain text with:
1) Recommended listings (max 3), each with title, location (area, city), timings, and best contact (phone/WhatsApp/email).
2) Next steps
3) Safety note
`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text();
    res.json({ answer });
  } catch (e) {
    res.status(500).json({ error: e.message || String(e) });
  }
});

app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`CommunityBridge running at http://localhost:${PORT}`);
});

