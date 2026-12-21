# Milton Solar Hingani website

This project runs the existing Milton Solar page inside a React and TypeScript app. The page markup and original CSS are kept intact to preserve the current desktop and mobile design. Its UI, enquiry, cookie-consent, and navigation behavior is split into TypeScript runtime modules.

## Run locally

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
npm run preview
```

## Site settings

Copy `.env.example` to `.env.local` to configure the sales phone or override the default Hingani WhatsApp number (`+91 81044 16245`).

The contact and brochure forms use the same Zoho CRM webform. In Zoho, register the deployed website as a Form Location URL and keep **Splash Message** as the action on submission. Add `Brochure` to the optional **Interested In** picklist on the Standard Leads layout. Both languages submit this value in `LEADCF1` when a visitor requests a brochure. After Zoho confirms a brochure request, the website thanks the visitor. The Milton Solar team sends the brochure separately. Keep the PDF outside `public/` so it stays out of the website build.

The existing event names (`data-ev`) are retained for future GTM, GA4, Google Ads, and Meta Pixel wiring. `VITE_GA_ID` remains optional and loads only after analytics consent.

## Source layout

- `src/App.tsx` mounts the existing page markup in React.
- `src/content/page.html` contains the original page body markup.
- `src/styles.css` contains the original page styles.
- `src/runtime/` holds the TypeScript page interactions.
- `public/assets/` serves the existing images and logos without changing their URLs.
- `Marelle-cl.html` is kept as the original standalone fallback.
