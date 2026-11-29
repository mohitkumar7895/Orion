"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";
import { useEnquiryModal } from "@/lib/context/enquiry-context";
import { enquirySchema } from "@/lib/validations/schemas";
import type { z } from "zod";

type FormValues = z.infer<typeof enquirySchema>;

export function EnquiryModal() {
  const { isOpen, options, closeEnquiry, markRegistered } = useEnquiryModal();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      full_name: "",
      phone: "",
      email: "",
      category: options.category || "general_enquiry",
      interested_property_type: options.propertyTitle || "Grade-A Office Spaces",
      budget_range: "",
      message: "",
      consent_accepted: true,
      website_url: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const params = new URLSearchParams(window.location.search);
      const isBrochure = Boolean(options.brochureId);
      const endpoint = isBrochure ? "/api/brochures/download" : "/api/enquiries";
      const payload = isBrochure
        ? {
            brochure_id: options.brochureId,
            full_name: values.full_name,
            phone: values.phone,
            email: values.email,
            consent_accepted: values.consent_accepted,
            source_page: window.location.pathname,
            website_url: values.website_url,
          }
        : {
            ...values,
            category: options.category || values.category || "general_enquiry",
            property_id: options.propertyId ?? null,
            interested_property_type: options.propertyTitle || values.interested_property_type,
            source_page: window.location.pathname,
            utm_source: params.get("utm_source") || undefined,
            utm_medium: params.get("utm_medium") || undefined,
            utm_campaign: params.get("utm_campaign") || undefined,
            utm_term: params.get("utm_term") || undefined,
            utm_content: params.get("utm_content") || undefined,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(json.error || `Could not submit your request (HTTP ${res.status}). Please try again.`);
        return;
      }

      markRegistered();
      setSuccessRef(json.referenceCode || "ORION-CONFIRMED");
      if (json.downloadUrl) {
        setDownloadUrl(json.downloadUrl);
      } else {
        setTimeout(() => {
          reset();
          setSuccessRef(null);
          closeEnquiry();
          router.push(`/thank-you?ref=${encodeURIComponent(json.referenceCode || "")}`);
        }, 1000);
      }
    } catch {
      setServerError("Network error while submitting your enquiry. Please try again.");
    }
  };

  return (
    <NativeModalDialog
      open={isOpen}
      onClose={() => {
        setSuccessRef(null);
        setDownloadUrl(null);
        setServerError(null);
        closeEnquiry();
      }}
      title={options.title || "Private Commercial Enquiry"}
      subtitle={
        options.subtitle ||
        "Connect with our Orion One32 advisory desk for verified floor plans, RERA disclosures, and availability."
      }
    >
      {successRef ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 font-editorial text-3xl text-[#0F243E]">Request Confirmed</h2>
          <p className="mt-2 text-sm text-slate-600">
            Reference ID: <span className="font-semibold text-[#0F243E]">{successRef}</span>
          </p>
          {downloadUrl ? (
            <div className="mt-6 flex flex-col items-center gap-3">
              <a
                href={downloadUrl}
                download
                className="inline-flex items-center gap-2 bg-[#0F243E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#19375C]"
              >
                Download Document Now
              </a>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setSuccessRef(null);
                  setDownloadUrl(null);
                  closeEnquiry();
                }}
                className="text-xs uppercase tracking-[0.18em] text-slate-500 hover:text-[#0F243E] cursor-pointer"
              >
                Close Window
              </button>
            </div>
          ) : (
            <p className="mt-4 text-xs uppercase tracking-[0.18em] text-slate-500">
              Redirecting to confirmation...
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register("website_url")} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="modal-name" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
                Full Name *
              </label>
              <input
                id="modal-name"
                type="text"
                autoFocus
                required
                autoComplete="name"
                placeholder="Your full name"
                aria-invalid={errors.full_name ? "true" : "false"}
                aria-describedby={errors.full_name ? "modal-name-err" : undefined}
                {...register("full_name")}
                className="orion-input mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] placeholder:text-slate-400 focus:border-[#0F243E] focus:outline-none"
              />
              {errors.full_name && <p id="modal-name-err" className="mt-1 text-xs text-rose-600">{errors.full_name.message}</p>}
            </div>

            <div>
              <label htmlFor="modal-phone" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
                Mobile Number *
              </label>
              <input
                id="modal-phone"
                type="tel"
                required
                autoComplete="tel"
                placeholder="+91 98XXX XXXXX"
                aria-invalid={errors.phone ? "true" : "false"}
                aria-describedby={errors.phone ? "modal-phone-err" : undefined}
                {...register("phone")}
                className="orion-input mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] placeholder:text-slate-400 focus:border-[#0F243E] focus:outline-none"
              />
              {errors.phone && <p id="modal-phone-err" className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="modal-email" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
                Email Address
              </label>
              <span id="modal-email-hint" className="block text-[11px] text-slate-500">
                Format: you@example.com
              </span>
              <input
                id="modal-email"
                type="email"
                autoComplete="email"
                placeholder="name@company.com"
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={errors.email ? "modal-email-hint modal-email-err" : "modal-email-hint"}
                {...register("email")}
                className="orion-input mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] placeholder:text-slate-400 focus:border-[#0F243E] focus:outline-none"
              />
              {errors.email && <p id="modal-email-err" className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="modal-space" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
                Interested Space
              </label>
              <select
                id="modal-space"
                {...register("interested_property_type")}
                className="mt-5 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] focus:border-[#0F243E] focus:outline-none"
              >
                <option value="Grade-A Office Spaces">Grade-A Office Spaces</option>
                <option value="High-Street Retail Shops">High-Street Retail Shops</option>
                <option value="Luxury Studio Suites">Luxury Studio Suites</option>
                <option value="Managed Coworking Spaces">Managed Coworking Spaces</option>
                <option value="Food Court & Restaurants">Food Court & Restaurants</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="modal-msg" className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F243E]">
              Requirement (Optional)
            </label>
            <textarea
              id="modal-msg"
              rows={2}
              placeholder="Preferred unit size or questions..."
              {...register("message")}
              className="mt-1 w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#16202C] placeholder:text-slate-400 focus:border-[#0F243E] focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input type="checkbox" {...register("consent_accepted")} className="mt-0.5 h-4 w-4 accent-[#0F243E]" />
            <span>
              I authorize the Orion One32 advisory team to contact me via phone, WhatsApp, or email with verified project details.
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
            className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#0F243E] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition active:scale-[0.98] hover:bg-[#19375C] disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isSubmitting ? "Submitting..." : "Submit Enquiry"}</span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#B88E4A]" aria-hidden="true" />
            <span>Confidential · UP RERA: UPRERAPRJ960554</span>
          </p>
        </form>
      )}
    </NativeModalDialog>
  );
}
