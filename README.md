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

Copy `.env.example` to `.env.local` and set the real contact values before launch. Leave `VITE_ENQUIRY_ENDPOINT` empty to keep the current WhatsApp handoff. When Zoho CRM is connected, point it at a server endpoint; keep Zoho OAuth credentials on that server, not in this frontend.

The existing event names (`data-ev`) are retained for future GTM, GA4, Google Ads, and Meta Pixel wiring. `VITE_GA_ID` remains optional and loads only after analytics consent.

## Source layout

- `src/App.tsx` mounts the existing page markup in React.
- `src/content/page.html` contains the original page body markup.
- `src/styles.css` contains the original page styles.
- `src/runtime/` holds the TypeScript page interactions.
- `public/assets/` serves the existing images and logos without changing their URLs.
- `Marelle-cl.html` is kept as the original standalone fallback.
