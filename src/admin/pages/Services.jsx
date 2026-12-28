import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Eye, Layers, Plus, Star, Trash2 } from "lucide-react";
import { supabase, ago, slugify } from "../supabase";
import { clearSiteCache, logActivity, useSession } from "../session";
import { useRows, saveOrder } from "../useRows";
import { Badge, Button, Card, Confirm, Empty, Field, IconButton, ImageField, ListField, PageHead, PairsField, Spinner, Toggle, cx, imageSrc, useToast } from "../ui";

const ICONS = [["desktop", "Screen"], ["pencil", "Pencil"], ["mic", "Microphone"], ["chat", "Chat"], ["wand", "Magic wand"], ["image", "Image"], ["calendar", "Calendar"], ["shield", "Shield"]];

export function ServiceList() {
  const nav = useNavigate();
  const [rows, , setRows] = useRows("services");
  if (!rows) return <Spinner />;
  const moveRow = async (i, d) => {
    const a = [...rows];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    setRows(a.map((r, k) => ({ ...r, sort: k })));
    await saveOrder("services", a);
    clearSiteCache();
  };
  return (
    <>
      <PageHead title="Services" sub="Each service has its own page, packages and FAQ. The order here is the order in the menu and on the Services page." actions={<Button variant="primary" icon={Plus} onClick={() => nav("/admin/services/new")}>New service</Button>} />
      {rows.length ? (
        <Card pad={false} className="overflow-hidden">
          {rows.map((r, i) => {
            const src = imageSrc(r.data.listImage?.key);
            return (
              <div key={r.id} className="flex items-center gap-4 border-b border-line px-4 py-3 last:border-0 hover:bg-paper/60 md:px-6">
                <Link to={`/admin/services/${r.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="block h-14 w-20 shrink-0 overflow-hidden rounded-[8px] bg-sand">{src && <img src={src} alt="" className="size-full object-cover" />}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[15px] font-bold">{r.data.name || "Untitled"}</span>
                    <span className="truncate text-[13px] text-muted">{(r.data.packages || []).length} packages · {r.data.short}</span>
                  </span>
                </Link>
                <span className="hidden text-[13px] text-muted md:block">Edited {ago(r.updated_at).toLowerCase()}</span>
                <Badge status={r.published ? "published" : "draft"} />
                <span className="hidden flex-col md:flex">
                  <button type="button" className="text-[11px] font-bold text-muted hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => moveRow(i, -1)} aria-label="Move up">▲</button>
                  <button type="button" className="text-[11px] font-bold text-muted hover:text-ink disabled:opacity-30" disabled={i === rows.length - 1} onClick={() => moveRow(i, 1)} aria-label="Move down">▼</button>
                </span>
              </div>
            );
          })}
        </Card>
      ) : (
        <Empty icon={Layers} title="No services yet" action={<Button variant="primary" icon={Plus} onClick={() => nav("/admin/services/new")}>New service</Button>} />
      )}
    </>
  );
}

const blank = { name: "", short: "", icon: "desktop", homeIcon: "desktop", homeDesc: "", homeIncludes: [], listDesc: "", listIncludes: [], listPrice: "Custom quote", listImage: { key: "", label: "" }, seenIn: "", heroDesc: "", heroImage: { key: "", label: "" }, included: [], packages: [], related: [], faq: [] };

function Packages({ value, onChange }) {
  const set = (i, p) => onChange(value.map((x, k) => (k === i ? p : x)));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {value.map((p, i) => (
        <div key={i} className={cx("flex flex-col gap-3 rounded-[14px] border p-4", p.featured ? "border-gold bg-sand/40" : "border-line")}>
          <div className="flex items-center gap-2">
            <input className="w-full rounded-[10px] border border-line bg-cream px-3 py-2 text-[14px] font-bold outline-none focus:border-ink" value={p.name} placeholder="Package name" onChange={(e) => set(i, { ...p, name: e.target.value })} />
            <IconButton icon={Star} label={p.featured ? "Featured" : "Make featured"} className={p.featured ? "text-gold-deep" : ""} onClick={() => onChange(value.map((x, k) => ({ ...x, featured: k === i ? !x.featured : false })))} />
            <IconButton icon={Trash2} label="Remove package" className="hover:text-danger" onClick={() => onChange(value.filter((_, k) => k !== i))} />
          </div>
          <ListField value={p.items} onChange={(items) => set(i, { ...p, items })} placeholder="What is included" addLabel="Add item" />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { name: "", items: [""] }])} className="flex min-h-[140px] items-center justify-center gap-2 rounded-[14px] border border-dashed border-line text-[14px] font-semibold text-muted hover:border-ink hover:text-ink">
        <Plus size={17} /> Add package
      </button>
    </div>
  );
}

export function ServiceEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const toast = useToast();
  const { profile } = useSession();
  const [row, setRow] = useState(isNew ? { slug: "", published: false, data: blank } : null);
  const [cases, setCases] = useState([]);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    supabase.from("case_studies").select("slug,data->name").order("sort").then(({ data }) => setCases(data || []));
    supabase.from("services").select("id", { count: "exact", head: true }).then(({ count }) => setCount(count || 0));
    if (!isNew) supabase.from("services").select("*").eq("id", id).single().then(({ data }) => setRow(data ? { ...data, data: { ...blank, ...data.data } } : false));
  }, [id, isNew]);

  if (row === null) return <Spinner />;
  if (row === false) return <Empty title="Service not found" action={<Button onClick={() => nav("/admin/services")}>Back to services</Button>} />;
  const d = row.data;
  const set = (k, v) => setRow((r) => ({ ...r, data: { ...r.data, [k]: v } }));
  const hasProof = Boolean(d.proof);

  const save = async (publish) => {
    if (!d.name.trim()) return toast("Add a service name first", "", "error");
    const slug = slugify(row.slug || d.name);
    setBusy(publish ? "publish" : "draft");
    const payload = { slug, published: publish, data: d, updated_at: new Date().toISOString(), updated_by: profile.id };
    const q = isNew ? supabase.from("services").insert({ ...payload, sort: count }).select().single() : supabase.from("services").update(payload).eq("id", id).select().single();
    const { data, error } = await q;
    setBusy("");
    if (error) return toast("Could not save", error.message.includes("duplicate") ? "Another service already uses this web address." : error.message, "error");
    clearSiteCache();
    logActivity(profile, `${publish ? "Updated" : "Saved draft of"} ${d.name}`);
    toast(publish ? "Published" : "Draft saved", publish ? `Live on gojudesign.com/services/${slug}` : "Hidden from the site.");
    setRow({ ...data, data: { ...blank, ...data.data } });
    if (isNew) nav(`/admin/services/${data.id}`, { replace: true });
  };

  const remove = async () => {
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) return toast("Could not delete", error.message, "error");
    clearSiteCache();
    logActivity(profile, `Deleted ${d.name}`);
    nav("/admin/services");
  };

  return (
    <>
      <PageHead
        back={() => nav("/admin/services")}
        title={d.name || "New service"}
        badge={<Badge status={row.published ? "published" : "draft"} />}
        sub={row.updated_at ? `Last saved ${ago(row.updated_at).toLowerCase()}` : "Not saved yet"}
        actions={
          <>
            {row.published && <a href={`/services/${row.slug}`} target="_blank" rel="noreferrer"><Button icon={Eye}>View</Button></a>}
            <Button onClick={() => save(false)} loading={busy === "draft"}>{row.published ? "Unpublish" : "Save draft"}</Button>
            <Button variant="primary" onClick={() => save(true)} loading={busy === "publish"}>{row.published ? "Publish changes" : "Publish"}</Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card title="Service page">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Name" value={d.name} onChange={(e) => { set("name", e.target.value); if (isNew) setRow((r) => ({ ...r, slug: slugify(e.target.value) })); }} />
              <Field label="Menu line" helper="Short line under the name in the menu" value={d.short} onChange={(e) => set("short", e.target.value)} />
              <Field label="Intro" as="textarea" rows={3} className="md:col-span-2" value={d.heroDesc} onChange={(e) => set("heroDesc", e.target.value)} />
            </div>
            <div className="mt-5"><ImageField label="Hero image" value={d.heroImage} onChange={(v) => set("heroImage", v)} userId={profile.id} ratio="aspect-[16/8]" /></div>
          </Card>
          <Card title="Packages" actions={<span className="text-[12px] text-muted">Star marks the featured package</span>}><Packages value={d.packages} onChange={(v) => set("packages", v)} /></Card>
          <Card title="What is included"><PairsField value={d.included} labels={["Heading", "Short explanation"]} onChange={(v) => set("included", v)} /></Card>
          <Card title="FAQ for this service"><PairsField value={d.faq} labels={["Question", "Answer"]} addLabel="Add question" onChange={(v) => set("faq", v)} /></Card>
          <Card title="Proof block" actions={<Toggle label="" checked={hasProof} onChange={(on) => set("proof", on ? { label: "", title: "", body: "" } : undefined)} />}>
            {hasProof ? (
              <div className="grid gap-4">
                <Field label="Label" value={d.proof.label} onChange={(e) => set("proof", { ...d.proof, label: e.target.value })} />
                <Field label="Title" value={d.proof.title} onChange={(e) => set("proof", { ...d.proof, title: e.target.value })} />
                <Field label="Text" as="textarea" rows={3} value={d.proof.body} onChange={(e) => set("proof", { ...d.proof, body: e.target.value })} />
              </div>
            ) : (
              <p className="text-[13px] text-muted">Shows related case studies instead. Turn on to show a short proof statement.</p>
            )}
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <Card title="Listing">
            <div className="flex flex-col gap-4">
              <Field label="Web address" helper={`gojudesign.com/services/${row.slug || "…"}`} value={row.slug} onChange={(e) => setRow({ ...row, slug: slugify(e.target.value) })} />
              <Field label="Icon" as="select" options={ICONS} value={d.icon} onChange={(e) => set("icon", e.target.value)} />
              <Field label="Price line" value={d.listPrice} onChange={(e) => set("listPrice", e.target.value)} />
              <Field label="Seen in" value={d.seenIn} onChange={(e) => set("seenIn", e.target.value)} placeholder="Seen in: AS5 Group" />
            </div>
          </Card>
          <Card title="Services page card">
            <div className="flex flex-col gap-4">
              <ImageField value={d.listImage} onChange={(v) => set("listImage", v)} userId={profile.id} />
              <Field label="Description" as="textarea" rows={3} value={d.listDesc} onChange={(e) => set("listDesc", e.target.value)} />
              <ListField label="Bullet points" value={d.listIncludes} onChange={(v) => set("listIncludes", v)} />
            </div>
          </Card>
          <Card title="Home page card">
            <div className="flex flex-col gap-4">
              <Field label="Icon" as="select" options={ICONS} value={d.homeIcon} onChange={(e) => set("homeIcon", e.target.value)} />
              <Field label="Description" as="textarea" rows={3} value={d.homeDesc} onChange={(e) => set("homeDesc", e.target.value)} />
              <ListField label="Bullet points" value={d.homeIncludes} onChange={(v) => set("homeIncludes", v)} />
            </div>
          </Card>
          <Card title="Related case studies">
            <div className="flex flex-col gap-3">
              {cases.map((c) => (
                <Toggle key={c.slug} label={c.name || c.slug} checked={(d.related || []).includes(c.slug)} onChange={(on) => set("related", on ? [...(d.related || []), c.slug] : d.related.filter((x) => x !== c.slug))} />
              ))}
            </div>
          </Card>
          {!isNew && <Button variant="danger-ghost" icon={Trash2} onClick={() => setConfirm(true)} className="self-start">Delete service</Button>}
        </div>
      </div>
      {confirm && <Confirm title={`Delete ${d.name}?`} body="Its page will stop working straight away. This cannot be undone." onConfirm={remove} onClose={() => setConfirm(false)} />}
    </>
  );
}
