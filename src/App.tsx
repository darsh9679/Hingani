import { useLayoutEffect, useRef } from "react";
import pageTemplate from "./content/page.html?raw";
import { initializeForms } from "./runtime/forms";
import { initializeLanguage } from "./runtime/language";
import { initializeNavigation } from "./runtime/navigation";
import { initializeUi } from "./runtime/ui";

const pageMarkup = pageTemplate.replaceAll("%BASE_URL%", import.meta.env.BASE_URL);

export default function App() {
  const initialized = useRef(false);
  const content = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (initialized.current || !content.current) return;
    initialized.current = true;

    initializeLanguage(content.current);
    initializeUi();
    initializeForms();
    initializeNavigation();
  }, []);

  return <div id="site-content" ref={content} dangerouslySetInnerHTML={{ __html: pageMarkup }} />;
}
