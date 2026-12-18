import { marathi } from "../content/marathi";

type Language = "en" | "mr";

const preferenceKey = "ms-language";
const languageListeners = new Set<() => void>();
let language: Language = "mr";

export function translate(english: string): string {
  if (language === "en") return english;
  return english.replace(/\S(?:[\s\S]*\S)?/, (phrase) =>
    Object.prototype.hasOwnProperty.call(marathi, phrase) ? marathi[phrase] : phrase,
  );
}

export function onLanguageChange(listener: () => void): void {
  languageListeners.add(listener);
}

// Capture source copy once so switching can update existing nodes without resetting controls.
export function bindCopy(root: HTMLElement, managedCopy = ""): () => void {
  const bindings: Array<() => void> = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const english = node.nodeValue ?? "";
    if (!Object.prototype.hasOwnProperty.call(marathi, english.trim())) continue;
    if (managedCopy && node.parentElement?.closest(managedCopy)) continue;
    bindings.push(() => { node.nodeValue = translate(english); });
  }

  const attributes = ["aria-label", "aria-roledescription", "title", "alt", "placeholder", "content"];
  const selector = attributes.map((attribute) => `[${attribute}]`).join(",");
  root.querySelectorAll(selector).forEach((element) => {
    attributes.forEach((attribute) => {
      const english = element.getAttribute(attribute);
      if (english && Object.prototype.hasOwnProperty.call(marathi, english)) {
        bindings.push(() => element.setAttribute(attribute, translate(english)));
      }
    });
  });

  const render = (): void => bindings.forEach((binding) => binding());
  render();
  return render;
}

export function initializeLanguage(root: HTMLElement): void {
  const toggle = root.querySelector<HTMLButtonElement>("#language-toggle");
  if (!toggle) return;

  try {
    if (localStorage.getItem(preferenceKey) === "en") language = "en";
  } catch {
    // The toggle also works when storage is unavailable.
  }

  const renderPage = bindCopy(root, ".rv, .spl, #enq-title, .zoho-enquiry .ct-fh p");
  const renderMetadata = bindCopy(document.head);
  const render = (): void => {
    document.documentElement.lang = language;
    toggle.lang = language === "mr" ? "en" : "mr";
    toggle.textContent = language === "mr" ? "English" : "मराठी";
    renderPage();
    renderMetadata();
    languageListeners.forEach((listener) => listener());
  };

  render();
  toggle.addEventListener("click", () => {
    language = language === "mr" ? "en" : "mr";
    try {
      localStorage.setItem(preferenceKey, language);
    } catch {
      // The current choice remains available until the page is closed.
    }
    render();
  });
}
