import { useState } from "react";
import { Copy, Download, ExternalLink, Loader2, Palette, Pencil, Plus, Trash2, Upload, Workflow } from "lucide-react";
import { img } from "../../data/images";
import { supabase } from "../supabase";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../../lib/supabaseConfig";
import { logActivity, useSession } from "../session";
import { useRows } from "../useRows";
import { Button, Card, Confirm, Empty, Field, IconButton, Modal, PageHead, Spinner, Toggle, cx, uploadFile, useToast } from "../ui";
import { SearchBox, Tabs } from "./CaseStudies";

const FIGMA = "https://www.figma.com/design/pawI3pdAbrXw7GGb31yxRh/";
const CATEGORIES = ["Social posts", "Stories and Reels", "Video", "Email", "Print and documents"];
const LOGOS = [
  ["Lockup on light", "/email/logo-lockup-ink.png", "bg-paper"],
  ["Lockup on dark", "/email/logo-lockup-paper.png", "bg-night"],
  ["Mark, ink", img("logo-mark-ink"), "bg-paper"],
  ["Mark, light", img("logo-mark-light"), "bg-ink"],
  ["Mark, gold", "/email/mark-gold.png", "bg-night"],
];
const COLOURS = [["Ink", "#2A2A2A"], ["Night", "#1A1A1A"], ["Gold", "#B09B71"], ["Gold deep", "#927845"], ["Paper", "#F1EEE8"], ["Sand", "#EBE6DB"]];
const FONTS = [
  ["Aa", "Montserrat", "Headlines, body and the website", "https://fonts.google.com/specimen/Montserrat", "font-sans font-bold"],
  ["Aa", "Instrument Serif", "The gold accent word", "https://fonts.google.com/specimen/Instrument+Serif", "font-serif-i"],
  ["Aa", "Anton", "Style A post headlines", "https://fonts.google.com/specimen/Anton", "font-sans font-black tracking-tight"],
];
// What n8n reads: every template switched on for automations, newest layout included.
export const TEMPLATES_URL = `${SUPABASE_URL}/rest/v1/automation_templates?select=*`;
const TYPES = ["Instagram post", "Instagram story", "Instagram carousel slide", "LinkedIn post", "X post", "TikTok cover", "Other"];
const LAYOUT_EXAMPLE = `{
  "width": 1080,
  "height": 1350,
  "fields": [
    { "name": "headline", "x": 80, "y": 140, "width": 920, "font": "Montserrat", "size": 96, "weight": 800, "color": "#2A2A2A", "align": "left", "maxLines": 3 },
    { "name": "body", "x": 80, "y": 900, "width": 920, "font": "Montserrat", "size": 36, "weight": 500, "color": "#6D6D6D", "maxLines": 4 }
  ]
}`;
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fileName = (url, title) => `${title.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase()}.${(url.split("?")[0].split(".").pop() || "png").slice(0, 4)}`;

export default function BrandKit() {
  const [rows, load] = useRows("brand_assets");
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  const toast = useToast();
  const { profile } = useSession();

  if (!rows) return <Spinner />;
  const auto = rows.filter((r) => r.for_automation);
  const shown = rows.filter((r) => (tab === "All" || r.category === tab || (tab === "n8n" && r.for_automation)) && (!q || `${r.title} ${r.tag} ${r.meta}`.toLowerCase().includes(q.toLowerCase())));
  const copy = (hex) => navigator.clipboard.writeText(hex).then(() => toast(`${hex} copied`));

  return (
    <>
      <PageHead
        title="Brand kit"
        sub="Logos, colours, fonts and every Goju template in one place. Download what you need or open the source in Figma."
        actions={
          <>
            <a href={FIGMA} target="_blank" rel="noreferrer"><Button icon={ExternalLink}>Open in Figma</Button></a>
            <Button variant="primary" icon={Plus} onClick={() => setEdit({ title: "", category: "Social posts", tag: "", meta: "", thumb_url: "", file_url: "", figma_url: "" })}>Add template</Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Logos">
          <div className="grid grid-cols-3 gap-2">
            {LOGOS.slice(0, 3).map(([label, src, bg]) => (
              <a key={label} href={src} download className={cx("flex aspect-[4/3] items-center justify-center rounded-[10px] p-3", bg)} title={`Download ${label}`}>
                <img src={src} alt={label} className="max-h-full max-w-full object-contain" />
              </a>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {LOGOS.map(([label, src]) => (
              <a key={label} href={src} download className="inline-flex items-center gap-1.5 rounded-[8px] border border-line px-2.5 py-1.5 text-[12px] font-semibold hover:border-ink"><Download size={13} />{label}</a>
            ))}
          </div>
        </Card>
        <Card title="Colours">
          <div className="grid grid-cols-6 gap-2">
            {COLOURS.map(([name, hex]) => (
              <button key={hex} type="button" onClick={() => copy(hex)} className="flex flex-col gap-1.5 text-left" title={`Copy ${hex}`}>
                <span className="block aspect-square rounded-[10px] border border-line" style={{ background: hex }} />
                <span className="text-[11px] font-bold">{name}</span>
                <span className="-mt-1 text-[10px] text-muted">{hex}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-[12px] text-muted">Click a colour to copy its code.</p>
        </Card>
        <Card title="Fonts">
          <div className="flex flex-col gap-3">
            {FONTS.map(([aa, name, use, href, cls]) => (
              <div key={name} className="flex items-center gap-3">
                <span className={cx("flex size-11 items-center justify-center rounded-[10px] bg-sand text-[20px] text-ink", cls)}>{aa}</span>
                <span className="flex flex-1 flex-col"><span className="text-[14px] font-bold">{name}</span><span className="text-[12px] text-muted">{use}</span></span>
                <a href={href} target="_blank" rel="noreferrer" aria-label={`Get ${name}`} className="flex size-8 items-center justify-center rounded-[8px] text-muted hover:bg-sand hover:text-ink"><Download size={16} /></a>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <AutomationPanel count={auto.length} onAdd={() => setEdit({ title: "", category: "Social posts", kind: "Instagram post", for_automation: true, layout: null })} />

      <div className="mb-4 mt-8 flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-[20px] font-extrabold tracking-[-0.02em]">Templates</h2>
          <Tabs value={tab} onChange={setTab} items={[["All", "All", rows.length], ...CATEGORIES.map((c) => [c, c, rows.filter((r) => r.category === c).length]), ["n8n", "For n8n", auto.length]]} />
        </div>
        <SearchBox value={q} onChange={setQ} placeholder="Search templates" />
      </div>
      {shown.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {shown.map((r) => (
            <div key={r.id} className="group flex flex-col gap-2">
              <div className="relative aspect-[255/300] overflow-hidden rounded-[12px] bg-sand">
                {r.thumb_url && <img src={r.thumb_url} alt={r.title} loading="lazy" className="size-full object-cover" />}
                {r.for_automation && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-night px-2 py-0.5 text-[11px] font-bold text-cream"><Workflow size={12} />n8n</span>}
                <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <IconButton icon={Pencil} label="Edit" onClick={() => setEdit(r)} className="bg-cream text-ink shadow" />
                  <IconButton icon={Trash2} label="Delete" onClick={() => setDel(r)} className="bg-cream text-ink shadow hover:text-danger" />
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[14px] font-bold">{r.title}</span>
                {r.tag && <span className={cx("shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold", /Style C/.test(r.tag) ? "bg-gold-deep text-cream" : /Style/.test(r.tag) ? "bg-ink text-cream" : "bg-sand text-ink")}>{r.tag}</span>}
              </div>
              <span className="-mt-1 text-[12px] text-muted">{[r.kind, r.meta].filter(Boolean).join(" · ")}</span>
              <div className="flex gap-2">
                {r.file_url ? (
                  <a href={r.file_url} download={fileName(r.file_url, r.title)} target="_blank" rel="noreferrer" className="flex-1"><Button size="sm" icon={Download} className="w-full">Download</Button></a>
                ) : (
                  <Button size="sm" icon={Download} className="flex-1" disabled>No file yet</Button>
                )}
                <a href={r.figma_url || FIGMA} target="_blank" rel="noreferrer" aria-label="Open in Figma" title="Open in Figma" className="flex size-8 items-center justify-center rounded-[10px] border border-line text-ink hover:border-ink"><ExternalLink size={15} /></a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty icon={Palette} title="No templates here" action={<Button variant="primary" icon={Plus} onClick={() => setEdit({ title: "", category: tab === "All" ? "Social posts" : tab })}>Add template</Button>} />
      )}
      {edit && <TemplateModal row={edit} count={rows.length} profile={profile} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
      {del && (
        <Confirm
          title={`Delete ${del.title}?`}
          body="It will be removed from the brand kit. The Figma source is not affected."
          onConfirm={async () => {
            const { error } = await supabase.from("brand_assets").delete().eq("id", del.id);
            if (error) return toast("Could not delete", error.message, "error");
            load();
          }}
          onClose={() => setDel(null)}
        />
      )}
    </>
  );
}

// How n8n gets the templates: one read-only link and the public key. Nothing else in the CMS is exposed.
function AutomationPanel({ count, onAdd }) {
  const toast = useToast();
  const copy = (v, what) => navigator.clipboard.writeText(v).then(() => toast(`${what} copied`));
  return (
    <div className="mt-8 flex flex-col gap-4 rounded-[16px] border border-line bg-paper p-5 lg:flex-row lg:items-center">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-night text-gold"><Workflow size={20} /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[15px] font-bold">Templates for n8n · {count} switched on</span>
        <span className="text-[13px] text-muted">
          Switch on <b>Use in automations</b> on a template and n8n can read its background image and layout. Send both headers, <code>apikey</code> and <code>Authorization: Bearer</code>, with the public key.
        </span>
        <code className="mt-1 truncate rounded-[8px] bg-cream px-2 py-1 text-[12px]">{TEMPLATES_URL}</code>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button size="sm" icon={Copy} onClick={() => copy(TEMPLATES_URL, "Link")}>Copy link</Button>
        <Button size="sm" icon={Copy} onClick={() => copy(SUPABASE_ANON_KEY, "Public key")}>Copy key</Button>
        <Button size="sm" variant="primary" icon={Plus} onClick={onAdd}>Add n8n template</Button>
      </div>
    </div>
  );
}

function FileSlot({ label, value, onChange, accept, profile }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <label className={cx("inline-flex h-8 cursor-pointer items-center gap-2 rounded-[10px] border border-line px-3 text-[13px] font-semibold hover:border-ink", busy && "opacity-60")}>
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} {value ? "Replace" : "Upload"}
          <input
            type="file"
            accept={accept}
            hidden
            onChange={async (e) => {
              const f = e.target.files[0];
              if (!f) return;
              setBusy(true);
              try {
                const { url } = await uploadFile(f, { bucket: "brand-kit", userId: profile.id });
                onChange(url);
              } catch (err) {
                toast("Upload failed", err.message, "error");
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <span className="truncate text-[12px] text-muted">{value ? value.split("/").pop() : "Nothing uploaded"}</span>
      </div>
    </div>
  );
}

function TemplateModal({ row, count, profile, onClose, onSaved }) {
  const [r, setR] = useState(row);
  const [layoutText, setLayoutText] = useState(row.layout ? JSON.stringify(row.layout, null, 2) : "");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const set = (k) => (e) => setR({ ...r, [k]: e.target ? e.target.value : e });
  const save = async () => {
    if (!r.title?.trim()) return toast("Add a name first", "", "error");
    let layout = null;
    if (layoutText.trim()) {
      try {
        layout = JSON.parse(layoutText);
      } catch (err) {
        return toast("The layout is not valid JSON", err.message, "error");
      }
    }
    if (r.for_automation && !r.file_url) return toast("Upload the background image first", "n8n draws the text on top of it.", "error");
    if (r.for_automation && !layout) return toast("Add the layout first", "n8n needs it to know where the text goes.", "error");
    setBusy(true);
    const payload = {
      title: r.title, category: r.category, tag: r.tag || null, meta: r.meta || null, thumb_url: r.thumb_url || r.file_url || null, file_url: r.file_url || null, figma_url: r.figma_url || null,
      kind: r.kind || null, layout, for_automation: !!r.for_automation, slug: r.slug || slugify(r.title), updated_at: new Date().toISOString(),
    };
    const { error } = r.id ? await supabase.from("brand_assets").update(payload).eq("id", r.id) : await supabase.from("brand_assets").insert({ ...payload, sort: count });
    setBusy(false);
    if (error) return toast("Could not save", error.message, "error");
    logActivity(profile, `${r.id ? "Updated" : "Added"} the ${r.title} template`);
    toast("Saved");
    onSaved();
  };
  return (
    <Modal side title={r.id ? `Edit ${row.title}` : "Add template"} onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" loading={busy} onClick={save}>Save</Button></>}>
      <div className="flex flex-col gap-4">
        <div className="aspect-[255/300] w-40 overflow-hidden rounded-[12px] bg-sand">{r.thumb_url && <img src={r.thumb_url} alt="" className="size-full object-cover" />}</div>
        <FileSlot label="Preview image" accept="image/*" value={r.thumb_url} onChange={set("thumb_url")} profile={profile} />
        <Field label="Name" value={r.title || ""} onChange={set("title")} />
        <Field label="Category" as="select" options={CATEGORIES} value={r.category} onChange={set("category")} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tag" placeholder="Style A" value={r.tag || ""} onChange={set("tag")} />
          <Field label="Size and use" placeholder="Instagram · 1080 × 1350" value={r.meta || ""} onChange={set("meta")} />
        </div>
        <FileSlot label={r.for_automation ? "Background image (blank, without the text)" : "File to download"} helper="PNG, PDF, MP4 or ZIP" accept="image/*,video/*,.pdf,.zip" value={r.file_url} onChange={set("file_url")} profile={profile} />
        <Field label="Figma link" type="url" placeholder="https://www.figma.com/design/…" value={r.figma_url || ""} onChange={set("figma_url")} />
        <div className="flex flex-col gap-4 rounded-[12px] border border-line p-4">
          <Toggle label="Use in automations" help="n8n can read this template's background image and layout" checked={!!r.for_automation} onChange={(v) => setR({ ...r, for_automation: v })} />
          <Field label="Type" as="select" options={["", ...TYPES].map((t) => [t, t || "Choose a type"])} value={r.kind || ""} onChange={set("kind")} />
          <Field label="Layout (JSON)" helper="Where each piece of text goes, in pixels on the background image." as="textarea" rows={9} placeholder={LAYOUT_EXAMPLE} value={layoutText} onChange={(e) => setLayoutText(e.target.value)} className="font-mono" />
        </div>
      </div>
    </Modal>
  );
}
