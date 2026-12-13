export interface SiteConfig {
  PHONE: string;
  PHONE_LABEL: string;
  WA: string;
  ENDPOINT: string;
  GA: string;
  RERA: string;
  MSG: string;
}

export const siteConfig: SiteConfig = {
  PHONE: import.meta.env.VITE_CONTACT_PHONE || "+910000000000",
  PHONE_LABEL: import.meta.env.VITE_CONTACT_PHONE_LABEL || "+91 00000 00000",
  WA: import.meta.env.VITE_WHATSAPP_NUMBER || "910000000000",
  ENDPOINT: import.meta.env.VITE_ENQUIRY_ENDPOINT || "",
  GA: import.meta.env.VITE_GA_ID || "",
  RERA: import.meta.env.VITE_RERA_NUMBER || "",
  MSG: "Hi, I'm interested in the Hingani township. Please share the price list and plans.",
};
