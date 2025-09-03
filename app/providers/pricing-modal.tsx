"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import PricingModal from "@/app/components/PricingModal";

type OpenOptions = {
  title?: string;
  description?: string;
};

interface PricingModalContextValue {
  openPricingModal: (options?: OpenOptions) => void;
  closePricingModal: () => void;
}

const PricingModalContext = createContext<PricingModalContextValue | undefined>(
  undefined
);

export const PricingModalProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState<string>("Pricing");
  const [description, setDescription] = useState<string>(
    "Choose the plan that fits your workflow."
  );

  const openPricingModal = useCallback((options?: OpenOptions) => {
    if (options?.title) setTitle(options.title);
    if (options?.description) setDescription(options.description);
    setOpen(true);
  }, []);

  const closePricingModal = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ openPricingModal, closePricingModal }),
    [openPricingModal, closePricingModal]
  );

  return (
    <PricingModalContext.Provider value={value}>
      {children}
      <PricingModal
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
      />
    </PricingModalContext.Provider>
  );
};

export const usePricingModal = () => {
  const ctx = useContext(PricingModalContext);
  if (!ctx) {
    throw new Error(
      "usePricingModal must be used within a PricingModalProvider"
    );
  }
  return ctx;
};
