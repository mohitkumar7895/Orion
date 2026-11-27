import React from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/types";

export function FaqAccordion({ faqs }: { faqs: FaqItem[]; theme?: "dark" | "light" }) {
  return (
    <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">
      {faqs.map((faq) => (
        <details key={faq.id} className="orion-faq-details group px-4 py-4 sm:px-5">
          <summary className="flex items-center gap-3.5 text-left font-editorial text-lg font-medium leading-snug text-[#0F243E] transition hover:text-[#B88E4A] sm:text-xl">
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[#B88E4A] transition-transform duration-300 group-open:rotate-180"
              aria-hidden="true"
            />
            <span className="flex-1">{faq.question}</span>
          </summary>
          <div className="pl-7 pr-2 pt-3 text-sm leading-relaxed text-slate-600">
            <p>{faq.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
