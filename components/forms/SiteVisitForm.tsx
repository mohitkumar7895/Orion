"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { siteVisitSchema } from "@/lib/validations/schemas";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import type { z } from "zod";

type SiteVisitValues = z.infer<typeof siteVisitSchema>;

interface SiteVisitFormProps {
  mode?: "site_visit" | "contact" | "investment";
  theme?: "dark" | "light";
  defaultSpace?: string;
}

export function SiteVisitForm({
  mode = "site_visit",
  defaultSpace = "Grade-A Office Spaces",
}: SiteVisitFormProps) {
  const router = useRouter();
  const { markRegistered } = useEnquiryModal();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SiteVisitValues>({
    resolver: zodResolver(siteVisitSchema),
    defaultValues: {
      full_name: "",
      phone: "",
      email: "",
      category: "site_visit",
      interested_property_type: defaultSpace,
      budget_range: "₹1 Cr – ₹3 Cr",
      preferred_date: tomorrow,
      preferred_time: "11:00 AM – 12:30 PM",
      visitors_count: 1,
      message: "",
      consent_accepted: true,
      website_url: "",
    },
  });

  const onSubmit = async (values: SiteVisitValues) => {
    setServerError(null);
    try {
      const params = new URLSearchParams(window.location.search);
      const endpoint = mode === "site_visit" ? "/api/site-visits" : "/api/enquiries";
      const payload = {
        ...values,
        category:
          mode === "site_visit"
            ? "site_visit"
            : mode === "investment"
              ? "investment_enquiry"
              : "contact_form",
        source_page: window.location.pathname,
        utm_source: params.get("utm_source") || undefined,
        utm_medium: params.get("utm_medium") || undefined,
        utm_campaign: params.get("utm_campaign") || undefined,
      };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(json.error || `Unable to submit your request (HTTP ${res.status}). Please try again.`);
        return;
      }

      markRegistered();
      setSubmittedRef(json.referenceCode || "CONFIRMED");
      setTimeout(() => {
        router.push(`/thank-you?ref=${encodeURIComponent(json.referenceCode || "")}`);
      }, 800);
    } catch {
      setServerError("Network error while connecting to the server.");
    }
  };

  const inputCls =
    "orion-input mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] placeholder:text-slate-400 transition focus:border-[#0F243E] focus:outline-none";

  if (submittedRef) {
    return (
      <div className="border border-emerald-200 bg-emerald-50 p-8 text-center text-[#0F243E]">
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
        <h3 className="mt-3 font-editorial text-2xl font-medium">Request Confirmed</h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Reference: <span className="font-semibold text-[#0F243E]">{submittedRef}</span>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register("website_url")} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Full Name *
          </label>
          <input
            type="text"
            required
            autoComplete="name"
            placeholder="e.g. Aarav Mehta"
            aria-invalid={errors.full_name ? "true" : "false"}
            {...register("full_name")}
            className={inputCls}
          />
          {errors.full_name && <p className="mt-1 text-xs text-rose-600">{errors.full_name.message}</p>}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            autoComplete="tel"
            placeholder="+91 98XXX XXXXX"
            aria-invalid={errors.phone ? "true" : "false"}
            {...register("phone")}
            className={inputCls}
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Email Address
          </label>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={errors.email ? "true" : "false"}
            {...register("email")}
            className={inputCls}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Space Category
          </label>
          <select {...register("interested_property_type")} className={inputCls}>
            <option value="Grade-A Office Spaces">Grade-A Office Spaces</option>
            <option value="High-Street Retail Shops">High-Street Retail Shops</option>
            <option value="Luxury Studio Suites">Luxury Studio Suites</option>
            <option value="Managed Coworking Spaces">Managed Coworking Spaces</option>
            <option value="Food Court & Restaurants">Food Court & Restaurants</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Budget Range
          </label>
          <select {...register("budget_range")} className={inputCls}>
            <option value="Under ₹1 Cr">Under ₹1 Cr</option>
            <option value="₹1 Cr – ₹3 Cr">₹1 Cr – ₹3 Cr</option>
            <option value="₹3 Cr – ₹7 Cr">₹3 Cr – ₹7 Cr</option>
            <option value="₹7 Cr+">₹7 Cr+</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Preferred Date *
          </label>
          <input type="date" min={tomorrow} {...register("preferred_date")} className={inputCls} />
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
            Preferred Time *
          </label>
          <select {...register("preferred_time")} className={inputCls}>
            <option value="10:00 AM – 11:00 AM">10:00 AM – 11:00 AM</option>
            <option value="11:00 AM – 12:30 PM">11:00 AM – 12:30 PM</option>
            <option value="12:30 PM – 2:30 PM">12:30 PM – 2:30 PM</option>
            <option value="2:30 PM – 4:30 PM">2:30 PM – 4:30 PM</option>
            <option value="4:30 PM – 6:30 PM">4:30 PM – 6:30 PM</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
          Message (Optional)
        </label>
        <textarea
          rows={2}
          placeholder="Your preferred unit size or questions..."
          {...register("message")}
          className={inputCls}
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
        <input type="checkbox" {...register("consent_accepted")} className="mt-0.5 h-4 w-4 accent-[#0F243E]" />
        <span>
          I authorize Orion One32 advisors to contact me via phone, WhatsApp, or email regarding verified project details.
        </span>
      </label>
      {errors.consent_accepted && <p className="text-xs text-rose-600">{errors.consent_accepted.message}</p>}

      {serverError && (
        <div role="alert" className="border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#0F243E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition active:scale-[0.98] hover:bg-[#19375C] disabled:opacity-60 cursor-pointer"
      >
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4 text-[#D4B275]" />}
        <span>
          {isSubmitting
            ? "Submitting..."
            : mode === "site_visit"
              ? "Schedule Site Visit"
              : mode === "investment"
                ? "Request Dossier"
                : "Send Enquiry"}
        </span>
      </button>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-[#B88E4A]" aria-hidden="true" />
        <span>Direct Verified Consultation · UP RERA: UPRERAPRJ960554</span>
      </p>
    </form>
  );
}
