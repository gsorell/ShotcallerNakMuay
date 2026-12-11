import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";

import { useEntitlement } from "@/features/entitlement";
import { PaywallModal } from "./PaywallModal";
import type { PaywallDetail } from "./paywallCopy";

interface PaywallContextValue {
  /**
   * Open the paywall. `source` is passed through to analytics and, with
   * `detail`, picks the headline (see `paywallCopy`).
   */
  openPaywall: (source?: string, detail?: PaywallDetail) => void;
  closePaywall: () => void;
  isOpen: boolean;
}

const PaywallContext = createContext<PaywallContextValue | null>(null);

export function PaywallProvider({ children }: { children: React.ReactNode }) {
  const { isPro } = useEntitlement();
  const [isOpen, setIsOpen] = useState(false);
  const [source, setSource] = useState<string | undefined>(undefined);
  const [detail, setDetail] = useState<PaywallDetail | undefined>(undefined);

  const openPaywall = useCallback(
    (src?: string, det?: PaywallDetail) => {
      // Never show the paywall to someone who already has Pro.
      if (isPro) return;
      setSource(src);
      setDetail(det);
      setIsOpen(true);
    },
    [isPro]
  );

  const closePaywall = useCallback(() => setIsOpen(false), []);

  return (
    <PaywallContext.Provider value={{ openPaywall, closePaywall, isOpen }}>
      {children}
      {isOpen && (
        <PaywallModal source={source} detail={detail} onClose={closePaywall} />
      )}
    </PaywallContext.Provider>
  );
}

export function usePaywall(): PaywallContextValue {
  const ctx = useContext(PaywallContext);
  if (!ctx) {
    throw new Error("usePaywall must be used within a PaywallProvider");
  }
  return ctx;
}
