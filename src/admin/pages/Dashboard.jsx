import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Briefcase, ChevronRight, Globe, HelpCircle, Image, Inbox, MessageSquareQuote, Plus, Upload } from "lucide-react";
import { supabase, ago } from "../supabase";
import { useSession } from "../session";
import { Avatar } from "../Shell";
import { Badge, Button, Card, Empty, PageHead, Spinner } from "../ui";

const greet = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

function Stat({ icon: Icon, value, label, sub, dark, chip }) {
  return (
    <div className="flex flex-col gap-1 rounded-[16px] border border-line bg-cream p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className={`flex size-10 items-center justify-center rounded-[10px] ${dark ? "bg-ink text-cream" : "bg-sand text-gold-deep"}`}><Icon size={19} /></span>
        {chip}
      </div>
      <span className="text-[30px] font-extrabold leading-none tracking-[-0.03em] text-ink">{value}</span>
      <span className="mt-1 text-[14px] font-semibold text-ink">{label}</span>
      <span className="text-[12px] font-medium text-muted">{sub}</span>
    </div>
  );
}

export default function Dashboard() {
  const { name } = useSession();
  const nav = useNavigate();
  const [d, setD] = useState(null);

  useEffect(() => {
    (async () => {
      const count = (t, f = (q) => q) => f(supabase.from(t).select("id", { count: "exact", head: true })).then((r) => r.count || 0);
      const [newEnq, pub, drafts, media, enq, act, last] = await Promise.all([
        count("enquiries", (q) => q.eq("status", "new")),
        count("case_studies", (q) => q.eq("published", true)),
        count("case_studies", (q) => q.eq("published", false)),
        count("media"),
        supabase.from("enquiries").select("id,name,company,service,type,created_at,status").order("created_at", { ascending: false }).limit(5).then((r) => r.data || []),
        supabase.from("activity").select("*").order("at", { ascending: false }).limit(6).then((r) => r.data || []),
        supabase.from("activity").select("at").order("at", { ascending: false }).limit(1).then((r) => r.data?.[0]?.at),
      ]);
      setD({ newEnq, pub, drafts, media, enq, act, last });
    })();
  }, []);

  if (!d) return <Spinner />;
  const first = name.split(" ")[0];
  return (
    <>
      <PageHead
        title={`${greet()}, ${first.charAt(0).toUpperCase() + first.slice(1)}.`}
        sub="Here is what changed on the website and in your inbox."
        actions={
          <>
            <Button icon={Upload} onClick={() => nav("/admin/media")}>Upload media</Button>
            <Button variant="primary" icon={Plus} onClick={() => nav("/admin/case-studies/new")}>New case study</Button>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Inbox} dark value={d.newEnq} label="New enquiries" sub="Reply within one working day" chip={d.newEnq > 0 && <Badge status="new" />} />
        <Stat icon={Briefcase} value={d.pub} label="Published case studies" sub={d.drafts ? `${d.drafts} draft${d.drafts > 1 ? "s" : ""} waiting` : "No drafts waiting"} />
        <Stat icon={Image} value={d.media} label="Media files" sub="Images you uploaded" />
        <Stat icon={Globe} value="Live" label="gojudesign.com" sub={d.last ? `Last change ${ago(d.last).toLowerCase()}` : "Content is loaded from the CMS"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card pad={false} title="Latest enquiries" actions={<Link to="/admin/enquiries" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink hover:underline"><ArrowUpRight size={15} /> Open inbox</Link>}>
          {d.enq.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead className="bg-paper text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                  <tr><th className="px-6 py-3">From</th><th className="px-3 py-3">Service</th><th className="px-3 py-3">Received</th><th className="px-6 py-3">Status</th></tr>
                </thead>
                <tbody>
                  {d.enq.map((e) => (
                    <tr key={e.id} className="cursor-pointer border-t border-line hover:bg-paper/60" onClick={() => nav(`/admin/enquiries?open=${e.id}`)}>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={e.name || "?"} />
                          <span className="flex flex-col"><span className="text-[14px] font-semibold">{e.name || "No name"}</span><span className="text-[12px] text-muted">{e.company || e.type}</span></span>
                        </div>
                      </td>
                      <td className="px-3 text-[13px] font-medium">{e.service || (e.type === "waitlist" ? "Product waitlist" : "General")}</td>
                      <td className="px-3 text-[13px] text-muted">{ago(e.created_at)}</td>
                      <td className="px-6"><Badge status={e.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 pb-6"><Empty icon={Inbox} title="No enquiries yet" body="Messages from the website's forms will appear here." /></div>
          )}
        </Card>

        <div className="flex flex-col gap-6">
          <Card title="Quick actions">
            <div className="flex flex-col gap-2.5">
              {[
                [Briefcase, "Add a case study", "Show off a new client project", "/admin/case-studies/new"],
                [MessageSquareQuote, "Add a testimonial", "Paste a client quote", "/admin/testimonials?new=1"],
                [HelpCircle, "Edit FAQ", "Answer a new common question", "/admin/faq"],
              ].map(([Icon, t, s, to]) => (
                <Link key={t} to={to} className="flex items-center gap-3 rounded-[12px] border border-line p-3 hover:border-ink">
                  <span className="flex size-9 items-center justify-center rounded-[8px] bg-sand text-gold-deep"><Icon size={17} /></span>
                  <span className="flex flex-1 flex-col"><span className="text-[14px] font-semibold">{t}</span><span className="text-[12px] text-muted">{s}</span></span>
                  <ChevronRight size={17} className="text-muted" />
                </Link>
              ))}
            </div>
          </Card>
          <Card title="Recent changes">
            {d.act.length ? (
              <ul className="flex flex-col gap-4">
                {d.act.map((a) => (
                  <li key={a.id} className="flex items-start gap-3">
                    <Avatar name={a.actor_name || "?"} dark />
                    <span className="flex flex-col"><span className="text-[13px] font-semibold">{a.action}</span><span className="text-[12px] text-muted">{ago(a.at)}</span></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] font-medium text-muted">Edits you and the team make will show here.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
