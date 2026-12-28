import { useState } from "react";
import { Lock, MailCheck } from "lucide-react";
import { img } from "../data/images";
import { supabase } from "./supabase";
import { useSession } from "./session";
import { Button, Field } from "./ui";

const redirect = () => `${window.location.origin}/admin`;

function Frame({ children }) {
  return (
    <div className="grid min-h-screen bg-paper font-sans lg:grid-cols-[minmax(0,620px)_1fr]">
      <aside className="hidden flex-col justify-between bg-night p-14 text-cream lg:flex">
        <div className="flex items-center gap-3">
          <img src={img("logo-mark-light")} alt="" className="size-12" />
          <span className="flex flex-col gap-[2px]">
            <span className="text-[20px] font-extrabold tracking-[0.04em]">GOJU DESIGN</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.42em] text-sand">Solutions Ltd</span>
          </span>
        </div>
        <div>
          <h1 className="text-[56px] font-extrabold leading-[1.02] tracking-[-0.035em]">
            Update the website
            <span className="font-serif-i block text-[64px] font-normal leading-[1.1] tracking-normal text-gold">in minutes.</span>
          </h1>
          <p className="mt-5 max-w-[460px] text-[15px] font-medium leading-[1.6] text-sand/90">
            Case studies, services, team, FAQ and enquiries, all in one place. Changes go live on gojudesign.com as soon as you publish.
          </p>
        </div>
      </aside>
      <main className="flex items-center justify-center p-5">
        <div className="w-full max-w-[440px] rounded-[20px] border border-line bg-cream p-8 shadow-sm">{children}</div>
      </main>
    </div>
  );
}

export function SignIn() {
  const [mode, setMode] = useState("in"); // in | up | forgot | sent
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
        if (error) throw error;
      } else if (mode === "up") {
        if (form.password.length < 8) throw new Error("Use at least 8 characters for your password.");
        const { data, error } = await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: { emailRedirectTo: redirect(), data: { full_name: form.name.trim() } },
        });
        if (error) throw error;
        if (!data.session) setMode("sent");
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(form.email.trim(), { redirectTo: redirect() });
        if (error) throw error;
        setMode("sent");
      }
    } catch (err) {
      setError(err.message === "Invalid login credentials" ? "That email and password do not match an account." : err.message);
    } finally {
      setBusy(false);
    }
  };

  if (mode === "sent")
    return (
      <Frame>
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-sand text-gold-deep"><MailCheck size={22} /></span>
        <h2 className="text-[24px] font-extrabold tracking-[-0.02em] text-ink">Check your inbox</h2>
        <p className="mt-2 text-[14px] font-medium leading-[1.6] text-muted">
          We sent a link to <b className="text-ink">{form.email}</b>. Open it on this device to finish signing in.
        </p>
        <Button className="mt-6 w-full" onClick={() => setMode("in")}>Back to sign in</Button>
      </Frame>
    );

  const titles = { in: ["Sign in", "Use your Goju team account."], up: ["Create your account", "Use the email address you were invited with."], forgot: ["Reset your password", "We will email you a link to choose a new one."] };
  return (
    <Frame>
      <h2 className="text-[24px] font-extrabold tracking-[-0.02em] text-ink">{titles[mode][0]}</h2>
      <p className="mt-1 text-[14px] font-medium text-muted">{titles[mode][1]}</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
        {mode === "up" && <Field label="Full name" value={form.name} onChange={set("name")} autoComplete="name" required />}
        <Field label="Email" type="email" value={form.email} onChange={set("email")} placeholder="you@gojudesign.com" autoComplete="email" required />
        {mode !== "forgot" && (
          <Field label="Password" type="password" value={form.password} onChange={set("password")} autoComplete={mode === "up" ? "new-password" : "current-password"} required />
        )}
        {mode === "in" && (
          <button type="button" className="self-end text-[13px] font-semibold text-gold-deep hover:underline" onClick={() => setMode("forgot")}>
            Forgot password?
          </button>
        )}
        {error && <p className="rounded-[10px] bg-danger-soft px-3.5 py-2.5 text-[13px] font-semibold text-danger">{error}</p>}
        <Button type="submit" variant="primary" loading={busy} className="w-full">
          {mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}
        </Button>
      </form>
      <div className="mt-5 flex flex-col items-center gap-3 text-[13px] font-medium text-muted">
        {mode === "in" ? (
          <button type="button" onClick={() => setMode("up")} className="font-semibold text-ink hover:underline">Invited to the team? Create your account</button>
        ) : (
          <button type="button" onClick={() => setMode("in")} className="font-semibold text-ink hover:underline">Back to sign in</button>
        )}
        <span className="flex items-center gap-1.5"><Lock size={13} /> Only invited team members can sign in.</span>
      </div>
    </Frame>
  );
}

export function SetPassword() {
  const { doneRecovery } = useSession();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return setError("Use at least 8 characters.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setError(error.message);
    doneRecovery();
  };
  return (
    <Frame>
      <h2 className="text-[24px] font-extrabold tracking-[-0.02em] text-ink">Choose a new password</h2>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
        <Field label="New password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" required />
        {error && <p className="rounded-[10px] bg-danger-soft px-3.5 py-2.5 text-[13px] font-semibold text-danger">{error}</p>}
        <Button type="submit" variant="primary" loading={busy} className="w-full">Save password</Button>
      </form>
    </Frame>
  );
}

export function NoAccess() {
  const { user, signOut, refresh } = useSession();
  return (
    <Frame>
      <h2 className="text-[24px] font-extrabold tracking-[-0.02em] text-ink">You are not on the team yet</h2>
      <p className="mt-2 text-[14px] font-medium leading-[1.6] text-muted">
        <b className="text-ink">{user?.email}</b> has an account, but no invite. Ask an admin to add this email in Settings, then check again.
      </p>
      <div className="mt-6 flex gap-3">
        <Button variant="primary" onClick={refresh}>Check again</Button>
        <Button onClick={signOut}>Sign out</Button>
      </div>
    </Frame>
  );
}

export function NotConfigured() {
  return (
    <Frame>
      <h2 className="text-[24px] font-extrabold tracking-[-0.02em] text-ink">The CMS is not connected</h2>
      <p className="mt-2 text-[14px] font-medium leading-[1.6] text-muted">Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild the site.</p>
    </Frame>
  );
}
