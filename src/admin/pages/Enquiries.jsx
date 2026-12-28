import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Archive, Check, Inbox, Mail, MessageCircle, Trash2 } from "lucide-react";
import { supabase, ago } from "../supabase";
import { Avatar } from "../Shell";
import { useRows } from "../useRows";
import { Badge, Button, Card, Confirm, Empty, Field, Modal, PageHead, Spinner, useToast } from "../ui";
import { SearchBox, Tabs } from "./CaseStudies";

const TYPE = { enquiry: "Project enquiry", booking: "Call booking", waitlist: "Product waitlist" };
const FIELDS = [["email", "Email"], ["phone", "Phone"], ["company", "Company"], ["service", "Service"], ["budget", "Budget"], ["timeline", "Timeline"], ["reply", "Preferred reply"], ["when_text", "Requested time"], ["platform", "Platform"], ["source", "Sent from"]];

export default function Enquiries() {
  const [rows, load, setRows] = useRows("enquiries", (q) => q.order("created_at", { ascending: false }).limit(500));
  const [tab, setTab] = useState("new");
  const [q, setQ] = useState("");
  const [params, setParams] = useSearchParams();
  const openId = params.get("open");
  if (!rows) return <Spinner />;
  const open = rows.find((r) => r.id === openId);
  const shown = rows.filter((r) => (tab === "all" || r.status === tab) && (!q || `${r.name} ${r.email} ${r.company} ${r.service} ${r.details}`.toLowerCase().includes(q.toLowerCase())));
  const count = (s) => rows.filter((r) => r.status === s).length;

  return (
    <>
      <PageHead title="Enquiries" sub="Every message sent through the website's forms. The studio inbox still gets an email for each one." />
      <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row">
        <Tabs value={tab} onChange={setTab} items={[["new", "New", count("new")], ["replied", "Replied", count("replied")], ["archived", "Archived", count("archived")], ["all", "All", rows.length]]} />
        <SearchBox value={q} onChange={setQ} placeholder="Search name, company or message" />
      </div>
      {shown.length ? (
        <Card pad={false} className="overflow-hidden">
          {shown.map((e) => (
            <button key={e.id} type="button" onClick={() => setParams({ open: e.id })} className="flex w-full items-center gap-4 border-b border-line px-4 py-3.5 text-left last:border-0 hover:bg-paper/60 md:px-6">
              <Avatar name={e.name || e.email || "?"} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-2 text-[14px] font-bold">{e.name || e.email || e.phone}{e.status === "new" && <span className="size-2 rounded-full bg-gold-deep" />}</span>
                <span className="truncate text-[13px] text-muted">{[e.company, e.service || TYPE[e.type], e.details].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="hidden shrink-0 text-[13px] text-muted md:block">{ago(e.created_at)}</span>
              <Badge status={e.status} />
            </button>
          ))}
        </Card>
      ) : (
        <Empty icon={Inbox} title={tab === "new" ? "You are all caught up" : "Nothing here"} body="New messages from the website's forms appear here as they arrive." />
      )}
      {open && (
        <Detail
          e={open}
          onClose={() => setParams({})}
          onChange={(u) => setRows(rows.map((r) => (r.id === u.id ? u : r)))}
          onDeleted={() => { setParams({}); load(); }}
        />
      )}
    </>
  );
}

function Detail({ e, onClose, onChange, onDeleted }) {
  const [note, setNote] = useState(e.note || "");
  const [del, setDel] = useState(false);
  const toast = useToast();
  useEffect(() => setNote(e.note || ""), [e.id, e.note]);

  const update = async (patch, msg) => {
    const { data, error } = await supabase.from("enquiries").update(patch).eq("id", e.id).select().single();
    if (error) return toast("Could not save", error.message, "error");
    onChange(data);
    if (msg) toast(msg);
  };
  const wa = e.phone && `https://wa.me/${e.phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(`Hi ${e.name?.split(" ")[0] || ""}, this is Goju Design. Thanks for your message.`)}`;
  const mail = e.email && `mailto:${e.email}?subject=${encodeURIComponent(`Re: your ${TYPE[e.type]?.toLowerCase() || "enquiry"} with Goju Design`)}`;

  return (
    <Modal
      side
      title={e.name || e.email || "Enquiry"}
      onClose={onClose}
      footer={
        <>
          <Button variant="danger-ghost" icon={Trash2} className="mr-auto" onClick={() => setDel(true)}>Delete</Button>
          {e.status !== "archived" && <Button icon={Archive} onClick={() => update({ status: "archived" }, "Archived")}>Archive</Button>}
          {e.status !== "replied" ? <Button variant="primary" icon={Check} onClick={() => update({ status: "replied" }, "Marked as replied")}>Mark replied</Button> : <Button onClick={() => update({ status: "new" })}>Mark as new</Button>}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge status={e.status} />
          <span className="text-[13px] font-semibold text-muted">{TYPE[e.type]} · {new Date(e.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {mail && <a href={mail}><Button icon={Mail} size="sm">Reply by email</Button></a>}
          {wa && <a href={wa} target="_blank" rel="noreferrer"><Button icon={MessageCircle} size="sm">WhatsApp</Button></a>}
        </div>
        {e.details && (
          <div>
            <p className="mb-1.5 text-[12px] font-bold uppercase tracking-[0.1em] text-muted">Message</p>
            <p className="whitespace-pre-wrap rounded-[12px] bg-paper p-4 text-[14px] font-medium leading-[1.6]">{e.details}</p>
          </div>
        )}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          {FIELDS.filter(([k]) => e[k]).map(([k, label]) => (
            <div key={k} className={k === "source" || k === "email" ? "col-span-2" : ""}>
              <dt className="text-[12px] font-semibold text-muted">{label}</dt>
              <dd className="break-words text-[14px] font-semibold">{e[k]}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-2">
          <Field label="Team note" helper="Only the team sees this." as="textarea" rows={3} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="Called back on Monday, sending a quote" />
          {note !== (e.note || "") && <Button size="sm" variant="primary" className="self-start" onClick={() => update({ note: note || null }, "Note saved")}>Save note</Button>}
        </div>
      </div>
      {del && (
        <Confirm
          title="Delete this enquiry?"
          body="It will be removed from the CMS. The copy in the studio email inbox stays."
          onConfirm={async () => {
            const { error } = await supabase.from("enquiries").delete().eq("id", e.id);
            if (error) return toast("Could not delete", error.message, "error");
            onDeleted();
          }}
          onClose={() => setDel(false)}
        />
      )}
    </Modal>
  );
}
