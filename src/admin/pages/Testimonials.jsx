import { useSearchParams } from "react-router-dom";
import { Field, ImageField, imageSrc } from "../ui";
import { CardList } from "./Team";

function QuoteEditor({ d, set, userId }) {
  return (
    <>
      <Field label="Quote" as="textarea" rows={5} value={d.quote} onChange={(e) => set("quote", e.target.value)} helper="Include the quotation marks, for example “I love the website.”" />
      <Field label="Name" value={d.name} onChange={(e) => set("name", e.target.value)} />
      <Field label="Role and company" value={d.role} onChange={(e) => set("role", e.target.value)} placeholder="CEO, AS5 Group" />
      <ImageField label="Client logo" value={{ key: d.logo, label: d.name }} onChange={(v) => set("logo", v.key)} userId={userId} ratio="aspect-[3/1]" />
    </>
  );
}

export default function Testimonials() {
  const [params] = useSearchParams();
  return (
    <CardList
      table="testimonials"
      title="Testimonials"
      sub="Client quotes in the home page slider."
      addLabel="Add testimonial"
      empty="No testimonials yet"
      autoOpen={params.get("new") === "1"}
      blank={{ quote: "", name: "", role: "", logo: "" }}
      describe={(d) => (d.name ? `${d.name}'s quote` : "testimonial")}
      Editor={QuoteEditor}
      render={(d) => {
        const src = imageSrc(d.logo);
        return (
          <div className="flex flex-col gap-4">
            <div className="flex h-10 items-center">{src && <img src={src} alt="" className="max-h-full max-w-[140px] object-contain" />}</div>
            <p className="text-[15px] font-semibold leading-[1.5] text-ink">{d.quote}</p>
            <p className="text-[13px] text-muted"><b className="text-ink">{d.name}</b> · {d.role}</p>
          </div>
        );
      }}
    />
  );
}
