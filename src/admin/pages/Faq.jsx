import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, HelpCircle, Plus, Trash2 } from "lucide-react";
import { supabase, slugify } from "../supabase";
import { clearSiteCache, logActivity, useSession } from "../session";
import { Button, Card, Confirm, Empty, Field, IconButton, Modal, PageHead, Spinner, cx, useToast } from "../ui";

// The FAQ page: groups (sidebar sections) with questions. Edits are kept here until "Save changes".
export default function Faq() {
  const toast = useToast();
  const { profile } = useSession();
  const [groups, setGroups] = useState(null);
  const [orig, setOrig] = useState(null);
  const [active, setActive] = useState(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [delGroup, setDelGroup] = useState(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("faq_groups").select("id,title,sort,faq_items(id,question,answer,sort)").order("sort");
    const g = (data || []).map((x) => ({ ...x, faq_items: [...x.faq_items].sort((a, b) => a.sort - b.sort) }));
    setGroups(g);
    setOrig(JSON.stringify(g));
    setActive((a) => a || g[0]?.id || null);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (!groups) return <Spinner />;
  const dirty = JSON.stringify(groups) !== orig;
  const g = groups.find((x) => x.id === active);
  const setItems = (items) => setGroups(groups.map((x) => (x.id === active ? { ...x, faq_items: items } : x)));
  const moveIn = (arr, i, d) => {
    const a = [...arr];
    const j = i + d;
    if (j < 0 || j >= a.length) return a;
    [a[i], a[j]] = [a[j], a[i]];
    return a;
  };

  const save = async () => {
    setBusy(true);
    try {
      const before = JSON.parse(orig);
      const keepItems = new Set(groups.flatMap((x) => x.faq_items.map((i) => i.id)));
      const goneItems = before.flatMap((x) => x.faq_items.map((i) => i.id)).filter((id) => !keepItems.has(id));
      const goneGroups = before.map((x) => x.id).filter((id) => !groups.some((x) => x.id === id));
      let r = await supabase.from("faq_groups").upsert(groups.map((x, i) => ({ id: x.id, title: x.title, sort: i })));
      if (r.error) throw r.error;
      const items = groups.flatMap((x) => x.faq_items.map((it, i) => ({ id: it.id, group_id: x.id, question: it.question, answer: it.answer, sort: i })));
      if (items.length) {
        r = await supabase.from("faq_items").upsert(items);
        if (r.error) throw r.error;
      }
      if (goneItems.length) await supabase.from("faq_items").delete().in("id", goneItems);
      if (goneGroups.length) await supabase.from("faq_groups").delete().in("id", goneGroups);
      clearSiteCache();
      logActivity(profile, "Updated the FAQ");
      toast("FAQ saved", "Live on gojudesign.com/faq");
      await load();
    } catch (e) {
      toast("Could not save", e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        title="FAQ"
        sub="Questions on the FAQ page, grouped into sections."
        actions={
          <>
            {dirty && <span className="text-[13px] font-semibold text-gold-deep">Unsaved changes</span>}
            <Button onClick={() => setAdding(true)} icon={Plus}>New section</Button>
            <Button variant="primary" disabled={!dirty} loading={busy} onClick={save}>Save changes</Button>
          </>
        }
      />
      {groups.length ? (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <Card pad={false} className="h-fit p-2">
            {groups.map((x, i) => (
              <div key={x.id} className={cx("flex items-center gap-1 rounded-[10px] pl-3", x.id === active ? "bg-ink text-cream" : "hover:bg-sand")}>
                <button type="button" className="flex flex-1 items-center justify-between py-2.5 text-left text-[14px] font-semibold" onClick={() => setActive(x.id)}>
                  {x.title}
                  <span className="pr-1 text-[12px] opacity-60">{x.faq_items.length}</span>
                </button>
                <span className="flex flex-col">
                  <button type="button" aria-label="Move section up" className="px-1 text-[10px] opacity-60 hover:opacity-100 disabled:opacity-20" disabled={i === 0} onClick={() => setGroups(moveIn(groups, i, -1))}>▲</button>
                  <button type="button" aria-label="Move section down" className="px-1 text-[10px] opacity-60 hover:opacity-100 disabled:opacity-20" disabled={i === groups.length - 1} onClick={() => setGroups(moveIn(groups, i, 1))}>▼</button>
                </span>
              </div>
            ))}
          </Card>
          {g && (
            <Card>
              <div className="mb-5 flex items-end gap-3">
                <Field label="Section title" className="flex-1" value={g.title} onChange={(e) => setGroups(groups.map((x) => (x.id === g.id ? { ...x, title: e.target.value } : x)))} />
                <Button variant="danger-ghost" icon={Trash2} onClick={() => setDelGroup(g)}>Delete section</Button>
              </div>
              <div className="flex flex-col gap-3">
                {g.faq_items.map((it, i) => (
                  <div key={it.id} className="flex items-start gap-2 rounded-[12px] bg-paper p-3">
                    <span className="mt-2.5 w-6 shrink-0 text-center text-[12px] font-bold text-muted">{i + 1}</span>
                    <div className="flex flex-1 flex-col gap-2">
                      <input className="w-full rounded-[10px] border border-line bg-cream px-3.5 py-2.5 text-[14px] font-semibold outline-none focus:border-ink" value={it.question} placeholder="Question" onChange={(e) => setItems(g.faq_items.map((x) => (x.id === it.id ? { ...x, question: e.target.value } : x)))} />
                      <textarea rows={3} className="w-full rounded-[10px] border border-line bg-cream px-3.5 py-2.5 text-[14px] font-medium leading-[1.6] outline-none focus:border-ink" value={it.answer} placeholder="Answer" onChange={(e) => setItems(g.faq_items.map((x) => (x.id === it.id ? { ...x, answer: e.target.value } : x)))} />
                    </div>
                    <div className="flex flex-col">
                      <IconButton icon={ArrowUp} label="Move up" className="size-8 disabled:opacity-30" disabled={i === 0} onClick={() => setItems(moveIn(g.faq_items, i, -1))} />
                      <IconButton icon={ArrowDown} label="Move down" className="size-8 disabled:opacity-30" disabled={i === g.faq_items.length - 1} onClick={() => setItems(moveIn(g.faq_items, i, 1))} />
                      <IconButton icon={Trash2} label="Delete question" className="size-8 hover:text-danger" onClick={() => setItems(g.faq_items.filter((x) => x.id !== it.id))} />
                    </div>
                  </div>
                ))}
                <Button icon={Plus} className="self-start" onClick={() => setItems([...g.faq_items, { id: crypto.randomUUID(), question: "", answer: "" }])}>Add question</Button>
              </div>
            </Card>
          )}
        </div>
      ) : (
        <Empty icon={HelpCircle} title="No FAQ sections yet" action={<Button variant="primary" icon={Plus} onClick={() => setAdding(true)}>New section</Button>} />
      )}
      {adding && (
        <NewSection
          onClose={() => setAdding(false)}
          onAdd={(title) => {
            let id = slugify(title) || "section";
            while (groups.some((x) => x.id === id)) id += "-2";
            setGroups([...groups, { id, title, faq_items: [] }]);
            setActive(id);
            setAdding(false);
          }}
        />
      )}
      {delGroup && (
        <Confirm
          title={`Delete "${delGroup.title}"?`}
          body={`This removes the section and its ${delGroup.faq_items.length} questions when you save.`}
          confirmLabel="Remove section"
          onConfirm={() => {
            const rest = groups.filter((x) => x.id !== delGroup.id);
            setGroups(rest);
            setActive(rest[0]?.id || null);
          }}
          onClose={() => setDelGroup(null)}
        />
      )}
    </>
  );
}

function NewSection({ onAdd, onClose }) {
  const [t, setT] = useState("");
  return (
    <Modal title="New section" onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!t.trim()} onClick={() => onAdd(t.trim())}>Add section</Button></>}>
      <Field label="Section title" value={t} onChange={(e) => setT(e.target.value)} placeholder="For example, Timelines" autoFocus />
    </Modal>
  );
}
