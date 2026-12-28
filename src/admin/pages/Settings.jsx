import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, UserPlus } from "lucide-react";
import { supabase, ago } from "../supabase";
import { clearSiteCache, logActivity, useSession } from "../session";
import { Avatar } from "../Shell";
import { Badge, Button, Card, Confirm, Field, IconButton, Modal, PageHead, Spinner, useToast } from "../ui";

const SOCIALS = [["instagram", "Instagram"], ["linkedin", "LinkedIn"], ["tiktok", "TikTok"], ["youtube", "YouTube"]];

export default function Settings() {
  const { isAdmin, profile, user } = useSession();
  const toast = useToast();
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState("");
  const [name, setName] = useState(profile.full_name || "");

  useEffect(() => {
    supabase.from("settings").select("key,value").then(({ data }) => {
      const m = Object.fromEntries((data || []).map((r) => [r.key, r.value]));
      setS({ contact: { email: "", phone: "", calendly: "", ...m.contact }, socials: { instagram: "", linkedin: "", tiktok: "", youtube: "", ...m.socials } });
    });
  }, []);

  if (!s) return <Spinner />;
  const setC = (k) => (e) => setS({ ...s, contact: { ...s.contact, [k]: e.target.value } });
  const setSo = (k) => (e) => setS({ ...s, socials: { ...s.socials, [k]: e.target.value } });

  const saveSite = async () => {
    setBusy(true);
    const now = new Date().toISOString();
    const { error } = await supabase.from("settings").upsert([{ key: "contact", value: s.contact, updated_at: now }, { key: "socials", value: s.socials, updated_at: now }]);
    setBusy(false);
    if (error) return toast("Could not save", error.message, "error");
    clearSiteCache();
    logActivity(profile, "Updated contact details and social links");
    toast("Settings saved", "The website uses the new details straight away.");
  };

  const saveMe = async () => {
    if (name !== profile.full_name) {
      const { error } = await supabase.from("profiles").update({ full_name: name }).eq("id", profile.id);
      if (error) return toast("Could not save your name", error.message, "error");
    }
    if (pw) {
      if (pw.length < 8) return toast("Use at least 8 characters", "", "error");
      const { error } = await supabase.auth.updateUser({ password: pw });
      if (error) return toast("Could not change password", error.message, "error");
      setPw("");
    }
    toast("Account updated");
  };

  return (
    <>
      <PageHead title="Settings" sub="Contact details, social links, your account and who can use the CMS." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Contact details" actions={isAdmin && <Button variant="primary" size="sm" loading={busy} onClick={saveSite}>Save</Button>}>
          <fieldset disabled={!isAdmin} className="grid gap-4">
            <Field label="Email" type="email" value={s.contact.email} onChange={setC("email")} helper="Shown on the Contact page and in the footer" />
            <Field label="Phone and WhatsApp" value={s.contact.phone} onChange={setC("phone")} helper="Include the country code, for example +234 703 864 9237" />
            <Field label="Calendly link" type="url" value={s.contact.calendly} onChange={setC("calendly")} helper="Where Book a call sends visitors" />
          </fieldset>
        </Card>
        <Card title="Social links" actions={isAdmin && <Button variant="primary" size="sm" loading={busy} onClick={saveSite}>Save</Button>}>
          <fieldset disabled={!isAdmin} className="grid gap-4">
            {SOCIALS.map(([k, label]) => (
              <Field key={k} label={label} type="url" value={s.socials[k]} onChange={setSo(k)} placeholder="Leave empty to hide" />
            ))}
          </fieldset>
        </Card>
        <Card title="Your account" actions={<Button size="sm" variant="primary" onClick={saveMe}>Save</Button>}>
          <div className="grid gap-4">
            <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Field label="Email" value={user.email} disabled />
            <Field label="New password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Leave empty to keep your password" autoComplete="new-password" />
          </div>
        </Card>
        <TeamAccess />
      </div>
      {!isAdmin && <p className="mt-6 text-[13px] text-muted">Only admins can change contact details, social links and team access.</p>}
    </>
  );
}

function TeamAccess() {
  const { isAdmin, profile } = useSession();
  const toast = useToast();
  const [people, setPeople] = useState(null);
  const [invites, setInvites] = useState([]);
  const [adding, setAdding] = useState(false);
  const [remove, setRemove] = useState(null);

  const load = useCallback(async () => {
    const [p, i] = await Promise.all([supabase.from("profiles").select("*").order("created_at"), supabase.from("team_invites").select("*").is("accepted_at", null).order("invited_at")]);
    setPeople(p.data || []);
    setInvites(i.data || []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const setRole = async (p, role) => {
    const { error } = await supabase.from("profiles").update({ role }).eq("id", p.id);
    if (error) return toast("Could not change role", error.message, "error");
    load();
  };

  if (!people) return <Card title="Team access"><Spinner /></Card>;
  return (
    <Card title="Team access" actions={isAdmin && <Button size="sm" icon={UserPlus} onClick={() => setAdding(true)}>Invite</Button>}>
      <ul className="flex flex-col divide-y divide-line">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-3">
            <Avatar name={p.full_name || p.email} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] font-bold">{p.full_name || p.email}{p.id === profile.id && " (you)"}</span>
              <span className="truncate text-[12px] text-muted">{p.email}</span>
            </span>
            {isAdmin && p.id !== profile.id ? (
              <select className="rounded-[8px] border border-line bg-cream px-2 py-1.5 text-[13px] font-semibold" value={p.role} onChange={(e) => setRole(p, e.target.value)}>
                <option value="admin">Admin</option>
                <option value="editor">Editor</option>
              </select>
            ) : (
              <Badge status={p.role} />
            )}
            {isAdmin && p.id !== profile.id && <IconButton icon={Trash2} label="Remove access" className="hover:text-danger" onClick={() => setRemove({ kind: "profile", p })} />}
          </li>
        ))}
        {invites.map((i) => (
          <li key={i.email} className="flex items-center gap-3 py-3">
            <Avatar name={i.full_name || i.email} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] font-bold">{i.full_name || i.email}</span>
              <span className="truncate text-[12px] text-muted">{i.email} · invited {ago(i.invited_at).toLowerCase()}, not signed up yet</span>
            </span>
            <Badge status={i.role} />
            {isAdmin && <IconButton icon={Trash2} label="Cancel invite" className="hover:text-danger" onClick={() => setRemove({ kind: "invite", p: i })} />}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] text-muted">Invited people create their account on the sign-in page with the same email. Admins can change settings and manage the team; editors can edit content and enquiries.</p>
      {adding && <InviteModal onClose={() => setAdding(false)} onDone={() => { setAdding(false); load(); }} />}
      {remove && (
        <Confirm
          title={remove.kind === "invite" ? `Cancel the invite for ${remove.p.email}?` : `Remove ${remove.p.full_name || remove.p.email}?`}
          body={remove.kind === "invite" ? "They will not be able to join with this email." : "They will lose access to the CMS straight away. Their account stays, so you can invite them again later."}
          confirmLabel={remove.kind === "invite" ? "Cancel invite" : "Remove access"}
          onConfirm={async () => {
            const r = remove.kind === "invite" ? await supabase.from("team_invites").delete().eq("email", remove.p.email) : await supabase.from("profiles").delete().eq("id", remove.p.id);
            if (r.error) return toast("Could not remove", r.error.message, "error");
            if (remove.kind === "profile") await supabase.from("team_invites").delete().eq("email", remove.p.email);
            load();
          }}
          onClose={() => setRemove(null)}
        />
      )}
    </Card>
  );
}

function InviteModal({ onClose, onDone }) {
  const { profile } = useSession();
  const toast = useToast();
  const [f, setF] = useState({ email: "", full_name: "", role: "editor" });
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const email = f.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast("Enter a valid email", "", "error");
    setBusy(true);
    const { error } = await supabase.from("team_invites").upsert({ email, full_name: f.full_name.trim() || null, role: f.role, invited_at: new Date().toISOString(), accepted_at: null });
    setBusy(false);
    if (error) return toast("Could not invite", error.message, "error");
    logActivity(profile, `Invited ${f.full_name || email}`);
    toast("Invite added", `Ask ${f.full_name || email} to open gojudesign.com/admin and create an account with this email.`);
    onDone();
  };
  return (
    <Modal title="Invite to the CMS" onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" icon={Plus} loading={busy} onClick={send}>Add invite</Button></>}>
      <div className="grid gap-4">
        <Field label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoFocus />
        <Field label="Name" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
        <Field label="Role" as="select" options={[["editor", "Editor: edits content and enquiries"], ["admin", "Admin: also settings and team"]]} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} />
      </div>
    </Modal>
  );
}
