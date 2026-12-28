import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Briefcase, ExternalLink, HelpCircle, Image, Inbox, LayoutGrid, Layers, LogOut, Menu, MessageSquareQuote, Palette, Settings, Users, X } from "lucide-react";
import { img } from "../data/images";
import { supabase } from "./supabase";
import { useSession } from "./session";
import { cx } from "./ui";

const NAV = [
  [null, [["Dashboard", "/admin", LayoutGrid]]],
  ["Content", [["Case studies", "/admin/case-studies", Briefcase], ["Services", "/admin/services", Layers], ["Team", "/admin/team", Users], ["Testimonials", "/admin/testimonials", MessageSquareQuote], ["FAQ", "/admin/faq", HelpCircle]]],
  ["Library", [["Media", "/admin/media", Image], ["Brand kit", "/admin/brand-kit", Palette]]],
  ["Inbox", [["Enquiries", "/admin/enquiries", Inbox]]],
  ["Account", [["Settings", "/admin/settings", Settings]]],
];

export const initials = (s = "") => s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "G";

export function Avatar({ name, dark }) {
  return <span className={cx("flex size-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold", dark ? "bg-gold text-night" : "bg-sand text-ink")}>{initials(name)}</span>;
}

function Sidebar({ newCount, onNavigate }) {
  const { name, profile, signOut } = useSession();
  return (
    <div className="flex h-full flex-col bg-night text-sand">
      <div className="flex items-center gap-3 px-6 pb-6 pt-6">
        <img src={img("logo-mark-light")} alt="" className="size-10" />
        <span className="flex flex-col">
          <span className="text-[15px] font-extrabold text-cream">Goju Design</span>
          <span className="text-[12px] font-medium text-sand/70">Content manager</span>
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map(([group, items]) => (
          <div key={group || "top"} className="mb-3">
            {group && <p className="px-3 pb-2 pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-sand/50">{group}</p>}
            {items.map(([label, to, Icon]) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/admin"}
                onClick={onNavigate}
                className={({ isActive }) => cx("flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-semibold transition", isActive ? "bg-ink text-cream" : "text-sand/85 hover:bg-ink/60 hover:text-cream")}
              >
                <Icon size={18} />
                <span className="flex-1">{label}</span>
                {label === "Enquiries" && newCount > 0 && <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-night">{newCount}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-[12px] bg-ink p-3">
        <Avatar name={name} dark />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[13px] font-bold text-cream">{name}</span>
          <span className="text-[12px] font-medium capitalize text-sand/70">{profile?.role}</span>
        </span>
        <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="flex size-8 items-center justify-center rounded-[8px] text-sand hover:bg-night hover:text-cream">
          <LogOut size={17} />
        </button>
      </div>
    </div>
  );
}

export default function Shell({ children }) {
  const { name } = useSession();
  const [open, setOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const loc = useLocation();

  useEffect(() => {
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new").then(({ count }) => setNewCount(count || 0));
  }, [loc.pathname]);

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] lg:block">
        <Sidebar newCount={newCount} />
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 bg-night/50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-[280px]" onClick={(e) => e.stopPropagation()}>
            <Sidebar newCount={newCount} onNavigate={() => setOpen(false)} />
          </div>
          <button type="button" aria-label="Close menu" className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-cream text-ink"><X size={18} /></button>
        </div>
      )}
      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center gap-3 border-b border-line bg-cream/95 px-4 backdrop-blur md:px-8">
          <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="flex size-10 items-center justify-center rounded-[10px] text-ink hover:bg-sand lg:hidden">
            <Menu size={20} />
          </button>
          <span className="flex-1" />
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-line px-3 text-[13px] font-semibold text-ink hover:border-ink">
            <ExternalLink size={15} /> View site
          </a>
          <Avatar name={name} dark />
        </header>
        <main className="mx-auto max-w-[1180px] px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
