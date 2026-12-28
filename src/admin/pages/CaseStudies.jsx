import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Briefcase, Eye, Plus, Search, Trash2 } from "lucide-react";
import { supabase, ago, slugify, SITE_URL } from "../supabase";
import { clearSiteCache, logActivity, useSession } from "../session";
import { useRows, saveOrder } from "../useRows";
import { Badge, Button, Card, Confirm, Empty, Field, ImageField, ListField, PageHead, PairsField, Spinner, Toggle, cx, imageSrc, useToast } from "../ui";

const FILTERS = [["websites", "Websites"], ["social", "Social media & content"], ["brand", "Brand & design"], ["automation", "AI & automation"], ["products", "Products"]];

export function Tabs({ value, onChange, items }) {
  return (
    <div className="flex flex-wrap gap-1 rounded-[12px] border border-line bg-cream p-1">
      {items.map(([id, label, n]) => (
        <button key={id} type="button" onClick={() => onChange(id)} className={cx("rounded-[9px] px-3.5 py-1.5 text-[13px] font-semibold transition", value === id ? "bg-ink text-cream" : "text-ink hover:bg-sand")}>
          {label} {n != null && <span className="opacity-60">{n}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <label className="flex h-10 min-w-[220px] items-center gap-2 rounded-[10px] border border-line bg-cream px-3">
      <Search size={16} className="text-muted" />
      <input className="w-full bg-transparent text-[14px] outline-none" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function CaseStudyList() {
  const nav = useNavigate();
  const [rows, , setRows] = useRows("case_studies");
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  if (!rows) return <Spinner />;
  const shown = rows.filter((r) => (tab === "all" || (tab === "published") === r.published) && (!q || (r.data.name || "").toLowerCase().includes(q.toLowerCase())));
  const moveRow = async (i, d) => {
    const a = [...rows];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    setRows(a.map((r, k) => ({ ...r, sort: k })));
    await saveOrder("case_studies", a);
    clearSiteCache();
  };
  return (
    <>
      <PageHead title="Case studies" sub="Client projects shown on the Work page and the home page. The order here is the order on the site." actions={<Button variant="primary" icon={Plus} onClick={() => nav("/case-studies/new")}>New case study</Button>} />
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row">
        <Tabs value={tab} onChange={setTab} items={[["all", "All", rows.length], ["published", "Published", rows.filter((r) => r.published).length], ["draft", "Drafts", rows.filter((r) => !r.published).length]]} />
        <SearchBox value={q} onChange={setQ} placeholder="Search case studies" />
      </div>
      {shown.length ? (
        <Card pad={false} className="overflow-hidden">
          {shown.map((r) => {
            const i = rows.indexOf(r);
            const src = imageSrc(r.data.cardImage?.key);
            return (
              <div key={r.id} className="flex items-center gap-4 border-b border-line px-4 py-3 last:border-0 hover:bg-paper/60 md:px-6">
                <Link to={`/case-studies/${r.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="block h-14 w-20 shrink-0 overflow-hidden rounded-[8px] bg-sand">{src && <img src={src} alt="" className="size-full object-cover" />}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[15px] font-bold">{r.data.name || "Untitled"}</span>
                    <span className="truncate text-[13px] text-muted">{(r.data.chips || []).join(" · ") || r.data.category}</span>
                  </span>
                </Link>
                <span className="hidden text-[13px] text-muted md:block">Edited {ago(r.updated_at).toLowerCase()}</span>
                <Badge status={r.published ? "published" : "draft"} />
                {tab === "all" && !q && (
                  <span className="hidden flex-col md:flex">
                    <button type="button" className="text-[11px] font-bold text-muted hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => moveRow(i, -1)} aria-label="Move up">▲</button>
                    <button type="button" className="text-[11px] font-bold text-muted hover:text-ink disabled:opacity-30" disabled={i === rows.length - 1} onClick={() => moveRow(i, 1)} aria-label="Move down">▼</button>
                  </span>
                )}
              </div>
            );
          })}
        </Card>
      ) : (
        <Empty icon={Briefcase} title="No case studies here" body="Add your first client project. Save it as a draft until it is ready." action={<Button variant="primary" icon={Plus} onClick={() => nav("/case-studies/new")}>New case study</Button>} />
      )}
    </>
  );
}

const blank = { name: "", status: "Live", chips: [], filters: [], cardDesc: "", cardImage: { key: "", label: "" }, category: "", intro: "", meta: [["Client", ""], ["Industry", ""], ["Services", ""]], heroImage: { key: "", label: "" }, brief: "", did: [["", ""]], gallery: [], results: [["", ""]], quote: "", quoteBy: "", next: "" };

// The site stores links inside meta as ["Links", [[label, url], ...]]; the editor keeps them separate.
const splitMeta = (meta = []) => ({ facts: meta.filter(([, v]) => !Array.isArray(v)), links: meta.find(([, v]) => Array.isArray(v))?.[1] || [] });

export function CaseStudyEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const toast = useToast();
  const { profile } = useSession();
  const [row, setRow] = useState(isNew ? { slug: "", published: false, data: blank } : null);
  const [others, setOthers] = useState([]);
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  useEffect(() => {
    supabase.from("case_studies").select("id,slug,data->name").order("sort").then(({ data }) => setOthers(data || []));
    if (!isNew)
      supabase.from("case_studies").select("*").eq("id", id).single().then(({ data }) => setRow(data ? { ...data, data: { ...blank, ...data.data } } : false));
  }, [id, isNew]);

  if (row === null) return <Spinner />;
  if (row === false) return <Empty title="Case study not found" action={<Button onClick={() => nav("/case-studies")}>Back to case studies</Button>} />;

  const d = row.data;
  const set = (k, v) => setRow((r) => ({ ...r, data: { ...r.data, [k]: v } }));
  const { facts, links } = splitMeta(d.meta);
  const setMeta = (f, l) => set("meta", l.length ? [...f, ["Links", l]] : f);

  const save = async (publish) => {
    if (!d.name.trim()) return toast("Add a client name first", "", "error");
    const slug = slugify(row.slug || d.name);
    setBusy(publish === undefined ? "save" : publish ? "publish" : "draft");
    const payload = { slug, published: publish ?? row.published, data: d, updated_at: new Date().toISOString(), updated_by: profile.id };
    const q = isNew ? supabase.from("case_studies").insert({ ...payload, sort: others.length }).select().single() : supabase.from("case_studies").update(payload).eq("id", id).select().single();
    const { data, error } = await q;
    setBusy("");
    if (error) return toast("Could not save", error.message.includes("duplicate") ? "Another case study already uses this web address." : error.message, "error");
    clearSiteCache();
    logActivity(profile, `${payload.published ? (publish ? "Published" : "Updated") : "Saved draft of"} ${d.name}`);
    toast(payload.published ? "Published" : "Draft saved", payload.published ? `Live on gojudesign.com/work/${slug}` : "Not visible on the site yet.");
    setRow({ ...data, data: { ...blank, ...data.data } });
    if (isNew) nav(`/case-studies/${data.id}`, { replace: true });
  };

  const remove = async () => {
    const { error } = await supabase.from("case_studies").delete().eq("id", id);
    if (error) return toast("Could not delete", error.message, "error");
    clearSiteCache();
    logActivity(profile, `Deleted ${d.name}`);
    toast("Case study deleted");
    nav("/case-studies");
  };

  return (
    <>
      <PageHead
        back={() => nav("/case-studies")}
        title={d.name || "New case study"}
        badge={<Badge status={row.published ? "published" : "draft"} />}
        sub={row.updated_at ? `Last saved ${ago(row.updated_at).toLowerCase()}` : "Not saved yet"}
        actions={
          <>
            {row.published && <a href={`${SITE_URL}/work/${row.slug}`} target="_blank" rel="noreferrer"><Button icon={Eye}>View</Button></a>}
            {row.published ? (
              <>
                <Button onClick={() => save(false)} loading={busy === "draft"}>Unpublish</Button>
                <Button variant="primary" onClick={() => save(true)} loading={busy === "publish"}>Publish changes</Button>
              </>
            ) : (
              <>
                <Button onClick={() => save(false)} loading={busy === "draft"}>Save draft</Button>
                <Button variant="primary" onClick={() => save(true)} loading={busy === "publish"}>Publish</Button>
              </>
            )}
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card title="Basics">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Client name" value={d.name} onChange={(e) => { set("name", e.target.value); if (!slugTouched) setRow((r) => ({ ...r, slug: slugify(e.target.value) })); }} />
              <Field label="Category" helper="Shown above the title, for example Real estate · Abuja" value={d.category} onChange={(e) => set("category", e.target.value)} />
              <Field label="Intro" as="textarea" rows={3} className="md:col-span-2" value={d.intro} onChange={(e) => set("intro", e.target.value)} />
            </div>
          </Card>
          <Card title="Project details">
            <PairsField value={facts} long={false} labels={["Label, for example Industry", "Value"]} addLabel="Add detail" onChange={(f) => setMeta(f, links)} />
            <div className="mt-5"><PairsField label="Links" value={links} long={false} labels={["Text, for example as5group.com", "https://"]} addLabel="Add link" onChange={(l) => setMeta(facts, l)} /></div>
          </Card>
          <Card title="Hero image"><ImageField value={d.heroImage} onChange={(v) => set("heroImage", v)} userId={profile.id} ratio="aspect-[16/8]" /></Card>
          <Card title="The brief"><Field as="textarea" rows={4} value={d.brief} onChange={(e) => set("brief", e.target.value)} /></Card>
          <Card title="What we did"><PairsField value={d.did} labels={["Heading", "What we did"]} addLabel="Add point" onChange={(v) => set("did", v)} /></Card>
          <Card title="Gallery" actions={<Button size="sm" icon={Plus} onClick={() => set("gallery", [...d.gallery, { key: "", label: "" }])}>Add image</Button>}>
            {d.gallery.length ? (
              <div className="grid gap-5 md:grid-cols-2">
                {d.gallery.map((g, i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <ImageField value={g} userId={profile.id} onChange={(v) => set("gallery", d.gallery.map((x, k) => (k === i ? v : x)))} />
                    <Button size="sm" variant="danger-ghost" icon={Trash2} className="self-start" onClick={() => set("gallery", d.gallery.filter((_, k) => k !== i))}>Remove slot</Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-muted">No gallery images yet. The page shows four slots.</p>
            )}
          </Card>
          <Card title="Results"><PairsField value={d.results} long={false} labels={["Number, for example 4.2×", "What it means"]} addLabel="Add result" onChange={(v) => set("results", v)} /></Card>
          <Card title="Client quote">
            <div className="grid gap-4">
              <Field as="textarea" rows={3} label="Quote" helper="Leave empty to hide the quote section." value={d.quote} onChange={(e) => set("quote", e.target.value)} />
              <Field label="Name and role" value={d.quoteBy} onChange={(e) => set("quoteBy", e.target.value)} placeholder="Engr Abuba Sahabi, CEO, AS5 Group" />
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title="Listing">
            <div className="flex flex-col gap-4">
              <Field label="Web address" helper={`gojudesign.com/work/${row.slug || "…"}`} value={row.slug} onChange={(e) => { setSlugTouched(true); setRow({ ...row, slug: slugify(e.target.value) }); }} />
              <Field label="Status label" as="select" options={["Live", "Ongoing", "Launching soon", "Completed"]} value={d.status} onChange={(e) => set("status", e.target.value)} />
              <Toggle label="Published" help="Visible on the website" checked={row.published} onChange={(v) => setRow({ ...row, published: v })} />
            </div>
          </Card>
          <Card title="Card on the Work page">
            <div className="flex flex-col gap-4">
              <ImageField value={d.cardImage} onChange={(v) => set("cardImage", v)} userId={profile.id} />
              <Field label="Short description" as="textarea" rows={3} value={d.cardDesc} onChange={(e) => set("cardDesc", e.target.value)} />
              <ListField label="Tags" value={d.chips} onChange={(v) => set("chips", v)} placeholder="Website" addLabel="Add tag" />
            </div>
          </Card>
          <Card title="Work page filters">
            <div className="flex flex-col gap-3">
              {FILTERS.map(([fid, label]) => (
                <Toggle key={fid} label={label} checked={d.filters.includes(fid)} onChange={(on) => set("filters", on ? [...d.filters, fid] : d.filters.filter((x) => x !== fid))} />
              ))}
            </div>
          </Card>
          <Card title="Next project">
            <Field as="select" value={d.next || ""} onChange={(e) => set("next", e.target.value)} options={[["", "The next one in the list"], ...others.filter((o) => o.id !== id).map((o) => [o.slug, o.name || o.slug])]} />
          </Card>
          {!isNew && <Button variant="danger-ghost" icon={Trash2} onClick={() => setConfirm(true)} className="self-start">Delete case study</Button>}
        </div>
      </div>
      {confirm && <Confirm title={`Delete ${d.name}?`} body="It will be removed from the website straight away. This cannot be undone." onConfirm={remove} onClose={() => setConfirm(false)} />}
    </>
  );
}
