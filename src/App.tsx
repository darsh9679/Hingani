import { useEffect, useRef } from "react";
import pageMarkup from "./content/page.html?raw";
import { initializeForms } from "./runtime/forms";
import { initializeNavigation } from "./runtime/navigation";
import { initializeUi } from "./runtime/ui";

export default function App() {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    initializeUi();
    initializeForms();
    initializeNavigation();
  }, []);

  return <div id="site-content" dangerouslySetInnerHTML={{ __html: pageMarkup }} />;
}
