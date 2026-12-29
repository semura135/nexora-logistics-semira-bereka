import { useState } from "react";
import { Send } from "lucide-react";
import {
  INQUIRY_CATEGORIES,
  MAX_CV_BYTES,
  detectCvType,
  validateInquiry,
} from "../../lib/contactInquiry";
import { submitContactInquiry } from "../../services/contactService";

const INITIAL_FORM = {
  full_name: "",
  email: "",
  phone: "",
  subject: "",
  category: "general_inquiry",
  message: "",
  position_title: "",
  experience_years: "",
  license_no: "",
  location: "",
  company_website: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [cvFile, setCvFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  const isDriver = form.category === "driver_job_application";
  const isOtherJob = form.category === "other_job_application";
  const isJob = isDriver || isOtherJob;

  const fieldClass =
    "mt-1 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
  const labelClass = "block min-w-0 text-xs font-semibold text-slate-700 sm:text-[13px]";

  function handleChange(event) {
    const { name, value } = event.target;

    if (name === "category" && value !== "driver_job_application") {
      setCvFile(null);
      setFileInputKey((current) => current + 1);
    }

    setForm((current) => {
      const next = { ...current, [name]: value };

      if (
        name === "category" &&
        !["driver_job_application", "other_job_application"].includes(value)
      ) {
        next.position_title = "";
        next.experience_years = "";
        next.license_no = "";
        next.location = "";
      }

      return next;
    });
    setErrors({});
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validation = validateInquiry(form);

    if (!validation.ok) {
      setErrors(validation.errors);
      setError(validation.message);
      return;
    }

    if (isDriver && cvFile) {
      if (cvFile.size <= 0 || cvFile.size > MAX_CV_BYTES) {
        setError("CV files must be 2 MB or smaller.");
        return;
      }

      try {
        const header = new Uint8Array(await cvFile.slice(0, 8).arrayBuffer());
        const detected = detectCvType(header, cvFile.name);

        if (!detected.ok) {
          setError(detected.message);
          return;
        }
      } catch {
        setError("The CV file could not be read.");
        return;
      }
    }

    const payload = new FormData();

    if (validation.spam) {
      for (const [key, value] of Object.entries(form)) {
        if (value) {
          payload.append(key, value);
        }
      }
    } else {
      for (const [key, value] of Object.entries(validation.value)) {
        if (value !== null && value !== undefined) {
          payload.append(key, String(value));
        }
      }
      payload.append("company_website", form.company_website);
    }
    if (isDriver && cvFile) {
      payload.append("cv", cvFile);
    }

    try {
      setSubmitting(true);
      const response = await submitContactInquiry(payload);
      setSuccess(response.message);
      setForm(INITIAL_FORM);
      setCvFile(null);
      setFileInputKey((current) => current + 1);
      setErrors({});
    } catch (submitError) {
      setError(submitError.message || "Your message could not be sent.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-w-0">
      <div className="mb-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-700">
          Contact form
        </p>
        <h3 className="mt-1 text-xl font-bold text-slate-900 md:text-2xl">
          Send us a message
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
          Tell us what you need, ask about a shipment, or apply for a role.
          The Nexora team receives this message directly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label>
            Company website
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              value={form.company_website}
              onChange={handleChange}
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>
            Full name *
            <input
              className={fieldClass}
              type="text"
              name="full_name"
              autoComplete="name"
              placeholder="Your full name"
              value={form.full_name}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </label>
          <label className={labelClass}>
            Email address *
            <input
              className={fieldClass}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className={labelClass}>
            Phone *
            <input
              className={fieldClass}
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="+252 63 0000000"
              value={form.phone}
              onChange={handleChange}
              maxLength={20}
              required
            />
          </label>
          <label className={labelClass}>
            Inquiry type *
            <select
              className={`${fieldClass} cursor-pointer`}
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              {INQUIRY_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className={labelClass}>
          Subject *
          <input
            className={fieldClass}
            type="text"
            name="subject"
            placeholder="What is this about?"
            value={form.subject}
            onChange={handleChange}
            maxLength={150}
            required
          />
        </label>

        {isJob && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              {isDriver ? "Position" : "Position *"}
              <input
                className={fieldClass}
                type="text"
                name="position_title"
                placeholder={isDriver ? "Driver" : "Role you are applying for"}
                value={form.position_title}
                onChange={handleChange}
                maxLength={120}
                required={isOtherJob}
              />
            </label>
            <label className={labelClass}>
              Years of experience
              <input
                className={fieldClass}
                type="number"
                name="experience_years"
                min="0"
                max="60"
                step="1"
                placeholder="Optional"
                value={form.experience_years}
                onChange={handleChange}
              />
            </label>
            {isDriver && (
              <label className={labelClass}>
                License number *
                <input
                  className={fieldClass}
                  type="text"
                  name="license_no"
                  placeholder="Driving license number"
                  value={form.license_no}
                  onChange={handleChange}
                  maxLength={50}
                  required
                />
              </label>
            )}
            <label className={labelClass}>
              Location
              <input
                className={fieldClass}
                type="text"
                name="location"
                placeholder="City or area"
                value={form.location}
                onChange={handleChange}
                maxLength={150}
              />
            </label>
          </div>
        )}

        {isDriver && (
          <label className={labelClass}>
            CV attachment
            <input
              className={`${fieldClass} py-1.5 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-blue-700`}
              key={fileInputKey}
              type="file"
              name="cv"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(event) => {
                setCvFile(event.target.files?.[0] || null);
                setError("");
                setSuccess("");
              }}
            />
            <span className="mt-1 block break-words text-[11px] font-normal leading-4 text-slate-500">
              Optional. PDF, DOC, or DOCX up to 2 MB.
              {cvFile ? ` Selected: ${cvFile.name}` : ""}
            </span>
          </label>
        )}

        <label className={labelClass}>
          Your message *
          <textarea
            className={`${fieldClass} min-h-20 max-h-40 resize-y`}
            name="message"
            placeholder="Write your message here..."
            value={form.message}
            onChange={handleChange}
            minLength={10}
            maxLength={3000}
            rows={3}
            required
          />
        </label>

        {Object.keys(errors).length > 0 && (
          <ul className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
            {Object.entries(errors).map(([field, fieldError]) => (
              <li key={field}>{fieldError}</li>
            ))}
          </ul>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs leading-5 text-red-800"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-800"
          >
            {success}
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-blue-700/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 sm:w-auto"
          >
            {submitting ? "Sending..." : "Send message"}
            <Send
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>

          <p className="text-[11px] leading-4 text-slate-400">
            Sent directly to Nexora. Does not open another email app.
          </p>
        </div>
      </form>
    </div>
  );
}
