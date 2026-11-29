"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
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
  isRegistered: boolean;
  options: EnquiryModalOptions;
  openEnquiry: (opts?: EnquiryModalOptions) => void;
  closeEnquiry: () => void;
  markRegistered: () => void;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [options, setOptions] = useState<EnquiryModalOptions>({});

  useEffect(() => {
    try {
      if (sessionStorage.getItem("orion_registered_lead") === "1") {
        setIsRegistered(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const markRegistered = useCallback(() => {
    setIsRegistered(true);
    try {
      sessionStorage.setItem("orion_registered_lead", "1");
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const openEnquiry = useCallback((opts: EnquiryModalOptions = {}) => {
    setOptions(opts);
    setIsOpen(true);
  }, []);

  const closeEnquiry = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <EnquiryContext.Provider
      value={{ isOpen, isRegistered, options, openEnquiry, closeEnquiry, markRegistered }}
    >
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiryModal() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    return {
      isOpen: false,
      isRegistered: false,
      options: {},
      openEnquiry: () => {},
      closeEnquiry: () => {},
      markRegistered: () => {},
    };
  }
  return ctx;
}
