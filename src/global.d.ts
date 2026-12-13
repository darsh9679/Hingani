import type { SiteConfig } from "./config";

declare global {
  interface Window {
    MS: SiteConfig & { _a?: boolean; _ck?: () => void };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

declare module "*?raw" {
  const content: string;
  export default content;
}

export {};
