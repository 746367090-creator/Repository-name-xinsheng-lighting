"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
const inquiryTypes = ["Product Purchase", "OEM / ODM Request", "Sample Request", "Technical Support"];
export default function ContactForm({defaultInquiryType="Product Purchase",heading="Tell us about your project"}:{defaultInquiryType?:string;heading?:string}) {
  const params = useSearchParams();
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [startedAt, setStartedAt] = useState("");
  useEffect(() => { setStartedAt(new Date().toISOString()); }, []);
  const requestedType = params.get("type") || "";
  const resolvedType = inquiryTypes.includes(requestedType) ? requestedType : (inquiryTypes.includes(defaultInquiryType) ? defaultInquiryType : "Product Purchase");
  const productParam = params.get("product") || "";
  const applicationParam = params.get("application") || "";
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || cooldown) return;
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const name = String(formData.get("full_name") || "").trim();
    const message = String(formData.get("message") || "").trim();
    if (name.length < 2 || message.length < 15) {
      setStatus("Please enter your name and describe your project requirements (at least 15 characters).");
      return;
    }
    setSending(true); setCooldown(true); setStatus("Sending your inquiry…");
    try {
      const response = await fetch("/api/inquiries", { method: "POST", body: formData });
      const result = await response.json();
      setStatus(typeof result.message === "string" ? result.message : "Unable to send. Please try again or email sales@szxinshengtech.com.");
      if (response.ok) formElement.reset();
    } catch { setStatus("Connection interrupted. Please try again or email sales@szxinshengtech.com."); }
    finally { setSending(false); setTimeout(() => setCooldown(false), 5000); }
  }
  return <form className="card form-card" onSubmit={submit} aria-busy={sending}><h2>{heading}</h2><div className="form-grid">
    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" readOnly style={{position:"absolute",left:"-9999px",width:1,height:0,opacity:0,overflow:"hidden"}}/>
    <input type="hidden" name="form_started_at" value={startedAt}/>
    <label className="architecture-form-label">Full name *<input className="field" name="full_name" autoComplete="name" required/></label>
    <label className="architecture-form-label">Company<input className="field" name="company_name" autoComplete="organization"/></label>
    <label className="architecture-form-label">Email *<input className="field" name="email" type="email" autoComplete="email" required/></label>
    <label className="architecture-form-label">Phone / WhatsApp<input className="field" name="phone" type="tel" autoComplete="tel"/></label>
    <input type="hidden" name="inquiry_type" value={resolvedType}/>
    {productParam && <input type="hidden" name="product" value={productParam}/>}
    {applicationParam && <input type="hidden" name="application" value={applicationParam}/>}
    <input type="hidden" name="annual_volume" value=""/>
    <label className="architecture-form-label full">Project requirements *<textarea className="field" name="message" placeholder="Target market, required functions, customization, quantity and timeline…" required/></label>
    <button className="btn-primary full" type="submit" disabled={sending || cooldown}>{sending ? "Sending…" : "Send Your Inquiry"}</button>
    <p className="form-status full" role="status" aria-live="polite">{status || "Your information is used to respond to your inquiry. For drawings or project files, email sales@szxinshengtech.com."}</p>
  </div></form>;
}
