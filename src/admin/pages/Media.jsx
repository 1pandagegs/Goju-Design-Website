import { useState } from "react";
import { Copy, Image as ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { supabase, ago } from "../supabase";
import { logActivity, useSession } from "../session";
import { useRows } from "../useRows";
import { Button, Confirm, Empty, Field, Modal, PageHead, Spinner, cx, uploadFile, useToast } from "../ui";
import { SearchBox } from "./CaseStudies";

const kb = (n) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round((n || 0) / 1e3))} KB`);

export default function Media() {
  const [rows, load] = useRows("media", (q) => q.order("created_at", { ascending: false }));
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [open, setOpen] = useState(null);
  const [del, setDel] = useState(null);
  const toast = useToast();
  const { profile } = useSession();

  const upload = async (files) => {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    if (!imgs.length) return toast("Only images can go in the media library", "", "error");
    setBusy(true);
    try {
      for (const f of imgs) await uploadFile(f, { userId: profile.id });
      logActivity(profile, `Uploaded ${imgs.length} image${imgs.length > 1 ? "s" : ""}`);
      toast("Uploaded", `${imgs.length} image${imgs.length > 1 ? "s" : ""} added.`);
      load();
    } catch (e) {
      toast("Upload failed", e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    await supabase.storage.from("media").remove([del.path]);
    const { error } = await supabase.from("media").delete().eq("id", del.id);
    if (error) return toast("Could not delete", error.message, "error");
    setOpen(null);
    load();
  };

  if (!rows) return <Spinner />;
  const shown = rows.filter((m) => !q || `${m.name} ${m.alt}`.toLowerCase().includes(q.toLowerCase()));
  const total = rows.reduce((s, m) => s + (m.size || 0), 0);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={(e) => e.currentTarget === e.target && setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); upload([...e.dataTransfer.files]); }}
      className={cx("rounded-[20px] transition", drag && "outline-dashed outline-2 outline-offset-8 outline-gold-deep")}
    >
      <PageHead
        title="Media"
        sub={`${rows.length} images · ${kb(total)} of 1 GB. Big photos are resized and saved as WebP automatically.`}
        actions={
          <label className={cx("inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-ink px-4 text-[14px] font-semibold text-cream hover:bg-night", busy && "opacity-60")}>
            {busy ? <Loader2 size={17} className="animate-spin" /> : <Upload size={17} />} Upload images
            <input type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files.length && upload([...e.target.files])} />
          </label>
        }
      />
      <div className="mb-4 flex justify-end"><SearchBox value={q} onChange={setQ} placeholder="Search by name or description" /></div>
      {shown.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {shown.map((m) => (
            <button key={m.id} type="button" onClick={() => setOpen(m)} className="group flex flex-col gap-2 text-left">
              <span className="block aspect-[4/3] overflow-hidden rounded-[12px] bg-sand ring-gold-deep group-hover:ring-2">
                <img src={m.url} alt={m.alt} loading="lazy" className="size-full object-cover" />
              </span>
              <span className="truncate text-[13px] font-semibold">{m.name}</span>
              <span className="-mt-1.5 text-[12px] text-muted">{kb(m.size)} · {ago(m.created_at)}</span>
            </button>
          ))}
        </div>
      ) : (
        <Empty icon={ImageIcon} title={rows.length ? "No images match" : "Drop images here"} body="Uploaded images can be used in case studies, services, the team page and testimonials. The website's original images stay built in." />
      )}
      {open && <Details m={open} onClose={() => setOpen(null)} onDelete={() => setDel(open)} onSaved={load} />}
      {del && <Confirm title="Delete this image?" body="Pages that use it will show an empty image slot." onConfirm={remove} onClose={() => setDel(null)} />}
    </div>
  );
}

function Details({ m, onClose, onDelete, onSaved }) {
  const [alt, setAlt] = useState(m.alt);
  const toast = useToast();
  const save = async () => {
    const { error } = await supabase.from("media").update({ alt }).eq("id", m.id);
    if (error) return toast("Could not save", error.message, "error");
    toast("Saved");
    onSaved();
    onClose();
  };
  return (
    <Modal
      side
      title={m.name}
      onClose={onClose}
      footer={<><Button variant="danger-ghost" icon={Trash2} onClick={onDelete} className="mr-auto">Delete</Button><Button onClick={onClose}>Close</Button><Button variant="primary" onClick={save}>Save</Button></>}
    >
      <div className="flex flex-col gap-4">
        <img src={m.url} alt={m.alt} className="w-full rounded-[12px] bg-sand" />
        <p className="text-[13px] text-muted">{m.width && `${m.width} × ${m.height} px · `}{kb(m.size)} · {m.mime}</p>
        <Field label="Description" helper="Used by Google and screen readers" as="textarea" rows={3} value={alt} onChange={(e) => setAlt(e.target.value)} />
        <Button icon={Copy} className="self-start" onClick={() => navigator.clipboard.writeText(m.url).then(() => toast("Link copied"))}>Copy link</Button>
      </div>
    </Modal>
  );
}
