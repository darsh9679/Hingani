import { onLanguageChange, translate } from "./language";

export function initializeNavigation(): void {
  const navigation = document.getElementById("nav");
  if (!navigation) return;

  const toggle = navigation.querySelector<HTMLButtonElement>(".nv-tg");
  if (!toggle) return;

  const setOpen = (open: boolean): void => {
    navigation.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", translate(open ? "Close menu" : "Open menu"));
  };

  onLanguageChange(() => setOpen(navigation.classList.contains("open")));
  toggle.addEventListener("click", () => {
    const open = !navigation.classList.contains("open");
    setOpen(open);
    if (open) navigation.querySelector<HTMLAnchorElement>("#nv-links a")?.focus();
  });
  navigation.querySelectorAll<HTMLAnchorElement>("ul a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  navigation.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !navigation.classList.contains("open")) return;
    setOpen(false);
    toggle.focus();
  });
  const desktop = matchMedia("(min-width: 1121px)");
  desktop.addEventListener("change", () => {
    if (desktop.matches) setOpen(false);
  });
}
