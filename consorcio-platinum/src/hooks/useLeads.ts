import { useRef, useState } from "react";
import { createLeadSender, leadFields, type LeadData } from "@/lib/lead-delivery";

export const useCreateLead = () => {
  const [sendLead] = useState(() => createLeadSender());
  const inFlight = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  const createLead = async (leadData: LeadData) => {
    const unsuccessful = { success: false, savedToDatabase: false, savedToLocalStorage: false };
    if (inFlight.current) return unsuccessful;
    inFlight.current = true;
    setIsLoading(true);
    try {
      const success = await sendLead(leadFields(leadData, new URL(window.location.href), document.referrer));
      return success ? { success: true, savedToDatabase: true, savedToLocalStorage: false } : unsuccessful;
    } catch {
      return unsuccessful;
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  };

  return { createLead, isLoading };
};
