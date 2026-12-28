import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ImageIcon, Loader2, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { img } from "../data/images";
import { supabase, slugify } from "./supabase";

export const cx = (...a) => a.filter(Boolean).join(" ");

// ---------- Buttons, badges, cards ----------
const BTN = {
  primary: "bg-ink text-cream hover:bg-night",
  secondary: "bg-cream text-ink border border-line hover:border-ink",
  gold: "bg-gold-deep text-cream hover:brightness-110",
  ghost: "text-ink hover:bg-sand",
  danger: "bg-danger text-cream hover:brightness-110",
  "danger-ghost": "text-danger hover:bg-danger-soft",
};
export function Button({ variant = "secondary", size = "md", icon: Icon, loading, children, className, type = "button", ...p }) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        BTN[variant],
        className,
      )}
      disabled={loading || p.disabled}
      {...p}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon && <Icon size={size === "sm" ? 15 : 17} />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className, ...p }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx("flex size-9 items-center justify-center rounded-[8px] text-muted transition hover:bg-sand hover:text-ink", className)} {...p}>
      <Icon size={18} />
    </button>
  );
}

const BADGE = {
  published: ["bg-success-soft text-success", "Published"],
  live: ["bg-success-soft text-success", "Visible"],
  draft: ["bg-sand text-muted", "Draft"],
  hidden: ["bg-sand text-muted", "Hidden"],
  new: ["bg-ink text-cream", "New"],
  replied: ["bg-sand text-ink", "Replied"],
  archived: ["bg-line text-muted", "Archived"],
  admin: ["bg-gold text-night", "Admin"],
  editor: ["bg-sand text-ink", "Editor"],
};
export function Badge({ status, children }) {
  const [cls, label] = BADGE[status] || BADGE.draft;
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full py-1 pl-2.5 pr-3 text-[12px] font-semibold", cls)}>
      <span className="size-1.5 rounded-full bg-current" />
      {children || label}
    </span>
  );
}

export function Card({ title, actions, children, className, pad = true }) {
  return (
    <section className={cx("rounded-[16px] border border-line bg-cream", pad && "p-6", className)}>
      {(title || actions) && (
        <div className={cx("mb-4 flex items-center justify-between gap-3", !pad && "px-6 pt-5")}>
          {title && <h2 className="text-[17px] font-bold text-ink">{title}</h2>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHead({ title, sub, actions, back, badge }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        {back && <IconButton icon={ArrowLeft} label="Back" onClick={back} className="text-ink" />}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-ink md:text-[28px]">{title}</h1>
            {badge}
          </div>
          {sub && <p className="mt-1 text-[14px] font-medium text-muted">{sub}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Empty({ icon: Icon = ImageIcon, title, body, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[16px] border border-dashed border-line bg-cream px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-sand text-gold-deep"><Icon size={22} /></span>
      <p className="text-[16px] font-bold text-ink">{title}</p>
      {body && <p className="max-w-[420px] text-[14px] font-medium text-muted">{body}</p>}
      {action}
    </div>
  );
}

export const Spinner = ({ className }) => (
  <div className={cx("flex justify-center py-16 text-muted", className)}>
    <Loader2 className="animate-spin" />
  </div>
);

// ---------- Form fields ----------
const inputCls = "w-full rounded-[10px] border border-line bg-cream px-3.5 py-2.5 text-[14px] font-medium text-ink outline-none transition placeholder:text-muted/70 focus:border-ink";
export function Field({ label, helper, as = "input", options, className, rows = 4, ...p }) {
  const id = useRef("f" + Math.random().toString(36).slice(2)).current;
  return (
    <label htmlFor={id} className={cx("flex min-w-0 flex-col gap-2", className)}>
      {label && <span className="text-[13px] font-semibold text-ink">{label}</span>}
      {as === "textarea" ? (
        <textarea id={id} rows={rows} className={cx(inputCls, "resize-y leading-[1.6]")} {...p} />
      ) : as === "select" ? (
        <select id={id} className={inputCls} {...p}>
          {options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}
        </select>
      ) : (
        <input id={id} className={inputCls} {...p} />
      )}
      {helper && <span className="text-[12px] font-medium text-muted">{helper}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label, help }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="flex flex-col">
        <span className="text-[13px] font-semibold text-ink">{label}</span>
        {help && <span className="text-[12px] font-medium text-muted">{help}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cx("relative h-6 w-10 shrink-0 rounded-full transition", checked ? "bg-success" : "bg-line")}>
        <span className={cx("absolute top-[3px] size-[18px] rounded-full bg-cream shadow transition-all", checked ? "left-[19px]" : "left-[3px]")} />
      </button>
    </label>
  );
}

const move = (arr, i, d) => {
  const a = [...arr];
  const j = i + d;
  if (j < 0 || j >= a.length) return a;
  [a[i], a[j]] = [a[j], a[i]];
  return a;
};
function RowTools({ i, n, onMove, onRemove }) {
  return (
    <div className="flex shrink-0 items-center">
      <IconButton icon={ArrowUp} label="Move up" onClick={() => onMove(i, -1)} disabled={i === 0} className="size-8 disabled:opacity-30" />
      <IconButton icon={ArrowDown} label="Move down" onClick={() => onMove(i, 1)} disabled={i === n - 1} className="size-8 disabled:opacity-30" />
      <IconButton icon={Trash2} label="Remove" onClick={() => onRemove(i)} className="size-8 hover:text-danger" />
    </div>
  );
}

// A list of short lines (chips, bullet points).
export function ListField({ label, value = [], onChange, placeholder, addLabel = "Add line" }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="text-[13px] font-semibold text-ink">{label}</span>}
      {value.map((v, i) => (
        <div key={i} className="flex items-center gap-2 rounded-[10px] bg-paper p-1.5 pl-2">
          <input className={cx(inputCls, "border-transparent bg-transparent py-1.5")} value={v} placeholder={placeholder} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
          <RowTools i={i} n={value.length} onMove={(a, d) => onChange(move(value, a, d))} onRemove={(a) => onChange(value.filter((_, k) => k !== a))} />
        </div>
      ))}
      <Button size="sm" variant="ghost" icon={Plus} className="self-start" onClick={() => onChange([...value, ""])}>{addLabel}</Button>
    </div>
  );
}

// A list of [title, text] pairs (what we did, results, FAQ, details).
export function PairsField({ label, value = [], onChange, labels = ["Title", "Text"], long = true, addLabel = "Add item" }) {
  const set = (i, k, v) => onChange(value.map((p, n) => (n === i ? (k ? [p[0], v] : [v, p[1]]) : p)));
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="text-[13px] font-semibold text-ink">{label}</span>}
      {value.map((p, i) => (
        <div key={i} className="flex items-start gap-2 rounded-[12px] bg-paper p-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <input className={inputCls} value={p[0]} placeholder={labels[0]} onChange={(e) => set(i, 0, e.target.value)} />
            {long ? (
              <textarea className={cx(inputCls, "leading-[1.6]")} rows={2} value={p[1]} placeholder={labels[1]} onChange={(e) => set(i, 1, e.target.value)} />
            ) : (
              <input className={inputCls} value={p[1]} placeholder={labels[1]} onChange={(e) => set(i, 1, e.target.value)} />
            )}
          </div>
          <RowTools i={i} n={value.length} onMove={(a, d) => onChange(move(value, a, d))} onRemove={(a) => onChange(value.filter((_, k) => k !== a))} />
        </div>
      ))}
      <Button size="sm" variant="secondary" icon={Plus} className="self-start" onClick={() => onChange([...value, ["", ""]])}>{addLabel}</Button>
    </div>
  );
}

// ---------- Modals and toasts ----------
export function Modal({ title, children, onClose, footer, wide, side }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className={cx("fixed inset-0 z-50 flex bg-night/50 animate-fade-in", side ? "justify-end" : "items-end justify-center p-0 sm:items-center sm:p-6")} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx("flex max-h-full w-full flex-col bg-cream shadow-modal", side ? "h-full max-w-[520px]" : cx("max-h-[90vh] rounded-t-[20px] sm:rounded-[20px]", wide ? "max-w-[900px]" : "max-w-[520px]"))}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <h2 className="text-[20px] font-extrabold tracking-[-0.02em] text-ink">{title}</h2>
          <IconButton icon={X} label="Close" onClick={onClose} className="text-ink" />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line bg-paper px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Confirm({ title, body, confirmLabel = "Delete", onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Trash2} loading={busy} onClick={async () => { setBusy(true); try { await onConfirm(); onClose(); } finally { setBusy(false); } }}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="text-[14px] font-medium leading-[1.6] text-muted">{body}</p>
    </Modal>
  );
}

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const show = useCallback((title, body, tone = "ok") => {
    setToast({ title, body, tone, id: Date.now() });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {toast && (
        <div role="status" className="fixed right-4 top-4 z-[60] flex max-w-[380px] items-start gap-3 rounded-[14px] bg-night p-4 pr-3 text-cream shadow-modal animate-rise-in">
          <span className={cx("flex size-8 shrink-0 items-center justify-center rounded-full", toast.tone === "error" ? "bg-danger" : "bg-success")}>{toast.tone === "error" ? <X size={16} /> : <Check size={16} />}</span>
          <div className="flex-1">
            <p className="text-[14px] font-bold">{toast.title}</p>
            {toast.body && <p className="mt-0.5 text-[13px] font-medium text-sand/80">{toast.body}</p>}
          </div>
          <IconButton icon={X} label="Dismiss" onClick={() => setToast(null)} className="size-7 text-sand hover:bg-ink hover:text-cream" />
        </div>
      )}
    </ToastCtx.Provider>
  );
}

// ---------- Media ----------
export const imageSrc = (key) => img(key);

// Shrinks big photos to at most 2400 px wide and saves them as WebP before upload.
async function compress(file) {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type) || file.size < 150_000) return { blob: file, ext: file.name.split(".").pop() };
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / bmp.width);
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.86));
  return blob && blob.size < file.size ? { blob, ext: "webp", width: c.width, height: c.height } : { blob: file, ext: file.name.split(".").pop(), width: bmp.width, height: bmp.height };
}

// Uploads to Supabase Storage. Images also get a row in the media library.
export async function uploadFile(file, { bucket = "media", userId, alt = "" } = {}) {
  const { blob, ext, width, height } = file.type.startsWith("image/") ? await compress(file) : { blob: file, ext: file.name.split(".").pop() };
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "file";
  const path = `${new Date().toISOString().slice(0, 10)}/${base}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type || file.type, upsert: false });
  if (error) throw error;
  const url = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  if (bucket !== "media") return { url, path };
  const row = { path, url, name: `${base}.${ext}`, alt, mime: blob.type || file.type, size: blob.size, width, height, uploaded_by: userId };
  const { data, error: e2 } = await supabase.from("media").insert(row).select().single();
  if (e2) throw e2;
  return data;
}

export function MediaPicker({ onPick, onClose, userId }) {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const load = useCallback(async () => {
    const { data } = await supabase.from("media").select("*").order("created_at", { ascending: false }).limit(200);
    setItems(data || []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const upload = async (files) => {
    setBusy(true);
    try {
      let last;
      for (const f of files) last = await uploadFile(f, { userId });
      await load();
      if (last && files.length === 1) onPick(last);
    } catch (e) {
      toast("Upload failed", e.message, "error");
    } finally {
      setBusy(false);
    }
  };
  const shown = (items || []).filter((m) => !q || m.name.toLowerCase().includes(q.toLowerCase()) || m.alt.toLowerCase().includes(q.toLowerCase()));
  return (
    <Modal title="Choose an image" onClose={onClose} wide footer={<Button onClick={onClose}>Close</Button>}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-2 rounded-[10px] border border-line px-3">
          <Search size={17} className="text-muted" />
          <input className="w-full bg-transparent py-2.5 text-[14px] outline-none" placeholder="Search images" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className={cx("inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-ink px-4 text-[14px] font-semibold text-cream", busy && "opacity-60")}>
          {busy ? <Loader2 size={17} className="animate-spin" /> : <Upload size={17} />} Upload
          <input type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files.length && upload([...e.target.files])} />
        </label>
      </div>
      {!items ? (
        <Spinner />
      ) : shown.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {shown.map((m) => (
            <button key={m.id} type="button" onClick={() => onPick(m)} className="group flex flex-col gap-1.5 text-left">
              <span className="block aspect-[4/3] overflow-hidden rounded-[10px] bg-sand ring-gold-deep group-hover:ring-2">
                <img src={m.url} alt={m.alt} className="size-full object-cover" loading="lazy" />
              </span>
              <span className="truncate text-[12px] font-semibold text-ink">{m.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <Empty title="No images yet" body="Upload an image to use it here. It will also appear in the media library." />
      )}
    </Modal>
  );
}

// An image slot with a description, stored as { key, label } like the website expects.
export function ImageField({ label, value, onChange, userId, ratio = "aspect-[16/10]" }) {
  const [picking, setPicking] = useState(false);
  const v = value || { key: "", label: "" };
  const src = imageSrc(v.key);
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="text-[13px] font-semibold text-ink">{label}</span>}
      <div className={cx("relative overflow-hidden rounded-[12px] bg-sand", ratio)}>
        {src ? <img src={src} alt={v.label} className="size-full object-cover" /> : <div className="flex size-full flex-col items-center justify-center gap-2 text-muted"><ImageIcon size={26} /><span className="text-[12px] font-semibold">No image</span></div>}
      </div>
      <div className="flex gap-2">
        <Button size="sm" icon={Upload} onClick={() => setPicking(true)}>{src ? "Replace" : "Choose image"}</Button>
        {src && <Button size="sm" variant="ghost" icon={Trash2} onClick={() => onChange({ ...v, key: "" })}>Remove</Button>}
      </div>
      <input className={inputCls} placeholder="Describe the image for Google and screen readers" value={v.label} onChange={(e) => onChange({ ...v, label: e.target.value })} />
      {picking && (
        <MediaPicker
          userId={userId}
          onClose={() => setPicking(false)}
          onPick={(m) => {
            onChange({ key: m.url, label: v.label || m.alt || "" });
            setPicking(false);
          }}
        />
      )}
    </div>
  );
}
