function nowIso() {
  return new Date().toISOString();
}

function normalizePhone(s) {
  const v = String(s || "").trim();
  return v.replace(/[^\d+]/g, "");
}

function slugify(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function uid() {
  return "r_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
}

function getSeedResources() {
  return [
    {
      // NOTE: For Supabase we ignore id (db generates uuid). We keep this for demo seeding only.
      id: "r_food_001",
      title: "Daily Community Food Distribution",
      category: "Food",
      providerName: "Seva Food Bank",
      verified: true,
      summary: "Free cooked meals served daily. No registration needed.",
      description:
        "Free cooked meals are served daily. Please arrive early. Priority to elderly, women, and children when crowd is high.",
      locationArea: "Shivaji Nagar",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411005",
      address: "Near Community Hall, Main Road, Shivaji Nagar",
      timings: "Everyday • 12:30 PM – 2:00 PM",
      eligibility: "Open to all",
      documents: "None",
      phone: "+91 90000 11111",
      whatsapp: "+91 90000 11111",
      email: "",
      website: "",
      status: "Published",
      lastUpdated: nowIso(),
    },
    {
      id: "r_med_001",
      title: "Free Health Check-up Camp (Sunday)",
      category: "Medical",
      providerName: "CityCare NGO",
      verified: false,
      summary: "General physician, BP/sugar checks, basic medicines.",
      description:
        "One-day free camp. Limited tokens available. Please carry any old prescriptions if you have them.",
      locationArea: "Hadapsar",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411028",
      address: "Ward Office Ground, Hadapsar",
      timings: "Sunday • 9:00 AM – 1:00 PM",
      eligibility: "Open to all",
      documents: "ID proof (optional)",
      phone: "+91 90000 22222",
      whatsapp: "",
      email: "support@citycarengo.example",
      website: "",
      status: "Published",
      lastUpdated: nowIso(),
    },
    {
      id: "r_train_001",
      title: "Free Basic Computer Training (4 weeks)",
      category: "Skill Training",
      providerName: "Udaan Skills Center",
      verified: true,
      summary: "MS Office basics, email, online forms, resume creation.",
      description:
        "Beginner-friendly training for youth. Seats are limited. Call to confirm batch timings and available seats.",
      locationArea: "Kothrud",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411038",
      address: "2nd Floor, Shanti Plaza, Near Bus Stand, Kothrud",
      timings: "Mon–Fri • 4:00 PM – 6:00 PM",
      eligibility: "Age 16+",
      documents: "ID proof (recommended)",
      phone: "+91 90000 33333",
      whatsapp: "+91 90000 33333",
      email: "",
      website: "",
      status: "Published",
      lastUpdated: nowIso(),
    },
    {
      id: "r_scheme_001",
      title: "Govt Scheme Help Desk (Applications Support)",
      category: "Government Scheme",
      providerName: "CommunityBridge Volunteers",
      verified: false,
      summary: "Help with forms for ration card, pension, scholarships.",
      description:
        "Bring your documents and we’ll guide you through the application process and required steps. We do not charge any fees.",
      locationArea: "Camp",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      address: "Public Library Desk, Camp Area",
      timings: "Tue & Thu • 10:30 AM – 1:00 PM",
      eligibility: "Varies by scheme",
      documents: "Aadhaar + address proof (recommended)",
      phone: "+91 90000 44444",
      whatsapp: "",
      email: "",
      website: "",
      status: "Published",
      lastUpdated: nowIso(),
    },
  ];
}

const FINGERPRINT_KEY = "communitybridge.fingerprint.v1";

function getFingerprintId() {
  const existing = localStorage.getItem(FINGERPRINT_KEY);
  if (existing) return existing;
  const created = "fp_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
  localStorage.setItem(FINGERPRINT_KEY, created);
  return created;
}

function toDbResource(r) {
  return {
    title: r.title,
    category: r.category,
    provider_name: r.providerName,
    verified: !!r.verified,
    summary: r.summary || null,
    description: r.description || null,
    location_area: r.locationArea || null,
    city: r.city,
    state: r.state || null,
    pincode: r.pincode || null,
    address: r.address || null,
    timings: r.timings || null,
    eligibility: r.eligibility || null,
    documents: r.documents || null,
    phone: r.phone || null,
    whatsapp: r.whatsapp || null,
    email: r.email || null,
    website: r.website || null,
    status: r.status || "Published",
    updated_at: new Date().toISOString(),
  };
}

function fromDbResource(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    providerName: row.provider_name,
    verified: !!row.verified,
    summary: row.summary || "",
    description: row.description || "",
    locationArea: row.location_area || "",
    city: row.city || "",
    state: row.state || "",
    pincode: row.pincode || "",
    address: row.address || "",
    timings: row.timings || "",
    eligibility: row.eligibility || "",
    documents: row.documents || "",
    phone: row.phone || "",
    whatsapp: row.whatsapp || "",
    email: row.email || "",
    website: row.website || "",
    status: row.status || "Published",
    lastUpdated: row.updated_at || nowIso(),
    avgRating: typeof row.avg_rating === "number" ? row.avg_rating : Number(row.avg_rating || 0),
    ratingCount: typeof row.rating_count === "number" ? row.rating_count : Number(row.rating_count || 0),
  };
}

async function listResourcesWithRatings() {
  const sb = await getSupabase();
  const { data, error } = await sb
    .from("resources_with_ratings")
    .select("*")
    .order("verified", { ascending: false })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(fromDbResource);
}

async function getResourceById(id) {
  const sb = await getSupabase();
  const { data, error } = await sb.from("resources_with_ratings").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? fromDbResource(data) : null;
}

async function upsertResource(resource) {
  const sb = await getSupabase();

  if (resource?.id) {
    const payload = toDbResource(resource);
    const { data, error } = await sb
      .from("resources")
      .update(payload)
      .eq("id", resource.id)
      .select("*")
      .single();
    if (error) throw error;
    return fromDbResource(data);
  }

  const payload = toDbResource(resource);
  const { data, error } = await sb.from("resources").insert(payload).select("*").single();
  if (error) throw error;
  return fromDbResource(data);
}

async function deleteResource(id) {
  const sb = await getSupabase();
  const { error } = await sb.from("resources").delete().eq("id", id);
  if (error) throw error;
}

async function seedDemoDataIfEmpty() {
  const sb = await getSupabase();
  const { count, error } = await sb.from("resources").select("*", { count: "exact", head: true });
  if (error) throw error;
  if ((count || 0) > 0) return { seeded: false, count };

  const seed = getSeedResources().map((r) => toDbResource(r));
  const { error: insErr } = await sb.from("resources").insert(seed);
  if (insErr) throw insErr;
  return { seeded: true, count: seed.length };
}

async function resetDemoData() {
  const sb = await getSupabase();
  const { error: delErr } = await sb.from("resources").delete().neq("title", "");
  if (delErr) throw delErr;
  const seed = getSeedResources().map((r) => toDbResource(r));
  const { error: insErr } = await sb.from("resources").insert(seed);
  if (insErr) throw insErr;
  return { count: seed.length };
}

async function setRating(resourceId, rating) {
  const sb = await getSupabase();
  const fingerprintId = getFingerprintId();
  const { error } = await sb
    .from("ratings")
    .upsert(
      { resource_id: resourceId, fingerprint_id: fingerprintId, rating: Number(rating) },
      { onConflict: "resource_id,fingerprint_id" }
    );
  if (error) throw error;
}

async function getMyRating(resourceId) {
  const sb = await getSupabase();
  const fingerprintId = getFingerprintId();
  const { data, error } = await sb
    .from("ratings")
    .select("rating")
    .eq("resource_id", resourceId)
    .eq("fingerprint_id", fingerprintId)
    .maybeSingle();
  if (error) throw error;
  return data?.rating ?? null;
}

async function submitFeedback(message, contactOptional) {
  const sb = await getSupabase();
  const fingerprintId = getFingerprintId();
  const { error } = await sb
    .from("feedback")
    .insert({ fingerprint_id: fingerprintId, message, contact_optional: contactOptional || null });
  if (error) throw error;
}

async function joinContributor(payload) {
  const sb = await getSupabase();
  const { error } = await sb.from("contributors").insert({
    name: payload.name,
    city: payload.city,
    skills: payload.skills || null,
    availability: payload.availability || null,
    contact_optional: payload.contactOptional || null,
    approved: false,
  });
  if (error) throw error;
}

async function listApprovedContributors() {
  const sb = await getSupabase();
  const { data, error } = await sb
    .from("contributors")
    .select("*")
    .eq("approved", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

function buildMapLink(resource) {
  const parts = [
    resource.address,
    resource.locationArea,
    resource.city,
    resource.state,
    resource.pincode,
  ].filter(Boolean);
  const q = encodeURIComponent(parts.join(", "));
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

function buildWhatsAppLink(resource) {
  const phone = normalizePhone(resource.whatsapp || resource.phone);
  if (!phone) return "";
  const text = encodeURIComponent(`Hello, I saw "${resource.title}" on CommunityBridge. Please share details.`);
  return `https://wa.me/${phone.replace(/^\+/, "")}?text=${text}`;
}

function defaultResource() {
  return {
    id: null,
    title: "",
    category: "Food",
    providerName: "",
    verified: false,
    summary: "",
    description: "",
    locationArea: "",
    city: "",
    state: "",
    pincode: "",
    address: "",
    timings: "",
    eligibility: "",
    documents: "",
    phone: "",
    whatsapp: "",
    email: "",
    website: "",
    status: "Published",
    lastUpdated: nowIso(),
  };
}

const CATEGORIES = ["Food", "Medical", "Skill Training", "Government Scheme"];
const STATUSES = ["Published", "Unpublished"];

