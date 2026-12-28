import { useState } from "react";
import { Linkedin, Link2, Pencil, Plus, Trash2, Users } from "lucide-react";
import { supabase } from "../supabase";
import { clearSiteCache, logActivity, useSession } from "../session";
import { useRows, saveOrder } from "../useRows";
import { Badge, Button, Card, Confirm, Empty, Field, IconButton, ImageField, Modal, PageHead, Spinner, Toggle, imageSrc, useToast } from "../ui";

// Shared list page for small "card" content: team members and testimonials.
export function CardList({ table, title, sub, addLabel, empty, render, Editor, blank, describe, autoOpen }) {
  const [rows, load, setRows] = useRows(table);
  const [edit, setEdit] = useState(autoOpen ? { visible: true, data: blank } : null);
  const [del, setDel] = useState(null);
  const toast = useToast();
  const { profile } = useSession();

  const save = async (row) => {
    const payload = { visible: row.visible, data: row.data, updated_at: new Date().toISOString() };
    const { error } = row.id ? await supabase.from(table).update(payload).eq("id", row.id) : await supabase.from(table).insert({ ...payload, sort: rows.length });
    if (error) return toast("Could not save", error.message, "error");
    clearSiteCache();
    logActivity(profile, `${row.id ? "Updated" : "Added"} ${describe(row.data)}`);
    toast("Saved", row.visible ? "Live on the website." : "Hidden from the website.");
    setEdit(null);
    load();
  };
  const remove = async () => {
    const { error } = await supabase.from(table).delete().eq("id", del.id);
    if (error) return toast("Could not delete", error.message, "error");
    clearSiteCache();
    logActivity(profile, `Removed ${describe(del.data)}`);
    load();
  };
  const moveRow = async (i, d) => {
    const a = [...rows];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    setRows(a.map((r, k) => ({ ...r, sort: k })));
    await saveOrder(table, a);
    clearSiteCache();
  };

  if (!rows) return <Spinner />;
  return (
    <>
      <PageHead title={title} sub={sub} actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ visible: true, data: blank })}>{addLabel}</Button>} />
      {rows.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((r, i) => (
            <Card key={r.id} className="flex flex-col">
              <div className="flex-1">{render(r.data)}</div>
              <div className="mt-4 flex items-center gap-1 border-t border-line pt-3">
                <Badge status={r.visible ? "live" : "hidden"} />
                <span className="flex-1" />
                <IconButton icon={() => <span className="text-[11px] font-bold">◀</span>} label="Move earlier" onClick={() => moveRow(i, -1)} disabled={i === 0} className="disabled:opacity-30" />
                <IconButton icon={() => <span className="text-[11px] font-bold">▶</span>} label="Move later" onClick={() => moveRow(i, 1)} disabled={i === rows.length - 1} className="disabled:opacity-30" />
                <IconButton icon={Pencil} label="Edit" onClick={() => setEdit(r)} />
                <IconButton icon={Trash2} label="Delete" onClick={() => setDel(r)} className="hover:text-danger" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Empty icon={Users} title={empty} action={<Button variant="primary" icon={Plus} onClick={() => setEdit({ visible: true, data: blank })}>{addLabel}</Button>} />
      )}
      {edit && <EditModal row={edit} Editor={Editor} onSave={save} onClose={() => setEdit(null)} title={edit.id ? `Edit ${describe(edit.data)}` : addLabel} userId={profile.id} />}
      {del && <Confirm title={`Delete ${describe(del.data)}?`} body="It will be removed from the website straight away." onConfirm={remove} onClose={() => setDel(null)} />}
    </>
  );
}

function EditModal({ row, Editor, onSave, onClose, title, userId }) {
  const [r, setR] = useState(row);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setR((x) => ({ ...x, data: { ...x.data, [k]: v } }));
  return (
    <Modal
      side
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" loading={busy} onClick={async () => { setBusy(true); await onSave(r); setBusy(false); }}>Save</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Editor d={r.data} set={set} userId={userId} />
        <Toggle label="Show on the website" checked={r.visible} onChange={(v) => setR({ ...r, visible: v })} />
      </div>
    </Modal>
  );
}

function TeamEditor({ d, set, userId }) {
  return (
    <>
      <ImageField label="Portrait" value={{ key: d.key, label: `${d.name}, portrait` }} onChange={(v) => set("key", v.key)} userId={userId} ratio="aspect-[584/440]" />
      <Field label="Name" value={d.name} onChange={(e) => set("name", e.target.value)} />
      <Field label="Role" value={d.role} onChange={(e) => set("role", e.target.value)} />
      <Field label="Short bio" as="textarea" rows={4} value={d.bio} onChange={(e) => set("bio", e.target.value)} />
      <Field label="LinkedIn" type="url" value={d.linkedin || ""} onChange={(e) => set("linkedin", e.target.value)} placeholder="https://www.linkedin.com/in/…" />
      <Field label="Portfolio" type="url" value={d.portfolio || ""} onChange={(e) => set("portfolio", e.target.value)} placeholder="https://" />
    </>
  );
}

export default function Team() {
  return (
    <CardList
      table="team_members"
      title="Team"
      sub="The people shown on the About page."
      addLabel="Add team member"
      empty="No team members yet"
      blank={{ key: "", name: "", role: "", bio: "", linkedin: "", portfolio: "" }}
      describe={(d) => d.name || "team member"}
      Editor={TeamEditor}
      render={(d) => {
        const src = imageSrc(d.key);
        return (
          <div className="flex flex-col gap-3">
            <div className="aspect-[584/440] overflow-hidden rounded-[12px] bg-paper">{src && <img src={src} alt="" className="size-full object-contain object-bottom" />}</div>
            <div>
              <p className="text-[16px] font-bold">{d.name}</p>
              <p className="text-[13px] font-semibold text-gold-deep">{d.role}</p>
              <p className="mt-2 line-clamp-3 text-[13px] text-muted">{d.bio}</p>
            </div>
            <div className="flex gap-3 text-muted">
              {d.linkedin && <Linkedin size={16} />}
              {d.portfolio && <Link2 size={16} />}
            </div>
          </div>
        );
      }}
    />
  );
}
