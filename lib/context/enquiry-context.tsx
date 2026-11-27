"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import type { EnquiryCategory } from "@/lib/types";

export interface EnquiryModalOptions {
  title?: string;
  subtitle?: string;
  category?: EnquiryCategory;
  propertyId?: number | null;
  propertyTitle?: string;
  brochureId?: number | null;
  brochureTitle?: string;
}

interface EnquiryContextValue {
  isOpen: boolean;
  options: EnquiryModalOptions;
  openEnquiry: (opts?: EnquiryModalOptions) => void;
  closeEnquiry: () => void;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<EnquiryModalOptions>({});

  const openEnquiry = useCallback((opts: EnquiryModalOptions = {}) => {
    setOptions(opts);
    setIsOpen(true);
  }, []);

  const closeEnquiry = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <EnquiryContext.Provider value={{ isOpen, options, openEnquiry, closeEnquiry }}>
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiryModal() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    return {
      isOpen: false,
      options: {},
      openEnquiry: () => {},
      closeEnquiry: () => {},
    };
  }
  return ctx;
}
