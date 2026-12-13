import { createRoot } from "react-dom/client";
import App from "./App";
import { siteConfig } from "./config";
import "./styles.css";

window.MS = siteConfig;

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("The page root element was not found.");
}

createRoot(rootElement).render(<App />);
