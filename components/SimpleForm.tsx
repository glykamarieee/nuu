"use client";
import { useState, type FormEvent } from "react";
import { cafe } from "@/data/cafe";

type Field = { name: string; label: string; type?: string; options?: string[]; auto?: string; error: string };
/** Checks the form and says plainly that nothing is sent while the site is a concept. */
export function SimpleForm({ fields, button }: { fields: Field[]; button: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget), err: Record<string, string> = {};
    for (const f of fields) {
      const v = String(data.get(f.name) ?? "").trim();
      if (!v || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v))) err[f.name] = f.error;
    }
    setErrors(err); setDone(!Object.keys(err).length);
    const first = fields.find((f) => err[f.name]);
    if (first) (e.currentTarget.elements.namedItem(first.name) as HTMLElement).focus();
  };
  return <form className="form" noValidate onSubmit={submit}>
    <p className="note">This is a design concept, so the form doesn&apos;t send anything yet.</p>
    {fields.map((f) => {
      const p = { id: `f-${f.name}`, name: f.name, autoComplete: f.auto, "aria-invalid": !!errors[f.name], "aria-describedby": errors[f.name] ? `fe-${f.name}` : undefined };
      return <div className="field" key={f.name}><label htmlFor={p.id}>{f.label}</label>
        {f.options ? <select {...p} defaultValue=""><option value="">Choose one</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
          : f.type === "long" ? <textarea {...p} rows={5} maxLength={1500} /> : <input {...p} type={f.type ?? "text"} />}
        {errors[f.name] && <p className="err" id={`fe-${f.name}`}>{errors[f.name]}</p>}</div>;
    })}
    <button className="btn justify-self-start">{button}</button>
    <p role="status">{done && <><b>Your details look right, but this message was not sent.</b> To reach the cafe, call {cafe.phone} or email {cafe.email}.</>}</p>
  </form>;
}
