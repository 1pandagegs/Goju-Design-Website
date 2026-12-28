import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabaseConfig";

// Reads published content from the CMS (Supabase REST API, anon key).
export const rest = async (path) => {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } });
  if (!r.ok) throw new Error(`CMS ${r.status}`);
  return r.json();
};

// Fill in anything a CMS entry leaves out, so a half-finished entry never breaks a page.
const blankImage = (label = "Image coming soon") => ({ key: "", label });
export const normCase = (d) => ({
  name: "", status: "", category: "", intro: "", cardDesc: "", brief: "", quote: "", quoteBy: "",
  chips: [], filters: [], meta: [], did: [], results: [],
  cardImage: blankImage(d.name), heroImage: blankImage(d.name),
  ...d,
  gallery: [...(d.gallery || []), ...Array(4).fill(blankImage())].slice(0, Math.max(4, (d.gallery || []).length)),
});
export const normService = (d) => ({
  name: "", short: "", icon: "desktop", homeIcon: "desktop", homeDesc: "", homeIncludes: [], listDesc: "", listIncludes: [],
  listPrice: "Custom quote", listImage: blankImage(d.name), seenIn: "", heroDesc: "", heroImage: blankImage(d.name),
  included: [], packages: [], related: [], faq: [],
  ...d,
});

export async function fetchCmsContent() {
  const [cs, sv, tm, ts, fq, st] = await Promise.all([
    rest("case_studies?select=slug,data&published=eq.true&order=sort.asc"),
    rest("services?select=slug,data&published=eq.true&order=sort.asc"),
    rest("team_members?select=data&visible=eq.true&order=sort.asc"),
    rest("testimonials?select=data&visible=eq.true&order=sort.asc"),
    rest("faq_groups?select=id,title,faq_items(question,answer,sort)&order=sort.asc"),
    rest("settings?select=key,value"),
  ]);
  const out = {};
  if (cs.length) out.caseStudies = cs.map((r) => normCase({ ...r.data, slug: r.slug }));
  if (sv.length) out.services = sv.map((r) => normService({ ...r.data, slug: r.slug }));
  if (tm.length) out.team = tm.map((r) => r.data);
  if (ts.length) out.testimonials = ts.map(({ data: d }) => [d.quote, d.name, d.role, d.logo]);
  if (fq.length)
    out.faqGroups = fq.map((g) => ({ id: g.id, title: g.title, items: [...(g.faq_items || [])].sort((a, b) => a.sort - b.sort).map((i) => [i.question, i.answer]) }));
  out.settings = Object.fromEntries(st.map((r) => [r.key, r.value]));
  return out;
}

