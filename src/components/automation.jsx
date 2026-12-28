// AI automation: the workflow library cards, shared by the home page and the AI service page.
const tagStyle = {
  Live: "bg-gold text-night",
  "In-house": "bg-sand text-ink",
  Demo: "border border-current",
};

export function WorkflowTag({ children, dark }) {
  const cls = tagStyle[children] || tagStyle.Demo;
  return (
    <span className={`inline-flex items-center gap-[6px] whitespace-nowrap rounded-full px-[10px] py-[4px] text-[12px] font-bold ${cls} ${dark && children === "Demo" ? "text-sand" : ""}`}>
      {children === "Live" && <span className="size-[6px] rounded-full bg-night" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function WorkflowCard({ workflow: [name, tag, body], dark }) {
  return (
    <div className={`flex flex-col gap-3 rounded-[20px] p-6 lg:p-7 ${dark ? "border border-cream/15 bg-cream/[0.04]" : "border border-line bg-cream"}`}>
      <span className="self-start"><WorkflowTag dark={dark}>{tag}</WorkflowTag></span>
      <h3 className={`t-h4 ${dark ? "text-cream" : "text-ink"}`}>{name}</h3>
      <p className={`t-body ${dark ? "text-sand" : "text-muted"}`}>{body}</p>
    </div>
  );
}
