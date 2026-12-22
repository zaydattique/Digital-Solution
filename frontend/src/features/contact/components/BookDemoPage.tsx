"use client";

import { EngineeringArt } from "@/src/components/layout/EngineeringArt";
import { CountryPhone, formatPhone } from "./CountryPhone";
import { FormEvent, useState, type ReactNode } from "react";
import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { copy } from "@/src/features/content/page-copy";
import { useSite } from "@/src/components/brand/SiteContext";
import { ApiClientError, submitContactRequest } from "@/src/lib/api/contact";
import { engineeringMenuGroups, serviceMenuGroups } from "@/src/features/services/data/services";


type BookingForm = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  subService: string;
  customService: string;
  budget: string;
  timeline: string;
  message: string;
};

// Keep contact options aligned with the same catalog used by navigation and service pages.
const serviceOptions: Record<string, readonly string[]> = Object.fromEntries(
  serviceMenuGroups.map((group) => [group.title, group.services]),
);


const initialForm: BookingForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  subService: "",
  customService: "",
  budget: "",
  timeline: "",
  message: "",
};

export default function BookDemoPage({
  initialService = "",
  initialSubService = "",
  initialSource = "",
  initialMarket = "UK",
  initialMessage = "",
  initialTool,
  editorial,
  editorialContent,
  footer,
}: { editorial?:{h1:string;intro:string}; editorialContent?:ReactNode; initialService?: string; initialSubService?: string; initialSource?:string; initialMarket?:"UK"|"US"; initialMessage?:string; initialTool?:"spreadsheet-assessment"|"website-scope-planner"; footer: ReactNode }) {
  const [form, setForm] = useState<BookingForm>(() => ({
    ...initialForm,
    service: initialService,
    subService: initialSubService,
    message: initialMessage,
  }));
  const site = useSite();
  const c=(field:string,fallback:string)=>copy(site,"contact",field,fallback);
  const contactEmail = site["contact.email"];
  const contactPhones = [site["contact.phone"]].filter(Boolean);
  const [country, setCountry] = useState(initialMarket==="US"?"US":"GB");
  const [currency,setCurrency]=useState<"GBP"|"USD">(initialMarket==="US"?"USD":"GBP");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);



  const updateField = (field: keyof BookingForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSubmitted(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading || submitted) return;

    const cleanName = form.name.trim();
    if (!cleanName) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[\p{L}\p{M} .'-]+$/u.test(cleanName)) {
      setError("Please use letters and standard name punctuation.");
      return;
    }
    if (cleanName.length > 60) {
      setError("Name must be 60 characters or fewer.");
      return;
    }

    const cleanEmail = form.email.trim();
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setError("Please enter a valid work email address.");
      return;
    }
    if (cleanEmail.length > 100) {
      setError("Email must be 100 characters or fewer.");
      return;
    }

    const cleanPhone = form.phone.trim();
    if (cleanPhone && !/^\d{7,14}$/.test(cleanPhone)) {
      setError("Please enter a valid phone number (7 to 14 digits).");
      return;
    }

    const cleanCompany = form.company.trim();
    if (!cleanCompany) {
      setError("Please enter your company or project name.");
      return;
    }
    if (cleanCompany.length > 100) {
      setError("Company name must be 100 characters or fewer.");
      return;
    }

    if (!form.service) {
      setError("Please select a service.");
      return;
    }
    if (form.service === "Something else" ? !form.customService.trim() : !form.subService) {
      setError(form.service === "Something else" ? "Please describe the service you need." : "Please select a focus area.");
      return;
    }

    const cleanMessage = form.message.trim();
    if (!cleanMessage) {
      setError("Please share a few project details.");
      return;
    }
    if (cleanMessage.length > 1600) {
      setError("Project details must be 1600 characters or fewer.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await submitContactRequest({
        name: cleanName,
        email: cleanEmail,
        phone: formatPhone(country,cleanPhone),
        company: cleanCompany,
        service: form.service,
        subService: form.customService.trim() || form.subService,
        message: cleanMessage,
        context: {channel:"quote",country,currency,budget:form.budget,timeline:form.timeline,...(initialSource?{guide:initialSource,guideMarket:initialMarket}:{}),...(initialTool?{tool:initialTool}:{})},
      });

      setSubmitted(true);
      setForm(initialForm);
    } catch (submitError) {
      setError(submitError instanceof ApiClientError
        ? submitError.message
        : "Something went wrong. Please try again or email us directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ds-booking-page">
      <ServicePageHeader backHref="/" backLabel="Back to Home" />

      <main className="ds-booking-main">
        <section className="ds-booking-intro" aria-labelledby="booking-title">
          <span className="ds-booking-kicker">Contact our team</span>
          <h1 id="booking-title">{editorial?.h1||c("title","Tell us about your next project.")}</h1>
          <p>
            {editorial?.intro||c("intro","Tell us about the website, application or software system you need. We will review the details and discuss the next practical step.")}
          </p>
          {(contactEmail || contactPhones.length > 0) && <div className="ds-booking-contact-note">
            <span>Prefer a direct conversation?</span>
            {contactEmail && <a href={`mailto:${contactEmail}`}>{contactEmail}</a>}
            {contactPhones.map(phone => <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>)}
          </div>}
          <EngineeringArt kind="document"/>
        </section>

        {editorialContent}
        <section className="ds-booking-form-section" aria-labelledby="booking-form-title">
          <div className="ds-booking-form-heading">
            <span className="ds-booking-kicker">Start a conversation</span>
            <h2 id="booking-form-title">{c("formTitle","Share a little context.")}</h2>
            {initialMessage&&<p className="hx-quote-context">Your assessment brief has been added below. Edit it before sending your request.</p>}{initialSource&&<p className="hx-quote-context">Project enquiry from <a href={"/guides/"+initialSource}>the guide you were reading</a>.</p>}<p>{c("formIntro","Share your contact details and a short project brief. Required fields are marked.")}</p>
          </div>

          <form className="ds-booking-form" onSubmit={handleSubmit} noValidate>
            <div className="ds-booking-field-grid">
              <label>
                <span className="ds-booking-label">Full name <em aria-hidden="true">*</em></span>
                <input name="name" value={form.name} onChange={(event) => updateField("name", event.target.value)} autoComplete="name" placeholder="Your full name" maxLength={60} required />
              </label>
              <label>
                <span className="ds-booking-label">Work email <em aria-hidden="true">*</em></span>
                <input name="email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} autoComplete="email" placeholder="you@company.com" maxLength={100} required />
              </label>
              <CountryPhone phone={form.phone} onPhone={value=>updateField("phone",value)} selected={country} onCountry={setCountry}/>
              <label>
                <span className="ds-booking-label">Company or project name <em aria-hidden="true">*</em></span>
                <input name="company" value={form.company} onChange={(event) => updateField("company", event.target.value)} autoComplete="organization" placeholder="Company or project name" maxLength={100} required />
              </label>
            </div>

            <label>
              <span className="ds-booking-label">What can we help with? <em aria-hidden="true">*</em></span>
              <select name="service" value={form.service} onChange={(event) => {
                setForm((current) => ({ ...current, service: event.target.value, subService: "", customService: "" }));
                setError("");
                setSubmitted(false);
              }} required>
                <option value="">Select a service</option>
                {(initialService && !engineeringMenuGroups.some(group=>group.title===initialService) ? serviceMenuGroups.filter(group=>group.title===initialService || engineeringMenuGroups.some(primary=>primary.id===group.id)) : engineeringMenuGroups).map((group) => (
                  <option key={group.id} value={group.title}>{group.title}</option>
                ))}
                <option value="Something else">Something else</option>
              </select>
            </label>

            {form.service === "Something else" ? (
              <label>
                <span className="ds-booking-label">Tell us what you need <em aria-hidden="true">*</em></span>
                <input name="customService" value={form.customService} onChange={(event) => updateField("customService", event.target.value)} placeholder="Describe the service or outcome" maxLength={150} required />
              </label>
            ) : (
              <label>
                <span className="ds-booking-label">Focus area <em aria-hidden="true">*</em></span>
                <select name="subService" value={form.subService} onChange={(event) => updateField("subService", event.target.value)} disabled={!form.service} required>
                  <option value="">{form.service ? "Select a focus area" : "Select a service first"}</option>
                  {(serviceOptions[form.service] ?? []).filter(option=>option!=="AI Product Development" || initialSubService===option).map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
            )}

            <div className="ds-booking-field-grid">
              <label><span className="ds-booking-label">Budget currency</span><select name="currency" value={currency} onChange={e=>setCurrency(e.target.value==="USD"?"USD":"GBP")}><option value="GBP">GBP (£)</option><option value="USD">USD ($)</option></select></label><label><span className="ds-booking-label">Estimated budget (optional)</span><select name="budget" value={form.budget} onChange={event=>updateField("budget",event.target.value)}><option value="">Select budget</option><option value="Under 1,000">Under 1,000</option><option value="1,000–5,000">1,000–5,000</option><option value="5,000–15,000">5,000–15,000</option><option value="15,000+">15,000+</option><option>Need guidance</option></select></label>
              <label><span className="ds-booking-label">Preferred timeline (optional)</span><select name="timeline" value={form.timeline} onChange={event=>updateField("timeline",event.target.value)}><option value="">Select timeline</option><option>Within one month</option><option>1–3 months</option><option>3–6 months</option><option>Flexible</option></select></label>
            </div>
            <label>
              <span className="ds-booking-label">Project details <em aria-hidden="true">*</em></span>
              <textarea name="message" value={form.message} onChange={(event) => updateField("message", event.target.value)} rows={6} placeholder="What would you like to improve, launch, or automate?" maxLength={1600} required />
            </label>

            {error && <p className="ds-booking-form-message ds-booking-form-message--error" role="alert">{error}</p>}
            {submitted && <p className="ds-booking-form-message ds-booking-form-message--success" role="status">Request received! We will review your details and get back to you shortly.</p>}

            <button type="submit" className="ds-booking-submit" disabled={loading||submitted}>
              {loading ? "Sending…" : <>Send request <span aria-hidden="true">↗</span></>}
            </button>
            <p className="ds-booking-privacy">Your details and project context are used to respond to this request. <a href="/privacy-policy">Privacy policy</a>.</p>
          </form>
        </section>
      </main>

      {footer}
    </div>
  );
}
